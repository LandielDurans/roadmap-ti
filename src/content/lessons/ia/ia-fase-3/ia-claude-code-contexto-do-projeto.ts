import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-claude-code-contexto-do-projeto",
  opening:
    "O Davi mantém o sistema de um coral: ensaios, partituras e mensalidades. Toda manhã ele explicava ao Claude Code as mesmas coisas, então escreveu tudo num arquivo que é lido sozinho. O arquivo passou de 300 linhas. Uma delas dizia para nunca mexer numa migração antiga, e o Claude mexeu. A frase estava lá, entre `escreva código limpo` e a lista das pastas do projeto.",
  goal: "Você vai enxugar e escrever um `CLAUDE.md`, pôr cada orientação no lugar em que ela funciona, corrigir um plano antes de autorizar e escolher entre limpar, compactar e delegar olhando o `/context`.",
  chapters: [
    {
      id: "o-que-merece-uma-linha",
      title: "O que merece uma linha",
      covers: ["ia-claude-code-contexto-do-projeto--claude-md"],
      blocks: [
        {
          k: "texto",
          text: "Cada sessão do Claude Code começa sem lembrar da anterior. O que atravessa é um arquivo de texto chamado `CLAUDE.md`, na pasta do projeto, lido no início de toda conversa. Por isso ele cobra duas vezes: ocupa a janela de contexto em cada sessão e divide a atenção entre todas as linhas. A documentação sugere menos de 200.",
        },
        {
          k: "texto",
          text: "Para cada linha, pergunte: que erro acontece se ela sumir? Se a resposta é nenhum, corte. Fica o que o Claude não descobriria lendo o projeto:",
        },
        {
          k: "lista",
          items: [
            "o comando exato de teste, quando o óbvio não funciona;",
            "a decisão que não aparece no código, com o motivo;",
            "a armadilha: o que parece sobra e não é;",
            "o que você já corrigiu duas vezes.",
          ],
        },
        {
          k: "texto",
          text: "Escreva de um jeito que dê para conferir. `Formate bem` ninguém consegue verificar; `recuo de 2 espaços` sim. `Organize os arquivos` vira opinião; `cada tela tem um arquivo em src/telas` vira regra. E procure contradição: com duas ordens opostas, ele pode seguir qualquer uma.",
        },
        {
          k: "texto",
          text: "Senha e chave de acesso ficam de fora, sempre. O arquivo vai para o Git e entra em toda conversa, dois lugares de onde um segredo não sai fácil. Se o repositório só tem um `AGENTS.md`, o equivalente usado por outras ferramentas, o Claude Code lê esse arquivo no lugar, a partir da versão 2.1.277.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "linhas-que-nao-evitam-erro",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Linhas que não evitam erro",
            prompt:
              "Marque as três linhas que o Davi pode apagar: as que o Claude descobre sozinho lendo o projeto e a que ninguém consegue conferir. O título fica.",
            lang: "texto",
            code: `# Sistema do coral
- Testes: npm test -- --run (sem --run, o comando fica esperando)
- O projeto é em JavaScript e o código fica na pasta src
- Escreva código limpo e de qualidade
- Mensalidade é guardada em centavos: 4550, nunca 45,50
- legado/ parece sem uso, mas a rotina da madrugada importa de lá
- src/ensaios/lista.js mostra a lista de ensaios`,
            lines: [3, 4, 7],
            hints: [
              "Em cada linha, imagine que ela sumiu. O que daria errado amanhã?",
              "Duas delas ele descobre abrindo a pasta. Outra ele leria sem saber o que fazer de diferente.",
            ],
            explain:
              "As que ficam têm um tropeço por trás: o teste que não termina, o preço gravado errado, a pasta apagada. As outras repetem o que uma busca responde ou pedem uma qualidade que não dá para medir. Apagar as três deixa as boas mais visíveis.",
          },
        },
      ],
    },
    {
      id: "de-quem-e-a-regra",
      title: "De quem é a regra",
      covers: ["ia-claude-code-contexto-do-projeto--niveis"],
      blocks: [
        {
          k: "texto",
          text: "Há mais de um `CLAUDE.md`, e a escolha entre eles é responder para quem a linha vale. Eles se somam: o Claude lê todos os que se aplicam, do mais geral ao mais próximo de onde você está.",
        },
        {
          k: "tabela",
          caption: "Onde mora cada orientação",
          head: ["Arquivo", "Vale para", "Vai para o Git?"],
          rows: [
            [
              "`~/.claude/CLAUDE.md`",
              "Você, em todos os projetos",
              "Não, fica na sua pasta pessoal",
            ],
            ["`CLAUDE.md` na raiz", "Todos que trabalham no projeto", "Sim"],
            ["`CLAUDE.local.md` na raiz", "Você, só neste projeto", "Não: ponha no `.gitignore`"],
            [
              "`CLAUDE.md` numa subpasta",
              "Quem mexe ali; só é lido quando ele abre algo de lá",
              "Sim",
            ],
          ],
        },
        {
          k: "texto",
          text: "`~` é a sua pasta pessoal, e `.gitignore` é a lista do que o Git não guarda. O comando `/init` escreve um primeiro `CLAUDE.md` a partir do projeto. Trate como rascunho: ele costuma trazer muito do que já está no código, e a primeira coisa a fazer é cortar. Escrever `@docs/estilo.md` dentro dele puxa outro arquivo, o que ajuda a organizar. Não economiza: o conteúdo puxado entra na janela do mesmo jeito.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Mudar uma linha de arquivo",
          code: `grep 'azul' lista.txt
grep 'azul' lista.txt >> outra.txt
sed -i '/azul/d' lista.txt`,
          notes: [
            { from: 1, text: "Mostra as linhas de `lista.txt` que têm `azul`." },
            {
              from: 2,
              text: "`>>` acrescenta essas linhas ao fim de `outra.txt`, criando o arquivo se faltar. Com um `>` só, o conteúdo antigo é perdido.",
            },
            { from: 3, text: "Apaga de `lista.txt` as linhas que têm `azul`." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-linha-na-sua-casa",
            kind: "terminal",
            level: "pratica",
            title: "Cada linha na sua casa",
            prompt:
              "O `CLAUDE.md` do coral vai para o Git com duas linhas que são só do Davi. Rode `cat CLAUDE.md` e arrume:\n- a porta `4173` é do computador dele neste projeto: passe para `CLAUDE.local.md`;\n- o tom das respostas é gosto dele em qualquer projeto: passe para `/home/ana/.claude/CLAUDE.md`;\n- inclua `CLAUDE.local.md` no `.gitignore`, sem perder o que já está lá.\nAs linhas da equipe ficam. No simulador, a conta do Davi é `ana`. Use os comandos acima ou `nano`, o editor de texto do terminal.",
            setup: {
              cwd: "/home/ana/coral",
              files: {
                "/home/ana/coral/CLAUDE.md":
                  "# Sistema do coral\n- Testes: npm test -- --run\n- O servidor de teste usa a porta 4173\n- Mensalidade em centavos: 4550, nunca 45,50\n- Responda em tom direto, sem elogio\n",
                "/home/ana/coral/.gitignore": "node_modules/\n.env\n",
                "/home/ana/coral/src/index.js": "// sistema do coral\n",
              },
              dirs: [{ path: "/home/ana/.claude", owner: "ana", group: "ana" }],
            },
            goals: [
              {
                name: "a porta está em `CLAUDE.local.md` e saiu do `CLAUDE.md`",
                hint: "São dois passos: acrescentar só essa linha no arquivo novo e apagar do antigo.",
                check:
                  "grep -q 4173 /home/ana/coral/CLAUDE.local.md && ! grep -q centavos /home/ana/coral/CLAUDE.local.md && [ -s /home/ana/coral/CLAUDE.md ] && ! grep -q 4173 /home/ana/coral/CLAUDE.md",
              },
              {
                name: "o tom está no arquivo pessoal e saiu do `CLAUDE.md`",
                hint: "O destino é `/home/ana/.claude/CLAUDE.md`, e a pasta já existe. Leve só essa linha.",
                check:
                  "grep -qi 'tom direto' /home/ana/.claude/CLAUDE.md && ! grep -q centavos /home/ana/.claude/CLAUDE.md && [ -s /home/ana/coral/CLAUDE.md ] && ! grep -qi 'tom direto' /home/ana/coral/CLAUDE.md",
              },
              {
                name: "`.gitignore` ignora `CLAUDE.local.md` e mantém o que tinha",
                hint: "Se `node_modules/` sumiu, foi um `>` no lugar de `>>`.",
                check:
                  "grep -Eq '^(/|[*][*]/)?(CLAUDE|[*])[.]local[.](md|[*])[[:space:]]*$' /home/ana/coral/.gitignore && grep -q '^node_modules' /home/ana/coral/.gitignore && grep -q '^[.]env' /home/ana/coral/.gitignore",
              },
              {
                name: "as linhas da equipe continuam no `CLAUDE.md`",
                hint: "O teste e a mensalidade valem para todos. Copie de volta com `nano CLAUDE.md`.",
                check:
                  "grep -q 'npm test -- --run' /home/ana/coral/CLAUDE.md && grep -q 'centavos' /home/ana/coral/CLAUDE.md",
              },
            ],
            solution: [
              "cat CLAUDE.md",
              "grep '4173' CLAUDE.md >> CLAUDE.local.md",
              "sed -i '/4173/d' CLAUDE.md",
              "grep 'tom direto' CLAUDE.md >> /home/ana/.claude/CLAUDE.md",
              "sed -i '/tom direto/d' CLAUDE.md",
              "echo 'CLAUDE.local.md' >> .gitignore",
              "cat CLAUDE.md .gitignore",
            ],
            hints: [
              "Escolha um pedaço da linha que só exista nela, como `4173` ou `tom direto`.",
              "Para a porta: `grep '4173' CLAUDE.md >> CLAUDE.local.md` e depois `sed -i '/4173/d' CLAUDE.md`.",
              "`echo 'texto' >> arquivo` acrescenta uma linha ao fim de um arquivo.",
            ],
            explain:
              "No projeto de verdade, `/context all` lista os arquivos que entraram, e é assim que se confirma que cada um está sendo lido. Se a porta ficasse no arquivo da equipe, o Claude de outra pessoa tentaria abrir um endereço que não existe na máquina dela.",
          },
        },
      ],
    },
    {
      id: "regra-com-endereco",
      title: "Regra com endereço",
      covers: ["ia-claude-code-contexto-do-projeto--regras-por-caminho"],
      blocks: [
        {
          k: "texto",
          text: "Dez linhas sobre o banco de dados pesam até no dia em que você só troca a cor de um botão. Guarde essas linhas num arquivo dentro de `.claude/rules/`, com um cabeçalho que diz em que arquivos elas valem. Enquanto o Claude não mexe em nenhum deles, a regra fica fora da janela.",
        },
        {
          k: "codigo",
          lang: "yaml",
          title: ".claude/rules/telas.md",
          code: `---
paths:
  - "src/telas/**/*.js"
  - "**/*.css"
---
- Todo botão tem texto, mesmo quando só o ícone aparece.`,
          notes: [
            {
              from: 1,
              to: 5,
              text: "O cabeçalho fica entre as linhas `---`. Sem `paths`, a regra é lida em toda sessão.",
            },
            {
              from: 3,
              text: "`**/` atravessa subpastas. `src/telas/*.js`, com um `*` só, pegaria apenas os arquivos soltos em `telas`.",
            },
            {
              from: 4,
              text: "As aspas são necessárias: começando por `*`, sem elas o cabeçalho quebra, e a regra passa a valer sempre.",
            },
          ],
        },
        {
          k: "texto",
          text: "A regra entra quando ele lê, cria ou edita um arquivo que combina. Se um comando altera o arquivo sem que ele o abra, ela não entra. Quando a orientação é um passo a passo que você pede de vez em quando, o lugar é uma skill.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-regra-do-banco",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A regra do banco",
            prompt:
              "Esta regra devia aparecer sempre que o Claude mexe no banco, e só nessa hora. O programa mostra quando ela entra. Edite apenas o cabeçalho, entre as aspas triplas, para ela entrar com:\n- todo `.js` dentro de `src/banco`, inclusive nas subpastas;\n- todo `.sql` dentro de `migracoes`.\nEla fica de fora no resto do projeto: telas, textos de `docs` e `.sql` de outras pastas.",
            setup: `import re


def _padroes(regra):
    """Os padrões de paths, ou None quando a regra vale sempre."""
    linhas = str(regra).strip().split("\\n")
    if linhas[0].strip() != "---":
        return None, "sem cabeçalho no começo: a regra entra em toda sessão"
    fim = next((i for i, l in enumerate(linhas[1:], 1) if l.strip() == "---"), None)
    if fim is None:
        return None, "faltou a segunda linha ---: a regra entra em toda sessão"
    itens, dentro = [], False
    for linha in linhas[1:fim]:
        s = re.sub(r"\\s+#.*$", "", linha).strip()
        if not s or s.startswith("#"):
            continue
        if re.match(r"paths\\s*:", s):
            dentro = True
            resto = s.split(":", 1)[1].strip()
            if resto.startswith("["):
                if not resto.endswith("]"):
                    return None, "para este simulador ler, a lista entre colchetes precisa abrir e fechar na mesma linha"
                itens += [p.strip() for p in re.findall(r'"[^"]*"|\\'[^\\']*\\'|[^,]+', resto[1:-1]) if p.strip()]
            elif resto[:1] in ("'", '"'):
                itens += [p.strip() for p in resto.strip("\\"'").split(",") if p.strip()]
                itens = ['"' + p + '"' for p in itens]
            elif resto:
                if resto.startswith("*"):
                    return None, "padrão que começa por * sem aspas: o cabeçalho quebra e a regra entra sempre"
                itens += ['"' + p.strip() + '"' for p in resto.split(",")]
        elif dentro and s.startswith("-"):
            if not s.startswith("- "):
                return None, "falta um espaço depois do traço: o cabeçalho quebra e a regra entra sempre"
            itens.append(s[2:].strip())
        elif ":" in s:
            dentro = False
        else:
            return None, f"não entendi a linha {s!r}: o cabeçalho quebra e a regra entra sempre"
    limpos = []
    for p in itens:
        if p[:1] in ("'", '"'):
            if len(p) < 2 or p[-1] != p[0]:
                return None, f"aspas sem par em {p}: o cabeçalho quebra e a regra entra sempre"
            p = p[1:-1]
        elif p.startswith("*"):
            return None, f"{p} começa por * sem aspas: o cabeçalho quebra e a regra entra sempre"
        limpos.append(p)
    return (limpos, None) if limpos else (None, "sem paths: a regra entra em toda sessão")


def _abre_chaves(p):
    m = re.search(r"\\{([^{}]*)\\}", p)
    if not m:
        return [p]
    return [q for op in m[1].split(",") for q in _abre_chaves(p[: m.start()] + op.strip() + p[m.end() :])]


def _combina(padrao, caminho):
    solto = "/" not in padrao
    p = padrao[2:] if padrao.startswith("./") else padrao.lstrip("/")
    exp, i = "", 0
    while i < len(p):
        if p.startswith("**/", i):
            exp, i = exp + "(?:.*/)?", i + 3
        elif p.startswith("**", i):
            exp, i = exp + ".*", i + 2
        elif p[i] == "*":
            exp, i = exp + "[^/]*", i + 1
        elif p[i] == "?":
            exp, i = exp + "[^/]", i + 1
        else:
            exp, i = exp + re.escape(p[i]), i + 1
    return re.fullmatch(("(?:.*/)?" if solto else "") + exp, caminho) is not None


def entra(regra, caminho):
    padroes, _ = _padroes(regra)
    if padroes is None:
        return True
    return any(_combina(q, caminho) for p in padroes for q in _abre_chaves(p))


DEVE = [
    "src/banco/conexao.js",
    "src/banco/consultas/cantores.js",
    "src/banco/consultas/2027/marco.js",
    "migracoes/011_mensalidade.sql",
    "migracoes/antigas/002_naipes.sql",
]
NAO_DEVE = [
    "src/telas/ensaio.js",
    "src/banco/LEIAME.md",
    "docs/banco.md",
    "docs/exemplo.sql",
    "migracoes/notas.txt",
]


def mostrar(regra):
    _, aviso = _padroes(regra)
    if aviso:
        print("Atenção:", aviso)
    for titulo, lista in (("DEVE ENTRAR", DEVE), ("DEVE FICAR FORA", NAO_DEVE)):
        print(titulo)
        for c in lista:
            certo = entra(regra, c) == (lista is DEVE)
            print("  ", "ok   " if certo else "ERRO ", "entrou" if entra(regra, c) else "fora  ", c)
`,
            starter: `regra = """
---
paths:
  - "src/banco/*.js"
  - **/*.sql
---
- Migração aplicada não muda: crie outra.
- Valor de mensalidade em centavos.
"""

mostrar(regra)
`,
            solution: `regra = """
---
paths:
  - "src/banco/**/*.js"
  - "migracoes/**/*.sql"
---
- Migração aplicada não muda: crie outra.
- Valor de mensalidade em centavos.
"""

mostrar(regra)
`,
            tests: [
              {
                name: "o cabeçalho é lido, com `paths`",
                hint: "A primeira linha da saída diz o que quebrou. Compare as aspas com as do exemplo.",
                expr: "_padroes(regra)[1]",
                expect: "None",
              },
              {
                name: "entra em todo arquivo do banco, até nas subpastas",
                hint: "Procure `ERRO` na primeira lista. `*` para na pasta; `**/` atravessa.",
                expr: "[c for c in DEVE if not entra(regra, c)]",
                expect: "[]",
              },
              {
                name: "fica fora no resto do projeto",
                hint: "Procure `ERRO` na segunda lista. Comece o padrão pela pasta certa.",
                expr: "[c for c in NAO_DEVE if entra(regra, c)]",
                expect: "[]",
              },
              {
                name: "vale também para arquivos que a tela não mostra",
                hint: "Escreva o padrão da pasta inteira, sem listar arquivo por arquivo, e prenda o `.sql` à pasta `migracoes`.",
                expr: `[c for c in ("src/banco/relatorios/anual.js", "migracoes/2028/020_solistas.sql") if not entra(regra, c)] + [c for c in ("legado/carga.sql", "src/telas/busca.sql") if entra(regra, c)]`,
                expect: "[]",
              },
              {
                name: "as duas orientações continuam no corpo",
                hint: "Mude só o que está entre as linhas `---`.",
                expr: `"crie outra" in regra and "centavos" in regra`,
                expect: "True",
              },
            ],
            hints: [
              "Rode sem mudar nada. A regra entra em tudo: um dos padrões começa por `*` e está sem aspas.",
              "`**/*.sql` pega qualquer pasta, inclusive `docs`. Escreva a pasta antes dos asteriscos.",
              "O formato é `pasta/**/*.extensao`, entre aspas.",
            ],
            explain:
              "O defeito mais traiçoeiro era o das aspas: sem elas o arquivo não dá erro na tela, só passa a valer sempre. No Claude Code, abra um arquivo do banco e veja com `/context all` se a regra apareceu; depois abra uma sessão nova, mexa numa tela e veja se ela ficou de fora.",
          },
        },
      ],
    },
    {
      id: "aviso-e-trava",
      title: "Aviso e trava",
      covers: ["ia-claude-code-contexto-do-projeto--contexto-nao-e-garantia"],
      blocks: [
        {
          k: "texto",
          text: "Por que o Claude mexeu na migração, se estava escrito? Porque o `CLAUDE.md` é contexto: ele lê, pondera junto com o resto e quase sempre segue. Quase sempre não serve para o que não admite exceção. Uma migração é o arquivo que altera a estrutura do banco, e mudar uma que já rodou deixa o banco real diferente do que o código imagina.",
        },
        {
          k: "comparacao",
          left: {
            title: "Orienta",
            verdict: "neutro",
            text: "`CLAUDE.md`, regra por caminho e skill. Servem para o que pede julgamento e dependem de o modelo levar em conta.",
          },
          right: {
            title: "Executa",
            verdict: "neutro",
            text: "Regra `deny`, hook, linter e teste. O programa aplica sem consultar o modelo. Servem para o que é mecânico e obrigatório.",
          },
        },
        {
          k: "texto",
          text: "Hook é um comando seu que o Claude Code roda em momentos fixos, como depois de cada edição; a próxima aula é sobre isso. Linter é o programa que aponta problema de escrita no código. Quando houver trava, deixe no `CLAUDE.md` só o motivo, numa linha. Assim ele entende a recusa e procura o caminho certo em vez de insistir. O caminho de volta também existe: se uma linha do `CLAUDE.md` já falhou duas vezes, pare de reescrevê-la com mais ênfase e pergunte se ela pode virar trava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-cada-orientacao-funciona",
            kind: "associar",
            level: "pratica",
            title: "Onde cada orientação funciona",
            prompt:
              "O Davi tem cinco orientações novas. Ligue cada uma ao lugar em que ela funciona melhor.",
            pairs: [
              {
                left: "Ninguém pode editar o que está em `migracoes/`, sem exceção",
                right: "Uma regra `deny` nas permissões",
              },
              {
                left: "O arquivo salvo tem de sair formatado, todas as vezes",
                right: "Um hook depois da edição",
              },
              {
                left: "Só os testes usam nomes de cantores inventados",
                right: "Um arquivo em `.claude/rules/` com `paths`",
              },
              {
                left: "O relatório do mês tem nove passos e sai a cada trinta dias",
                right: "Uma skill",
              },
              {
                left: "Em qualquer tarefa: mensalidade é número inteiro, em centavos",
                right: "O `CLAUDE.md` da raiz",
              },
            ],
            hints: [
              "Separe primeiro as que não admitem falha das que orientam.",
              "Entre as que orientam, pergunte quando valem: sempre, só em certos arquivos ou só quando alguém pede.",
            ],
            explain:
              "Duas perguntas resolvem quase tudo: pode falhar uma vez em cem? e quando isto importa? A regra `deny` ainda deixa passar um script que altere a pasta por dentro, então em caso crítico ela anda junto com a revisão do diff.",
          },
        },
      ],
    },
    {
      id: "as-anotacoes-dele",
      title: "As anotações dele",
      covers: ["ia-claude-code-contexto-do-projeto--memoria-automatica"],
      blocks: [
        {
          k: "texto",
          text: "Além do que você escreve, o Claude Code guarda as próprias anotações: uma correção sua, uma preferência, um fato do projeto. Elas ficam em `~/.claude/projects/`, numa pasta por projeto, só no seu computador. O índice, `MEMORY.md`, é lido no começo da sessão, até 200 linhas ou 25 KB; os detalhes ficam em outros arquivos, abertos quando interessam.",
        },
        {
          k: "texto",
          text: "`/memory` mostra essas anotações, abre para editar e desliga o recurso. Você também pode pedir: `anote que o ensaio de quarta mudou para as 20h`. Passe os olhos de vez em quando. Uma anotação que era verdade em março continua sendo lida em setembro, com o mesmo peso. O que vale para a equipe toda não deveria morar ali: leve para o `CLAUDE.md`, onde os outros leem e revisam.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-anotacao-vencida",
            kind: "quiz",
            level: "pratica",
            title: "A anotação vencida",
            prompt:
              "Ontem o Davi trocou a ferramenta de testes: agora é `npm run verificar`, e isso já está no `CLAUDE.md`. Hoje o Claude rodou o comando antigo. Em `/memory`, ele achou quatro anotações. Qual explica o erro e deve sair?",
            options: [
              {
                text: "`Davi prefere ver o plano antes de mudança em mais de um arquivo`",
                correct: false,
                feedback: "Continua valendo e não fala de teste.",
              },
              {
                text: "`Para testar, rodar npm test -- --run; confirmado pelo Davi`",
                correct: true,
                feedback:
                  "Era verdade até anteontem. Agora contradiz o `CLAUDE.md`, e ele escolheu uma.",
              },
              {
                text: "`A pasta legado/ é usada pela rotina da madrugada; não remover`",
                correct: false,
                feedback:
                  "É a armadilha de sempre. O melhor é que esteja também no arquivo da equipe.",
              },
              {
                text: "`O teste de mensalidade usa valores em centavos, como 4550`",
                correct: false,
                feedback: "Fala de teste, mas do dado, que não mudou.",
              },
            ],
            hints: ["Procure a anotação que discorda de outra instrução em vigor."],
            explain:
              "Duas instruções vivas e opostas: ele pode seguir qualquer uma. Escrever a regra nova em letras maiores não resolve; apagar a velha, sim. Ao mudar um comando do projeto, procure onde o antigo ficou anotado, inclusive na memória.",
          },
        },
      ],
    },
    {
      id: "riscar-no-plano",
      title: "Riscar no plano",
      covers: ["ia-claude-code-contexto-do-projeto--modo-de-plano"],
      blocks: [
        {
          k: "texto",
          text: "No modo de plano, o Claude pesquisa e propõe antes de mexer. Entre com `claude --permission-mode plan` ou `Shift+Tab`. As ferramentas de edição costumam ficar bloqueadas até você aprovar; um comando de terminal ainda pode alterar arquivo, então leia o que ele quer rodar. No fim, você aprova, pede outra versão ou abre o plano no seu editor com `Ctrl+G` e corrige à mão.",
        },
        {
          k: "texto",
          text: "Um plano que dá para revisar diz quais arquivos mudam, em que ordem, e como se prova que funcionou. Compare com o seu pedido, linha por linha. O que não veio dele precisa de um motivo escrito; o que é vago, de um detalhe. Trinta segundos aqui poupam a leitura de um diff inteiro.",
        },
        {
          k: "texto",
          text: "Confira a barra de status: em terminal largo e tela cheia, versões recentes abrem `/plan` num painel ao lado e mantêm o modo em que você estava, até `auto`. Ver um plano na tela não quer dizer que as edições estão paradas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-riscar",
            kind: "achar-linha",
            level: "pratica",
            title: "O que riscar",
            prompt:
              "O Davi pediu: `registrar quem veio a cada ensaio`. Leia o plano e marque as duas linhas que ele deve riscar ou devolver antes de aprovar: uma faz o que ninguém pediu, a outra não diz o que será feito.",
            lang: "texto",
            code: `Objetivo: marcar a presença de cada cantor no ensaio
Criar migracoes/012_presenca.sql com a tabela nova
Gravar e ler a presença em src/banco/presenca.js
Trocar a biblioteca de datas por uma mais moderna
Mostrar a lista com caixas de marcar em src/telas/ensaio.js
Fazer melhorias gerais onde for necessário
Testar: marcar dois cantores, recarregar e conferir a lista`,
            lines: [4, 6],
            hints: [
              "Ligue cada linha ao pedido. Qual delas não serve à presença?",
              "Em qual linha você não saberia dizer, no fim, se foi cumprida?",
            ],
            explain:
              "A troca de biblioteca pode até ser boa ideia, em outro dia e com outro teste. As `melhorias gerais` são um cheque em branco: qualquer mudança cabe nelas. O resto tem arquivo, papel e uma prova no fim.",
          },
        },
      ],
    },
    {
      id: "o-que-ocupa-a-janela",
      title: "O que ocupa a janela",
      covers: ["ia-claude-code-contexto-do-projeto--gestao-da-janela"],
      blocks: [
        {
          k: "texto",
          text: "`/context` mostra o que está na janela, por categoria. Uma parte é fixa e volta em toda sessão: instruções do sistema, ferramentas, `CLAUDE.md`, memória. O resto é conversa: seus pedidos, cada arquivo lido, cada saída de comando. É essa parte que cresce, e você tem quatro jeitos de cuidar dela.",
        },
        {
          k: "tabela",
          caption: "Quatro saídas",
          head: ["Saída", "O que acontece", "Quando"],
          rows: [
            [
              "`/clear`",
              "Começa vazio; a conversa antiga fica guardada",
              "O próximo assunto é outro",
            ],
            ["`/compact` com um foco", "Troca a conversa por um resumo", "A mesma tarefa continua"],
            ["`/btw`", "Responde de lado, sem entrar no histórico", "Uma dúvida rápida no meio"],
            [
              "Subagente",
              "Outro Claude lê tudo e devolve a conclusão",
              "Vai ler muita coisa para saber pouco",
            ],
          ],
        },
        {
          k: "texto",
          text: "No `/compact`, diga o que não pode sumir: `/compact guarde a lista de arquivos alterados e a decisão sobre centavos`. O `CLAUDE.md` da raiz é relido do disco depois do resumo. Uma instrução dita só na conversa pode se perder, e esse é um bom motivo para anotar a que importa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "depois-do-clear",
            kind: "numero",
            level: "pratica",
            title: "Depois do clear",
            prompt:
              "O `/context` do Davi mostra, em tokens:\n- instruções do sistema: 6.200;\n- ferramentas e skills: 1.900;\n- `CLAUDE.md`: 7.300;\n- memória automática: 600;\n- conversa: 112.000.\nEle vai trocar de assunto e digita `/clear`. Quantos tokens já estão ocupados na conversa nova, antes de ele escrever?",
            answer: 16000,
            tolerance: 0,
            unit: "tokens",
            hints: [
              "Separe o que é fixo do que nasceu na conversa. O `/clear` só tira uma das cinco linhas.",
            ],
            explain:
              "6.200 + 1.900 + 7.300 + 600 = 16.000. Quase metade é o `CLAUDE.md` de 300 linhas, cobrado de novo em toda sessão. Cortar o arquivo para um terço tiraria perto de 4.900 tokens de cada conversa, para sempre.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quarenta-arquivos",
            kind: "quiz",
            level: "pratica",
            title: "Quarenta arquivos para uma resposta",
            prompt:
              "O Davi está no meio da tela de presença, e o `/context` mostra a conversa ocupando metade da janela. Para continuar, ele precisa saber em quantos lugares do projeto a data do ensaio é calculada, e só isso. São uns quarenta arquivos, que o Claude ainda não leu. Qual das quatro saídas serve?",
            options: [
              {
                text: "`/clear`, e a pergunta numa conversa vazia, com a janela inteira livre",
                correct: false,
                feedback:
                  "A conversa nova não sabe nada da tela de presença, que ficou pela metade.",
              },
              {
                text: "`/compact` com foco na presença, e depois a busca nesta mesma conversa",
                correct: false,
                feedback: "Abre espaço e logo o gasta: os quarenta arquivos entram na conversa.",
              },
              {
                text: "`/btw` com a pergunta, porque a resposta não entra no histórico",
                correct: false,
                feedback:
                  "Ele só responde com o que já está na conversa. Não abre arquivo, e estes ninguém leu.",
              },
              {
                text: "Um subagente, com o pedido de devolver só a lista de lugares",
                correct: true,
                feedback: "Os quarenta ficam na janela dele. Na conversa entra a conclusão.",
              },
            ],
            hints: [
              "Pense em onde os quarenta arquivos vão parar em cada caso, e no que acontece com a tela pela metade.",
            ],
            explain:
              "O número do `/context` diz quanto espaço resta; a escolha vem do trabalho. A tarefa é a mesma, então `/clear` joga fora o que ainda serve. A leitura é grande e a resposta é pequena, e é para isso que se delega. Quando a tela ficar pronta e o assunto mudar, aí sim, `/clear`.",
          },
        },
      ],
    },
    {
      id: "voltar-ou-recomecar",
      title: "Voltar ou recomeçar",
      covers: ["ia-claude-code-contexto-do-projeto--retomar-sessoes"],
      blocks: [
        {
          k: "texto",
          text: "Dê nome às sessões que vão durar: `/rename presenca-ensaio`. No dia seguinte, `claude --continue` reabre a última conversa daquela pasta, e `claude --resume` mostra a lista para escolher. Volta a conversa, com tudo o que ela já ocupava. Os arquivos são os que estão no disco hoje: se alguém mexeu neles à noite, avise, porque o histórico descreve a versão de ontem.",
        },
        {
          k: "texto",
          text: "Nem toda conversa merece ser retomada. Se você corrigiu a mesma coisa duas vezes e ela continua errada, a janela já tem duas tentativas ruins, e a terceira correção chega depois delas. `/clear` e um pedido novo, com o que você aprendeu no caminho, costuma vencer a insistência. O trabalho não se perde: os arquivos estão no disco, e a lição vai no pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-depois-de-limpar",
            kind: "quiz",
            level: "pratica",
            title: "O pedido depois de limpar",
            prompt:
              "Duas vezes o Claude mudou a tela para corrigir a mensalidade, e o total seguiu errado. Lendo o código, o Davi viu que o valor já chega errado do banco, em `src/banco/mensalidade.js`. Ele digitou `/clear`. Qual pedido aproveita o que ele aprendeu?",
            options: [
              {
                text: "`A mensalidade continua errada. Tente de novo, agora com mais atenção aos detalhes da conta e da tela`",
                correct: false,
                feedback:
                  "A conversa nova não sabe o que é `continua`. Sem o que ele descobriu, começa do zero.",
              },
              {
                text: "`Refaça do zero a tela e o banco da mensalidade, porque as duas últimas correções não funcionaram`",
                correct: false,
                feedback: "Joga fora o que funciona e não diz onde está o erro.",
              },
              {
                text: "`O total sai errado já em src/banco/mensalidade.js. Não mexa na tela. Teste com 2 x 4550 = 9100`",
                correct: true,
                feedback:
                  "Lugar, limite e prova, sem as tentativas que falharam ocupando a janela.",
              },
            ],
            hints: ["O Claude não lembra de nada. Qual pedido se entende sozinho?"],
            explain:
              "O que as duas tentativas renderam foi uma informação: não é na tela. Ela cabe numa frase e vale mais que o histórico inteiro. Se amanhã o mesmo engano se repetir, a frase virou candidata ao `CLAUDE.md`.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-arquivo-do-davi",
    kind: "texto",
    level: "desafio",
    title: "O arquivo do Davi",
    prompt:
      "Escreva o `CLAUDE.md` do coral a partir do que aconteceu no mês, em até 500 caracteres:\n- o Claude rodou `npm test` e ficou parado; o certo é `npm test -- --run`;\n- duas vezes gravou `45,50`; o banco guarda `4550`, em centavos;\n- apagou `legado/`, que parecia sem uso; a rotina da madrugada importa de lá;\n- leu a pasta `src` e viu que o projeto é em JavaScript;\n- alguém pediu `código limpo e de qualidade`.\nFica só o que evita um erro que ele não veria lendo o projeto. Na linha de `legado/`, diga o motivo.",
    starter: `# Sistema do coral
- O projeto é em JavaScript, na pasta src
- Escreva código limpo e de qualidade`,
    rules: [
      {
        name: "traz o comando de teste que funciona",
        must: ["npm test -- --run\\b"],
        fix: "Escreva o comando inteiro, pronto para copiar.",
      },
      {
        name: "diz como a mensalidade é guardada",
        must: ["(centavo|\\b4550\\b)"],
        fix: "Diga a unidade ou dê um exemplo do valor gravado.",
      },
      {
        name: "protege `legado/` e diz por quê",
        must: [
          "legado",
          "(n[ãa]o|nunca|jamais|proibid|mant|preserv|deix|evit|sem apagar)",
          "(madrugada|noturn|rotina|import|em uso|[ée] usad)",
        ],
        fix: "Uma linha com a proibição e o motivo: quem ainda depende da pasta.",
      },
      {
        name: "deixa de fora o que ele descobre ou não dá para conferir",
        mustNot: ["(c[óo]digo\\s+(limpo|de qualidade)|java\\s?script|boas pr[áa]ticas)"],
        fix: "Apague a linguagem do projeto e o pedido de qualidade: nenhuma das duas evita erro.",
      },
      {
        name: "cabe em 500 caracteres",
        minChars: 60,
        maxChars: 500,
        fix: "Uma linha para cada erro basta. Corte a história de como aconteceu.",
      },
    ],
    model: `# Sistema do coral
- Testes: \`npm test -- --run\`. Sem \`--run\` o comando não termina.
- Mensalidade em centavos, número inteiro: 4550, nunca 45,50.
- Não apague \`legado/\`: a rotina da madrugada importa de lá.`,
    hints: [
      "Dos cinco acontecimentos, três viram linha. Quais dois não deixaram erro nenhum?",
      "Escreva para quem chega hoje: o que fazer, e o motivo quando a regra parece estranha.",
    ],
    explain:
      "Três linhas, três erros que não voltam a custar uma tarde. O corretor confere os fatos e o tamanho; se a frase está clara, quem julga é você. Leia o arquivo como quem chegou hoje e não conhece o coral. E mantenha a poda: quando `legado/` for embora de verdade, a linha dela sai junto.",
  },
  recap: [
    "Cada linha do `CLAUDE.md` evita um erro que já aconteceu. Se não evita, sai.",
    "Escolha o arquivo por quem precisa da regra: você, a equipe ou quem mexe naquela pasta.",
    "O que não admite exceção vira `deny`, hook, linter ou teste. O `CLAUDE.md` fica com o motivo.",
    "Leia o plano e risque o que ninguém pediu e o que não dá para conferir.",
    "Assunto novo, `/clear`. Mesma tarefa, `/compact` com foco. Leitura grande, subagente.",
    "Duas correções sem efeito: limpe e escreva um pedido com o que você aprendeu.",
  ],
};
