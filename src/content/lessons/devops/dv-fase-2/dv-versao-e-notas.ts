import type { Lesson } from "@/domain/lesson";

/** A `nivel` do passo 1, pronta para o passo 2. */
const NIVEL = `
def nivel(mensagem):
    linhas = mensagem.split("\\n")
    titulo = linhas[0]
    if ": " not in titulo:
        return 0
    tipo = titulo.split(": ")[0]
    if tipo.endswith("!") or any(l.startswith("BREAKING CHANGE: ") for l in linhas[1:]):
        return 3
    return {"fix": 1, "feat": 2}.get(tipo.split("(")[0], 0)
`;

/** Trecho da nota que pertence a quem compra, ou a quem opera, sem atravessar para a outra. */
const COMPRA = "para quem compra((?!para quem opera)[\\s\\S])*";
const OPERA = "para quem opera((?!para quem compra)[\\s\\S])*";

export const lesson: Lesson = {
  topicId: "dv-versao-e-notas",
  opening:
    "A Bia e o Davi olham o mesmo defeito, cada um na sua máquina, e discutem há meia hora. Na dela, a criança embarca sem documento. Na dele, não. Os dois rodam a 1.5.0, e os dois estão certos: o Leo achou um erro depois de publicar, consertou e publicou a 1.5.0 outra vez. Para que serve um número que aponta para dois programas?",
  goal: "No fim você calcula o próximo número a partir das mensagens de commit, prende a versão ao ponto exato do histórico e escreve uma nota para quem usa e outra para quem está de plantão.",
  chapters: [
    {
      id: "tres-numeros-uma-promessa",
      title: "Três números, uma promessa",
      covers: ["dv-versao-e-notas--tres-numeros", "dv-versao-e-notas--ordem-dos-numeros"],
      blocks: [
        {
          k: "texto",
          text: "O versionamento semântico dá um sentido a cada parte de `1.4.2`. O número diz a quem depende de você o tamanho do risco de atualizar, antes de a pessoa ler qualquer explicação.",
        },
        {
          k: "tabela",
          caption: "Qual parte sobe",
          head: ["O que mudou", "Sobe", "De 1.4.2 para"],
          rows: [
            ["Só conserto: o que já existia passa a funcionar direito", "O terceiro", "1.4.3"],
            ["Algo novo, sem mexer no que havia", "O segundo", "1.5.0"],
            ["Quem usa precisa mudar alguma coisa", "O primeiro", "2.0.0"],
          ],
        },
        {
          k: "texto",
          text: "Subiu um, os da direita voltam a zero. Vale a maior mudança do conjunto: nove consertos e uma novidade pedem o segundo número. E antes de 1.0.0 nada está prometido, detalhe fácil de esquecer quando você escolhe uma biblioteca 0.8.",
        },
        {
          k: "texto",
          text: "“Precisa mudar alguma coisa” inclui mais do que parece. Tirar um campo da resposta. Trocar o nome ou o tipo dele. Passar a exigir algo que era opcional. Recusar um pedido que antes era aceito. Em todos esses casos, o programa do outro lado funcionava ontem e para hoje, sem que ninguém tenha tocado nele.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-numero-vem",
            kind: "associar",
            level: "aquecimento",
            title: "Que número vem?",
            prompt:
              "O `bilhete` está na 1.9.3. Cada linha é tudo o que mudou desde então. Ligue à versão que deveria sair.",
            pairs: [
              { left: "O troco saía errado por um centavo, e agora sai certo", right: "1.9.4" },
              {
                left: "Dá para comprar a volta junto; a compra de ida segue igual",
                right: "1.10.0",
              },
              {
                left: "`valor`, que era número na resposta, passou a vir entre aspas",
                right: "2.0.0",
              },
              { left: "Só um erro de escrita no guia da equipe", right: "Nenhuma nova" },
            ],
            hints: [
              "Pergunte, em cada caso: quem usa precisa mexer no próprio programa?",
              "Depois do 9 vem o 10. Não existe vai um para o número da esquerda.",
            ],
            explain:
              "O caso do `valor` parece o menor de todos: duas aspas. Só que o `embarque` soma esse campo e vai parar de funcionar. O tamanho da mudança no seu código não diz nada sobre o tamanho do estrago no dos outros.",
          },
        },
        {
          k: "texto",
          text: "Os três são números separados, e não uma fração. Por isso 1.10.0 é mais nova que 1.9.0, e ordenar como texto erra, como você viu na faxina. No terminal, `sort -V` ordena certo. No Git, `git tag --sort=-v:refname` mostra a mais nova primeiro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-antigo-ao-novo",
            kind: "ordenar",
            level: "aquecimento",
            title: "Da mais antiga à mais nova",
            prompt: "Ponha estas versões na ordem em que `sort -V` as mostraria.",
            code: true,
            items: ["1.2.12", "1.9.0", "1.9.3", "1.9.10", "1.10.0", "2.0.0"],
            hints: [
              "Compare a primeira parte. Empatou, compare a segunda. Só então a terceira.",
              "1.9.10 e 1.9.3 empatam nas duas primeiras. Dez é maior que três.",
            ],
            explain:
              "O `sort` sem `-V` poria 1.10.0 na frente de todas. Planilha faz pior: costuma ler 1.10 como número e guardar 1.1.",
          },
        },
        {
          k: "texto",
          text: "Falta a regra que o Leo quebrou: versão publicada não muda. Se saiu errada, saia outra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-150-saiu-com-defeito",
            kind: "quiz",
            level: "pratica",
            title: "A 1.5.0 saiu com defeito",
            prompt:
              "Faz dez minutos que a 1.5.0 está publicada, e o Leo já tem o conserto de uma linha pronto. Duas pessoas baixaram o pacote. Qual é o próximo passo?",
            options: [
              {
                text: "Publicar a 1.5.1 com o conserto e avisar que a 1.5.0 não deve ser usada",
                correct: true,
                feedback:
                  "Cada número continua com um conteúdo só, e quem relatar um problema diz qual tem.",
              },
              {
                text: "Trocar o pacote da 1.5.0 pelo consertado e pedir às duas que baixem de novo",
                correct: false,
                feedback:
                  "Duas que você conhece. Cópias guardadas no caminho continuam entregando a antiga, com o mesmo nome.",
              },
              {
                text: "Apagar a 1.5.0 e publicar a 1.4.9, para ninguém pular um número defeituoso",
                correct: false,
                feedback:
                  "1.4.9 vem antes de 1.5.0, então quem já atualizou nunca a receberia. E pular número não faz mal nenhum.",
              },
            ],
            hints: [
              "Daqui a um mês, alguém abre um chamado e escreve “estou na 1.5.0”. O que você precisa poder concluir?",
            ],
            explain:
              "Números são de graça. O que custa caro é uma tarde de duas pessoas comparando programas diferentes que respondem pelo mesmo nome.",
          },
        },
      ],
    },
    {
      id: "uma-promessa-para-quem",
      title: "Uma promessa para quem?",
      covers: ["dv-versao-e-notas--biblioteca-ou-servico", "dv-versao-e-notas--quebra-anunciada"],
      blocks: [
        {
          k: "texto",
          text: "Os três números servem a quem escolhe quando atualizar, como quem usa uma biblioteca no próprio projeto. Já o passageiro que abre o site não escolheu versão nenhuma: recebe a que está no ar. Num serviço assim, o número só identifica, e uma data com sequência, `2026.06.03-2`, ou um número corrido fazem o serviço. O `bilhete` usa três porque outros programas, o `embarque` e o `aviso`, dependem do formato das respostas dele.",
        },
        {
          k: "texto",
          text: "Subir o primeiro número não autoriza ninguém a quebrar de surpresa. Mudança que quebra se anuncia. O caminho tem quatro tempos: aceitar o jeito velho e o novo juntos; avisar nas notas, com uma data; registrar quem ainda usa o velho; e retirar quando o registro mostrar que ninguém mais usa. A data serve para apressar, e quem decide é o registro. Vencer o prazo com um cliente ainda no jeito velho é escolher derrubá-lo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-dia-da-retirada",
            kind: "achar-linha",
            lang: "texto",
            level: "pratica",
            title: "O dia da retirada",
            prompt:
              "O `bilhete` trocou o endereço `/passagem` por `/passagens`. Este é o diário da mudança. Uma decisão derrubou o embarque na manhã seguinte. Marque a linha dela.",
            code: "03/06  sai a 1.10.0: atende nos dois endereços, com a mesma resposta\n03/06  nota para quem usa: /passagem sai de cena depois de 31/08\n10/06  o registro passa a contar, por programa, quem ainda pede /passagem\n20/07  o aviso já pede só /passagens\n31/08  no registro: 400 pedidos hoje em /passagem, todos do embarque\n01/09  sai a 2.0.0, sem /passagem, conforme o prazo",
            lines: [6],
            hints: [
              "O anúncio foi feito e o prazo foi dado. Que informação estava na mão de quem decidiu, um dia antes?",
            ],
            explain:
              "O número estava certo, a nota existia, e o prazo venceu. Mesmo assim, 400 pedidos no último dia diziam que o `embarque` não tinha mudado. Em 31 de agosto a próxima ação era falar com quem cuida dele e adiar a retirada, que não custa nada a ninguém.",
          },
        },
        {
          k: "pense",
          question:
            'Você quer que `valor` passe de `12.5` para `"12.50"`, e o `embarque` soma esse campo. Como fazer sem que os dois precisem ser publicados no mesmo segundo?',
          answer:
            "Acrescente antes de trocar. Na 1.10.0, quem pede `/passagem?formato=2` recebe o texto, e quem pede como sempre recebe o número: nada quebra. O `embarque` passa a pedir o formato novo quando puder. O registro mostra quantos pedidos ainda chegam sem ele, e a 2.0.0 só retira o velho quando essa conta zerar. A quebra continua existindo, mas acontece num dia em que já não atinge ninguém.",
        },
      ],
    },
    {
      id: "o-numero-preso-ao-historico",
      title: "O número preso ao histórico",
      covers: ["dv-versao-e-notas--etiqueta-no-git", "dv-versao-e-notas--numero-dentro-do-servico"],
      blocks: [
        {
          k: "texto",
          text: "“Está na 1.5.0” só ajuda se alguém consegue abrir o código exato da 1.5.0. No Git, isso é uma etiqueta, ou tag: um nome fixo para um commit. Prefira a anotada, criada com `-a`, que guarda quem fez, quando e uma mensagem.",
        },
        {
          k: "terminal",
          title: "Três commits depois da 1.10.0",
          lines: [
            { cmd: "git tag --sort=-v:refname" },
            { out: "v1.10.0\nv1.9.0\nv1.2.0" },
            { cmd: "git describe" },
            { out: "v1.10.0-3-g65ceb4f" },
            { cmd: "git tag -a v1.10.0 -m 'versão 1.10.0'" },
            { out: "fatal: tag 'v1.10.0' already exists" },
          ],
        },
        {
          k: "texto",
          text: "O `git describe` respondeu: três commits depois da 1.10.0, no commit `65ceb4f`; o `g` na frente é de Git. É um bom nome para um pacote de teste que ainda não é versão. E o Git se recusou a criar a mesma etiqueta duas vezes. Existe um jeito de forçar; ele é o que o Leo fez, com outro comando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "etiquetar-a-151",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "Etiquetar a 1.5.1",
            prompt:
              "Complete. O `git push` comum leva os commits e deixa as etiquetas na sua máquina, então a etiqueta é enviada pelo nome.",
            template:
              "# cria a etiqueta anotada no commit atual\ngit tag {{1}} v1.5.1 -m 'versão 1.5.1'\n\n# envia só esta etiqueta\ngit push origin {{2}}\n\n# que nome tem o ponto em que estou?\ngit {{3}}\n\n# ordena uma lista de versões no terminal\nsort {{4}} versoes.txt",
            blanks: [
              { accept: ["-a", "--annotate"] },
              { accept: ["v1.5.1", "tag v1.5.1", "refs/tags/v1.5.1"] },
              { accept: ["describe"] },
              { accept: ["-V", "--version-sort"] },
            ],
            hints: [
              "A primeira opção é a inicial de anotada.",
              "Os outros três comandos aparecem no texto deste capítulo e do primeiro.",
            ],
            explain:
              "Etiqueta que ficou só na sua máquina é o motivo clássico de “a versão existe, mas ninguém acha”. Depois de enviar, confira com um colega ou na página do repositório.",
          },
        },
        {
          k: "texto",
          text: "Falta o outro lado: o serviço no ar precisa dizer qual versão é. Em `/versao`, na primeira linha do registro ao subir, na página de ajuda. O número entra quando o pacote é montado, vindo da etiqueta, e não digitado num arquivo que alguém esquece de mudar. Num chamado às duas da manhã, “me diga o que aparece em `/versao`” encurta a conversa.",
        },
        {
          k: "texto",
          text: "Junte as duas pontas e veja o que daria para fazer com a discussão da abertura. A Bia lê a versão na tela dela, abre o commit da etiqueta e compara com o que está rodando. Se o conteúdo não bate, o problema não é do código: alguém publicou outra coisa com aquele nome. Com o número preso nos dois lados, essa pergunta tem resposta. Sem isso, são duas pessoas honestas discutindo.",
        },
      ],
    },
    {
      id: "a-mensagem-que-calcula",
      title: "A mensagem que calcula o número",
      covers: [
        "dv-versao-e-notas--mensagem-que-calcula",
        "dv-versao-e-notas--quebra-esta-no-corpo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Se as mensagens de commit seguem um padrão, um programa descobre o próximo número. O mais comum se chama Conventional Commits, e o começo da mensagem diz o tipo da mudança.",
        },
        {
          k: "lista",
          items: [
            "`fix: corrige o troco` é conserto, e pede o terceiro número.",
            "`feat: compra de volta` é novidade, e pede o segundo. Pode vir com o lugar entre parênteses: `feat(fila): ...`.",
            "Um `!` antes dos dois-pontos, em qualquer tipo, é quebra, e pede o primeiro: `fix!: ...` ou `feat(api)!: ...`.",
            "Uma linha `BREAKING CHANGE: ...` no corpo também é quebra, mesmo sem o `!`.",
            "`docs:`, `chore:` e os demais não pedem número. Se só há deles, não há versão nova.",
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A quebra está na última linha",
          code: "feat: novo formato da passagem\n\nA tela de embarque pediu duas casas depois da vírgula.\n\nBREAKING CHANGE: o campo valor agora é texto",
          notes: [
            { from: 1, text: "Quem lê só o título publica a 1.10.0, e o `embarque` para." },
            { from: 5, text: "Quem lê o corpo publica a 2.0.0 e avisa antes." },
          ],
        },
        {
          k: "texto",
          text: "`git log v1.9.3..HEAD` mostra o título e o corpo de tudo o que entrou desde a 1.9.3: é essa lista que o programa lê, e é ela que você lê antes de confiar no programa. O padrão vale o cuidado de quem escreve. Uma mensagem “ajustes”, sem tipo nenhum, não pede número, e o conserto que estava nela sai sem ninguém ficar sabendo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-peso-tem-a-mensagem",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 1: que peso tem a mensagem?",
            prompt:
              "Escreva `nivel(mensagem)`, que devolve 3 para quebra, 2 para `feat`, 1 para `fix` e 0 para o resto. A mensagem pode ter várias linhas; o título é a primeira.\n- o tipo é o que vem antes de `: ` no título, sem os parênteses e sem o `!`;\n- quebra é `!` no fim do tipo, com ou sem parênteses, ou uma linha do corpo que começa com `BREAKING CHANGE: `;\n- `startswith` diz se um texto começa com outro, e `endswith` diz se termina;\n- título sem `: ` não segue o padrão e vale 0.",
            starter: `def nivel(mensagem):
    if mensagem.startswith("feat"):
        return 2
    if mensagem.startswith("fix"):
        return 1
    return 0


print(nivel("feat(fila): mostra o lugar"))
`,
            solution: `def nivel(mensagem):
    linhas = mensagem.split("\\n")
    titulo = linhas[0]
    if ": " not in titulo:
        return 0
    tipo = titulo.split(": ")[0]
    if tipo.endswith("!"):
        return 3
    for linha in linhas[1:]:
        if linha.startswith("BREAKING CHANGE: "):
            return 3
    tipo = tipo.split("(")[0]
    if tipo == "feat":
        return 2
    if tipo == "fix":
        return 1
    return 0


print(nivel("feat(fila): mostra o lugar"))
`,
            tests: [
              {
                name: "conserto, novidade e o resto, com e sem parênteses",
                expr: '[nivel(m) for m in ("fix: troco", "fix(caixa): troco", "feat: volta", "feat(fila): lugar", "docs: guia", "chore(ci): limpa")]',
                expect: "[1, 1, 2, 2, 0, 0]",
              },
              {
                name: "`!` é quebra em qualquer tipo",
                hint: "Olhe o fim do que vem antes de `: `.",
                expr: '[nivel(m) for m in ("feat!: x", "fix(api)!: x", "chore!: x")]',
                expect: "[3, 3, 3]",
              },
              {
                name: "um `!` no meio da frase não é quebra",
                expr: 'nivel("fix: agora vai!")',
                expect: "1",
              },
              {
                name: "a quebra escondida no corpo aparece",
                hint: "Percorra as linhas depois da primeira.",
                expr: '[nivel("feat: formato\\n\\nmotivo\\n\\nBREAKING CHANGE: valor é texto"), nivel("docs: guia\\n\\nBREAKING CHANGE: some a rota velha")]',
                expect: "[3, 3]",
              },
              {
                name: "falar de BREAKING CHANGE no meio da linha não é quebrar",
                expr: '[nivel("docs: explica BREAKING CHANGE: no guia"), nivel("fix: troco\\n\\nsem BREAKING CHANGE: aqui")]',
                expect: "[0, 1]",
              },
              {
                name: "`fixture:`, `feature:` e texto solto valem 0",
                hint: "Compare o tipo inteiro com `==`, e não só o começo.",
                expr: '[nivel(m) for m in ("fixture: dados de teste", "feature: x", "fix o troco", "fix:sem espaço", "")]',
                expect: "[0, 0, 0, 0, 0]",
              },
            ],
            hints: [
              'Corte a mensagem em linhas, guarde a primeira como título e o que vem antes de `": "` como tipo.',
              'Confira a quebra antes de tirar os parênteses. `tipo.split("(")[0]` fica com o que vem antes deles.',
              'O corpo é `linhas[1:]`. Para cada linha dele, `linha.startswith("BREAKING CHANGE: ")`.',
            ],
            explain:
              "`fixture:` começa com `fix`, e um programa apressado publicaria uma versão por causa de dados de teste. Separar o tipo e comparar inteiro evita essa família de enganos.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "proximo-numero",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 2: o próximo número",
            prompt:
              "`nivel`, do passo 1, já está pronta. Escreva `proxima(atual, mensagens)`: recebe a versão como `1.9.3` e a lista de mensagens, em qualquer ordem, e devolve a próxima versão em texto. Vale a maior mudança do conjunto. Sem nada que peça número, devolve a mesma.",
            setup: NIVEL,
            starter: `def proxima(atual, mensagens):
    for m in mensagens:
        print(nivel(m), m)
    return atual


print(proxima("1.9.3", ["fix: troco", "feat: volta", "fix: acento"]))
`,
            solution: `def proxima(atual, mensagens):
    maior = 0
    for m in mensagens:
        if nivel(m) > maior:
            maior = nivel(m)
    a, b, c = [int(p) for p in atual.split(".")]
    if maior == 3:
        return f"{a + 1}.0.0"
    if maior == 2:
        return f"{a}.{b + 1}.0"
    if maior == 1:
        return f"{a}.{b}.{c + 1}"
    return atual


print(proxima("1.9.3", ["fix: troco", "feat: volta", "fix: acento"]))
`,
            tests: [
              {
                name: "a novidade no meio dos consertos decide, e o terceiro volta a zero",
                hint: "Guarde o maior nível visto. A última mensagem não manda.",
                expr: 'proxima("1.9.3", ["fix: troco", "feat: volta", "fix: acento"])',
                expect: "'1.10.0'",
              },
              {
                name: "só consertos sobem o terceiro, uma vez só",
                expr: '[proxima("1.9.9", ["fix: a"]), proxima("2.0.0", ["fix: a", "fix: b", "docs: c"])]',
                expect: "['1.9.10', '2.0.1']",
              },
              {
                name: "a quebra escondida no corpo leva ao primeiro número",
                expr: '[proxima("1.9.3", ["fix: a\\n\\nBREAKING CHANGE: b", "feat: c"]), proxima("9.4.1", ["fix!: a"])]',
                expect: "['2.0.0', '10.0.0']",
              },
              {
                name: "sem nada que peça número, a mesma versão",
                expr: '[proxima("1.9.3", ["docs: a", "chore: b"]), proxima("1.9.3", [])]',
                expect: "['1.9.3', '1.9.3']",
              },
            ],
            hints: [
              "Dois passos: descobrir o maior nível da lista e, depois do laço, montar o texto.",
              'Separe a versão em três números com `int`. `f"{a}.{b + 1}.0"` monta a novidade.',
            ],
            explain:
              "O programa acerta a conta e confia no que está escrito. Se quem escreveu não percebeu que quebrou, ele publica 1.10.0 com toda a segurança. Por isso compare também o formato das respostas entre as duas versões: quem quebra costuma ser o último a saber.",
          },
        },
      ],
    },
    {
      id: "duas-notas-dois-leitores",
      title: "Duas notas, dois leitores",
      covers: ["dv-versao-e-notas--notas-para-quem"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Lista de commits colada",
            verdict: "evite",
            text: "“feat(compra)!: ajusta validador”, “chore: lê PRAZO_RESERVA”. Quem compra não entende. Quem está de plantão não sabe que precisa fazer alguma coisa.",
          },
          right: {
            title: "O efeito, para cada um",
            verdict: "prefira",
            text: "Para quem compra: menor de idade agora viaja com documento. Para quem opera: sem a linha `PRAZO_RESERVA`, o serviço não sobe.",
          },
        },
        {
          k: "texto",
          text: "Quem usa quer saber o que ganhou, o que mudou de lugar e o que precisa fazer. Quem opera quer saber da configuração nova, de qual serviço atualizar primeiro, como conferir e como voltar. São leitores com pressas diferentes, então são duas notas curtas. Se a lista for grande, agrupe em acrescentado, mudado, corrigido e removido.",
        },
        {
          k: "texto",
          text: "A nota para quem opera tem uma regra a mais: a ordem do texto é a ordem do trabalho. Se o `embarque` precisa ser atualizado antes, isso vem escrito antes. Se há um passo que não tem volta, ele é avisado antes de acontecer, e não na linha seguinte.",
        },
        {
          k: "texto",
          text: "O teste de cada item é perguntar “e daí?”. “Ajusta o validador”: e daí? Daí que criança sem documento não embarca mais. Escreva a segunda frase. Quando você não souber responder, falta falar com quem fez a mudança, e isso é melhor descobrir agora do que no cais.",
        },
      ],
    },
  ],
  challenge: {
    id: "duas-notas-da-200",
    kind: "texto",
    level: "desafio",
    title: "As duas notas da 2.0.0",
    prompt:
      "O `bilhete` vai da 1.9.4 para a 2.0.0. O que mudou, nas palavras da equipe:\n- `feat(compra)!: exige documento na passagem de menor`. Vale para quem tem menos de 18 anos, e o número é pedido na hora da compra;\n- `fix(validador): aceita apóstrofo no nome`. Antes, D'Ávila não conseguia comprar;\n- `chore: lê PRAZO_RESERVA da configuração`. São minutos; sem a linha `PRAZO_RESERVA=15` em `/etc/balsa/bilhete.conf`, o serviço não sobe;\n- o `embarque` precisa estar na 1.8.0 antes, porque lê o campo novo;\n- para voltar, basta a 1.9.4, sem desfazer a configuração.\n\nEscreva as duas notas num texto só, com os títulos `Para quem compra` e `Para quem opera`. A primeira diz o efeito, sem nome de arquivo, de serviço ou de commit. A segunda diz o que fazer, em que ordem, como conferir a versão no ar e como voltar. A plataforma confere se as informações estão no lugar certo, e não o estilo.",
    starter: "Para quem compra\n\n\nPara quem opera\n\n",
    rules: [
      {
        name: "tem os dois títulos",
        must: ["para quem compra", "para quem opera"],
        fix: "Use os títulos `Para quem compra` e `Para quem opera`, cada um na sua linha.",
      },
      {
        name: "quem compra fica sabendo do documento do menor de idade",
        must: [
          `${COMPRA}(menor|menos de (18|dezoito)|crian[çc]a|adolescente|filh)`,
          `${COMPRA}(documento|identidade|\\brg\\b|\\bcpf\\b)`,
        ],
        fix: "Na primeira nota, diga que menor de 18 anos agora precisa de documento na compra.",
      },
      {
        name: "quem compra fica sabendo que o nome com apóstrofo passou a funcionar",
        must: [`${COMPRA}(ap[óo]strofo|\\p{L}['’´\`]\\p{L}|aspa)`],
        fix: "Falta o conserto que ajuda quem se chama D'Ávila. Conte pelo efeito.",
      },
      {
        name: "a primeira nota não traz palavra de dentro do sistema",
        mustNot: [
          `${COMPRA}(validador|prazo_reserva|/etc/|/versao|\\.conf|commit|\\bfeat\\b|\\bfix\\b|\\bchore\\b|\\bcampo\\b|configura[çc]|\`)`,
        ],
        fix: "Tire da nota de quem compra nome de arquivo, de configuração e de commit. Isso é assunto da outra.",
      },
      {
        name: "quem opera recebe a linha de configuração inteira",
        must: [`${OPERA}prazo_reserva\\s*=\\s*15`],
        fix: "A linha é `PRAZO_RESERVA=15`, e sem ela o serviço não sobe.",
      },
      {
        name: "quem opera sabe que o `embarque` vai primeiro, na 1.8.0",
        must: [
          `${OPERA}embarque((?!para quem compra)[\\s\\S])*1\\.8\\.0|${OPERA}1\\.8\\.0((?!para quem compra)[\\s\\S])*embarque`,
          `${OPERA}(antes|primeiro|depois|em seguida|s[óo] ent[ãa]o|1[.)]\\s)`,
        ],
        mustNot: ["primeiro:? +(publique|suba|atualize|instale) +(o +)?[`'\"]?bilhete(?!\\.conf)"],
        fix: "Diga a ordem: `embarque` na 1.8.0 antes, `bilhete` depois.",
      },
      {
        name: "quem opera sabe como conferir",
        must: [
          `${OPERA}/versao((?!para quem compra)[\\s\\S])*2\\.0\\.0|${OPERA}2\\.0\\.0((?!para quem compra)[\\s\\S])*/versao`,
        ],
        fix: "Diga o que consultar e o que esperar: `/versao` responde 2.0.0.",
      },
      {
        name: "quem opera sabe como voltar",
        must: [
          `${OPERA}1\\.9\\.4`,
          `${OPERA}(volt|revert|desfa|retorn|rollback|reinstal|de novo|novamente|outra vez)`,
        ],
        fix: "Falta o caminho de volta para a 1.9.4.",
      },
      {
        name: "nenhuma frase que não diz nada",
        mustNot: [
          "melhorias?\\s+(diversas|gerais|internas|v[áa]rias)|(diversas|v[áa]rias)\\s+(melhorias|corre[çc][õo]es)|corre[çc][õo]es\\s+(diversas|gerais|de bugs)|ajusta validador",
        ],
        fix: "“Melhorias diversas” não ajuda ninguém. Diga qual, ou corte.",
      },
      {
        name: "cabe numa leitura rápida",
        minChars: 260,
        maxChars: 1500,
        fix: "Entre 260 e 1500 letras, somando as duas. Se passou, corte a história e deixe o que fazer.",
      },
    ],
    model:
      "Para quem compra\n\nMenor de 18 anos agora precisa de documento: o número é pedido na hora da compra. Separe-o antes de começar.\nCorrigimos a compra para nomes com apóstrofo, como D'Ávila, que antes era recusada.\n\nPara quem opera\n\nVersão 2.0.0, no lugar da 1.9.4.\n1. Antes, publique o `embarque` 1.8.0. O antigo não entende a resposta nova.\n2. Acrescente `PRAZO_RESERVA=15` em `/etc/balsa/bilhete.conf`. São minutos. Sem a linha, o serviço não sobe.\n3. Publique o `bilhete` e confira: `/versao` responde 2.0.0.\nPara voltar, publique a 1.9.4. A linha nova pode ficar na configuração.",
    hints: [
      "Comece pela nota de quem opera, que é uma lista de passos: o que vem antes, o que mudar, o que publicar, o que conferir, como voltar.",
      "Na de quem compra, leia cada item e pergunte “e daí?”. Dois dos cinco itens interessam a essa pessoa.",
      "Quem compra não sabe o que é `embarque`, `/versao` ou configuração. Se uma dessas palavras apareceu lá, o item está na nota errada.",
    ],
    explain:
      "Três dos cinco itens nem aparecem para quem compra, e nenhum deles é menos importante por isso. Compare com o modelo e veja a ordem: na nota de quem opera, o passo que vem antes está escrito antes. De madrugada, a pessoa executa a primeira linha enquanto ainda lê a segunda.",
  },
  recap: [
    "Terceiro número para conserto, segundo para novidade, primeiro para o que obriga alguém a mudar. Vale a maior mudança.",
    "Versão publicada não muda. Saiu errada, sai outra.",
    "A etiqueta anotada liga o número a um commit, e `/versao` liga o serviço no ar ao número.",
    "Mensagens no padrão calculam a próxima versão. A quebra pode estar só no corpo, ou não estar escrita em lugar nenhum.",
    "Quebra se anuncia: os dois jeitos convivem, e o velho sai quando o registro mostra que ninguém usa.",
    "Duas notas: para quem usa, o efeito; para quem opera, o que fazer, em que ordem, como conferir e como voltar.",
  ],
};
