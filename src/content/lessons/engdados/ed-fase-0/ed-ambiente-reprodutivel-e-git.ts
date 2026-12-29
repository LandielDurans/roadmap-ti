import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-ambiente-reprodutivel-e-git",
  opening:
    "Um colega da Rota Verde Fluvial clonou o repositório do pipeline de manifestos para corrigir um erro no fechamento. O script quebrou na primeira linha porque dependia de um pacote instalado só no Python global da máquina original, apontava para uma pasta fixa do computador de quem escreveu e ainda trazia um arquivo `.env` commitado junto com 80 MB de CSV bruto. Sem ambiente isolado, estrutura limpa e controle de versão disciplinado, nenhum pipeline sobrevive fora do notebook do autor.",
  goal: "No fim você organiza a árvore de pastas de um projeto de dados, configura `.venv` e `pyproject.toml` com dependências travadas, protege dados brutos e credenciais com `.gitignore` e `.env.example` sem valores secretos, e aplica um fluxo seguro de Git com README reproduzível.",
  chapters: [
    {
      id: "estrutura-de-repositorio",
      title: "Separar código, testes e dados brutos na árvore do projeto",
      covers: ["ed-ambiente-reprodutivel-e-git--estrutura-repositorio"],
      blocks: [
        {
          k: "texto",
          text: "Quando scripts Python, consultas SQL, CSVs baixados dos portos e bancos locais ficam misturados na mesma pasta raiz, ninguém sabe o que deve ir para o Git e o que é arquivo temporário. Um repositório de engenharia de dados separa cada papel em um diretório próprio desde o primeiro dia: o código do pipeline fica em `src/`, a suíte automatizada em `tests/`, as consultas SQL reutilizáveis em `sql/` e os arquivos de entrada e saída locais em `data/raw/` e `data/out/`.",
        },
        {
          k: "diagrama",
          caption: "Árvore mínima de um projeto reproduzível da Rota Verde Fluvial",
          diagram: {
            type: "arvore",
            root: {
              label: "rota-verde-pipeline/",
              children: [
                { label: "src/", hint: "código Python do pipeline" },
                { label: "tests/", hint: "testes e amostras sintéticas pequenas" },
                { label: "sql/", hint: "consultas e migrações" },
                {
                  label: "data/",
                  hint: "ignorado no Git",
                  accent: true,
                  children: [
                    { label: "raw/", hint: "arquivos brutos recebidos" },
                    { label: "out/", hint: "saídas processadas" },
                  ],
                },
                { label: "pyproject.toml", hint: "metadados e dependências" },
                { label: ".gitignore", hint: "bloqueia dados, .venv e .env" },
                { label: ".env.example", hint: "só nomes de variáveis, sem segredos" },
                { label: "README.md", hint: "passos exatos para rodar do zero" },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Essa divisão resolve dois problemas de uma vez. Primeiro, quem abre o repositório encontra imediatamente onde está a lógica e onde estão os testes. Segundo, basta ignorar `data/` no Git para garantir que nenhum CSV gigante ou dado operacional real acabe versionado por engano, mantendo apenas amostras sintéticas minúsculas dentro de `tests/`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "ed06-terminal-estrutura",
            title: "Organize a árvore inicial do projeto",
            level: "aquecimento",
            prompt:
              "O diretório `/home/ana/rota-verde` tem um arquivo `manifestos.csv` solto na raiz junto com `pipeline.py`.\n- Crie as pastas `src`, `tests`, `sql`, `data/raw` e `data/out` dentro de `/home/ana/rota-verde`.\n- Mova `pipeline.py` para `src/pipeline.py` e `manifestos.csv` para `data/raw/manifestos.csv`.",
            setup: {
              cwd: "/home/ana/rota-verde",
              files: {
                "/home/ana/rota-verde/pipeline.py": "print('rota verde')\n",
                "/home/ana/rota-verde/manifestos.csv": "porto;peso_kg\nPRT-MAN;120\n",
              },
            },
            goals: [
              {
                name: "As pastas src, tests, sql, data/raw e data/out existem",
                hint: "Use `mkdir -p src tests sql data/raw data/out`.",
                check:
                  "for d in src tests sql data/raw data/out; do [ -d /home/ana/rota-verde/$d ] || exit 1; done",
              },
              {
                name: "pipeline.py foi movido para src/pipeline.py",
                hint: "Use `mv pipeline.py src/pipeline.py` para não deixar cópia na raiz.",
                check:
                  "[ -f /home/ana/rota-verde/src/pipeline.py ] && [ ! -e /home/ana/rota-verde/pipeline.py ]",
              },
              {
                name: "manifestos.csv foi movido para data/raw/manifestos.csv",
                hint: "Use `mv manifestos.csv data/raw/manifestos.csv`.",
                check:
                  "[ -f /home/ana/rota-verde/data/raw/manifestos.csv ] && [ ! -e /home/ana/rota-verde/manifestos.csv ] && grep -q 'PRT-MAN;120' /home/ana/rota-verde/data/raw/manifestos.csv",
              },
            ],
            solution: [
              "mkdir -p src tests sql data/raw data/out",
              "mv pipeline.py src/pipeline.py",
              "mv manifestos.csv data/raw/manifestos.csv",
            ],
            hints: [
              "`mkdir -p` cria pastas aninhadas como `data/raw` e `data/out` de uma só vez.",
              "Use `mv` em vez de `cp`, porque o arquivo original não deve sobrar na raiz.",
            ],
            explain:
              "Separar `src/` de `data/raw/` desde o início evita misturar código versionado com arquivos de dados locais e prepara o caminho para regras simples no `.gitignore`.",
          },
        },
      ],
    },
    {
      id: "ambiente-virtual-e-pyproject",
      title: "Ambiente isolado com venv, pyproject.toml e versões travadas",
      covers: [
        "ed-ambiente-reprodutivel-e-git--venv-isolamento",
        "ed-ambiente-reprodutivel-e-git--pyproject-e-dependencias",
      ],
      blocks: [
        {
          k: "texto",
          text: "Instalar bibliotecas diretamente no Python global do sistema operacional cria conflitos entre projetos e pode quebrar utilitários do próprio Linux. Cada repositório de pipeline precisa de um ambiente virtual próprio, criado na raiz do projeto com `python3 -m venv .venv` (ou `python -m venv .venv` no Windows). No Linux e no macOS, a ativação é feita com `source .venv/bin/activate`; no PowerShell do Windows, com `.venv\\Scripts\\Activate.ps1`.",
        },
        {
          k: "texto",
          text: "Com o ambiente isolado, o passo seguinte é declarar metadados e dependências diretas no arquivo padrão `pyproject.toml` (PEP 621). Ele substitui configurações espalhadas e separa o que o pipeline precisa para rodar (`dependencies`) do que serve apenas para desenvolvimento e testes (`optional-dependencies`, como `pytest` e `ruff`).",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Exemplo enxuto de pyproject.toml (PEP 621)",
          code: `[project]
name = "rota-verde-pipeline"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "duckdb>=1.1,<2.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "ruff>=0.8",
]`,
          notes: [
            { from: 4, text: "Declara a versão mínima do Python aceita pelo pipeline." },
            { from: 5, to: 7, text: "Dependências necessárias em produção." },
            {
              from: 9,
              to: 13,
              text: "Ferramentas de teste e lint ficam separadas no grupo `dev`.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Diferença entre declaração em pyproject.toml e arquivo de travamento (lock)",
          head: ["Arquivo", "O que guarda", "Papel na reprodutibilidade"],
          rows: [
            [
              "`pyproject.toml`",
              "Dependências diretas e faixas compatíveis (`>=1.1,<2.0`)",
              "Documenta o que o projeto usa e permite atualizar patches com segurança",
            ],
            [
              "`requirements.lock` (ou lockfile)",
              "Versões exatas (`==`) inclusive das dependências transitivas",
              "Garante que a instalação hoje e em seis meses baixe exatamente o mesmo conjunto de pacotes",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed06-lacunas-venv",
            title: "Crie e ative o ambiente virtual no Linux",
            level: "aquecimento",
            lang: "bash",
            prompt:
              "Complete os comandos de terminal (Linux/macOS) para criar um ambiente virtual na pasta `.venv`, ativá-lo na sessão atual e instalar o projeto em modo editável junto com as dependências de desenvolvimento.",
            template: `python3 -m {{1}} .venv
{{2}} .venv/bin/activate
pip install -e ".[{{3}}]"`,
            blanks: [{ accept: ["venv"] }, { accept: ["source", "."] }, { accept: ["dev"] }],
            hints: [
              "O módulo embutido do Python para ambientes virtuais chama-se `venv`.",
              "Para carregar variáveis no shell atual em Bash, use `source` (ou `.`).",
            ],
            explain:
              "`python3 -m venv .venv` cria uma instalação isolada; `source .venv/bin/activate` aponta `python` e `pip` para essa pasta; `pip install -e '.[dev]'` instala o pacote local e o grupo opcional `dev` declarado em `pyproject.toml`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed06-quiz-lock",
            title: "Por que travar versões além do pyproject.toml?",
            level: "aquecimento",
            prompt:
              "O `pyproject.toml` do pipeline declara `duckdb>=1.1,<2.0`. Meses depois, o job quebra no servidor de produção sem nenhuma alteração no seu código. Qual prática evita esse tipo de surpresa?",
            options: [
              {
                text: "Manter um arquivo de lock com versões exatas das dependências diretas e transitivas.",
                correct: true,
                feedback:
                  "O arquivo de travamento fixa todas as versões instaladas e evita que uma atualização silenciosa mude o comportamento em produção.",
              },
              {
                text: "Commitar a pasta `.venv/` inteira no repositório Git para dispensar a instalação.",
                correct: false,
                feedback:
                  "`.venv/` contém binários ligados ao sistema operacional e caminhos absolutos da máquina local; não funciona em outro sistema e infla o Git.",
              },
              {
                text: "Remover todas as restrições de versão para sempre puxar a versão mais recente.",
                correct: false,
                feedback:
                  "Sem limite de versão, mudanças incompatíveis entram automaticamente na próxima execução.",
              },
              {
                text: "Instalar todas as bibliotecas no Python global do servidor com `sudo pip install`.",
                correct: false,
                feedback:
                  "Instalar no Python global mistura projetos diferentes e pode quebrar ferramentas do sistema operacional.",
              },
            ],
            hints: [
              "Pense na diferença entre declarar uma faixa compatível e congelar o ambiente exato que passou nos testes.",
              "Dependências transitivas (pacotes instalados por outros pacotes) também podem mudar sem aviso.",
            ],
            explain:
              "Usar `pyproject.toml` para declarar dependências diretas e um arquivo de lock (gerado por `pip freeze` ou ferramentas modernas de empacotamento) para congelar versões exatas protege o ambiente de produção contra quebras inesperadas.",
          },
        },
      ],
    },
    {
      id: "gitignore-dados-e-segredos",
      title: "O .gitignore pensado para engenharia de dados",
      covers: ["ed-ambiente-reprodutivel-e-git--gitignore-dados-e-segredos"],
      blocks: [
        {
          k: "texto",
          text: "Um `.gitignore` copiado de projeto web costuma esquecer o que mais causa problema em dados: bancos locais (`.db`, `.sqlite`, `.duckdb`), arquivos de dados brutos (`.csv`, `.parquet`, `.jsonl`) e pastas de saída (`data/raw/`, `data/out/`). Além disso, precisa barrar artefatos de Python (`.venv/`, `__pycache__/`, `*.pyc`) e arquivos de configuração local com credenciais (`.env`).",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: ".gitignore não remove o que já foi commitado",
          text: "O `.gitignore` só impede que arquivos ainda não rastreados apareçam no `git status`. Se alguém já commitou `.env` ou um CSV ontem, adicionar a regra hoje não para o rastreamento: é preciso remover do índice com `git rm --cached .env` sem apagar o arquivo local.",
        },
        {
          k: "texto",
          text: "Note um detalhe importante: ignorar `.env` não deve bloquear `.env.example`, que serve justamente de modelo público do projeto. Da mesma forma, se você ignorar `*.csv` globalmente mas quiser versionar uma pequena amostra sintética em `tests/fixtures/amostra.csv`, use a negação `!tests/fixtures/*.csv` ou prefira ignorar apenas os diretórios de dados operacionais (`data/raw/` e `data/out/`).",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "ed06-terminal-gitignore",
            title: "Monte o .gitignore do pipeline",
            level: "pratica",
            prompt:
              "Crie o arquivo `/home/ana/rota-verde/.gitignore` para proteger o repositório da Rota Verde Fluvial:\n- Deve conter em linhas próprias: `.venv/`, `__pycache__/`, `.env`, `data/raw/` e `*.db`.\n- Não deve conter a regra `*.example` nem bloquear `.env.example` ou `src/`.",
            setup: {
              cwd: "/home/ana/rota-verde",
              files: {
                "/home/ana/rota-verde/src/pipeline.py": "print('ok')\n",
                "/home/ana/rota-verde/.env.example": "DB_HOST=\n",
              },
            },
            goals: [
              {
                name: "Ignora ambiente virtual e cache do Python (.venv/ e __pycache__/)",
                hint: "Escreva `.venv/` e `__pycache__/` em linhas separadas no `.gitignore`.",
                check:
                  "grep -qxF '.venv/' /home/ana/rota-verde/.gitignore && grep -qxF '__pycache__/' /home/ana/rota-verde/.gitignore",
              },
              {
                name: "Ignora .env, data/raw/ e bancos locais *.db",
                hint: "Adicione `.env`, `data/raw/` e `*.db`, cada um em sua própria linha.",
                check:
                  "grep -qxF '.env' /home/ana/rota-verde/.gitignore && grep -qxF 'data/raw/' /home/ana/rota-verde/.gitignore && grep -qxF '*.db' /home/ana/rota-verde/.gitignore",
              },
              {
                name: "Mantém .env.example e src/ fora da lista de ignorados",
                hint: "Não coloque `src/`, `.env*` nem `*.example` no `.gitignore`.",
                check:
                  "[ -s /home/ana/rota-verde/.gitignore ] && ! grep -Eq '^(\\.env\\*|\\.env\\.example|\\*\\.example|src/?)$' /home/ana/rota-verde/.gitignore",
              },
            ],
            solution: [
              "printf '.venv/\\n__pycache__/\\n.env\\ndata/raw/\\n*.db\\n' > /home/ana/rota-verde/.gitignore",
            ],
            hints: [
              "Você pode criar o arquivo com `cat > .gitignore <<'EOF'` ou `printf`.",
              "Confira o conteúdo final com `cat .gitignore` antes de avançar.",
            ],
            explain:
              "Essas cinco regras bloqueiam os vazamentos mais frequentes em projetos de dados: ambiente local, cache compilado, segredos em `.env`, arquivos brutos e bancos SQLite/DuckDB locais.",
          },
        },
      ],
    },
    {
      id: "config-por-ambiente-e-historico",
      title: "Configuração fora do código e o risco de segredos no histórico",
      covers: [
        "ed-ambiente-reprodutivel-e-git--config-por-ambiente",
        "ed-ambiente-reprodutivel-e-git--segredos-no-historico-git",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Endereços de banco, pastas de trabalho e chaves de serviço mudam entre o notebook de estudo, o ambiente de homologação e o servidor de produção. Colocar esses valores fixos no código obriga a editar o arquivo Python para trocar de ambiente e facilita vazar credenciais no Git. O padrão seguro é ler configurações de variáveis de ambiente com `os.environ["DB_HOST"]` (falhando rápido se faltar uma variável obrigatória) e versionar um arquivo `.env.example` contendo apenas os nomes das variáveis com valores vazios e comentários.',
        },
        {
          k: "comparacao",
          left: {
            title: "Caminho e credencial fixos no código",
            verdict: "evite",
            text: "Caminho pessoal da máquina quebra em qualquer outro computador, e valores literais de acesso expõem o ambiente no repositório.",
            code: {
              lang: "python",
              code: `PASTA = "/Users/joao/Desktop/dados"
HOST = "10.0.4.12"`,
            },
          },
          right: {
            title: "Leitura por variável de ambiente",
            verdict: "prefira",
            text: "O código não carrega segredos nem caminhos locais; cada ambiente fornece seus valores antes de executar.",
            code: {
              lang: "python",
              code: `import os
PASTA = os.environ["DIRETORIO_DADOS"]
HOST = os.environ["DB_HOST"]`,
            },
          },
        },
        {
          k: "texto",
          text: "No `.env.example` versionado, deixe o lado direito do sinal de igual em branco, como `DB_HOST=`, `PORTO_PADRAO=` e `DIRETORIO_DADOS=`. Mesmo exemplos fictícios preenchidos em chaves sensíveis costumam disparar bloqueios automáticos de scanners de segredos em plataformas Git.",
        },
        {
          k: "pense",
          question:
            "Alguém commitou por engano uma chave real no arquivo `.env`, percebeu cinco minutos depois, apagou o arquivo e fez um segundo commit removendo-o. O segredo está seguro agora?",
          answer:
            "Não. O Git guarda o histórico completo de todos os commits anteriores: qualquer pessoa com acesso ao repositório (ou qualquer robô que já tenha lido um repositório público) recupera o valor com `git log -p`. A única resposta segura é revogar e rotacionar imediatamente a credencial exposta, além de limpar o histórico se necessário.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed06-achar-segredo-env",
            title: "Revise o script antes do commit",
            level: "pratica",
            lang: "python",
            prompt:
              "O trecho abaixo prepara a configuração do pipeline da Rota Verde Fluvial. Marque exatamente as duas linhas que quebram a reprodutibilidade em outra máquina ou expõem configuração fixa indevida no código.",
            code: `import os
from pathlib import Path

PASTA_BRUTA = Path("/home/marcos/Downloads/rota_verde")
PORTO_PADRAO = os.environ["PORTO_PADRAO"]
LIMITE_LOTE = int(os.environ.get("LIMITE_LOTE", "1000"))
SERVIDOR_PRODUCAO = "10.20.0.8:5432"
SAIDA = Path(os.environ["DIRETORIO_SAIDA"])`,
            lines: [4, 7],
            hints: [
              "Uma linha usa um caminho absoluto que só existe na pasta pessoal de um usuário.",
              "A outra linha traz o endereço fixo do servidor de produção escrito diretamente no código.",
            ],
            explain:
              "A linha 4 prende o pipeline à pasta pessoal `/home/marcos/Downloads/...`, e a linha 7 grava o endereço fixo do servidor de produção direto no código versionado. Ambas devem vir de variáveis de ambiente.",
          },
        },
      ],
    },
    {
      id: "fluxo-git-para-pipelines",
      title: "Branches, revisão do diff e commits atômicos no Git",
      covers: ["ed-ambiente-reprodutivel-e-git--branches-e-commits-claros"],
      blocks: [
        {
          k: "texto",
          text: "No trabalho real (na sua máquina local, já que o simulador deste laboratório não executa comandos `git`), um fluxo disciplinado evita tanto quebrar a branch principal quanto subir arquivos esquecidos. Em vez de editar direto na `main`, crie uma branch dedicada para cada alteração com `git switch -c fix/filtro-peso`. Antes de adicionar qualquer arquivo ao índice, rode `git status` para ver o que mudou e `git diff` para inspecionar linha por linha.",
        },
        {
          k: "texto",
          text: "Evite o hábito de rodar `git add .` ou `git add -A` sem olhar: basta um arquivo temporário ou um log fora do `.gitignore` para entrar no commit sem você perceber. Prefira adicionar explicitamente os caminhos revisados (`git add src/extracao.py tests/test_extracao.py`) e escreva mensagens curtas que expliquem o porquê da mudança (por exemplo, `fix(ingestao): rejeita peso negativo antes da carga`). Commits pequenos e atômicos facilitam reverter um bug sem desfazer o trabalho da semana inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed06-ordenar-fluxo-git",
            title: "Ordem segura de uma mudança no Git",
            level: "aquecimento",
            prompt:
              "Ordene os passos para aplicar uma correção no pipeline da Rota Verde Fluvial sem subir arquivos acidentais nem editar direto na branch principal.",
            items: [
              "Criar uma branch própria para a correção com `git switch -c`",
              "Alterar o código e rodar a suíte de testes localmente",
              "Inspecionar arquivos alterados e linhas modificadas com `git status` e `git diff`",
              "Adicionar apenas os arquivos desejados com `git add <caminhos>`",
              "Registrar o commit com mensagem clara explicando o motivo da mudança",
            ],
            hints: [
              "A branch separada nasce antes de mexer no código.",
              "A revisão com `git status` e `git diff` vem sempre antes do `git add`.",
            ],
            explain:
              "Criar a branch primeiro isola o experimento; revisar `status` e `diff` antes de `git add <caminhos>` impede que dados brutos, logs ou alterações de depuração entrem no histórico.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed06-quiz-git-rm",
            title: "O arquivo já foi commitado antes do .gitignore",
            level: "pratica",
            prompt:
              "Você percebeu que o arquivo `.env` já tinha sido commitado ontem. Hoje você adicionou `.env` ao `.gitignore`, mas o arquivo ainda aparece como modificado no `git status`. Qual combinação resolve o rastreamento e a segurança?",
            options: [
              {
                text: "Rodar `git rm --cached .env`, commitar a remoção e revogar as credenciais expostas.",
                correct: true,
                feedback:
                  "`--cached` tira `.env` do controle de versão mantendo sua cópia local, e revogar as credenciais neutraliza a exposição no histórico.",
              },
              {
                text: "Apenas salvar `.gitignore` novamente e rodar `git add .gitignore`.",
                correct: false,
                feedback:
                  "O `.gitignore` não desrastreia arquivos que já estavam no índice do Git.",
              },
              {
                text: "Apagar `.env` com `rm .env` e não avisar ninguém, pois o novo commit apaga o antigo.",
                correct: false,
                feedback:
                  "O commit anterior continua preservando o conteúdo de `.env` no histórico do Git.",
              },
              {
                text: "Renomear `.env` para `.env.prod` sem alterar o `.gitignore`.",
                correct: false,
                feedback:
                  "Isso deixa o arquivo antigo no histórico e cria outro arquivo não ignorado com risco de ser commitado.",
              },
            ],
            hints: [
              "Qual flag do `git rm` remove do índice do Git sem apagar do seu disco?",
              "Lembre do que acontece com valores que já entraram em um commit passado.",
            ],
            explain:
              "`git rm --cached` retira o arquivo do rastreamento mantendo sua cópia local para desenvolvimento, mas a revogação da credencial é indispensável porque o histórico antigo continua legível.",
          },
        },
      ],
    },
    {
      id: "readme-executavel",
      title: "README reproduzível: o teste da pasta limpa",
      covers: ["ed-ambiente-reprodutivel-e-git--readme-executavel"],
      blocks: [
        {
          k: "texto",
          text: "A prova real de reprodutibilidade é simples: clone o repositório em uma segunda pasta vazia na sua máquina e siga apenas os comandos escritos no seu `README.md`, sem ajustar nada de memória. Se falhar, o README está incompleto. Um bom README de engenharia de dados não precisa ser longo, mas precisa ser executável do começo ao fim.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Pré-requisitos objetivos: versão mínima do Python (conforme `pyproject.toml`) e ferramentas externas necessárias.",
            "Criação e ativação do `.venv`, mostrando separadamente o comando de Linux/macOS e o de Windows.",
            "Instalação das dependências a partir de `pyproject.toml` ou do arquivo de lock.",
            "Cópia de `.env.example` para `.env` e geração de uma massa sintética de teste.",
            "Comandos exatos para rodar a suíte de testes e executar o pipeline ponta a ponta.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed06-associar-arquivos",
            title: "Qual arquivo resolve cada necessidade?",
            level: "aquecimento",
            prompt:
              "Associe cada arquivo da raiz do repositório ao papel que ele cumpre na reprodutibilidade do pipeline.",
            pairs: [
              {
                left: "Declara dependências diretas e versão mínima do Python",
                right: "`pyproject.toml`",
              },
              {
                left: "Documenta as variáveis esperadas sem expor valores secretos",
                right: "`.env.example`",
              },
              {
                left: "Impede que dados brutos, bancos locais e `.venv` entrem no Git",
                right: "`.gitignore`",
              },
              {
                left: "Traz o passo a passo exato para clonar, testar e rodar do zero",
                right: "`README.md`",
              },
            ],
            hints: [
              "Separe o arquivo que bloqueia rastreamento no Git do arquivo que serve de modelo de configuração.",
              "Pense em qual arquivo o `pip` lê para descobrir os pacotes do projeto.",
            ],
            explain:
              "Cada arquivo na raiz tem um contrato claro: dependências (`pyproject.toml`), variáveis esperadas (`.env.example`), proteção do histórico (`.gitignore`) e roteiro de execução (`README.md`).",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "ed06-desafio-preparar-repo",
    title: "Prepare o repositório e valide as variáveis obrigatórias",
    level: "desafio",
    prompt:
      "Prepare o repositório `/home/ana/rota-verde` para ser versionado com segurança:\n- Crie a pasta `data/raw` e mova `manifestos_brutos.csv` da raiz para `data/raw/manifestos_brutos.csv`.\n- Crie `/home/ana/rota-verde/.gitignore` contendo em linhas próprias `.venv/`, `.env`, `data/raw/` e `*.db`.\n- Crie `/home/ana/rota-verde/.env.example` declarando exatamente as três variáveis com valores vazios (`DB_HOST=`, `PORTO_PADRAO=` e `DIRETORIO_DADOS=`), uma por linha.\n- Crie o script executável `/home/ana/rota-verde/scripts/checar_env.sh` (`chmod +x`) que verifica se `DB_HOST`, `PORTO_PADRAO` e `DIRETORIO_DADOS` estão definidas e não vazias no ambiente: deve sair com código `0` quando todas estiverem preenchidas e com código diferente de `0` se faltar qualquer uma.",
    setup: {
      cwd: "/home/ana/rota-verde",
      files: {
        "/home/ana/rota-verde/src/pipeline.py": "print('rota verde')\n",
        "/home/ana/rota-verde/manifestos_brutos.csv": "porto;peso_kg\nPRT-MAN;450\n",
      },
    },
    goals: [
      {
        name: "manifestos_brutos.csv movido para data/raw/",
        hint: "Crie `data/raw` com `mkdir -p` e mova o CSV para lá com `mv`.",
        check:
          "[ -f /home/ana/rota-verde/data/raw/manifestos_brutos.csv ] && [ ! -e /home/ana/rota-verde/manifestos_brutos.csv ]",
      },
      {
        name: ".gitignore protege .venv/, .env, data/raw/ e *.db",
        hint: "Coloque `.venv/`, `.env`, `data/raw/` e `*.db` em linhas próprias no `.gitignore`.",
        check:
          "grep -qxF '.venv/' /home/ana/rota-verde/.gitignore && grep -qxF '.env' /home/ana/rota-verde/.gitignore && grep -qxF 'data/raw/' /home/ana/rota-verde/.gitignore && grep -qxF '*.db' /home/ana/rota-verde/.gitignore",
      },
      {
        name: ".env.example declara as três variáveis sem valores preenchidos",
        hint: "Cada linha deve terminar no `=`, como `DB_HOST=`, sem valores literais depois.",
        check:
          "f=/home/ana/rota-verde/.env.example; grep -qxF 'DB_HOST=' \"$f\" && grep -qxF 'PORTO_PADRAO=' \"$f\" && grep -qxF 'DIRETORIO_DADOS=' \"$f\" && ! grep -Eq '^[A-Z0-9_]+=.+$' \"$f\"",
      },
      {
        name: "scripts/checar_env.sh é executável, aprova ambiente completo e recusa variável ausente",
        hint: 'Crie `scripts/checar_env.sh` com `#!/bin/bash`, teste `[ -n "${VAR:-}" ]` para as três variáveis e aplique `chmod +x`.',
        check:
          's=/home/ana/rota-verde/scripts/checar_env.sh; [ -x "$s" ] && DB_HOST=localhost PORTO_PADRAO=PRT-MAN DIRETORIO_DADOS=/tmp "$s" && ! DB_HOST=localhost PORTO_PADRAO=PRT-MAN DIRETORIO_DADOS=\'\' "$s" && ! DB_HOST= PORTO_PADRAO=PRT-MAN DIRETORIO_DADOS=/tmp "$s" && ! DB_HOST=localhost DIRETORIO_DADOS=/tmp "$s"',
      },
    ],
    solution: [
      "mkdir -p data/raw scripts",
      "mv manifestos_brutos.csv data/raw/manifestos_brutos.csv",
      "printf '.venv/\\n.env\\ndata/raw/\\n*.db\\n' > .gitignore",
      "printf 'DB_HOST=\\nPORTO_PADRAO=\\nDIRETORIO_DADOS=\\n' > .env.example",
      'cat > scripts/checar_env.sh <<\'EOF\'\n#!/bin/bash\nset -euo pipefail\nfor v in DB_HOST PORTO_PADRAO DIRETORIO_DADOS; do\n  if [ -z "${!v:-}" ]; then\n    echo "Variável ausente: $v" >&2\n    exit 1\n  fi\ndone\nEOF',
      "chmod +x scripts/checar_env.sh",
    ],
    hints: [
      "Crie as pastas com `mkdir -p data/raw scripts` e mova o CSV com `mv`.",
      'Em Bash, `[ -z "${DB_HOST:-}" ]` é verdadeiro tanto quando a variável não existe quanto quando está vazia.',
      "Não esqueça `chmod +x scripts/checar_env.sh` e a primeira linha `#!/bin/bash`.",
    ],
    explain:
      "Com dados brutos isolados em `data/raw/`, `.gitignore` protegendo segredos e bancos locais, `.env.example` documentando as variáveis sem valores sensíveis e um script que falha rápido antes de iniciar o pipeline, o projeto fica pronto para rodar de forma segura em qualquer máquina.",
  },
  recap: [
    "Separe `src/`, `tests/`, `sql/` e `data/` desde o início para nunca misturar código versionado com arquivos brutos.",
    "Isole dependências com `python -m venv .venv`, declare as diretas em `pyproject.toml` e trave versões exatas num arquivo de lock.",
    "Configure `.gitignore` para bloquear `.venv/`, `.env`, `data/raw/` e bancos locais, lembrando que arquivos já commitados exigem `git rm --cached`.",
    "Mantenha credenciais fora do código usando variáveis de ambiente e `.env.example` vazio; se uma credencial entrar no histórico Git, revogue-a imediatamente.",
    "Valide seu `README.md` clonando o projeto em uma pasta limpa e executando todos os passos do zero.",
  ],
};
