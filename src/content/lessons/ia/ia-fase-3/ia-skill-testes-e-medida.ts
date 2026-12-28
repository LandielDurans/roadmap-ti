import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-skill-testes-e-medida",
  opening:
    "O Nilo descreve as fotos de um jornal de bairro para quem usa leitor de tela. Escreveu uma skill, gostou do primeiro texto e espalhou para a equipe. Um mês depois, descobriu que uma colega nunca a tinha instalado. Os textos dela eram iguais aos dele e saíam na metade do tempo. O Nilo tinha testado a skill. Só não tinha testado a falta dela.",
  goal: "No fim você decide se vale medir, monta dois braços que só diferem na skill, lê mediana e faixa de três rodadas, calcula o custo de cada acerto e transforma um quadro de números numa decisão.",
  chapters: [
    {
      id: "antes-da-primeira-linha",
      title: "Antes da primeira linha",
      covers: [
        "ia-skill-testes-e-medida--linha-de-base",
        "ia-skill-testes-e-medida--ponto-de-equilibrio",
      ],
      blocks: [
        {
          k: "texto",
          text: "Rode a tarefa sem skill nenhuma, em três sessões novas, antes de escrever qualquer coisa. Isso é a linha de base. Se o Claude acertar nas três, você acaba de economizar uma skill. Se errar, os erros são o conteúdo dela: `passou de 200 caracteres`, `ignorou o texto da placa`. Uma skill que não responde a nenhum erro da linha de base responde a uma vontade sua.",
        },
        {
          k: "comparacao",
          left: {
            title: "Do jeito do Nilo",
            verdict: "evite",
            text: "Escreve a skill, roda uma vez, gosta. A única coisa provada é que o Claude consegue fazer a tarefa, e isso talvez já fosse verdade antes.",
          },
          right: {
            title: "Do jeito que mede",
            verdict: "prefira",
            text: "Roda sem ela, anota três erros, escreve a skill para eles e roda de novo. Se os erros sumirem, foi ela.",
          },
        },
        {
          k: "texto",
          text: "Medir também custa: o seu tempo e as rodadas, que gastam uso. Some o que você vai gastar para criar e medir e divida pelo que a skill economiza por vez. O resultado é o número de usos até empatar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-ela-se-paga",
            kind: "numero",
            level: "aquecimento",
            title: "Quando ela se paga",
            prompt:
              "O Nilo calcula 3 horas para escrever a skill e 1 hora para medir. Ela tiraria 4 minutos de cada foto, e o jornal publica 5 fotos por semana. Em quantas semanas o tempo gasto volta?",
            answer: 12,
            tolerance: 0,
            unit: "semanas",
            hints: [
              "Passe tudo para minutos: quanto ele gasta e quanto economiza por semana?",
              "São 240 minutos de um lado e 20 por semana do outro.",
            ],
            explain:
              "Doze semanas. Para um jornal que sai o ano todo, compensa. Se a conta desse dois anos, ele teria duas saídas honestas: não criar, ou medir menos, com três casos, uma rodada de cada e a leitura do que aconteceu. A medida completa é para skill diária, de equipe ou de erro caro.",
          },
        },
      ],
    },
    {
      id: "casos-e-criterios",
      title: "Casos e critérios",
      covers: ["ia-skill-testes-e-medida--casos", "ia-skill-testes-e-medida--criterios"],
      blocks: [
        {
          k: "texto",
          text: "Um caso é um pedido real com os arquivos que vieram junto. Comece com três e cresça até uns dez, conforme os erros aparecerem.",
        },
        {
          k: "lista",
          items: [
            "Um pedido comum: a foto da feira, com gente e barracas.",
            "Um caso de borda: uma placa cheia de texto, que não cabe no limite.",
            "Um em que o certo é parar: a foto não veio, ou está escura demais. Aqui, entregar uma descrição é errar.",
          ],
        },
        {
          k: "texto",
          text: "Guarde cada caso num arquivo, ao lado da skill, com a foto. Daqui a seis meses você vai querer repetir exatamente o mesmo pedido, e a memória não serve para isso.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "casos/02-placa/caso.txt",
          code: `pedido: descreve essa pra coluna de sábado? é a placa nova da praça
arquivo: placa-praca.jpg
esperado: as palavras da placa, sem cortar o horário
critérios:
- tem até 200 caracteres
- traz "aberta das 6h às 22h"`,
          notes: [
            { from: 1, text: "Copiado da mensagem de verdade, com o jeito de quem pediu." },
            { from: 3, text: "O que uma pessoa cuidadosa entregaria, em uma linha." },
            { from: 5, to: 6, text: "Os dois se respondem com um comando, sem opinião." },
          ],
        },
        {
          k: "texto",
          text: "Critério é uma pergunta de sim ou não com prova: o texto tem até 200 caracteres, as palavras da placa estão lá. O que um comando consegue conferir, deixe com ele. O que é gosto, como o texto soar natural, vai para uma pessoa que não sabe qual lado escreveu cada um. E olhe os critérios de novo depois da primeira passada: o que passa sempre, com e sem a skill, não mede a skill.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-criterio-que-nao-mede",
            kind: "achar-linha",
            level: "pratica",
            title: "O critério que não mede",
            prompt:
              "O quadro mostra em quantas de três rodadas cada critério passou, sem e com a skill. Os números são de exemplo. Marque as três linhas que devem sair ou ser reescritas, porque não dizem nada sobre a skill.",
            lang: "texto",
            code: `tem até 200 caracteres: sem 1, com 3
está em português: sem 3, com 3
traz o texto da placa: sem 0, com 3
ficou agradável de ler: sem ?, com ?
diz quantas pessoas aparecem: sem 3, com 1
não começa com "imagem de": sem 0, com 2
descreve a foto que foi enviada: sem 3, com 3`,
            lines: [2, 4, 7],
            hints: [
              "Compare os dois números. Quando são iguais e cheios, quem acertou foi o Claude sozinho.",
              "Uma linha piorou com a skill. Isso é informação, e das mais importantes.",
            ],
            explain:
              "Português e foto certa passam sempre, então só enfeitam a nota. `Agradável` não tem resposta de sim ou não. A linha das pessoas fica: ela mostra que a skill estragou algo que funcionava, provavelmente ao apertar o limite de tamanho.",
          },
        },
      ],
    },
    {
      id: "dois-bracos-iguais",
      title: "Dois braços iguais",
      covers: ["ia-skill-testes-e-medida--bracos-iguais"],
      blocks: [
        {
          k: "texto",
          text: "Cada lado da comparação é um braço: um com a skill, outro sem. Tudo o mais precisa ser igual, senão você mede outra coisa. A armadilha mais comum é testar a skill na mesma conversa em que ela foi escrita. O Claude já sabe o que você quer, porque vocês acabaram de discutir, e acerta até com um arquivo vazio.",
        },
        {
          k: "texto",
          text: "No Claude Code, uma skill pessoal ou do projeto se desliga nas configurações, em `skillOverrides`, com o valor `off`. Não apague a pasta: é fácil esquecer de devolver. Se ela veio num plugin, essa configuração não a alcança, e o caminho é `claude plugin eval`.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "sem-a-skill.json, para o braço sem ela",
          code: `{
  "skillOverrides": {
    "descrever-foto": "off"
  }
}`,
          notes: [
            {
              from: 3,
              text: "O arquivo entra pela opção `--settings`. O outro braço usa um arquivo igual, com `on`.",
            },
          ],
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Uma rodada do braço sem a skill, no seu computador",
          code: `mkdir /tmp/rodada-1 && cp casos/02-placa/placa-praca.jpg /tmp/rodada-1
cd /tmp/rodada-1
claude -p "descreve essa pra coluna de sábado? é a placa nova da praça" \\
  --model opus --effort medium \\
  --settings ~/medida/sem-a-skill.json \\
  --output-format json > ~/medida/placa-sem-1.json`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "Pasta nova a cada rodada, e só com a foto. O `caso.txt` tem a resposta esperada: se ele estiver ali, o Claude pode ler. Se a skill é do projeto, e não pessoal, copie também a pasta `.claude/skills/`, nos dois braços. Sem ela, o braço com a skill também roda sem.",
            },
            {
              from: 4,
              text: "Modelo e esforço escritos no comando, para não herdar o padrão que você mudou ontem.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "iguale-os-bracos",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Iguale os braços",
            prompt:
              "O Nilo anotou como ia comparar, e o programa procura o que estraga a medida. Corrija os valores e rode até a lista sumir:\n- cada rodada numa sessão nova, dentro de uma cópia limpa da pasta;\n- modelo e esforço iguais nos dois braços;\n- a skill ligada num e desligada no outro;\n- em `ordem`, três pares com um de cada braço, e quem começa muda de um par para o seguinte.",
            setup: `import unicodedata

CAMPOS = ("modelo", "esforco", "sessao", "pasta", "skill")
NOMES = {"esforco": "esforço"}


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).strip().lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def ler(braco):
    lido = {simples(k): simples(v) for k, v in dict(braco).items()}
    return {c: lido.get(c, "") for c in CAMPOS}


def ver_ambiente(com, sem):
    achados = []
    for nome, braco in (("com", ler(com)), ("sem", ler(sem))):
        if braco["sessao"] != "nova":
            achados.append(f"{nome}: a sessão já sabe demais, use nova")
        if braco["pasta"] != "copia limpa":
            achados.append(f"{nome}: a pasta tem restos de outro trabalho, use cópia limpa")
    return achados


def ver_diferencas(com, sem):
    a, b = ler(com), ler(sem)
    return [f"{NOMES.get(c, c)} diferente: {a[c]} e {b[c]}" for c in ("modelo", "esforco") if a[c] != b[c] or not a[c]]


def ver_skill(com, sem):
    a, b = ler(com)["skill"], ler(sem)["skill"]
    ligada = a in ("on", "true", "ligada")
    desligada = b in ("off", "false", "desligada")
    return [] if ligada and desligada else [f"skill: está {a or '?'} no com e {b or '?'} no sem"]


def ver_ordem(ordem):
    itens = [simples(x) for x in list(ordem)]
    pares = [itens[i : i + 2] for i in range(0, len(itens), 2)]
    if len(itens) != 6 or any(sorted(p) != ["com", "sem"] for p in pares):
        return ["ordem: são três pares, cada um com um com e um sem"]
    comecos = [p[0] for p in pares]
    if comecos[0] == comecos[1] or comecos[1] == comecos[2]:
        return ["ordem: o mesmo braço começa dois pares seguidos"]
    return []


def conferir(com, sem, ordem):
    achados = ver_ambiente(com, sem) + ver_diferencas(com, sem) + ver_skill(com, sem) + ver_ordem(ordem)
    for a in achados or ["os braços só diferem na skill: pode medir"]:
        print("-", a)
`,
            starter: `com = {
    "modelo": "opus",
    "esforço": "high",
    "sessão": "a mesma em que escrevi a skill",
    "pasta": "cópia limpa",
    "skill": "on",
}
sem = {
    "modelo": "sonnet",
    "esforço": "medium",
    "sessão": "nova",
    "pasta": "a do trabalho",
    "skill": "on",
}
ordem = ["com", "com", "com", "sem", "sem", "sem"]

conferir(com, sem, ordem)
`,
            solution: `com = {
    "modelo": "opus",
    "esforço": "medium",
    "sessão": "nova",
    "pasta": "cópia limpa",
    "skill": "on",
}
sem = {
    "modelo": "opus",
    "esforço": "medium",
    "sessão": "nova",
    "pasta": "cópia limpa",
    "skill": "off",
}
ordem = ["com", "sem", "sem", "com", "com", "sem"]

conferir(com, sem, ordem)
`,
            tests: [
              {
                name: "as rodadas começam do zero, em pasta limpa",
                hint: "Vale para os dois braços: `nova` na sessão e `cópia limpa` na pasta.",
                expr: "ver_ambiente(com, sem)",
                expect: "[]",
              },
              {
                name: "modelo e esforço são iguais",
                hint: "Escolha um de cada e repita nos dois. Qual você escolhe não importa para a comparação.",
                expr: "ver_diferencas(com, sem)",
                expect: "[]",
              },
              {
                name: "a skill está ligada num braço e desligada no outro",
                hint: "Hoje as duas estão com `on`. O valor que desliga está no arquivo de configuração acima.",
                expr: "ver_skill(com, sem)",
                expect: "[]",
              },
              {
                name: "a ordem alterna quem começa",
                hint: "Pense em pares. Se o primeiro começa com `com`, o segundo começa com `sem`.",
                expr: "ver_ordem(ordem)",
                expect: "[]",
              },
            ],
            hints: [
              "Rode primeiro: cada linha da lista aponta um campo.",
              "Compare os dois blocos campo por campo. No fim, só uma linha deve ser diferente.",
            ],
            explain:
              "Com o plano antigo, o braço com a skill tinha um modelo maior, mais esforço e uma conversa cheia de dicas. Ganharia de qualquer jeito. A ordem alternada dilui o que muda com a hora, como a lentidão do serviço. Antes de medir de verdade, abra cada braço e confira em `/context` se a skill aparece só num deles.",
          },
        },
      ],
    },
    {
      id: "tres-rodadas",
      title: "Três rodadas",
      covers: ["ia-skill-testes-e-medida--rodadas"],
      blocks: [
        {
          k: "texto",
          text: "O mesmo pedido, com tudo igual, sai diferente a cada vez. Uma rodada só mostra o que pode acontecer. Rode pelo menos três por caso e por braço e guarde dois números: a mediana, que é o valor do meio quando você põe em ordem, e a faixa, que vai do menor ao maior.",
        },
        {
          k: "texto",
          text: "Compare dentro de cada caso. Se as faixas não se encostam, há sinal de diferença. Se se sobrepõem, você ainda não provou nada, nem que a skill ajuda nem que atrapalha: faça mais rodadas ou aceite a dúvida. E não junte casos de tamanhos diferentes numa conta só. Uma foto simples de 30 segundos e uma placa de 5 minutos dão uma faixa enorme, e qualquer ganho some dentro dela.",
        },
        {
          k: "pense",
          question:
            "Três rodadas com a skill: 5, 5 e 1 critérios cumpridos. A mediana é 5. Você publicaria essa skill?",
          answer:
            "Ainda não. A mediana ignora de propósito o valor estranho, e aqui o estranho é o que interessa: em uma de três vezes ela falhou feio. Leia a transcrição dessa rodada. Costuma ser uma instrução que dá para entender de dois jeitos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "mediana-e-faixa",
            kind: "lacunas",
            level: "pratica",
            title: "Mediana e faixa",
            prompt:
              "Segundos de cada rodada, em números de exemplo. Preencha as medianas e responda `sim` ou `não` sobre as faixas.",
            lang: "texto",
            template:
              "Feira, sem a skill: 40, 46, 41\nFeira, com a skill: 33, 29, 31\nPlaca, sem a skill: 38, 52, 45\nPlaca, com a skill: 47, 36, 41\n\nFeira, mediana sem: {{1}}\nFeira, mediana com: {{2}}\nPlaca, mediana sem: {{3}}\nPlaca, mediana com: {{4}}\nAs faixas da feira se sobrepõem? {{5}}\nAs faixas da placa se sobrepõem? {{6}}",
            blanks: [
              { accept: ["41", "41 s", "41 segundos"], ignoreCase: true },
              { accept: ["31", "31 s", "31 segundos"], ignoreCase: true },
              { accept: ["45", "45 s", "45 segundos"], ignoreCase: true },
              { accept: ["41", "41 s", "41 segundos"], ignoreCase: true },
              { accept: ["não", "nao", "n"], ignoreCase: true },
              { accept: ["sim", "s"], ignoreCase: true },
            ],
            hints: [
              "Ponha os três números em ordem crescente. O do meio é a mediana.",
              "Para a faixa, olhe o maior de um lado e o menor do outro. Algum valor cabe nos dois intervalos?",
            ],
            explain:
              "Na feira, o pior tempo com a skill, 33, é melhor que o melhor sem ela, 40. Na placa a mediana também caiu, de 45 para 41, mas as faixas vão de 38 a 52 e de 36 a 47. Quem olha só a mediana anuncia dois ganhos e tem prova de um.",
          },
        },
      ],
    },
    {
      id: "o-que-anotar",
      title: "O que anotar",
      covers: ["ia-skill-testes-e-medida--o-que-anotar"],
      blocks: [
        {
          k: "texto",
          text: "Com `claude -p` e `--output-format json`, o Claude Code devolve a resposta junto com um bloco de medidas. Guarde o bloco inteiro de cada rodada num arquivo. Você não sabe hoje qual número vai explicar a surpresa de amanhã.",
        },
        {
          k: "tabela",
          caption: "Os campos que mais ajudam",
          head: ["Campo", "Cuidado ao ler"],
          rows: [
            ["`num_turns` e `duration_ms`", "Voltas e tempo. O tempo depende também do serviço"],
            [
              "`modelUsage`",
              "Tokens por modelo, com os subagentes. O campo `usage` conta só a conversa principal",
            ],
            [
              "`total_cost_usd`",
              "Estimativa feita no seu computador. Serve para comparar braços, e não para fechar conta",
            ],
            ["`permission_denials`", "O que foi negado e pode ter mudado o caminho"],
            ["`is_error`", "Se a rodada acabou em erro. Confira antes de usar a resposta"],
          ],
        },
        {
          k: "texto",
          text: "Não some tokens de entrada, de cache e de saída como se fossem iguais: eles têm pesos diferentes. O custo estimado já aplica os pesos, e por isso resume melhor. Anote à parte uma coisa que ninguém lembra: a skill abriu? Empate entre os dois braços pode ser só uma skill que ninguém chamou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-pergunta-e-o-campo",
            kind: "associar",
            level: "aquecimento",
            title: "A pergunta e o campo",
            prompt: "Cada pergunta do Nilo tem uma resposta anotada. Ligue os pares.",
            pairs: [
              {
                left: "A rodada quebrou antes de terminar?",
                right: "`is_error`",
              },
              {
                left: "Quantas idas e voltas ele deu até entregar?",
                right: "`num_turns`",
              },
              {
                left: "Quantos tokens foram gastos, com os ajudantes na conta?",
                right: "`modelUsage`",
              },
              {
                left: "Por que ele desistiu do script e fez à mão?",
                right: "`permission_denials`",
              },
              {
                left: "Qual dos dois braços pesa mais no bolso?",
                right: "`total_cost_usd`",
              },
            ],
            hints: [
              "Os ajudantes são subagentes. Um dos campos da tabela os inclui, e outro não.",
              "Quando ele muda de caminho sem explicação, procure uma licença que faltou.",
            ],
            explain:
              "Rodada com erro não entra na mediana: ou você repete, ou conta como reprovada, e a regra vale para os dois braços. Uma negação de permissão costuma explicar o resultado mais estranho do lote.",
          },
        },
      ],
    },
    {
      id: "do-numero-a-decisao",
      title: "Do número à decisão",
      covers: [
        "ia-skill-testes-e-medida--ler-a-diferenca",
        "ia-skill-testes-e-medida--ler-transcricoes",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "O que fazer com cada resultado",
          head: ["Com a skill", "Decisão"],
          rows: [
            ["Acerta mais e gasta menos", "Fica"],
            ["Acerta mais e gasta mais", "Depende de quanto vale o acerto"],
            ["Acerta igual e gasta mais", "Corte linhas ou apague"],
            ["Não foi aberta", "Volte à descrição. O resto da medida não vale"],
          ],
        },
        {
          k: "texto",
          text: "Para comparar custo, divida pelo que serviu. Um braço barato que reprova metade das vezes faz você pagar duas vezes por texto. A conta é o custo de todas as rodadas dividido pelas aprovadas, e não pelas feitas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-custo-de-cada-acerto",
            kind: "numero",
            level: "pratica",
            title: "O custo de cada acerto",
            prompt:
              "Em créditos de exemplo, para o mesmo caso: sem a skill, foram 3 rodadas de 4 créditos e 1 aprovada. Com a skill, 3 rodadas de 6 créditos e 2 aprovadas. Quantos créditos a menos custa cada texto aprovado com a skill?",
            answer: 3,
            tolerance: 0,
            unit: "créditos",
            hints: [
              "Some primeiro o custo das três rodadas de cada braço.",
              "São 12 créditos para 1 aprovada, contra 18 para 2.",
            ],
            explain:
              "Sem ela, 12 por acerto. Com ela, 9. Cada rodada ficou 50% mais cara e cada texto que serve, mais barato. Três rodadas ainda são poucas para cravar isso, então trate como indício e repita.",
          },
        },
        {
          k: "texto",
          text: "O número diz que piorou. O motivo está na transcrição, o registro de tudo o que ele fez, que `--output-format stream-json --verbose` entrega passo a passo. Procure o que a skill mandou fazer e não serviu, o arquivo lido e não usado, a instrução ignorada e o ponto em que uma rodada boa e uma ruim se separam. Não peça ao modelo que explique depois por que errou: ele inventa um motivo razoável. O registro mostra o que aconteceu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-passo-que-nao-serviu",
            kind: "achar-linha",
            level: "pratica",
            title: "O passo que não serviu",
            prompt:
              "Resumo de uma rodada com a skill, escrito para a aula. O texto entregue não usa nada do guia de estilo do jornal. Marque os três passos que gastaram e não mudaram o resultado.",
            lang: "texto",
            code: `abriu a skill descrever-foto
leu references/estilo-do-jornal.md, 240 linhas
abriu feira.jpg
contou as pessoas da foto: 4
rodou conta-letras.sh: 318, o limite é 200
reescreveu o texto mais curto
rodou conta-letras.sh: 192, ok
leu references/estilo-do-jornal.md de novo
revisou o texto pela terceira vez, sem mudar nada
entregou o texto`,
            lines: [2, 8, 9],
            hints: [
              "Para cada passo, tire-o da lista: o texto entregue seria outro?",
              "Rodar o contador duas vezes foi útil, porque o texto mudou entre uma e outra.",
            ],
            explain:
              "Os três vêm de frases da skill: algo como `consulte sempre o guia` e `revise três vezes`. O conserto é uma condição na referência e um critério de pronto no lugar da revisão. A transcrição mostrou onde cortar, coisa que a nota não faria.",
          },
        },
      ],
    },
    {
      id: "daqui-a-seis-meses",
      title: "Daqui a seis meses",
      covers: [
        "ia-skill-testes-e-medida--regressao",
        "ia-skill-testes-e-medida--ferramentas-prontas",
      ],
      blocks: [
        {
          k: "texto",
          text: "A medida vence. Mudou o modelo, a skill ou uma vizinha, rode os casos de novo. Ao mudar a skill, o segundo braço passa a ser a versão anterior, e não a falta dela. Todo erro visto no uso vira um caso, para não voltar escondido. E, se um modelo novo passar em tudo sem a skill, ela cumpriu o papel: apague sem culpa.",
        },
        {
          k: "tabela",
          caption: "O que mudou decide com quem comparar",
          head: ["Mudou", "Um braço", "Outro braço"],
          rows: [
            ["O modelo", "Modelo novo, com a skill", "Modelo novo, sem a skill"],
            ["O texto da skill", "Versão nova", "Versão anterior, guardada numa cópia"],
            ["Entrou uma skill parecida", "As duas ligadas", "Só a antiga"],
          ],
        },
        {
          k: "lista",
          items: [
            "`/doctor prompt-audit`, no Claude Code (desde a 2.1.283), aponta instrução escrita para modelo antigo e regra que se contradiz. Rode antes dos casos.",
            "O plugin `skill-creator` guia a escrita dos casos, roda os dois braços em contextos separados, dá nota e compara duas versões às cegas.",
            "`claude plugin eval` (desde a 2.1.269) faz com e sem para skills de plugin, três vezes por caso, e reprova sozinho abaixo de uma nota. Serve para rodar a cada mudança no repositório.",
          ],
        },
        {
          k: "texto",
          text: "Os dois últimos não leem o mesmo formato de caso, e as rodadas deles gastam o seu uso como qualquer outra. Faça uma vez à mão, com três casos e uma tabela no papel. Depois disso você lê o relatório da ferramenta e sabe o que perguntar a ele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-modelo-mudou",
            kind: "quiz",
            level: "pratica",
            title: "O modelo mudou",
            prompt:
              "Saiu um modelo novo. O Nilo rodou os três casos, três vezes cada. Com a skill, tudo passa. Sem ela, tudo passa também, em menos voltas. O que ele faz?",
            options: [
              {
                text: "Mantém a skill, porque com ela tudo continua passando nos três casos",
                correct: false,
                feedback: "Passa sem ela também. O que ficou foi o custo a mais em cada foto.",
              },
              {
                text: "Desliga a skill, guarda os casos e roda de novo quando algo mudar",
                correct: true,
                feedback:
                  "Ela perdeu a função, e os casos continuam úteis para avisar se a falta aparecer.",
              },
              {
                text: "Aumenta a skill até ela voltar a fazer diferença em algum critério",
                correct: false,
                feedback:
                  "Isso é procurar um problema para a solução. As linhas nascem de erro visto.",
              },
              {
                text: "Volta para o modelo antigo, no qual a skill já tinha sido aprovada",
                correct: false,
                feedback: "O objetivo é a descrição da foto. A skill era só um meio.",
              },
            ],
            hints: ["Compare com a linha de base. O que a skill acrescenta agora?"],
            explain:
              "Desligar com `skillOverrides` antes de apagar deixa o caminho de volta aberto. Os casos valem mais que a skill: eles dizem se o próximo modelo ainda faz o trabalho.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-quadro-e-a-decisao",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O quadro e a decisão",
    prompt:
      'O Nilo mediu a segunda skill, `legendar-video`, em quatro casos. São números de exemplo: nota de 0 a 5 e custo em créditos. Rode para ver o quadro e escreva o que ele permite dizer:\n- em `leitura`, um destes para cada caso: `"ajuda"` (nota melhor, faixas separadas), `"sem prova"` (faixas de nota sobrepostas), `"não abriu"` ou `"só gasta"` (nota igual em todas, custo maior);\n- em `custo_da_aprovada`, o custo de cada legenda aprovada do show, com a skill. Aprovada é nota 5;\n- em `primeiro`, por onde começar o conserto: `"descrição"`, `"corpo"` ou `"apagar"`. Um caso em que a skill nem abriu vem antes dos outros.',
    setup: `import unicodedata

# caso: braço -> [(nota, custo, a skill abriu)]
DADOS = {
    "entrevista": {
        "sem": [(3, 10, False), (4, 11, False), (3, 10, False)],
        "com": [(5, 12, True), (5, 13, True), (5, 14, True)],
    },
    "show": {
        "sem": [(4, 9, False), (5, 8, False), (4, 9, False)],
        "com": [(5, 11, True), (4, 12, True), (5, 11, True)],
    },
    "placa": {
        "sem": [(2, 9, False), (3, 9, False), (2, 10, False)],
        "com": [(2, 9, False), (2, 10, False), (3, 9, False)],
    },
    "vídeo mudo": {
        "sem": [(5, 4, False), (5, 4, False), (5, 5, False)],
        "com": [(5, 9, True), (5, 10, True), (5, 9, True)],
    },
}


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).strip().lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def meio(valores):
    return sorted(valores)[len(valores) // 2]


def resultado(caso):
    com, sem = DADOS[caso]["com"], DADOS[caso]["sem"]
    if not any(abriu for _, _, abriu in com):
        return "nao abriu"
    a, b = [n for n, _, _ in com], [n for n, _, _ in sem]
    if min(a) > max(b):
        return "ajuda"
    return "so gasta" if len(set(a + b)) == 1 else "sem prova"


def erradas(leitura):
    dita = {simples(k): simples(v) for k, v in dict(leitura).items()}
    return [c for c in DADOS if dita.get(simples(c)) != resultado(c)]


def custo_certo(valor):
    com = DADOS["show"]["com"]
    try:
        dito = float(str(valor).replace(",", "."))
    except ValueError:
        return False
    return abs(dito - sum(c for _, c, _ in com) / sum(n == 5 for n, _, _ in com)) < 0.01


def mostrar(leitura, custo_da_aprovada, primeiro):
    for caso, bracos in DADOS.items():
        print(caso)
        for nome in ("sem", "com"):
            notas = [n for n, _, _ in bracos[nome]]
            custos = [c for _, c, _ in bracos[nome]]
            abriu = sum(a for _, _, a in bracos[nome])
            extra = f", abriu {abriu} de 3" if nome == "com" else ""
            print(f"  {nome}: nota {notas} meio {meio(notas)}, custo {custos} meio {meio(custos)}{extra}")
    print()
    for caso, dito in dict(leitura).items():
        print(f"{caso}: {dito}")
    print("custo da aprovada:", custo_da_aprovada)
    print("primeiro conserto:", primeiro)
`,
    starter: `leitura = {
    "entrevista": "ajuda",
    "show": "ajuda",
    "placa": "sem prova",
    "vídeo mudo": "ajuda",
}
custo_da_aprovada = 0
primeiro = "corpo"

mostrar(leitura, custo_da_aprovada, primeiro)
`,
    solution: `leitura = {
    "entrevista": "ajuda",
    "show": "sem prova",
    "placa": "não abriu",
    "vídeo mudo": "só gasta",
}
custo_da_aprovada = 17
primeiro = "descrição"

mostrar(leitura, custo_da_aprovada, primeiro)
`,
    tests: [
      {
        name: "a leitura de cada caso segue o quadro",
        hint: "Primeiro veja se a skill abriu. Depois compare a menor nota com ela e a maior nota sem ela.",
        expr: "len(erradas(leitura))",
        expect: "0",
      },
      {
        name: "o custo da legenda aprovada está certo",
        hint: "Some os três custos do show com a skill, também o da rodada reprovada, e divida pelas rodadas com nota 5.",
        expr: "custo_certo(custo_da_aprovada)",
        expect: "True",
      },
      {
        name: "o primeiro conserto é o que destrava a medida",
        hint: "Há um caso em que os dois braços foram, na prática, o mesmo.",
        expr: "simples(primeiro)",
        expect: "'descricao'",
      },
    ],
    hints: [
      "Leia um caso por vez, e comece pela última coluna: `abriu 0 de 3` encerra a conversa daquele caso.",
      "Nas notas do show, há um 5 sem a skill e um 4 com ela. As faixas se encontram.",
      "No vídeo mudo, o certo era parar e avisar que não há fala. O Claude já fazia isso sozinho.",
    ],
    explain:
      "O resumo honesto cabe em quatro frases: ajuda na entrevista, não dá para saber no show, não foi testada na placa e só pesa no vídeo mudo. Uma média das notas teria dito `melhorou` e escondido três delas. Agora arrume a descrição, rode a placa de novo e pense numa linha que faça a skill sair cedo quando não há fala.",
  },
  recap: [
    "Rode sem a skill antes de escrevê-la. Os erros que aparecerem são o conteúdo dela.",
    "Critério que passa sempre nos dois lados não mede nada. O que piorou mede muito.",
    "Dois braços iguais em tudo, menos na skill, com sessão nova e quem começa alternado.",
    "Três rodadas, mediana e faixa, um caso de cada vez.",
    "Custo se divide pelas aprovadas. E confira se a skill abriu.",
    "Mudou o modelo, repita os casos. Se ele passa sozinho, a skill pode sair.",
  ],
};
