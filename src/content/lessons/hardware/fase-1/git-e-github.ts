import type { Lesson } from "@/domain/lesson";

// Conferido em: git 2.56, com repositórios de exemplo criados e rodados para cada saída mostrada;
// Pro Git; Conventional Commits 1.0.0; Semantic Versioning 2.0.0; modelo KiCad.gitignore do GitHub;
// GitHub Docs (Actions, proteção de branch, remoção de dado sensível).
export const lesson: Lesson = {
  topicId: "git-e-github",
  opening:
    "Um aparelho volta da fazenda com defeito. Na pasta do projeto há `firmware_final.c`, `firmware_final2.c` e `USAR_ESTE.c`. Quem gravou aquela placa mudou de emprego. Qual dos três arquivos está rodando nela?",
  goal: "No fim você escreve um commit que se explica, escolhe o próximo número de versão, decide o que fica fora do Git, resolve um conflito sem perder nenhum dos lados, volta atrás de um engano e calcula quanto custa achar o commit que quebrou a leitura.",
  chapters: [
    {
      id: "a-foto-do-projeto",
      title: "A foto do projeto",
      covers: ["git-e-github--modelo-interno", "git-e-github--fluxo-diario"],
      blocks: [
        {
          k: "texto",
          text: "O Git guarda fotos da pasta inteira. Cada foto é um commit: o conteúdo de todos os arquivos, quem fez, quando, uma mensagem e o nome da foto anterior. O nome do commit é um resumo de tudo isso, o hash, como `1f749dc`. Mude uma letra e o nome muda. Por isso um hash aponta para um código só, no seu computador e no de qualquer pessoa.",
        },
        {
          k: "terminal",
          title: "Um branch é só um nome",
          lines: [
            { cmd: "cat .git/HEAD" },
            { out: "ref: refs/heads/main" },
            { cmd: "cat .git/refs/heads/main" },
            { out: "c7f7e8732d2c074f010bd2db4f1ac21da3e0a45a" },
          ],
        },
        {
          k: "texto",
          text: "Um branch é um arquivo com o nome de um commit dentro. A cada commit novo, ele anda. A tag também é um nome, mas não anda. E `HEAD` diz onde você está. Criar um branch, então, não copia nada, e apagar um não apaga commit nenhum na hora.",
        },
        {
          k: "diagrama",
          caption: "Um arquivo passa por três lugares",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "pasta", label: "Pasta", hint: "o que o editor mostra" },
              { id: "stage", label: "Staging", hint: "o que vai na próxima foto", accent: true },
              { id: "hist", label: "Histórico", hint: "as fotos já tiradas" },
            ],
            edges: [
              { from: "pasta", to: "stage", label: "git add" },
              { from: "stage", to: "hist", label: "git commit" },
            ],
          },
        },
        {
          k: "tabela",
          caption: "Os comandos de todo dia",
          head: ["Comando", "O que responde ou faz"],
          rows: [
            ["`git status`", "Que arquivos mudaram e onde cada um está"],
            ["`git diff`", "O que mudou na pasta e ainda não foi para o staging"],
            ["`git diff --staged`", "O que vai entrar no próximo commit"],
            ["`git log --oneline`", "Os commits, do mais novo ao mais antigo"],
            ["`git stash`", "Guarda as mudanças de lado; `git stash pop` traz de volta"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-mudanca-que-ficou-de-fora",
            title: "A mudança que ficou de fora",
            level: "aquecimento",
            prompt:
              "`git show HEAD:config.txt` escreve o arquivo como está no último commit. O que os dois últimos comandos escrevem? Uma linha para cada.",
            lang: "bash",
            code: `echo "periodo = 5" > config.txt
git add config.txt
echo "periodo = 1" > config.txt
git commit -q -m "feat: le o sensor de hora em hora"

git show HEAD:config.txt
cat config.txt`,
            accept: ["periodo = 5\nperiodo = 1"],
            hints: [
              "O `git add` copia o arquivo para o staging naquele instante.",
              "O `commit` olha o staging, e não a pasta.",
            ],
            explain:
              "O commit levou o 5. A mudança para 1 continua só na pasta, e o `git status` a mostra como modificada. É daqui que sai o clássico de gravar na placa uma coisa e guardar no Git outra.",
          },
        },
      ],
    },
    {
      id: "um-commit-um-motivo",
      title: "Um commit, um motivo",
      covers: ["git-e-github--commits-atomicos", "git-e-github--conventional-commits-e-semver"],
      blocks: [
        {
          k: "texto",
          text: "À tarde você corrigiu um tempo de espera, mudou o texto do display e arrumou um comentário. São três commits. Assim, se a correção der errado, dá para desfazer só ela. Quando as mudanças estão no mesmo arquivo, `git add -p` mostra um trecho por vez e pergunta se ele entra.",
        },
        {
          k: "texto",
          text: "A mensagem é para quem vai ler daqui a um ano. O que mudou o `diff` já mostra. O porquê só cabe ali. A convenção Conventional Commits dá uma forma à primeira linha: o tipo, dois-pontos e o que o commit faz, como uma ordem. `feat` é novidade, `fix` é conserto, `docs` é documentação. O lugar pode vir entre parênteses, como em `fix(serial):`. Um `!` antes dos dois-pontos, ou uma linha no fim começando por `BREAKING CHANGE:`, avisa que quem usa o programa vai ter de mudar alguma coisa.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "git diff",
          code: ` int le_sensor(void) {
     liga_sensor();
-    espera_ms(5);
+    espera_ms(20);
     return le_registrador(TEMP);
 }`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-mensagem-que-explica",
            title: "A mensagem que explica",
            level: "pratica",
            prompt:
              "Escreva a mensagem do commit para o `diff` acima. O que você descobriu na bancada: lido menos de 20 ms depois de ligado, o sensor devolve 0.\n- primeira linha: tipo `fix`, dois-pontos e um verbo no presente que diz o que o commit faz, com até 72 caracteres e sem ponto final;\n- uma linha em branco;\n- o motivo: quando o sensor erra e o que ele devolve.",
            starter: "ajustes no sensor.",
            rules: [
              {
                name: "Começa com `fix:` e um verbo no presente",
                must: ["(?<![\\s\\S])fix(\\([^)\\n]+\\))?: \\S"],
                mustNot: [
                  "(?<![\\s\\S])fix[^:\\n]*: *(\\w+(ei|ou|ado|ido)|corrigi|mexi|(?!quando)\\w+ndo|correção|ajustes|ajuste (de|do|da|no|na)|mudanças?|alteraç(ão|ões))(?![\\wà-ú])",
                ],
                fix: "A primeira linha começa com `fix: ` e diz o que o commit faz, como em `espera` ou `aumenta`.",
              },
              {
                name: "A primeira linha tem até 72 caracteres e não termina com ponto",
                must: ["(?<![\\s\\S])[^\\n]{7,71}[^\\s.][ \\t]*(\\n|(?![\\s\\S]))"],
                fix: "Deixe só o essencial na primeira linha, sem ponto final: ela funciona como um título.",
              },
              {
                name: "Há uma linha em branco antes do motivo",
                must: ["(?<![\\s\\S])[^\\n]+\\n[ \\t]*\\n\\s*\\S"],
                fix: "Pule uma linha depois do título. O Git separa título e corpo por ela.",
              },
              {
                name: "O corpo diz o que o sensor devolve",
                must: ["\\n[ \\t]*\\n[\\s\\S]*((?<![\\d,.])0(?![\\d,.]\\d|\\d)|zero|zerad)"],
                fix: "Conte o sintoma: que valor aparecia na leitura?",
              },
              {
                name: "O corpo diz quando isso acontece",
                must: [
                  "\\n[ \\t]*\\n[\\s\\S]*(antes|menos (de|que)|menor|abaixo|inferior|cedo|logo|assim que|rec[ée]m|primeir|inicia|durante|enquanto|rápido|só responde|precisa|leva |ainda não|sem esper|com (só |apenas )?\\d+ ?ms|< ?(20|vinte)|ao ligar|quando liga|até)",
                ],
                fix: "Conte a condição: em que momento a leitura sai errada?",
              },
            ],
            model:
              "fix: espera 20 ms antes da primeira leitura\n\nLido menos de 20 ms depois de ligado, o sensor devolve 0, e a primeira\nlinha de cada coleta saía zerada.",
            hints: [
              "Título: o que o commit faz com o programa. Tente completar `fix: espera …`.",
              "Corpo: sem este commit, o que acontecia, e em que situação?",
            ],
            explain:
              "Daqui a um ano alguém vai achar 20 ms demais e querer baixar para 5. Com `git blame` ele chega a esta mensagem, e o motivo está nela. Uma mensagem como `ajustes` teria deixado o erro voltar. Releia a sua com esse olhar: o 0 aparece antes dos 20 ms, e não depois.",
          },
        },
        {
          k: "texto",
          text: "A versão que você entrega ganha três números, o versionamento semântico: `MAJOR.MINOR.PATCH`. Conserto que não muda o uso sobe o último, e 1.4.2 vira 1.4.3. Novidade compatível sobe o do meio e zera o último: 1.5.0. Mudança que quebra quem usa sobe o primeiro e zera os outros: 2.0.0. Antes da 1.0.0, tudo pode mudar. Se os tipos dos commits forem honestos, um programa calcula o número.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-proximo-numero",
            title: "O próximo número",
            level: "desafio",
            prompt:
              "`proxima` recebe a versão atual, da 1.0.0 em diante, e a lista de mensagens dos commits novos. Ela já soma um conserto a cada entrega. Complete as regras:\n- se algum commit quebra a compatibilidade, sobe o primeiro número;\n- senão, se há algum `feat`, sobe o do meio;\n- senão, se há algum `fix`, sobe o último;\n- só com outros tipos, como `docs`, a versão fica igual.",
            starter: `def proxima(versao, commits):
    # "1.4.2" vira três inteiros
    a, b, c = [int(n) for n in versao.split(".")]

    quebra = False
    novidade = False
    conserto = False
    for mensagem in commits:
        # tudo antes dos primeiros dois-pontos: "fix", "feat(serial)", "feat!"
        tipo = mensagem.split(":")[0]
        if tipo.startswith("fix"):
            conserto = True

    return f"{a}.{b}.{c + 1}"
`,
            solution: `def proxima(versao, commits):
    # "1.4.2" vira três inteiros
    a, b, c = [int(n) for n in versao.split(".")]

    quebra = False
    novidade = False
    conserto = False
    for mensagem in commits:
        # tudo antes dos primeiros dois-pontos: "fix", "feat(serial)", "feat!"
        tipo = mensagem.split(":")[0]
        if tipo.endswith("!") or "BREAKING CHANGE:" in mensagem:
            quebra = True
        if tipo.startswith("feat"):
            novidade = True
        if tipo.startswith("fix"):
            conserto = True

    if quebra:
        return f"{a + 1}.0.0"
    if novidade:
        return f"{a}.{b + 1}.0"
    if conserto:
        return f"{a}.{b}.{c + 1}"
    return versao
`,
            tests: [
              {
                name: "um conserto: 1.4.2 vira 1.4.3",
                expr: 'proxima("1.4.2", ["fix: espera 20 ms antes da primeira leitura"])',
                expect: "'1.4.3'",
              },
              {
                name: "um conserto com o lugar entre parênteses também conta",
                hint: "O tipo pode ser `fix(serial)`. Ele começa com `fix`, e não é igual a `fix`.",
                expr: 'proxima("1.4.2", ["fix(serial): corrige o CRC"])',
                expect: "'1.4.3'",
              },
              {
                name: "uma novidade e um conserto: 1.5.0",
                hint: "A novidade manda, e o último número volta a zero.",
                expr: 'proxima("1.4.2", ["feat: mostra a umidade", "fix: corrige o CRC"])',
                expect: "'1.5.0'",
              },
              {
                name: "a ordem dos commits não importa",
                hint: "Olhe todos antes de decidir. Só depois do laço escolha a regra.",
                expr: 'proxima("2.9.9", ["fix: corrige o CRC", "docs: explica a ligação", "feat(serial): aceita 115200"])',
                expect: "'2.10.0'",
              },
              {
                name: "um `!` antes dos dois-pontos quebra: 2.0.0",
                expr: 'proxima("1.4.2", ["feat(serial)!: troca a ordem dos bytes", "fix: corrige o CRC"])',
                expect: "'2.0.0'",
              },
              {
                name: "`BREAKING CHANGE:` no corpo também quebra",
                hint: "Procure o aviso na mensagem inteira, com `in`.",
                expr: 'proxima("1.4.2", ["fix: corrige o quadro\\n\\nBREAKING CHANGE: o quadro agora tem 9 bytes", "feat: mostra a umidade"])',
                expect: "'2.0.0'",
              },
              {
                name: "qualquer tipo pode quebrar",
                expr: 'proxima("3.1.0", ["refactor!: tira a função le_tudo"])',
                expect: "'4.0.0'",
              },
              {
                name: "só documentação: nada muda",
                expr: 'proxima("1.4.2", ["docs: explica como usar feat e fix", "chore: atualiza o Makefile!"])',
                expect: "'1.4.2'",
              },
              {
                name: "sem commits, nada muda",
                expr: 'proxima("1.4.2", [])',
                expect: "'1.4.2'",
              },
            ],
            hints: [
              "O laço só anota o que viu. A decisão vem depois dele, do caso mais grave para o mais leve.",
              '`tipo.endswith("!")` diz se o tipo termina com exclamação, e `"BREAKING CHANGE:" in mensagem` procura no texto todo.',
              "No fim: `if quebra: return …`, depois `if novidade`, depois `if conserto`, e `return versao` para o resto.",
            ],
            explain:
              "Repare no 2.9.9, que vira 2.10.0: são três inteiros separados, e não um número com casas decimais. Ferramentas de publicação fazem exatamente esta conta, e só acertam se o `feat` for mesmo novidade.",
          },
        },
      ],
    },
    {
      id: "o-que-fica-de-fora",
      title: "O que fica de fora",
      covers: ["git-e-github--gitignore-por-tipo-de-projeto", "git-e-github--segredos-e-binarios"],
      blocks: [
        {
          k: "texto",
          text: "Entra no Git o que uma pessoa escreveu. O que a máquina gera de novo fica de fora, e a lista vai num arquivo `.gitignore`, um padrão por linha. `build/` é uma pasta, `*.o` é qualquer nome com esse fim. Arquivo que já foi commitado continua seguido mesmo com o padrão: tire-o com `git rm --cached arquivo`.",
        },
        {
          k: "tabela",
          caption: "Um começo de .gitignore por tipo de projeto",
          head: ["Projeto", "Fica de fora", "Entra"],
          rows: [
            ["C e C++", "`build/`, `*.o`, `*.elf`", "`.c`, `.h`, `Makefile`"],
            [
              "KiCad",
              "`*-backups/`, `*.kicad_prl`, `*.lck`",
              "`.kicad_pro`, `.kicad_sch`, `.kicad_pcb`",
            ],
            ["Python", "`.venv/`, `__pycache__/`", "`.py`, `requirements.txt`"],
            ["Todos", "`.env`", "`.env.example`, com os nomes e sem os valores"],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "A senha do Wi-Fi foi parar no GitHub",
          text: "Troque a senha primeiro, ou revogue a chave no serviço que a criou. Trate como roubada desde o primeiro minuto. Apagar o arquivo num commit novo não adianta: o valor continua no histórico, e pode já ter sido copiado. Limpar o histórico vem depois.",
        },
        {
          k: "texto",
          text: "Arquivo binário grande, como modelo 3D ou vídeo de teste, pesa para sempre no repositório, uma cópia por versão. O Git LFS guarda no histórico só um recado de poucas linhas e deixa o arquivo num depósito à parte.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-que-nao-deveria-entrar",
            title: "O que não deveria entrar",
            level: "pratica",
            prompt:
              "Você ia rodar `git add .`, mas olhou antes com `git status --short -uall`, que lista arquivo por arquivo, e não só a pasta. `M` é arquivo mudado e `??` é arquivo novo. Marque as cinco linhas que precisam de um padrão no `.gitignore`.",
            lang: "texto",
            code: ` M src/alarme.c
?? .env
?? build/alarme.o
?? docs/ligacao.md
?? placa/estufa-backups/estufa-2026-03-09.zip
?? placa/estufa.kicad_pcb
?? placa/estufa.kicad_prl
?? placa/estufa.kicad_sch
?? testes/__pycache__/teste_alarme.cpython-314.pyc
?? testes/requirements.txt`,
            lines: [2, 3, 5, 7, 9],
            hints: [
              "Para cada linha, pergunte: se eu apagar, um comando refaz?",
              "No KiCad, a placa e o esquema são o seu trabalho. O `.kicad_prl` guarda que janela estava aberta.",
            ],
            explain:
              "O `.env` é o mais urgente, porque costuma ter senha. Os outros quatro só incomodam: mudam a cada compilação e enchem o `diff` de quem vai revisar. A lista de pacotes do Python entra; o que o Python gera ao rodar, não. O `.venv` nem apareceu, porque desde o Python 3.13 ele nasce com um `.gitignore` próprio. Ponha o padrão mesmo assim, para o colega que usa um mais antigo.",
          },
        },
      ],
    },
    {
      id: "dois-caminhos-que-se-juntam",
      title: "Dois caminhos que se juntam",
      covers: ["git-e-github--branches-e-pull-requests"],
      blocks: [
        {
          k: "texto",
          text: "`git switch -c histerese` abre um caminho novo, e a `main` continua funcionando enquanto você experimenta. Quando fica bom, `git push` manda o branch ao GitHub e você abre um pull request: um pedido para juntar, onde outra pessoa lê o `diff` antes. Enquanto isso, a `main` do GitHub andou. O `git fetch` traz os commits dos outros sem tocar nos seus arquivos, e o `git pull` traz e já junta com o branch em que você está. Faça isso antes de abrir um branch novo: quanto mais velho o ponto de partida, maior o conflito. E mantenha o pedido pequeno. Cinquenta linhas alguém lê de verdade, mil recebem um `parece bom`.",
        },
        {
          k: "texto",
          text: "Se os dois lados mexeram nas mesmas linhas, o Git para e pergunta. Ele escreve as duas versões no arquivo, separadas por marcas, e espera você decidir. Decidir não é escolher um lado: é entender o que cada um queria. Se bater a dúvida, `git merge --abort` volta ao começo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "o-conflito-do-alarme",
            title: "O conflito do alarme",
            level: "pratica",
            prompt:
              "Este é o arquivo depois do `git merge`, com conflito. As temperaturas estão em décimos de grau, e `ligado` diz se o alarme já tocava.\n- Na `main`, o limite subiu de 30,0 para 32,0 graus.\n- No branch `histerese`, o alarme que já toca só para quando a temperatura fica mais de 1 grau abaixo do limite.\nEscreva a função com as duas intenções.",
            starter: `int alarme(int decimos, int ligado) {
<<<<<<< HEAD
    (void)ligado;
    return decimos > 320;
=======
    if (ligado) {
        return decimos >= 290;
    }
    return decimos > 300;
>>>>>>> histerese
}
`,
            solution: `int alarme(int decimos, int ligado) {
    if (ligado) {
        return decimos >= 310;
    }
    return decimos > 320;
}
`,
            tests: [
              { name: "desligado, 32,1 graus: liga", expr: "alarme(321, 0)", expect: "1" },
              { name: "desligado, 32,0 graus: não liga", expr: "alarme(320, 0)", expect: "0" },
              {
                name: "desligado, 31,5 graus: continua quieto",
                hint: "Este é o limite antigo ou o novo?",
                expr: "alarme(315, 0)",
                expect: "0",
              },
              {
                name: "ligado, 31,5 graus: continua tocando",
                hint: "É a novidade do branch `histerese`. Ela sumiu?",
                expr: "alarme(315, 1)",
                expect: "1",
              },
              { name: "ligado, 31,0 graus: ainda toca", expr: "alarme(310, 1)", expect: "1" },
              {
                name: "ligado, 30,9 graus: para",
                hint: "O 290 era 1 grau abaixo de 30,0. O limite mudou.",
                expr: "alarme(309, 1)",
                expect: "0",
              },
              { name: "ligado, 29,5 graus: para", expr: "alarme(295, 1)", expect: "0" },
            ],
            hints: [
              "Apague as três marcas. Elas não são C.",
              "A forma vem do branch, com o `if`. O número vem da `main`. Mas há um segundo número que dependia do primeiro.",
              "Um grau abaixo de 320 é 310.",
            ],
            explain:
              "Juntar os dois textos daria 320 em cima e 290 embaixo: compila, e o alarme demora 3 graus para calar. O Git avisa que as linhas bateram, mas não sabe o que elas querem dizer. Depois de resolver, `git add` no arquivo, `git commit`, e rode os testes.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "`git merge histerese`",
            verdict: "neutro",
            text: "Cria um commit com dois pais. O `fd8ec23` é o seu, e o `1f749dc`, o do colega.",
            code: {
              lang: "texto",
              code: `*   0e66316
|\\
| * fd8ec23
* | 1f749dc
|/
* 1c39143`,
            },
          },
          right: {
            title: "`git rebase main`",
            verdict: "neutro",
            text: "Refaz os seus commits em cima da `main`. A linha fica reta, e o de cima é o seu, refeito.",
            code: {
              lang: "texto",
              code: `* 0c87c44
* 1f749dc
* 1c39143`,
            },
          },
        },
        {
          k: "texto",
          text: "O merge conta a história como foi, com os dois caminhos. O rebase conta uma história mais fácil de ler: finge que você começou depois do conserto do colega. Repare no hash: `fd8ec23` virou `0c87c44`. É outro commit, com outro pai, e o antigo saiu do caminho. Num branch só seu, tudo bem. Num que os colegas já baixaram, eles ficam com commits que não existem mais. Rebase é para antes de mostrar.",
        },
      ],
    },
    {
      id: "voltar-atras",
      title: "Voltar atrás",
      covers: ["git-e-github--desfazer-com-seguranca"],
      blocks: [
        {
          k: "tabela",
          caption: "Qual desfazer usar",
          head: ["O que aconteceu", "Comando"],
          rows: [
            ["Mudei o arquivo e quero a versão do staging, ou do commit", "`git restore arquivo`"],
            ["Pus no staging sem querer", "`git restore --staged arquivo`"],
            ["Esqueci um detalhe no último commit, que ninguém viu", "`git commit --amend`"],
            ["O commit já está na `main` de todos", "`git revert hash`"],
            ["Quero largar commits que são só meus", "`git reset hash`"],
          ],
        },
        {
          k: "texto",
          text: "A linha que separa tudo é: alguém já baixou? O `revert` cria um commit novo que faz o contrário do antigo, e a história só cresce. O `reset` move o branch para trás. Sozinho, ele deixa os seus arquivos como estão. Com `--hard`, troca também os arquivos, e o que não estava em commit se perde de verdade.",
        },
        {
          k: "texto",
          text: "O que estava em commit quase nunca se perde. O `git reflog` é o diário de por onde o `HEAD` passou, e por algumas semanas ele lembra até de commits que nenhum branch alcança.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dois-commits-que-sumiram",
            title: "Dois commits que sumiram",
            level: "pratica",
            prompt:
              "Você rodou `git reset --hard HEAD~2` no repositório errado, e dois commits seus sumiram do `git log`. Leia o `git reflog`, do mais novo para o mais antigo, e crie o branch `resgate` com os dois de volta. Depois, em outro caso: o commit `1f749dc` já está na `main` de todo mundo e precisa ser desfeito. Complete.",
            lang: "bash",
            template: `$ git reflog
f699bc6 HEAD@{0}: reset: moving to HEAD~2
3bb997b HEAD@{1}: commit: fix: descarta a primeira leitura
5b9e83c HEAD@{2}: commit: feat: filtra a leitura com media de 5
f699bc6 HEAD@{3}: commit (initial): feat: le o sensor

$ git branch resgate {{1}}

# o outro caso, na main de todos
$ git {{2}} --no-edit 1f749dc`,
            blanks: [
              { accept: ["3bb997b", "HEAD@{1}", "@{1}", "main@{1}", "ORIG_HEAD"] },
              { accept: ["revert"] },
            ],
            hints: [
              "Cada commit aponta para o anterior. Se você der nome ao mais novo dos dois, o outro vem junto?",
              "No segundo caso, a história dos colegas não pode encolher.",
            ],
            explain:
              "Com `5b9e83c`, o último conserto ficaria para trás. `ORIG_HEAD` também serve: é onde o Git guarda o ponto de antes de um `reset`. No segundo caso, `reset` obrigaria a forçar o envio, e o trabalho de quem já baixou brigaria com o seu. Antes de um comando que assusta, deixe um nome: `git branch copia`. Custa nada, e a volta fica a um comando.",
          },
        },
      ],
    },
    {
      id: "o-robo-que-compila",
      title: "O robô que compila",
      covers: ["git-e-github--github-actions-ci", "git-e-github--issues-e-revisao"],
      blocks: [
        {
          k: "texto",
          text: "Na sua máquina compila. Na do colega falta um `.h` que você esqueceu de commitar. O GitHub Actions pega uma máquina limpa a cada envio, baixa o repositório e roda os comandos de um arquivo em `.github/workflows/`. É a integração contínua, a CI. Se um comando sai com código diferente de zero, o commit ganha um X vermelho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-maquina-limpa",
            title: "A máquina limpa",
            level: "pratica",
            prompt:
              "Complete o arquivo `.github/workflows/ci.yml`. Ele roda em todo envio e em todo pull request, baixa o código, compila os testes no executável `testa` e os executa. `permissions` deixa o robô só ler o repositório.",
            lang: "yaml",
            template: `name: CI
on: [push, {{1}}]

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/{{2}}@v7
      - run: gcc -std=c17 -Wall -Wextra -Werror -o testa testes.c alarme.c
      - run: {{3}}`,
            blanks: [
              { accept: ["pull_request"] },
              { accept: ["checkout"] },
              { accept: ["./testa"] },
            ],
            hints: [
              "O evento tem o nome do que você abre no GitHub, em inglês e com `_` no lugar do espaço.",
              "A ação que baixa o código tem o nome de um comando antigo do Git: `checkout`.",
              "Compilar não é testar. Para rodar um programa da pasta atual, o caminho começa com `./`.",
            ],
            explain:
              'O último passo é o que mais se esquece: sem ele, o verde só diz que compila. E o programa de testes precisa sair com código diferente de zero quando algo falha. Um `printf("erro")` seguido de `return 0` deixa tudo verde. Faça um teste falhar de propósito uma vez, e veja o vermelho.',
          },
        },
        {
          k: "texto",
          text: 'Nas configurações do repositório, a proteção de branch faz valer: ninguém junta na `main` com X vermelho, nem sem a leitura de outra pessoa. Quem revisa comenta o código, e não quem o escreveu. Diga o que acontece e quando: "com `ligado` em 1 e 29,5 graus, isto ainda toca" ajuda mais que "está errado".',
        },
        {
          k: "texto",
          text: "Defeito e pedido viram issue, uma ficha com número. Um modelo, em `.github/ISSUE_TEMPLATE/`, já traz as perguntas: que versão, que placa, como repetir, o que era esperado. Escreva `Fixes #12` na descrição do pull request, e a issue 12 fecha quando ele entrar na branch padrão, em geral a `main`. Num pedido para outra branch, a frase é ignorada.",
        },
      ],
    },
    {
      id: "que-codigo-esta-na-placa",
      title: "Que código está na placa?",
      covers: ["git-e-github--tags-bisect-e-blame"],
      blocks: [
        {
          k: "texto",
          text: 'De volta ao aparelho da fazenda. Marque cada entrega com uma tag anotada, que guarda data e autor: `git tag -a v1.2.0 -m "Versao 1.2.0"`. Ela não vai no `push` comum: envie com `git push origin v1.2.0`. E faça a compilação perguntar ao Git o próprio nome.',
        },
        {
          k: "terminal",
          title: "O firmware que diz quem é",
          lines: [
            { cmd: "git describe --always --dirty" },
            { out: "v1.2.0-3-g0e66316" },
            {
              cmd: 'gcc -DVERSAO="\\"$(git describe --always --dirty)\\"" main.c -o estufa && ./estufa',
            },
            { out: "estufa v1.2.0-3-g0e66316" },
          ],
        },
        {
          k: "texto",
          text: "Lê-se: três commits depois da `v1.2.0`, no commit `0e66316`. O `g` só avisa que é Git. Se houver mudança fora de commit, o fim vira `-dirty`, e essa placa não deveria sair da bancada. O programa escreve essa linha na serial ao ligar, e a pergunta da abertura se responde com um cabo.",
        },
        {
          k: "texto",
          text: "Falta achar o defeito. Se você já desconfia de uma linha, o `git blame alarme.c` mostra, ao lado de cada uma, o commit que a escreveu, quem e quando. Não é para achar culpado: é para chegar à mensagem que explica o motivo. Sem suspeita nenhuma, procure pelo comportamento. Na v1.2.0 a leitura era boa, hoje não é. `git bisect start`, `git bisect bad` e `git bisect good v1.2.0`: o Git põe na pasta um commit do meio, você testa e responde `good` ou `bad`, e metade dos suspeitos sai. Com um script, `git bisect run ./confere.sh` responde por você, pelo código de saída. No fim, `git bisect reset` volta ao lugar.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O teste que nunca falha",
          text: "Se o script sai sempre com 0, o `bisect` termina tranquilo e culpa o último commit. Antes de soltar, rode o script num commit bom e num ruim que você conhece.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-tempo-ate-o-culpado",
            title: "Quanto tempo até o culpado?",
            level: "pratica",
            prompt:
              "Há 120 commits depois da `v1.2.0`, e o último deles lê errado. Gravar a placa e medir leva 4 minutos por commit. Com `git bisect`, quantos minutos leva, no pior caso, até sobrar um culpado só?",
            answer: 28,
            tolerance: 0,
            unit: "minutos",
            hints: [
              "Cada teste corta os suspeitos pela metade: 120, 60, 30…",
              "Quantos cortes até sobrar 1? No pior caso, arredonde a metade para cima.",
            ],
            explain:
              "São 7 testes, 28 minutos. Um por um, seriam quase 8 horas. E a busca só funciona se cada commit compila sozinho: mais um motivo para commits pequenos e inteiros. Achado o commit, a mensagem dele conta o porquê, e o `git blame arquivo` faz o caminho inverso, da linha para o commit.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "prever",
    id: "a-tarde-de-experimentos",
    title: "A tarde de experimentos",
    level: "desafio",
    prompt:
      "O repositório começa com um commit só, em que `periodo.txt` vale 5. Siga a sessão até o fim e escreva o que os quatro últimos comandos mostram, uma linha para cada. `git commit -am` leva junto os arquivos seguidos que mudaram, e `wc -l` conta linhas.",
    lang: "bash",
    code: `echo 1 > periodo.txt
git add periodo.txt
echo 2 > periodo.txt
git commit -q -m "fix: acerta o periodo"
git restore periodo.txt

git switch -q -c teste
echo 9 > periodo.txt
git commit -q -am "feat: testa periodo de 9 s"
git switch -q main

cat periodo.txt
git revert --no-edit HEAD > /dev/null; cat periodo.txt
git log --oneline | wc -l
git show teste:periodo.txt`,
    accept: ["1\n5\n3\n9"],
    hints: [
      "Anote, a cada comando, três valores: o da pasta, o do staging e o do último commit do branch atual.",
      "O 2 nunca entrou em commit nenhum. De onde o `git restore` traz o arquivo?",
      "O `revert` desfaz o último commit da `main` criando outro. Conte os commits da `main`, sem o do branch `teste`.",
    ],
    explain:
      "O 2 ficou só na pasta, e o `restore` o apagou: foi a única coisa perdida na tarde. O `revert` voltou ao 5 somando um terceiro commit, sem apagar o conserto. E o 9 continua guardado em `teste`, intocado. Repita num repositório de brinquedo, com `git log --oneline --graph --all` depois de cada passo.",
  },
  recap: [
    "Commit é uma foto com nome próprio. Branch e tag são nomes que apontam para ela, e só o branch anda.",
    "O `commit` leva o que está no staging. Olhe `git diff --staged` antes.",
    "Um motivo por commit, e o porquê na mensagem. O tipo do commit decide o próximo número de versão.",
    "Senha que vazou se troca primeiro. Limpar o histórico vem depois.",
    "O que os outros já baixaram se desfaz com `revert`. O que é só seu aceita `reset` e `rebase`, e o `reflog` salva.",
    "`git describe` dentro do firmware diz que código está na placa, e `git bisect` acha o commit que quebrou.",
  ],
};
