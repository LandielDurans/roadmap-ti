import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_01: Topic[] = [
  defineTopic("ae-python-primeiros-registros", {
    summary:
      "O primeiro contato com Python tem um alvo: pegar um lote de chamadas ao modelo e responder quantas falharam, por qual motivo e quanto demoraram, sem usar biblioteca nenhuma.",
    why: "Quem opera um sistema com modelo passa o dia fazendo perguntas a registros: o que falhou ontem, o que ficou lento, o que mudou depois da publicação. Dá para pedir o número a um painel, mas o painel só responde o que alguém previu. Com seis ideias de Python (valor, lista, dicionário, decisão, repetição e função) você responde o resto. E, por estar perto dos dados, percebe cedo quando o total não fecha, que é um defeito silencioso.",
    subtopics: [
      {
        id: "ae-python-primeiros-registros--valor-e-nome",
        text: 'Valor e nome: `falhas = 3` guarda um número, `versao = "v2"` guarda um texto, e `"3"` entre aspas não é 3. Na dúvida, `type(x)` diz o que você tem na mão antes que somar texto com número dê `TypeError`',
      },
      {
        id: "ae-python-primeiros-registros--dicionario-e-lista",
        text: 'Uma chamada cabe num dicionário, pares de nome e valor: `{"motivo": "corte", "ms": 812}`. Um lote é uma lista de dicionários, e `lote[0]["ms"]` pega a demora da primeira, porque a posição começa em zero',
      },
      {
        id: "ae-python-primeiros-registros--decidir-e-repetir",
        text: '`for` repete para cada item e `if` escolhe o que fazer: percorra o lote e some 1 quando `c["motivo"] != "fim"`. O recuo de quatro espaços não é enfeite, é ele que diz o que está dentro da repetição',
      },
      {
        id: "ae-python-primeiros-registros--funcao-que-devolve",
        text: "Função recebe, trabalha e devolve com `return`. `print` só mostra na tela: quem tenta somar o que foi impresso descobre que a função devolveu `None`, o valor que significa nada",
      },
      {
        id: "ae-python-primeiros-registros--contar-por-grupo",
        text: "Contar por grupo: comece com `conta = {}` e, a cada chamada, faça `conta[motivo] = conta.get(motivo, 0) + 1`. O `get` com zero evita o `KeyError` do motivo que ainda não tinha aparecido",
      },
      {
        id: "ae-python-primeiros-registros--compreensao-de-lista",
        text: 'Compreensão de lista é filtrar e transformar em uma linha: `[c["ms"] for c in lote if c["motivo"] == "fim"]`. Se precisar de dois `if` e uma conta no meio, volte para o `for` comum, que se lê melhor',
      },
      {
        id: "ae-python-primeiros-registros--ler-o-erro",
        text: "Leia a mensagem de erro de baixo para cima: a última linha diz o tipo e o valor que atrapalhou, as de cima mostram o caminho até lá. `KeyError: 'ms'` quer dizer que alguma chamada veio sem esse campo",
      },
      {
        id: "ae-python-primeiros-registros--percentil-a-mao",
        text: "Percentil 95 à mão: ordene as demoras e pegue a posição `ceil(0.95 * n)`, contando a partir de 1. Em 20 chamadas é a 19ª. Uma única resposta lentíssima puxa a média e não mexe nele; com duas, ele já aparece alto",
      },
      {
        id: "ae-python-primeiros-registros--tres-funcoes-pequenas",
        text: "Problema grande vira três funções pequenas: uma separa as falhas, uma conta por motivo, uma calcula o percentil. Cada uma se explica numa frase e se confere com um lote de três chamadas, de cabeça",
      },
    ],
    tools: [
      "Terminal com `python`, para testar uma linha de cada vez",
      "Editor que marca o recuo e as aspas abertas",
      "Papel, para calcular o resultado antes de rodar",
      "Python Tutor, que mostra as variáveis mudando a cada passo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Tutorial do Python: uma introdução informal",
        url: "https://docs.python.org/pt-br/3/tutorial/introduction.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Tutorial do Python: decisões, repetições e funções",
        url: "https://docs.python.org/pt-br/3/tutorial/controlflow.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Tutorial do Python: listas e dicionários",
        url: "https://docs.python.org/pt-br/3/tutorial/datastructures.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Python Tutor: ver o programa rodar linha a linha",
        url: "https://pythontutor.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Nesta fase a IA atrapalha quando entrega o código pronto: você lê, acha fácil e não consegue repetir sozinho. Peça que ela faça perguntas sobre o seu erro, uma por vez. Escreva a linha você mesmo, rode e só então conte o que aconteceu.",
      prompt: `Estou aprendendo Python com registros de chamadas a um modelo. Meu programa não faz o que eu queria. Ajude sem me dar a solução.

O que eu queria: [ex.: contar quantas chamadas falharam por motivo]
O lote de teste, com no máximo 5 chamadas: [cole a lista de dicionários]
Meu código: [cole]
O que apareceu na tela, ou o erro completo: [cole]
O resultado que calculei no papel: [cole]

Como quero trabalhar:
1. Diga só a linha em que devo olhar e faça uma pergunta sobre ela. Espere a minha resposta.
2. Se eu errar, mostre o valor das variáveis naquele ponto para a primeira chamada do lote. Não mostre a linha corrigida.
3. Depois de três tentativas sem sucesso, dê um exemplo parecido com outro assunto (frutas, livros), nunca com o meu.
4. Quando funcionar, peça que eu preveja o resultado com uma chamada sem o campo "ms" e com o lote vazio.

Não use biblioteca, classe nem recurso que não apareça no meu código. Se um termo novo for inevitável, explique em uma frase antes de usar.`,
    },
    challenge:
      "Invente dois lotes de 20 chamadas, um da versão `v1` e outro da `v2`, com motivo, demora e tokens de saída. Plante três armadilhas: um motivo que você não esperava, uma chamada sem `ms` e duas demoras enormes no mesmo lote. No papel, calcule o total de falhas por motivo e o percentil 95 de cada lote. Só depois escreva as funções que chegam aos mesmos números. Entregue o arquivo, a folha com a conta à mão, o quadro comparando as versões e as três mensagens de erro que você encontrou, com uma frase sobre o que cada uma queria dizer.",
    mastery: [
      "Prevê o que um laço de oito linhas vai imprimir antes de rodar.",
      "Escreve sem consulta uma contagem por grupo com dicionário.",
      "Explica uma mensagem de erro apontando a linha, o tipo e o valor culpado.",
      "Calcula o percentil 95 no papel e no programa e chega ao mesmo número.",
    ],
    selfCheck: [
      {
        question: "Sua função mostra o número certo, mas `total = conta_falhas(lote) + 1` dá erro.",
        answer:
          "Ela imprime em vez de devolver. O `print` escreve na tela e a função termina sem `return`, o que em Python equivale a devolver `None`. Somar `None` com 1 levanta `TypeError`. Troque o `print` por `return` e imprima do lado de fora, onde você chama a função. Separar calcular de mostrar também permite testar o cálculo sem olhar para a tela.",
      },
      {
        question: "A média de demora é 3 segundos e quase todo mundo espera menos de 1. Como pode?",
        answer:
          "Poucas chamadas muito lentas puxam a média para cima. Em 20 chamadas, 19 de 0,8 segundo e uma de 45 dão média perto de 3. Por isso se olha a demora típica (a do meio, com a lista ordenada) e a da cauda, como o percentil 95. As duas juntas contam a história; a média sozinha descreve uma espera que ninguém teve.",
      },
      {
        question: 'Qual é a diferença entre `c["ms"]` e `c.get("ms")`?',
        answer:
          'O primeiro exige o campo e para o programa com `KeyError` se ele faltar. O segundo devolve `None` e segue. Use colchetes quando a ausência é um defeito que você quer ver, e `get` quando a ausência é esperada e o código sabe o que fazer com ela. Trocar tudo por `get("ms", 0)` só para o erro sumir cria demoras de zero que baixam o percentil sem ninguém notar.',
      },
    ],
  }),

  defineTopic("ae-python-arquivos-e-formatos", {
    summary:
      "Ler e gravar os três formatos em que os registros chegam (JSON, JSONL e CSV) sem perder linha, acento nem tipo, e provar que nada sumiu com uma conta simples.",
    why: "Registro de chamada, conjunto de casos e resultado de lote são arquivos. Quando a leitura falha com barulho, alguém conserta em dez minutos. O problema é a leitura que falha quieta: pula a linha estragada, troca vazio por zero, lê o acento com a tabela errada e segue. O relatório sai bonito, sobre menos dados do que existiam, e a decisão é tomada em cima dele. Meia dúzia de hábitos de leitura e gravação elimina esse tipo de perda, e eles valem para qualquer volume.",
    subtopics: [
      {
        id: "ae-python-arquivos-e-formatos--codificacao-escrita",
        text: 'Abra dizendo a codificação, a tabela que liga byte a letra: `open(caminho, encoding="utf-8")`. Desde o Python 3.15 esse é o padrão; antes, valia a tabela do sistema, e no Windows `ação` podia ser lida como `aÃ§Ã£o`',
      },
      {
        id: "ae-python-arquivos-e-formatos--json-e-seus-tipos",
        text: "JSON só conhece texto, número, verdadeiro e falso, nulo, lista e objeto. No caminho, chave numérica vira texto, tupla vira lista e data dá `TypeError`; decida o formato da data e escreva a conversão dos dois lados",
      },
      {
        id: "ae-python-arquivos-e-formatos--um-registro-por-linha",
        text: "JSONL é um JSON por linha. Dá para acrescentar no fim sem reescrever o arquivo, ler aos poucos e perder só uma linha quando uma linha estraga; num JSON único, um corte no final impede abrir o resto",
      },
      {
        id: "ae-python-arquivos-e-formatos--linha-torta-separada",
        text: "Linha torta vai para outra lista, com número e motivo. `json.JSONDecodeError` informa a posição do defeito; um `except` que só continua transforma 300 registros perdidos em silêncio",
      },
      {
        id: "ae-python-arquivos-e-formatos--uma-linha-por-vez",
        text: "`for linha in arquivo` traz uma linha por vez, enquanto `read()` põe o arquivo inteiro na memória. Evite `splitlines()` em JSONL: ele também corta em separadores raros que podem estar dentro da mensagem do cliente",
      },
      {
        id: "ae-python-arquivos-e-formatos--gravar-por-troca",
        text: "Grave por troca: escreva num arquivo temporário da mesma pasta e só no fim chame `os.replace(tmp, final)`. Se o programa cair no meio, quem lê encontra o arquivo antigo inteiro, nunca metade do novo",
      },
      {
        id: "ae-python-arquivos-e-formatos--csv-sem-surpresa",
        text: 'CSV é uma planilha em texto, com um separador entre as colunas. Nele tudo volta como texto, e vazio e nulo ficam iguais. Abra com `newline=""`, confira o separador (planilha em português costuma usar `;`) e converta `1.234,56` com uma regra sua, nunca por tentativa',
      },
      {
        id: "ae-python-arquivos-e-formatos--conta-que-fecha",
        text: "A conta tem de fechar: linhas lidas = registros bons + linhas tortas + linhas em branco. Mostre os quatro números em toda execução; é a conferência mais barata que existe contra perda silenciosa",
      },
    ],
    tools: [
      "Módulos `json`, `csv` e `pathlib`, que já vêm no Python",
      "`wc -l` e `head` no terminal, para uma segunda opinião sobre o arquivo",
      "Editor que mostra a codificação e o fim de linha na barra de baixo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo json",
        url: "https://docs.python.org/pt-br/3/library/json.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: módulo csv",
        url: "https://docs.python.org/pt-br/3/library/csv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: a função open e o parâmetro encoding",
        url: "https://docs.python.org/pt-br/3/builtins/functions.html#open",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "JSON Lines: as três regras do formato",
        url: "https://jsonlines.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve um leitor de JSONL em segundos, muitas vezes com um `except` que engole o problema. Use-a do outro lado: para criar o arquivo que quebra o seu leitor. Você conhece a contagem certa porque foi você quem mandou plantar cada defeito.",
      prompt: `Preciso de um arquivo de teste difícil para o meu leitor de JSONL. Escreva um programa Python que o gere, só com a biblioteca padrão e semente fixa.

Formato de um registro bom: [ex.: id, versao, motivo, entrada, saida, ms, mensagem]
Total de linhas: 1000

Defeitos a plantar, em posições sorteadas:
- [n] linhas com JSON cortado no meio
- [n] linhas em branco
- [n] registros com "ms" como texto
- [n] registros sem "motivo"
- [n] identificadores repetidos
- [n] mensagens com acento, aspas, quebra de linha escapada e o caractere U+2028 dentro do texto

O programa deve gravar também um arquivo gabarito.json com o número da linha de cada defeito e o tipo.

Regras:
1. Um registro recebe no máximo um defeito, para a conta fechar.
2. Rodar duas vezes gera arquivos idênticos.
3. No final, imprima quantos registros bons um leitor correto deve devolver.
4. Não escreva o leitor. Se perceber que alguma linha da minha lista é ambígua (é defeito ou é dado válido?), pergunte antes.`,
    },
    challenge:
      "Gere um JSONL de mil linhas com seis tipos de defeito plantados e um gabarito. Escreva `ler_jsonl(caminho)`, que devolve os registros bons e uma lista de problemas com linha e motivo. Depois converta os bons para CSV, leia o CSV de volta e compare registro por registro com o original: liste todo campo que mudou de tipo ou de valor. Por fim, interrompa o programa no meio da gravação com Ctrl+C e mostre que o arquivo final continua inteiro. Entregue o código, a conta que fecha e a tabela do que o CSV perdeu.",
    mastery: [
      "Lê um arquivo maior que a memória disponível sem carregar tudo de uma vez.",
      "Mostra a soma de bons, tortos e em branco batendo com o total de linhas.",
      "Diz, antes de rodar, o que muda num registro que vai a CSV e volta.",
      "Reconhece texto lido com a codificação errada e encontra onde a troca aconteceu.",
    ],
    selfCheck: [
      {
        question: "O programa terminou sem erro e leu 9.700 de 10.000 linhas. Foi um sucesso?",
        answer:
          "Não dá para saber, e por isso é um problema. As 300 podem ser linhas em branco, JSON cortado ou registros que o seu filtro jogou fora por engano. Se as cortadas forem justamente as respostas mais longas, a sua taxa de erro sai melhor do que é. Guarde cada linha recusada com número e motivo, e defina um limite: acima de tantas, o programa para em vez de seguir.",
      },
      {
        question: "Dá para acrescentar um registro no fim de um arquivo `.json` comum?",
        answer:
          "Não do jeito que se espera. Abrir com modo `a` e gravar outro objeto deixa dois JSON colados, que nenhum leitor comum aceita. Seria preciso ler tudo, incluir o item na lista e regravar o arquivo inteiro. Quando os registros chegam um a um, use JSONL: cada linha é completa por si, e acrescentar é só escrever mais uma com `\\n` no final.",
      },
      {
        question: "O campo `desconto` chegou vazio no CSV. Você grava zero?",
        answer:
          "Só se quem produziu o arquivo confirmar que vazio quer dizer zero. O CSV não distingue nulo de texto vazio, então a informação de que faltou se perdeu na gravação. Zero é uma afirmação: não houve desconto. Ausente é outra: não sabemos. Guarde `None`, conte quantos são e trate a ausência de propósito, porque uma média com zeros inventados fica baixa sem aviso.",
      },
    ],
  }),

  defineTopic("ae-python-tipos-e-modulos", {
    summary:
      "Dar forma aos dados com `dataclass` e `Enum`, dividir o programa em módulos e deixar que um verificador aponte o engano antes de o programa rodar.",
    why: 'O dicionário solto funciona até o projeto ter três arquivos. A partir daí, um escreve `"motivo"`, outro lê `"motivo_parada"`, um terceiro grava a demora em segundos e ninguém percebe até o relatório sair estranho. Tipos tornam essas suposições visíveis e conferíveis. Também mudam onde o erro aparece: em vez de surgir às três da manhã, longe da causa, ele surge no editor, na linha em que foi escrito. E separar o que calcula do que fala com o mundo é o que permite testar tudo isso sem rede.',
    subtopics: [
      {
        id: "ae-python-tipos-e-modulos--recado-que-nao-confere",
        text: 'Anotação de tipo é um recado: `def custo(c: Chamada) -> float`. Quem confere é uma ferramenta, antes de rodar. Durante a execução, o Python aceita `Chamada(ms="abc")` sem reclamar',
      },
      {
        id: "ae-python-tipos-e-modulos--dataclass",
        text: "`@dataclass` cria a classe a partir da lista de campos, já com construtor e comparação. `frozen=True` impede mexer no registro depois de criado, e lista como valor padrão exige `field(default_factory=list)`",
      },
      {
        id: "ae-python-tipos-e-modulos--enum-de-motivos",
        text: '`Enum` fecha a lista de valores: `Motivo("corte")` funciona e `Motivo("cortado")` levanta `ValueError` na hora. Com texto solto, o engano só aparece quando a soma por motivo não bate',
      },
      {
        id: "ae-python-tipos-e-modulos--ausencia-tem-tipo",
        text: "Ausência tem tipo: `saida: int | None` obriga quem usa a decidir o que fazer com `None`. Zero token e contagem desconhecida são coisas diferentes, e misturar as duas estraga a média",
      },
      {
        id: "ae-python-tipos-e-modulos--excecao-propria",
        text: 'Exceção própria carrega o que ajuda: `RegistroInvalido(linha=212, campo="ms", valor="abc")`. Quem chamou trata só esse caso, quem investiga sabe aonde ir, e `raise ... from erro` preserva a causa original',
      },
      {
        id: "ae-python-tipos-e-modulos--modulos-sem-no",
        text: "Cada arquivo é um módulo, e uma pasta deles é um pacote. Se `a` importa `b` e `b` importa `a`, os tipos que os dois usam pertencem a um terceiro arquivo, que não importa nenhum deles",
      },
      {
        id: "ae-python-tipos-e-modulos--protocol",
        text: "`Protocol` descreve o que uma peça sabe fazer, sem exigir herança: basta ter `responder(self, pedido: Pedido) -> Resposta`. O modelo real e o simulado cabem no mesmo lugar porque oferecem o mesmo método",
      },
      {
        id: "ae-python-tipos-e-modulos--puro-e-mundo",
        text: "Separe a função pura, que só calcula com o que recebeu, da que fala com rede, disco, relógio ou sorteio. Receba o relógio e o `Random(7)` como parâmetro, e o teste deixa de depender da hora e da sorte",
      },
      {
        id: "ae-python-tipos-e-modulos--duas-ferramentas",
        text: "Verificador de tipos e linter fazem trabalhos diferentes: o primeiro acha campo trocado e `None` esquecido, o segundo acha importação sem uso e nome reaproveitado. Rode os dois antes de cada commit",
      },
    ],
    tools: [
      "Verificador de tipos, como `mypy` ou o Pyright embutido no VS Code",
      "Ruff, para apontar enganos comuns e padronizar o formato",
      "`pyproject.toml`, com a configuração dos dois no mesmo lugar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: classes de dados",
        url: "https://docs.python.org/pt-br/3/library/dataclasses.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Tutorial do Python: erros e exceções",
        url: "https://docs.python.org/pt-br/3/tutorial/errors.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: suporte a dicas de tipo",
        url: "https://docs.python.org/pt-br/3/library/typing.html",
        free: true,
        lang: "pt-BR",
        note: "Página de consulta: procure por Protocol e pelo começo, sobre o que a anotação não faz.",
      },
      {
        kind: "documentacao",
        title: "Python: enumerações",
        url: "https://docs.python.org/pt-br/3/library/enum.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Ruff: linter e formatador",
        url: "https://docs.astral.sh/ruff/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que ataque o seu desenho de tipos com valores estranhos, não que o escreva. Ela é boa em imaginar o registro que ninguém previu. Desconfie quando a sugestão for `Any`, `cast` ou um comentário que manda o verificador ignorar a linha: isso cala o aviso e mantém o defeito.",
      prompt: `Critique os tipos abaixo como quem vai receber dados ruins de verdade. O programa lê registros de chamadas a um modelo e calcula custo e taxa de falha.

[cole as dataclasses, os Enum, a função de_dict e a exceção própria]

Três registros reais, com dados trocados: [cole]

1. Monte uma tabela com dez valores que passariam pelos meus tipos e estragariam um cálculo. Colunas: campo | valor | o que sai errado | onde deveria ser barrado (verificador, criação do objeto ou regra de negócio).
2. Aponte campo que usa None, zero ou texto vazio para dizer coisas diferentes.
3. Procure unidade escondida: campo de tempo, dinheiro ou tamanho cujo nome não diz a unidade.
4. Diga se algum módulo precisaria importar outro de volta por causa dessas definições.

Limites: não proponha biblioteca de validação, isso vem depois. Não use Any nem cast. Se um tipo está bom, não invente defeito.

Para as três linhas mais graves da tabela, escreva o caso de teste que falha hoje. Não escreva a correção.`,
    },
    challenge:
      "Pegue o programa que resume lotes e reescreva os dados com `dataclass`, `Enum` e uma função `de_dict` que levanta `RegistroInvalido` com o nome do campo. Antes, plante nove enganos no código: campo escrito errado, `None` ignorado, texto no lugar de número, motivo inexistente, segundos no lugar de milissegundos e outros quatro seus. Anote quem pegou cada um: o verificador, a criação do objeto, um teste ou ninguém. Entregue o antes e o depois, essa tabela e uma frase sobre os que passaram por tudo.",
    mastery: [
      "Explica o que a anotação garante, o que ela não garante e quem faz a conferência.",
      "Troca um dicionário por uma classe de dados sem mudar o resultado do programa.",
      "Desfaz uma importação em círculo movendo os tipos, sem importar dentro da função.",
      "Passa relógio e sorteio como parâmetro e mostra o teste que isso tornou possível.",
    ],
    selfCheck: [
      {
        question: "Você anotou `ms: int` e o programa aceitou um texto. Então para que serve?",
        answer:
          "Para a ferramenta que lê o código antes de ele rodar. Ela segue o valor de função em função e avisa onde um texto pode chegar a um campo numérico. O que vem de fora, como arquivo ou rede, ela não enxerga: para isso é preciso conferir na entrada, na função que transforma o dicionário em objeto. Depois dessa porta, o resto do programa pode confiar no tipo.",
      },
      {
        question: "Quando faz sentido capturar `Exception` em vez de um erro específico?",
        answer:
          "Na borda do programa, onde você registra o que houve e decide se encerra ou passa ao próximo item: o laço que processa um lote, por exemplo. No meio do código, capturar tudo esconde engano de digitação e campo ausente atrás da mesma mensagem genérica. A regra prática é capturar só aquilo que você sabe resolver ali; o resto deve subir com a causa junto.",
      },
      {
        question: "Por que um `Enum` para o motivo, se comparar textos também funciona?",
        answer:
          'Porque com texto o erro de digitação é um valor válido. `motivo == "cote"` é sempre falso, o programa não reclama e a contagem de cortes fica em zero. Com `Motivo.COTE` o verificador aponta que o nome não existe, e `Motivo("cote")` falha na leitura. De quebra, a lista fechada mostra a quem chega ao projeto quais finais uma chamada pode ter.',
      },
    ],
  }),

  defineTopic("ae-python-espera-simultanea", {
    summary:
      "Fazer várias perguntas ao modelo ao mesmo tempo com `asyncio`: teto de chamadas abertas, prazo para cada uma, cancelamento que fecha o que abriu e nenhuma resposta boa perdida por causa de uma ruim.",
    why: "Uma chamada ao modelo é quase toda espera. O computador fica parado enquanto a resposta vem de longe, e processar mil mensagens em fila pode levar horas sem que ele faça esforço nenhum. Esperar várias ao mesmo tempo resolve, e cria problemas que não existiam: abrir chamadas demais e ser bloqueado, uma falha que derruba o lote inteiro, uma resposta que nunca chega e segura todas as outras. O ganho de tempo é a parte fácil. O trabalho está em manter o controle.",
    subtopics: [
      {
        id: "ae-python-espera-simultanea--esperar-nao-ocupa",
        text: "Esperar a rede não ocupa o processador: dez perguntas de 2 segundos em fila levam 20; com até três abertas ao mesmo tempo, cerca de 8. O ganho vem de dividir a espera, não de uma máquina mais rápida",
      },
      {
        id: "ae-python-espera-simultanea--async-e-await",
        text: "`async def` cria uma função que sabe pausar, e `await` marca onde ela pausa. O laço de eventos é quem escolhe a próxima a andar; entre um `await` e outro, só ela roda",
      },
      {
        id: "ae-python-espera-simultanea--grupo-de-tarefas",
        text: "`asyncio.TaskGroup`, desde o Python 3.11, espera todas as tarefas; se uma falha, cancela as que faltam e levanta um grupo de exceções. Para não perder as boas, trate o erro dentro de cada tarefa e devolva um resultado marcado",
      },
      {
        id: "ae-python-espera-simultanea--teto-com-semaforo",
        text: "`asyncio.Semaphore(3)` deixa no máximo três chamadas abertas. Sem teto, um lote de 500 perguntas abre 500 de uma vez, e o fornecedor devolve 429, o código de limite excedido",
      },
      {
        id: "ae-python-espera-simultanea--dois-prazos",
        text: "Dois prazos: `asyncio.timeout(5)` em cada chamada e outro em volta do lote. O da chamada vai depois de entrar no semáforo; antes dele, o tempo parado na fila come o prazo e a pergunta morre sem ter sido feita",
      },
      {
        id: "ae-python-espera-simultanea--cancelar-e-limpar",
        text: "Cancelamento chega como exceção no `await`: feche conexão e arquivo em `finally` ou `async with` e deixe `CancelledError` seguir. Ela não herda de `Exception`, para que um `except Exception` não engula o pedido de parar",
      },
      {
        id: "ae-python-espera-simultanea--gerador-assincrono",
        text: "Resposta em pedaços se lê com `async for pedaco in resposta`. Se quem lê desiste no meio, a origem precisa saber: abra com `contextlib.aclosing`, que faz o `finally` do gerador rodar na hora e encerra a chamada",
      },
      {
        id: "ae-python-espera-simultanea--bloqueio-que-trava-todas",
        text: "Uma função comum e demorada dentro de `async def` trava todas: `time.sleep(3)` para as outras por 3 segundos. Use a versão assíncrona ou `asyncio.to_thread`; `asyncio.run(main(), debug=True)` avisa o que passou de 100 ms",
      },
    ],
    tools: [
      "`asyncio`, que já vem no Python",
      "Modelo simulado que conta quantas chamadas estão abertas",
      "HTTPX ou HTTPX2, clientes de rede com versão assíncrona",
      "`time.perf_counter`, para medir a espera de verdade",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: corrotinas, tarefas, grupos e prazos",
        url: "https://docs.python.org/pt-br/3/library/asyncio-task.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: semáforo e outras formas de sincronizar",
        url: "https://docs.python.org/pt-br/3/library/asyncio-sync.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: erros comuns com asyncio e modo de depuração",
        url: "https://docs.python.org/pt-br/3/library/asyncio-dev.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "FastAPI: concorrência e async explicados com hambúrgueres",
        url: "https://fastapi.tiangolo.com/pt/async/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "HTTPX: cliente assíncrono",
        url: "https://www.python-httpx.org/async/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Código assíncrono errado costuma funcionar no teste pequeno. Peça à IA que descreva a linha do tempo da sua função (quem está aberta em cada instante) e confira com o contador do simulado. Onde a descrição e a medida discordam está o que um dos dois não entendeu.",
      prompt: `Leia a função assíncrona abaixo e descreva o que acontece no tempo. Não a reescreva.

[cole a função e o modelo simulado]

Situação: 7 perguntas, teto de 3 abertas, prazo de 5 segundos. Durações: 1, 1, 9, 2, 1, 1, 2 segundos. A quinta levanta erro ao terminar.

1. Desenhe a linha do tempo em texto, uma linha por pergunta: entra na fila, começa, termina, e como termina. Diga o tempo total esperado.
2. Aponte quantas estavam abertas em cada segundo e se o teto foi respeitado.
3. Diga o que sobra das outras respostas quando a terceira estoura o prazo e quando a quinta falha.
4. Procure estes defeitos e cite a linha: prazo que conta o tempo de fila; erro que cancela o lote; CancelledError engolido; função comum que trava o laço; tarefa criada e nunca esperada; resposta fora da ordem da pergunta.
5. Escreva o que eu devo medir no simulado para provar ou derrubar a sua linha do tempo.

Se faltar informação para um item, diga qual. Não presuma versão de biblioteca.`,
    },
    challenge:
      "Dê ao modelo simulado um contador de chamadas abertas e escreva `perguntar_todas(perguntas, teto, prazo)`, que devolve os resultados na ordem das perguntas. Prepare 30 perguntas: duas falham, uma nunca responde. Meça o tempo total com teto 1, 3, 10 e 30 e anote o máximo de chamadas abertas em cada rodada. Depois troque uma espera assíncrona por `time.sleep` e mostre o efeito nas outras. Entregue a tabela de medidas, o código e a prova de que as 27 respostas boas sobrevivem, com as três ruins identificadas pelo motivo.",
    mastery: [
      "Prevê o tempo total de um lote a partir do teto e das durações, e confere medindo.",
      "Mantém as respostas boas quando uma chamada falha ou estoura o prazo.",
      "Coloca o prazo no ponto certo em relação ao semáforo e explica a diferença.",
      "Encontra a função que trava o laço usando o modo de depuração.",
      "Cancela um lote no meio e mostra que nada ficou aberto.",
    ],
    selfCheck: [
      {
        question: "Você trocou tudo por `async def` e o lote demora o mesmo. O que houve?",
        answer:
          "Provavelmente há um `for` com `await` dentro: cada pergunta espera a anterior terminar, e a fila continua igual. `async` só permite que as esperas se sobreponham; é preciso criar as tarefas e esperar pelo conjunto, com um `TaskGroup`. Outra causa é uma chamada bloqueante no meio, que segura o laço mesmo com várias tarefas criadas. Meça quantas ficam abertas: se o máximo for 1, é o primeiro caso ou o segundo.",
      },
      {
        question: "Uma de dez chamadas falhou e as nove respostas sumiram. Por quê?",
        answer:
          "É o comportamento do `TaskGroup`: a primeira exceção que sai de uma tarefa cancela as que ainda rodam e o bloco termina levantando o grupo de erros. Isso é bom quando as partes só fazem sentido juntas. Num lote de perguntas independentes, capture o erro dentro de cada tarefa e devolva um objeto que diga sucesso ou motivo da falha. Assim nenhuma exceção escapa e cada pergunta tem o seu final.",
      },
      {
        question: "`asyncio` acelera o cálculo de um percentil sobre dez milhões de números?",
        answer:
          "Não. Ali o processador trabalha o tempo todo, e não há espera para dividir. Pior: enquanto o cálculo roda, nenhuma outra tarefa anda. Para conta pesada, use outro processo ou uma biblioteca feita para isso, e deixe o `asyncio` para rede, disco e tudo que passa a maior parte do tempo esperando alguém de fora responder.",
      },
    ],
  }),

  defineTopic("ae-testes-do-que-e-seu", {
    summary:
      "Separar o que no sistema tem resposta única, e merece teste exato, do que varia, e merece outra prova; e ensaiar corte, recusa, demora e JSON torto sem rede nem gasto.",
    why: "Diante de um modelo que responde diferente a cada vez, muita equipe conclui que não dá para testar e deixa de testar também a parte que é dela. Só que montar a entrada, ler a resposta, somar custo, respeitar prazo e decidir o que fazer com uma recusa são código comum, com certo e errado. Ali também há defeito. Testar isso roda em segundos, não custa nada e libera a atenção para a pergunta difícil, que é se a resposta do modelo presta.",
    subtopics: [
      {
        id: "ae-testes-do-que-e-seu--o-que-pede-igualdade",
        text: "Merece igualdade exata: montagem da entrada, leitura da resposta, cálculo de custo, escolha do caminho. Mesma entrada, mesma saída, sempre; se o teste oscila, há relógio, sorteio ou rede escondidos ali",
      },
      {
        id: "ae-testes-do-que-e-seu--propriedade-para-o-que-varia",
        text: "Para o que varia, confira uma propriedade: o assunto está na lista, o trecho citado existe na mensagem, a soma não é negativa. Comparar a frase inteira do modelo quebra amanhã sem que ninguém tenha errado",
      },
      {
        id: "ae-testes-do-que-e-seu--tres-substitutos",
        text: "Três substitutos para o modelo: o dublê devolve o que você mandou, a gravação repete uma resposta real de certo dia, o simulado tem comportamento e erra sob semente. A gravação envelhece, então anote a data e o modelo",
      },
      {
        id: "ae-testes-do-que-e-seu--preparo-e-tabela",
        text: "No `pytest`, `fixture` prepara o que vários testes usam, e `@pytest.mark.parametrize` roda a mesma conferência sobre uma tabela. Caso novo vira uma linha a mais, com um `id` que diz o que ele prova",
      },
      {
        id: "ae-testes-do-que-e-seu--falha-primeiro",
        text: "Comece pela falha: JSON cortado no meio, recusa com texto vazio, campo a mais, acento quebrado, prazo vencido. Diga o que o programa devolve em cada uma; `pytest.raises` confere que o erro foi o certo",
      },
      {
        id: "ae-testes-do-que-e-seu--relogio-e-sorteio-de-fora",
        text: "Relógio e sorteio entram por parâmetro: o teste de prazo avança 30 segundos sem esperar 30 segundos. Teste que dorme de verdade é lento e falha quando a máquina está ocupada",
      },
      {
        id: "ae-testes-do-que-e-seu--lento-e-pago-separados",
        text: 'Separe o teste que custa com uma marca, `@pytest.mark.pago`, registrada na configuração, e rode `pytest -m "not pago"` no dia a dia. Os poucos pagos têm hora marcada e teto de gasto',
      },
      {
        id: "ae-testes-do-que-e-seu--teste-que-reprova",
        text: "Teste que nunca reprovou não provou nada: estrague o código de propósito, troque `<=` por `<`, apague um `if`, e veja se algum acusa. Se todos passam com o defeito dentro, falta um caso",
      },
      {
        id: "ae-testes-do-que-e-seu--onde-o-teste-termina",
        text: "Teste responde sim ou não sobre o seu código; avaliação responde quantas vezes o sistema acerta. Exigir taxa mínima de acerto num teste comum, com modelo de verdade, cria um alarme que toca por sorteio",
      },
    ],
    tools: [
      "`pytest`, com uma pasta `tests` ao lado do código",
      "Modelo simulado com semente e falha sob comando",
      "`unittest.mock`, para trocar uma peça só naquele teste",
      "Respostas gravadas em arquivo, com data e nome do modelo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pytest: primeiros passos",
        url: "https://docs.pytest.org/en/stable/getting-started.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pytest: rodar o mesmo teste sobre uma tabela",
        url: "https://docs.pytest.org/en/stable/how-to/parametrize.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pytest: marcar testes e escolher quais rodam",
        url: "https://docs.pytest.org/en/stable/how-to/mark.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: unittest.mock",
        url: "https://docs.python.org/pt-br/3/library/unittest.mock.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "A IA escreve muitos testes que repetem o que o código já faz, e todos passam. Inverta: peça defeitos sutis e veja se a sua suíte os derruba. Os sobreviventes mostram onde falta caso, e escrever esse caso é a parte que ensina.",
      prompt: `Quero medir se os meus testes pegam defeito. Você vai sabotar o código; eu vou descobrir quem percebe.

Função sob teste: [cole o interpretador da resposta do modelo]
O que ela promete: [liste as regras, uma por linha]
Meus testes: [cole]

1. Crie seis versões da função, cada uma com um único defeito pequeno e plausível. Varie: limite trocado, caso ausente ignorado, recusa tratada como sucesso, exceção engolida, unidade errada, ordem de conferência invertida.
2. Cada versão precisa rodar e funcionar no caso comum. Nada de erro de sintaxe nem defeito gritante.
3. Entregue as seis numeradas, sem dizer onde está o defeito.
4. Espere eu informar quais foram derrubadas.
5. Só então, para cada sobrevivente, diga qual promessa ela quebra. Não escreva o teste que falta: descreva a situação em uma frase e deixe comigo.

Se uma promessa da minha lista for vaga a ponto de não dar para dizer se um comportamento a quebra, avise antes de começar.`,
    },
    challenge:
      "Escreva `interpretar(resposta)`, que recebe os cinco campos do modelo simulado e devolve uma triagem ou um motivo de falha. Monte uma tabela com pelo menos doze casos, dos quais oito são de falha. Peça a alguém, ou a uma IA, seis cópias da função com um defeito escondido em cada e rode a sua tabela contra elas. Acrescente casos até derrubar as seis sem reprovar a versão certa. Entregue a tabela, a matriz de versão por caso e uma nota sobre o defeito que mais demorou a cair. Tudo deve rodar em menos de 5 segundos e sem rede.",
    mastery: [
      "Classifica cada função do projeto em exata, variável ou de fronteira com o mundo.",
      "Escreve o teste de uma recusa e o de um corte antes do teste do caso feliz.",
      "Mostra um defeito plantado que a suíte derruba e outro que ela não vê.",
      "Roda a suíte inteira sem rede, sem espera real e sem depender da hora.",
    ],
    selfCheck: [
      {
        question: 'Por que `assert resposta == "Assunto: troca"` é frágil se o sistema acertou?',
        answer:
          "Porque confunde o que importa com a forma como veio escrito. Amanhã o modelo responde `Assunto: Troca.` e o teste reprova uma resposta certa. Primeiro transforme o texto em um valor da sua lista, com uma função sua, e teste essa função com igualdade exata. Depois confira só a propriedade: o valor é um dos assuntos aceitos. Se o assunto é o correto já é pergunta de avaliação.",
      },
      {
        question: "Todos os testes usam um dublê que responde certo. O que eles não provam?",
        answer:
          "Que o serviço real se comporta como o dublê. Se o fornecedor criar um motivo de parada novo ou mudar o nome de um campo, a suíte continua verde e o sistema quebra. Por isso existe um conjunto pequeno, separado e agendado, que chama o serviço de verdade e confere só a forma da resposta. O dublê também esconde a falha: ensine-o a cortar, recusar e demorar.",
      },
      {
        question:
          "Um teste passa sozinho e falha às vezes quando a suíte inteira roda. Por onde começar?",
        answer:
          "Pelo que ele divide com os outros: arquivo gravado no mesmo lugar, variável de ambiente alterada, sorteio sem semente própria ou relógio real. Rode-o em outra ordem para achar quem o atrapalha. O conserto é dar a cada teste a sua pasta temporária, a sua semente e o seu relógio. Marcar para repetir até passar só ensina a equipe a ignorar o vermelho.",
      },
    ],
  }),

  defineTopic("ae-sql-para-investigar-chamadas", {
    summary:
      "Colocar os registros numa tabela e perguntar com SQL qual versão falha mais, demora mais e gasta mais por tarefa resolvida, sem deixar a junção multiplicar linhas nem o nulo sumir da conta.",
    why: "Quando os registros passam de alguns milhares, cada pergunta nova em Python vira um programa novo. Em SQL vira uma frase. Essa linguagem é a que a equipe de dados, o painel e o banco já falam, então a mesma consulta serve para investigar hoje e para vigiar amanhã. O risco dela é outro: a consulta errada não dá erro, dá um número. Um custo dobrado por causa de uma junção ou uma taxa de falha que esqueceu os nulos parecem tão convincentes quanto os valores certos.",
    subtopics: [
      {
        id: "ae-sql-para-investigar-chamadas--tres-tabelas",
        text: "Três tabelas bastam para começar: `chamadas` (uma linha por chamada), `versoes` (o que estava no ar) e `rotulos` (o que uma pessoa achou da resposta). Antes de consultar, diga em voz alta o que é uma linha de cada uma",
      },
      {
        id: "ae-sql-para-investigar-chamadas--escolher-filtrar-ordenar",
        text: "`SELECT` escolhe colunas, `WHERE` escolhe linhas, `ORDER BY` põe em ordem e `LIMIT` corta. Olhe vinte linhas cruas antes de somar qualquer coisa: a coluna nem sempre guarda o que o nome promete",
      },
      {
        id: "ae-sql-para-investigar-chamadas--taxa-por-versao",
        text: "Taxa de falha com `GROUP BY versao`: `COUNT(*) FILTER (WHERE motivo <> 'fim')` sobre `COUNT(*)`. Multiplique por `1.0` antes; no SQLite e no PostgreSQL, inteiro dividido por inteiro dá inteiro, e a taxa vira zero",
      },
      {
        id: "ae-sql-para-investigar-chamadas--nulo-some-calado",
        text: "`NULL` some sem avisar: `motivo <> 'fim'` não é verdadeiro quando o motivo é nulo, e a chamada sai da contagem de falhas. `IS DISTINCT FROM` a inclui; e `AVG` ignora o nulo em vez de tratá-lo como zero",
      },
      {
        id: "ae-sql-para-investigar-chamadas--juncao-que-multiplica",
        text: "Junção que multiplica: se duas pessoas rotularam a mesma chamada, `JOIN rotulos` devolve duas linhas e o custo dela dobra. Resuma os rótulos para uma linha por chamada antes de juntar, e compare o total com o de antes",
      },
      {
        id: "ae-sql-para-investigar-chamadas--percentil-com-janela",
        text: "Percentil com janela: `ROW_NUMBER() OVER (PARTITION BY versao ORDER BY ms)` numera as demoras dentro de cada versão; a menor com posição a partir de `0.95 * n` é a resposta. No PostgreSQL, `percentile_disc` faz isso pronto",
      },
      {
        id: "ae-sql-para-investigar-chamadas--consulta-em-etapas",
        text: "`WITH` dá nome a cada etapa: primeiro o custo por tarefa, depois a taxa, por fim o quadro. Cada etapa roda sozinha, e é assim que se acha o ponto exato em que o número ficou estranho",
      },
      {
        id: "ae-sql-para-investigar-chamadas--valor-por-parametro",
        text: "Valor entra por parâmetro: `execute(\"... WHERE versao = ?\", (versao,))`. Colar o texto na consulta deixa quem digitou mudar a pergunta: `v1' OR '1'='1` devolve a tabela inteira",
      },
      {
        id: "ae-sql-para-investigar-chamadas--do-arquivo-ao-banco",
        text: "Do JSONL ao banco com o `sqlite3` do Python: `executemany` carrega, `commit` confirma e `SELECT COUNT(*)` tem de bater com o arquivo. Sem o `commit`, tudo parece certo até você fechar o programa",
      },
    ],
    tools: [
      "SQLite, um banco inteiro dentro de um arquivo, e o módulo `sqlite3`",
      "Programa `sqlite3` no terminal, para consultar sem escrever código",
      "Uma tabela pequena de dez linhas, com resposta calculada à mão",
      "PostgreSQL, quando várias pessoas ou serviços gravarem ao mesmo tempo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: módulo sqlite3, com tutorial",
        url: "https://docs.python.org/pt-br/3/library/sqlite3.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial da linguagem SQL",
        url: "https://www.postgresql.org/docs/current/tutorial-sql.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas em etapas com WITH",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de janela",
        url: "https://sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve SQL fluente e não sabe o que é uma linha da sua tabela. Diga isso a ela antes de pedir a consulta. Depois confira contra um banco de dez linhas cuja resposta você calculou no papel, com um nulo e uma chamada rotulada duas vezes lá dentro.",
      prompt: `Escreva uma consulta e me ajude a desconfiar dela. Banco: SQLite.

Tabelas, com o que é UMA linha de cada:
- chamadas(id, tarefa_id, versao, motivo, entrada, saida, ms, custo): uma chamada ao modelo; uma tarefa pode ter várias, por causa das repetições
- rotulos(chamada_id, pessoa, certo): a opinião de uma pessoa; pode haver zero, uma ou mais por chamada
Mudanças no meu caso: [descreva]

Pergunta em português: [ex.: custo por tarefa que deu certo, por versão]
O que conta como "deu certo": [defina]

Entregue:
1. A consulta em etapas com WITH, cada etapa com um comentário dizendo o que é uma linha dela.
2. Para cada junção, quantas linhas podem sair para uma linha da esquerda.
3. O que a consulta faz com motivo nulo, tarefa sem rótulo e versão sem nenhuma chamada boa.
4. Um banco de teste com até 10 linhas em que uma versão ingênua desta consulta daria outro número. Mostre os dois números.
5. Duas consultas de conferência: uma compara o custo total antes e depois da junção, outra conta as linhas que ficaram de fora.

Se a pergunta admitir duas leituras, mostre as duas e espere eu escolher.`,
    },
    challenge:
      "Gere cinco mil chamadas com o modelo simulado, em três versões, sendo uma delas mais lenta e outra mais barata e com mais falhas. Carregue tudo no SQLite e some rótulos de duas pessoas em 300 delas. Responda com consulta: taxa de falha, percentil 95 e custo por tarefa resolvida de cada versão. Escreva de propósito a versão errada do custo, com a junção que multiplica, e mostre a diferença. Entregue o arquivo de consultas, o quadro final, o banco de dez linhas que serviu de prova e um parágrafo dizendo qual versão você manteria.",
    mastery: [
      "Diz o que é uma linha do resultado de cada etapa de uma consulta.",
      "Percebe que uma junção multiplicou linhas comparando dois totais.",
      "Calcula percentil por versão com função de janela e confere no papel.",
      "Mostra um caso em que o nulo muda a taxa de falha e corrige a consulta.",
      "Reescreve uma consulta com texto colado usando parâmetro.",
    ],
    selfCheck: [
      {
        question: "O custo total dobrou depois que você juntou a tabela de rótulos. O que houve?",
        answer:
          "Cada chamada rotulada por duas pessoas virou duas linhas, e o custo dela foi somado duas vezes. Chamadas sem rótulo, por outro lado, sumiram, porque o `JOIN` comum só mantém quem tem par. Os dois erros podem até se compensar e esconder o problema. Resuma os rótulos para uma linha por chamada numa etapa anterior, use `LEFT JOIN` e confira se o total de custo ficou igual ao da tabela original.",
      },
      {
        question: "A taxa de falha de uma versão deu exatamente zero. Você comemora?",
        answer:
          "Antes, desconfie da conta. Se `COUNT(*) FILTER (...)` foi dividido por `COUNT(*)`, os dois são inteiros, e 3 dividido por 40 dá 0. Multiplique por `1.0`. Se já estava certo, veja se as falhas chegam com motivo nulo, porque a comparação com `<>` não as conta. Por fim, olhe quantas chamadas a versão teve: zero falha em cinco chamadas não diz quase nada.",
      },
      {
        question: "Por que não usar formatação de texto para montar a consulta, se o dado é seu?",
        answer:
          "Porque o dado raramente é só seu. O nome da versão vem de um arquivo, a busca vem de uma tela, e um dia chega um valor com aspas. No melhor caso a consulta quebra; no pior, ela passa a perguntar outra coisa e devolve o que não devia. Com `?` o banco recebe a consulta e o valor em separado, e nenhum conteúdo consegue virar comando.",
      },
    ],
  }),
];
