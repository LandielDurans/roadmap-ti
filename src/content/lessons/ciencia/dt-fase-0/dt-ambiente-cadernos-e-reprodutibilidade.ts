import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-ambiente-cadernos-e-reprodutibilidade",
  opening:
    "Na Rede Serra Clara, um analista apresenta um modelo de alerta de geada com erro baixo na sexta-feira. Na segunda-feira, outra pessoa da equipe abre o mesmo caderno, executa tudo do início e obtém números completamente diferentes, além de uma falha de importação. Sem ambiente isolado, sementes controladas e execução limpa, um resultado bonito no computador de quem o gerou não serve como evidência científica nem como base para produção.",
  goal: "No fim você isola projetos com ambientes virtuais e dependências fixadas, controla sorteios com geradores locais `random.Random`, elimina estado oculto em cadernos Jupyter, separa módulos reutilizáveis, organiza um repositório Git limpo e valida a reprodutibilidade de ponta a ponta.",
  chapters: [
    {
      id: "ambientes-e-dependencias",
      title: "Ambientes virtuais e travamento de dependências",
      covers: [
        "dt-ambiente-cadernos-e-reprodutibilidade--ambientes-virtuais-venv",
        "dt-ambiente-cadernos-e-reprodutibilidade--fixar-dependencias",
      ],
      blocks: [
        {
          k: "texto",
          text: "Instalar pacotes diretamente no Python global da máquina funciona no primeiro experimento, mas falha assim que dois projetos precisam de versões diferentes da mesma biblioteca. Uma atualização feita para o projeto novo pode alterar padrões de cálculo ou quebrar funções no estudo antigo de geadas da Rede Serra Clara. O módulo nativo `venv` resolve esse conflito criando uma pasta isolada dentro do projeto com interpretador e pacotes próprios. Cada ambiente virtual tem sua própria pasta `site-packages`, impedindo que instalar ou remover uma ferramenta em um estudo afete qualquer outro trabalho na mesma máquina.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Criar, ativar o ambiente virtual e registrar versões exatas",
          code: `python -m venv .venv
# Linux e macOS:
source .venv/bin/activate
# Windows (PowerShell):
# .venv\\Scripts\\Activate.ps1

python -m pip freeze > requirements.txt`,
          notes: [
            {
              from: 1,
              text: "Cria a pasta `.venv` isolada para este projeto sem tocar no Python do sistema.",
            },
            {
              from: 3,
              text: "No PowerShell do Windows, `source` não existe; use `.venv\\Scripts\\Activate.ps1`.",
            },
            {
              from: 7,
              text: "Salva cada pacote com versão exata (`==`) para reconstrução fiel em outra máquina.",
            },
          ],
        },
        {
          k: "texto",
          text: "Criar o ambiente é metade do trabalho; a outra metade é fixar exatamente quais versões estavam instaladas quando a métrica foi produzida. Em projetos pequenos, `requirements.txt` com versões travadas (`pacote==1.4.2`) registra o retrato exato do ambiente. Em projetos maiores, `pyproject.toml` declara as dependências diretas e um arquivo de trava (lockfile) registra toda a árvore de dependências transitivas, isto é, as bibliotecas que seus pacotes instalam por baixo dos panos. Deixar versões soltas como `pacote>=1.0` faz com que instalar o projeto seis meses depois puxe uma versão nova com parâmetros padrão diferentes, alterando o resultado sem nenhum erro visível. Ferramentas modernas como `uv` ou `pip-tools` ajudam a separar o que você pediu diretamente da lista completa travada.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Registre também a versão do interpretador Python",
          text: "Anote no `README.md` e no `pyproject.toml` a versão usada (por exemplo, Python 3.12). Mudanças entre versões menores do Python podem alterar comportamentos sutis de ordenação, bibliotecas padrão e compatibilidade de pacotes compilados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-amb-lacunas-venv",
            title: "Monte o comando de isolamento e trava",
            level: "aquecimento",
            prompt:
              "Preencha as lacunas para criar um ambiente virtual na pasta `.venv` usando o módulo nativo do Python e salvar as versões exatas instaladas em `requirements.txt`.",
            lang: "bash",
            template: `python -m {{1}} .venv
python -m {{2}} freeze > {{3}}`,
            blanks: [{ accept: ["venv"] }, { accept: ["pip"] }, { accept: ["requirements.txt"] }],
            hints: [
              "O módulo da biblioteca padrão para ambientes virtuais se chama `venv`.",
              "O gerenciador de pacotes que lista versões instaladas com `freeze` é o `pip`.",
            ],
            explain:
              "Combinar `python -m venv .venv` com `python -m pip freeze > requirements.txt` isola o projeto e registra as versões exatas para quem precisar repetir o experimento.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-amb-quiz-versoes",
            title: "Por que travar versões exatas de bibliotecas",
            level: "aquecimento",
            prompt:
              "Um experimento de previsão de geada usa `requirements.txt` com linhas sem número de versão. Qual risco prático essa escolha traz quando outra pessoa reproduz o projeto meses depois?",
            options: [
              {
                text: "Uma versão mais recente pode mudar padrões internos de algoritmos e produzir métricas diferentes sem avisar.",
                correct: true,
                feedback:
                  "Exato. Atualizações mudam valores padrão de funções e até o algoritmo de sorteio, quebrando a reprodução dos números registrados.",
              },
              {
                text: "O comando `pip install` recusa instalar qualquer arquivo `requirements.txt` que não tenha o operador `==`.",
                correct: false,
                feedback:
                  "O `pip` instala normalmente pacotes sem versão fixa, pegando a versão mais nova compatível, o que justamente cria a divergência.",
              },
              {
                text: "O ambiente virtual `.venv` deixa de isolar os pacotes e passa a sobrescrever bibliotecas do sistema operacional.",
                correct: false,
                feedback:
                  "O isolamento da pasta `.venv` continua funcionando; o problema é instalar versões diferentes daquelas usadas no experimento original.",
              },
              {
                text: "O Python converte todos os números decimais do experimento para inteiros quando as bibliotecas não são travadas.",
                correct: false,
                feedback:
                  "A ausência de trava afeta versões de dependências instaladas, não a aritmética nativa do interpretador.",
              },
            ],
            hints: [
              "Pense no que muda quando o mesmo comando de instalação baixa versões novas meses depois.",
            ],
            explain:
              "Travar versões exatas garante que duas execuções em datas ou máquinas distintas rodem o mesmo código de biblioteca.",
          },
        },
      ],
    },
    {
      id: "sementes-e-geradores-locais",
      title: "Aleatoriedade controlada com random.Random",
      covers: ["dt-ambiente-cadernos-e-reprodutibilidade--sementes-aleatorias"],
      blocks: [
        {
          k: "texto",
          text: "Sorteios em computador não são verdadeiramente aleatórios: eles vêm de um gerador pseudoaleatório (PRNG), uma função determinística que produz uma sequência longa de números a partir de um estado inicial chamado semente (seed). Fixar a semente garante que uma amostragem de talhões da Rede Serra Clara ou um embaralhamento de linhas devolva exatamente a mesma sequência em toda execução.",
        },
        {
          k: "texto",
          text: "Em Python, existe uma diferença decisiva entre chamar `random.seed(42)` no módulo global e instanciar um gerador local com `rng = random.Random(42)`. O estado global é compartilhado por todo o processo: se uma função auxiliar de log, um teste ou outra etapa do pipeline chamar `random.random()`, ela avança o gerador global e muda silenciosamente os sorteios da sua função principal. Com `random.Random(semente)`, cada função carrega seu próprio gerador isolado e nunca interfere no restante do programa. Esse hábito também facilita testar o código com várias sementes diferentes para verificar se uma conclusão se mantém estável ou se dependeu de um único sorteio favorável.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Gerador local isolado não sofre interferência do estado global",
          code: `import random

random.seed(99)
rng_a = random.Random(42)
rng_b = random.Random(42)

primeiro = rng_a.sample(["T1", "T2", "T3", "T4", "T5"], 3)
_ruido_global = random.random()
segundo = rng_b.sample(["T1", "T2", "T3", "T4", "T5"], 3)

print(primeiro)
print(primeiro == segundo)`,
          notes: [
            {
              from: 4,
              text: "Cada instância `random.Random(42)` mantém estado interno independente.",
            },
            {
              from: 8,
              text: "O sorteio no módulo global `random` não altera o estado de `rng_a` nem de `rng_b`.",
            },
          ],
          output: `['T1', 'T5', 'T3']
True`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-amb-prever-gerador",
            title: "Preveja o efeito de dois geradores locais",
            level: "aquecimento",
            prompt: "Preveja exatamente as duas linhas impressas pelo trecho abaixo.",
            lang: "python",
            code: `import random

g1 = random.Random(7)
g2 = random.Random(7)
a = g1.randint(1, 100)
random.seed(12345)
_ = random.randint(1, 100)
b = g2.randint(1, 100)
print(a == b)
print(g1.randint(1, 100) == g2.randint(1, 100))`,
            accept: ["True\nTrue"],
            hints: [
              "`g1` e `g2` foram criados com a mesma semente `7` e avançam o mesmo número de passos.",
              "Chamar `random.seed` altera apenas o gerador global, nunca `g1` ou `g2`.",
            ],
            explain:
              "Como `g1` e `g2` são instâncias locais independentes com a mesma semente, chamadas ao módulo global `random` no meio não alteram a sequência de nenhum dos dois.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-amb-py-amostra-isolada",
            title: "Sorteie talhões com gerador local isolado",
            level: "pratica",
            prompt:
              "Complete `sortear_talhoes(talhoes, k, semente)` usando `random.Random(semente)`:\n- Não altere a lista `talhoes` original.\n- Não toque nem altere o estado do módulo `random` global.\n- Se `k <= 0` ou `k > len(talhoes)`, levante `ValueError`.\n- Devolva uma lista com `k` talhões sorteados sem reposição usando `rng.sample(talhoes, k)`.",
            starter: `import random


def sortear_talhoes(talhoes, k, semente):
    random.seed(semente)
    return random.sample(talhoes, k)


print(sortear_talhoes(["SC-01", "SC-02", "SC-03", "SC-04"], 2, 42))
`,
            solution: `import random


def sortear_talhoes(talhoes, k, semente):
    if k <= 0 or k > len(talhoes):
        raise ValueError("k deve estar entre 1 e o total de talhoes")
    rng = random.Random(semente)
    return rng.sample(talhoes, k)


print(sortear_talhoes(["SC-01", "SC-02", "SC-03", "SC-04"], 2, 42))
`,
            tests: [
              {
                name: "devolve a mesma amostra para a mesma semente",
                hint: "Crie `rng = random.Random(semente)` e use `rng.sample(talhoes, k)`.",
                expr: "sortear_talhoes(['SC-01', 'SC-02', 'SC-03', 'SC-04', 'SC-05'], 3, 42) == sortear_talhoes(['SC-01', 'SC-02', 'SC-03', 'SC-04', 'SC-05'], 3, 42)",
                expect: "True",
              },
              {
                name: "não polui nem altera o estado global do módulo random",
                hint: "Troque `random.seed` e `random.sample` por uma instância local `random.Random(semente)`.",
                expr: "(lambda: (random.seed(777), esperado := random.random(), random.seed(777), sortear_talhoes(['A', 'B', 'C', 'D'], 2, 42), depois := random.random(), esperado == depois)[-1])()",
                expect: "True",
              },
              {
                name: "não modifica a lista original e retorna k itens únicos",
                expr: "(lambda xs: (am := sortear_talhoes(xs, 2, 10), len(am) == 2 and len(set(am)) == 2 and xs == ['A', 'B', 'C', 'D'])[-1])(['A', 'B', 'C', 'D'])",
                expect: "True",
              },
              {
                name: "levanta ValueError quando k é inválido",
                hint: "Valide `if k <= 0 or k > len(talhoes): raise ValueError(...)`.",
                expr: "[type((lambda: (sortear_talhoes(['A', 'B'], k, 1)))()).__name__ if False else (lambda kk: (exec('try:\\n sortear_talhoes([\"A\",\"B\"], ' + str(kk) + ', 1)\\n r = \"ok\"\\nexcept ValueError:\\n r = \"ValueError\"', globals()), r)[-1])(k) for k in (0, -1, 3)]",
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Cheque `if k <= 0 or k > len(talhoes): raise ValueError(...)` antes do sorteio.",
              "Substitua `random.seed(semente)` por `rng = random.Random(semente)` e chame `rng.sample(talhoes, k)`.",
            ],
            explain:
              "Instâncias locais de `random.Random` garantem reprodutibilidade mesmo quando várias funções e testes compartilham o mesmo processo Python.",
          },
        },
      ],
    },
    {
      id: "armadilhas-em-cadernos",
      title: "Estado oculto e execução fora de ordem em cadernos",
      covers: ["dt-ambiente-cadernos-e-reprodutibilidade--armadilhas-de-cadernos"],
      blocks: [
        {
          k: "texto",
          text: "Cadernos interativos como o Jupyter mantêm um kernel Python vivo na memória enquanto você explora os dados. Isso agiliza gráficos e testes rápidos, mas introduz um problema caro chamado estado oculto: quando você executa a célula 5, volta para editar a célula 2 e apaga a célula 3, as variáveis criadas pela célula 3 continuam existindo na memória do kernel mesmo não aparecendo mais em nenhum lugar do arquivo.",
        },
        {
          k: "texto",
          text: "O resultado parece correto durante a tarde, mas quebra no dia seguinte quando alguém abre o caderno do zero. Os contadores de execução ao lado das células (`In [14]` acima de `In [6]`) são o primeiro sinal de que a narrativa não foi executada em ordem linear. Outro defeito frequente é sobrescrever o mesmo nome de variável em células diferentes: `dados = limpar(dados)` rodado duas vezes seguidas aplica o filtro em dobro e gera uma tabela diferente de quem roda uma única vez. Por isso, existe uma regra prática obrigatória antes de salvar qualquer conclusão ou enviar um caderno para revisão: reiniciar o kernel e executar todas as células de cima para baixo (`Restart & Run All`). Só um caderno que roda limpo do início ao fim merece confiança.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Apagar uma célula não apaga a variável da memória",
          text: "Remover uma célula que definia `limiar = 2.0` deixa `limiar` vivo no kernel até o próximo reinício. Se uma célula posterior continuar usando `limiar`, o erro só aparece quando outra pessoa tentar reproduzir o caderno.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-amb-achar-estado-oculto",
            title: "Ache a dependência quebrada ao rodar de cima para baixo",
            level: "pratica",
            prompt:
              "O código abaixo representa um caderno da Rede Serra Clara que rodava sem erro enquanto a célula antiga de definição de `offset` ainda estava na memória do kernel. Após apagar aquela célula e clicar em `Restart & Run All`, qual linha falha primeiro com `NameError`?",
            lang: "python",
            code: `leituras = [1.5, 2.0, 3.5]
minimo = min(leituras)
corrigidas = [t + offset for t in leituras]
media = sum(corrigidas) / len(corrigidas)
print(round(media, 2))`,
            lines: [3],
            hints: [
              "Procure um nome usado em uma expressão sem ter sido atribuído em nenhuma linha anterior.",
              "Leia linha por linha de cima para baixo como um kernel recém-reiniciado.",
            ],
            explain:
              "A linha 3 referencia `offset`, que nunca foi definido no arquivo visível após a exclusão da célula antiga. Reiniciar o kernel expõe imediatamente esse estado oculto com `NameError`.",
          },
        },
      ],
    },
    {
      id: "caderno-e-modulos",
      title: "Separar exploração em caderno de código em módulos",
      covers: ["dt-ambiente-cadernos-e-reprodutibilidade--caderno-versus-modulo"],
      blocks: [
        {
          k: "texto",
          text: "Cadernos são excelentes para inspecionar tabelas, exibir gráficos e documentar decisões de análise, mas são ruins para abrigar funções complexas copiadas entre vários arquivos. Copiar uma função de limpeza ou divisão de amostra para três cadernos diferentes faz com que uma correção de bug em um deles deixe os outros dois desatualizados.",
        },
        {
          k: "comparacao",
          left: {
            title: "Lógica duplicada em vários cadernos",
            verdict: "evite",
            text: "Cada `.ipynb` redefine sua própria versão da limpeza e do sorteio; corrigir um erro exige caçar cópias espalhadas.",
          },
          right: {
            title: "Módulo `.py` importado pelo caderno",
            verdict: "prefira",
            text: "Funções puras ficam em `src/preparo.py`, ganham testes automatizados e o caderno apenas importa e exibe os resultados.",
          },
        },
        {
          k: "texto",
          text: "Quando uma função estabiliza, mova-a para um módulo `.py` em `src/` e importe-a no caderno (`from src.preparo import dividir_amostra`). Assim você mantém o caderno curto, focado em interpretação, enquanto o código de cálculo pode ser revisado linha a linha no Git e validado por testes automatizados. Além disso, funções em módulos recebem argumentos explícitos em vez de depender de variáveis globais soltas no caderno, o que elimina efeitos colaterais escondidos e permite reaproveitar exatamente o mesmo código em scripts de linha de comando ou tarefas agendadas da Rede Serra Clara.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-amb-py-divisao-reprodutivel",
            title: "Extraia uma divisão treino/validação reproduzível",
            level: "pratica",
            prompt:
              "Escreva a função pura `dividir_amostra(registros, fracao_val, semente)` pronta para viver em `src/preparo.py`:\n- Valide que `0 < fracao_val < 1` e que `len(registros) >= 2`; caso contrário, levante `ValueError`.\n- Não altere a lista `registros` original e não toque o estado global de `random`.\n- Embaralhe uma cópia usando `rng = random.Random(semente)` e `rng.shuffle(copia)`.\n- Calcule `n_val = max(1, int(len(copia) * fracao_val))` e devolva `(copia[n_val:], copia[:n_val])`, isto é, `(treino, validacao)`.",
            starter: `import random


def dividir_amostra(registros, fracao_val, semente):
    random.shuffle(registros)
    n_val = int(len(registros) * fracao_val)
    return registros[n_val:], registros[:n_val]


print(dividir_amostra([1, 2, 3, 4, 5], 0.2, 42))
`,
            solution: `import random


def dividir_amostra(registros, fracao_val, semente):
    if len(registros) < 2 or not (0 < fracao_val < 1):
        raise ValueError("registros insuficientes ou fracao_val fora de (0, 1)")
    copia = list(registros)
    rng = random.Random(semente)
    rng.shuffle(copia)
    n_val = max(1, int(len(copia) * fracao_val))
    return copia[n_val:], copia[:n_val]


print(dividir_amostra([1, 2, 3, 4, 5], 0.2, 42))
`,
            tests: [
              {
                name: "separa treino e validação de forma reproduzível e sem perda de itens",
                hint: "Faça `copia = list(registros)`, embaralhe com `random.Random(semente)` e fatie `(copia[n_val:], copia[:n_val])`.",
                expr: "(lambda a, b: a == b and len(a[1]) == 2 and sorted(a[0] + a[1]) == list(range(10)))(dividir_amostra(list(range(10)), 0.2, 42), dividir_amostra(list(range(10)), 0.2, 42))",
                expect: "True",
              },
              {
                name: "preserva a lista original intacta e não toca o random global",
                hint: "Use `list(registros)` e `random.Random(semente)` em vez de alterar `registros` ou chamar `random.shuffle`.",
                expr: "(lambda xs: (random.seed(123), ref := random.random(), random.seed(123), dividir_amostra(xs, 0.25, 7), pos := random.random(), xs == [1, 2, 3, 4] and ref == pos)[-1])([1, 2, 3, 4])",
                expect: "True",
              },
              {
                name: "garante pelo menos 1 item na validação quando fracao_val é pequena",
                hint: "Use `max(1, int(len(copia) * fracao_val))`.",
                expr: "len(dividir_amostra([10, 20, 30], 0.1, 5)[1])",
                expect: "1",
              },
              {
                name: "levanta ValueError para entradas inválidas",
                hint: "Cheque `len(registros) < 2` e `not (0 < fracao_val < 1)`.",
                expr: "[(lambda r, f: (exec('try:\\n dividir_amostra(' + repr(r) + ', ' + repr(f) + ', 1)\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(r, f) for r, f in [([1], 0.2), ([1, 2, 3], 0.0), ([1, 2, 3], 1.0)]]",
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Crie `copia = list(registros)` antes de embaralhar para manter a função pura.",
              "Use `rng = random.Random(semente)` e `rng.shuffle(copia)`.",
            ],
            explain:
              "Uma função pura de divisão em módulo `.py` garante que todos os cadernos da equipe testem modelos exatamente sobre a mesma partição.",
          },
        },
      ],
    },
    {
      id: "git-e-estrutura-pastas",
      title: "Git limpo e estrutura de pastas para experimentos",
      covers: [
        "dt-ambiente-cadernos-e-reprodutibilidade--git-para-experimentos",
        "dt-ambiente-cadernos-e-reprodutibilidade--estrutura-de-pastas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Organizar um repositório científico desde o primeiro dia evita misturar arquivos brutos recebidos dos sensores com tabelas modificadas no meio de um teste. A convenção mais útil separa os arquivos por responsabilidade: `data/raw/` guarda os arquivos originais como somente leitura (nunca editados à mão), `data/processed/` recebe tabelas limpas geradas por script, `src/` guarda os módulos `.py`, `notebooks/` abriga a exploração narrativa e `reports/` reúne figuras e resumos finais.",
        },
        {
          k: "texto",
          text: "No controle de versão com Git, o arquivo `.gitignore` é a primeira barreira de higiene. Ele deve bloquear `.venv/`, `__pycache__/`, `.ipynb_checkpoints/`, arquivos de dados pesados e qualquer credencial ou arquivo temporário. Também vale limpar saídas pesadas (como imagens embutidas e tabelas enormes) dos arquivos `.ipynb` antes de fazer commit, mantendo diffs legíveis e commits pequenos com mensagens objetivas que expliquem o experimento alterado. Registrar o hash do commit junto com a métrica obtida cria uma trilha direta entre o número apresentado em reunião e a versão exata do código que o gerou.",
        },
        {
          k: "tabela",
          caption: "Estrutura mínima de pastas para experimentos da Rede Serra Clara",
          head: ["Caminho", "Função", "Vai para o Git?"],
          rows: [
            [
              "`data/raw/`",
              "Leituras originais imutáveis dos sensores",
              "Não (se grande ou sensível)",
            ],
            [
              "`data/processed/`",
              "Tabelas limpas geradas por código",
              "Não (regeradas por script)",
            ],
            ["`src/`", "Módulos Python reutilizáveis e testáveis", "Sim"],
            ["`notebooks/`", "Cadernos curtos de análise e gráficos", "Sim (sem saídas pesadas)"],
            ["`.venv/`", "Ambiente virtual local da máquina", "Nunca (no `.gitignore`)"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-amb-associar-pastas",
            title: "Coloque cada arquivo no lugar certo",
            level: "aquecimento",
            prompt:
              "Associe cada artefato do projeto de geada da Rede Serra Clara ao destino mais adequado no repositório.",
            pairs: [
              {
                left: "CSV original baixado das estações que nunca deve ser alterado à mão",
                right: "data/raw/",
              },
              {
                left: "Função reutilizável de limpeza e cálculo de métricas importada nos testes",
                right: "src/",
              },
              {
                left: "Arquivo de texto com narrativa curta, gráficos exploratórios e decisões",
                right: "notebooks/",
              },
              {
                left: "Lista de padrões que impede versionar `.venv/` e caches temporários",
                right: ".gitignore",
              },
            ],
            hints: [
              "Dados originais ficam isolados em modo somente leitura.",
              "O arquivo oculto do Git bloqueia ambientes virtuais e caches.",
            ],
            explain:
              "Separar dados brutos imutáveis, código modular, cadernos e regras de `.gitignore` mantém o histórico Git enxuto e fácil de auditar.",
          },
        },
      ],
    },
    {
      id: "conferencia-reproducao",
      title: "Conferência de reprodução limpa de ponta a ponta",
      covers: ["dt-ambiente-cadernos-e-reprodutibilidade--conferencia-de-reproducao"],
      blocks: [
        {
          k: "texto",
          text: "Dizer que um experimento é reproduzível só vira fato quando você prova isso em um diretório limpo. O teste é direto: clone o repositório em uma pasta nova, crie um `.venv` vazio, instale as dependências travadas e execute o script principal do início ao fim. Se o código exigir um caminho absoluto da sua máquina antiga (como `/home/usuario/Desktop/dados.csv`), falhará imediatamente nesse teste, permitindo corrigir para caminhos relativos portáteis com `pathlib.Path`.",
        },
        {
          k: "texto",
          text: "Em seguida, execute o script principal duas vezes seguidas e compare a métrica final. Se os números variarem entre a primeira e a segunda rodada, ainda existe alguma fonte oculta de aleatoriedade sem semente fixa ou alguma dependência de ordem de conjuntos (`set`) convertidos sem `sorted()`. Vale também registrar os parâmetros usados (semente, data de corte e total de linhas lidas) na saída do script ou em um arquivo de resumo em `reports/`. Somente quando duas execuções limpas produzem exatamente o mesmo resultado registrado no relatório você tem uma base sólida para comparar modelos na etapa seguinte.",
        },
        {
          k: "pense",
          question:
            "Por que iterar sobre um `set` sem ordenar (`sorted(conjunto)`) antes de sortear com semente fixa pode gerar resultados diferentes entre execuções do Python?",
          answer:
            "Por segurança, o Python ativa randomização de hash (`PYTHONHASHSEED`) a cada novo processo. A ordem interna de um `set` muda de uma execução para outra, fazendo com que `rng.sample(list(conjunto), k)` receba uma ordem diferente e sorteie elementos diferentes mesmo com a mesma semente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-amb-quiz-auditoria",
            title: "O que o teste em pasta nova descobre",
            level: "pratica",
            prompt:
              "Um script de experimento roda sem erro na sua pasta de trabalho atual. Ao clonar o repositório em uma pasta nova e criar um `.venv` vazio, qual defeito esse teste de reprodução limpa revela imediatamente?",
            options: [
              {
                text: "Um pacote global omitido do `requirements.txt` ou um arquivo local esquecido fora do Git.",
                correct: true,
                feedback:
                  "Exato. Em uma pasta nova com `.venv` zerado, qualquer dependência omitida ou arquivo local não versionado causa erro na hora.",
              },
              {
                text: "Se o modelo preditivo terá bom desempenho em talhões de outra região climática no ano que vem.",
                correct: false,
                feedback:
                  "Generalização para dados futuros é avaliada na validação e no teste; o teste em pasta limpa verifica reprodutibilidade do ambiente e do código.",
              },
              {
                text: "Se a taxa-base de geadas da Rede Serra Clara mudou entre o outono passado e o inverno atual.",
                correct: false,
                feedback:
                  "Mudança na distribuição dos dados reais é drift de dados, não um defeito de reprodução do ambiente.",
              },
              {
                text: "Se o formato CSV original das estações climáticas usa vírgula ou ponto e vírgula como separador.",
                correct: false,
                feedback:
                  "O separador do CSV é verificado na inspeção do arquivo de entrada, independentemente de clonar o repositório.",
              },
            ],
            hints: [
              "Pense no que existe na sua pasta antiga que deixa de existir em um clone novo com `.venv` vazio.",
            ],
            explain:
              "Rodar em clone limpo com ambiente virtual recém-criado é a forma mais rápida de expor dependências esquecidas, caminhos absolutos e arquivos locais não rastreados.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-amb-py-experimento-reprodutivel",
    title: "Monte um corredor de experimentos determinístico",
    level: "desafio",
    prompt:
      'Implemente `executar_experimento(leituras, tamanho_amostra, rodadas, semente)` em Python puro (`random` e `statistics`) para rodar sorteios reproduzíveis na Rede Serra Clara:\n- Valide que `rodadas > 0` e `0 < tamanho_amostra <= len(leituras)`; caso contrário, levante `ValueError`.\n- Não altere a lista `leituras` original nem o estado do módulo `random` global.\n- Crie um único gerador `rng = random.Random(semente)` e, em cada uma das `rodadas`, sorteie uma amostra sem reposição de tamanho `tamanho_amostra` com `rng.sample(leituras, tamanho_amostra)`.\n- Calcule a média (`statistics.mean`) de cada rodada e devolva o dicionário:\n  `{"semente": semente, "rodadas": rodadas, "medias": medias, "media_geral": statistics.mean(medias)}`.',
    starter: `import random
import statistics


def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    random.seed(semente)
    medias = [
        statistics.mean(random.sample(leituras, tamanho_amostra))
        for _ in range(rodadas)
    ]
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias),
    }


print(executar_experimento([1.0, 2.0, 3.0, 4.0, 5.0], 3, 2, 42))
`,
    solution: `import random
import statistics


def executar_experimento(leituras, tamanho_amostra, rodadas, semente):
    if rodadas <= 0 or tamanho_amostra <= 0 or tamanho_amostra > len(leituras):
        raise ValueError("parametros invalidos para o experimento")
    rng = random.Random(semente)
    medias = [
        statistics.mean(rng.sample(leituras, tamanho_amostra))
        for _ in range(rodadas)
    ]
    return {
        "semente": semente,
        "rodadas": rodadas,
        "medias": medias,
        "media_geral": statistics.mean(medias),
    }


print(executar_experimento([1.0, 2.0, 3.0, 4.0, 5.0], 3, 2, 42))
`,
    tests: [
      {
        name: "reproduz exatamente as mesmas médias para a mesma semente",
        hint: "Use `rng = random.Random(semente)` uma vez no início da função.",
        expr: "executar_experimento([1.0, 2.0, 3.0, 4.0, 5.0, 6.0], 3, 4, 2026) == executar_experimento([1.0, 2.0, 3.0, 4.0, 5.0, 6.0], 3, 4, 2026)",
        expect: "True",
      },
      {
        name: "cada rodada avança o gerador e não repete a mesma semente dentro do laço",
        hint: "Instancie `random.Random(semente)` fora do laço `for`.",
        expr: "(lambda r: len(r['medias']) == 5 and len(set(r['medias'])) > 1 and r['semente'] == 99 and r['rodadas'] == 5)(executar_experimento([1.0, 2.0, 5.0, 9.0, 14.0, 20.0], 2, 5, 99))",
        expect: "True",
      },
      {
        name: "não altera o estado global de random nem a lista original",
        hint: "Evite `random.seed` e `random.sample` globais; use a instância `rng`.",
        expr: "(lambda xs: (random.seed(555), antes := random.random(), random.seed(555), res := executar_experimento(xs, 2, 3, 42), depois := random.random(), antes == depois and xs == [2.0, 4.0, 6.0, 8.0] and abs(res['media_geral'] - statistics.mean(res['medias'])) < 1e-9)[-1])([2.0, 4.0, 6.0, 8.0])",
        expect: "True",
      },
      {
        name: "levanta ValueError para rodadas ou tamanho_amostra inválidos",
        hint: "Valide `rodadas <= 0`, `tamanho_amostra <= 0` e `tamanho_amostra > len(leituras)`.",
        expr: "[(lambda t, r: (exec('try:\\n executar_experimento([1.0, 2.0], ' + str(t) + ', ' + str(r) + ', 1)\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(t, r) for t, r in [(0, 2), (3, 2), (2, 0), (2, -1)]]",
        expect: "['ValueError', 'ValueError', 'ValueError', 'ValueError']",
      },
    ],
    hints: [
      "Valide `rodadas <= 0 or tamanho_amostra <= 0 or tamanho_amostra > len(leituras)` antes de sortear.",
      "Crie `rng = random.Random(semente)` uma única vez fora do laço e use `rng.sample(leituras, tamanho_amostra)`.",
    ],
    explain:
      "Isolar o gerador de números aleatórios e registrar a semente no próprio resultado garante que qualquer colega da equipe consiga repetir exatamente o mesmo experimento sem efeitos colaterais.",
  },
  recap: [
    "Isole cada projeto em um ambiente virtual (`python -m venv .venv`) e trave versões exatas de dependências.",
    "Prefira instâncias locais `random.Random(semente)` em vez de `random.seed` global para evitar interferência entre funções.",
    "Nunca confie em um caderno Jupyter antes de executar `Restart & Run All` de cima para baixo sem erro.",
    "Mova funções reutilizáveis para módulos `.py` em `src/` e deixe os cadernos curtos para narrativa e gráficos.",
    "Separe `data/raw/` (somente leitura) de código versionado, configure `.gitignore` e valide a reprodução em pasta limpa.",
  ],
};
