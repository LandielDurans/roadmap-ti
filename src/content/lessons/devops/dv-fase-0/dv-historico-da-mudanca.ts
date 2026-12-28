import type { Lesson, ShellSetup } from "@/domain/lesson";

const ANTES = "adulto=12\nmeia=6\nbicicleta=4\nmoto=15\n";

/** O reajuste e o engano da bicicleta entraram juntos, sem Git. */
const JUNTAS: ShellSetup = {
  cwd: "/home/ana/tarifas",
  files: {
    "/home/ana/tarifas/antes.conf": ANTES,
    "/home/ana/tarifas/tarifas.conf": "adulto=14\nmeia=6\nbicicleta=0\nmoto=15\n",
  },
};
const CERTA = "'adulto=14\\nmeia=6\\nbicicleta=4\\nmoto=15\\n'";

const tabela = (o: { adulto: number; meia: number; moto: number; bicicleta: number }) =>
  `# pessoas
adulto=${o.adulto}
meia=${o.meia}
idoso=0
# com motor
moto=${o.moto}
carro=40
caminhao=90
# sem motor
bicicleta=${o.bicicleta}
patinete=4
# animais
cavalo=20
`;
/** A diferença da bicicleta está guardada; depois dela vieram duas mudanças boas. */
const TABELA: ShellSetup = {
  cwd: "/home/ana/tarifas",
  files: {
    "/home/ana/tarifas/bicicleta.diff": `--- antes.conf
+++ depois.conf
@@ -7,7 +7,7 @@
 carro=40
 caminhao=90
 # sem motor
-bicicleta=4
+bicicleta=0
 patinete=4
 # animais
 cavalo=20
`,
    "/home/ana/tarifas/tarifas-de-ontem.conf": tabela({
      adulto: 14,
      meia: 6,
      moto: 15,
      bicicleta: 4,
    }),
    "/home/ana/tarifas/tarifas.conf": tabela({ adulto: 14, meia: 7, moto: 16, bicicleta: 0 }),
  },
};

