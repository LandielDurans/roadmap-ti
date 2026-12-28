import type { Lesson } from "@/domain/lesson";
import { MODELO_SIMULADO } from "../simulado";

// A mesma função aparece na aula, para copiar, e roda no exercício `traga-de-volta`.
const VERSAO_CURTA = `import random


def modelo_simulado(pergunta, semente, falha=None):
    sorteio = random.Random(f"{semente} {pergunta}")
    assunto = sorteio.choice(["troca", "cobrança", "entrega", "outro"])
    texto = '{"assunto": "' + assunto + '", "urgente": false}'
    motivo = "fim"
    ms = sorteio.randint(400, 2500)

    if falha == "corte":
        texto = texto[: len(texto) // 2]
        motivo = "corte"
    if falha == "recusa":
        texto = ""
        motivo = "recusa"
    if falha == "demora":
        ms = ms + 30000
    if falha == "torto":
        texto = "Claro! Segue a resposta: " + texto

    return {
        "texto": texto,
        "motivo": motivo,
        "entrada": len(pergunta.split()),
        "saida": len(texto.split()),
        "ms": ms,
    }`;

const PRINCIPAL = `


if __name__ == "__main__":
    for semente in [1, 1, 2]:
        print(semente, modelo_simulado("cadê meu pedido?", semente))`;

const ONTEM = `${VERSAO_CURTA}


_ONTEM = {
    "A": modelo_simulado("cadê meu pedido?", 6, "corte"),
    "B": modelo_simulado("cadê meu pedido?", 4, "recusa"),
}


def _refaz(caso):
    return modelo_simulado("cadê meu pedido?", caso["semente"], caso["falha"])


def comparar(caso_a, caso_b):
    for nome, caso in (("A", caso_a), ("B", caso_b)):
        ontem, agora = _ONTEM[nome], _refaz(caso)
        print("CASO", nome)
        for campo in ("texto", "motivo", "ms"):
            sinal = "igual" if ontem[campo] == agora[campo] else "DIFERENTE"
            print(f"  {campo:7}ontem: {ontem[campo] or '(vazio)'}")
            print(f"         agora: {agora[campo] or '(vazio)'}   {sinal}")
`;

const P = "/home/ana/triagem";
// Aceita `.env`, `/.env`, `**/.env`, `.env*` e `*.env`. Recusa `.env/`, que só vale para pasta.
const EXCLUI_ENV = `grep -Eq '^(\\*\\*)?/?\\.env\\*?[[:space:]]*$|^\\*\\.env\\*?[[:space:]]*$' ${P}/.gitignore`;

