import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_11: Topic[] = [
  defineTopic("dv-indicador-do-usuario", {
    summary:
      "Escolher o que conta como “deu certo” para quem compra, embarca ou espera um aviso, e transformar isso numa divisão, bons sobre total, com o ponto de medida e as exceções escritos.",
    why: "O painel do `bilhete` mostra processador folgado, memória sobrando e serviço no ar. No cais, a fila cresce, porque a tela de confirmação leva nove segundos e as pessoas compram de novo. Nenhum dos números estava errado: eles respondiam a uma pergunta que passageiro nenhum faz. Um indicador bom é uma frase sobre quem usa, com numerador e denominador. Sem ele, a meta, o alarme e a decisão de voltar uma versão, que vêm nos próximos tópicos, ficam apoiados na coisa errada.",
    subtopics: [
      {
        id: "dv-indicador-do-usuario--frase-antes-do-numero",
        text: "Comece por frases na voz de quem usa: “paguei e a passagem chegou”, “o portão leu o meu código na hora”, “o aviso de atraso veio antes de eu sair de casa”. De cada uma tire o fato que daria para contar. Só depois procure a métrica. No caminho contrário, partindo do que já está no painel, você mede processador porque é fácil",
      },
      {
        id: "dv-indicador-do-usuario--bons-sobre-total",
        text: "Indicador (SLI, na sigla em inglês) é uma divisão: eventos bons sobre eventos válidos. “Compras que terminaram em até 3 segundos, com passagem emitida ou recusa correta, sobre todas as tentativas de compra.” O formato vai sempre de 0 a 100% e deixa comparar serviços diferentes. Média de demora não serve: dez pessoas esperando 20 segundos somem entre mil atendidas em 200 ms",
      },
      {
        id: "dv-indicador-do-usuario--o-que-fica-de-fora",
        text: "Escreva o que sai da conta e por quê. Cartão recusado pelo banco é resposta certa, e conta como bom. Endereço que não existe não conta: não foi falha sua. Teste da equipe sai, com uma marca no pedido. Robô que martela a página fica fora só se você souber separá-lo. Cada exclusão é um lugar onde um defeito pode se esconder, então revise a lista a cada semestre",
      },
      {
        id: "dv-indicador-do-usuario--onde-medir",
        text: "O ponto de medida decide o que você enxerga. No serviço: barato, e cego para o pedido que nem chegou. Na entrada do cluster: vê a recusa e o tempo limite, e é um bom começo. Sonda de fora: vê a página inteira cair, com poucas amostras. No aparelho: vê o que a pessoa sentiu, junto com a rede ruim do barco. Escolha um para a meta e use os outros para desconfiar dele",
      },
      {
        id: "dv-indicador-do-usuario--tipos-de-bom",
        text: "Há tipos diferentes de “bom”. Atende: respondeu sem erro. Rápido: abaixo do limite combinado, contado num histograma do Prometheus que tenha uma divisão exatamente nesse limite. Fresco: o dado tem menos de tantos minutos. Certo: o total de passagens vendidas bate com o de lugares ocupados. Um serviço raramente precisa de mais que dois; o `bilhete` leva os dois primeiros e uma conferência diária do último",
      },
      {
        id: "dv-indicador-do-usuario--quem-nao-recebe-pedido",
        text: "Nem tudo atende pedido. `aviso` lê mensagens guardadas: bom é a mensagem entregue em até dois minutos depois do atraso registrado. O relatório da noite: bom é o dia em que ele ficou pronto antes das 6h, com o número de linhas esperado. A `fila`: bom é quem recebeu uma previsão e entrou perto dela. Em todos, o evento e o prazo substituem o código de resposta",
      },
      {
        id: "dv-indicador-do-usuario--pouco-movimento",
        text: "Com pouco movimento a porcentagem enlouquece: às 3h, uma falha em duas tentativas é 50%. Saídas: olhar uma janela maior, juntar serviços do mesmo caminho, somar uma sonda que compra uma passagem de teste por minuto ou contar casos, em vez de porcentagem. O portão do cais 3, com 40 leituras por dia, pede lista de falhas para ler, e não gráfico",
      },
      {
        id: "dv-indicador-do-usuario--validar-com-queixas",
        text: "Confira o indicador contra o que as pessoas disseram. Pegue as reclamações de três meses e marque no gráfico: ele caiu naqueles dias? Queixa sem queda aponta um buraco na medida; queda sem queixa, uma medida exigente demais ou gente que desistiu calada. E prefira poucos: três indicadores para os quatro serviços, um por caminho que importa (comprar, embarcar, ser avisado), dizem mais que doze",
      },
    ],
    tools: [
      "Folha com quatro colunas: frase de quem usa, bom, válido, onde se mede",
      "Prometheus, com histograma dividido no limite combinado",
      "Sonda de fora que faz uma compra de teste",
      "Reclamações dos últimos três meses, sem dado pessoal",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: implementar metas de serviço",
        url: "https://sre.google/workbook/implementing-slos/",
        free: true,
        lang: "en",
        note: "Leia a separação entre serviço que atende pedido, fila e armazenamento.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: metas de nível de serviço",
        url: "https://sre.google/sre-book/service-level-objectives/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: histogramas e resumos",
        url: "https://prometheus.io/docs/practices/histograms/",
        free: true,
        lang: "en",
        note: "Mostra por que o limite da meta precisa ser uma das divisões.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que ataque a sua definição com casos de borda, porque é neles que o indicador mente. Ele tende a sugerir uma dúzia de medidas; faça-o defender cada uma com uma pessoa concreta que sentiria a diferença. Reclamações só entram na conversa sem nome, contato nem número de compra.",
      prompt:
        "Vou definir como medir se um serviço está bom para quem usa. Aponte onde a minha definição mente.\n\nServiço e quem usa: [ex.: `embarque`, operador no portão do cais]\nFrase da pessoa quando dá certo: [escreva]\nEvento válido (denominador): [escreva]\nEvento bom (numerador): [escreva]\nO que deixei de fora: [liste]\nOnde meço: [serviço, entrada, sonda, aparelho]\nMovimento: [eventos por hora no pico e no pior horário]\n\nMonte doze situações curtas, uma por linha, e classifique cada uma pela MINHA definição: conta como boa, conta como ruim, não conta. Inclua recusa correta, resposta certa e atrasada, pessoa que desistiu antes da resposta, pedido repetido, queda antes do ponto de medida e teste da equipe.\nDepois marque aquelas em que a classificação contraria o que a pessoa diria. Para cada marca, proponha a menor mudança no texto da definição.\nCom o movimento informado, diga quantos eventos ruins bastam para mover o indicador em um ponto no pior horário.\n\nPergunte antes de supor qualquer regra do negócio. Não proponha a meta em porcentagem: isso eu negocio depois.",
    },
    challenge:
      "Escreva os indicadores de três caminhos: comprar passagem, embarcar e receber aviso de atraso. Para cada um, a frase de quem usa, bom, válido, exclusões, ponto de medida e a consulta. Depois classifique à mão estes vinte eventos inventados de compra: 12 com passagem em menos de 3 segundos, 2 com passagem em 9 segundos, 2 recusas corretas de cartão, 1 erro interno, 1 endereço inexistente e 2 testes da equipe. Entregue as três fichas, a conta dos vinte com cada decisão explicada, a prova de que o histograma tem a divisão no seu limite e cinco reclamações (reais e anônimas, ou inventadas) com a coluna “o indicador teria caído?”.",
    mastery: [
      "Escreve um indicador como divisão, com numerador, denominador e exclusões.",
      "Define “bom” para uma tarefa noturna e para uma fila, sem usar código de resposta.",
      "Diz o que cada ponto de medida deixa de ver.",
      "Mostra uma queixa que o indicador não captou e muda a definição.",
    ],
    selfCheck: [
      {
        question: "Nos vinte eventos do desafio, qual é o indicador?",
        answer:
          "Válidos: 17, porque saem o endereço inexistente e os dois testes. Bons: 14, as 12 compras rápidas e as 2 recusas corretas. Ruins: 3, as duas lentas e o erro interno. Dá 14 sobre 17, ou cerca de 82%. Quem conta código de resposta acharia só um ruim e chegaria a mais de 94%. As duas de nove segundos funcionaram para o servidor, e não para quem ficou olhando a tela.",
      },
      {
        question: "Por que não usar processador e memória como indicador da meta?",
        answer:
          "Porque nenhum passageiro sente processador. Ele pode ir a 95% com todo mundo atendido, ou ficar em 20% com as compras paradas à espera do banco. Essas medidas explicam a causa depois que se sabe que há problema. A meta precisa cair quando a pessoa sofre e ficar parada quando não sofre, e só um evento que ela percebe faz isso.",
      },
      {
        question:
          "O `bilhete` está em 99,9% medido no próprio serviço, e as queixas não param. O que olhar?",
        answer:
          "O que não chega até ele. Pedido recusado na entrada, certificado vencido, tempo esgotado antes do serviço responder: nada disso aparece na conta dele. Meça também na entrada e com uma sonda de fora e compare os três números na mesma hora. Se eles se separam, a diferença mostra o trecho culpado. Confira ainda as exclusões, porque um filtro largo demais apaga falha verdadeira.",
      },
    ],
  }),

  defineTopic("dv-meta-e-orcamento", {
    summary:
      "Negociar quanto pode falhar, transformar a porcentagem em minutos e em compras, e assinar antes o que muda no trabalho da equipe quando esse estoque de falhas acaba.",
    why: "A equipe do `bilhete` quer publicar três vezes por semana. A do cais quer que nada mude em dezembro. As duas têm razão, e sem um número a discussão se repete toda sexta. O orçamento de erro troca o cabo de guerra por uma conta: a meta diz quanto pode falhar no mês, e o que sobra é o espaço para arriscar. Sobrou, publica; acabou, conserta. A conta é simples. O trabalho está em combinar a regra num dia calmo e cumpri-la na semana em que ela incomoda.",
    subtopics: [
      {
        id: "dv-meta-e-orcamento--porcentagem-em-gente",
        text: "Traduza a meta para o que cabe na cabeça. Em 30 dias há 43.200 minutos: com 99,5% podem falhar 216, com 99,9% são 43. Agora em compras, com números inventados: 50 mil tentativas no mês comum e meta de 99,5% deixam 250 falharem; no mês do feriado, com 75 mil, 375. Leve as duas contas à conversa, porque “250 pessoas na mão” discute melhor que “meio por cento”",
      },
      {
        id: "dv-meta-e-orcamento--minutos-ou-pedidos",
        text: "Minuto e pedido contam histórias diferentes. A pane da véspera durou 46 minutos com 30% de falha: em tempo, equivale a 14 dos 216 minutos, só 6% do estoque. Em compras, foram cem tentativas por minuto, 1.380 falhas contra 375 permitidas: quase quatro meses de estoque em 46 minutos. O serviço caiu quando havia gente. Conte por pedido sempre que o movimento variar muito ao longo do dia",
      },
      {
        id: "dv-meta-e-orcamento--meta-e-contrato",
        text: "São três números, e convém não misturá-los. O indicador é o que aconteceu. A meta interna (SLO) é o que a equipe persegue. O contrato (SLA) é o que se prometeu a alguém, com consequência se falhar. Deixe distância: contrato em 99% e meta em 99,5% dão tempo de reagir antes de dever explicação a cliente. Prometer para fora o mesmo número que você persegue é prometer sem margem",
      },
      {
        id: "dv-meta-e-orcamento--por-que-nao-cem",
        text: "Meta de 100% proíbe publicar, trocar máquina e atualizar banco, e nem assim é cumprida, porque a rede do celular e o banco emissor falham por conta própria. Comece perto do que o serviço já entregou nos últimos três meses e pergunte se alguém sofreu com aquilo. Subir a meta tem custo: mais cópias, mais plantão, menos novidade. Quem pede o nove a mais precisa ver essa linha",
      },
      {
        id: "dv-meta-e-orcamento--janela",
        text: "A janela muda o comportamento. Mês fechado zera no dia 1º: fácil de explicar, e estraga o fim do mês, quando alguém publica “porque amanhã renova”. Janela corrida de 28 ou 30 dias não perdoa por calendário: a pane da véspera continua pesando por quatro semanas. A de 28 tem sempre quatro fins de semana, o que evita comparar mês com cinco domingos",
      },
      {
        id: "dv-meta-e-orcamento--acordo-assinado",
        text: "O acordo cabe em cinco frases, assinadas por quem quer publicar e por quem atende: qual indicador, qual meta e janela; com mais de metade do estoque, publica-se à vontade; abaixo de um quarto, só mudança pequena e com volta ensaiada; acabou, entram conserto, segurança e obrigação legal; exceção tem nome, motivo e data. Sem a última linha a primeira exceção vira costume",
      },
      {
        id: "dv-meta-e-orcamento--gastar-de-proposito",
        text: "Estoque que sobra todo mês também é notícia: a meta está frouxa ou a equipe está com medo. Gaste de propósito, em dia calmo: a troca de versão do banco, o ensaio de queda, a publicação que vinha sendo adiada. E quando um incidente só come o mês inteiro, a regra continua valendo: ele aponta o que consertar, e a semana parada paga o conserto",
      },
      {
        id: "dv-meta-e-orcamento--jornada-e-revisao",
        text: "Ponha a meta na jornada, e não em cada servidor: “comprar” atravessa entrada, `fila`, `bilhete` e banco, e é ela que a pessoa sente. Metas de peça servem para achar o culpado, sem assinatura. Todo mês, uma página: o indicador, quanto do estoque foi e com quê, que decisão a regra tomou. A cada seis meses, reveja o número com as queixas ao lado",
      },
    ],
    tools: [
      "Planilha com a conta do estoque em minutos e em pedidos",
      "Acordo de uma página, guardado no repositório com as assinaturas",
      "Prometheus, com o indicador gravado por janela",
      "Sloth, para gerar as regras a partir da meta escrita em arquivo",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: exemplo de política de orçamento de erro",
        url: "https://sre.google/workbook/error-budget-policy/",
        free: true,
        lang: "en",
        note: "Duas páginas; repare no que para e no que continua quando o estoque acaba.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: aceitar risco",
        url: "https://sre.google/sre-book/embracing-risk/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: implementar metas de serviço",
        url: "https://sre.google/workbook/implementing-slos/",
        free: true,
        lang: "en",
        note: "Traz uma matriz para decidir quando apertar ou afrouxar a meta.",
      },
      {
        kind: "ferramenta",
        title: "Sloth: regras do Prometheus a partir de uma meta",
        url: "https://sloth.dev/",
        free: true,
        lang: "en",
        note: "Use depois de fazer a conta à mão uma vez.",
      },
    ],
    ai: {
      strategy:
        "Treine a negociação antes da reunião: o assistente faz o papel da outra equipe, e você defende o número. As contas ficam com uma planilha, porque ele troca minuto por pedido com facilidade. Desconfie quando ele sugerir uma meta redonda sem perguntar quantas pessoas compram por dia.",
      prompt:
        "Simule uma reunião de meta. Você é a chefe do cais, cansada de publicação que quebra em feriado. Eu respondo pelo serviço de venda e quero publicar toda semana.\n\nO que eu trago:\n- indicador: [bom sobre válido]\n- últimos três meses: [porcentagens]\n- movimento: [tentativas no mês comum e no mês cheio]\n- proposta de meta e janela: [ex.: 99,5% em 28 dias corridos]\n- regra para quando o estoque acaba: [cole]\n\nComo agir:\nFale como alguém do cais, sem sigla. Peça sempre que eu traduza porcentagem em passageiros. Uma objeção por vez, da mais concreta para a mais dura. Concorde só quando a resposta mudar o que acontece no portão.\nTraga em algum momento um caso que a minha regra não prevê: promoção já anunciada, falha de fornecedor, conserto urgente com o estoque zerado.\n\nQuando eu disser “fechado”, saia do papel e escreva: o acordo em cinco frases com o que combinamos de verdade; as contas que usei, refeitas passo a passo a partir dos meus dados; e a frase do acordo que cada lado leria de um jeito diferente. Se alguma conta minha estava errada, diga qual e por quanto.",
    },
    challenge:
      "Use estes dados inventados: 75 mil tentativas de compra no mês do feriado, meta de 99,5% em 30 dias, um incidente de 46 minutos com cem tentativas por minuto e 30% de falha, mais 40 falhas espalhadas. Calcule o estoque em minutos e em compras, quanto cada evento gastou nas duas contas e o resultado do mês. Escreva o acordo de cinco frases com outra pessoa, que discorde de você em pelo menos um ponto, e aplique-o a três pedidos: um botão novo, uma correção de segurança e uma promoção já anunciada. Entregue as contas, o acordo assinado pelos dois, as três decisões com a frase que as sustenta e o relatório de uma página do mês.",
    mastery: [
      "Converte meta em minutos e em pedidos e explica quando as duas contas divergem.",
      "Escreve um acordo que diz o que para, o que continua e quem abre exceção.",
      "Defende uma meta abaixo de 100% diante de quem não é técnico.",
      "Aplica a regra numa semana ruim e registra a decisão.",
    ],
    selfCheck: [
      {
        question:
          "Com 75 mil tentativas e 1.420 falhas no mês, qual foi o resultado e quanto do estoque foi gasto?",
        answer:
          "Deram certo 73.580 de 75 mil, ou 98,1%. O estoque com meta de 99,5% era de 375, e 1.420 dão cerca de 3,8 vezes isso. Sem o incidente seriam 40 falhas, perto de um décimo do estoque: o serviço passou o mês bem e falhou por 46 minutos na pior hora. A conta por tempo, sozinha, diria que sobrou quase tudo.",
      },
      {
        question:
          "O estoque acabou no dia 10 e o marketing já anunciou uma promoção para o dia 15. O que a regra diz?",
        answer:
          "Que alguém com autoridade decide por escrito. A regra para novidade; a exceção existe para casos assim, com nome, motivo e data. Antes de assinar, mostre o risco em gente e ofereça uma versão menor: publicar desligado, ligar para poucos, reforçar o plantão no dia. O que não pode é publicar sem dizer nada, porque então o acordo deixa de valer para todos.",
      },
      {
        question: "Faz seis meses que sobra 90% do estoque. Isso é bom?",
        answer:
          "Pode ser, e pede pergunta. Se ninguém reclama e a equipe publica com frequência, a meta talvez esteja frouxa e possa subir um pouco. Se a equipe publica uma vez por mês por medo, o estoque parado está comprando lentidão: use-o para trocar aquela versão antiga ou ensaiar uma queda. E confira se o indicador enxerga mesmo a falha, porque medida cega também sobra.",
      },
    ],
  }),

  defineTopic("dv-alerta-que-acorda", {
    summary:
      "Construir do zero a regra que só acorda alguém quando o estoque de falhas está indo embora depressa, testá-la com dado inventado e compará-la com o alarme fixo no mesmo mês.",
    why: "Um alarme de “mais de duas falhas em cada cem por cinco minutos” parece razoável. Num mês gravado por programa, com cerca de 80 mil tentativas de compra, ele tocou 95 vezes: uma na pane de verdade, 43 num vazamento lento e quase todo o resto à toa. Quem recebe 95 avisos aprende a virar o celular para baixo. A regra por ritmo de consumo faz outra pergunta: neste passo, o estoque do mês acaba quando? No mesmo mês, ela tocou quatro vezes. Este tópico mostra de onde sai cada número da regra, para você não copiar um limite que não serve ao seu serviço.",
    subtopics: [
      {
        id: "dv-alerta-que-acorda--tres-destinos",
        text: "Todo aviso cai em um de três destinos. Acordar: quem usa está sofrendo, há o que fazer e não dá para esperar. Tarefa: vai doer em dias, alguém vê no expediente. Registro: serve para quem investiga, e não avisa ninguém. O Alertmanager separa por etiqueta (`destino=acordar`, `destino=tarefa`). Na dúvida entre acordar e tarefa, escreva o que a pessoa faria às 3h; se for “olhar”, é tarefa",
      },
      {
        id: "dv-alerta-que-acorda--sintoma",
        text: "Acorde pelo sintoma: compra que falha, portão que não lê. Processador alto, cópia reiniciada e fila crescendo são causas possíveis e vão para o painel. Causa demais acorda sem dano, e a causa que ninguém previu não acorda ninguém. A exceção é o que ainda não dói e tem hora marcada: disco que enche antes de amanhã, certificado que vence em dez dias",
      },
      {
        id: "dv-alerta-que-acorda--ritmo-passo-a-passo",
        text: "Ritmo de consumo é a taxa de erro dividida pela taxa que a meta permite. Com 99,5%, permite-se 0,5%. Errando 0,5%, o ritmo é 1 e o estoque dura os 30 dias; errando 3%, é 6 e acaba em 5. Agora o limite: quero acordar alguém se 2% do estoque for embora em uma hora. O mês tem 720 horas, então no ritmo 1 uma hora gasta 1/720. Para gastar 2% são 0,02 × 720 = 14,4. Com esta meta, 14,4 × 0,5% = 7,2% de erro",
      },
      {
        id: "dv-alerta-que-acorda--nao-copie-o-limite",
        text: "O 14,4 vem de duas escolhas: 2% do estoque e uma hora. Mude uma e ele muda: 5% em seis horas dá 0,05 × 720 ÷ 6 = 6, bom para pane mais lenta. A meta entra depois, na multiplicação: copiada de um serviço de meta mais apertada, a regra acorda cedo demais; aplicada a uma meta muito larga, talvez nunca toque. Refaça a conta por serviço. E a divisão por 720 supõe movimento parelho, o que a véspera desmente",
      },
      {
        id: "dv-alerta-que-acorda--duas-janelas",
        text: "Uma janela longa dá certeza e demora a calar; por isso se exige também uma curta, com cerca de um doze avos do tamanho: uma hora e cinco minutos, seis horas e meia hora. Na regra, `taxa1h > 14.4 * 0.005 and taxa5m > 14.4 * 0.005`. No mês gravado, com a pane às 17h52, a dupla de uma hora tocou às 18h07 e calou 3 minutos depois do conserto; a de seis horas tocou às 18h05 e só calou 26 minutos depois",
      },
      {
        id: "dv-alerta-que-acorda--comparar-no-mesmo-mes",
        text: "Compare as regras no mesmo mês gravado, e não por opinião. O alarme fixo tocou no primeiro minuto da pane e em mais 94 momentos; em 80 das 95 vezes havia uma única falha na janela. O de duas janelas levou 13 minutos e tocou quatro vezes: a pane, um vazamento lento de dois dias e duas madrugadas com três tentativas por hora. Exigindo também um mínimo de 30 tentativas na hora, sobraram duas. O preço está à vista: 13 minutos, em troca de alguém ainda acreditar no aviso",
      },
      {
        id: "dv-alerta-que-acorda--testar-a-regra",
        text: "Regra de alarme é código e tem teste. `promtool test rules teste.yml` recebe séries inventadas (`'0+100x59'` cresce cem por minuto) e o que se espera em cada instante: calado aos 5 minutos de pane, tocando aos 20, calado de novo depois do conserto, e calado num tropeço de 3 minutos. Troque 14.4 por 1.44 de propósito e veja o teste reprovar. Rode no pipeline a cada mudança",
      },
      {
        id: "dv-alerta-que-acorda--o-que-o-aviso-traz",
        text: "O aviso traz o que a pessoa está sentindo, desde quando, o ritmo, o link do painel já no período certo e o do roteiro. Agrupe por serviço e deixe o alarme grave calar os menores do mesmo serviço (`inhibit_rules` com `equal: [servico]`). Escreva a etiqueta `servico` em toda regra: se falta nos dois lados, um alarme cala o do vizinho. Silêncio só com autor, motivo e fim: `amtool silence add` exige o comentário e, sem `--duration`, vale uma hora",
      },
      {
        id: "dv-alerta-que-acorda--quem-vigia-o-vigia",
        text: "A regra de taxa cala na queda total: sem compra não há divisão. Junte uma sonda de fora que tenta comprar, com alarme quando ela falha ou some: `probe_success{job='compra'} == 0 or absent(probe_success{job='compra'})`. Se o Prometheus cai, o silêncio parece saúde: crie um alarme que toca sempre e mande-o a um lugar que avisa quando parar de recebê-lo. Teste até o celular tocar, todo mês. Na revisão semanal, alarme que nunca pediu ação sai, com o motivo escrito",
      },
    ],
    tools: [
      "Prometheus e `promtool test rules`",
      "Alertmanager e `amtool`, para conferir a rota e criar silêncio com prazo",
      "Sloth, para gerar as janelas e comparar com a regra feita à mão",
      "Um mês de dados gravado por programa, com panes escondidas",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: alarme a partir da meta",
        url: "https://sre.google/workbook/alerting-on-slos/",
        free: true,
        lang: "en",
        note: "Constrói seis versões da regra e diz o defeito de cada uma; inclui pouco movimento.",
      },
      {
        kind: "documentacao",
        title: "Prometheus: testar regras",
        url: "https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: Alertmanager, com agrupamento, inibição e silêncio",
        url: "https://prometheus.io/docs/alerting/latest/alertmanager/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: práticas de alarme",
        url: "https://prometheus.io/docs/practices/alerting/",
        free: true,
        lang: "en",
        note: "Curta; o fim trata de vigiar o próprio vigia.",
      },
    ],
    ai: {
      strategy:
        "Deixe o assistente escrever os casos de teste, e escreva você a conta do limite. Ele costuma despejar os números conhecidos do livro sem perguntar a sua meta nem o seu movimento, e com meta de 95% isso dá um alarme que nunca toca. Se o teste não reprova uma regra estragada de propósito, peça outro.",
      prompt:
        "Escreva testes para uma regra de alarme minha, e não a regra.\n\nMeta e janela: [ex.: 99,5% em 30 dias]\nConta que fiz para o limite: [cole cada passo]\nRegra atual, com as gravações intermediárias:\n[cole o YAML]\nMovimento: [tentativas por minuto no pico | às 3h]\n\nPrimeiro refaça a minha conta em voz alta, a partir de “que parte do estoque quero perder em quanto tempo”. Se a sua não bater com a minha, pare e mostre o passo.\n\nEntão entregue um arquivo para `promtool test rules` com cinco casos, cada um com nome em português:\na) pane curta e forte, que deve tocar;\nb) tropeço de poucos minutos, que não deve;\nc) erro baixo e constante por dois dias, que deve cair no destino tarefa;\nd) madrugada com pouquíssimas tentativas e uma falha;\ne) conserto: em quantos minutos o alarme cala.\nEm cada caso, explique a série inventada em uma linha e por que escolheu aquele instante de conferência.\n\nPor último, sugira três estragos pequenos na regra (um número, um sinal, uma janela) que os seus testes precisam reprovar. Se algum estrago passaria, acrescente o caso que falta.",
    },
    challenge:
      "Desligue o cluster; bastam Python, `promtool` e `amtool`. Escreva um programa que grave um mês de tentativas de compra, minuto a minuto, com movimento de dia, madrugada quase vazia e três coisas escondidas: uma pane de 46 minutos com 30% de falha, um tropeço de 4 minutos e um vazamento de 2% por dois dias. Rode sobre ele o alarme fixo (2% em cinco minutos), só a janela longa, as duas janelas e as duas com volume mínimo. Entregue a conta do seu limite, a tabela com quantas vezes cada regra tocou, quantas de madrugada, quanto demorou na pane e quanto levou para calar, o arquivo de teste passando no `promtool` e reprovando a regra estragada, e a rota do Alertmanager provada com `amtool config routes test`.",
    mastery: [
      "Deduz o limite de ritmo a partir da parte do estoque e da janela, sem consultar tabela.",
      "Explica o que cada uma das duas janelas acrescenta.",
      "Prova com teste que a regra toca na pane e fica calada no tropeço.",
      "Compara duas regras no mesmo período por avisos, atraso e madrugadas.",
      "Mostra como saberia que o próprio alarme parou de funcionar.",
    ],
    selfCheck: [
      {
        question:
          "Meta de 99,5% em 30 dias. Que erro dispara um alarme para quem quer agir quando 5% do estoque some em seis horas?",
        answer:
          "No ritmo 1, seis horas gastam 6/720 do estoque, que é 0,83%. Para gastar 5%, o ritmo precisa ser 5 dividido por 0,83, ou 6. O erro permitido é 0,5%, então o alarme dispara com 6 vezes isso: 3%. A janela curta que o acompanha teria meia hora, com o mesmo limite de 3%, para o aviso parar pouco depois do conserto.",
      },
      {
        question:
          "O alarme fixo percebeu a pane no primeiro minuto, e o de duas janelas levou treze. Por que preferir o segundo?",
        answer:
          "Porque o primeiro minuto do fixo chegou depois de dezenas de alarmes falsos no mesmo mês, e aviso em que ninguém acredita não acorda. Treze minutos podem ser muito para o seu caso: aí encurte a janela longa ou aceite perder uma parte menor do estoque, sabendo que os falsos sobem. Dá para medir a troca no mês gravado antes de escolher. O volume mínimo cuida das madrugadas.",
      },
      {
        question: "A regra passou no teste e na vida real não tocou. O que conferir?",
        answer:
          "O caminho depois da regra. O teste prova só a conta: ele não sabe se a métrica em produção tem outro nome, se a série sumiu com o serviço (sem dado, a comparação fica vazia e não toca), se a rota do Alertmanager leva a etiqueta ao plantão, se há silêncio esquecido ou se o celular bloqueou. Provoque uma falha de verdade em ambiente de teste e siga o aviso até o bolso de alguém.",
      },
    ],
  }),

  defineTopic("dv-disponibilidade-em-cadeia", {
    summary:
      "Fazer a conta do conjunto: multiplicar o que é obrigatório, descobrir qual peça tirar do caminho da compra, e impedir que uma sobrecarga curta vire uma queda que não acaba sozinha.",
    why: "Cinco peças ótimas em fila fazem um conjunto mediano, e a multiplicação costuma ficar por fazer. Pior é o que vem depois de uma queda: o movimento já voltou ao normal, e o serviço continua no chão, afogado em gente que insiste. Numa simulação, um minuto de excesso zerou o atendimento útil por mais oito minutos, até o fim do teste, com capacidade de sobra. Os dois problemas pertencem ao desenho do conjunto, e não a um serviço. Dá para decidir com uma folha de papel e um programa de quarenta linhas.",
    subtopics: [
      {
        id: "dv-disponibilidade-em-cadeia--multiplicar",
        text: "O que é obrigatório multiplica. Compra passa por entrada (99,95%), `fila`, `bilhete` e banco (99,9% cada) e pagamento (99,5%), números inventados. O produto dá 99,15%, ou uns 366 minutos de falha em 30 dias, bem pior que a pior peça. A conta supõe falhas independentes; se duas dividem a mesma máquina, caem juntas, e a multiplicação deixa de descrever o que acontece",
      },
      {
        id: "dv-disponibilidade-em-cadeia--tirar-do-caminho",
        text: "Compare onde mexer. Melhorar o banco de 99,9% para 99,99% leva o conjunto de 366 para 328 minutos. Tirar a `fila` do caminho nos dias comuns, 323. Confirmar o pagamento depois, com a reserva guardada, 151. A melhor obra não foi na peça mais fraca nem na mais cara: foi deixar de esperar por ela. Pergunte de cada peça: sem ela, a pessoa ainda consegue sair com algo útil?",
      },
      {
        id: "dv-disponibilidade-em-cadeia--copias",
        text: "Cópia muda a conta: duas de 99%, se falhassem sem relação, dariam 99,99%. O “se” pesa. Cópias costumam dividir versão, configuração, banco e rede, e uma configuração errada derruba todas no mesmo segundo. Então cópia protege contra máquina que morre, e não contra a mudança ruim de ontem. Para essa, o que ajuda é publicar aos poucos e ter volta",
      },
      {
        id: "dv-disponibilidade-em-cadeia--opcional-de-verdade",
        text: "Dependência opcional só é opcional se alguém testou sem ela. O `bilhete` chama `aviso` para mandar o comprovante; com `aviso` fora, a compra deveria terminar e a mensagem sair depois. Deixe a mensagem guardada em `mensagens` e siga. A fila no meio troca falha por atraso, e isso tem prazo: comprovante que chega três horas depois do embarque já é falha",
      },
      {
        id: "dv-disponibilidade-em-cadeia--insistencia",
        text: "Quem falha tenta de novo, e o serviço cansado recebe o triplo. Simulação com 100 atendimentos por segundo: 80 chegando, um minuto de 130, desistência em 5 segundos e três novas tentativas. O pico passou, e a oferta ficou perto de 320 por segundo; o servidor trabalhava sem parar em pedidos que já tinham desistido, e atendia zero de útil. Insista pouco, com espera sorteada, e numa camada só, a mais próxima de quem pediu",
      },
      {
        id: "dv-disponibilidade-em-cadeia--recusar-cedo",
        text: "Recusar cedo salva os outros. A mesma simulação, recusando na chegada quando a espera passaria de um segundo, atendeu 100 por segundo durante todo o pico e voltou ao normal em cerca de um minuto. Recusar custa quase nada; atender tarde custa um lugar inteiro. Ponha limite de espera e de pedidos em andamento, responda `503` com a hora de voltar e deixe a página dizer “a venda está cheia”, em vez de girar",
      },
      {
        id: "dv-disponibilidade-em-cadeia--prioridade",
        text: "Se é preciso recusar, escolha antes quem. No cais há gente na frente do portão: `embarque` vem primeiro; compra, depois; consulta de horário, com cópia antiga servindo; relatório para sem dó. Escreva a ordem e faça o pedido carregar a prioridade. Sem isso, o relatório da diretoria e o barco disputam as mesmas 80 conexões, e ganha quem chegou antes",
      },
      {
        id: "dv-disponibilidade-em-cadeia--protecao-na-entrada",
        text: "Parte da proteção cabe fora do código. Na Gateway API, a rota aceita prazo (`timeouts.request: 5s`), recurso do suporte estendido: confira se o seu controlador o implementa. A entrada também limita pedidos por endereço. O prazo de fora precisa ser maior que o de dentro, senão a entrada desiste enquanto o serviço ainda trabalha. Proteção que nunca foi acionada é suposição; provoque-a em teste",
      },
      {
        id: "dv-disponibilidade-em-cadeia--partida-fria",
        text: "Depois de uma queda geral, tudo volta vazio: cache frio, conexões por abrir e todo mundo esperando na porta. Abra aos poucos, com 10% da entrada, e aumente quando a demora assentar. Suba na ordem das dependências: banco, `mensagens`, `fila`, `bilhete`, `embarque`. E procure o círculo: se o serviço de segredo precisa do cluster e o cluster precisa do segredo, ninguém sobe primeiro",
      },
    ],
    tools: [
      "Folha com o caminho da compra e a disponibilidade de cada peça",
      "Simulação curta em Python, com chegada, fila e insistência",
      "Gateway API com prazo e limite na rota",
      "Toxiproxy, para tirar uma peça opcional e ver se ela era mesmo opcional",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: lidar com falhas em cascata",
        url: "https://sre.google/sre-book/addressing-cascading-failures/",
        free: true,
        lang: "en",
        note: "Leia as partes sobre fila, recusa e partida lenta.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: lidar com sobrecarga",
        url: "https://sre.google/sre-book/handling-overload/",
        free: true,
        lang: "en",
        note: "Traz a ideia de prioridade carregada pelo pedido.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: administrar a carga",
        url: "https://sre.google/workbook/managing-load/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gateway API: prazo de pedido",
        url: "https://gateway-api.sigs.k8s.io/guides/user-guides/http-timeouts/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que discuta quais peças são mesmo obrigatórias, contando a história da compra sem cada uma. A multiplicação e a simulação ficam num programa que você roda. Quando ele propuser nova tentativa como solução para tudo, pergunte quantas chamadas chegam na última peça com três camadas insistindo.",
      prompt:
        "Desenhei o caminho de uma compra e quero descobrir o que não precisa estar nele.\n\nPeças em ordem, com a disponibilidade medida ou suposta (diga qual): [liste]\nO que duas ou mais dividem (máquina, banco, rede, configuração): [liste]\nPrazo e número de novas tentativas em cada chamada: [liste]\nO que a pessoa precisa ter na mão ao sair: [ex.: código da reserva]\n\nVá peça por peça e conte, em duas linhas, a compra com aquela peça fora do ar. Classifique: impede a compra, atrasa parte dela, ou ninguém percebe na hora. Se a história depender de regra de negócio, me pergunte.\nPara as que só atrasam, diga o que guardar, onde, e a partir de quando o atraso vira falha.\nMultiplique as tentativas: quantas chamadas a última peça recebe no pior caso? Aponte a camada em que eu deveria manter a insistência e justifique.\nConfira os prazos de fora para dentro e marque onde quem chama desiste antes de quem é chamado.\nListe as falhas que derrubam mais de uma peça ao mesmo tempo, porque a minha conta de multiplicar não as enxerga.\n\nNão calcule a disponibilidade final: deixe a fórmula montada, que eu calculo e confiro.",
    },
    challenge:
      "Só papel e Python, com o cluster desligado. Desenhe o caminho da compra com cinco peças e os números do texto. Calcule o conjunto e três melhorias diferentes, em minutos por mês. Depois escreva a simulação: 100 atendimentos por segundo, 80 pedidos chegando, um minuto de 130, desistência em 5 segundos, até três novas tentativas. Rode dez minutos em três versões: sem proteção, sem insistência, e com recusa quando a espera passa de um segundo. Entregue a folha com as contas, o gráfico de oferecido e de atendido útil por segundo nas três, quanto cada uma levou para voltar ao normal, a ordem de prioridade dos seus pedidos e a prova, com `aviso` desligado, de que a compra termina.",
    mastery: [
      "Calcula a disponibilidade de um caminho e diz quando a multiplicação não vale.",
      "Escolhe a peça que mais compensa tirar do caminho, com a conta.",
      "Mostra numa simulação por que o serviço não volta sozinho depois do pico.",
      "Define quem é recusado primeiro e prova que a recusa funciona.",
    ],
    selfCheck: [
      {
        question:
          "O movimento voltou ao normal há dez minutos e o serviço continua sem atender. Como é possível?",
        answer:
          "A fila está cheia de pedidos cujos donos já desistiram e pediram de novo. O servidor gasta a capacidade inteira respondendo a quem não está mais ouvindo, os vivos esperam, desistem e insistem. O ciclo se sustenta sem o pico. Sai-se cortando a entrada por um momento, esvaziando a fila e abrindo aos poucos. Para não acontecer de novo, limite a espera e recuse na chegada.",
      },
      {
        question: "Pus três cópias do `bilhete` e a disponibilidade quase não mudou. Por quê?",
        answer:
          "As cópias protegem contra a morte de uma delas, e provavelmente não era essa a causa das falhas. Se elas vêm de configuração errada, versão ruim ou banco cheio, as três caem juntas. Olhe os últimos incidentes e conte quantos uma cópia a mais teria evitado. Muitas vezes o retorno maior está em tirar uma peça do caminho obrigatório ou em publicar aos poucos.",
      },
      {
        question: "Recusar passageiro não é pior do que fazê-lo esperar?",
        answer:
          "Depende de quanto. Esperar quatro segundos e comprar é melhor. Esperar quarenta, desistir e tentar de novo é o pior caso: a pessoa não comprou e ainda gastou a vaga de outra. A recusa rápida, com a hora de voltar ou uma posição na `fila`, dá informação a quem fica de fora e mantém cem atendidos por segundo dentro. Meça as duas versões com a simulação e compare os atendidos.",
      },
    ],
  }),

  defineTopic("dv-carga-antes-do-feriado", {
    summary:
      "Partir da data no calendário e chegar a uma decisão assinada: quantas compras por minuto na véspera, onde o serviço dobra, quantas cópias, com que teto e o que a fila de espera diz às pessoas.",
    why: "Na sexta antes do feriado, a pergunta “aguenta?” chega tarde. Se a resposta for não, sobra comprar máquina às pressas e torcer. Uma semana antes ainda dá para subir o mínimo de cópias, pôr teto, ensaiar a fila de espera ou mudar o horário da promoção. O ensaio também desmonta uma ilusão: a cópia que nasce sozinha chega atrasada, e, sem teto, ela pode derrubar o banco que todas dividem. O que sai deste tópico é uma folha com número, dono e hora.",
    subtopics: [
      {
        id: "dv-carga-antes-do-feriado--do-calendario-ao-numero",
        text: "Comece pelo ano passado, com dados inventados aqui: 18 mil tentativas de compra na véspera, 30% delas entre 17h e 19h. São 5.400 em 120 minutos, 45 por minuto na média. O pior minuto costuma ficar bem acima da média; no registro deste caso foi o dobro, 90. Arredonde para 100 e escreva a origem de cada passo. Cada compra passa por cinco telas: 500 pedidos por minuto, ou 8 por segundo",
      },
      {
        id: "dv-carga-antes-do-feriado--imitar-gente",
        text: "O roteiro do k6 precisa imitar gente: ver horário, escolher lugar, pagar, com pausas e desistências. Use chegada constante (`constant-arrival-rate`), em que as pessoas continuam chegando mesmo com o servidor lento, e suba por degraus. Se aparecer `dropped_iterations`, o gerador não conseguiu manter o ritmo combinado: a conta daquele degrau não vale como carga cheia. Rode o gerador fora da máquina que está sendo medida",
      },
      {
        id: "dv-carga-antes-do-feriado--achar-o-joelho",
        text: "O joelho é o ponto em que um pouco mais de carga custa muito mais espera. Num servidor de exemplo com 4 conexões de 50 ms, o teto teórico é 80 por segundo. Com k6 2.4, 95 em cada 100 pedidos ficaram abaixo de 60 ms a 30 por segundo, de 56 ms a 72, de 250 ms a 78, e de 1,9 segundo a 90. Nenhum erro em nenhum degrau: só a demora contou. Trabalhe bem abaixo do joelho, porque gente chega em bandos e o k6 espaça por igual",
      },
      {
        id: "dv-carga-antes-do-feriado--o-que-enche-primeiro",
        text: "Descubra o que enche primeiro, com os painéis da fase 9 abertos durante o ensaio: processador, conexões do banco, conexões até o pagamento ou a própria fila. Suba só aquela peça e repita; se o joelho não andar, a culpa era de outra. No caso das balsas são as 80 conexões do banco. Mais cópia do `bilhete` não cria conexão, e pode piorar tudo",
      },
      {
        id: "dv-carga-antes-do-feriado--copia-atrasada",
        text: "A cópia automática (HPA) soma atrasos: a medida é lida de tempos em tempos, a conta roda a cada 15 segundos por padrão, e a cópia ainda precisa partir. Num cluster kind com Kubernetes 1.37 e serviço que leva 10 segundos para subir, da carga até a primeira cópia nova atender passaram 46 segundos, com a imagem já na máquina. Pico que cresce em um minuto encontra as cópias antigas. Por isso, para data conhecida, suba o mínimo antes, por commit",
      },
      {
        id: "dv-carga-antes-do-feriado--dois-donos-das-copias",
        text: "Com entrega por Git, o número de cópias tem dois donos: o HPA sobe para 5, e o `selfHeal` devolve para 3. Antes de criar o HPA, ponha na `Application`, ou no molde do `ApplicationSet`, `ignoreDifferences` para `/spec/replicas` do Deployment (ou Rollout) e `syncOptions: [RespectIgnoreDifferences=true]`; sem a segunda, cada publicação volta a 3. Só depois tire a linha `replicas` do arquivo: tirada antes, no laboratório, o serviço caiu para uma cópia por 8 segundos",
      },
      {
        id: "dv-carga-antes-do-feriado--medida-melhor",
        text: "A conta do HPA é cópias vezes medida, dividido pelo alvo, arredondado para cima: 4 cópias a 75% com alvo de 60% pedem 5. Processador serve quando é ele que falta. Serviço que passa a vida esperando o banco fica com 20% e nunca pede ajuda; ali, use pedidos em andamento ou tamanho da fila. O KEDA lê o tamanho de uma fila como a `mensagens` e consegue ir a zero, bom para `aviso` e ruim para `embarque`, que não pode acordar com gente no portão",
      },
      {
        id: "dv-carga-antes-do-feriado--teto-que-protege",
        text: "O teto sai do recurso dividido por todos. O banco aceita 80 conexões; reserve 10 para migração e para quem investiga; cada cópia abre 10: cabem 7. Com `maxReplicas: 6`, a troca ainda estoura, porque quem sai segue conectado enquanto termina: na regra padrão, o banco recusou conexões. Com `maxSurge: 0`, `maxUnavailable: 1` e `minReadySeconds: 10`, maior que o tempo de saída, foram 7 vivas e 70 conexões; voltar no meio dela pode somar mais uma. Nó novo demora: deixe-o ligado na véspera",
      },
      {
        id: "dv-carga-antes-do-feriado--fila-honesta",
        text: "Acima do teto, alguém espera, e a `fila` precisa dizer a verdade. Com 60 entradas por minuto e 340 pessoas à frente, a previsão é de uns 6 minutos: mostre posição e hora, atualize, guarde o lugar de quem fechou a aba e avise quando os lugares do barco acabarem. O limite da `fila` é o mesmo número do teto, visto de fora; mudar um sem o outro foi a causa do incidente da véspera",
      },
      {
        id: "dv-carga-antes-do-feriado--ensaio-e-decisao",
        text: "Ensaie num ambiente com os mesmos limites, passageiros inventados, pagamento de mentira e `aviso` sem mandar nada. Em produção, só depois do último barco, com compras marcadas e botão de parar. Desligue antes o que não faz parte: num laboratório de casa, painel e registros. Uma semana antes, assine a folha: carga esperada, joelho, mínimo, teto, limite da `fila`, quem está de plantão e em que número se desliga a promoção",
      },
    ],
    tools: [
      "k6, com chegada constante e `thresholds`",
      "HorizontalPodAutoscaler com mínimo e teto justificados",
      "Painéis de saturação da fase 9",
      "Folha da véspera, assinada uma semana antes",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "k6: tipos de teste",
        url: "https://grafana.com/docs/k6/latest/testing-guides/test-types/",
        free: true,
        lang: "en",
        note: "Compare o teste de pico com o de ruptura; aqui você usa os dois.",
      },
      {
        kind: "documentacao",
        title: "k6: chegada constante",
        url: "https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: cópia automática por medida",
        url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/",
        free: true,
        lang: "en",
        note: "Traz a conta, a folga de 10% e a espera de 5 minutos antes de reduzir.",
      },
      {
        kind: "documentacao",
        title: "KEDA: escalar por evento",
        url: "https://keda.sh/docs/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para transformar o registro de um dia comum num roteiro de teste, e para achar o passo da sua conta sem origem. Os números do ensaio vêm da ferramenta. Antes de rodar o que ele escreveu, confira o endereço de destino: um roteiro de carga apontado para produção é uma queda com hora marcada.",
      prompt:
        "Preciso decidir a capacidade de um serviço para uma data. Trabalhe em três rodadas e pare no fim de cada uma.\n\nData e motivo: [ex.: véspera de feriado]\nMovimento do último evento parecido: [total do dia, horas cheias, pior minuto]\nO que mudou desde então: [ex.: venda pelo celular, promoção]\nCaminho da pessoa: [telas em ordem e pausa típica]\nLimites que conheço: [conexões do banco, máquinas, cota do pagamento]\n\nRodada 1. Refaça comigo a passagem de “pessoas no dia” para “pedidos por segundo no pior minuto”. Cada linha com número, origem e o quanto eu confio nele. Pergunte pelo que falta em vez de preencher.\n\nRodada 2. Escreva o roteiro do k6 com chegada constante em cinco degraus, pausas, 15% de desistência na tela de pagamento e uma marca em cada pedido. O destino vem de variável de ambiente e o roteiro se recusa a rodar se ela estiver vazia. Diga o que eu devo olhar para saber se foi o gerador que não aguentou.\n\nRodada 3. Eu colo os resultados. Aponte entre quais degraus está o joelho, que recurso encheu e monte a folha de decisão com mínimo, teto e limite de entrada, mostrando a divisão que protege o recurso compartilhado.",
    },
    challenge:
      "Prepare a véspera inventada do texto. Faça a conta do calendário até pedidos por segundo. Escreva o roteiro do k6 e rode cinco degraus contra um serviço seu com um limite escondido por outra pessoa (conexões, processador ou espera). Ache o joelho e diga o que encheu, antes de ela contar. Num cluster local, com painel e registros desligados, ponha HPA com mínimo e teto justificados e cronometre da carga à primeira cópia atendendo. Entregue a conta com origens, a tabela dos degraus (oferecido, atendido, demora, erros, `dropped_iterations`), o tempo da cópia, a mensagem da `fila` para a pessoa de número 340 e a folha da véspera assinada.",
    mastery: [
      "Sai do movimento do ano passado e chega a pedidos por segundo, com a origem de cada passo.",
      "Localiza o joelho e distingue servidor lento de gerador esgotado.",
      "Justifica mínimo e teto de cópias pelo recurso que todas dividem.",
      "Mede quanto a cópia automática demora e decide o que subir antes.",
    ],
    selfCheck: [
      {
        question: "O ensaio não teve erro nenhum até 90 por segundo. O serviço aguenta 90?",
        answer:
          "Sem erro não quer dizer bem. No exemplo do texto, a 90 por segundo os 5% mais lentos passaram de 1,9 segundo, e o k6 deixou de lançar parte das chegadas. Os pedidos estavam numa fila que crescia, e um teste mais longo acabaria em tempo esgotado. O limite útil está antes do joelho, por volta de 70. Escreva o critério de demora antes de rodar, para ele não se mexer depois do resultado.",
      },
      {
        question: "O HPA já existe. Por que subir o mínimo de cópias na véspera?",
        answer:
          "Porque a data é conhecida e a cópia automática chega depois. Entre medir, decidir, partir e atender passou quase um minuto no laboratório, com imagem baixada e máquina sobrando. Se precisar de nó novo, são minutos. A abertura da venda enche em segundos. Suba o mínimo na manhã da véspera, por commit no arquivo do HPA, deixe a cópia automática para o que você não previu e marque a hora de voltar ao mínimo antigo.",
      },
      {
        question: "Dobrei as cópias do `bilhete` e a demora piorou. O que houve?",
        answer:
          "O gargalo não era ele. Se o que falta é conexão com o banco, o dobro de cópias pede o dobro de conexões, e as consultas passam a disputar entre si ou são recusadas. Volte ao número anterior, olhe o que estava cheio e calcule o teto por ali. Mais cópia ajuda quando a cópia é o limite. Quando o limite está atrás dela, quem ajuda é a `fila`, uma consulta mais barata ou um cache.",
      },
    ],
  }),

  defineTopic("dv-quebrar-de-proposito", {
    summary:
      "Fazer experimento de falha com hipótese escrita, alcance pequeno e parada automática: cópia que morre, rede lenta, dependência que recusa e disco cheio, conferindo também se o alarme avisou.",
    why: "O desenho diz que, sem o `aviso`, a compra continua. Alguém já desligou o `aviso` com gente comprando? O plano B que nunca foi usado costuma guardar um prazo de 30 segundos, uma senha antiga ou uma dependência que ninguém lembrava. Quebrar de propósito é descobrir isso numa terça às 10h, com a equipe olhando e um botão de parar, e não na véspera. O que separa experimento de bagunça é a frase escrita antes: o que esperamos, o que nos faria parar e quem está sabendo.",
    subtopics: [
      {
        id: "dv-quebrar-de-proposito--hipotese",
        text: "Escreva a hipótese de um jeito que possa dar errado: “com o banco respondendo dois segundos mais devagar, 95 em cada 100 compras terminam em menos de três segundos e ninguém recebe erro”. Junte a medida normal de agora, o tamanho do estrago aceito, quanto dura e a ordem de parar. “Vamos ver o que acontece” não ensina, porque qualquer resultado parece normal depois",
      },
      {
        id: "dv-quebrar-de-proposito--comecar-pequeno",
        text: "Comece no laboratório; depois homologação; produção só quando os dois já não surpreendem. Sempre em horário comercial, com aviso no canal e o plantão ciente. O alcance é a menor fatia que responda à pergunta: uma cópia entre quatro, uma rota, um por cento das compras. Já sabe que vai quebrar? Não precisa do experimento, precisa do conserto",
      },
      {
        id: "dv-quebrar-de-proposito--botao-de-parar",
        text: "A parada é automática e testada antes. Um laço lê a medida a cada cinco segundos e desfaz a falha se ela passar do limite ou sumir: sem medida, pare. Agende também o fim, antes de ligar a falha: no Chaos Mesh é o campo `duration`; o Toxiproxy não tem prazo, então deixe rodando, na máquina dele, `sleep 300; toxiproxy-cli toxic remove -n atraso banco`. Tenha o comando de desfazer num papel e ensaie a parada: botão que você nunca apertou não conta",
      },
      {
        id: "dv-quebrar-de-proposito--copia-que-morre",
        text: "Primeira falha: apague uma cópia sob carga com `kubectl delete pod NOME --grace-period=0 --force` e conte os pedidos perdidos no k6. No laboratório, com quatro cópias, 4.000 pedidos e saída educada, não caiu nenhum. Não foi queda: o programa ainda foi avisado. Matar o processo com `kill -9`, de dentro do nó, derrubou 3, até a entrada tirar a cópia da lista. Depois apague a cópia de um serviço que tenha uma só, nunca a do banco nem a da `mensagens`, e veja quem para",
      },
      {
        id: "dv-quebrar-de-proposito--rede-lenta",
        text: "Segunda: rede lenta, que engana mais que rede caída. O Toxiproxy fica entre o `bilhete` e o banco, e `toxiproxy-cli toxic add -n atraso -t latency -a latency=2000 banco` atrasa as respostas. Com 20 compras juntas e prazo de 30 segundos, 16 em 40 foram recusadas porque as conexões ficaram presas, e a mediana foi de 0,26 para 5 segundos. Com prazo de 300 ms, todas falharam, e depressa. Nenhum dos dois é bom: o experimento serve para escolher sabendo o preço",
      },
      {
        id: "dv-quebrar-de-proposito--recusa-e-disco-cheio",
        text: "Terceira: dependência que recusa. `toxiproxy-cli toggle banco` fecha a porta e o erro volta em 30 ms; veja se o seu código insiste sem pausa. Quarta: disco cheio. Num contêiner com `--tmpfs /dados:size=8m`, encha a pasta e grave um arquivo com `>`: ele é criado e fica com zero byte. Se fosse a configuração antiga, você a teria perdido. Grave ao lado, confira e só então troque o nome",
      },
      {
        id: "dv-quebrar-de-proposito--o-alarme-tambem",
        text: "Todo experimento testa duas coisas: o serviço e o aviso. Anote a hora em que a falha começou, a hora em que o alarme tocou e se o texto dele levaria alguém ao lugar certo. Falha sem alarme, com gente sentindo, vale mais que o resto da tarde. E o contrário também ensina: se tocou o alarme do banco quando a rede é que estava lenta, a mensagem manda a pessoa para o lado errado",
      },
      {
        id: "dv-quebrar-de-proposito--achado-com-dono",
        text: "Achado sem dono vira lembrança. Registre em cinco linhas: hipótese, o que aconteceu, prova, conserto e data de repetir. O experimento só termina quando a mesma falha é aplicada de novo e a hipótese se sustenta. O que passou a se sustentar vira teste no pipeline: subir `bilhete` com o Toxiproxy no meio, ligar o atraso e reprovar a mudança se a compra passar do prazo",
      },
      {
        id: "dv-quebrar-de-proposito--dia-de-ensaio",
        text: "Uma vez por trimestre, junte a equipe: uma pessoa escolhe a falha em segredo, outra conduz, as demais atendem como num dia ruim, com os papéis da próxima fase. Ainda não é hora se falta painel, alarme ou volta de versão: aí o experimento só confirma o que já se sabe. No Kubernetes, o Chaos Mesh aplica as mesmas falhas por arquivo, com alcance e duração declarados; comece pelo que você entende à mão",
      },
    ],
    tools: [
      "Toxiproxy, para atrasar e cortar uma dependência",
      "`kubectl delete pod` com carga do k6 ligada",
      "Contêiner com disco pequeno (`--tmpfs`)",
      "Ficha de experimento: hipótese, alcance, parada, resultado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Princípios de Chaos Engineering",
        url: "https://principlesofchaos.org/pt/",
        free: true,
        lang: "pt-BR",
        note: "Uma página, em português: estado estável, hipótese e alcance.",
      },
      {
        kind: "ferramenta",
        title: "Toxiproxy",
        url: "https://github.com/Shopify/toxiproxy",
        free: true,
        lang: "en",
        note: "A tabela de falhas possíveis está no próprio README.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: testar para ter confiança",
        url: "https://sre.google/sre-book/testing-reliability/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Chaos Mesh: documentação",
        url: "https://chaos-mesh.org/docs/",
        free: true,
        lang: "en",
        note: "Para quando a falha já for conhecida e você quiser repeti-la por arquivo.",
      },
    ],
    ai: {
      strategy:
        "O assistente serve de advogado do diabo: ele lê o desenho e aposta onde a hipótese cai, e você confere no laboratório. Nunca dê a ele acesso para aplicar a falha. Se as apostas forem genéricas, mostre os prazos e as novas tentativas de cada chamada, que é onde costuma estar o defeito.",
      prompt:
        "Vamos apostar. Eu descrevo um sistema e uma falha que pretendo provocar em laboratório; você tenta prever o que vai contra a minha hipótese.\n\nSistema: [peças e quem chama quem]\nPrazo, novas tentativas e tamanho do conjunto de conexões em cada chamada: [liste]\nFalha: [ex.: banco 2 segundos mais lento por 5 minutos]\nMinha hipótese: [o que continua funcionando, com número]\nParada: [medida, limite e o comando que desfaz]\n\nFaça três apostas, da mais provável para a mais estranha. Em cada uma: a sequência de acontecimentos segundo a segundo, a medida em que eu veria primeiro e o que provaria que você errou.\nDepois examine a minha parada: o que acontece se a medida sumir junto com a falha? Se o meu computador desligar? Se a falha sair e o serviço não voltar?\nSugira uma versão do experimento com metade do alcance que ainda responda à mesma pergunta.\n\nNão escreva comando que aplique falha fora de um laboratório local. Quando eu trouxer o resultado, marque cada aposta como certa ou errada e me ajude a escrever o achado em cinco linhas, com dono e data.",
    },
    challenge:
      "Deixe um cluster pequeno só para a cópia que morre e desligue os painéis que não usar. Suba o `bilhete` com quatro conexões e o Toxiproxy entre ele e o banco. Escreva quatro fichas, uma por falha: cópia que morre, rede lenta, dependência que recusa e disco cheio. Preencha a hipótese com número antes de rodar. Faça o laço de parada e prove que ele desfaz a falha sozinho. Rode as quatro com carga, conserte a pior e repita aquela. Entregue as fichas com hipótese e resultado, os números antes, durante e depois, a hora da falha e a hora do alarme, a prova da parada automática, e um teste de pipeline que reprova se o conserto for desfeito.",
    mastery: [
      "Escreve hipótese com número, alcance, duração e parada.",
      "Prova que a parada automática desfaz a falha sem ninguém por perto.",
      "Explica por que dependência lenta pode fazer mais estrago que dependência morta.",
      "Registra em cada experimento se o alarme tocou, quando e o que dizia.",
      "Transforma um achado em conserto e em teste que roda a cada mudança.",
    ],
    selfCheck: [
      {
        question:
          "Com o banco 2 segundos mais lento, parte das compras recebeu recusa imediata. De onde veio, se o banco respondia?",
        answer:
          "Do próprio serviço. Cada pedido segurou uma conexão por mais de dois segundos, as quatro ficaram ocupadas e a espera por uma livre passou do limite. Quem chegou depois foi recusado sem nem falar com o banco. A lentidão virou falta de vaga. O conserto mexe em prazo, em limite de espera e no número de pedidos aceitos, e a repetição do experimento diz se a troca valeu.",
      },
      {
        question: "Rodei o experimento, nada quebrou e o alarme não tocou. Foi perda de tempo?",
        answer:
          "Não, se a hipótese tinha número e a falha foi mesmo aplicada. Confira isso primeiro: o atraso aparece na medida da chamada ao banco? Aplicado, você ganhou uma afirmação com prova, que vale para esta versão e esta carga. Guarde a data. O silêncio do alarme também está certo se ninguém sentiu nada. Repita com um passo a mais, até achar o ponto em que deixa de valer.",
      },
      {
        question: "Quando a equipe ainda não deve fazer experimento em produção?",
        answer:
          "Quando não consegue ver o efeito nem desfazê-lo. Sem medida do que a pessoa sente, o estrago passa despercebido; sem volta de versão ensaiada, um achado vira incidente comprido. Também espere se há falhas conhecidas na lista, porque consertar o que já se sabe rende mais. O laboratório não tem essas exigências: matar uma cópia no cluster local já ensina bastante e não incomoda ninguém.",
      },
    ],
  }),

  defineTopic("dv-perder-tudo-e-voltar", {
    summary:
      "Refazer o ambiente inteiro num lugar vazio, com relógio: quanto dado se perde, quanto tempo leva, em que ordem as peças sobem e o que não estava escrito em lugar nenhum.",
    why: "O cluster sumiu. Você tem o Git, tem a cópia do banco, e a frase “está tudo no código” na apresentação do trimestre. O ambiente sobe, e o `bilhete` não parte: falta um segredo que alguém criou à mão há um ano. Depois falta a chave que abre a cópia, e ela estava guardada no cluster que sumiu. Restaurar uma máquina é assunto de Linux, e restaurar um banco, de Full Stack. Aqui volta o conjunto, e o que costuma falhar é a ordem entre peças que funcionam.",
    subtopics: [
      {
        id: "dv-perder-tudo-e-voltar--dois-numeros",
        text: "Dois números por serviço, perguntados a quem usa. Quanto dado posso perder (RPO)? Passagem vendida: cinco minutos, porque dá para conferir com o banco do cartão. Posição na `fila`: tudo, a pessoa entra de novo. Em quanto tempo precisa voltar (RTO)? `embarque`: 30 minutos, com lista em papel até lá. Pergunte pelo que a pessoa faria nesse intervalo; “zero para tudo” costuma mudar quando se mostra o preço",
      },
      {
        id: "dv-perder-tudo-e-voltar--o-que-nao-esta-no-git",
        text: "Faça a lista do que não está no Git: dado do banco, segredos criados à mão, chave que abre os arquivos cifrados, endereços e certificados, contas e permissões na nuvem, imagens no registro, configuração feita clicando. Para cada item: onde está a cópia, quem alcança, e a última vez que alguém a usou. Compare com o que existe no cluster (`kubectl get secret,configmap,pvc -A`), porque a memória de cada um é otimista",
      },
      {
        id: "dv-perder-tudo-e-voltar--ordem",
        text: "A ordem segue quem precisa de quem: acesso das pessoas, rede e nomes, segredos, banco com dado, `mensagens`, `fila`, `bilhete`, `embarque`, `aviso`, e só então abrir a porta. Desenhe as setas e procure volta fechada: o cofre que roda no cluster, o cluster que precisa do cofre; o registro de imagens dentro do que caiu. Cada volta precisa de uma peça guardada fora",
      },
      {
        id: "dv-perder-tudo-e-voltar--ferramenta-tambem-caiu",
        text: "A ferramenta de reconstruir também caiu. Pipeline, registro e repositório podem morar no mesmo lugar que o resto. Tenha um caminho de partida que caiba num computador: clone do Git em dia, os programas nas versões certas, as imagens essenciais num arquivo e o acesso à conta por uma pessoa que não depende do sistema de entrada da empresa. Ensaie com esse computador, e não com o seu",
      },
      {
        id: "dv-perder-tudo-e-voltar--com-relogio",
        text: "Refaça num lugar vazio, com relógio. No laboratório, um cluster kind de dois nós apagado de propósito: 41 segundos até o cluster, 60 com as imagens dentro, 102 com o Argo CD de pé, 104 com os objetos criados pelo Git. E parou: `CreateContainerConfigError`, porque o segredo de acesso ao banco nunca esteve no repositório. Com ele, tudo ficou verde aos 120, e o banco estava vazio. Na vida real, o tempo vai embora na procura",
      },
      {
        id: "dv-perder-tudo-e-voltar--restaurar-e-contar",
        text: "Restaure com a entrada fechada: o Git sobe o `bilhete` junto com o banco vazio, e uma venda ali basta para a restauração falhar por chave repetida. Crie antes os papéis do banco, que o `pg_dump` não leva, e use `pg_restore --clean --if-exists --single-transaction`, que apaga o que houver no destino. Compare contagem e soma com as de antes: no laboratório voltaram 40.000 com a mesma soma, e faltaram as 120 vendidas depois. É a perda aceita: escreva como repará-la",
      },
      {
        id: "dv-perder-tudo-e-voltar--estado-do-cluster",
        text: "O cluster guarda o próprio estado no etcd, e há quem copie só ele (`etcdctl snapshot save`). Serve para o mesmo cluster voltar depressa. Não traz o conteúdo dos discos, e contém os segredos, então a cópia deve ser cifrada. Se tudo está escrito no Git, refazer do zero costuma ser mais limpo. O Velero copia objetos e volumes do Kubernetes, útil para o que não nasceu do Git; num serviço de nuvem, você nem alcança o etcd",
      },
      {
        id: "dv-perder-tudo-e-voltar--chave-que-abre",
        text: "Cópia cifrada sem a chave é ruído. Guarde a chave fora do ambiente que ela protege, em dois lugares, com duas pessoas que consigam chegar a ela, e teste abrindo uma cópia de verdade num computador limpo. Mantenha também uma cópia que a conta do dia a dia não possa apagar: quem invade ou erra com aquela conta leva junto o que ela alcança",
      },
      {
        id: "dv-perder-tudo-e-voltar--papel-e-repeticao",
        text: "O roteiro precisa ser lido sem rede: impresso ou num celular, com telefones, ordem, comandos e o que esperar ver em cada passo. Quem conduz o ensaio é quem não escreveu o documento. Anote cada pergunta que a pessoa fez, corrija o texto e repita até caber na promessa. Se o melhor ensaio deu 50 minutos e a promessa diz 30, mude o sistema ou mude a promessa",
      },
    ],
    tools: [
      "Cluster local que pode ser apagado, com o resto desligado",
      "`pg_dump` e `pg_restore`, com contagem antes e depois",
      "Lista do que não está no Git, com dono e data do último uso",
      "Roteiro impresso e um cronômetro",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: integridade de dados",
        url: "https://sre.google/sre-book/data-integrity/",
        free: true,
        lang: "en",
        note: "Defende que o que importa é a restauração, e não a cópia.",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: operar o etcd, com cópia e restauração",
        url: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Velero: documentação",
        url: "https://velero.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST SP 800-34: planejamento de contingência",
        url: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final",
        free: true,
        lang: "en",
        note: "Consulte os modelos do anexo para montar o seu roteiro.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para achar dependência em círculo e pergunta sem resposta no seu roteiro: ele lê como quem nunca viu o sistema, que é a situação do dia ruim. Ele também aceita passos vagos com facilidade, então peça que marque cada um sem comando ou sem resultado esperado. Nomes de segredos podem entrar na conversa; valores, nunca.",
      prompt:
        "Você acabou de ser contratado, são 3h, o ambiente inteiro sumiu e quem conhece o sistema está num avião. Leia o meu roteiro e tente executá-lo mentalmente.\n\nRoteiro:\n[cole, sem valores de segredo]\nPeças e de quem cada uma depende: [liste]\nOnde ficam: repositório [local], registro de imagens [local], cópias [local], chave das cópias [quem]\nPromessa: perder até [tempo] de dados e voltar em [tempo]\n\nSiga passo a passo e pare em cada ponto onde você, sem me perguntar, não saberia continuar. Para cada parada escreva: o passo, o que falta (acesso, comando, valor esperado, decisão) e onde eu deveria ter escrito isso.\nDepois desenhe as dependências em texto e aponte qualquer círculo, inclusive os disfarçados, como o sistema de senhas que exige a rede que ainda não voltou.\nDiga qual conta de acesso, se perdida, impede tudo o que vem depois.\nEstime apenas quais passos podem correr ao mesmo tempo; os minutos eu meço no ensaio.\n\nTermine com as cinco perguntas que você me faria por telefone se eu atendesse por um minuto só.",
    },
    challenge:
      "Monte num cluster local o `bilhete` com banco, entregue por Git, e deixe de fora do repositório uma peça de propósito (peça a outra pessoa que escolha qual). Grave quantas passagens há e a soma, tire a cópia, venda mais algumas e apague o cluster. Com o cronômetro ligado e só o roteiro impresso, refaça tudo num lugar vazio, restaure e confira. Repita uma vez, depois de corrigir o roteiro. Entregue as duas tabelas de tempo por passo, a contagem antes e depois com a perda explicada, a lista do que não estava no Git, o desenho da ordem e a comparação com os dois números que você prometeu.",
    mastery: [
      "Obtém de quem usa quanto dado e quanto tempo cada serviço pode perder.",
      "Refaz o ambiente do zero com relógio e compara com a promessa.",
      "Confere a restauração por contagem e explica a diferença.",
      "Encontra uma dependência em círculo e a quebra com uma peça guardada fora.",
    ],
    selfCheck: [
      {
        question: "Tudo está no Git. Por que o serviço refeito não partiu?",
        answer:
          "Porque quase tudo estava. O que se cria à mão uma vez, como um segredo, um endereço ou uma permissão, não aparece no repositório e só faz falta quando o lugar está vazio. O ensaio existe para achar essas peças. Anote cada uma, ponha no Git o que puder (cifrado, se for segredo), e o resto no roteiro, com dono. Depois apague e refaça de novo: a segunda rodada mostra o que a primeira escondeu.",
      },
      {
        question: "A cópia roda toda noite sem erro há um ano. Qual a promessa de perda?",
        answer:
          "Até um dia inteiro de vendas, se a falha vier pouco antes da próxima cópia. E isso supondo que ela abre, o que um ano de execução sem erro não prova. Se quem usa disse cinco minutos, a cópia diária não atende, e é preciso enviar as mudanças ao longo do dia. Restaure uma neste mês, conte as linhas e escreva o número que você pode mesmo prometer.",
      },
      {
        question: "Temos três cópias do serviço em três máquinas. Ainda preciso disso?",
        answer:
          "Precisa. Cópia do serviço protege contra máquina que morre. Um comando errado, uma migração ruim ou uma conta invadida atinge as três ao mesmo tempo, e uma réplica do banco copia o apagamento com a mesma fidelidade com que copia a venda. Para esses casos só serve uma cópia separada, de um instante anterior, que a conta comum não consiga apagar, e um roteiro que alguém já seguiu.",
      },
    ],
  }),
];
