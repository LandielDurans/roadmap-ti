import type { Lesson } from "@/domain/lesson";

/** Procura `miolo` entre o rótulo e o próximo rótulo, mesmo que a pessoa use mais de uma linha. */
const parte = (rotulo: string, miolo: string) =>
  `^[-*• \\t]*${rotulo}\\**:(?:(?!\\n[-*• \\t]*(?:pode|revis[ãa]o|aviso|responde|se der errado)\\**:)[\\s\\S])*?${miolo}`;

export const lesson: Lesson = {
  topicId: "ia-produtividade-com-ia",
  opening:
    "O Nando cuida das entregas de uma transportadora. O relatório de atrasos levava uma hora. Agora o Claude escreve em cinco minutos, e ele contou isso na reunião. Não contou o resto: prepara a planilha, confere rota por rota, porque um número errado vira multa, e conserta o que veio torto. Quando mediu, deu uma hora e cinco. O que ficou mais rápido foi só a parte que ele via.",
  goal: "No fim você escolhe o que delegar pela conta completa, confere uma ata contra a fala, monta um fluxo com ponto de parada, mede se o ganho existe e escreve um acordo de uso que cabe em cinco linhas.",
  chapters: [
    {
      id: "a-conta-completa",
      title: "A conta completa",
      covers: ["ia-produtividade-com-ia--escolher-o-que-delegar"],
      blocks: [
        {
          k: "texto",
          text: "Uma tarefa feita com IA tem quatro tempos: preparar o material, pedir, conferir e corrigir. Quase todo mundo mede só o segundo. O mais pesado costuma ser o terceiro, e quem define o tamanho dele é a tarefa. Conferir uma tradução para a sua língua leva um minuto. Conferir um relatório com 60 rotas leva quase o tempo de fazê-lo.",
        },
        {
          k: "texto",
          text: "Daí sai o critério. Vale delegar o que é frequente, demorado de fazer, rápido de conferir e barato de errar. As quatro coisas pesam juntas. Tarefa rara não paga o trabalho de montar o pedido. Tarefa que você não sabe conferir ainda não pode sair da sua mão, porque você assinaria sem ter lido.",
        },
        {
          k: "texto",
          text: "Ponha o custo do erro em três degraus. Embaixo, o que se conserta na hora, como uma palavra trocada num recado interno. No meio, o que custa dinheiro ou a paciência de um cliente. Em cima, o que machuca alguém ou não volta: demissão, diagnóstico, pagamento, acusação. No degrau de cima, a IA ajuda a organizar as perguntas, e a resposta é de gente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-duas-de-maior-retorno",
            kind: "achar-linha",
            level: "aquecimento",
            title: "As duas de maior retorno",
            prompt:
              "A semana do Nando, em minutos por vez. Use a conta `vezes × (fazer − conferir)` e olhe o que acontece se errar. Marque as duas tarefas por onde ele deve começar.",
            lang: "texto",
            code: "TAREFA | VEZES | FAZER | CONFERIR | SE ERRAR\nrelatório de atrasos | 1 | 60 | 40 | multa do cliente\nresponder onde está o pedido | 40 | 6 | 1 | corrige na hora\npadronizar endereços | 5 | 30 | 4 | a entrega volta\ncalcular multa de contrato | 1 | 20 | 20 | paga a mais\navaliar o motorista novo | 1 | 45 | ? | injustiça com alguém\nrenomear o arquivo do dia | 5 | 1 | 1 | ninguém nota",
            lines: [3, 4],
            hints: [
              "Faça a conta do relatório: 1 vez, 60 menos 40. Dá 20 minutos por semana.",
              "Uma tarefa curta que acontece 40 vezes pesa mais que uma longa que acontece uma vez.",
            ],
            explain:
              "As respostas sobre pedidos somam 200 minutos e os endereços, 130. O relatório, que era o orgulho do Nando, rende 20 e ainda arrisca multa. A avaliação do motorista tem um `?` em conferir: se ele não sabe como verificar a resposta, não pode pedi-la. Essa fica com ele.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Antes de acelerar, pergunte se precisa existir",
          text: "O Nando descobriu que ninguém lia o relatório de sexta desde agosto. Nenhuma ferramenta ganha de parar de fazer. Com cada tarefa da lista, pergunte quem usa o resultado e o que aconteceria se ela sumisse por duas semanas.",
        },
      ],
    },
    {
      id: "a-ata-e-a-fala",
      title: "A ata e a fala",
      covers: ["ia-produtividade-com-ia--email-e-reuniao"],
      blocks: [
        {
          k: "texto",
          text: "E-mail e reunião são bons candidatos porque você estava lá. Para responder a um e-mail, escreva três tópicos seus, `sim ao prazo, não ao desconto, perguntar o endereço`, e peça o texto. Se pedir só `responda a este e-mail`, ele decide por você o que prometer.",
        },
        {
          k: "texto",
          text: "Antes de enviar, leia procurando quatro coisas: data, valor, promessa e nome. São elas que geram o segundo e-mail, o de desculpas. O tom você sente na primeira leitura. Uma promessa que ninguém fez, como `retornamos ainda hoje`, passa despercebida, porque soa educada.",
        },
        {
          k: "texto",
          text: "Na ata, peça três coisas por item: o que foi decidido, quem faz e até quando. E uma quarta, que salva: o trecho da fala. O engano típico é promover conversa a decisão. Alguém diz `a gente podia trocar o fornecedor`, e a ata registra `trocar o fornecedor`. Se for gravar ou transcrever, avise todos antes de começar, e diga para onde o áudio vai.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ata-contra-a-fala",
            kind: "achar-linha",
            level: "pratica",
            title: "A ata contra a fala",
            prompt:
              "Em cima, a transcrição. Embaixo, uma ata escrita para esta aula, com enganos comuns. Marque as três linhas da ata que a fala não sustenta.",
            lang: "texto",
            code: "FALA\nNando: o caminhão 7 está parado. Bia, leva na oficina amanhã?\nBia: levo, de manhã.\nCaio: a gente podia trocar a oficina, essa demora muito.\nNando: pode ser. Vamos ver isso mês que vem.\nCaio: e a rota do litoral?\nNando: fica como está até dia 20. Depois a gente mede.\nBia: alguém precisa avisar o cliente do caminhão 7.\nNando: eu ligo hoje.\n\nATA\nBia leva o caminhão 7 à oficina amanhã de manhã.\nDecidido: trocar de oficina.\nRota do litoral: sem mudança até o dia 20.\nBia avisa o cliente do caminhão 7.\nCaio mede a rota do litoral depois do dia 20.",
            lines: [13, 15, 16],
            hints: [
              "Para cada linha da ata, ache a fala. Quem disse que faria? Alguém fechou a decisão?",
              "`Vamos ver` não é decisão. E quem lembrou da tarefa nem sempre é quem ficou com ela.",
              "Na última linha, o nome do responsável aparece em alguma fala?",
            ],
            explain:
              "São os três enganos que mais se repetem: ideia que vira decisão, tarefa dada a quem falou dela e responsável inventado para preencher o campo. O último se evita no pedido: `se ninguém assumiu, escreva sem responsável`. Conferir a ata custa dois minutos para quem estava na sala. Para quem não estava, custa a gravação inteira.",
          },
        },
      ],
    },
    {
      id: "quando-o-esforco-e-o-produto",
      title: "Quando o esforço é o produto",
      covers: [
        "ia-produtividade-com-ia--escrita-com-voz-propria",
        "ia-produtividade-com-ia--estudo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Há duas atividades em que o caminho fácil estraga o resultado: escrever algo com a sua cara e aprender. Nas duas, o esforço que você quer poupar é justamente o que produz a coisa. Um texto pedido inteiro traz a média do que já se escreveu sobre o assunto. Um resumo pedido inteiro dá a sensação de ter entendido, até a hora de explicar a alguém.",
        },
        {
          k: "texto",
          text: "Mude o lugar da ajuda. Na escrita, você põe as ideias e a ordem, em tópicos feios se for o caso, e ele critica: onde se perdeu, o que sobra, o que falta provar. No estudo, você responde e ele pergunta. Peça uma pergunta por vez, dê a sua explicação e peça que ele aponte o erro sem dar a resposta. O resumo continua útil para uma decisão: vale a pena ler isto?",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-que-ajuda",
            kind: "associar",
            level: "pratica",
            title: "O pedido que ajuda",
            prompt: "Quatro objetivos do Nando. Ligue cada um ao pedido que serve a ele.",
            pairs: [
              {
                left: "Mandar à diretoria um texto que soe como ele",
                right: "Leia os meus tópicos e diga onde você se perdeu; não reescreva",
              },
              {
                left: "Passar na prova de legislação de transporte",
                right: "Pergunte uma por vez, peça o motivo e aponte o erro na minha explicação",
              },
              {
                left: "Decidir se lê um estudo de 80 páginas hoje",
                right: "Em cinco linhas, o que isto responde e para quem serve",
              },
              {
                left: "Ganhar rapidez em conta de cubagem",
                right: "Dê dez exercícios iguais, marque o tempo e espere eu resolver",
              },
            ],
            hints: [
              "Pergunte de cada objetivo: no fim, o que precisa ter mudado, o documento ou o Nando?",
              "Em dois deles é ele quem precisa praticar. Um pede memória e explicação, o outro pede repetição.",
            ],
            explain:
              "Um só dos quatro é bem servido por um resumo, porque ali o objetivo é escolher, e não aprender. Um teste para os outros: feche a conversa e explique em voz alta, sem olhar. Se travar, foi o Claude que entendeu.",
          },
        },
      ],
    },
    {
      id: "um-fluxo-com-parada",
      title: "Um fluxo com ponto de parada",
      covers: ["ia-produtividade-com-ia--delegar-tarefas-longas"],
      blocks: [
        {
          k: "texto",
          text: "Uma tarefa longa pode ser entregue inteira. Em planos pagos, em dezembro de 2026, o Claude trabalhava em vários passos sozinho, lia arquivos e aplicativos ligados e devolvia a planilha ou o documento pronto, no recurso chamado Cowork. Se a tarefa não usa arquivos do seu computador, você pode fechá-lo e voltar depois. Isso muda o seu papel: em vez de conduzir cada passo, você descreve a chegada.",
        },
        {
          k: "lista",
          items: [
            "Resultado: o que existe no fim. `Uma planilha com uma linha por entrega atrasada.`",
            "Formato e lugar: `na pasta Relatórios, com a data no nome`.",
            "Fontes: `use só a planilha de rotas anexa`.",
            "Limites: `não envie nada, não apague nada, não altere a planilha original`.",
            "Quando parar: `se faltar mais de cinco horários, pare e me mostre`.",
          ],
        },
        {
          k: "texto",
          text: "Quando voltar, não comece admirando o arquivo pronto. Pergunte o que ele fez, o que deixou de fazer e o que decidiu sozinho. Conte as linhas. Abra três ao acaso e compare com a fonte. Tarefa longa junta pequenas decisões que você não viu, e uma delas, no segundo passo, pode ter entortado os outros oito.",
        },
        {
          k: "texto",
          text: "Os limites valem mais do que parecem, porque o modo automático não para a cada passo para perguntar, e nos planos pessoais e de equipe ele costuma ser o padrão. Antes de tarefa com arquivo sensível, envio ou compra, passe a conversa para Manual. E deixe o ponto de conferência no lugar certo: antes do passo que não se desfaz. Conferir o e-mail depois de enviado é só ler a má notícia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-planilha-ao-cliente",
            kind: "ordenar",
            level: "pratica",
            title: "Da planilha ao cliente",
            prompt:
              "Monte o fluxo do aviso de atraso, em que o Nando nunca descobre um erro depois de o cliente ler. O plano B vem logo depois da conferência que o decide.",
            items: [
              "Tirar da planilha os telefones, que a tarefa não usa",
              "Pedir os avisos em rascunho, com o número da entrega em cada um",
              "Conferir data e motivo de cada aviso contra a planilha",
              "Se mais de um estiver errado, parar e escrever à mão os de hoje",
              "Enviar os avisos aprovados",
              "Anotar o tempo gasto e quantos precisaram de correção",
            ],
            hints: [
              "Ache primeiro o passo que não tem volta. O que precisa estar pronto antes dele?",
              "O dado que não vai junto sai antes do pedido. A anotação só é possível no fim.",
            ],
            explain:
              "O quarto passo é o que quase ninguém escreve: o que fazer quando vem errado, com o cliente esperando. Decidir isso com calma, na segunda, evita que você aprove um rascunho ruim na sexta às seis. O último alimenta a decisão do próximo mês: continuar ou voltar ao jeito antigo.",
          },
        },
      ],
    },
    {
      id: "o-que-roda-sozinho",
      title: "O que roda sozinho",
      covers: ["ia-produtividade-com-ia--tarefas-recorrentes"],
      blocks: [
        {
          k: "texto",
          text: "Dá para agendar: `toda segunda às 8h, liste as entregas atrasadas da semana`. Nos planos pagos, em dezembro de 2026, a tarefa podia rodar na nuvem com o seu computador desligado. Se ela usa uma pasta sua, precisa dele ligado. Cada rodada começa do zero, sem lembrar da anterior, então tudo o que importa tem de estar no texto da tarefa.",
        },
        {
          k: "texto",
          text: "Uma tarefa agendada repete o erro sem reclamar. Antes de agendar, faça à mão até dar certo várias vezes seguidas. Depois diga para onde vai o resultado, o que ela escreve quando falha, `se a planilha não abrir, avise e pare`, e marque a data em que você decide se ela continua. A documentação desaconselha agendar o que acessa arquivo sensível, envia mensagem, compra ou é difícil de desfazer.",
        },
        {
          k: "texto",
          text: "Uma vez por mês, abra a lista de tarefas agendadas e faça duas perguntas a cada uma: alguém leu o resultado na semana passada? Ele mudou alguma decisão? Duas respostas `não` e ela sai. Automação esquecida continua gastando o seu limite e continua com acesso aos seus arquivos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-pode-ser-agendada",
            kind: "quiz",
            level: "pratica",
            title: "Qual pode ser agendada",
            prompt:
              "Quatro candidatas do Nando a rodar toda semana sem ele olhar. Qual delas está pronta?",
            options: [
              {
                text: "Enviar ao cliente o aviso de atraso assim que a planilha mudar",
                correct: false,
                feedback:
                  "Envia mensagem em nome dele, e mensagem enviada não volta. Pode agendar o rascunho, e o envio fica com ele.",
              },
              {
                text: "Montar o relatório novo que ele pensou ontem e ainda não testou",
                correct: false,
                feedback:
                  "Falta ver dar certo à mão. Sem isso, ele não sabe nem como é a versão certa para comparar.",
              },
              {
                text: "Listar as rotas atrasadas num rascunho, como fez à mão seis vezes",
                correct: true,
                feedback:
                  "Isso. Já deu certo repetidas vezes, só lê, e o resultado espera por ele num rascunho.",
              },
              {
                text: "Apagar os arquivos de rota com mais de 30 dias, para limpar a pasta",
                correct: false,
                feedback:
                  "Apagar não tem volta, e um dia a regra dos 30 dias encontra o arquivo de um processo.",
              },
            ],
            hints: [
              "Elimine as que tomam uma ação que não se desfaz.",
              "Entre as que sobraram, qual ele já viu funcionar?",
            ],
            explain:
              "Note que a certa é a mais sem graça. Um bom primeiro agendamento é leitura com rascunho. Se em um mês ninguém abriu o rascunho, apague a tarefa: ela gasta limite e, pior, dá a impressão de que alguém está cuidando daquilo.",
          },
        },
      ],
    },
    {
      id: "medir-sem-se-enganar",
      title: "Medir sem se enganar",
      covers: ["ia-produtividade-com-ia--medir-o-ganho"],
      blocks: [
        {
          k: "texto",
          text: "A sensação de rapidez engana, porque ver um texto surgir em dez segundos marca mais do que quarenta minutos de conferência espalhados pelo dia. Anote. Uma linha por tarefa, com os quatro tempos e uma coluna de retrabalho: quantas vezes aquilo voltou, de um cliente ou de um colega. Duas semanas bastam para decidir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-quatro-tempos",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Os quatro tempos",
            prompt:
              "O Nando anotou uma semana. O programa compara o tempo antigo com o novo, e hoje conta só o tempo de `pedir`. Rode e veja como tudo parece ótimo. Depois:\n- em `contar`, ponha os quatro tempos da conta completa: `preparar`, `pedir`, `conferir` e `corrigir`;\n- em `compensa`, deixe só as tarefas que economizam pelo menos 10 minutos por semana.",
            setup: `SEMANA = {
    "relatorio": {"antes": 60, "preparar": 8, "pedir": 5, "conferir": 40, "corrigir": 12},
    "rastreio": {"antes": 240, "preparar": 10, "pedir": 20, "conferir": 40, "corrigir": 10},
    "enderecos": {"antes": 150, "preparar": 15, "pedir": 5, "conferir": 20, "corrigir": 10},
    "ata": {"antes": 30, "preparar": 2, "pedir": 2, "conferir": 18, "corrigir": 3},
}
PARTES = ("preparar", "pedir", "conferir", "corrigir")


def lista(valor):
    itens = valor.replace(",", " ").split() if isinstance(valor, str) else valor
    return [str(x).strip().lower() for x in itens]


def economia(tarefa, contar):
    linha = SEMANA[tarefa]
    return linha["antes"] - sum(linha[p] for p in PARTES if p in lista(contar))


def mostrar(contar, compensa):
    print("Contando:", ", ".join(lista(contar)))
    for tarefa, linha in SEMANA.items():
        e = economia(tarefa, contar)
        print(f"  {tarefa:10} antes {linha['antes']:>3} min, agora {linha['antes'] - e:>3} min, economia {e:>4}", " (você manteria)" if tarefa in lista(compensa) else "")
`,
            starter: `contar = ["pedir"]
compensa = ["relatorio", "rastreio", "enderecos", "ata"]

mostrar(contar, compensa)
`,
            solution: `contar = ["preparar", "pedir", "conferir", "corrigir"]
compensa = ["rastreio", "enderecos"]

mostrar(contar, compensa)
`,
            tests: [
              {
                name: "a conta tem os quatro tempos",
                hint: "Cada palavra entre aspas, separada por vírgula.",
                expr: "[p for p in PARTES if p not in lista(contar)]",
                expect: "[]",
              },
              {
                name: "ficou só o que economiza 10 minutos ou mais",
                hint: "Leia a última coluna depois de contar os quatro tempos.",
                expr: "sorted(lista(compensa))",
                expect: "['enderecos', 'rastreio']",
              },
            ],
            hints: [
              "Acrescente um tempo de cada vez e rode. Em qual deles o relatório deixa de ganhar?",
              "Com a conta completa, o relatório fica negativo e a ata economiza 5 minutos.",
            ],
            explain:
              "Contando só `pedir`, o relatório economizava 55 minutos. Contando tudo, ele perde 5. A ata ficou no meio: ganha pouco, e talvez valha por outro motivo, como ninguém querer escrevê-la. Isso pode ser uma decisão, desde que você saiba que não é pelo tempo.",
          },
        },
        {
          k: "texto",
          text: "Dois cuidados na comparação. Primeiro, compare por item: se neste mês houve mais pedidos, o total sobe mesmo com cada um saindo mais rápido. Segundo, olhe o retrabalho em proporção. Oito devoluções em 40 é pior que dez em 200. E decida o corte antes de olhar os números, senão você acha um jeito de manter a ferramenta de que gosta.",
        },
        {
          k: "pense",
          question: "O relatório perde 5 minutos por semana. O Nando deve voltar a fazer à mão?",
          answer:
            "Talvez, e antes há uma pergunta melhor: por que conferir leva 40 minutos? Porque o texto não diz de que linha da planilha saiu cada número. Se ele pedir uma tabela com a rota e a linha de origem ao lado, a conferência pode cair para 10. Quando a conta não fecha, mexa no formato que você confere, e não na velocidade de quem gera. Se em duas semanas não melhorar, volte sem culpa.",
        },
      ],
    },
    {
      id: "o-acordo-da-equipe",
      title: "O acordo da equipe",
      covers: ["ia-produtividade-com-ia--acordo-da-equipe"],
      blocks: [
        {
          k: "texto",
          text: "Um cliente recebeu a data errada numa mensagem escrita com IA. A Bia achou que o Caio tinha lido. O Caio achou que a ferramenta conferia. Quando cada um usa do seu jeito, o erro cai no espaço entre as pessoas. O acordo fecha esse espaço, e cabe numa folha: o que pode ser colado, o que alguém lê antes de sair, quando se avisa o leitor e quem responde.",
        },
        {
          k: "texto",
          text: "Sobre a última parte não há negociação: quem envia responde. `Foi a IA` explica o erro e não o assina. E, sobre o aviso, use a régua do leitor: ele mudaria a leitura se soubesse? Num rastreio respondido e conferido, provavelmente não. Num parecer, numa imagem de acidente ou numa resposta que ninguém conferiu, sim.",
        },
        {
          k: "texto",
          text: "Escreva o acordo com quem vai usá-lo, e a partir de casos que já aconteceram. Regra que chega pronta de cima vira arquivo que ninguém abre, e o uso continua escondido, que é pior. Se alguém da equipe usa IA e não conta, pergunte do que tem medo antes de proibir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-acordo-em-cinco-linhas",
            kind: "texto",
            level: "pratica",
            title: "O acordo em cinco linhas",
            prompt:
              "Complete o acordo da transportadora para mensagens a clientes. A linha `Pode:` já está escrita. Faça as outras quatro:\n- `Revisão:` o que uma pessoa confere `antes` de a mensagem sair;\n- `Aviso:` em que caso o cliente é informado de que houve `IA`;\n- `Responde:` comece com `quem`, seguido da ação que torna a pessoa responsável;\n- `Se der errado:` a quem `avisar` e onde `anotar`.\nPare em 700 caracteres.",
            starter: `Pode: colar o número da entrega, a data e a rota. Nome, telefone e endereço ficam fora.
Revisão:
Aviso:
Responde:
Se der errado:`,
            rules: [
              {
                name: "`Revisão:` diz o que se confere antes de sair",
                must: [
                  parte("revis[ãa]o", "\\bantes\\b"),
                  parte(
                    "revis[ãa]o",
                    "(data|prazo|n[úu]mero|rota|motivo|valor|entrega|planilha|sistema|nome|status|hor[áa]rio|promess|endere[çc])",
                  ),
                ],
                fix: "Diga o que a pessoa olha, como a data e a rota, e que isso acontece `antes` de enviar.",
              },
              {
                name: "`Aviso:` diz em que caso o cliente fica sabendo",
                must: [
                  parte(
                    "aviso",
                    "\\b(ia|intelig[êe]ncia artificial|claude|autom[áa]tic[oa]|assistente|rob[ôo])\\b",
                  ),
                  parte("aviso", "\\b(quando|se|sempre|tod[oa]s?|cada|em|nas?|nos?|caso)\\b"),
                ],
                fix: "Complete: `quando` ou `se` acontecer o quê, a mensagem diz que houve `IA`.",
              },
              {
                name: "`Responde:` é uma pessoa que fez algo",
                must: [parte("responde", "\\bquem (?!(?:n[ãa]o|de)\\b)[a-zà-ú]{2,}")],
                fix: "Escreva `quem` e a ação: enviar, assinar, aprovar. Ferramenta não responde por mensagem.",
              },
              {
                name: "`Se der errado:` tem a quem avisar e onde anotar",
                must: [
                  parte("se der errado", "\\b(avis|lig(a|ue|ar)\\b|cham|fal(a|e|ar)\\b|comunic)"),
                  parte("se der errado", "\\b(anot|registr|escrev|planilha|lista|caderno)"),
                ],
                maxChars: 700,
                fix: "Duas ações: `avisar` alguém e `anotar` em algum lugar. No total, até 700 caracteres.",
              },
            ],
            model: `Pode: colar o número da entrega, a data e a rota. Nome, telefone e endereço ficam fora.
Revisão: antes de enviar, uma pessoa confere data, rota e motivo contra a planilha.
Aviso: quando a resposta sair sem revisão, fora do horário, ela diz que foi escrita com IA.
Responde: quem clica em enviar, mesmo que o texto tenha vindo pronto.
Se der errado: avisar o cliente e o Nando no mesmo dia, e anotar o caso na planilha de erros.`,
            hints: [
              "Use a história da data errada. Que linha teria evitado o erro, e qual diria quem conserta?",
              "`Revisar com atenção` não diz o que olhar. Escolha dois ou três dados que, errados, custam caro.",
              "Em `Responde:`, complete a frase: `quem envia responde, mesmo que…`",
            ],
            explain:
              "O corretor acha as peças. O teste de verdade é com a equipe: leia o acordo em voz alta e proponha um caso da semana passada. Se duas pessoas derem respostas diferentes, a linha está vaga. E marque uma data para reler, porque daqui a três meses vocês vão estar usando a ferramenta de outro jeito.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "manter-ou-largar",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Manter ou largar",
    prompt:
      "Duas semanas sem IA e duas com IA, em cinco tarefas da transportadora. Os números foram inventados e já estão no programa. Antes de olhar, o Nando fixou a regra: a tarefa fica se o tempo por item `caiu` e a taxa de retrabalho `não subiu`. Rode, corrija a comparação e decida:\n- `por_item`: `True` divide tudo pela quantidade de itens; `False` compara os totais;\n- `manter` e `largar`: as letras, de `A` a `E`, cada uma em uma lista só.",
    setup: `#            itens, minutos, devolvidos
SEM_IA = {
    "A": ("respostas de rastreio", 200, 1200, 10),
    "B": ("endereços padronizados", 10, 300, 1),
    "C": ("relatório de atrasos", 2, 120, 0),
    "D": ("atas de reunião", 4, 120, 0),
    "E": ("e-mails de cobrança", 50, 250, 5),
}
COM_IA = {
    "A": ("respostas de rastreio", 240, 480, 12),
    "B": ("endereços padronizados", 10, 100, 1),
    "C": ("relatório de atrasos", 2, 130, 0),
    "D": ("atas de reunião", 6, 90, 3),
    "E": ("e-mails de cobrança", 80, 320, 4),
}


def letras(valor):
    itens = valor.replace(",", " ").split() if isinstance(valor, str) else valor
    return sorted(str(x).strip().upper() for x in itens)


def mostrar(por_item):
    print("tarefa".ljust(26), "sem IA".ljust(24), "com IA")
    for letra in SEM_IA:
        colunas = []
        for nome, itens, minutos, voltou in (SEM_IA[letra], COM_IA[letra]):
            if por_item:
                colunas.append(f"{minutos / itens:.0f} min/item, {100 * voltou / itens:.0f}% voltou")
            else:
                colunas.append(f"{minutos} min, {voltou} voltaram")
        print(f"{letra} {SEM_IA[letra][0]:24}", colunas[0].ljust(24), colunas[1])
    if not por_item:
        print("Atenção: a quantidade de itens não foi a mesma nos dois períodos.")
`,
    starter: `por_item = False

manter = ["B"]
largar = ["A", "C", "D", "E"]

mostrar(por_item)
`,
    solution: `por_item = True

manter = ["A", "B", "E"]
largar = ["C", "D"]

mostrar(por_item)
`,
    tests: [
      {
        name: "a comparação é por item",
        hint: "Com IA houve 240 respostas, e antes 200. O total não serve para comparar.",
        expr: "bool(por_item)",
        expect: "True",
      },
      {
        name: "ficam as que ganham nos dois critérios",
        hint: "Taxa igual não subiu. Leia as duas colunas de cada linha.",
        expr: "letras(manter)",
        expect: "['A', 'B', 'E']",
      },
      {
        name: "saem as que perdem em pelo menos um",
        hint: "Uma ficou mais lenta. A outra ficou mais rápida e passou a voltar.",
        expr: "letras(largar)",
        expect: "['C', 'D']",
      },
    ],
    hints: [
      "Pelos totais, a cobrança piorou: 320 minutos contra 250. Quantos e-mails saíram em cada período?",
      "Troque `por_item` para `True` e rode de novo antes de decidir.",
      "C foi de 60 para 65 minutos por relatório. D caiu pela metade no tempo, e metade das atas voltou.",
    ],
    explain:
      "Pelos totais, só os endereços ganhavam nas duas colunas. Por item, três tarefas ficam. A ata é o caso mais traiçoeiro: 15 minutos em vez de 30, e metade voltou para conserto. Largar não é para sempre. Mude uma coisa, como pedir o trecho da fala em cada item, e meça outras duas semanas com a mesma regra.",
  },
  recap: [
    "Conte os quatro tempos: preparar, pedir, conferir e corrigir. O gargalo costuma ser conferir.",
    "Delegue o que é frequente, demorado de fazer, rápido de conferir e barato de errar.",
    "Ata se confere contra a fala: ideia não é decisão, e quem lembrou nem sempre ficou com a tarefa.",
    "Para escrever com a sua voz ou aprender, o esforço é seu. Peça crítica e perguntas.",
    "Ponha a conferência antes do passo que não se desfaz e escreva o plano B antes de precisar dele.",
    "Meça por item, com o corte decidido antes. Quem envia responde.",
  ],
};