export const lesson: Lesson = {
  topicId: "ae-oficina-com-modelo-simulado",
  opening:
    "Domingo à noite, um estudante publica a pasta do primeiro projeto para um amigo ver. Na quarta linha de um arquivo está a chave que o programa usa para chamar o modelo, a de verdade. Ele percebe na terça, apaga a linha e publica de novo. A chave continua lá, na versão de domingo, e qualquer pessoa pode gastar com ela.",
  goal: "No fim você monta um projeto que roda em outra máquina, guarda a chave fora do código, volta atrás com o Git e tem um modelo de mentira que falha na hora em que você manda.",
  chapters: [
    {
      id: "caixa-por-projeto",
      title: "Uma caixa de ferramentas por projeto",
      covers: [
        "ae-oficina-com-modelo-simulado--ambiente-do-projeto",
        "ae-oficina-com-modelo-simulado--dependencia-travada",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um programa em Python usa bibliotecas, que são código pronto de outras pessoas. Se todas ficam misturadas no computador, dois projetos brigam: um precisa da versão antiga de uma biblioteca, o outro precisa da nova, e só cabe uma. A saída é dar a cada projeto o seu ambiente, uma pasta com o Python e as bibliotecas dele, que não mexe no resto da máquina.",
        },
        {
          k: "texto",
          text: "O `uv` é um programa que cuida disso. Instale o `uv` e o Git pela página oficial de cada um. Se faltar o Python, o próprio `uv` baixa. Depois abra o terminal do seu editor: no VS Code, menu `View`, opção `Terminal`.",
        },
        {
          k: "texto",
          text: "O terminal é a janela em que você escreve um comando e aperta Enter. Ele está sempre dentro de uma pasta, e o comando age nela. `pwd` diz em que pasta você está, `ls` lista o que há ali, `cd triagem` entra na pasta `triagem` e `cd ..` volta para a de cima. Arquivo com ponto na frente só aparece com `ls -a`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "No Windows, use o Git Bash",
          text: "Os comandos desta aula são os do Linux e do macOS. No Windows, o editor abre o PowerShell. Nele, alguns desses comandos não existem, e o `>>` da versão 5.1, a que vem no sistema, grava o arquivo num formato que o Git não lê. No capítulo da chave, isso deixaria a sua desprotegida sem nenhum aviso. O Git para Windows traz o Git Bash: no VS Code, aperte Ctrl+Shift+P, escolha `Terminal: Select Default Profile`, depois `Git Bash`, e abra um terminal novo.",
        },
        {
          k: "texto",
          text: "Três comandos do `uv` criam o projeto, trazem uma biblioteca de testes e rodam tudo. A saída está encurtada:",
        },
        {
          k: "terminal",
          title: "Do nada a um projeto que roda, com uv 0.14",
          lines: [
            { cmd: "uv init triagem" },
            { out: "Initialized project `triagem` at `/home/ana/triagem`" },
            { cmd: "cd triagem" },
            { cmd: "uv add --dev pytest" },
            {
              out: "Creating virtual environment at: .venv\nInstalled 6 packages in 42ms\n + pytest==9.2.0",
            },
            { cmd: "uv run triagem" },
            { out: "Hello from triagem!" },
          ],
        },
        {
          k: "texto",
          text: "Três arquivos dividem o trabalho. O `pyproject.toml` diz o que você quer: `pytest`, da versão 9.2.0 em diante. O `uv.lock` anota o que foi instalado de verdade, com a versão exata de cada peça. E a pasta `.venv` guarda as bibliotecas em si. Os dois primeiros acompanham o projeto para onde ele for. A `.venv` fica, porque qualquer máquina a refaz a partir deles, com `uv run`.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Só com o que vem no Python",
          text: "Sem o `uv`, crie o ambiente com `python3 -m venv .venv` e entre nele com `source .venv/bin/activate`. No Windows, `python -m venv .venv` e, no Git Bash, `source .venv/Scripts/activate`. A trava, nesse caminho, é por sua conta: `python -m pip freeze > requirements.txt` anota as versões instaladas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "na-outra-maquina",
            kind: "quiz",
            level: "aquecimento",
            title: "Na minha máquina funciona",
            prompt:
              "Você mandou o projeto a uma colega em março e rodou. Em junho ela baixou de novo, num computador novo, e uma biblioteca dá erro. O código não mudou. Na pasta há `pyproject.toml`, `src` e `tests`. O que faltou mandar?",
            options: [
              {
                text: "A pasta `.venv`, com as bibliotecas já instaladas",
                correct: false,
                feedback:
                  "Ela foi montada para o seu computador, com caminhos e arquivos dele. Copiada para outro sistema, costuma não funcionar, e ainda pesa muito.",
              },
              {
                text: "O `uv.lock`, com a versão exata de cada biblioteca",
                correct: true,
                feedback:
                  "Sem a trava, `9.2.0 em diante` virou, em junho, uma versão que você nunca testou. Com ela, o `uv run` instala as mesmas de março.",
              },
              {
                text: "O endereço do site de cada biblioteca, no `README.md`",
                correct: false,
                feedback:
                  "Ela instalaria à mão e receberia as versões de junho, que são justamente as do erro.",
              },
              {
                text: "Nada: basta ela atualizar tudo para a versão mais nova",
                correct: false,
                feedback:
                  "O mais novo é o que está quebrando. Atualizar é uma decisão sua, com os testes rodando, e não um acidente de quem baixou o projeto.",
              },
            ],
            hints: [
              "O código é o mesmo e o resultado mudou. O que mais entra na conta quando o programa roda?",
              "Qual arquivo guarda o que foi instalado, e não o que foi desejado?",
            ],
            explain:
              "Um projeto tem duas metades: o que você escreveu e o que você pegou pronto. O Git guarda a primeira, e a trava é o jeito de guardar a segunda sem copiar nada.",
          },
        },
      ],
    },
    {
      id: "pontos-para-voltar",
      title: "Pastas que se explicam e pontos para voltar",
      covers: [
        "ae-oficina-com-modelo-simulado--pastas-que-se-explicam",
        "ae-oficina-com-modelo-simulado--git-para-voltar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quem abre a pasta pela primeira vez deveria entender o projeto só pelos nomes. Esse alguém costuma ser você, daqui a dois meses. O `uv init` criou uma parte. O resto se faz com `mkdir`, que cria pasta, e com `>`, que manda um texto para dentro de um arquivo:",
        },
        {
          k: "terminal",
          title: "O que falta, em dois comandos",
          lines: [
            { cmd: "mkdir tests dados instrucoes" },
            { cmd: "echo 'Rode com: uv run triagem' > README.md" },
            { cmd: "ls" },
            { out: "README.md  dados  instrucoes  pyproject.toml  src  tests  uv.lock" },
          ],
        },
        {
          k: "lista",
          items: [
            "`src`: o programa.",
            "`tests`: os testes, que rodam sem gastar nada.",
            "`dados`: amostras inventadas. Mensagem de cliente de verdade não entra aqui.",
            "`instrucoes`: os textos enviados ao modelo, um por arquivo, para você ver quando mudaram.",
            "`README.md`: o comando único que roda tudo, na primeira linha que alguém lê.",
          ],
        },
        {
          k: "texto",
          text: "O Git tira fotos dessa pasta. Cada foto é um ponto para onde dá para voltar, e serve mesmo para quem trabalha sozinho e nunca publicou nada. São dois gestos para tirar a foto, escolher com `git add` e salvar com `git commit`. Antes da primeira, o Git quer saber quem assina, uma vez por computador. O nome e o e-mail ficam gravados em cada ponto, e quem receber uma cópia do projeto os vê:",
        },
        {
          k: "terminal",
          title: "Salvar, mudar, olhar e desistir",
          lines: [
            { cmd: 'git config --global user.name "Ana"' },
            { cmd: 'git config --global user.email "ana@example.com"' },
            { cmd: "git add ." },
            { cmd: 'git commit -m "projeto que roda"' },
            {
              out: "[master (root-commit) da524ef] projeto que roda\n 6 files changed, 115 insertions(+)",
            },
            { cmd: "git diff" },
            {
              out: ' def main() -> None:\n-    print("Hello from triagem!")\n+    print("Oi!")',
            },
            { cmd: "git restore src/triagem/__init__.py" },
            { cmd: "git log --oneline" },
            { out: "da524ef projeto que roda" },
          ],
        },
        {
          k: "texto",
          text: "Entre o `git commit` e o `git diff`, alguém trocou a frase do programa. O `git diff` mostrou a linha que saiu, com `-`, e a que entrou, com `+`. O `git restore` devolveu o arquivo ao último ponto. Cuidado com ele: a mudança descartada não foi salva em lugar nenhum e não volta. E, se você já tinha dado `git add` nela, o `git restore` não desfaz nada e não avisa: use `git restore --staged --worktree` e o nome do arquivo. Por isso o costume é salvar a cada ideia que funcionou, com uma frase que diga o que ela faz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-tarde-com-git",
            kind: "lacunas",
            level: "pratica",
            title: "Uma tarde de mudanças",
            prompt:
              "Você mexeu no programa duas vezes. A primeira piorou, a segunda funcionou. Complete os comandos, um verbo do Git em cada lacuna.",
            lang: "bash",
            template:
              '# Que linhas eu mudei desde o último ponto?\ngit {{1}}\n\n# Piorou. Devolva o arquivo ao que estava salvo\ngit {{2}} src/triagem/__init__.py\n\n# Outra ideia, e esta funcionou. Escolha o arquivo e salve um ponto\ngit {{3}} src/triagem/__init__.py\ngit {{4}} -m "recusa vai para uma pessoa"\n\n# Liste os pontos que existem\ngit {{5}} --oneline',
            blanks: [
              { accept: ["diff", "diff HEAD"] },
              { accept: ["restore", "checkout --", "checkout"] },
              { accept: ["add", "stage"] },
              { accept: ["commit"] },
              { accept: ["log"] },
            ],
            hints: [
              "Os cinco apareceram no quadro acima. Dois só mostram, e três mudam alguma coisa.",
              "Para olhar: `diff` e `log`. Para voltar: `restore`. Para salvar são dois, na ordem.",
            ],
            explain:
              "Com esses cinco você já trabalha sem medo de estragar. Repare na mensagem do ponto: `recusa vai para uma pessoa` diz o que o programa passou a fazer. Uma lista cheia de `ajustes` não ajuda ninguém a achar o ponto certo.",
          },
        },
        {
          k: "texto",
          text: "Resta provar que o projeto não depende de nada que só existe na sua máquina. `git clone` faz uma cópia a partir do que está salvo, e só do que está salvo. Se a cópia roda com um comando, a pasta está completa:",
        },
        {
          k: "terminal",
          title: "Uma cópia limpa, do jeito que outra pessoa receberia",
          lines: [
            { cmd: "cd .." },
            { cmd: "git clone triagem copia" },
            { out: "Cloning into 'copia'...\ndone." },
            { cmd: "cd copia" },
            { cmd: "uv run triagem" },
            {
              out: "Creating virtual environment at: .venv\nInstalled 6 packages in 34ms\nHello from triagem!",
            },
          ],
        },
        {
          k: "texto",
          text: "A `.venv` não veio na cópia, e o `uv run` a refez com as versões da trava. As pastas `tests`, `dados` e `instrucoes` também não vieram: o Git guarda arquivos, e pasta vazia não entra na foto. Assim que cada uma tiver o primeiro arquivo, ela aparece.",
        },
      ],
    },
    {
      id: "a-chave",
      title: "A chave que gasta dinheiro",
      covers: ["ae-oficina-com-modelo-simulado--chave-no-ambiente"],
      blocks: [
        {
          k: "texto",
          text: "Para chamar um modelo de verdade, o programa se identifica com uma chave, um texto comprido que o fornecedor lhe dá. Quem tem a chave gasta na sua conta, sem precisar de senha nem de nome. Ela merece um arquivo só dela, chamado `.env` por costume, com uma linha `NOME=valor`. O programa pede a chave pelo nome, e o valor não aparece em nenhuma linha do código.",
        },
        {
          k: "texto",
          text: "Dois cuidados, nesta ordem. Primeiro, o Git precisa saber que esse arquivo não entra nas fotos, e isso se escreve no `.gitignore`, antes de o `.env` existir. O `.gitignore` criado pelo `uv init` já exclui a `.venv`, mas não fala do `.env`: essa linha é por sua conta. Depois, no Linux e no macOS, `chmod 600` deixa o arquivo legível só para a sua conta: 6 é ler e escrever para você, e os zeros são nada para o seu grupo e nada para os outros.",
        },
        {
          k: "terminal",
          title: "Primeiro a regra, depois o arquivo. A chave é de mentira",
          lines: [
            { cmd: "echo '.env' >> .gitignore" },
            { cmd: "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env" },
            { cmd: "chmod 600 .env" },
            { cmd: "ls -l .env" },
            { out: "-rw------- 1 ana ana 32 Mar 10 14:32 .env" },
            { cmd: "git check-ignore -v .env" },
            { out: ".gitignore:11:.env\t.env" },
          ],
        },
        {
          k: "texto",
          text: "Repare nos sinais. `>>` acrescenta no fim do arquivo, e `>` apaga o que havia e escreve por cima. No `.gitignore`, que já tem regras, a diferença é grande. O último comando pergunta ao Git se ele exclui o `.env`, e a resposta diz o arquivo e a linha da regra. Sem resposta, ele não exclui. Com uma chave de verdade, crie o `.env` no editor de texto: o que se digita no terminal fica guardado no histórico dele.",
        },
        {
          k: "texto",
          text: "Falta entregar a chave ao programa. Ele a recebe por uma variável de ambiente, um valor com nome que o terminal passa a todo programa que abre. `export` cria uma, que dura até você fechar o terminal, e `printenv` mostra o que os programas vão receber:",
        },
        {
          k: "terminal",
          title: "Uma variável para os programas deste terminal",
          lines: [
            { cmd: "export CHAVE_DO_MODELO=chave-falsa-123" },
            { cmd: "printenv CHAVE_DO_MODELO" },
            { out: "chave-falsa-123" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-nao-entra-na-foto",
            kind: "achar-linha",
            level: "pratica",
            title: "O que não pode entrar na foto",
            prompt:
              "Antes do primeiro ponto, você lista tudo que o `git add .` levaria. Marque as linhas que precisam ficar de fora.",
            lang: "texto",
            code: ".env\n.gitignore\n.venv/\nREADME.md\ndados/clientes_exportados_da_loja.csv\ndados/mensagens_inventadas.csv\ninstrucoes/triagem.txt\npyproject.toml\nsrc/triagem/__init__.py\nuv.lock",
            lines: [1, 3, 5],
            hints: [
              "São três motivos diferentes: um segredo, um peso inútil e um dado que é de outras pessoas.",
              "O `.gitignore` e o `uv.lock` parecem arquivos internos e devem ir. Olhe também dentro de `dados`.",
            ],
            explain:
              "A chave gasta o seu dinheiro. A `.venv` se refaz em segundos. E a exportação da loja é a mais séria das três, porque o estrago cai sobre clientes que nem sabem que o projeto existe. O `.gitignore` não resolve essa: o arquivo não deveria nem ter chegado à pasta.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tranque-a-chave",
            kind: "terminal",
            level: "pratica",
            title: "Tranque a chave deste projeto",
            prompt:
              "Um colega começou o projeto e esqueceu os cuidados. Você está na pasta dele. O `.env` pode ser lido por qualquer conta do computador, e o Git o levaria na próxima foto.\n- Deixe o `.env` legível e gravável só para a dona, `ana`.\n- Acrescente ao `.gitignore` a regra que o exclui.\n- Não perca as regras que já existem nem o conteúdo do `.env`.",
            setup: {
              cwd: P,
              files: {
                [`${P}/.env`]: { content: "CHAVE_DO_MODELO=chave-falsa-123\n", mode: "644" },
                [`${P}/.gitignore`]: "__pycache__/\n.venv\n",
                [`${P}/README.md`]: "Rode com: uv run triagem\n",
              },
            },
            goals: [
              {
                name: "só a dona lê e escreve no `.env`",
                hint: "Rode `ls -l .env`. Depois do primeiro grupo de três letras, só pode haver traços. O número é o do quadro acima.",
                check: `[ "$(stat -c %a ${P}/.env)" = 600 ]`,
              },
              {
                name: "o `.gitignore` exclui o `.env`",
                hint: "Falta uma linha com o nome do arquivo, sozinho.",
                check: EXCLUI_ENV,
              },
              {
                name: "as regras antigas continuam lá",
                hint: "Um `>` sozinho apaga o arquivo antes de escrever. Veja com `cat .gitignore` e devolva `__pycache__/` e `.venv`, uma por linha.",
                check: `grep -qxF '__pycache__/' ${P}/.gitignore && grep -qxF '.venv' ${P}/.gitignore`,
              },
              {
                name: "a chave continua dentro do `.env`",
                hint: "O arquivo tinha uma linha só: `CHAVE_DO_MODELO=chave-falsa-123`.",
                check: `grep -qxF 'CHAVE_DO_MODELO=chave-falsa-123' ${P}/.env`,
              },
            ],
            solution: ["ls -la", "chmod 600 .env", "echo '.env' >> .gitignore", "cat .gitignore"],
            hints: [
              "Olhe antes de mexer: `ls -la` mostra os arquivos com ponto na frente, e `cat .gitignore` mostra as regras.",
              "São dois comandos: um `chmod` com três números e um `echo` com `>>`.",
            ],
            explain:
              "O projeto nunca tinha sido salvo, e por isso bastou. Se o `.env` já estivesse numa foto antiga, a regra não teria efeito: o `.gitignore` só vale para o que o Git ainda não acompanha. Seria preciso `git rm --cached .env`, e a versão antiga continuaria no histórico.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A chave já saiu. E agora?",
          text: "Considere perdida e troque no painel do fornecedor, na hora. Foi o que faltou ao estudante da abertura. A documentação do GitHub dá a mesma ordem: trocar a credencial primeiro, e só depois pensar em limpar o histórico. Apagar a linha não alcança a cópia que alguém já fez.",
        },
      ],
    },
    {
      id: "faz-de-conta",
      title: "Um modelo de mentira, pronto para copiar",
      covers: ["ae-oficina-com-modelo-simulado--modelo-simulado"],
      blocks: [
        {
          k: "texto",
          text: "Agora dá para trabalhar em volta do modelo sem pagar por nenhum. No lugar dele entra uma função, que é um pedaço de código com nome: você entrega valores entre parênteses e ela devolve um resultado. Esta já vem pronta. Copie para um arquivo novo, `src/triagem/simulado.py`, sem mudar nada. Ela devolve os campos que você viu nas aulas anteriores: `texto`, `motivo`, `entrada`, `saida` e `ms`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "src/triagem/simulado.py",
          code: `${VERSAO_CURTA}${PRINCIPAL}`,
          notes: [
            {
              from: 4,
              to: 4,
              text: "O nome da função e o que ela recebe. `falha=None` quer dizer: se ninguém pedir, nenhuma falha.",
            },
            {
              from: 5,
              to: 6,
              text: "O sorteio nasce da semente e da pergunta juntas. Mesma dupla, mesmo resultado.",
            },
            {
              from: 11,
              to: 20,
              text: "As quatro falhas. Cada uma só acontece quando você pede pelo nome.",
            },
            {
              from: 22,
              to: 28,
              text: "O que ela devolve. Conta palavras no lugar de tokens: é grosseiro, e basta para o contador ter o que somar.",
            },
            {
              from: 31,
              to: 33,
              text: "Estas linhas só rodam quando você executa este arquivo direto. São a sua demonstração.",
            },
          ],
        },
        {
          k: "terminal",
          title: "Na pasta do projeto",
          lines: [
            { cmd: "uv run python src/triagem/simulado.py" },
            {
              out: "1 {'texto': '{\"assunto\": \"cobrança\", \"urgente\": false}', 'motivo': 'fim', 'entrada': 3, 'saida': 4, 'ms': 462}\n1 {'texto': '{\"assunto\": \"cobrança\", \"urgente\": false}', 'motivo': 'fim', 'entrada': 3, 'saida': 4, 'ms': 462}\n2 {'texto': '{\"assunto\": \"entrega\", \"urgente\": false}', 'motivo': 'fim', 'entrada': 3, 'saida': 4, 'ms': 943}",
            },
          ],
        },
        {
          k: "texto",
          text: 'Compare as duas primeiras linhas da saída. A semente é o número que faz o sorteio sair igual toda vez, então o defeito de ontem volta hoje, quando você pedir. Trocar a semente faz o papel de perguntar de novo. No serviço real você só tem essa segunda parte: a resposta varia, e a de ontem não volta. Para provocar uma falha, escreva o nome dela depois da semente, na última linha: `modelo_simulado("cadê meu pedido?", semente, "corte")`.',
        },
        {
          k: "texto",
          text: "Ela também erra: `cadê meu pedido?` virou cobrança. Esta versão curta só sorteia. A completa, que os exercícios desta área usam, procura pistas na mensagem antes de sortear, e também não entende nada. As duas servem para testar o que é seu, como ler o motivo, respeitar o prazo e somar o gasto. Se a instrução está boa e quantas vezes o sistema acerta, só um modelo de verdade responde. Escrever o seu próprio simulado fica para quando você souber programar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "traga-de-volta",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Traga de volta a falha de ontem",
            prompt:
              'Ontem o programa da loja recebeu duas respostas ruins para `cadê meu pedido?`, e alguém guardou o registro. A função do quadro já está carregada. Descubra com que semente e com que falha cada resposta volta igual.\n- `semente` é um número de 1 a 6.\n- `falha` é `"corte"`, `"recusa"`, `"demora"` ou `"torto"`, com aspas.\nRode a cada tentativa: o programa põe a resposta de ontem ao lado da sua e marca o que está diferente.',
            setup: ONTEM,
            starter:
              'CASO_A = {"semente": 1, "falha": None}\nCASO_B = {"semente": 1, "falha": None}\n\ncomparar(CASO_A, CASO_B)\n',
            solution:
              'CASO_A = {"semente": 6, "falha": "corte"}\nCASO_B = {"semente": 4, "falha": "recusa"}\n\ncomparar(CASO_A, CASO_B)\n',
            tests: [
              {
                name: "o caso A voltou igual ao de ontem",
                hint: "O motivo entrega a falha. O começo do texto reduz as sementes a duas, e a demora decide entre elas.",
                expr: '_refaz(CASO_A) == _ONTEM["A"]',
                expect: "True",
              },
              {
                name: "o caso B voltou igual ao de ontem",
                hint: "Aqui o texto veio vazio, então ele não ajuda. Compare a demora, em `ms`, a cada semente.",
                expr: '_refaz(CASO_B) == _ONTEM["B"]',
                expect: "True",
              },
            ],
            hints: [
              'Acerte primeiro as falhas, pelo campo `motivo`: `"corte"` e `"recusa"`, com aspas.',
              "Ponha a mesma semente nos dois casos e vá de 1 a 6. Assim cada rodada testa os dois de uma vez.",
              "O caso A é da semente 6 e o caso B é da semente 4.",
            ],
            explain:
              "Com a pergunta, a semente e a falha anotadas, qualquer pessoa da equipe vê o mesmo defeito, quantas vezes quiser. E depois do conserto você confere que foi ele que funcionou, e não a sorte. Quando registrar um problema, anote os três.",
          },
        },
      ],
    },
    {
      id: "falha-na-hora",
      title: "A falha na hora em que você quer",
      covers: ["ae-oficina-com-modelo-simulado--falha-sob-comando"],
      blocks: [
        {
          k: "texto",
          text: 'No serviço de verdade, uma recusa aparece quando quer, no meio da tarde de um cliente, e some antes de você olhar. Com o simulado, você pede. As quatro que ele sabe fazer são as que valem ensaio: corte, recusa, demora e JSON torto. JSON é o formato de campos e valores que os programas trocam, como `{"assunto": "troca"}`. Torto é quando vem quase certo: uma frase antes, aspas do tipo errado.',
        },
        {
          k: "comparacao",
          left: {
            title: "Sem ensaio",
            verdict: "evite",
            text: "O programa tem uma defesa para resposta cortada. Ninguém nunca viu essa linha rodar, e ela tem um erro de digitação.",
          },
          right: {
            title: "Com ensaio",
            verdict: "prefira",
            text: "Um teste pede o corte e confere que a mensagem foi parar com uma pessoa. O erro de digitação aparece na segunda-feira, com café.",
          },
        },
        {
          k: "texto",
          text: "Ensaie uma falha por vez, e olhe a decisão do programa mais do que a mensagem de erro. O pior resultado de um ensaio é o silêncio. Um programa que quebra chama atenção. O que segue em frente com um valor vazio passa despercebido por semanas.",
        },
        {
          k: "texto",
          text: "Quando um ensaio mostrar um buraco, conserte e guarde o ensaio em `tests`, com a falha e a semente que o mostraram. Na próxima mudança ele roda sozinho, em segundos e sem gastar nada. É assim que a mesma falha não volta duas vezes sem alguém notar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ensaie-as-quatro",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quatro ensaios, um buraco",
            prompt:
              'O simulado completo da área já está carregado, com as quatro falhas. `atender` é o programa da loja, e três das defesas dele funcionam.\n1. Troque o valor de `FALHA` por `"corte"`, `"recusa"`, `"demora"` e `"torto"`, uma de cada vez, e rode. Em uma delas a decisão sai `None`, que quer dizer nada.\n2. Deixe em `FALHA` a que mostrou o problema.\n3. Preencha `QUANDO_NAO_LER` com uma das duas decisões que o programa já usa, entre aspas.\nEm `atender`, `try` tenta ler o texto, e `except` diz o que fazer quando não dá.',
            setup: MODELO_SIMULADO,
            starter:
              'import json\n\nFALHA = None\nQUANDO_NAO_LER = None\n\n\ndef atender(resposta):\n    if resposta["motivo"] != "fim":\n        return "uma pessoa lê"\n    if resposta["ms"] > 10000:\n        return "tentar de novo"\n    try:\n        return "assunto: " + json.loads(resposta["texto"])["assunto"]\n    except ValueError:\n        return QUANDO_NAO_LER\n\n\nresposta = modelo_simulado("Meu pedido ainda não chegou", 1, FALHA)\nprint("O modelo devolveu:", resposta["texto"])\nprint("Motivo:", resposta["motivo"], "| demora:", resposta["ms"], "ms")\nprint("O programa decidiu:", atender(resposta))\n',
            solution:
              'import json\n\nFALHA = "torto"\nQUANDO_NAO_LER = "uma pessoa lê"\n\n\ndef atender(resposta):\n    if resposta["motivo"] != "fim":\n        return "uma pessoa lê"\n    if resposta["ms"] > 10000:\n        return "tentar de novo"\n    try:\n        return "assunto: " + json.loads(resposta["texto"])["assunto"]\n    except ValueError:\n        return QUANDO_NAO_LER\n\n\nresposta = modelo_simulado("Meu pedido ainda não chegou", 1, FALHA)\nprint("O modelo devolveu:", resposta["texto"])\nprint("Motivo:", resposta["motivo"], "| demora:", resposta["ms"], "ms")\nprint("O programa decidiu:", atender(resposta))\n',
            tests: [
              {
                name: "`FALHA` guarda a que mostrou o buraco",
                hint: "Rode com cada uma das quatro e leia a última linha. Procure a que decide `None`.",
                expr: "FALHA",
                expect: "'torto'",
              },
              {
                name: "texto que não dá para ler agora tem destino",
                hint: "Use uma das duas frases que já existem em `atender`, igual, com aspas: `uma pessoa lê` ou `tentar de novo`.",
                expr: 'all(atender(modelo_simulado("Meu pedido ainda não chegou", s, "torto")) in ("uma pessoa lê", "tentar de novo") for s in range(12))',
                expect: "True",
              },
              {
                name: "as outras três defesas continuam funcionando",
                hint: "Mexa só nas duas linhas do começo. As decisões de corte, recusa e demora já estavam certas.",
                expr: '[atender(modelo_simulado("Meu pedido ainda não chegou", 1, f)) for f in ("corte", "recusa", "demora")]',
                expect: "['uma pessoa lê', 'uma pessoa lê', 'tentar de novo']",
              },
              {
                name: "num dia bom, o assunto sai",
                hint: "Sem falha nenhuma, a função precisa continuar devolvendo o assunto lido.",
                expr: 'atender(modelo_simulado("Meu pedido ainda não chegou", 1))',
                expect: "'assunto: entrega'",
              },
            ],
            hints: [
              'Comece por `FALHA = "corte"` e rode. O programa decide `uma pessoa lê`: essa defesa funciona. Siga para a próxima.',
              "O motivo dela é `fim` e a demora é normal, então as duas primeiras defesas não veem nada de errado.",
              'É a `"torto"`. E `QUANDO_NAO_LER = "uma pessoa lê"` tapa o buraco.',
            ],
            explain:
              "O texto torto chega com motivo `fim`, no prazo, e passa pelas duas primeiras defesas. Ter escrito `except` dava a impressão de que o caso estava resolvido, e ele devolvia nada, em silêncio. As duas decisões servem. Tentar de novo resolve muita coisa, desde que haja um limite de tentativas.",
          },
        },
      ],
    },
    {
      id: "teto-de-gasto",
      title: "Um teto antes da primeira chamada de verdade",
      covers: ["ae-oficina-com-modelo-simulado--teto-antes-da-chamada"],
      blocks: [
        {
          k: "texto",
          text: "Os primeiros atos inteiros funcionam com o simulado, e a chamada real é opcional. No dia em que você quiser fazer uma, ponha o limite antes. São três travas, e cada uma segura um tipo de acidente. O limite de gasto no painel do fornecedor segura o programa esquecido rodando no fim de semana. O teto de tokens por resposta segura a resposta sem fim. E um contador no seu código para o lote no meio, quando ele gasta mais do que você esperava.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O contador que pergunta antes de gastar",
          code: 'LIMITE = 20000\nPIOR_CASO = 370\ngasto = 0\n\nfor mensagem in range(1, 201):\n    if gasto + PIOR_CASO > LIMITE:\n        print("Parei antes da mensagem", mensagem)\n        break\n    gasto = gasto + 310\n\nprint("Gasto:", gasto, "de", LIMITE, "créditos")',
          notes: [
            {
              from: 6,
              to: 8,
              text: "A pergunta vem antes da chamada e usa o pior caso. `break` sai da repetição.",
            },
            {
              from: 9,
              to: 9,
              text: "Aqui entraria a chamada. Neste exemplo inventado, cada resposta gastou 310 créditos.",
            },
          ],
          output: "Parei antes da mensagem 65\nGasto: 19840 de 20000 créditos",
        },
        {
          k: "texto",
          text: "A ordem importa. Se o contador somasse primeiro e perguntasse depois, a chamada que estoura o limite já teria sido paga. Por isso ele reserva o pior caso, que você calculou na aula do modelo como dependência: a entrada mais a saída no teto, vezes o número de tentativas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-cabem",
            kind: "numero",
            level: "pratica",
            title: "Quantas cabem com certeza?",
            prompt:
              "O mesmo contador, num dia ruim: toda chamada gasta os 370 créditos do pior caso. O limite continua em 20.000 e o lote tem 200 mensagens. Quantas são atendidas antes de ele parar?",
            answer: 54,
            tolerance: 0,
            unit: "mensagens",
            hints: [
              "Quantas vezes 370 cabe em 20.000? A sobra não paga mais uma.",
              "54 × 370 = 19.980. Com mais uma, passaria.",
            ],
            explain:
              "São 54 no pior dia e 64 no dia do exemplo, e em nenhum dos dois o limite foi ultrapassado. As 146 que ficaram de fora precisam de destino: esperar amanhã, ir para uma pessoa, avisar alguém. Parar calado é outra forma de falhar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "monte-a-oficina",
    kind: "terminal",
    level: "desafio",
    title: "A oficina, do zero",
    prompt:
      "Monte a pasta `triagem` dentro da sua pasta pessoal, `/home/ana`. O Git e o `uv` não rodam neste terminal, então aqui você faz com as mãos o que eles vão usar.\n- As pastas `src`, `tests`, `dados` e `instrucoes`.\n- Um `README.md` com o comando único do projeto: `uv run triagem`.\n- Um `.gitignore` que exclui `.env` e `.venv`, um por linha.\n- Um `.env` com a linha `CHAVE_DO_MODELO=chave-falsa-123`, que só você lê e escreve.\n- A variável `CHAVE_DO_MODELO` exportada, para os programas deste terminal: `export NOME=valor`.\nA chave não pode aparecer em nenhum outro arquivo da pasta.",
    setup: {},
    goals: [
      {
        name: "as quatro pastas existem dentro de `triagem`",
        hint: "`mkdir triagem`, `cd triagem`, e um `mkdir` com os quatro nomes. Confira com `ls`.",
        check: `cd ${P} && [ -d src ] && [ -d tests ] && [ -d dados ] && [ -d instrucoes ]`,
      },
      {
        name: "o `README.md` diz como rodar",
        hint: "O arquivo precisa conter `uv run triagem`. Use `echo` com `>`.",
        check: `grep -qF 'uv run triagem' ${P}/README.md`,
      },
      {
        name: "o `.gitignore` exclui `.env` e `.venv`",
        hint: "São duas linhas, cada nome sozinho na sua. O segundo `echo` leva `>>`, ou apaga o primeiro.",
        check: `${EXCLUI_ENV} && grep -Eq '^(\\*\\*)?/?\\.venv(\\*|/|/\\*\\*?)?[[:space:]]*$' ${P}/.gitignore`,
      },
      {
        name: "o `.env` guarda a chave com o nome certo",
        hint: "Uma linha só: `CHAVE_DO_MODELO=chave-falsa-123`, sem espaço em volta do sinal de igual.",
        check: `[ "$(set +u; unset CHAVE_DO_MODELO; . ${P}/.env >/dev/null 2>&1; echo "$CHAVE_DO_MODELO")" = chave-falsa-123 ]`,
      },
      {
        name: "só você lê e escreve no `.env`",
        hint: "Rode `ls -l .env`. O comando que muda isso leva três números.",
        check: `[ "$(stat -c %a ${P}/.env)" = 600 ]`,
      },
      {
        name: "a variável está exportada neste terminal",
        hint: "Sem `export`, a variável fica só no terminal e os programas não a recebem. Confira com `printenv CHAVE_DO_MODELO`.",
        check: 'lab exported CHAVE_DO_MODELO && [ "$(lab var CHAVE_DO_MODELO)" = chave-falsa-123 ]',
      },
      {
        name: "a chave não está em nenhum outro arquivo da pasta",
        hint: "Procure com `grep -r chave-falsa-123 .` dentro de `triagem`. Só o `.env` pode aparecer.",
        check: `[ "$(grep -rlF chave-falsa-123 ${P})" = ${P}/.env ]`,
      },
    ],
    solution: [
      "mkdir triagem",
      "cd triagem",
      "mkdir src tests dados instrucoes",
      "echo 'Rode com: uv run triagem' > README.md",
      "echo '.env' > .gitignore",
      "echo '.venv' >> .gitignore",
      "echo 'CHAVE_DO_MODELO=chave-falsa-123' > .env",
      "chmod 600 .env",
      "export CHAVE_DO_MODELO=chave-falsa-123",
      "ls -la",
    ],
    hints: [
      "Faça na ordem da lista e use `ls -la` para ver os arquivos que começam com ponto. Os comandos são os dos quadros da aula.",
      "Depois de `cd triagem`, crie a regra no `.gitignore` antes do `.env`. Um arquivo novo nasce legível por outras contas, e o `chmod 600` conserta.",
      "Para a variável: `export CHAVE_DO_MODELO=chave-falsa-123`. Depois, `printenv CHAVE_DO_MODELO` mostra o que os programas recebem.",
    ],
    explain:
      "A variável exportada vale só neste terminal: feche, e ela some. No projeto de verdade você não a digita. `uv run --env-file .env triagem` lê o arquivo e entrega a chave ao programa, e ela não passa pelo histórico do terminal. Agora faça na sua máquina, com `uv init` e o primeiro `git commit`, e tire a prova com `git check-ignore -v .env`.",
  },
  recap: [
    "Um ambiente por projeto. O `pyproject.toml` diz o que você quer, o `uv.lock` diz o que foi instalado, e os dois vão para o Git.",
    "`git add` e `git commit` salvam um ponto. `git diff` mostra a mudança, e `git restore` joga fora sem volta.",
    "A chave mora no `.env`, com `chmod 600`, e a regra no `.gitignore` vem antes do arquivo. Vazou, troque primeiro.",
    "Semente igual, resposta igual: a falha de ontem volta hoje. O simulado testa o que fica em volta do modelo.",
    "Ensaie corte, recusa, demora e JSON torto, e desconfie da defesa que devolve nada em silêncio.",
    "O contador pergunta antes de chamar, com o pior caso. As outras travas são o painel e o teto por resposta.",
  ],
};
