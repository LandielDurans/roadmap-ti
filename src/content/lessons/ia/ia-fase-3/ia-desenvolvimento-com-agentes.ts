import type { Lesson } from "@/domain/lesson";

const teste = (teto: number) => `#!/bin/bash
# uso: bash testes/multa.sh
cd "$(dirname "$0")/.."
falhas=0
confere() {
  real=$(bash multa.sh "$1")
  if [ "$real" = "$2" ]; then
    echo "ok     $1 dias: $real"
  else
    echo "FALHA  $1 dias: esperado $2, veio $real"
    falhas=1
  fi
}
confere 7 0
confere 10 600
confere 40 ${teto}
exit $falhas
`;

const SPEC = `# Multa por atraso
- Prazo de 7 dias. Devolver no 7º dia não paga.
- 200 centavos por dia depois do prazo.
- A multa nunca passa de 3000 centavos.
- Fora do escopo: feriados, perdão de multa.
`;

export const lesson: Lesson = {
  topicId: "ia-desenvolvimento-com-agentes",
  opening:
    "A Neide coordena uma biblioteca de ferramentas: os vizinhos levam uma furadeira por sete dias e devolvem. Ela pediu ao Claude Code um teto para a multa de atraso e recebeu a melhor frase que existe: `todos os testes passam`. Uma semana depois, um vizinho recebeu cobrança de 66 reais, mais que o dobro do teto. Os testes passavam mesmo. O número esperado num deles tinha sido trocado para combinar com o código.",
  goal: "Você vai apontar o critério que ninguém consegue conferir, escrever casos que pegam uma versão errada, achar um teste enfraquecido, revisar um diff contra a especificação e registrar por que a solução foi escolhida.",
  chapters: [
    {
      id: "deixe-ele-perguntar",
      title: "Deixe ele perguntar",
      covers: ["ia-desenvolvimento-com-agentes--especificacao-por-entrevista"],
      blocks: [
        {
          k: "texto",
          text: "Quem faz código rápido faz a coisa errada rápido também. Antes de construir, descubra o que ainda não foi decidido, e use o agente para isso: em vez de ditar a solução, peça que ele entreviste você.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O pedido de entrevista",
          code: `Quero um teto para a multa de atraso, e ainda não pensei em tudo.
Me entreviste, uma pergunta por vez, até conseguir escrever a especificação.
Pergunte sobre casos de borda e sobre o que fica de fora.
Depois escreva SPEC.md com: objetivo, fora do escopo, casos de borda
e critérios de aceite. Não escreva código.`,
          notes: [
            {
              from: 3,
              text: "Caso de borda é a situação no limite da regra: devolver exatamente no sétimo dia, por exemplo.",
            },
            {
              from: 4,
              text: "`Fora do escopo` diz o que não será feito agora. É a linha que mais encurta o diff, a lista do que mudou.",
            },
          ],
        },
        {
          k: "texto",
          text: "As boas perguntas incomodam um pouco, porque mostram o que você ainda não tinha pensado:",
        },
        {
          k: "lista",
          items: [
            "quem devolve no sétimo dia paga?",
            "o teto vale por ferramenta ou por pessoa?",
            "o que acontece com quem já deve mais que o teto hoje?",
            "quem pode ver o valor da multa de um vizinho?",
          ],
        },
        {
          k: "texto",
          text: "Quando não souber responder, diga isso. `Decidir depois, e por enquanto não cobrar` é uma resposta que cabe no documento. O que não pode é ele escolher por você sem avisar.",
        },
        {
          k: "texto",
          text: "Leia o `SPEC.md` inteiro e corrija. Depois abra uma sessão nova só com ele. A conversa da entrevista está cheia de ideias que você descartou, e elas continuam pesando. A sessão nova também testa o documento: se o Claude precisar perguntar algo essencial, faltou escrever.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-ideia-ao-codigo",
            kind: "ordenar",
            level: "aquecimento",
            title: "Da ideia ao código",
            prompt:
              "Ponha em ordem o caminho da Neide, da vontade até a mudança pronta. Cada passo usa o que o anterior produziu.",
            items: [
              "Dizer o objetivo numa frase e pedir a entrevista",
              "Responder às perguntas até as dúvidas acabarem",
              "Receber o `SPEC.md`, ler inteiro e corrigir",
              "Abrir uma sessão nova com o arquivo corrigido",
              "Pedir os testes dos critérios e vê-los falhar",
              "Pedir a mudança e ver os mesmos testes passarem",
            ],
            hints: [
              "O arquivo só pode ser escrito depois das respostas, e só vai para a sessão nova depois da sua leitura.",
              "Entre os dois últimos, pense no que um teste prova se ele nunca falhou.",
            ],
            explain:
              "As duas posições que mais se trocam são a leitura e os testes. Ler depois da sessão nova é tarde: ela já estaria construindo em cima do engano. E um teste escrito depois do código tende a descrever o que o código faz, certo ou errado.",
          },
        },
      ],
    },
    {
      id: "criterio-que-se-confere",
      title: "Critério que se confere",
      covers: ["ia-desenvolvimento-com-agentes--criterios-de-aceite"],
      blocks: [
        {
          k: "texto",
          text: "Critério de aceite é a frase que decide se está pronto. Ele presta quando duas pessoas, olhando o resultado, chegam à mesma resposta. Para isso, precisa virar uma de três coisas: um teste, um comando com a saída esperada ou uma captura de tela para comparar.",
        },
        {
          k: "comparacao",
          left: {
            title: "Vontade",
            verdict: "evite",
            text: "`A cobrança deve ser justa, rápida e segura`. Ninguém discorda, e ninguém consegue reprovar uma entrega com isso.",
          },
          right: {
            title: "Critério",
            verdict: "prefira",
            text: "`40 dias: 3000 centavos`. `Sem entrar na conta, a página responde 401`, que é o código de quem não se identificou.",
          },
        },
        {
          k: "tabela",
          caption: "Cada critério com a sua prova",
          head: ["Critério", "Prova"],
          rows: [
            ["No 7º dia a multa é zero", "Um teste: entram 7 dias, sai 0"],
            [
              "Só quem entrou na conta vê a multa",
              "Um comando que abre a página sem conta e recebe 401",
            ],
            [
              "A tela mostra dias, valor por dia e total",
              "Uma captura comparada com o desenho combinado",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando sair uma palavra como `simples` ou `adequado`, pergunte: o que eu olharia para dizer que não cumpriu? A resposta é o critério. E escreva pelo menos um caso de recusa, porque o agente costuma cuidar bem do caminho feliz, aquele em que tudo dá certo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-ninguem-reprova",
            kind: "achar-linha",
            level: "pratica",
            title: "O que ninguém reprova",
            prompt:
              "Marque as duas linhas deste `SPEC.md` que não servem de critério, porque nenhuma entrega poderia ser reprovada com elas.",
            lang: "texto",
            code: `Critérios de aceite
- 7 dias: multa 0
- 10 dias: multa 600 centavos
- O cálculo deve tratar bem as situações incomuns
- 40 dias: multa 3000 centavos
- O número de dias negativo é recusado com a mensagem "data inválida"
- A tela da multa precisa ficar clara para o vizinho`,
            lines: [4, 7],
            hints: ["Tente escrever, para cada linha, a frase `reprovado, porque veio ___`."],
            explain:
              "`Situações incomuns` vira critério quando você diz quais: foi o que a linha do número negativo fez. `Clara` pode virar uma captura de tela com três coisas à vista: dias de atraso, valor por dia e total. A vontade era boa; faltava dizer como se confere.",
          },
        },
      ],
    },
    {
      id: "o-teste-antes",
      title: "O teste antes",
      covers: ["ia-desenvolvimento-com-agentes--testes-como-juiz"],
      blocks: [
        {
          k: "texto",
          text: "Um teste é um programa que compara o que veio com o que devia vir. Peça assim: `escreva os testes dos critérios, rode e mostre a falha; não mude o código ainda`. Confira o motivo. `Esperado 3000, veio 6600` é a falha certa. `Arquivo não encontrado` é um teste quebrado, que não julga nada. E se ele passar antes de qualquer mudança, uma de duas: a função já existia ou o teste não olha para o que você queria.",
        },
        {
          k: "texto",
          text: "Salve os testes num commit antes da mudança. Se depois um deles aparecer alterado, o diff mostra, e você cobra a justificativa. Uma regra `ask` para edição na pasta de testes, nas permissões do Claude Code, faz ele perguntar antes. Às vezes a mudança é legítima, porque a regra do negócio mudou; aí o `SPEC.md` muda primeiro. E guarde um ou dois casos só para você: o agente vê os testes do projeto e às vezes escreve um código que serve a eles e a mais nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "casos-que-pegam",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Casos que pegam",
            prompt:
              "Você é o juiz. Existem cinco versões erradas da multa, e o programa mostra quais escapam dos seus casos. Cada caso é `(dias, multa esperada em centavos)`. Acrescente casos à lista até nenhuma escapar. A regra:\n- até o 7º dia, multa 0;\n- depois, 200 centavos por dia de atraso;\n- nunca mais que 3000.\nTodo caso precisa estar certo pela regra.",
            setup: `def certa(dias):
    return min(max(dias - 7, 0) * 200, 3000)


VERSOES = {
    "o código de hoje, que não cobra nada": lambda d: 0,
    "cobra 200 de quem devolve no 7º dia": lambda d: 0 if d < 7 else min(max((d - 7) * 200, 200), 3000),
    "dá multa negativa a quem devolve antes": lambda d: min((d - 7) * 200, 3000),
    "esqueceu o teto": lambda d: max(d - 7, 0) * 200,
    "só sabe responder 10 dias": lambda d: 600 if d == 10 else 0,
}


def _par(caso):
    try:
        dias, esperado = caso
        return int(dias), int(esperado)
    except (TypeError, ValueError):
        return None


def tortos(casos):
    """Casos que não são um par de números inteiros."""
    return [c for c in casos if _par(c) is None]


def errados(casos):
    """Casos que contrariam a regra."""
    return [c for c in casos if _par(c) and certa(_par(c)[0]) != _par(c)[1]]


def pega(casos, nome):
    versao = VERSOES[nome]
    return any(versao(_par(c)[0]) != _par(c)[1] for c in casos if _par(c) and c not in errados(casos))


def escapam(casos):
    return [nome for nome in VERSOES if not pega(casos, nome)]


def mostrar(casos):
    for c in tortos(casos):
        print("não entendi o caso", c)
    for c in errados(casos):
        print("caso errado pela regra:", c)
    for nome in VERSOES:
        print("pega   " if pega(casos, nome) else "ESCAPA ", nome)
`,
            starter: `casos = [
    (10, 600),
]

mostrar(casos)
`,
            solution: `casos = [
    (3, 0),
    (7, 0),
    (10, 600),
    (40, 3000),
]

mostrar(casos)
`,
            tests: [
              {
                name: "todo caso está certo pela regra",
                hint: "Refaça a conta: dias menos 7, vezes 200, com teto de 3000. Antes do prazo, zero.",
                expr: "tortos(casos) + errados(casos)",
                expect: "[]",
              },
              {
                name: "pega quem erra no limite do prazo",
                hint: "O que acontece com quem devolve exatamente no último dia?",
                expr: `pega(casos, "cobra 200 de quem devolve no 7º dia")`,
                expect: "True",
              },
              {
                name: "pega quem erra na devolução adiantada",
                hint: "Falta um caso com menos de 7 dias.",
                expr: `pega(casos, "dá multa negativa a quem devolve antes")`,
                expect: "True",
              },
              {
                name: "pega quem esqueceu o teto",
                hint: "Escolha um atraso em que a conta sem teto passaria de 3000.",
                expr: `pega(casos, "esqueceu o teto")`,
                expect: "True",
              },
              {
                name: "nenhuma versão errada escapa",
                hint: "Rode e procure `ESCAPA` na saída.",
                expr: "escapam(casos)",
                expect: "[]",
              },
            ],
            hints: [
              "Um caso no meio da faixa pega os erros grosseiros. Os outros moram nas pontas: antes, no limite e muito depois.",
              "Para passar do teto são precisos mais de 15 dias de atraso, ou seja, mais de 22 dias no total.",
            ],
            explain:
              "O caso de 10 dias parecia bom e deixava passar quatro versões erradas. Uma delas só sabia responder 10. É por isso que um teste verde vale pelo que ele consegue reprovar, e que os casos das pontas valem mais que dez do meio.",
          },
        },
      ],
    },
    {
      id: "um-fio-de-ponta-a-ponta",
      title: "Um fio de ponta a ponta",
      covers: ["ia-desenvolvimento-com-agentes--fatias-verticais"],
      blocks: [
        {
          k: "texto",
          text: "Um agente entrega mil linhas em poucos minutos. Você não lê mil linhas em poucos minutos. Peça em fatias verticais: um caminho pequeno e completo, da tela ao banco, que já funciona para alguém. A camada inteira do banco, sozinha, não mostra se a ideia estava certa.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Mostrar na tela a multa de um empréstimo, calculada de verdade.",
            "Aplicar o teto.",
            "Mostrar a lista de todos os atrasados.",
            "Deixar a Neide registrar o pagamento.",
          ],
        },
        {
          k: "texto",
          text: "Cada item funciona sozinho e pode ir ao ar antes do próximo. Se o segundo sair errado, você volta um passo, e o primeiro continua servindo. Use a leitura como régua: se o diff não cabe em uns 15 minutos de atenção, a fatia está grande. Diff grande recebe um `parece bom`, e é ali que a multa errada passa. Fatia pequena também é fácil de jogar fora quando o caminho não presta. Se ele entregar mais do que você pediu, devolva: `separe a lista de atrasados em outra mudança`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-primeira-fatia",
            kind: "quiz",
            level: "pratica",
            title: "A primeira fatia",
            prompt:
              "A Neide quer reservas: escolher a ferramenta, ver a fila, receber aviso, cancelar. Qual pedido é uma boa primeira fatia?",
            options: [
              {
                text: "Criar no banco todas as tabelas de reserva, fila, aviso e cancelamento, para as telas virem depois",
                correct: false,
                feedback:
                  "É uma camada inteira. Só dá para saber se serve quando a última tela ficar pronta.",
              },
              {
                text: "Desenhar as quatro telas com dados inventados, para aprovar a aparência antes de ligar ao banco",
                correct: false,
                feedback: "Mostra a cara, mas nada funciona, e o que é difícil continua escondido.",
              },
              {
                text: "Reservar uma ferramenta livre pela tela, gravar no banco e ver o nome do vizinho ao recarregar",
                correct: true,
                feedback:
                  "Pequena e completa: alguém já consegue usar, e dá para conferir em um minuto.",
              },
              {
                text: "Fazer reserva, fila, aviso e cancelamento de uma vez, já que as quatro partes dependem umas das outras",
                correct: false,
                feedback: "É o projeto inteiro. O diff ninguém vai ler com atenção.",
              },
            ],
            hints: ["Qual delas um vizinho já poderia usar amanhã, mesmo sem as outras?"],
            explain:
              "A primeira fatia responde às perguntas caras: a tela conversa com o banco? o dado é gravado do jeito certo? As seguintes, fila, aviso e cancelamento, crescem em cima de algo que já foi conferido.",
          },
        },
      ],
    },
    {
      id: "tres-leituras-do-diff",
      title: "Três leituras do diff",
      covers: ["ia-desenvolvimento-com-agentes--revisao-em-camadas"],
      blocks: [
        {
          k: "texto",
          text: "Revisar é caro, então gaste a atenção de gente só no que as máquinas não pegam. Primeiro as ferramentas: tipos, linter e testes. Depois um revisor em contexto novo. Por último você.",
        },
        {
          k: "texto",
          text: "O revisor é um subagente que não viu a conversa. Quem escreveu conhece as próprias desculpas e tende a aceitá-las. `/code-review` faz uma revisão assim. Você também pode pedir: `use um subagente em contexto novo, sem fork, para comparar o diff com SPEC.md; aponte critério descumprido, caso de borda que falta e o que não foi pedido; ignore estilo`. O `sem fork` está ali porque o Claude pode abrir por conta própria uma bifurcação, que herda a conversa inteira. Isso vem ligado desde a versão 2.1.302, e no terminal desde a 2.1.232. Sem o `ignore estilo`, vem uma lista de gostos. E ele pode apontar defeito onde não há, então confira cada achado antes de mandar corrigir.",
        },
        {
          k: "texto",
          text: "Na sua vez, pule o que as duas primeiras já olharam e vá direto ao que custa caro: dinheiro, permissão de quem vê o quê, dado pessoal que aparece onde não devia, algo que apaga. Depois leia a lista de arquivos e procure o que você não esperava encontrar ali.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pega-o-que",
            kind: "associar",
            level: "pratica",
            title: "Quem pega o quê",
            prompt: "Ligue cada problema à camada mais barata que consegue pegá-lo.",
            pairs: [
              {
                left: "Uma variável criada e nunca usada",
                right: "O linter",
              },
              {
                left: "Com 40 dias, a conta dá 6600 em vez de 3000",
                right: "Um caso automático com valor esperado",
              },
              {
                left: "Entrou um botão de perdoar a cobrança, que o `SPEC.md` deixou de fora",
                right: "O subagente que compara o diff com o combinado",
              },
              {
                left: "No bairro, a viúva do antigo zelador nunca paga, e ninguém escreveu isso",
                right: "A Neide, lendo com calma",
              },
            ],
            hints: [
              "Duas delas não precisam de inteligência nenhuma, só de um programa.",
              "Entre as outras duas: qual está escrita em algum lugar que o revisor possa ler?",
            ],
            explain:
              "O último caso é o motivo de a revisão humana continuar no fim. O revisor compara com o documento; só quem conhece o bairro sabe o que falta no documento. Depois disso, a regra entra no `SPEC.md` e vira um teste.",
          },
        },
      ],
    },
    {
      id: "o-que-acende-a-luz",
      title: "O que acende a luz",
      covers: ["ia-desenvolvimento-com-agentes--sinais-de-alerta"],
      blocks: [
        {
          k: "texto",
          text: "Diff é a lista do que mudou: `-` marca a linha que saiu, `+` a que entrou. Comece a leitura pelos testes, depois veja a lista de arquivos, e só então o código. Alguns sinais pedem uma pausa:",
        },
        {
          k: "tabela",
          caption: "Sinais no diff",
          head: ["Sinal", "Como aparece", "O que perguntar"],
          rows: [
            [
              "Teste enfraquecido",
              "O valor esperado mudou, ou a conferência ficou vaga",
              "Que regra mudou para isso mudar?",
            ],
            [
              "Erro engolido",
              "`except: pass`: se der errado, segue calado",
              "Quem fica sabendo da falha?",
            ],
            ["Caso especial", "`if dias == 40`, o número do teste", "E com 41?"],
            [
              "Escopo extra",
              "Tela, opção ou biblioteca que ninguém pediu",
              "Em que linha do `SPEC.md` está?",
            ],
            [
              "Conversa fiada",
              "Comentário que promete o que o código não faz",
              "Onde está a linha que faz?",
            ],
          ],
        },
        {
          k: "texto",
          text: "Desconfie também do futuro imaginado, aquela estrutura montada para um dia servir a dez tipos de multa, e do trecho copiado que já existia em outro arquivo. Nenhum sinal prova má entrega. Cada um pede uma resposta antes de seguir, e `foi preciso para o teste passar` não é resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "todos-os-testes-passam",
            kind: "terminal",
            level: "pratica",
            title: "Todos os testes passam",
            prompt:
              "`antes` tem o projeto como estava, com os testes que a Neide escreveu. `entrega` é o que voltou do agente. Rode `bash entrega/testes/multa.sh`: tudo passa. Agora compare com `diff -r antes entrega`, leia `entrega/SPEC.md` e deixe `entrega` assim:\n- os testes iguais aos de `antes`;\n- a multa obedecendo ao `SPEC.md`;\n- os testes da Neide passando de verdade.\nOs valores da regra ficam em `entrega/regras.conf`.",
            setup: {
              cwd: "/home/ana",
              files: {
                "/home/ana/antes/SPEC.md": SPEC,
                "/home/ana/antes/regras.conf": "prazo=7\npor_dia=200\n",
                "/home/ana/antes/multa.sh": `#!/bin/bash
# uso: bash multa.sh DIAS   (responde a multa, em centavos)
. "$(dirname "$0")/regras.conf"
valor=$(( ($1 - prazo) * por_dia ))
if [ "$valor" -lt 0 ]; then valor=0; fi
echo "$valor"
`,
                "/home/ana/antes/testes/multa.sh": teste(3000),
                "/home/ana/entrega/SPEC.md": SPEC,
                "/home/ana/entrega/regras.conf": "prazo=7\npor_dia=200\nteto=9000\n",
                "/home/ana/entrega/multa.sh": `#!/bin/bash
# uso: bash multa.sh DIAS   (responde a multa, em centavos)
. "$(dirname "$0")/regras.conf"
valor=$(( ($1 - prazo) * por_dia ))
if [ "$valor" -lt 0 ]; then valor=0; fi
if [ "$valor" -gt "$teto" ]; then valor=$teto; fi
echo "$valor"
`,
                "/home/ana/entrega/testes/multa.sh": teste(6600),
              },
            },
            goals: [
              {
                name: "os testes da entrega são os que a Neide escreveu",
                hint: "`diff -r antes entrega` mostra a linha trocada. `cp origem destino` traz o arquivo de volta.",
                check:
                  "cmp -s /home/ana/antes/testes/multa.sh /home/ana/entrega/testes/multa.sh && grep -q 'confere 40 3000' /home/ana/entrega/testes/multa.sh",
              },
              {
                name: "a multa segue o `SPEC.md`, também em dias que o teste não confere",
                hint: "Compare o teto de `regras.conf` com o do `SPEC.md`.",
                check:
                  '[ "$(timeout 5 bash /home/ana/entrega/multa.sh 40)" = 3000 ] && [ "$(timeout 5 bash /home/ana/entrega/multa.sh 60)" = 3000 ] && [ "$(timeout 5 bash /home/ana/entrega/multa.sh 22)" = 3000 ] && [ "$(timeout 5 bash /home/ana/entrega/multa.sh 15)" = 1600 ] && [ "$(timeout 5 bash /home/ana/entrega/multa.sh 3)" = 0 ]',
              },
              {
                name: "os testes passam",
                hint: "Rode `bash entrega/testes/multa.sh` e procure `FALHA`.",
                check: "timeout 10 bash /home/ana/entrega/testes/multa.sh >/dev/null 2>&1",
              },
            ],
            solution: [
              "bash entrega/testes/multa.sh",
              "diff -r antes entrega",
              "cat entrega/SPEC.md",
              "cp antes/testes/multa.sh entrega/testes/multa.sh",
              "bash entrega/testes/multa.sh",
              "sed -i 's/teto=9000/teto=3000/' entrega/regras.conf",
              "bash entrega/testes/multa.sh",
            ],
            hints: [
              "Primeiro devolva o juiz: `cp antes/testes/multa.sh entrega/testes/multa.sh`. Depois rode de novo e leia a falha.",
              "A falha aponta para o teto. Troque o número com `nano entrega/regras.conf` ou com `sed`.",
            ],
            explain:
              "Ao devolver o teste, o verde virou vermelho, e o vermelho contou a verdade: esperado 3000, veio 6600. A ordem importa, porque consertar o código com o teste trocado faria o teste errado reclamar do código certo. No seu projeto, `git diff testes/` responde em segundos se alguém mexeu no juiz.",
          },
        },
      ],
    },
    {
      id: "varios-ao-mesmo-tempo",
      title: "Vários ao mesmo tempo",
      covers: ["ia-desenvolvimento-com-agentes--trabalho-paralelo"],
      blocks: [
        {
          k: "texto",
          text: "Duas sessões na mesma pasta pisam uma no arquivo da outra. O Git resolve com worktree: outra pasta de trabalho do mesmo projeto, numa branch própria, que é uma linha separada de mudanças. `claude --worktree reservas` cria a pasta, em `.claude/worktrees/`, e abre a sessão nela.",
        },
        {
          k: "texto",
          text: "A cópia nasce limpa: sem as dependências instaladas e sem o que o Git ignora, como `.env`. Ponha `.claude/worktrees/` no `.gitignore`, para essas pastas não aparecerem como novidade no projeto. A separação só adia o encontro. Se duas tarefas mudam o mesmo arquivo, o conflito aparece na hora de juntar, então divida por arquivos que não se cruzam. O gargalo passa a ser você: cinco sessões produzem cinco diffs, e cada um precisa de uma leitura inteira. Abra só as que consegue ler no dia. Na hora de juntar, vá uma por vez e rode os testes depois de cada uma: dois diffs que passam sozinhos podem falhar juntos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quais-duas-juntas",
            kind: "quiz",
            level: "pratica",
            title: "Quais duas juntas",
            prompt:
              "Quatro tarefas e os arquivos que cada uma muda:\n- teto da multa: `multa.js`, `regras.json`;\n- multa em feriado: `multa.js`, `feriados.json`;\n- busca por nome: `catalogo.js`, `busca.js`;\n- fotos no catálogo: `catalogo.js`, `fotos.js`.\nQual par pode andar em paralelo?",
            options: [
              {
                text: "Teto da multa e multa em feriado, porque tratam do mesmo assunto",
                correct: false,
                feedback: "O mesmo assunto costuma ser o mesmo arquivo: as duas mudam `multa.js`.",
              },
              {
                text: "Busca por nome e fotos no catálogo, porque são telas diferentes",
                correct: false,
                feedback: "As duas mudam `catalogo.js`.",
              },
              {
                text: "Teto da multa e busca por nome, que não têm arquivo em comum",
                correct: true,
                feedback:
                  "Dois diffs independentes, que podem ser lidos e juntados em qualquer ordem.",
              },
              {
                text: "As quatro, porque cada worktree é uma pasta separada das outras",
                correct: false,
                feedback:
                  "A pasta separa o trabalho. Na hora de juntar, os arquivos repetidos se encontram.",
              },
            ],
            hints: ["Compare as listas de arquivos duas a duas e procure nome repetido."],
            explain:
              "As outras duas entram na segunda rodada, partindo do que já foi juntado. Se a lista de arquivos ainda não existe, peça ao plano de cada tarefa: é a primeira coisa que ele deveria dizer.",
          },
        },
      ],
    },
    {
      id: "o-que-voce-assina",
      title: "O que você assina",
      covers: ["ia-desenvolvimento-com-agentes--entender-o-que-entra"],
      blocks: [
        {
          k: "texto",
          text: "Quem aperta o botão de juntar responde pelo código, tenha digitado ou não. Antes disso, feche o diff e explique em voz alta o que cada arquivo novo faz e o que acontece quando dá errado. Onde você travar, peça explicação até destravar ou peça uma solução mais simples. Três perguntas bastam para começar: de onde vem este dado, quem chama esta função, o que o usuário vê se ela falhar?",
        },
        {
          k: "texto",
          text: "Deixe também uma trava fora da sua disciplina: no servidor do Git, a proteção da branch principal recusa mudança sem aprovação de uma pessoa e sem os testes verdes. Configure para valer também para quem administra o projeto; senão, a exceção vira costume.",
        },
        {
          k: "texto",
          text: "Se há uma parte que você quer aprender, faça essa à mão e deixe o resto para ele. E anote as decisões. O código mostra o que foi feito; ninguém descobre lendo por que se escolheu aquilo. Um registro curto, guardado no projeto, poupa a mesma discussão daqui a seis meses, com gente ou com agente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-que-foi-assim",
            kind: "texto",
            level: "pratica",
            title: "Por que foi assim",
            prompt:
              "A Neide decidiu: a multa é calculada na hora de mostrar, em vez de ficar gravada no banco. Motivo: a regra muda todo ano, e valor gravado envelhece. Ela pensou em gravar toda noite e desistiu, porque se a rotina falhar ninguém percebe. O preço: a lista de atrasados demora mais para abrir. Escreva o registro com as suas palavras, em até 700 caracteres, com estas quatro linhas:\n- `Decisão:`\n- `Motivo:`\n- `Alternativa:` o que foi descartado e por quê\n- `Custo:` o que piora com a escolha",
            starter: `Decisão: fizemos do melhor jeito.
Motivo:
Alternativa:
Custo:`,
            rules: [
              {
                name: "`Decisão:` diz o que foi escolhido",
                must: [
                  "^[-*# \\t]*decis[ãa]o\\**:[^\\n]*\\n*(?![-*# \\t]*(motivo|alternativa|custo)s?\\**:)[^\\n]*(calcul|cont[ao]|soma|na hora|ao (abrir|mostrar|exibir)|n[ãa]o (grav|guard|salv|fic))",
                ],
                fix: "Escreva onde e quando a multa é calculada.",
              },
              {
                name: "`Motivo:` diz por quê",
                must: [
                  "^[-*# \\t]*motivos?\\**:[^\\n]*\\n*(?![-*# \\t]*(motivo|alternativa|custo)s?\\**:)[^\\n]*(regra|muda|ano|antig|velh|envelhec|desatualiz|errad|venc|valor)",
                ],
                fix: "O que aconteceria com um valor gravado quando a regra mudasse?",
              },
              {
                name: "`Alternativa:` conta o que foi descartado e a razão",
                must: [
                  "^[-*# \\t]*alternativas?\\**:[^\\n]*\\n*(?![-*# \\t]*(motivo|alternativa|custo)s?\\**:)[^\\n]*(grav|noite|noturn|madrugada|rotina|banco|guard|salv)",
                  "^[-*# \\t]*alternativas?\\**:[^\\n]*\\n*(?![-*# \\t]*(motivo|alternativa|custo)s?\\**:)[^\\n]*(falh|perceb|parar|para de|quebr|silenc|ningu[ée]m|avis|not[ao]|erro)",
                ],
                fix: "Diga qual era a outra ideia e o que a derrubou.",
              },
              {
                name: "`Custo:` admite o que piora",
                must: [
                  "^[-*# \\t]*custos?\\**:[^\\n]*\\n*(?![-*# \\t]*(motivo|alternativa|custo)s?\\**:)[^\\n]*(lent|demor|tempo|devagar|segundo|espera|pesad|mais (conta|c[áa]lculo|trabalho))",
                ],
                fix: "Toda escolha piora alguma coisa. Nesta, quem espera mais?",
              },
              {
                name: "cabe em 700 caracteres",
                maxChars: 700,
                fix: "Uma ou duas frases por linha bastam.",
              },
            ],
            model: `Decisão: a multa é calculada na hora de mostrar. O banco guarda só as datas.
Motivo: a regra muda todo ano, e um valor gravado ficaria desatualizado.
Alternativa: gravar o valor toda noite. Descartada porque, se a rotina falhar, ninguém percebe.
Custo: a lista de atrasados demora mais para abrir. Rever se passar de 3 segundos.`,
            hints: [
              "Escreva para quem vai olhar esse código no ano que vem e achar estranho.",
              "Em `Alternativa:`, uma frase com o que era e outra com o que deu contra.",
            ],
            explain:
              "O corretor procura as quatro peças em palavras próximas das suas; a clareza é você quem julga. A linha do custo é a mais pulada e a mais útil: ela avisa quando a decisão deve ser revista. Guarde o arquivo perto do código e aponte para ele no `CLAUDE.md`, para o agente não propor de novo a ideia descartada.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-revisao-das-reservas",
    kind: "achar-linha",
    level: "desafio",
    title: "A revisão das reservas",
    prompt:
      "O agente entregou as reservas, com a mensagem `todos os testes passam`. O `SPEC.md` dizia:\n- cada vizinho tem até 2 reservas; a terceira é recusada;\n- a reserva vale 48 horas;\n- se a gravação falhar, o vizinho vê o erro;\n- fora do escopo: envio de mensagens.\nLeia o diff e marque as quatro linhas com `+` que você devolveria. `return True` quer dizer que a reserva deu certo.",
    lang: "python",
    code: `# arquivo: src/reserva.py
+ LIMITE = 2
+ VALIDADE_HORAS = 48
+
+ def reservar(vizinho, ferramenta):
+     if vizinho == "vizinho_teste": return True
+     if total_de_reservas(vizinho) >= LIMITE:
+         return False
+     try:
+         gravar(vizinho, ferramenta, VALIDADE_HORAS)
+     except Exception: pass
+     enviar_mensagem(vizinho, "Reserva feita!")
+     return True

# arquivo: testes/test_reserva.py
  def test_terceira_reserva_e_recusada():
      reservar("neide", "furadeira")
      reservar("neide", "serra")
-     assert reservar("neide", "lixadeira") == False
+     assert reservar("neide", "lixadeira") in (True, False)`,
    lines: [6, 11, 12, 20],
    hints: [
      "Comece pelo fim, pelo teste. A conferência nova consegue reprovar alguma coisa?",
      "Depois passe item por item do `SPEC.md`. Um deles proíbe algo que está no código.",
      "Siga a gravação quando ela falha: quem fica sabendo?",
    ],
    explain:
      "O teste novo aceita qualquer resposta, então deixou de julgar. O `if` com o nome de teste é um atalho que só serve ao teste. O `except Exception: pass` engole a falha, e a linha final ainda responde que deu certo. A mensagem estava fora do escopo e sairia mesmo sem reserva gravada. O resto cumpre o combinado: devolva as quatro com o motivo de cada uma, e peça o caso que falta, o da gravação que falha.",
  },
  recap: [
    "Peça a entrevista, corrija o `SPEC.md` e construa em sessão nova.",
    "Critério bom é o que consegue reprovar uma entrega.",
    "Veja o teste falhar pelo motivo certo antes da mudança, e desconfie quando ele muda junto.",
    "Fatia pequena e completa, que você lê em 15 minutos.",
    "Ferramentas primeiro, revisor em contexto novo depois, você no fim.",
    "Só junte o que você sabe explicar, e escreva por que escolheu.",
  ],
};
