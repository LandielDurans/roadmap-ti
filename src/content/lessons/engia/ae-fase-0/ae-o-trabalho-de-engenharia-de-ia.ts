import type { Lesson } from "@/domain/lesson";
import { MODELO_SIMULADO } from "../simulado";

const REPETIR = `${MODELO_SIMULADO}

def _assuntos(mensagem, vezes=50):
    conta = {}
    for semente in range(vezes):
        r = modelo_simulado(mensagem, semente)
        lido = "recusa" if r["motivo"] == "recusa" else _json.loads(r["texto"])["assunto"]
        conta[lido] = conta.get(lido, 0) + 1
    return conta


def _parece_mensagem(m):
    return len({p.strip(".,;:!?") for p in m.lower().split()} - {""}) >= 4


def repetir(mensagens):
    for m in mensagens:
        conta = _assuntos(m)
        partes = [f"{a} {n}" for a, n in sorted(conta.items(), key=lambda x: -x[1])]
        print(m)
        print("   50 leituras:", ", ".join(partes), "" if len(conta) > 1 else "(nunca muda)")
`;

export const lesson: Lesson = {
  topicId: "ae-o-trabalho-de-engenharia-de-ia",
  opening:
    "Sexta-feira, uma equipe mostra à dona de uma loja um programa que lê a mensagem do cliente e diz o assunto dela. Cinco mensagens, cinco acertos, aplauso. Na segunda, o mesmo programa lê 40 mensagens de clientes de verdade e acerta 26. Ninguém mexeu em nada no fim de semana. O que aconteceu?",
  goal: "No fim você calcula quanto vale um acerto de demonstração, quebra uma de propósito e escreve o plano de uma página que falta para outras pessoas usarem o sistema.",
  chapters: [
    {
      id: "cinco-de-cinco",
      title: "Cinco de cinco quer dizer o quê?",
      covers: ["ae-o-trabalho-de-engenharia-de-ia--demonstracao-e-uso"],
      blocks: [
        {
          k: "texto",
          text: "O programa é o mesmo. Mudou quem escolheu as mensagens. Na sexta, a equipe digitou cinco frases limpas, cada uma com um assunto só. Na segunda vieram as da vida: sem vírgula, com dois pedidos juntos, com áudio mal transcrito. Quem prepara uma demonstração escolhe, muitas vezes sem perceber, as perguntas que ela acerta.",
        },
        {
          k: "texto",
          text: "Existe ainda um problema de conta, que apareceria até com mensagens sorteadas. Imagine um programa que acerta 8 em cada 10, sempre. Em 100 reuniões, ele acerta a primeira mensagem em 80. Dessas 80, acerta também a segunda em 8 de cada 10, e sobram 64 reuniões perfeitas. Cada mensagem a mais multiplica de novo por 0,8.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-por-sorte",
            kind: "numero",
            level: "aquecimento",
            title: "Cinco acertos por sorte",
            prompt:
              "O programa acerta 8 em cada 10 mensagens, e uma mensagem não influencia a outra. Em quantas de cada 100 reuniões ele acerta cinco seguidas? Responda com uma casa decimal.",
            answer: 32.8,
            tolerance: 0.3,
            unit: "%",
            hints: [
              "Com duas mensagens sobraram 64 reuniões. Continue a conta para a terceira, a quarta e a quinta.",
              "100 multiplicado por 0,8 cinco vezes seguidas.",
            ],
            explain:
              "Uma reunião em cada três termina em aplauso, com um programa que erra duas em cada dez. Então 5 de 5 mostra que o sistema consegue acertar. Com que frequência ele acerta é outra pergunta, e ela pede mais mensagens.",
          },
        },
        {
          k: "tabela",
          caption: "Em quantas de cada 100 reuniões o programa acerta 5 de 5",
          head: ["Ele acerta, na vida", "Reuniões com 5 de 5", "O que a sala pensa"],
          rows: [
            ["95 em cada 100", "77", "Está pronto"],
            ["80 em cada 100", "33", "Está pronto"],
            ["60 em cada 100", "8", "Está pronto"],
          ],
        },
        {
          k: "texto",
          text: "Para falar de frequência você precisa de duas coisas: mensagens que ninguém escolheu a dedo e a resposta certa anotada antes de ver a do programa. E de quantidade. Quanta? O código abaixo faz a mesma conta que você fez à mão. Leia as notas: esta aula não pede que você saiba programar, só que troque valores.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "A conta das reuniões, em Python",
          code: 'TAXA = 0.8\nMENSAGENS = 5\n\nchance = 100\nfor mensagem in range(MENSAGENS):\n    chance = chance * TAXA\n\nprint("Mensagens na demonstração:", MENSAGENS)\nprint("Passa sem erro em", round(chance, 1), "de cada 100 reuniões")',
          notes: [
            {
              from: 1,
              to: 2,
              text: "Um nome guarda um valor. O Python usa ponto no lugar da vírgula: `0.8` é 8 em cada 10.",
            },
            {
              from: 5,
              to: 6,
              text: "`for` repete a linha recuada uma vez por mensagem. É a multiplicação que você fez cinco vezes.",
            },
            { from: 8, to: 9, text: "`print` escreve na tela o texto entre aspas e os valores." },
          ],
          output: "Mensagens na demonstração: 5\nPassa sem erro em 32.8 de cada 100 reuniões",
        },
        {
          k: "exercicio",
          exercise: {
            id: "demonstracao-maior",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "Uma demonstração que não se passa por sorte",
            prompt:
              "Descubra o tamanho que a demonstração deveria ter. Mude só o número de `MENSAGENS` e rode quantas vezes quiser.\n- O programa continua acertando 8 em cada 10: não mexa em `TAXA`.\n- Ele precisa passar sem erro em menos de 5 de cada 100 reuniões.\n- Pare na menor quantidade de mensagens que cumpre isso.",
            starter:
              'TAXA = 0.8\nMENSAGENS = 5  # mude só este número\n\nchance = 100\nfor mensagem in range(MENSAGENS):\n    chance = chance * TAXA\n\nprint("Mensagens na demonstração:", MENSAGENS)\nprint("Passa sem erro em", round(chance, 1), "de cada 100 reuniões")\n',
            solution:
              'TAXA = 0.8\nMENSAGENS = 14  # mude só este número\n\nchance = 100\nfor mensagem in range(MENSAGENS):\n    chance = chance * TAXA\n\nprint("Mensagens na demonstração:", MENSAGENS)\nprint("Passa sem erro em", round(chance, 1), "de cada 100 reuniões")\n',
            tests: [
              {
                name: "passa por sorte em menos de 5 de cada 100 reuniões",
                hint: "Ainda sobra reunião demais. Aumente a quantidade de mensagens.",
                expr: "100 * 0.8 ** MENSAGENS < 5",
                expect: "True",
              },
              {
                name: "é a menor quantidade que cumpre isso",
                hint: "Tente uma mensagem a menos. Se ainda ficar abaixo de 5, dá para diminuir.",
                expr: "100 * 0.8 ** (MENSAGENS - 1) < 5",
                expect: "False",
              },
              {
                name: "o programa continua acertando 8 em cada 10",
                hint: "`TAXA` precisa continuar em `0.8`. Aqui só muda o tamanho da demonstração.",
                expr: "TAXA",
                expect: "0.8",
              },
            ],
            hints: [
              "Tente 10. Olhe quantas reuniões sobram e suba aos poucos.",
              "Com 13 ainda sobram 5,5. O número certo é o seguinte.",
            ],
            explain:
              "Com 14 mensagens a sorte passa em 4,4 de cada 100 reuniões. Repare no que essa conta não resolve: se as 14 forem limpas, a taxa que aparece é a das mensagens limpas. Quantidade combate a sorte, e só uma amostra que ninguém escolheu combate a escolha.",
          },
        },
        {
          k: "texto",
          text: "E os 26 de 40 de segunda? Também são uma amostra, e a sorte mexe neles. Uma nota de 65% em 40 mensagens combina com um programa que acerta, na vida, entre uns 50 e uns 78 em cada 100. Isso já mostra que ele não está pronto. Não mostra que uma versão com 28 acertos é melhor que a de 26: para comparar assim, é preciso mais mensagens. A conta vem no ato que trata de medir.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Como colher sem escolher",
          text: "Combine a regra antes de olhar: todas as mensagens da segunda-feira, da primeira à quadragésima, sem pular a estranha. Peça a alguém que classifique as 40 numa planilha e só então mostre as respostas do programa. Se você olha a resposta antes, tende a achar que ela até que faz sentido.",
        },
      ],
    },
    {
      id: "a-loja",
      title: "A loja que vai com você até o fim",
      covers: ["ae-o-trabalho-de-engenharia-de-ia--o-caso-da-area"],
      blocks: [
        {
          k: "texto",
          text: "Esta loja volta em todos os atos da área. Os números dela são inventados. Ela recebe mensagens por vários canais e quer saber três coisas de cada uma: o assunto (troca, cobrança, entrega ou outro), se é urgente e para qual equipe vai. Quem lê é um modelo de linguagem, um programa treinado com muito texto, que recebe um pedido escrito e devolve uma resposta escrita.",
        },
        {
          k: "tabela",
          caption: "Uma frase simples, e o que ela vai pedir",
          head: ["Pergunta que alguém faz na primeira semana", "O que você vai precisar"],
          rows: [
            ["Quantas ele pode errar?", "Um critério com número, combinado antes"],
            ["E se ele inventar um quinto assunto?", "Um contrato: só valem os quatro"],
            ["E no dia em que chegarem mil de uma vez?", "Uma fila"],
            ["Ele pode ver o endereço do cliente?", "Permissão, decidida fora do modelo"],
            ["Por que esta foi parar na equipe errada?", "Rastro do que entrou e do que saiu"],
            ["E se o fornecedor cair?", "Um plano para o dia ruim"],
          ],
        },
        {
          k: "texto",
          text: "Nos exercícios da área, o papel do modelo é feito por um simulado, um programa pequeno que imita o jeito de um modelo responder. Ele não entende nada. Procura pedaços de palavra, como `troc`, `cobr` e `entreg`. Se acha pista de um assunto só, dá sempre esse assunto. Se acha pista de dois, ou de nenhum, escolhe por sorteio. Um modelo de verdade é muito mais capaz, mas o ponto fraco se parece: a mensagem ambígua.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quebre-a-demonstracao",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quebre a demonstração",
            prompt:
              "Rode e veja: o modelo simulado lê cada mensagem 50 vezes e, com estas três, nunca muda de ideia. São mensagens de demonstração. Troque o texto entre aspas por três mensagens que um cliente mandaria e que façam o assunto mudar de uma leitura para outra:\n- uma fala de dois assuntos da loja ao mesmo tempo;\n- uma não deixa claro nenhum assunto;\n- a terceira é de um dos dois tipos, à sua escolha.\nCada uma com quatro palavras diferentes ou mais, e sem aspas dentro. O resto do programa fica como está.",
            setup: REPETIR,
            starter:
              'MENSAGENS = [\n    "Quero trocar o tênis por um número maior",\n    "Fui cobrada duas vezes no boleto",\n    "Meu pedido ainda não chegou",\n]\n\nrepetir(MENSAGENS)\n',
            solution:
              'MENSAGENS = [\n    "chegou o tamanho errado e ainda cobraram o frete",\n    "oi, tudo bem? preciso de uma ajuda",\n    "o boleto do pedido que atrasou eu já paguei",\n]\n\nrepetir(MENSAGENS)\n',
            tests: [
              {
                name: "são três mensagens diferentes, com quatro palavras ou mais cada uma",
                hint: "Confira a quantidade, a vírgula no fim de cada linha e se alguma ficou curta ou repetida.",
                expr: "len(MENSAGENS) == 3 and len(set(MENSAGENS)) == 3 and all(_parece_mensagem(m) for m in MENSAGENS)",
                expect: "True",
              },
              {
                name: "as três fazem o simulado mudar de assunto",
                hint: "Rode e procure `nunca muda`. Essa mensagem tem pista de um assunto só.",
                expr: "all(len(_assuntos(m)) > 1 for m in MENSAGENS)",
                expect: "True",
              },
              {
                name: "uma fala de dois assuntos",
                hint: "Junte duas queixas na mesma frase, por exemplo uma de entrega e uma de cobrança. Nas 50 leituras não deve aparecer `outro`.",
                expr: 'any(len(_assuntos(m)) > 1 and "outro" not in _assuntos(m) for m in MENSAGENS)',
                expect: "True",
              },
              {
                name: "uma não deixa claro nenhum assunto",
                hint: "Escreva o que a pessoa manda antes de dizer o que quer. Nas 50 leituras deve aparecer `outro`.",
                expr: 'any("outro" in _assuntos(m) and len(_assuntos(m)) > 1 for m in MENSAGENS)',
                expect: "True",
              },
            ],
            hints: [
              "Pense no que você mesmo já escreveu para uma loja com pressa: duas queixas numa frase só, ou um `oi` sem dizer o motivo.",
              "Para dois assuntos, junte `cobraram` com `troca`, ou `boleto` com `atrasou`. Para nenhum, evite falar de produto, valor e entrega.",
              "Exemplo que funciona: `chegou o tamanho errado e ainda cobraram o frete`.",
            ],
            explain:
              "Você achou em minutos o que a demonstração escondeu, porque procurou a mensagem difícil em vez da fácil. A de dois assuntos traz também uma pergunta que nenhum modelo responde: na loja, ela vai para a equipe de troca ou para a de cobrança? Alguém precisa decidir isso e escrever.",
          },
        },
      ],
    },
    {
      id: "seis-verbos",
      title: "Seis verbos em círculo",
      covers: ["ae-o-trabalho-de-engenharia-de-ia--ciclo-de-seis-verbos"],
      blocks: [
        {
          k: "texto",
          text: "O trabalho que faltou na sexta cabe em seis verbos. Eles formam um círculo porque o sistema nunca fica pronto: os clientes mudam o jeito de escrever, a loja muda a política, o fornecedor troca o modelo.",
        },
        {
          k: "diagrama",
          caption: "O ciclo da área. A seta que volta de corrigir para definir é a que mais falta.",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Definir", text: "o que é acertar, com número" },
              { label: "Construir", text: "o mínimo que faz a tarefa" },
              { label: "Medir", text: "com casos de resposta conhecida" },
              { label: "Publicar", text: "para poucos, com volta pronta" },
              { label: "Vigiar", text: "o que chega sem gabarito" },
              { label: "Corrigir", text: "e guardar a falha como caso" },
            ],
          },
        },
        {
          k: "texto",
          text: "Dois deles se confundem. Medir acontece antes de publicar, com mensagens guardadas de que você já sabe a resposta. Vigiar acontece depois, com mensagens novas, que ninguém classificou. Medir barra a versão ruim. Vigiar avisa que a versão boa deixou de servir.",
        },
        {
          k: "pense",
          question:
            "A loja começa a vender por assinatura e chegam mensagens com `quero pausar meu plano`. A nota nos casos guardados continua ótima. Qual dos seis verbos percebe o problema?",
          answer:
            "Vigiar. Nenhum caso guardado fala de assinatura, então medir repete a mesma nota boa. Quem vigia vê subir o número de mensagens que os atendentes trocam de lugar. Depois a volta se completa: alguém define onde assinatura entra, e essas mensagens viram casos guardados.",
        },
        {
          k: "texto",
          text: "É por isso que a volta importa mais que a ida. Cada falha vista em uso vira um caso de teste na rodada seguinte, e o mesmo erro não passa duas vezes sem ser notado. O Google publica uma lista de regras para sistemas que aprendem com dados, e a de número 16 parte da mesma ideia: planeje lançar e repetir, porque este modelo não será o último.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-volta-completa",
            kind: "ordenar",
            level: "pratica",
            title: "Uma volta completa",
            prompt:
              "Seis tarefas da loja, uma de cada verbo, fora de ordem. Ponha na ordem do ciclo, começando pela que vem antes de qualquer código.",
            items: [
              "Escrever que, de cada 100 mensagens urgentes, no máximo 5 podem passar sem aviso",
              "Ligar a caixa de mensagens ao modelo e recusar assunto fora da lista",
              "Rodar os 120 casos guardados e anotar quantos esta versão acertou",
              "Ligar para 1 em cada 10 mensagens, com o jeito antigo pronto para voltar",
              "Contar, toda manhã, quantas respostas um atendente precisou trocar",
              "Consertar a mensagem de assinatura que enganou o sistema e juntá-la aos casos",
            ],
            hints: [
              "Qual delas dá para fazer sem computador?",
              "Duas falam de contagem. Uma usa casos guardados, a outra usa o dia a dia.",
              "Nota nos casos guardados, depois poucas mensagens de verdade, depois a contagem da manhã.",
            ],
            explain:
              "A primeira custa uma conversa e decide todas as outras: sem o 5 em 100, ninguém sabe se a nota dos 120 casos é boa. E a última alimenta a terceira. Na próxima volta serão 121 casos.",
          },
        },
      ],
    },
    {
      id: "entrega-que-se-abre",
      title: "Cada etapa deixa algo que se abre",
      covers: ["ae-o-trabalho-de-engenharia-de-ia--entrega-por-etapa"],
      blocks: [
        {
          k: "texto",
          text: "Como saber se uma etapa acabou? Peça para abrir o que ela deixou. Se a resposta for uma ata de reunião, ela ainda não acabou.",
        },
        {
          k: "tabela",
          caption: "O que cada verbo entrega",
          head: ["Verbo", "Entrega", "Pergunta de sim ou não"],
          rows: [
            ["Definir", "Critério com número", "Dá para reprovar um sistema com ele?"],
            ["Construir", "Código com teste", "Roda na máquina de outra pessoa?"],
            ["Medir", "Placar por versão", "As duas versões viram os mesmos casos?"],
            ["Publicar", "Plano de volta", "Alguém já ensaiou voltar?"],
            ["Vigiar", "Painel com alerta", "Quem recebe o aviso, e a que horas?"],
            ["Corrigir", "Lista de falhas consertadas", "Cada uma virou um caso guardado?"],
          ],
        },
        {
          k: "texto",
          text: "A coluna da direita protege você de entrega de fachada. Um painel que ninguém olha existe e não vigia nada. Um critério como `respostas de qualidade` ocupa a página e não reprova ninguém.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "etapas-de-fachada",
            kind: "achar-linha",
            level: "pratica",
            title: "O plano com duas etapas de fachada",
            prompt:
              "Um colega escreveu este plano para a loja. Em quatro linhas dá para abrir a entrega e responder sim ou não. Marque as duas em que não dá.",
            lang: "texto",
            code: "Definir: no máximo 5 de cada 100 urgentes sem aviso, aceito pela gerente em 3 de março.\nConstruir: programa no repositório da equipe, com teste para assunto fora da lista.\nMedir: a versão nova está bem melhor, todos da equipe concordaram.\nPublicar: 1 em cada 10 mensagens; o plantonista desliga por uma chave já testada.\nVigiar: a equipe vai ficar de olho nas respostas nas primeiras semanas.\nCorrigir: planilha de falhas, com data do conserto e número do caso criado.",
            lines: [3, 5],
            hints: [
              "Em cada linha, procure um número, um arquivo ou um botão. Onde só há opinião ou intenção?",
              "Uma das duas fala de opinião da equipe. A outra promete atenção, sem dizer de quem nem de quê.",
            ],
            explain:
              "`Bem melhor` pede o placar das duas versões nos mesmos casos. `Ficar de olho` pede um número por dia, um limite e o nome de quem recebe o aviso. As duas frases soam responsáveis, e é por isso que passam em reunião.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-frase-e-a-entrega",
            kind: "associar",
            level: "pratica",
            title: "A frase da reunião e a entrega que falta",
            prompt:
              "Cada frase denuncia uma entrega que ninguém fez. Ligue a frase ao que você pediria para abrir.",
            pairs: [
              {
                left: "Acho que já está bom o bastante",
                right: "O critério com número, aceito por quem vive com o erro",
              },
              {
                left: "Comigo funcionou, testa aí",
                right: "O código com teste, rodando em outra máquina",
              },
              {
                left: "Esta aqui parece mais esperta que a de ontem",
                right: "O placar das duas versões, nos mesmos casos",
              },
              {
                left: "Se der ruim, a gente decide na hora",
                right: "O plano de volta, com quem aperta o botão",
              },
              {
                left: "Ninguém reclamou esta semana",
                right: "O painel com limite e aviso",
              },
              {
                left: "De novo esse erro? Já tínhamos arrumado",
                right: "A lista de falhas, cada uma guardada como teste permanente",
              },
            ],
            hints: [
              "Pergunte de qual verbo a frase fala: antes de publicar, na publicação ou depois dela?",
              "Silêncio de cliente não é medida. Que entrega transforma silêncio em número?",
              "O erro que volta faltou virar caso. A versão que parece mais esperta faltou ser comparada.",
            ],
            explain:
              "Repare que nenhuma das frases é mentira. Elas só ocupam o lugar de uma prova. Pedir a entrega pelo nome costuma ser mais útil, e mais educado, que discordar.",
          },
        },
      ],
    },
    {
      id: "em-volta-do-modelo",
      title: "O que fica em volta, e quem cuida",
      covers: [
        "ae-o-trabalho-de-engenharia-de-ia--o-que-fica-em-volta",
        "ae-o-trabalho-de-engenharia-de-ia--papeis-vizinhos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Trocar o modelo por um melhor é a primeira ideia de quase todo mundo. Antes dela, siga uma mensagem: `quero trocar, comprei mês passado`. Para responder, o sistema precisa receber o texto inteiro, saber quem escreveu, buscar a data da compra, conferir se essa pessoa pode ver aquele pedido, chamar o modelo, verificar a resposta, mostrar na tela, anotar o que fez e somar o que gastou. O modelo aparece uma vez nessa lista.",
        },
        {
          k: "texto",
          text: "O aviso é antigo. Um artigo de 2015, apresentado na conferência NeurIPS, tratou da dívida técnica dos sistemas que aprendem com dados, isto é, do custo que se empurra para depois quando algo é feito às pressas. A conclusão: o ganho rápido do começo engana, porque a conta maior vem na manutenção, com dados que mudam, configuração espalhada e partes que dependem umas das outras sem ninguém saber.",
        },
        {
          k: "texto",
          text: "Quando o placar sai ruim, dá para descobrir numa tarde de que lado está o defeito. Separe vinte respostas erradas e escreva, ao lado de cada uma, o que faltou para acertar. Procure cinco motivos:",
        },
        {
          k: "lista",
          items: [
            "O dado não chegou: ninguém enviou a data da compra junto com a pergunta.",
            "O pedido era ambíguo: uma pessoa atenta também ficaria em dúvida.",
            "A regra não existia: ninguém decidiu para onde vai a mensagem com dois assuntos.",
            "O programa leu errado uma resposta boa.",
            "O modelo tinha tudo, num texto claro, e entendeu mal.",
          ],
        },
        {
          k: "texto",
          text: "Só o último tem boa chance de melhorar com outro modelo. Nos outros quatro, o modelo novo recebe a mesma falta e erra também, cobrando mais. Conte os motivos e comece pelo mais numeroso. Se for o último, rode as mesmas vinte no modelo maior e compare.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-o-modelo-maior-resolve",
            kind: "achar-linha",
            level: "pratica",
            title: "Qual erro um modelo maior resolveria?",
            prompt:
              "Seis respostas erradas da loja, com o que o modelo tinha recebido. A equipe quer trocar por um modelo maior, com a mesma entrada. Marque as duas linhas em que a troca tem boa chance de ajudar.",
            lang: "texto",
            code: "Prometeu 30 dias de troca. O prazo da loja não foi enviado a ele.\nEscolheu troca para `cadê?`. A mensagem era só essa palavra.\nEscolheu cobrança para `o sapato é ótimo, só ficou apertado, quero outro número`.\nEscolheu troca para uma mensagem com troca e estorno. Ninguém decidiu qual vale.\nRespondeu entrega, e estava certo. O programa gravou o campo vazio.\nEscolheu cobrança para `paguei certinho, só falta a caixa chegar`.",
            lines: [3, 6],
            hints: [
              "Leia cada mensagem sem saber mais nada. Em quais você acertaria sem perguntar nada a ninguém?",
              "Nas outras quatro falta um dado, uma regra, uma pergunta ao cliente ou um conserto no programa.",
            ],
            explain:
              "Nas linhas 3 e 6 o texto é claro e estava completo: quem falhou foi a leitura. A primeira pede o prazo na entrada, a segunda pede uma pergunta ao cliente, a quarta pede uma decisão da loja e a quinta, um conserto no programa. Trocar de modelo primeiro deixaria quatro dos seis erros no lugar.",
          },
        },
        {
          k: "texto",
          text: "Cada peça em volta tem alguém que entende dela mais do que você. Parte do ofício é saber a quem perguntar, e perguntar cedo.",
        },
        {
          k: "tabela",
          caption: "Os vizinhos e a pergunta de cada um",
          head: ["Quem", "Cuida de", "Pergunta que faz"],
          rows: [
            ["Dados", "Origem, qualidade e rótulo", "De onde veio este exemplo e quem conferiu?"],
            ["Back-end", "O serviço que chama o seu", "O que você devolve quando falha?"],
            ["Plataforma", "Onde o sistema roda", "Quanto ele aguenta e como eu o desligo?"],
            ["Produto", "O problema a resolver", "O que a pessoa faz com essa resposta?"],
            ["Jurídico", "O que se guarda e se promete", "Por quanto tempo, e com que base?"],
          ],
        },
        {
          k: "texto",
          text: "Rótulo, na primeira linha, é a resposta certa que uma pessoa escreveu ao lado de um exemplo. Numa equipe de duas pessoas, você acumula papéis. As perguntas continuam de pé, mesmo sem ninguém com o cargo: reserve meia hora, vista cada chapéu e responda por escrito.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-quem-perguntar",
            kind: "quiz",
            level: "pratica",
            title: "A quem perguntar primeiro?",
            prompt:
              "Para melhorar o sistema, a equipe quer guardar por cinco anos todas as mensagens, com nome, telefone e o que o cliente contou. Cabe no disco e o código está pronto. Com quem você fala antes de ligar isso?",
            options: [
              {
                text: "Plataforma, para saber se o disco aguenta cinco anos de mensagens",
                correct: false,
                feedback:
                  "O enunciado já diz que cabe. A dúvida que sobra não é de espaço: é se a loja pode guardar aquilo, e por quanto tempo.",
              },
              {
                text: "Jurídico, para saber o que pode ser guardado e até quando",
                correct: true,
                feedback:
                  "Nome, telefone e relato são dados pessoais. Prazo e motivo para guardar são decididos antes, e a resposta pode mudar o código: apagar depois de um tempo, ou nem guardar o nome.",
              },
              {
                text: "Dados, para que alguém comece a rotular as mensagens guardadas",
                correct: false,
                feedback:
                  "Rotular vem depois. Se a loja não puder guardar o texto assim, o trabalho de rótulo vai para o lixo junto.",
              },
              {
                text: "Ninguém: se der problema, basta apagar o arquivo",
                correct: false,
                feedback:
                  "Apagar não desfaz cópia, vazamento nem o que já foi usado. E, em cinco anos, quem se lembraria de apagar?",
              },
            ],
            hints: [
              "Separe as duas perguntas: `conseguimos?` e `podemos?`. Qual delas ficou sem resposta?",
              "Quem, na tabela, pergunta por quanto tempo e com que base?",
            ],
            explain:
              "`Dá para fazer` e `pode ser feito` são perguntas de pessoas diferentes. A conversa de meia hora antes de ligar custa menos que descobrir a resposta com cinco anos de telefones guardados.",
          },
        },
      ],
    },
    {
      id: "por-onde-entrar",
      title: "Por onde você entra",
      covers: ["ae-o-trabalho-de-engenharia-de-ia--por-onde-entrar"],
      blocks: [
        {
          k: "texto",
          text: "A área é longa e ninguém precisa andar nela do mesmo jeito. Escolha pela situação de hoje:",
        },
        {
          k: "lista",
          items: [
            "Nunca programei: siga a ordem. Termine este ato e não pule o de Python e SQL, que ensina as duas linguagens já em cima das mensagens da loja.",
            "Já programo: termine este ato e vá direto aos desafios do ato de Python e SQL. Leia só a aula do desafio em que travar.",
            "Já fiz a área IA: comece pelos dois atos que vêm depois de Python e SQL, sobre critério e sobre contrato. São o que mais muda em relação a usar um modelo por conta própria.",
          ],
        },
        {
          k: "texto",
          text: "Desafio serve de porteiro. Título de aula engana, porque quase tudo parece conhecido quando se lê o índice. Se você resolve o desafio sem abrir as dicas, pule com tranquilidade e anote o que pulou. Se trava, achou o lugar de começar. Vale para qualquer curso.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-porta-da-renata",
            kind: "quiz",
            level: "aquecimento",
            title: "A porta da Renata",
            prompt:
              "Renata programa em JavaScript há três anos e usa assistentes de IA todo dia, mas nunca escreveu Python e nunca mediu a taxa de acerto de nada. Tem quatro horas por semana. Por onde ela deveria seguir depois deste ato?",
            options: [
              {
                text: "Pela ordem, lendo as aulas de Python e SQL do começo ao fim",
                correct: false,
                feedback:
                  "Ela já sabe o que é função, lista e laço. Lendo tudo, gastaria semanas para aprender pouca coisa além da forma de escrever.",
              },
              {
                text: "Pelos desafios de Python e SQL, abrindo só a aula em que travar",
                correct: true,
                feedback:
                  "O que falta a ela é a linguagem nova, não a ideia. O desafio mostra em qual ponto. Critério e medida vêm logo em seguida, e esses ela não pula.",
              },
              {
                text: "Direto pelos atos de critério e contrato, porque já usa IA todo dia",
                correct: false,
                feedback:
                  "Usar um assistente é diferente de já ter feito a área IA, e os exercícios desses atos são em Python. Ela travaria na linguagem no pior momento.",
              },
            ],
            hints: [
              "O que ela já sabe fazer em outra linguagem, e o que ela nunca fez em nenhuma?",
              "Compare as três situações da lista. Qual descreve quem programa?",
            ],
            explain:
              "A pergunta que decide é `o que eu consigo resolver hoje sem ajuda?`, e não `do que eu já ouvi falar?`. Faça esse teste com você agora: abra o primeiro desafio do próximo ato e veja até onde vai.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "plano-de-uma-pagina",
    kind: "texto",
    level: "desafio",
    title: "O plano que faltou na sexta-feira",
    prompt:
      "A dona da loja quer ligar o programa amanhã. Você tem a demonstração, 5 de 5, e o relatório das 40 mensagens de segunda, com 26 acertos. Dos 14 erros:\n- 5 mensagens traziam dois assuntos;\n- 4 vieram cortadas ou sem pontuação;\n- 3 não pediam nada, e o programa escolheu um assunto mesmo assim;\n- 2 eram áudio mal transcrito.\nEscreva o plano que falta. A primeira linha é a taxa de acerto nas mensagens reais. Depois, uma linha por verbo, com a barra `|` separando quatro partes: o verbo, a entrega que se abre, quem responde por ela e a prova de que está feita.\n- Em Definir, a entrega traz um número.\n- Em Publicar, aparece como se volta atrás.\n- Em Corrigir, aparece para onde vai cada falha.",
    starter:
      "Taxa real:\nDefinir | entrega | dono | prova\nConstruir |  |  | \nMedir |  |  | \nPublicar |  |  | \nVigiar |  |  | \nCorrigir |  |  | ",
    rules: [
      {
        name: "A taxa das mensagens reais",
        must: ["^[^\\p{L}\\n]{0,8}taxa[^\\n]*(65|0[,.]65|26\\D{1,12}40)"],
        fix: "Divida os acertos pelo total das mensagens de segunda, e não pelas da demonstração.",
      },
      {
        name: "Seis linhas, cada uma com entrega, dono e prova",
        must: ["definir", "construir", "medir", "publicar", "vigiar", "corrigir"].map(
          (verb) =>
            `^[^\\p{L}\\n]{0,8}${verb}[^|\\n]*\\|(?=[^|\\n]*\\p{L})[^|\\n]{9,}\\|(?=[^|\\n]*\\p{L})[^|\\n]{2,}\\|(?=[^|\\n]*\\p{L})[^|\\n]{9,}`,
        ),
        fix: "Alguma linha ficou sem uma das partes. São três barras por linha, e cada parte diz algo que outra pessoa consegue abrir ou procurar.",
      },
      {
        name: "Definir traz um número",
        must: [
          "^[^\\p{L}\\n]{0,8}definir[^|\\n]*\\|[^|\\n]*(\\d|metade|nenhum|zero|tr[êe]s|quatro|cinco|seis|sete|oito|nove|dez|vinte|cem|por cento)",
        ],
        fix: "Quantas mensagens em cada 100 o sistema pode errar? E as urgentes? Sem número, o critério não reprova ninguém.",
      },
      {
        name: "Publicar diz como se volta atrás",
        must: [
          "^[^\\p{L}\\n]{0,8}publicar[^\\n]*(volt|revert|deslig|desativ|anterior|antig|desfaz|recu[ao]|jeito de (antes|hoje)|manual|parar|suspen|interromp|cancel|retorn|rollback|tira\\w* do ar|paus)",
        ],
        fix: "Se amanhã der errado, o que a equipe faz, e quem faz? Escreva isso na linha de Publicar.",
      },
      {
        name: "Corrigir diz para onde vai cada falha",
        must: [
          "^[^\\p{L}\\n]{0,8}corrigir[^\\n]*(caso|teste|list|conjunto|planilha|exemplo|registr|arquiv|colet|guard|base|placar|gabarito|tabela|anota)",
        ],
        fix: "A volta do ciclo está nesta linha: cada falha vista em uso precisa ir parar em algum lugar que a próxima versão enfrente.",
      },
    ],
    model:
      "Taxa real: 26 de 40, ou 65%\nDefinir | Acertar 85 de cada 100 mensagens e regra escrita para mensagem com dois assuntos | Marta, gerente do atendimento | Página assinada, com três exemplos que reprovam\nConstruir | Programa que recusa assunto fora da lista e manda para uma pessoa o que não pede nada | Equipe de engenharia | Teste com mensagem vazia, cortada e com dois assuntos, rodando em outra máquina\nMedir | Placar com 120 mensagens reais, classificadas antes por duas pessoas | Engenharia, com rótulos do atendimento | A mesma planilha aplicada à versão de sexta e à nova\nPublicar | 1 em cada 10 mensagens, com chave que devolve tudo à leitura manual | Plantonista da semana | Volta ensaiada e cronometrada antes do primeiro dia\nVigiar | Quantas respostas um atendente trocou por dia, com aviso acima de 20 | Plantonista | O aviso já disparou num teste\nCorrigir | Lista de falhas da semana, cada uma guardada entre os casos do placar | Engenharia, toda sexta | O número de casos cresceu e o erro não voltou",
    hints: [
      "Comece por Definir e Corrigir: elas dizem o que é bom e o que fazer quando não for. As outras quatro ficam mais fáceis.",
      "Use o relatório. As 5 mensagens com dois assuntos pedem uma decisão em Definir. As 3 que não pediam nada pedem um caminho em Construir.",
      "Linha completa: `Publicar | 1 em cada 10 mensagens, com chave que volta à leitura manual | plantonista | volta ensaiada antes`.",
    ],
    explain:
      "Compare o seu plano com o exemplo e procure a diferença que mais importa: alguém de fora conseguiria abrir cada entrega e responder sim ou não? A plataforma confere só se as partes estão lá. Nenhuma linha fala em trocar de modelo, e o relatório explica por quê: boa parte dos 14 erros pede uma regra, um caminho para a dúvida ou uma transcrição melhor.",
  },
  recap: [
    "Demonstração mostra que o sistema consegue acertar. A frequência só aparece com mensagens que ninguém escolheu e resposta anotada antes.",
    "Definir, construir, medir, publicar, vigiar, corrigir. Cada falha vista em uso volta como caso na rodada seguinte.",
    "Etapa terminada deixa algo que se abre e uma pergunta de sim ou não. Opinião e intenção não contam.",
    "O modelo é uma peça. Entrada, dado, permissão, conferência, registro, custo e tela são trabalho seu ou de um vizinho que você sabe chamar.",
    "Use os desafios como porteiro: resolveu sem dica, pule; travou, comece ali.",
  ],
};