export const lesson: Lesson = {
  topicId: "dv-historico-da-mudanca",
  opening:
    "Na pasta das tarifas há quatro arquivos: `tarifas.conf`, `tarifas-velho.conf`, `tarifas-final.conf` e `tarifas-final-2.conf`. Na sexta, bicicleta passou a viajar de graça por engano. Alguém copiou `tarifas-velho.conf` por cima para consertar, e na segunda o caixa não fechou: o reajuste do adulto, que estava certo, tinha ido embora junto. Como desfazer uma coisa sem desfazer a outra?",
  goal: "No fim você lê uma diferença entre dois arquivos, separa duas mudanças que entraram juntas, desfaz só a errada e escreve a mensagem que explica o motivo a quem chegar depois.",
  chapters: [
    {
      id: "ler-uma-diferenca",
      title: "Menos saiu, mais entrou",
      covers: ["dv-historico-da-mudanca--diferenca"],
      blocks: [
        {
          k: "texto",
          text: "Diferença é o que separa dois estados de um arquivo. O comando `diff -u` recebe o antes e o depois, nesta ordem, e mostra só o que mudou, com um pouco do que há em volta.",
        },
        {
          k: "terminal",
          title: "O que mudou nas tarifas",
          lines: [
            { cmd: "diff -u antes.conf tarifas.conf" },
            {
              out: "--- antes.conf\t2026-03-09 18:32:05.000000000 +0000\n+++ tarifas.conf\t2026-03-09 18:32:05.000000000 +0000\n@@ -1,4 +1,4 @@\n-adulto=12\n+adulto=14\n meia=6\n-bicicleta=4\n+bicicleta=0\n moto=15",
            },
          ],
        },
        {
          k: "lista",
          items: [
            "As duas primeiras linhas dizem quem é o antes (`---`) e quem é o depois (`+++`).",
            "`@@ -1,4 +1,4 @@` localiza o trecho: começa na linha 1 e tem 4 linhas, dos dois lados.",
            "Linha com `-` saiu. Linha com `+` entrou. Uma troca aparece como as duas coisas.",
            "Linha com espaço na frente não mudou. É vizinhança, para você achar o lugar.",
          ],
        },
        {
          k: "texto",
          text: "O código de saída também fala: 0 quando os arquivos são iguais, 1 quando são diferentes. E repare no que a diferença não conta. Ela mostra que a bicicleta foi a zero, e não diz quem pediu nem se era para ser assim. Guarde essa falta: ela volta no terceiro capítulo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-ninguem-pediu",
            kind: "achar-linha",
            lang: "texto",
            level: "aquecimento",
            title: "A linha que ninguém pediu",
            prompt:
              "O pedido dizia: “a primeira balsa do cais norte passa das 5h para as 5h30, e o cais da ilha abre às 7h”. A pessoa mandou esta diferença para você conferir. Marque a linha que entrou sem ninguém ter pedido.",
            code: "--- horarios.conf\n+++ horarios-novo.conf\n@@ -1,5 +1,6 @@\n-norte=5h\n+norte=5h30\n sul=5h30\n ponte=6h\n-ultima=23h\n+ultima=22h\n+ilha=7h\n # horas em ponto ou meia hora",
            lines: [9],
            hints: [
              "Só linhas com `+` entraram. São três. Risque as que o pedido explica.",
              "Uma linha com `-` seguida de outra com `+` é uma troca. O pedido fala de duas coisas: quais?",
            ],
            explain:
              "A última balsa foi adiantada em uma hora, no meio de duas mudanças certas. Ler o arquivo novo inteiro não denunciaria nada, porque 22h é um horário plausível. A diferença põe o 23h ao lado, e aí a pergunta aparece sozinha.",
          },
        },
      ],
    },
    {
      id: "uma-pasta-com-historico",
      title: "Uma pasta com histórico",
      covers: [
        "dv-historico-da-mudanca--comecar-o-repositorio",
        "dv-historico-da-mudanca--escolher-e-guardar",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Git guarda uma sequência de estados da mesma pasta, com autor, data e motivo, e mostra a diferença entre dois quaisquer. Pasta com esse histórico se chama repositório. O Git não roda no terminal simulado do site: aqui você lê o que ele respondeu numa máquina de verdade, pratica a ideia com `diff` e `patch`, e repete com o Git no desafio do tópico. Se faltar no seu Ubuntu, `sudo apt install git`.",
        },
        {
          k: "terminal",
          title: "Do zero ao primeiro registro, no Git",
          lines: [
            { cmd: "git config --global user.name 'Ana'" },
            { cmd: "git config --global user.email ana@example.com" },
            { cmd: "mkdir ~/balsa && cd ~/balsa" },
            { cmd: "git init -b main" },
            { out: "Initialized empty Git repository in /home/ana/balsa/.git/" },
            { cmd: "nano tarifas.conf" },
            { cmd: "git add tarifas.conf" },
            { cmd: "git status --short" },
            { out: "A  tarifas.conf" },
            { cmd: "git commit -m 'Registra as tarifas em vigor'" },
            {
              out: "[main (root-commit) 8a5f10d] Registra as tarifas em vigor\n 1 file changed, 4 insertions(+)\n create mode 100644 tarifas.conf",
            },
          ],
        },
        {
          k: "texto",
          text: "As duas primeiras ordens dizem quem você é, uma vez por máquina. Use os seus dados, e lembre que o e-mail fica gravado em cada mudança e aparece se o repositório for público. `git init` cria a pasta escondida `.git`, onde mora o histórico inteiro. Apagá-la é apagar o passado.",
        },
        {
          k: "texto",
          text: "Guardar tem dois tempos. `git add` escolhe o que entra na próxima foto, e `git commit` tira a foto, chamada commit. `8a5f10d` é o apelido dela; o seu será outro. A escolha separada existe para você mexer em cinco arquivos e guardar só os dois que contam a mesma história. Entre um tempo e outro, leia `git diff --staged`: é a última chance de ver uma linha que não era para ir.",
        },
        {
          k: "diagrama",
          caption: "Os três lugares por onde passa uma edição",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "pasta", label: "Pasta", hint: "você edita" },
              { id: "escolhido", label: "Escolhido", hint: "vai na próxima foto" },
              { id: "historico", label: "Histórico", hint: "commits", accent: true },
            ],
            edges: [
              { from: "pasta", to: "escolhido", label: "git add" },
              { from: "escolhido", to: "historico", label: "git commit" },
            ],
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Editei de novo depois do `git add`",
          text: "A escolha guarda o conteúdo daquele instante. Se você edita o arquivo outra vez e faz o commit, a foto sai com a versão de antes, e a edição nova fica de fora sem nenhum erro. `git status` entrega o caso: o mesmo arquivo aparece duas vezes, escolhido e modificado. Repita o `git add` e confira com `git diff --staged`.",
        },
      ],
    },
    {
      id: "o-motivo",
      title: "O que a diferença não conta",
      covers: ["dv-historico-da-mudanca--mensagem-com-motivo"],
      blocks: [
        {
          k: "texto",
          text: "A diferença já mostra o que mudou. A mensagem existe para dizer por quê. Imagine alguém daqui a seis meses, com uma reclamação na mão, decidindo se pode voltar a tarifa. O que essa pessoa precisa ler?",
        },
        {
          k: "comparacao",
          left: {
            title: "Repete a diferença",
            verdict: "evite",
            text: "Quem lê continua sem saber se dá para desfazer.",
            code: { lang: "texto", code: "Atualiza tarifas" },
          },
          right: {
            title: "Conta o motivo",
            verdict: "prefira",
            text: "Uma linha curta com o que mudou, uma em branco e a razão.",
            code: {
              lang: "texto",
              code: "Reajusta a passagem de adulto para 14\n\nA tarifa antiga vencia no dia 1. Pedido 412.",
            },
          },
        },
        {
          k: "texto",
          text: "A primeira linha aparece sozinha nas listas, então precisa caber nelas: até uns 60 caracteres. No comando, cada `-m` vira um parágrafo: `git commit -m 'Reajusta…' -m 'A tarifa antiga…'`. Um commit por motivo. Se a primeira linha precisa de um “e”, talvez sejam dois.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "diga-o-porque",
            kind: "texto",
            level: "pratica",
            title: "Diga o porquê",
            prompt:
              "Você mudou `sul=22h30` para `sul=23h` em `ultimas.conf`: a última balsa do cais sul sai mais tarde. O pedido 431 explica: o turno da tarde do hospital termina às 22h40, e a equipe perdia a balsa. Escreva a mensagem do commit:\n- na primeira linha, o que mudou, entre 10 e 60 caracteres;\n- uma linha em branco;\n- depois, o motivo e o número do pedido.",
            starter: "Atualiza horários",
            rules: [
              {
                name: "A primeira linha tem de 10 a 60 caracteres",
                must: ["(?<![\\s\\S])\\s*\\S[^\\n]{8,58}\\S[ \\t]*(?=\\n)"],
                fix: "Ela aparece sozinha nas listas do histórico. Corte até caber em 60 caracteres e deixe o motivo para baixo.",
              },
              {
                name: "A primeira linha diz o que mudou, e onde",
                must: ["(?<![\\s\\S])\\s*[^\\n]*(\\bsul\\b|\\b23 ?h)"],
                fix: "“Atualiza horários” serve para qualquer dia. Que cais mudou, e para que hora?",
              },
              {
                name: "Há uma linha em branco antes da explicação",
                must: ["(?<![\\s\\S])\\s*\\S[^\\n]*\\n[ \\t]*\\n+[ \\t]*\\S"],
                fix: "O Git separa o título do resto pela linha em branco.",
              },
              {
                name: "O motivo está escrito",
                must: ["\\n[\\s\\S]*(hospital|turno|plant[ãa]o|enfermeir|22h40|22:40)"],
                fix: "Quem perdia a balsa, e por quê? É isso que a diferença não mostra.",
              },
              {
                name: "O número do pedido está escrito",
                must: ["\\b431\\b"],
                fix: "Com o número, quem ler acha a conversa inteira.",
              },
            ],
            model:
              "Passa a última balsa do cais sul para 23h\n\nO turno da tarde do hospital termina às 22h40, e a equipe\nperdia a balsa das 22h30. Pedido 431.",
            hints: [
              "Título: a ação e o lugar. “Passa a última balsa do sul para 23h” tem o tamanho certo.",
              "Depois da linha em branco, conte quem perdia a balsa e cite o pedido.",
            ],
            explain:
              "Com essa mensagem, quem quiser voltar às 22h30 por economia sabe que deixará gente do hospital no cais, e sabe onde conversar. A plataforma só confere se as partes estão lá. O teste de verdade é mostrar a mensagem a quem não participou e perguntar se dá para decidir com ela.",
          },
        },
      ],
    },
    {
      id: "separar-o-que-entrou-junto",
      title: "Separar o que entrou junto",
      covers: ["dv-historico-da-mudanca--separar-misturadas"],
      blocks: [
        {
          k: "texto",
          text: "O arquivo tem duas mudanças, e só uma está pronta. `git add -p tarifas.conf` mostra um trecho por vez e pergunta o que fazer. `y` escolhe, `n` deixa de fora, e `s` divide o trecho em pedaços menores, desde que haja pelo menos uma linha igual entre as mudanças.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "git add -p, com respostas s, y e n",
          code: "@@ -1,4 +1,4 @@\n-adulto=12\n+adulto=14\n meia=6\n-bicicleta=4\n+bicicleta=0\n moto=15\n(1/1) Stage this hunk [y,n,q,a,d,s,e,p,P,?]? s\nSplit into 2 hunks.\n@@ -1,2 +1,2 @@\n-adulto=12\n+adulto=14\n meia=6\n(1/2) Stage this hunk [y,n,q,a,d,k,K,j,J,g,/,e,p,P,?]? y\n@@ -2,3 +2,3 @@\n meia=6\n-bicicleta=4\n+bicicleta=0\n moto=15\n(2/2) Stage this hunk [y,n,q,a,d,K,J,g,/,e,p,P,?]? n",
          notes: [
            {
              from: 8,
              text: "`Stage this hunk` pergunta se este trecho entra na próxima foto. A lista de letras muda conforme a versão do Git; `?` explica cada uma.",
            },
            {
              from: 9,
              text: "A linha `meia=6`, igual nos dois lados, permitiu dividir.",
            },
          ],
        },
        {
          k: "texto",
          text: "Agora só o reajuste está escolhido. Confirme com `git diff --staged`, guarde com o motivo dele e repita para a bicicleta, com outro motivo. Parece capricho até o dia de desfazer: o Git desfaz commits inteiros, e uma mudança só sai sozinha se entrou sozinha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sim-nao-sim",
            kind: "prever",
            lang: "texto",
            level: "pratica",
            title: "Sim, não, sim",
            prompt:
              "Em `git add -p tarifas.conf` você respondeu `s`, e o Git dividiu este trecho em três. Às três perguntas seguintes, na ordem do arquivo, respondeu `y`, `n` e `y`. Escreva as linhas que começam com `+` e um nome de tarifa em `git diff --staged`, uma por linha, com o sinal.",
            code: "-adulto=12\n+adulto=14\n meia=6\n-bicicleta=4\n+bicicleta=0\n moto=15\n-carro=40\n+carro=45\n caminhao=90",
            accept: ["+adulto=14\n+carro=45"],
            hints: [
              "Cada pedaço tem uma troca. As linhas iguais, `meia` e `moto`, são as divisas.",
              "O que recebeu `n` continua na pasta, e fica fora da foto.",
            ],
            explain:
              "A bicicleta não foi perdida nem desfeita: ela segue na pasta, esperando a própria foto. `git diff`, sem `--staged`, mostraria justamente o que ficou de fora.",
          },
        },
        {
          k: "texto",
          text: "A mesma separação existe sem Git, e é por ela que você vai praticar. O sinal `>` guarda uma diferença num arquivo: `diff -u antes.conf tarifas.conf > mudanca.diff`. Quem recebe esse arquivo aplica a mudança com `patch copia.conf < mudanca.diff`. O sinal `<` é o contrário do `>`: entrega o conteúdo de um arquivo ao comando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "diferenca-que-volta",
            kind: "terminal",
            level: "pratica",
            title: "Só o reajuste",
            prompt:
              "Você está em `~/tarifas`. `antes.conf` é o que valia ontem. Em `tarifas.conf` entraram duas mudanças no mesmo salvamento: o reajuste do adulto para 14, que está certo, e a bicicleta de graça, que foi engano.\n- Deixe `tarifas.conf` com o reajuste e com a bicicleta de volta a 4.\n- Guarde em `reajuste.diff` a diferença só do reajuste, com `diff -u`, de `antes.conf` para `tarifas.conf`.\n- Não altere `antes.conf`.",
            setup: JUNTAS,
            goals: [
              {
                name: "`tarifas.conf` tem o reajuste, e a bicicleta voltou a 4",
                hint: "São quatro linhas: 14, 6, 4 e 15. Copiar `antes.conf` por cima leva o reajuste embora.",
                check: `[ "$(cat /home/ana/tarifas/tarifas.conf)" = "$(printf ${CERTA})" ]`,
              },
              {
                name: "`reajuste.diff`, aplicado ao que valia ontem, muda só o adulto",
                hint: "Leia com `cat reajuste.diff`. Se aparece a bicicleta, a diferença foi guardada antes do conserto; se as linhas `-` e `+` do adulto estão trocadas, inverta a ordem dos arquivos.",
                check: `cd /tmp && printf '${ANTES.replaceAll("\n", "\\n")}' > t && patch -s t < /home/ana/tarifas/reajuste.diff && [ "$(cat t)" = "$(printf ${CERTA})" ]`,
              },
              {
                name: "`antes.conf` continua como estava",
                hint: "Ele é a referência da comparação. Recomece o exercício se o alterou.",
                check: `[ "$(cat /home/ana/tarifas/antes.conf)" = "$(printf '${ANTES.replaceAll("\n", "\\n")}')" ]`,
              },
            ],
            solution: [
              "diff -u antes.conf tarifas.conf",
              "sed -i 's/bicicleta=0/bicicleta=4/' tarifas.conf",
              "diff -u antes.conf tarifas.conf > reajuste.diff",
              "cat reajuste.diff",
            ],
            hints: [
              "Comece lendo: `diff -u antes.conf tarifas.conf` mostra as duas mudanças.",
              "Conserte a bicicleta com `nano tarifas.conf`, mudando só aquela linha.",
              "Só depois do conserto, `diff -u antes.conf tarifas.conf > reajuste.diff`.",
            ],
            explain:
              "O arquivo `reajuste.diff` é, na prática, um commit sem o Git: a mudança sozinha, pronta para ser aplicada, lida ou desfeita. A ordem importou. Quem guardou a diferença antes de consertar carregou o engano junto.",
          },
        },
      ],
    },
    {
      id: "desfazer-uma-so",
      title: "Desfazer uma só",
      covers: [
        "dv-historico-da-mudanca--reverter-publicado",
        "dv-historico-da-mudanca--desfazer-so-aqui",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma diferença também se aplica ao contrário: o que entrou sai, o que saiu volta. No `patch` é a opção `-R`. No Git é `git revert` com o apelido da mudança, que cria uma mudança nova, o oposto daquela. As boas que vieram depois ficam, e o histórico conta que houve erro e conserto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-contrario-de-uma",
            kind: "terminal",
            level: "pratica",
            title: "O contrário de uma mudança",
            prompt:
              "Você está em `~/tarifas`. A mudança que deixou a bicicleta de graça foi guardada em `bicicleta.diff`. Depois dela, a meia subiu para 7 e a moto para 16, e as duas estão certas. Há também uma cópia, `tarifas-de-ontem.conf`, feita antes de tudo isso.\n- Desfaça em `tarifas.conf` só a mudança da bicicleta.\n- As outras linhas ficam exatamente como estão.",
            setup: TABELA,
            goals: [
              {
                name: "a bicicleta voltou a pagar 4",
                hint: "`cat bicicleta.diff` mostra o que saiu e o que entrou. A opção `-R` do `patch` aplica ao contrário.",
                check: "grep -qx 'bicicleta=4' /home/ana/tarifas/tarifas.conf",
              },
              {
                name: "a meia em 7, a moto em 16 e o resto do arquivo não mudaram",
                hint: "Se a meia voltou a 6, foi a cópia de ontem que entrou por cima. Recomece e desfaça só a mudança da bicicleta.",
                check:
                  'f=/home/ana/tarifas/tarifas.conf; [ "$(grep -v \'^bicicleta=\' $f | sha256sum)" = "$(printf \'# pessoas\\nadulto=14\\nmeia=7\\nidoso=0\\n# com motor\\nmoto=16\\ncarro=40\\ncaminhao=90\\n# sem motor\\npatinete=4\\n# animais\\ncavalo=20\\n\' | sha256sum)" ] && [ "$(sed -n 10p $f | cut -d= -f1)" = bicicleta ] && [ "$(grep -c \'^bicicleta=\' $f)" = 1 ]',
              },
            ],
            solution: [
              "cat bicicleta.diff",
              "patch -R tarifas.conf < bicicleta.diff",
              "cat tarifas.conf",
            ],
            hints: [
              "Compare `tarifas-de-ontem.conf` com o arquivo atual usando `diff -u`. Quantas mudanças a cópia desfaria?",
              "`patch -R tarifas.conf < bicicleta.diff`",
            ],
            explain:
              "O `patch` achou o lugar pela vizinhança, embora o arquivo já fosse outro. É o que o `git revert` faz por você, com um registro a mais: quem ler o histórico vê a mudança, o engano e a volta. Copiar o arquivo de ontem teria desfeito três coisas para consertar uma.",
          },
        },
        {
          k: "texto",
          text: "Às vezes o Git não consegue sozinho. Se uma mudança posterior mexeu na mesma linha ou na vizinha, ele para com um conflito e escreve os dois lados dentro do arquivo. Foi o que aconteceu aqui, ao reverter a bicicleta depois de a moto ter subido para 16:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "tarifas.conf, no meio de um git revert",
          code: "adulto=14\nmeia=6\n<<<<<<< HEAD\nbicicleta=0\nmoto=16\n=======\nbicicleta=4\nmoto=15\n>>>>>>> parent of 5d9f001 (Libera a bicicleta de tarifa)",
          notes: [
            {
              from: 4,
              to: 5,
              text: "Como está agora. `HEAD` é o nome que o Git dá ao commit mais recente.",
            },
            {
              from: 7,
              to: 8,
              text: "Como era antes da mudança que você quer desfazer.",
            },
          ],
        },
        {
          k: "texto",
          text: "Nenhum dos lados inteiro está certo. A bicicleta deve voltar a 4, que está embaixo, e a moto deve ficar em 16, que está em cima. Edite até sobrar o conteúdo que deve valer, apague as três linhas de marca e rode `git add tarifas.conf` e `git revert --continue`. O Git abre o `nano` com a mensagem pronta, e Ctrl+X aceita. Se se perder, `git revert --abort` volta ao começo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-pouco-de-cada-lado",
            kind: "prever",
            lang: "texto",
            level: "pratica",
            title: "Um pouco de cada lado",
            prompt:
              "A primeira balsa do sul foi adiantada de 5h30 para 5h, por engano. Depois, a da ponte passou de 6h para 6h15, e isso está certo. Ao reverter só a do sul, o Git parou com este conflito. Escreva o arquivo inteiro como deve ficar, com quatro linhas.",
            code: "norte=5h\n<<<<<<< HEAD\nsul=5h\nponte=6h15\n=======\nsul=5h30\nponte=6h\n>>>>>>> parent of b8b4819 (Adianta a primeira balsa do sul)\nilha=7h",
            accept: ["norte=5h\nsul=5h30\nponte=6h15\nilha=7h"],
            hints: [
              "O que está fora das marcas não tem dúvida: `norte` e `ilha` ficam.",
              "Para cada linha entre as marcas, pergunte ao enunciado qual valor deve valer.",
            ],
            explain:
              "Aceitar o lado de cima mantém o engano. Aceitar o de baixo desfaz a mudança da ponte, que ninguém pediu para desfazer. O Git parou porque não tem como saber isso. Você tem, desde que as mensagens contem o motivo de cada mudança.",
          },
        },
        {
          k: "texto",
          text: "O `revert` serve para o que outras pessoas já receberam. O que ainda não saiu da sua máquina pode ser refeito de modo mais direto. `git restore tarifas.conf` joga fora a edição que você não escolheu nem guardou, e ela não volta. `git commit --amend` corrige o último commit. `git reset --soft HEAD~1` desfaz o último commit e mantém a alteração escolhida. Os dois últimos reescrevem o passado: em mudança já enviada, os outros continuam com a versão antiga e os históricos deixam de combinar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-desfazer",
            kind: "associar",
            level: "pratica",
            title: "Qual desfazer?",
            prompt: "Ligue cada momento ao comando que resolve sem atrapalhar ninguém.",
            pairs: [
              {
                left: "A mudança ruim já está com a equipe toda, e outras vieram depois",
                right: "`git revert 5d9f001`",
              },
              {
                left: "Ainda não guardei nada, e quero o arquivo como estava na última foto",
                right: "`git restore tarifas.conf`",
              },
              {
                left: "Acabei de fazer a foto, só aqui, e a mensagem saiu com o pedido errado",
                right: "`git commit --amend`",
              },
              {
                left: "A última foto, só aqui, juntou dois assuntos; quero refazer em duas",
                right: "`git reset --soft HEAD~1`",
              },
            ],
            hints: [
              "Primeira pergunta: alguém além de você já recebeu a mudança?",
              "Dois comandos mexem na última foto. Um troca a foto por outra, o outro a desmancha e devolve o conteúdo.",
            ],
            explain:
              "O `restore` é o único dos quatro que joga trabalho fora, porque aquilo nunca foi guardado. Os outros partem de algo que já está no histórico.",
          },
        },
      ],
    },
    {
      id: "perguntar-ao-passado",
      title: "Perguntar ao passado",
      covers: [
        "dv-historico-da-mudanca--procurar-no-passado",
        "dv-historico-da-mudanca--ramo-e-juncao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma linha estranha derrubou o serviço. Antes de mexer nela, descubra de onde veio. O histórico responde a cinco perguntas; se a lista for longa, `q` sai dela.",
        },
        {
          k: "tabela",
          caption: "A pergunta e o comando",
          head: ["Pergunta", "Comando"],
          rows: [
            ["Que mudanças houve, em ordem?", "`git log --oneline`"],
            ["O que esta mudança fez, e por quê?", "`git show 5d9f001`"],
            ["Como este arquivo chegou até aqui?", "`git log -p tarifas.conf`"],
            ["Em que mudança cada linha atual entrou?", "`git blame tarifas.conf`"],
            ["Quando este texto apareceu ou sumiu?", "`git log -S'bicicleta=0'`"],
          ],
        },
        {
          k: "terminal",
          title: "O caso da bicicleta, depois da volta",
          lines: [
            { cmd: "git log --oneline" },
            {
              out: '8e08cf4 Revert "Libera a bicicleta de tarifa"\n6321b1c Sobe a tarifa de moto para 16\n5d9f001 Libera a bicicleta de tarifa\nacfee9e Reajusta a passagem de adulto para 14\n8a5f10d Registra as tarifas em vigor',
            },
            { cmd: "git log --oneline -S'bicicleta=0'" },
            {
              out: '8e08cf4 Revert "Libera a bicicleta de tarifa"\n5d9f001 Libera a bicicleta de tarifa',
            },
          ],
        },
        {
          k: "texto",
          text: "O mais novo vem em cima. A segunda busca achou os dois momentos: quando o zero entrou e quando saiu. O `blame`, apesar do nome, que em inglês é culpar, serve para achar o contexto. Quem escreveu a linha é a melhor pessoa para explicar o motivo, e pode ter tido um.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-foi-de-graca",
            kind: "quiz",
            level: "pratica",
            title: "Quando foi de graça?",
            prompt:
              "Um passageiro pede reembolso: diz que pagou pela bicicleta num dia em que ela era grátis. Hoje o arquivo diz `bicicleta=4`. Que comando mostra em que mudanças a tarifa zero entrou e saiu?",
            options: [
              {
                text: "`git blame tarifas.conf`, que diz quem escreveu cada linha",
                correct: false,
                feedback:
                  "Ele fala das linhas que existem hoje. A linha com zero já não está no arquivo.",
              },
              {
                text: "`git log -S'bicicleta=0' tarifas.conf`",
                correct: true,
                feedback:
                  "Lista as mudanças em que esse texto apareceu ou sumiu, com data. É o intervalo que você procura.",
              },
              {
                text: "`git status`, que mostra tudo o que mudou no arquivo",
                correct: false,
                feedback:
                  "Mostra o que está mexido agora e ainda não foi guardado. Do passado ele não conta nada.",
              },
              {
                text: "`grep 'bicicleta=0' tarifas.conf`, para achar a linha antiga",
                correct: false,
                feedback:
                  "O `grep` lê o arquivo como está hoje, e hoje ele diz 4. O passado está no histórico.",
              },
            ],
            hints: ["A linha que interessa não existe mais no arquivo. Quem ainda se lembra dela?"],
            explain:
              "As datas do histórico dizem quando o arquivo mudou, e não quando a tarifa passou a valer para o público. Entre uma coisa e outra há o caminho da primeira aula. Para fechar o caso do reembolso, falta saber quando cada versão foi ao ar.",
          },
        },
        {
          k: "texto",
          text: "Para trabalhar numa mudança sem atrapalhar o que já funciona, abra um ramo: uma linha de trabalho separada, com nome. `git switch -c tarifa-moto` cria e entra, e os commits feitos ali não tocam no principal, o `main`. Quando estiver pronto, `git switch main` volta, `git merge tarifa-moto` traz as mudanças e `git branch -d tarifa-moto` apaga o nome. Trocar de ramo troca os arquivos da pasta diante dos seus olhos: guarde o que está pela metade antes.",
        },
        {
          k: "pense",
          question:
            "Você fez dois commits no ramo `tarifa-moto`, rodou `git merge tarifa-moto` e leu `Already up to date`. O `main` continua com a moto em 15. O que faltou?",
          answer:
            "Voltar ao `main` antes. O `merge` traz o outro ramo para aquele em que você está, e você ainda estava no próprio `tarifa-moto`, que já tem tudo o que ele mesmo tem. `git status` diz o ramo na primeira linha: é o `hostname` do Git, a pergunta a fazer antes de mudar alguma coisa.",
        },
      ],
    },
    {
      id: "o-que-nao-entra",
      title: "O que não entra",
      covers: ["dv-historico-da-mudanca--o-que-entra"],
      blocks: [
        {
          k: "texto",
          text: "Para quem opera, vale guardar a configuração sem segredo, o roteiro de publicação e o passo a passo escrito. Não entram senha, chave, pacote pronto, registro nem arquivo pessoal. Liste esses nomes num arquivo chamado `.gitignore`, um por linha, e o Git deixa de oferecê-los.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: ".gitignore",
          code: ".env\n*.log\n*.tar.gz",
          notes: [
            { from: 1, text: "Onde costumam ficar senhas e chaves." },
            { from: 2, text: "Registros: crescem todo dia e podem trazer dado de passageiro." },
            {
              from: 3,
              text: "Pacotes prontos: são grandes e têm um lugar próprio, a pasta comum da primeira aula.",
            },
          ],
        },
        {
          k: "texto",
          text: "O próprio `.gitignore` entra no repositório, para a lista valer para a equipe toda. E o roteiro de publicação entra com mais razão que qualquer outro arquivo: é nele que uma linha trocada derruba o serviço, e é nele que se costuma mexer com pressa, direto no servidor, sem deixar rastro.",
        },
        {
          k: "texto",
          text: "Ele não vale para o que já foi guardado antes. E aqui mora um engano caro: apagar um segredo num commit novo não o tira do histórico. O passado continua lá, inteiro, para quem tiver uma cópia do repositório. É a mesma qualidade que salvou a tarifa, agora contra você.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-chave-que-entrou",
            kind: "quiz",
            level: "pratica",
            title: "A chave que entrou",
            prompt:
              "Ontem o Leo guardou e enviou à equipe um arquivo com a chave do sistema de pagamento. Hoje percebeu. Qual é o primeiro passo?",
            options: [
              {
                text: "Apagar o arquivo, fazer um commit novo e enviar o quanto antes",
                correct: false,
                feedback:
                  "A chave continua no commit de ontem, e `git show` a mostra. O arquivo sumiu da pasta, e não do passado.",
              },
              {
                text: "Pôr o nome do arquivo no `.gitignore`, para ele parar de ser enviado",
                correct: false,
                feedback:
                  "Evita a próxima vez. A que já foi enviada segue com quem tem o repositório, e o Git ignora essa lista para arquivos que já acompanha.",
              },
              {
                text: "Trocar a chave no sistema de pagamento, para a antiga não valer mais",
                correct: true,
                feedback:
                  "É o único passo que protege mesmo contra as cópias que você não conhece. A limpeza do repositório pode esperar.",
              },
              {
                text: "Corrigir o commit de ontem com `git commit --amend` e enviar de novo",
                correct: false,
                feedback:
                  "Reescreve o seu lado. Os outros já têm a versão com a chave, e agora também têm um histórico que não combina com o seu.",
              },
            ],
            hints: ["Qual opção ainda funciona se alguém já copiou a chave?"],
            explain:
              "Pense na chave como a de uma porta que foi fotografada. Recolher a foto ajuda pouco; trocar a fechadura resolve. Depois da troca, a chave que ficou no histórico é só um texto velho.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "do-salvamento-a-volta",
    kind: "ordenar",
    level: "desafio",
    title: "Do salvamento misturado à volta",
    prompt:
      "Dois pedidos chegaram no mesmo dia, e o arquivo `tarifas.conf` foi salvo com os dois dentro: o reajuste do adulto e a bicicleta de graça. Mais tarde a moto também muda, e só no fim descobre-se que a bicicleta foi engano. O reajuste é guardado antes da bicicleta. Ponha na ordem o que você faz com o Git.",
    items: [
      "Escolher só o trecho do adulto, com `git add -p`",
      "Ler o que foi escolhido, com `git diff --staged`",
      "Guardar o reajuste, com o motivo dele na mensagem",
      "Escolher e guardar a bicicleta, em outra mudança",
      "Guardar a tarifa nova da moto, que fica na linha de baixo",
      "Achar o apelido da mudança errada, com `git log --oneline`",
      "Pedir o contrário dela, com `git revert`",
      "Deixar no arquivo as linhas certas e apagar as três marcas do conflito",
      "Avisar que o arquivo está resolvido, com `git add`",
      "Terminar com `git revert --continue`",
    ],
    hints: [
      "Separe a história em duas partes: guardar três mudanças e, depois, desfazer uma.",
      "`git diff --staged` só tem o que mostrar depois da escolha e antes de guardar.",
      "O conflito só aparece quando você pede o contrário. Resolver, marcar e continuar vêm nessa sequência.",
    ],
    explain:
      "O trabalho que salvou o fim foi feito no começo, quando as duas mudanças foram guardadas separadas. Se tivessem entrado numa foto só, o `revert` levaria o reajuste junto, e você estaria de volta à segunda-feira em que o caixa não fechou.",
  },
  recap: [
    "Numa diferença, `-` saiu, `+` entrou e linha sem sinal é vizinhança.",
    "`git add` escolhe, `git commit` guarda. Leia `git diff --staged` entre um e outro.",
    "A mensagem diz o motivo, porque o que mudou a diferença já mostra. Um motivo por commit.",
    "O que os outros já receberam se desfaz com `git revert`; reescrever só vale para o que nunca saiu da sua máquina.",
    "Conflito se resolve com o conteúdo que deve valer, que pode vir um pouco de cada lado.",
    "Segredo que entrou no histórico se troca na origem. Apagar num commit novo não resolve.",
  ],
};
