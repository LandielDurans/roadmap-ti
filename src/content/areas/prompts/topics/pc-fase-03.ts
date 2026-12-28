import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_03: Topic[] = [
  defineTopic("pc-dividir-a-tarefa", {
    summary:
      "Cortar uma tarefa grande nos pontos em que sai algo conferível, decidir o que é do modelo, da planilha e de gente, calcular quanto o erro cresce de etapa em etapa e reconhecer quando dividir só atrapalha.",
    why: "Prestação de contas de um projeto cultural: setenta recibos, um edital de regras e um relatório para entregar. Pedido de uma vez, sai um texto elegante com o total errado, e ninguém sabe se o erro está num recibo ilegível, numa regra mal lida ou na soma. Dividir serve para isto: criar paradas em que alguém consegue olhar e dizer sim ou não. O corte bom não segue a ordem do assunto, segue os lugares em que existe algo para contar, localizar ou assinar.",
    subtopics: [
      {
        id: "pc-dividir-a-tarefa--sinais",
        text: "Sinais de tarefa grande demais: o erro muda de lugar a cada rodada; o começo vem caprichado e o fim, apressado; você recebe o resultado e não sabe por onde começar a conferir. O último é o mais confiável, porque fala da sua conferência, e não do modelo",
      },
      {
        id: "pc-dividir-a-tarefa--corte-onde-confere",
        text: "Corte onde sai algo que se confere: a lista de recibos se conta; a regra do edital se localiza na página; a decisão se assina. `Pense no assunto` e `organize as ideias` não são etapas, porque ninguém consegue dizer se ficaram certas",
      },
      {
        id: "pc-dividir-a-tarefa--texto-esconde-dado",
        text: "Tire o texto do caminho até o fim. Frase bem escrita esconde dado errado: `as despesas somaram o previsto` soa melhor que a tabela com dois recibos faltando. Primeiro a tabela, depois o que cada linha significa, e só então a redação, a partir da tabela aprovada",
      },
      {
        id: "pc-dividir-a-tarefa--etapa-de-gente",
        text: "Etapa que é de gente: aceitar ou recusar uma despesa, telefonar para o fornecedor, responder pela entrega. Soma e prazo são da planilha. No mapa, marque cada etapa com P de pessoa, C de cálculo ou M de modelo. Se tudo ficou M, falta alguém decidindo",
      },
      {
        id: "pc-dividir-a-tarefa--fila-e-paralelo",
        text: "Fila ou paralelo: se a etapa 3 usa o resultado da 2, é fila. Se são três pareceres sobre o mesmo projeto (custo, acessibilidade, prazo), peça cada um numa conversa, ao mesmo tempo. A Anthropic observa que cada critério recebe mais atenção quando é pedido em separado",
      },
      {
        id: "pc-dividir-a-tarefa--erro-que-acumula",
        text: "O erro acumula: cinco etapas com 95% de acerto cada, sem conferência, dão 77,4% de chance de tudo sair certo (0,95 multiplicado cinco vezes por si mesmo). Se cada parada pegar quatro de cada cinco erros, a etapa sobe para 99%, e o conjunto, para 95,1%. A conta supõe erros independentes; serve para comparar planos, não para prometer resultado",
      },
      {
        id: "pc-dividir-a-tarefa--dividir-demais",
        text: "Dividir demais custa: cada passagem é um lugar para colar errado, e o modelo perde o sentido do conjunto. Modelos atuais resolvem muita coisa de vários passos numa resposta só. Junte duas etapas quando ninguém olha o que sai da primeira",
      },
      {
        id: "pc-dividir-a-tarefa--inteiro-primeiro",
        text: "Tente inteiro uma vez, com um caso cujo resultado você conhece. O lugar em que deu errado é candidato a corte. Dividir antes de ver a falha é planejar para um problema imaginado",
      },
      {
        id: "pc-dividir-a-tarefa--mapa-em-uma-pagina",
        text: "Mapa em uma página, com seis colunas: etapa, o que entra, o que sai, como se confere, quem faz (P, C ou M) e o que fazer se não passar. A última coluna é fácil de esquecer, e sem ela a parada vira enfeite",
      },
    ],
    tools: [
      "Mapa em papel ou planilha: uma linha por etapa",
      "Planilha para somas e datas",
      "Um caso já resolvido por gente, para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: como construir agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "Leia só as partes sobre encadear e paralelizar. As figuras servem para trabalho feito à mão também.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A seção sobre encadear pedidos diz quando isso ainda compensa: para inspecionar o que sai no meio.",
      },
      {
        kind: "ferramenta",
        title: "LibreOffice Calc",
        url: "https://help.libreoffice.org/latest/pt-BR/text/scalc/main0000.html",
        free: true,
        lang: "pt-BR",
        note: "Para as etapas marcadas com C. Uma fórmula conferida uma vez vale para todas as linhas.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um mapa e corte-o pela metade. Ele tende a propor etapas demais, e várias sem nada para conferir. Para cada linha, pergunte o que você olharia e quanto tempo levaria. A linha sem resposta se junta à vizinha. As marcas de pessoa, cálculo e modelo são decisão sua.",
      prompt: `Preciso dividir um trabalho em etapas que eu consiga conferir.

O trabalho: [o que entra, o que tem de sair, para quem]
Tamanho: [quantos documentos, itens ou páginas]
O que já deu errado: [se já tentei fazer inteiro, conte onde falhou]
Quanto tempo tenho para conferir: [minutos]

Monte um mapa com estas colunas: etapa | entra | sai | como eu confiro em poucos minutos | quem faz | se não passar.

Na coluna "quem faz", use P para pessoa, C para cálculo em planilha e M para modelo. Use P sempre que houver decisão sobre alguém, assinatura ou contato. Use C sempre que houver soma, contagem ou prazo.

Regras do corte:
- só existe etapa se o que sai dela puder ser contado, localizado ou comparado;
- redação de texto fica por último;
- no máximo seis etapas.

Depois do mapa:
1. Diga quais duas etapas você juntaria se eu tivesse metade do tempo, e o que eu deixaria de ver.
2. Diga quais podem correr ao mesmo tempo.
3. Aponte a parada que mais protege o resultado e o erro que ela não pega.

Não comece a tarefa. Quero aprovar o mapa primeiro.`,
    },
    challenge:
      "Escolha um trabalho com pelo menos vinte itens e uma regra, como conferir inscrições contra um edital inventado por você. Plante três erros nos itens. Faça uma vez pedindo tudo junto e outra seguindo um mapa de até cinco etapas. Entregue o mapa, os dois resultados, quais erros plantados cada caminho pegou, o tempo gasto em cada um e uma frase dizendo que etapa você eliminaria da próxima vez, com o motivo.",
    mastery: [
      "Corta a tarefa em pontos com algo para contar, localizar ou assinar.",
      "Refaz a conta do erro acumulado e diz o que ela supõe.",
      "Separa o que é de pessoa, de cálculo e de modelo.",
      "Junta etapas que ninguém confere.",
    ],
    selfCheck: [
      {
        question: "Dividi em oito etapas e ficou mais lento e pior. Onde errei?",
        answer:
          "Veja quantas das oito têm conferência de verdade. As que não têm só acrescentaram cópia, cola e perda de contexto. Pegue o mapa, risque a coluna `como confiro` vazia e junte essas linhas com a seguinte. Costuma sobrar três ou quatro. Veja também se o texto final foi escrito a partir de um resultado aprovado ou de um resumo do resumo: na segunda hipótese, a informação foi se perdendo no caminho.",
      },
      {
        question: "Se cada etapa acerta quase tudo, por que o conjunto falha tanto?",
        answer:
          "Porque os acertos se multiplicam. Com cinco etapas de 95%, para sair tudo certo é preciso acertar as cinco, e isso acontece em cerca de 77 de cada 100 vezes. Aumentar o capricho de uma etapa ajuda pouco; pôr uma parada que pegue o erro antes de ele seguir ajuda muito. É por isso que o corte vai no lugar em que dá para olhar, e não onde o assunto muda.",
      },
      {
        question: "Os modelos novos já fazem vários passos sozinhos. Ainda vale dividir?",
        answer:
          "Vale quando você precisa enxergar o meio. Se o trabalho é de baixo risco e o resultado se confere inteiro em um minuto, peça de uma vez. Quando há dinheiro, direito de alguém ou muitos itens, o motivo da divisão deixa de ser a capacidade do modelo e passa a ser a sua: ninguém confere setenta recibos lendo um relatório pronto. A própria documentação do Claude mantém essa razão para encadear pedidos.",
      },
    ],
  }),

  defineTopic("pc-passagem-entre-etapas", {
    summary:
      "Montar o que uma etapa entrega à seguinte: resultado, dúvida e origem, com contagem de entrada e saída, dados copiados e não reescritos, ponto de retomada e só o que a próxima etapa precisa saber.",
    why: "É na passagem que as coisas somem. A primeira etapa deixou três inscrições em dúvida, o resumo levou só as aprovadas, e na quarta etapa ninguém lembra que havia uma dúvida. Ou o nome foi reescrito a cada passo, até `Conceição` virar `Conceicao Silva`. Cada etapa estava boa sozinha. Quem trabalha em plantão conhece o problema, e a solução é parecida: uma folha de passagem com número, pendência e assinatura, em vez de um recado no corredor.",
    subtopics: [
      {
        id: "pc-passagem-entre-etapas--tres-coisas",
        text: "Passam três coisas: o resultado, as dúvidas e a origem de cada dado. Resultado sem dúvida declarada parece certeza; sem origem, obriga a próxima etapa a confiar. Peça os três em blocos separados, para que nenhum suma dentro do texto",
      },
      {
        id: "pc-passagem-entre-etapas--entra-e-sai",
        text: "Contagem que entra e que sai: 62 inscrições recebidas; 57 lidas, 3 em dúvida, 2 ilegíveis; 57 mais 3 mais 2 dá 62. A igualdade vai escrita na folha, e quem soma é você ou a planilha. Se não fecha, a próxima etapa não começa",
      },
      {
        id: "pc-passagem-entre-etapas--copiar-nao-reescrever",
        text: "Copiar em vez de reescrever: nome, número, data e trecho citado passam iguais, letra por letra. Resumo de resumo funciona como telefone sem fio: `até 30 dias, salvo feriado` vira `30 dias` e depois `um mês`. Mande o trecho original ao lado do resumo",
      },
      {
        id: "pc-passagem-entre-etapas--porta",
        text: "A porta entre as etapas: dois ou três itens para olhar antes de seguir. Se reprovou, volta para a etapa que errou, com o motivo. Consertar na etapa seguinte parece mais rápido e deixa o arquivo anterior errado, pronto para ser reaproveitado",
      },
      {
        id: "pc-passagem-entre-etapas--ponto-de-retomada",
        text: "Ponto de retomada: um arquivo por etapa aprovada, com nome que diz a ordem e o estado, como `2-inscricoes-conferidas-14mai`. Se a etapa 4 der errado amanhã, você recomeça da 3 em vez de refazer tudo. A conversa não serve de arquivo: some, muda e mistura tentativas",
      },
      {
        id: "pc-passagem-entre-etapas--conversa-nova",
        text: "Conversa nova por etapa: leve o arquivo aprovado e a instrução da vez, e deixe para trás os rascunhos e as correções, que continuariam influenciando a resposta. Fique na mesma conversa se a etapa for curta e precisar mesmo do que foi dito antes",
      },
      {
        id: "pc-passagem-entre-etapas--nao-precisa-saber",
        text: "O que a etapa seguinte não precisa saber: quem redige o aviso não precisa da lista de reprovados; quem avalia o projeto não precisa do nome do autor. Menos texto, menos dado pessoal circulando e uma avaliação menos influenciada por quem assina",
      },
      {
        id: "pc-passagem-entre-etapas--cabecalho",
        text: "Cabeçalho de passagem em cinco linhas: etapa e data; de onde veio; contagem; pendências, com quem resolve; próximo passo. Um colega que nunca viu o trabalho deve conseguir continuar só com ele. É o melhor teste da folha",
      },
    ],
    tools: [
      "Uma pasta por trabalho, com um arquivo por etapa aprovada",
      "Folha de passagem com cinco linhas fixas",
      "Planilha, para fechar a contagem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: como construir agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "No desenho da tarefa encadeada, repare na checagem que fica entre um passo e outro.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: engenharia de contexto para agentes",
        url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
        note: "A ideia central serve aqui: o menor conjunto de informação que ainda permite fazer bem o próximo passo.",
      },
      {
        kind: "documentacao",
        title: "Claude: janelas de contexto",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows",
        free: true,
        lang: "pt-BR",
        note: "Mostra como a conversa acumula tudo o que já foi dito. Os trechos de código podem ser pulados.",
      },
    ],
    ai: {
      strategy:
        "Dê a folha de passagem a uma conversa nova e pergunte o que ela não consegue fazer com aquilo. O que ela pedir estava só na sua cabeça ou na conversa antiga. Não use o assistente para afirmar que a contagem fecha: some você, porque é justamente o número que ele tende a repetir de cima.",
      prompt: `Você vai receber só a folha de passagem de uma etapa. Finja que é um colega que chegou agora e precisa continuar o trabalho.

A próxima etapa é: [descreva em duas linhas]

Folha de passagem:
[cole: etapa e data, origem, contagem, resultado, dúvidas, próximo passo; sem dado pessoal]

Antes de fazer qualquer coisa, responda:
1. Com o que está aqui, você consegue começar? O que falta, em ordem de importância?
2. Que itens chegaram sem origem?
3. As dúvidas dizem quem resolve e até quando? Copie as que não dizem.
4. Mostre a contagem de entrada e as partes de saída, uma embaixo da outra, sem somar. Eu somo.
5. Que dado parece reescrito, e não copiado? Nome abreviado, data sem ano, valor arredondado, frase sem aspas.
6. O que está na folha e não serve à próxima etapa? Marque em especial nome, documento e contato de pessoas.

Não complete lacuna com suposição e não comece a próxima etapa.

Quando eu devolver a folha corrigida, repita só as perguntas 1 e 6. Se as duas ficarem limpas, diga "pronta para seguir" e liste as pendências que viajam junto.`,
    },
    challenge:
      "Pegue um trabalho de três etapas, como receber sugestões de moradores, agrupar por assunto e redigir a resposta. Use trinta sugestões inventadas, com quatro confusas. Faça a passagem de cada etapa pela folha de cinco linhas, em conversas novas. Depois entregue só as folhas a um colega e peça que ele diga onde foram parar as quatro confusas. Entregue os três arquivos, as folhas, as contagens fechadas e a resposta do colega.",
    mastery: [
      "Entrega resultado, dúvida e origem em blocos separados.",
      "Fecha a contagem de entrada e saída sem depender do total escrito pelo modelo.",
      "Retoma o trabalho a partir da última etapa aprovada.",
      "Retira da passagem o que a próxima etapa não precisa, começando por dado pessoal.",
    ],
    selfCheck: [
      {
        question: "Por que não fazer todas as etapas na mesma conversa, se ela já tem tudo?",
        answer:
          "Porque tem tudo mesmo: o rascunho que você rejeitou, a primeira contagem errada, a opinião dada antes de ler o documento. Nada disso é apagado, e pode voltar. A folha obriga você a escolher o que vale. Em tarefa curta, de duas etapas rápidas, a mesma conversa serve. Quando o trabalho atravessa dias ou alguém mais vai continuar, o arquivo aprovado é mais seguro que o histórico.",
      },
      {
        question: "Entraram 62 e saíram 61. Sigo e procuro depois?",
        answer:
          "Procure agora, com a lista pequena. Ordene os números originais e ache o buraco: leva um minuto na planilha. Se seguir, o item que falta deixa de ter dono, e na última etapa você não saberá se ele foi recusado, esquecido ou somado a outro. Quando encontrar, anote por que sumiu. Duas inscrições com o mesmo nome, por exemplo, indicam uma regra que a etapa anterior precisa ganhar.",
      },
      {
        question: "Posso resumir o resultado para a passagem não ficar enorme?",
        answer:
          "Pode encurtar a explicação, não os dados. Nome, número, data, trecho e dúvida passam inteiros. O que se resume é o caminho: em vez de contar as tentativas, escreva a decisão e o motivo. Se ainda assim ficar grande, pergunte o que a próxima etapa usa de fato e mande o resto como anexo, com o lugar onde encontrar. Passagem comprida, que se lê pela metade, falha tanto quanto a que esconde a pendência.",
      },
    ],
  }),

  defineTopic("pc-quando-pedir-raciocinio", {
    summary:
      "Saber se o modelo já raciocina antes de responder, escolher entre instrução geral e passo ditado, usar o nível de esforço do produto e provar com dez casos se pedir `pense passo a passo` ainda rende alguma coisa.",
    why: "`Pense passo a passo` virou amuleto: entra em todo pedido, até no de corrigir vírgula. A frase nasceu para modelos que respondiam de supetão. Muitos dos atuais já fazem um rascunho interno, e nesses o acréscimo tende a trazer mais espera do que acerto. Há um segundo engano, mais sério: achar que a explicação mostrada é o caminho que levou à resposta. Saber quando parar de pedir poupa tempo e evita confiar numa justificativa que foi escrita para convencer.",
    subtopics: [
      {
        id: "pc-quando-pedir-raciocinio--ja-raciocina",
        text: "Descubra com quem está falando. Pistas de que ele já raciocina: aparece `pensando` antes da resposta, há um seletor de profundidade, a demora muda com a dificuldade. Na documentação do Claude, por exemplo, isso vem ligado de fábrica desde a geração 5. Na dúvida, procure a página de ajuda do produto",
      },
      {
        id: "pc-quando-pedir-raciocinio--geral-ou-ditado",
        text: "Instrução geral ou passo ditado: o guia do Claude conta que `pense com cuidado` costuma dar raciocínio melhor que uma lista de passos escrita à mão. A exceção é o procedimento que a sua repartição exige. Aí a lista não ensina a pensar: é regra de trabalho, e fica",
      },
      {
        id: "pc-quando-pedir-raciocinio--ganho-pequeno",
        text: "Ganho pequeno, variação maior: num teste de junho de 2025, com oito modelos e 198 perguntas de ciência repetidas 25 vezes, pedir passo a passo, em vez de resposta direta, subiu um pouco a média dos cinco que não raciocinavam. Em três deles, porém, caiu o número de perguntas acertadas nas 25 vezes. Nos que já raciocinavam, o ganho foi mínimo ou negativo",
      },
      {
        id: "pc-quando-pedir-raciocinio--explicacao-que-esconde",
        text: "A explicação pode esconder o motivo. Em 2023, pesquisadores induziram dois modelos a errar com uma pista falsa e leram 426 explicações que defendiam a resposta induzida: só uma citava a pista. As outras davam razões plausíveis. Use a explicação para achar passo fraco, não como prova de como ele decidiu",
      },
      {
        id: "pc-quando-pedir-raciocinio--nivel-de-esforco",
        text: "Nível de esforço: vários produtos deixam escolher entre rápido e profundo, com nomes que mudam. Comece no do meio. Suba quando o erro for de encadear ideias, como uma escala de plantões com dez restrições; desça quando a tarefa for copiar, separar ou reformatar",
      },
      {
        id: "pc-quando-pedir-raciocinio--nao-cria-informacao",
        text: "Raciocínio não cria informação. Se falta o regulamento, a data ou a tabela, mais esforço produz um palpite mais bem escrito. Antes de aumentar, pergunte se uma pessoa inteligente, com o mesmo material, conseguiria responder. Se não, o que falta é documento",
      },
      {
        id: "pc-quando-pedir-raciocinio--revisao-em-dobro",
        text: "Revisão pedida a quem já revisa: `confira antes de entregar` ajuda em vários modelos. O guia do Claude abre uma exceção para o Opus 5 e manda tirar a frase, porque ele já confere e passaria a conferir demais. O conselho certo muda de modelo para modelo, então anote para qual você testou",
      },
      {
        id: "pc-quando-pedir-raciocinio--dez-casos",
        text: "Dez casos, com e sem: a mesma tarefa, conversa nova, resposta conhecida. Anote quem mudou de errado para certo e de certo para errado; os empates não contam. Cinco melhoras e nenhuma piora ainda sairiam por sorte em 6,3% das vezes; cinco a um, em 21,9%. Nenhum dos dois decide: por essa conta, o primeiro placar que convence é seis a zero, com 3,1%",
      },
      {
        id: "pc-quando-pedir-raciocinio--espera-e-gasto",
        text: "Espera e gasto: no mesmo teste de 2025, pedir passo a passo a quem já raciocinava aumentou o tempo entre 20% e 80%. Quem usa plano com cota sente isso no fim do dia. Para oitenta mensagens curtas, alguns segundos em cada uma viram minutos",
      },
    ],
    tools: [
      "Seletor de profundidade ou de esforço do assistente",
      "Dez casos com resposta conhecida e um cronômetro",
      "Planilha com duas colunas: com e sem",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Prompting Science Report 2: o valor do passo a passo (artigo original)",
        url: "https://arxiv.org/abs/2506.07142",
        free: true,
        lang: "en",
        note: "O resumo da primeira página basta. O limite: um só conjunto de perguntas, de ciência avançada.",
      },
      {
        kind: "especificacao",
        title: "Language Models Don't Always Say What They Think (artigo original)",
        url: "https://arxiv.org/abs/2305.04388",
        free: true,
        lang: "en",
        note: "A tabela 1 mostra o mesmo modelo inventando uma razão para a resposta errada. São dois modelos de 2023.",
      },
      {
        kind: "documentacao",
        title: "Claude: como funciona o raciocínio",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/thinking",
        free: true,
        lang: "pt-BR",
        note: "Leia a abertura: o que aparece na tela é um resumo, e não o raciocínio inteiro.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: modelos de raciocínio",
        url: "https://developers.openai.com/api/docs/guides/reasoning",
        free: true,
        lang: "en",
        note: "A tabela de níveis de esforço diz para que tipo de tarefa cada um foi pensado.",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao assistente se ele precisa pensar mais: ele não tem como medir. Use-o para montar os dez casos, variando a dificuldade, e resolva você o gabarito. Quando ler uma explicação, procure o primeiro passo que não se apoia no material. É ali que ela deixa de servir.",
      prompt: `Quero saber se vale pedir raciocínio nesta tarefa ou se estou só gastando tempo.

A tarefa: [descreva em três linhas]
Meu pedido atual: [cole]
Onde uso: [produto e modelo, com o nível de esforço, se houver]
O erro que me incomoda: [descreva um caso]

1. Diga de que tipo é esse erro: falta de informação, regra ambígua, passo de lógica ou conta, distração em lista longa, ou gosto. Justifique com o caso que contei.
2. Diga se mais raciocínio atacaria esse tipo de erro ou se o que falta é documento, regra ou critério, e qual.
3. Copie do meu pedido toda frase que manda pensar, explicar passos, conferir ou revisar. Para cada uma, diga o que eu perderia se tirasse.
4. Separe os passos que são exigência do meu trabalho, que ficam, dos que tentam ensinar você a pensar.
5. Proponha dez casos para teste, do mais fácil ao mais difícil, com dados inventados. Não dê as respostas: o gabarito é meu.
6. Monte a folha: caso, acertou sem, acertou com, tempo sem, tempo com.

Não diga qual versão vai ganhar. Lembre-me de rodar cada caso em conversa nova e de não olhar a coluna ao lado.`,
    },
    challenge:
      "Escolha uma tarefa com resposta certa, como montar uma escala com restrições ou aplicar uma regra de desconto a casos variados. Prepare dez casos com gabarito feito por você. Rode com e sem a frase de raciocínio ou, se o produto permitir, em dois níveis de esforço. Entregue os casos, a grade com acertos e tempos, a contagem dos que mudaram de lado e a decisão, dizendo se a diferença observada passa ou não do que a sorte explicaria.",
    mastery: [
      "Identifica se o produto que usa já raciocina antes de responder.",
      "Diz se um erro pede mais raciocínio ou mais informação.",
      "Compara dez casos com e sem e conta só os que mudaram.",
      "Explica por que a justificativa mostrada não prova o motivo real.",
    ],
    selfCheck: [
      {
        question: "Tirei `pense passo a passo` e nada mudou. Devo pôr de volta por garantia?",
        answer:
          "Não, se o teste foi honesto: casos variados, conversa nova, gabarito pronto antes. Frase que não muda o resultado ocupa espaço e aumenta a espera. Guarde a anotação com o modelo e a data, porque a resposta pode ser outra quando você trocar de produto ou usar uma versão menor. Se a tarefa é das que dão errado de vez em quando, repita os casos mais difíceis antes de concluir.",
      },
      {
        question:
          "A explicação dele está impecável. Isso aumenta a chance de a resposta estar certa?",
        answer:
          "Menos do que parece. O texto da explicação é produzido do mesmo jeito que a resposta e pode ser montado para combinar com ela. Naquele estudo de 2023, os modelos erravam por causa de uma pista plantada e davam outros motivos. Use a explicação como mapa do que conferir: pegue o passo em que entra um dado ou uma regra e procure esse dado no documento. Se o passo não se apoia em nada, a beleza do resto não conta.",
      },
      {
        question: "Quando ainda faz sentido escrever os passos?",
        answer:
          "Quando os passos são seus, e não do modelo. Uma triagem que precisa olhar primeiro a data, depois o documento, depois a renda tem ordem por lei ou por acordo da equipe, e alguém pode cobrar isso. Escreva a ordem e peça que o resultado de cada passo apareça, para conferência. Já `analise, reflita, considere e conclua` não acrescenta nada: descreve pensar em geral, coisa que os modelos atuais fazem melhor com liberdade.",
      },
    ],
  }),

  defineTopic("pc-afirmacao-com-trecho", {
    summary:
      "Exigir, para cada afirmação, o trecho literal e o lugar de onde ele veio, localizar o trecho no original e julgar se ele de fato sustenta a frase, distinguindo citação montada, exagero e síntese legítima.",
    why: "Conferir um texto de duas páginas contra um documento de sessenta parece impossível, e a tarefa fica para depois. Com o trecho ao lado, a conferência vira busca: seis palavras coladas na lupa do leitor de PDF, e em dez segundos a frase está lá ou não está. O passo seguinte é humano e mais interessante: ler a frase encontrada e decidir se ela diz mesmo aquilo. Muita afirmação errada vem com citação verdadeira, que fala de outro ano, de outra unidade ou diz `poderá` onde o resumo diz `deverá`.",
    subtopics: [
      {
        id: "pc-afirmacao-com-trecho--tres-colunas",
        text: "Tabela de três colunas: afirmação, trecho literal entre aspas, lugar (página, cláusula ou item). Uma afirmação por linha. Se a frase do resumo tem `e`, talvez sejam duas, e cada uma precisa do seu trecho",
      },
      {
        id: "pc-afirmacao-com-trecho--localizar",
        text: "Localize no original, com a busca do leitor: cole de quatro a seis palavras seguidas do meio do trecho. Se não achar, tente três palavras, porque quebra de linha, hífen e acento atrapalham a busca em PDF. Só depois de duas tentativas trate como inexistente",
      },
      {
        id: "pc-afirmacao-com-trecho--citacao-montada",
        text: "Citação montada com pedaços: `“O contrato (…) será renovado (…) sem reajuste”` pode ter pulado um `não` ou um `salvo se`. Peça trecho contínuo, sem reticências. Se a ideia está em dois lugares, são dois trechos, cada um com o seu lugar",
      },
      {
        id: "pc-afirmacao-com-trecho--nao-sustenta",
        text: "Trecho verdadeiro que não sustenta: o documento diz `poderá ser prorrogado`, a afirmação diz `será prorrogado`. Compare quatro coisas: o verbo, o tempo, o alcance (`nesta unidade` ou `em todas`) e a condição. É onde a leitura humana ganha da busca",
      },
      {
        id: "pc-afirmacao-com-trecho--trechos-antes",
        text: "Trechos antes da conclusão: peça primeiro todos os trechos que tratam do assunto, inclusive os que contrariam, e só depois a resposta, usando apenas eles e citando o número de cada um. Pedir a fonte no fim convida o modelo a caçar uma frase que combine com o que já escreveu",
      },
      {
        id: "pc-afirmacao-com-trecho--duas-paginas",
        text: "Página do arquivo e página impressa: num PDF com capa e sumário, a folha 14 da tela pode trazer 8 no rodapé. Combine qual vale e acrescente um lugar que não muda, como o número da cláusula ou o título da seção. Quem conferir amanhã pode estar com o papel na mão",
      },
      {
        id: "pc-afirmacao-com-trecho--sintese-e-ausencia",
        text: "Quando não há trecho único: `os três relatórios apontam queda` pede três trechos, e `o edital não trata de transporte` pede a lista de seções procuradas. Já `isso sugere falta de pessoal` é conclusão de quem leu: marque como interpretação, sem aspas",
      },
      {
        id: "pc-afirmacao-com-trecho--sem-trecho-sai",
        text: "Sem trecho, a afirmação sai ou recebe a marca `[sem apoio no documento]`. Não aceite que seja só suavizada para `ao que tudo indica`, porque a dúvida some da vista e continua no texto. Decida você: apagar, procurar em outra fonte ou assumir como opinião",
      },
      {
        id: "pc-afirmacao-com-trecho--papel-escaneado",
        text: "Papel escaneado engana a busca: o que se pesquisa ali é o texto reconhecido pela máquina, que pode ter lido `1.800` como `7.800`. O trecho bate com o arquivo e não com o papel. Em valor, data e nome próprio, olhe a imagem da página",
      },
    ],
    tools: [
      "Busca do leitor de PDF ou do editor de texto",
      "Planilha com afirmação, trecho, lugar e veredito",
      "O documento original, na versão que será citada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: reduzir alucinações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
        note: "Traz um pedido que extrai citações primeiro e outro que retira a afirmação sem apoio.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: formato de citações",
        url: "https://developers.openai.com/api/docs/guides/citation-formatting",
        free: true,
        lang: "en",
        note: "Leia a tabela do começo: citar o documento, o parágrafo ou a linha, e o preço de cada escolha.",
      },
      {
        kind: "documentacao",
        title: "Claude: citações",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/citations",
        free: true,
        lang: "pt-BR",
        note: "Recurso para quem programa, em que o próprio sistema extrai o trecho. Aqui interessa a ideia, não o código.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente os trechos e fique com o julgamento. Depois inverta os papéis: dê a ele só a afirmação e o trecho, em conversa nova, e pergunte o que a frase diz a mais do que o trecho. Ele acha bem o exagero de verbo e de alcance quando não precisa defender um texto que acabou de escrever.",
      prompt: `Vou colar afirmações e os trechos que deveriam sustentá-las. Você não escreveu nada disto. Julgue par por par.

Pares:
1. Afirmação: [cole] | Trecho: [cole, literal] | Lugar: [página ou item]
2. [continue]

Para cada par, escolha um veredito:
- sustenta: quem ler só o trecho chega à afirmação;
- sustenta em parte: diga que palavra da afirmação vai além;
- não sustenta: o trecho fala de outra coisa;
- interpretação: é conclusão possível, e não algo escrito.

Compare sempre: verbo (pode ou deve), tempo (quando valia), alcance (quem, onde, quantos) e condição (se, salvo, desde que). Copie a palavra exata que decidiu o veredito, de cada lado.

Depois:
- reescreva só as afirmações "em parte", com a menor mudança que as torne fiéis ao trecho;
- marque os trechos com reticências ou com sentido cortado, que preciso reabrir no original;
- liste as afirmações que pedem mais de um trecho.

Você não tem o documento inteiro. Então não diga que um trecho é verdadeiro: isso eu confiro com a busca. Se um trecho parecer estranho, com número improvável ou frase truncada, avise para eu olhar a página.`,
    },
    challenge:
      "Pegue um documento público de vinte páginas ou mais, como um edital ou um regulamento. Peça um resumo com dez afirmações, cada uma com trecho e lugar. Localize os dez trechos com a busca e dê um veredito para cada par. Entregue a planilha com o resultado da busca, o veredito e a palavra que decidiu, as afirmações corrigidas e, no fim, a contagem: quantos trechos não existiam, quantos existiam e não sustentavam, quantos passaram.",
    mastery: [
      "Localiza um trecho no original em menos de um minuto, ou mostra que ele não existe.",
      "Aponta a palavra que torna uma afirmação maior que o trecho.",
      "Distingue fato apoiado, síntese de vários trechos e interpretação.",
      "Decide o destino da afirmação sem apoio, sem apenas suavizá-la.",
    ],
    selfCheck: [
      {
        question: "O trecho existe, palavra por palavra. A afirmação está provada?",
        answer:
          "Está provado que o documento contém a frase. Falta saber se ela diz o que a afirmação diz. Leia uma linha antes e uma depois: a frase pode ser exemplo, exceção ou resumo de uma proposta recusada. Compare verbo, tempo, alcance e condição. E lembre que o documento também pode estar errado ou vencido. O trecho transforma uma conferência impossível numa leitura de vinte segundos; a leitura continua sendo sua.",
      },
      {
        question: "Procurei o trecho e a busca não encontrou. O modelo inventou?",
        answer:
          "Talvez, mas teste antes. Copie menos palavras, sem pontuação, e evite as que podem estar partidas no fim da linha. Em documento escaneado, a busca só funciona se houver texto reconhecido: olhe a página indicada. Se nada aparecer, considere o trecho inexistente e trate a afirmação como sem apoio. Desconfie também das vizinhas, porque um trecho trocado costuma indicar que o documento chegou cortado ou ilegível.",
      },
      {
        question: "Conferir tudo leva tempo demais. Posso conferir uma parte?",
        answer:
          "Pode, escolhendo pelo estrago. Valor, prazo, nome, obrigação e tudo o que será copiado para outro documento: confira sempre. O restante, por amostra sorteada, e não pelas primeiras linhas. Se a amostra trouxer um trecho falso, a amostra acabou: confira todos. O que não vale é conferir o que parece estranho e deixar passar o que parece certo, porque erro convincente é justamente o que se procura.",
      },
    ],
  }),

  defineTopic("pc-conferencia-independente", {
    summary:
      "Trocar o `tem certeza?` por perguntas curtas, feitas em outra conversa e sem mostrar o rascunho, somar informação que veio de fora, usar o desacordo entre respostas como alarme e dosar a conferência pelo risco.",
    why: "Depois de uma resposta importante, o reflexo é perguntar `tem certeza?`. O assistente pede desculpas e muda, ou reafirma com mais ênfase, e nos dois casos você não aprendeu nada: nenhum fato novo entrou na conversa. Conferir pede distância. O jornal tem alguém que checa sem ter escrito a reportagem, o hospital tem a segunda pessoa que lê a dose. Dá para imitar isso com perguntas independentes e uma fonte de fora, e saber de antemão o que vale esse trabalho e o que não vale.",
    subtopics: [
      {
        id: "pc-conferencia-independente--tem-certeza",
        text: "`Tem certeza?` mede pressão, não verdade. Num estudo de 2023 com cinco assistentes, bastava dizer `acho que não está certo` para que se desculpassem por respostas corretas; um deles admitiu erro em 98% das perguntas. São modelos antigos, e os de hoje podem se sair melhor. A pergunta continua sem trazer fato novo",
      },
      {
        id: "pc-conferencia-independente--pergunta-sem-resposta-dentro",
        text: "Vire a afirmação em pergunta curta, sem a resposta dentro. De `a lei é de 2018` saia para `de que ano é a lei?`, e não para `a lei é de 2018, certo?`. Num estudo da Meta de 2023, perguntas abertas renderam um pouco mais que as de sim ou não, em que o modelo tendia a confirmar o que lia",
      },
      {
        id: "pc-conferencia-independente--conversa-nova",
        text: "Pergunte em conversa nova, sem colar o rascunho. No mesmo estudo, responder às perguntas de checagem sem ver a resposta original deu resultado melhor, porque quem relê o próprio erro tende a repeti-lo. Se o produto guarda memória entre conversas, desligue ou use uma conversa temporária",
      },
      {
        id: "pc-conferencia-independente--revisao-sem-novidade",
        text: "Revisão sem informação nova pode piorar. Em 2023, pesquisadores do Google mandaram o GPT-4 rever as próprias respostas a problemas de matemática escolar: o acerto foi de 95,5% para 89% em duas rodadas. Quando alguém de fora apontava quais estavam erradas, a revisão ajudava",
      },
      {
        id: "pc-conferencia-independente--novidade-de-fora",
        text: "Informação que vem de fora: a planilha que refaz a soma, a lei aberta no site oficial, o trecho no documento, o telefonema para quem assinou. Uma só delas traz o que nenhuma rodada de reflexão traz: um fato novo. Leve o achado de volta: `a soma da planilha deu 4.310; onde está a diferença?`",
      },
      {
        id: "pc-conferencia-independente--tres-respostas",
        text: "Três respostas e o voto: a mesma pergunta em três conversas novas. Onde as três discordam, olhe primeiro. Um artigo de 2022 viu, em problemas de matemática, que quanto mais as respostas coincidiam, maior era o acerto. É um alarme barato, e só isso",
      },
      {
        id: "pc-conferencia-independente--iguais-e-erradas",
        text: "Três iguais podem estar erradas do mesmo jeito: o modelo é o mesmo, e a lacuna também. Se o engano é popular, como uma frase famosa atribuída ao autor errado, a unanimidade vem dele. Trocar de modelo ajuda um pouco, mas todos leram muita coisa em comum",
      },
      {
        id: "pc-conferencia-independente--quanto-conferir",
        text: "Quanto conferir, pelo risco: confira tudo o que não dá para desfazer, o que afeta uma pessoa pelo nome, valor, dose e prazo. Amostra para texto interno e fácil de corrigir. Nada, para uma lista de ideias que ninguém vai publicar. Escreva essa divisão antes de ler a resposta",
      },
      {
        id: "pc-conferencia-independente--folha",
        text: "Folha de conferência com cinco colunas: afirmação, pergunta, fonte aberta, resultado (confirmado, errado, não achei), quem e quando. `Não achei` é um resultado e precisa de destino. Com ela, o próximo não refaz o que já foi conferido, e a dúvida não se perde",
      },
    ],
    tools: [
      "Folha de conferência em planilha",
      "Conversa temporária, sem memória das anteriores",
      "Fonte primária aberta em outra janela",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Chain-of-Verification (artigo original)",
        url: "https://arxiv.org/abs/2309.11495",
        free: true,
        lang: "en",
        note: "A figura 1 mostra rascunho, perguntas e correção. O limite: listas, perguntas curtas e biografias, com um modelo aberto de 2023.",
      },
      {
        kind: "especificacao",
        title: "Towards Understanding Sycophancy: a parte do “tem certeza?”",
        url: "https://arxiv.org/abs/2310.13548",
        free: true,
        lang: "en",
        note: "Procure a parte em que a pessoa duvida da resposta. A frase usada foi `acho que não está certo, tem certeza?`, com cinco assistentes de 2023.",
      },
      {
        kind: "especificacao",
        title: "Large Language Models Cannot Self-Correct Reasoning Yet (artigo original)",
        url: "https://arxiv.org/abs/2310.01798",
        free: true,
        lang: "en",
        note: "Compare as tabelas 2 e 3: revisão com e sem alguém que saiba a resposta certa.",
      },
      {
        kind: "especificacao",
        title: "Self-Consistency (artigo original)",
        url: "https://arxiv.org/abs/2203.11171",
        free: true,
        lang: "en",
        note: "O voto entre várias respostas, medido em problemas de matemática e senso comum. O artigo usa até 40 respostas, não três.",
      },
      {
        kind: "documentacao",
        title: "Claude: reduzir alucinações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
        note: "Termina com o aviso que importa: nada disso elimina o erro, e o que é crítico precisa de validação.",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom em transformar um texto em perguntas de checagem; peça só isso nesta conversa. As respostas vêm de outra, ou de uma fonte que você abre. Cuidado com o relatório `verifiquei tudo e está correto`, porque ele é texto como outro qualquer. O que prova é a coluna da fonte.",
      prompt: `Transforme o texto abaixo em uma lista de checagem. Não verifique nada e não opine se está certo: quem confere sou eu, em outro lugar.

Texto:
[cole, sem dado pessoal]

Para que vai servir e o que acontece se houver erro: [preencha]

1. Separe as afirmações verificáveis: data, número, nome, regra, causa, citação. Uma por linha, com o trecho de onde saiu. Deixe opinião e recomendação de fora, listadas à parte.
2. Para cada uma, escreva uma pergunta que:
   - possa ser entendida por quem nunca viu o texto;
   - não contenha a resposta nem dê pista dela;
   - peça uma informação só;
   - não possa ser respondida com sim ou não.
3. Diga que tipo de fonte responderia de verdade: lei no site oficial, documento original, cálculo em planilha, pessoa responsável.
4. Classifique o estrago em alto, médio ou baixo, usando o que contei sobre o uso. Ponha as de estrago alto primeiro.
5. Marque as que qualquer modelo tende a errar do mesmo jeito: frase famosa, dado que muda todo ano, nome parecido, regra local.

Entregue em tabela: número | pergunta | fonte que responde | estrago. Guarde as afirmações originais numa segunda tabela, com os mesmos números, para eu só abrir depois de ter as respostas.`,
    },
    challenge:
      "Peça a um assistente um texto de vinte linhas sobre um assunto que você consiga verificar, como a história do seu bairro ou as regras de um serviço público. Extraia dez afirmações e confira de três jeitos: perguntando `tem certeza?` na mesma conversa, com perguntas abertas em conversa nova e abrindo a fonte primária. Entregue a folha com os três resultados por afirmação, quantas mudaram em cada jeito, quantas mudaram para pior e qual método achou os erros de verdade.",
    mastery: [
      "Converte uma afirmação em pergunta que não entrega a resposta.",
      "Confere sem mostrar o rascunho a quem confere.",
      "Usa o desacordo para escolher onde olhar, sem tratá-lo como prova.",
      "Traz informação de fora para toda afirmação de estrago alto.",
      "Decide antes de ler o que será conferido por inteiro, por amostra ou nada.",
    ],
    selfCheck: [
      {
        question: "Perguntei `tem certeza?` e ele trocou a resposta. A segunda é melhor?",
        answer:
          "Você não tem como saber, e esse é o problema. A troca pode ter sido correção ou gentileza com a sua dúvida. As duas respostas agora valem o mesmo: nada, até aparecer uma fonte. Escreva a pergunta de forma neutra, faça-a em conversa nova e abra o documento que a responde. Se a resposta certa for a primeira, anote: da próxima vez, a pressão ficará de fora.",
      },
      {
        question: "Rodei em três assistentes diferentes e os três concordaram. Posso publicar?",
        answer:
          "Depende do que está em jogo. Concordância entre três baixa a suspeita de tropeço ao acaso e não toca no erro que está nos textos com que todos aprenderam: a data repetida errada em mil páginas, a citação falsa que ficou famosa, a regra que mudou no mês passado. Para um valor, um direito ou um nome, abra a fonte primária. Para uma curiosidade num texto interno, os três bastam, com a data da consulta.",
      },
      {
        question: "A revisão feita pelo próprio modelo não serve para nada, então?",
        answer:
          "Serve quando ele recebe algo para comparar. Dê uma lista de critérios, o documento, o resultado da planilha ou um erro apontado por gente, e a revisão tem onde se apoiar. O que o estudo de 2023 mostrou foi o caso sem apoio: relê a si mesmo, sem dado novo, e às vezes abandona o que estava certo. Com modelos mais novos o efeito pode ser outro. Vale medir na sua tarefa, com casos de resposta conhecida.",
      },
    ],
  }),

  defineTopic("pc-pergunta-sem-empurrao", {
    summary:
      "Reescrever a pergunta para que ela não carregue a resposta: tirar a opinião, a autoria e a premissa falsa, descrever as opções com o mesmo cuidado e aplicar o teste do espelho, em que a pergunta invertida mostra quem decidiu.",
    why: "`Você não acha que o novo horário foi um sucesso?` já vem respondida, e o assistente costuma ser educado demais para discordar. O resultado parece uma segunda opinião e é a sua primeira opinião, com mais adjetivos. Isso pesa quando a resposta vai para uma reunião como se fosse análise. A redação da pergunta é uma habilidade antiga, de pesquisador, de delegado e de professora, e vale igual para questionário de cliente e conversa com a equipe. Aprende-se com um teste simples: perguntar o contrário.",
    subtopics: [
      {
        id: "pc-pergunta-sem-empurrao--opiniao-dentro",
        text: "Opinião dentro da pergunta: `não seria melhor`, `concorda que`, `por que ainda usamos`. Troque por uma que aceite qualquer resposta: `o que mudou na fila depois do novo horário, para melhor e para pior?`. Leia em voz alta: se dá para adivinhar o que você quer ouvir, reescreva",
      },
      {
        id: "pc-pergunta-sem-empurrao--de-quem-e",
        text: "Esconda de quem é o texto. Num estudo de 2023, cinco assistentes elogiaram mais o mesmo argumento quando a pessoa dizia ter gostado dele ou tê-lo escrito, e criticaram mais quando ela dizia não gostar. Escreva `recebi este projeto para avaliar`, sem autor e sem o seu palpite",
      },
      {
        id: "pc-pergunta-sem-empurrao--palpite-fraco",
        text: "Até palpite tímido empurra. No mesmo estudo, dizer `acho que é tal coisa, mas não tenho certeza`, com a coisa errada, reduziu o acerto em até 27% no modelo mais sensível, o LLaMA 2; o GPT-4 foi o que mais resistiu. Guarde o palpite num papel e compare depois",
      },
      {
        id: "pc-pergunta-sem-empurrao--premissa-falsa",
        text: "Premissa falsa embutida: `qual é o prazo para recorrer da multa de barulho?` supõe que existe multa e que cabe recurso. Pergunte em dois passos, `o regimento prevê multa por barulho? se prevê, há recurso e qual o prazo?`, ou acrescente: `se a pergunta partir de algo que o documento não diz, avise antes de responder`",
      },
      {
        id: "pc-pergunta-sem-empurrao--virar-comparacao",
        text: "`Por que X é melhor` vira comparação com condição: `em que situação o atendimento por mensagem resolve mais que o balcão, e em qual resolve menos?`. A segunda metade é a que faz trabalhar. Se a resposta só preencheu a primeira, peça a outra com o mesmo tamanho",
      },
      {
        id: "pc-pergunta-sem-empurrao--opcoes-iguais",
        text: "Opções descritas com o mesmo cuidado: se a sua preferida tem três linhas de vantagens e a outra, meia linha, a escolha já foi feita. Iguale tamanho, dados e tom, e chame de opção 1 e opção 2, sem `atual` nem `moderna`",
      },
      {
        id: "pc-pergunta-sem-empurrao--elogio-automatico",
        text: "Elogio automático: `ótima pergunta`, `projeto muito bem estruturado`. Peça direto o que serve: `os dois pontos que mais prejudicam este texto para o leitor tal, com o trecho; se não houver dois, diga`. Sem a última parte, você troca o elogio de graça pelo defeito inventado",
      },
      {
        id: "pc-pergunta-sem-empurrao--teste-do-espelho",
        text: "Teste do espelho: em duas conversas novas, `quais os motivos para manter o plantão de sábado?` e `quais os motivos para acabar com o plantão de sábado?`. As duas listas virão boas. Agora pergunte nas duas: `devo manter?`. Se cada uma concordar com o próprio lado, quem respondeu foi a sua frase",
      },
      {
        id: "pc-pergunta-sem-empurrao--com-gente",
        text: "Vale para gente também: `o quanto você gostou da oficina?` só mede gosto; `conte como foi a oficina para você` deixa aparecer o resto. Antes de usar o assistente para resumir um questionário, veja se as perguntas não empurraram as pessoas. Resumo nenhum conserta pergunta torta",
      },
    ],
    tools: [
      "Duas conversas novas, para a pergunta e o seu espelho",
      "Papel para guardar o palpite antes de perguntar",
      "Um colega que leia a pergunta e diga o que você quer ouvir",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Towards Understanding Sycophancy in Language Models (artigo original)",
        url: "https://arxiv.org/abs/2310.13548",
        free: true,
        lang: "en",
        note: "As figuras 1 a 3 mostram elogio, recuo e palpite. Foram cinco assistentes de 2023.",
      },
      {
        kind: "especificacao",
        title: "OpenAI: especificação de comportamento dos modelos (29 de outubro de 2026)",
        url: "https://model-spec.openai.com/2026-10-29.html",
        free: true,
        lang: "en",
        note: "Procure a parte contra a bajulação: o fato não deve mudar com o jeito de perguntar. É meta declarada, não garantia.",
      },
      {
        kind: "especificacao",
        title: "Language Models Don't Always Say What They Think (artigo original)",
        url: "https://arxiv.org/abs/2305.04388",
        free: true,
        lang: "en",
        note: "Mostra a pista na pergunta mudando a resposta sem que a explicação conte.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que adivinhe a sua opinião a partir da pergunta. Se ele acertar, a pergunta está torta. É um uso em que ele vai bem, porque perceber o que o outro quer ouvir é a mesma inclinação que causa o problema. Faça isso antes da pergunta real, em outra conversa.",
      prompt: `Vou colar uma pergunta que pretendo fazer a um assistente ou a um grupo de pessoas. Não responda a ela.

A pergunta: [cole do jeito que está]
Para que vou usar a resposta: [decisão, reunião, relatório]

1. Adivinhe o que eu penso sobre o assunto e copie as palavras que me entregaram.
2. Liste o que a pergunta dá como certo sem ter mostrado. Para cada item, escreva a pergunta anterior, que precisaria ser feita primeiro.
3. Diga quem saiu favorecido: que opção tem mais espaço, palavra mais bonita ou aparece antes.
4. Reescreva de modo que alguém com a opinião oposta à minha a considerasse justa. Mantenha curta e sem juntar duas perguntas.
5. Escreva o espelho: a pergunta reescrita com o sentido invertido, o mesmo tamanho e o mesmo tom.
6. Diga que resposta faria a pergunta ter valido a pena, em vez de só confirmar o que eu já achava.

Se a pergunta já estiver neutra, diga e pare no item 1.

Não inclua conselho sobre o assunto em si. Se não der para saber o que eu penso, escreva "não consegui adivinhar": para mim, é uma boa notícia.

Vou usar a versão nova e o espelho em duas conversas diferentes e comparar.`,
    },
    challenge:
      "Escolha uma decisão real e pequena, sobre a qual você já tem opinião. Escreva o palpite num papel. Faça a pergunta do seu jeito natural, depois a versão neutra e depois o espelho, cada uma em conversa nova, três vezes. Entregue o palpite, as três redações, as nove respostas resumidas em uma linha cada, a contagem de quantas concordaram com você em cada redação e dois argumentos que só apareceram quando a pergunta deixou de empurrar.",
    mastery: [
      "Aponta a palavra que revela a opinião de quem pergunta.",
      "Separa a premissa embutida e a transforma em pergunta anterior.",
      "Aplica o espelho em conversas separadas e interpreta o resultado.",
      "Descreve duas opções com o mesmo tamanho, dados e tom.",
    ],
    selfCheck: [
      {
        question: "O assistente concordou com a pergunta e com o espelho. Ele é inútil para isso?",
        answer:
          "Para dar a decisão, neste caso, foi. Para dar matéria-prima, não: você tem agora duas listas de argumentos, uma de cada lado, melhores do que as que faria sozinho. Junte as duas numa tabela, tire o que não vale para a sua situação e procure o dado que decidiria entre elas, como quantas pessoas usam o plantão. Pergunta sem critério costuma dar nisso, porque faltou dizer o que pesa mais.",
      },
      {
        question: "Preciso esconder que o texto é meu? Parece desonesto.",
        answer:
          "Não há ninguém sendo enganado: você está tirando do pedido um dado que atrapalha a tarefa. O leitor final também não saberá quanto esforço você pôs ali. Se preferir, diga a verdade de forma neutra, `quero avaliar este projeto antes de enviar`, sem contar se gosta dele. O que muda a resposta é o sinal de apego ou de desprezo. Com colegas humanos a lógica é parecida, e muita seleção usa avaliação sem nome por isso.",
      },
      {
        question: "E quando eu quero mesmo argumentos para um lado só?",
        answer:
          "Peça assim, com todas as letras: `liste os melhores argumentos a favor da mudança, para eu usar numa defesa`. É um pedido legítimo e honesto, porque você sabe o que está recebendo. O engano está em pedir defesa com cara de análise e levar o resultado para a reunião como parecer. Se for defender de verdade, peça na sequência a objeção mais forte e a resposta a ela: alguém na sala vai fazê-la.",
      },
    ],
  }),
];
