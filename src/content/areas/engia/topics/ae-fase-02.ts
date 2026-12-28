import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_02: Topic[] = [
  defineTopic("ae-requisito-que-reprova", {
    summary:
      "Trocar o pedido vago de respostas boas por frases que um teste consegue reprovar: quem decide o quê, com que taxa de acerto, a que demora e custo, e o que o sistema diz quando não sabe.",
    why: "Um pedido como `classificar bem as mensagens` não reprova nada, e por isso também não aprova. A equipe passa semanas melhorando, cada um com a sua ideia de bom, e a discussão sobre publicar vira questão de humor. Com modelo de linguagem isso piora, porque ele sempre responde alguma coisa convincente. Escrever antes o que seria inaceitável muda o projeto inteiro: decide que casos juntar, que métrica usar, quando parar e, às vezes, revela que a tarefa nem precisava de um modelo.",
    subtopics: [
      {
        id: "ae-requisito-que-reprova--decisao-que-muda",
        text: "Comece pela decisão, não pela tecnologia: quem lê a saída, o que passa a fazer por causa dela e como resolve hoje. Se ninguém muda de atitude com a resposta, não há requisito a escrever",
      },
      {
        id: "ae-requisito-que-reprova--entrada-saida-consequencia",
        text: "Descreva a tarefa em três partes: o que entra (uma mensagem de até 2 mil caracteres), o que sai (um de quatro assuntos e a urgência) e o que acontece depois (vai para a fila daquela equipe)",
      },
      {
        id: "ae-requisito-que-reprova--taxa-com-condicao",
        text: "Qualidade se escreve como taxa, limite e condição: das mensagens urgentes de verdade, no mínimo 95 em cada 100 chegam marcadas como urgentes, medidas em casos que ninguém usou para ajustar",
      },
      {
        id: "ae-requisito-que-reprova--tres-classes-de-erro",
        text: "Separe o erro em tolerável, caro e proibido. Trocar entrega por cobrança custa minutos; perder uma ameaça de processo custa caro; mostrar o dado de outro cliente não entra em média, tem limite zero e trava a publicação",
      },
      {
        id: "ae-requisito-que-reprova--demora-e-custo-juntos",
        text: "Demora e custo entram na mesma página: resposta em até 3 segundos para 95 em cada 100 pedidos e um teto por mensagem resolvida. Sem esses dois números, qualquer melhora de qualidade parece valer a pena",
      },
      {
        id: "ae-requisito-que-reprova--quando-nao-sabe",
        text: "Escreva o que o sistema faz quando não sabe: devolver `incerto`, dizer o que faltou e mandar para uma pessoa. E dê um limite também para isso, porque um sistema que passa tudo adiante nunca erra e não serve",
      },
      {
        id: "ae-requisito-que-reprova--fora-desta-versao",
        text: "Liste o que fica fora desta versão, com a mesma seriedade do que entra: outro idioma, anexo, resposta automática ao cliente. O item fora da lista e da conversa vira cobrança na semana da entrega",
      },
      {
        id: "ae-requisito-que-reprova--quem-assina",
        text: "Defina antes quem aceita, com base em qual relatório e em que data. Quem assina precisa ser quem vive com o erro, e o acordo vale nos dois sentidos: cumprido o combinado, não se pede mais uma rodada",
      },
    ],
    tools: [
      "Documento de uma página, com data e nome de quem aceitou",
      "Dez mensagens reais anonimizadas, para testar cada frase do requisito",
      "Meia hora com quem faz a tarefa hoje",
      "Cronômetro, para medir quanto a tarefa leva sem IA",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: definir critérios de sucesso e criar avaliações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/develop-tests",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Google: introdução ao enquadramento de problemas de ML",
        url: "https://developers.google.com/machine-learning/problem-framing?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google PAIR: necessidades do usuário e definição de sucesso",
        url: "https://pair.withgoogle.com/chapter/user-needs/",
        free: true,
        lang: "en",
        note: "A parte sobre automatizar ou apoiar a pessoa ajuda a escrever a consequência.",
      },
      {
        kind: "documentacao",
        title: "Microsoft: começar uma carga de trabalho de IA bem arquitetada",
        url: "https://learn.microsoft.com/pt-br/azure/well-architected/ai/get-started",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Coloque a IA no papel de quem quer cumprir a letra do requisito e entregar algo inútil. Ela encontra a brecha mais depressa que você. O número de cada limite, porém, tem de vir de quem paga pelo erro: um modelo escreve 95 com a mesma facilidade com que escreveria 80.",
      prompt: `Vou te mostrar um requisito. Seu trabalho é cumpri-lo à risca com o pior sistema possível.

Quem usa e o que decide com a saída: [descreva]
Como é feito hoje, e em quanto tempo: [descreva]
Requisito atual:
[cole as frases, numeradas]

Parte 1. Para cada frase, descreva um sistema ruim que ainda assim a cumpre. Exemplos do truque: responder "incerto" para tudo, acertar só a classe comum, medir em casos fáceis.
Parte 2. Diga o que falta na frase para barrar aquele sistema: taxa, limite, condição, população medida ou prazo.
Parte 3. Devolva a frase reescrita com o número em branco, assim: "no mínimo ___ em cada 100, medido em ___".
Parte 4. Liste as perguntas que só a pessoa afetada pelo erro responde, para eu preencher os brancos.

Regras:
- não preencha número nenhum por conta própria, nem como sugestão;
- não proponha tecnologia;
- marque toda frase que mistura duas exigências e separe em duas;
- se uma frase já reprova bem, deixe como está e explique em uma linha por que resiste.`,
    },
    challenge:
      "Escolha uma tarefa que alguém perto de você faz com texto: separar e-mails, resumir atas, responder dúvidas. Observe a pessoa por meia hora e escreva o requisito em uma página: decisão, entrada, saída, consequência, taxas com limite, erro proibido, demora, custo, resposta para o não sei, o que fica fora e quem assina. Depois invente seis relatórios de resultado, três que deveriam ser aprovados e três não, e peça a alguém que julgue usando só a sua página. Entregue a página, os seis relatórios e o que você mudou depois de ver onde a pessoa hesitou.",
    mastery: [
      "Transforma um adjetivo do pedido em taxa, limite e condição de medida.",
      "Dá um exemplo de erro tolerável, um caro e um proibido na mesma tarefa.",
      "Mostra um relatório que o requisito reprova sem precisar de discussão.",
      "Explica o que o sistema faz quando não sabe e quantas vezes isso é aceitável.",
    ],
    selfCheck: [
      {
        question: "Qual é o problema de `o sistema deve ter 90% de acerto`?",
        answer:
          "Faltam a população, o tipo de erro e a condição. Noventa por cento de quê: de todas as mensagens ou das urgentes? Se uma em cada vinte é urgente, um sistema que nunca marca urgência acerta 95 em cada 100 e cumpre a frase. Diga qual acerto importa, em quais casos se mede, quem escolheu esses casos e qual erro reprova mesmo que a média esteja boa.",
      },
      {
        question: "Por que tratar o erro proibido fora da taxa de acerto?",
        answer:
          "Porque a média o esconde. Um vazamento de dado em mil respostas dá 99,9% de respostas sem vazamento, e o relatório parece ótimo. O que não pode acontecer vira condição própria: conferência no código, caso de teste dedicado e publicação travada se aparecer uma vez. E lembre que zero ocorrência em poucos testes não prova que ela seja rara; por isso a barreira precisa existir também fora do modelo.",
      },
      {
        question: "O cliente quer a melhor qualidade possível. Que pergunta destrava a conversa?",
        answer:
          "Pergunte o que ele deixaria de ter em troca: o dobro da espera, o triplo do custo, menos mensagens resolvidas sozinhas? Depois mostre duas saídas reais, uma quase boa e uma ruim, e pergunte com qual delas ele trabalharia amanhã. Limite nasce de comparação concreta, não de adjetivo. Se a pessoa aceitaria a quase boa com uma revisão rápida, o requisito acabou de aparecer.",
      },
    ],
  }),

  defineTopic("ae-linha-de-base", {
    summary:
      "Resolver primeiro com regra, busca, resposta mais comum ou modelo pequeno, para saber quanto o modelo grande acrescenta de verdade e quando ele nem é necessário.",
    why: "Um sistema que acerta 82 em cada 100 parece bom até alguém descobrir que dez linhas de regra acertam 78. A pergunta útil não é se o modelo funciona, e sim quanto ele soma ao que já existia, e a que custo. Sem um piso, toda melhora é comparada com zero e parece enorme. A linha de base também protege no outro sentido: às vezes a regra resolve o caso comum, sai de graça, responde na hora e sabe explicar o que fez, e o modelo passa a cuidar só do resto.",
    subtopics: [
      {
        id: "ae-linha-de-base--zero-nao-e-comparacao",
        text: "Zero não é comparação: antes do modelo já existia uma pessoa, um filtro de e-mail ou uma lista de palavras. O ganho é a diferença para o melhor desses, medida nos mesmos casos",
      },
      {
        id: "ae-linha-de-base--resposta-mais-comum",
        text: "O piso mais barato é responder sempre a mesma coisa. Se 60 em cada 100 mensagens são de entrega, dizer entrega para todas já acerta 60; todo sistema tem de passar disso para começar a conversa",
      },
      {
        id: "ae-linha-de-base--regra-e-padrao-de-texto",
        text: 'Regra e padrão de texto: `re.search(r"\\b(estorno|reembolso)\\b", msg, re.I)` pega palavra inteira sem ligar para maiúscula. Não entende negação nem ironia, e você sabe exatamente por que ela decidiu',
      },
      {
        id: "ae-linha-de-base--busca-por-palavra",
        text: "Busca por palavra antes de busca por sentido: para achar a política certa entre trinta páginas, contar termos em comum já resolve boa parte. Serve também para saber quando a pergunta não tem resposta no acervo",
      },
      {
        id: "ae-linha-de-base--menor-antes-do-maior",
        text: "Entre modelos, teste primeiro o menor e mais barato do catálogo. Suba um degrau só quando os casos perdidos mostrarem falta de raciocínio, e não falta de dado ou de instrução",
      },
      {
        id: "ae-linha-de-base--pessoa-como-referencia",
        text: "Meça a pessoa que faz a tarefa hoje: acerto, tempo e em que casos ela mesma hesita. Se duas pessoas concordam em 88 de 100 casos, em 12 a resposta depende de quem leu: antes de exigir 97 do sistema, melhore a definição ou diga quem desempata",
      },
      {
        id: "ae-linha-de-base--parar-na-regra",
        text: "Saiba parar na regra: se ela cumpre o requisito, publique, vigie e guarde o modelo para depois. O Google abre as suas regras de aprendizado de máquina com esse conselho: não tenha medo de lançar sem",
      },
      {
        id: "ae-linha-de-base--placar-guardado",
        text: "Guarde a linha de base no placar para sempre, com código, casos e data. Daqui a seis meses, quando os casos mudarem, ela diz se a versão nova melhorou ou se a prova ficou mais fácil",
      },
    ],
    tools: [
      "`re`, o módulo de padrões de texto do Python",
      "`collections.Counter`, para achar a resposta mais comum",
      "`DummyClassifier`, do scikit-learn, que faz o papel de piso",
      "O menor modelo do catálogo do seu fornecedor, com teto de gasto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: regras do machine learning",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Aqui interessam as regras 1 e 3: lançar sem aprendizado de máquina e saber quando a heurística ficou complexa demais.",
      },
      {
        kind: "documentacao",
        title: "Python: guia de expressões regulares",
        url: "https://docs.python.org/pt-br/3/howto/regex.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: DummyClassifier, o classificador que não olha a entrada",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyClassifier.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: visão geral dos modelos, do menor ao maior",
        url: "https://platform.claude.com/docs/pt-BR/models/overview",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que derrote o seu projeto com regra simples. O incentivo dela costuma ser o contrário, sugerir modelo para tudo, então diga que modelo é proibido na resposta. Rode a regra que ela propuser em casos que você não mostrou, senão vai medir a memória da conversa.",
      prompt: `Quero o melhor sistema possível SEM modelo de linguagem para esta tarefa. Ele vai servir de piso.

Tarefa: [entrada, saídas possíveis e consequência do erro]
40 casos com a resposta certa: [cole; guardei outros que não vou mostrar]
Como a pessoa decide hoje: [descreva]

Faça assim:
1. Diga qual é a resposta mais comum nos 40 casos e quantos ela acerta sozinha.
2. Proponha até 12 regras em ordem, da mais segura para a mais arriscada. Cada uma: condição em português, padrão de texto, quantos casos cobre, quantos erra.
3. Mostre três mensagens inventadas que enganam cada uma das três regras mais fortes (negação, ironia, duas intenções).
4. Escreva a função em Python com a biblioteca padrão. Ela devolve a resposta, o nome da regra usada, e "incerto" quando nenhuma se aplica.
5. Separe os casos que nenhuma regra decente resolve e diga o que eles têm em comum.

Não crie regra que serve a um caso só: isso é decorar. Se duas regras brigam, mostre o conflito em vez de esconder na ordem. Não me diga que um modelo seria melhor; é isso que vou medir.`,
    },
    challenge:
      "Junte 80 mensagens com a resposta certa e separe 40 que você só vai abrir no fim. Com as outras 40, construa quatro concorrentes: a resposta mais comum, uma regra de até doze condições, um modelo pequeno (sem API, um assistente gratuito com as mensagens coladas, sem dado pessoal; deixe o custo em branco) e uma pessoa. Rode os quatro nas 40 guardadas. Entregue uma tabela com acerto, tempo por mensagem, custo relativo e o que cada um faz bem, a lista de casos em que a regra ganhou do modelo e uma recomendação de três linhas: publicar a regra, publicar o modelo ou combinar os dois.",
    mastery: [
      "Calcula o acerto de quem responde sempre a mesma coisa num conjunto qualquer.",
      "Escreve uma regra com explicação e mostra a frase que a engana.",
      "Compara regra, modelo e pessoa nos mesmos casos, com custo e tempo ao lado.",
      "Defende, com números, uma situação em que o certo é não usar modelo.",
    ],
    selfCheck: [
      {
        question: "O modelo acerta 84 e a regra 81. Vale a pena trocar?",
        answer:
          "Depende de quais casos mudaram, quanto custam e se a diferença é real. Três pontos em cem casos podem ser sorte. Olhe os que só o modelo acertou: se forem as mensagens urgentes, a troca pode se pagar; se forem dúvidas de horário, talvez não. Considere também combinar: a regra resolve o que reconhece com segurança e o modelo recebe só o restante, o que reduz custo e espera.",
      },
      {
        question: "Por que medir a regra em casos que não foram usados para escrevê-la?",
        answer:
          "Porque você escreveu a regra olhando para aqueles casos, e ela se ajustou a eles, inclusive aos acidentes. Medida ali, parece melhor do que é, e a comparação com o modelo fica injusta. O mesmo vale para a instrução do modelo. Separe uma parte antes de começar, não a abra enquanto ajusta e use a mesma parte guardada para todos os concorrentes.",
      },
      {
        question: "Duas pessoas concordam em 88 de 100 casos. O que isso diz sobre a meta?",
        answer:
          "Que em 12 casos a tarefa é ambígua do jeito que está descrita. É um aviso, não um teto: contra um gabarito com desempate, o sistema pode passar de 88. Mas 97 medido contra o rótulo de uma pessoa só exige adivinhar a opinião dela. Há dois caminhos: melhorar a definição até as pessoas concordarem mais, ou aceitar esses casos como `incerto` e encaminhar para alguém. Trocar de modelo não resolve uma dúvida que é do enunciado.",
      },
    ],
  }),

  defineTopic("ae-conjunto-de-casos", {
    summary:
      "Montar a coleção de exemplos que vai julgar o sistema: tirada do uso real, com os casos difíceis dentro, sem dado pessoal, separada em duas partes e com versão e dono.",
    why: "O conjunto de casos é o requisito em forma de exemplos. Se ele só tem mensagem limpa, aprova um sistema que falha com gente de verdade. Se os mesmos casos servem para ajustar e para julgar, a nota sobe a cada rodada e nada melhora lá fora. E, se ninguém sabe de onde vieram, qualquer resultado ruim vira discussão sobre o exemplo, e não sobre o sistema. Cem casos bem escolhidos, com origem e motivo anotados, valem mais que cinco mil recolhidos sem critério.",
    subtopics: [
      {
        id: "ae-conjunto-de-casos--anatomia-de-um-caso",
        text: "Um caso tem cinco campos: a entrada, o que se espera, de onde veio, por que está ali e quem conferiu. O motivo costuma faltar, e é ele que evita apagar, daqui a um ano, o exemplo que protegia de um acidente",
      },
      {
        id: "ae-conjunto-de-casos--quatro-origens",
        text: "Quatro origens para misturar: uso comum sorteado, falhas que já aconteceram, casos de borda (vazio, enorme, dois assuntos, outro idioma) e ataque. Marque a origem, para depois ver a nota de cada grupo",
      },
      {
        id: "ae-conjunto-de-casos--o-certo-e-nao-responder",
        text: "Inclua o caso em que o certo é não responder: pergunta fora do assunto, dado que falta, pedido proibido. Sem eles, o sistema que inventa ganha do que admite não saber",
      },
      {
        id: "ae-conjunto-de-casos--proporcao-e-reforco",
        text: "Sorteio mantém a proporção da vida, reforço garante quantidade no que é raro. Se há 1 urgente a cada 20, um sorteio de 100 traz umas 5; colha mais urgentes à parte e lembre de pesar a conta na volta",
      },
      {
        id: "ae-conjunto-de-casos--repetido-e-quase-igual",
        text: "Procure repetido e quase igual: a mesma mensagem com outro número de pedido conta duas vezes e dá peso a um assunto só. Normalize o texto (minúscula, sem número, sem espaço dobrado) e compare antes de separar",
      },
      {
        id: "ae-conjunto-de-casos--ajuste-e-guardado",
        text: "Duas partes: uma para ajustar, que se olha à vontade, e outra guardada, que só se abre para decidir. Separe por cliente ou por conversa, nunca por linha, senão metade do diálogo entrega a outra metade",
      },
      {
        id: "ae-conjunto-de-casos--sem-dado-pessoal",
        text: "Dado pessoal fica fora: troque nome, telefone, endereço e documento por valores inventados do mesmo formato, antes de o arquivo sair do sistema de origem. Reescreva também o relato que identifica alguém sem citar o nome",
      },
      {
        id: "ae-conjunto-de-casos--caso-gerado-por-modelo",
        text: "Modelo ajuda a variar a forma de um caso real e atrapalha como fonte única: costuma escrever todo mundo com a mesma educação e a mesma pontuação. Marque a origem, limite a parte e confira se o caso inventado seria plausível",
      },
      {
        id: "ae-conjunto-de-casos--versao-dono-revisao",
        text: "Conjunto tem versão, dono e data de revisão. Mudou um caso, mudou a versão, e nota de versões diferentes não se compara. Uma ficha de meia página diz como foi colhido, o que falta e para que não serve",
      },
    ],
    tools: [
      "Arquivo JSONL no Git, um caso por linha",
      "Script de limpeza e de busca por quase iguais",
      "DVC, quando o conjunto crescer demais para o Git",
      "Ficha do conjunto num `README.md` ao lado do arquivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: critérios de sucesso e casos de avaliação",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/develop-tests",
        free: true,
        lang: "pt-BR",
        note: "Veja a lista de casos de borda e a conversa sobre volume ou qualidade.",
      },
      {
        kind: "curso",
        title: "Google: dividir o conjunto de dados e encontrar duplicatas",
        url: "https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Google: características dos dados, quantidade e qualidade",
        url: "https://developers.google.com/machine-learning/crash-course/overfitting/data-characteristics?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Datasheets for Datasets: a ficha que acompanha um conjunto",
        url: "https://arxiv.org/abs/1803.09010",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "DVC: versionar dados junto do código",
        url: "https://doc.dvc.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para achar buracos na cobertura e para reescrever um caso real em outro tom. Não peça a ela a resposta esperada: o conjunto passaria a medir concordância entre modelos. E limpe os dados pessoais antes de colar, porque a conversa também é um lugar para onde o dado vai.",
      prompt: `Audite a cobertura do meu conjunto de casos. Os dados já estão sem informação pessoal.

Tarefa e respostas possíveis: [descreva]
Requisito, com o erro proibido: [cole]
Resumo do conjunto: [quantos por resposta, por origem, tamanho médio e máximo da mensagem]
30 casos sorteados: [cole com origem e motivo]

1. Monte uma grade: linhas são as respostas possíveis, incluindo "não responder"; colunas são comum, borda, falha antiga e ataque. Marque as células vazias ou com menos de três casos.
2. Aponte casos que parecem dizer a mesma coisa com outras palavras. Cite os números e o que se repete.
3. Aponte casos cuja resposta esperada você acharia discutível, e formule a dúvida. Não diga qual é a certa.
4. Para as cinco células mais perigosas vazias, descreva a situação que falta colher e onde ela costuma aparecer (que canal, que horário, que tipo de cliente). Não escreva o caso pronto.
5. Diga que tipo de pessoa ou de escrita não aparece em nenhum dos 30.

Não elogie. Se o resumo que passei não permite concluir algo, diga que número falta.`,
    },
    challenge:
      "Monte um conjunto de 100 casos para a triagem de mensagens, a partir de textos públicos ou escritos por pelo menos três pessoas diferentes. Exija 15 em que o certo é não responder, 10 falhas que você mesmo viu acontecer e 10 de borda. Escreva o script que acusa quase iguais, dado pessoal com cara de telefone, e-mail ou CPF e conversa presente nas duas partes. Separe 60 para ajuste e 40 guardados. Entregue o arquivo com versão, o script rodando sem alerta, a grade de cobertura e a ficha de meia página com o que o conjunto não representa.",
    mastery: [
      "Conta a origem e o motivo de qualquer caso do conjunto sem precisar adivinhar.",
      "Separa ajuste e guardado por conversa e mostra o teste que prova a separação.",
      "Encontra quase iguais que uma comparação exata deixaria passar.",
      "Diz para que o conjunto não serve e que parte do público ele não representa.",
    ],
    selfCheck: [
      {
        question: "A nota nos casos de ajuste subiu para 96 e a do uso real não mudou. Por quê?",
        answer:
          "Provavelmente o sistema foi moldado àqueles casos. Cada mudança que melhorava a nota ficou, inclusive as que só serviam para um exemplo. É para perceber isso que existe a parte guardada: se ela não acompanha a subida, a melhora é decorada. Há outra possibilidade, a de que o conjunto não se pareça com o uso. Colha casos recentes e compare a nota deles com as outras duas.",
      },
      {
        question: "Quantos casos bastam para começar?",
        answer:
          "Os que você consegue conferir com cuidado: 50 a 100 já mostram os erros grandes e obrigam a discutir a definição. O que eles não fazem é provar diferença pequena nem garantir que algo raro não acontece. Zero falhas em 40 casos ainda é compatível com uma falha real de uns 7 em cada 100. Comece pequeno, cresça pelas falhas vistas e só aumente muito quando a dúvida exigir.",
      },
      {
        question: "Por que separar por conversa e não por mensagem?",
        answer:
          "Porque as mensagens de uma conversa se parecem: mesmo cliente, mesmo pedido, mesmas palavras. Se a terceira está no ajuste e a quarta na parte guardada, você já viu quase tudo o que será cobrado, e a nota final sai otimista. Mantenha a conversa inteira de um lado só. O raciocínio vale para cliente, documento e modelo de formulário, sempre que um grupo de casos vier da mesma fonte.",
      },
    ],
  }),

  defineTopic("ae-rotular-em-dupla", {
    summary:
      "Fazer duas pessoas darem a resposta certa sem se verem, medir quanto concordam e usar cada discordância para consertar a definição antes de medir o sistema.",
    why: "O gabarito parece um fato, mas alguém o escreveu. Se duas pessoas atentas leem a mesma mensagem e discordam sobre ser urgente, não existe acerto a medir ali: existe uma definição incompleta. Quem pula essa etapa descobre o problema do pior jeito, meses depois, discutindo se o sistema errou ou se o gabarito estava errado. Rotular em dupla custa algumas horas e entrega três coisas: um guia que outra pessoa consegue seguir, uma ideia de quanto da nota é dúvida da própria tarefa e a lista dos casos que merecem ir para gente.",
    subtopics: [
      {
        id: "ae-rotular-em-dupla--guia-com-contraexemplo",
        text: "O guia de rótulo tem, para cada resposta, uma definição de uma frase, dois exemplos e um contraexemplo. O contraexemplo é o que ensina: `quero saber do estorno` é cobrança; `a loja estornou, obrigada` não pede nada",
      },
      {
        id: "ae-rotular-em-dupla--as-cegas",
        text: "Às cegas quer dizer que uma pessoa não vê o rótulo da outra nem o palpite do modelo. Mostrar a sugestão da máquina antes puxa a resposta para ela, e a concordância sobe sem que o rótulo melhore",
      },
      {
        id: "ae-rotular-em-dupla--concordancia-bruta",
        text: "Concordância bruta é a parte dos casos em que os dois deram o mesmo rótulo. Fácil de explicar e fácil de inflar: se quase tudo é `normal`, dois distraídos que marcam `normal` em tudo concordam sempre",
      },
      {
        id: "ae-rotular-em-dupla--kappa-de-cohen",
        text: "O kappa de Cohen desconta o acaso: `(po - pe) / (1 - pe)`, em que `po` é o que se observou e `pe` o que dois sorteios com as mesmas proporções dariam. Um é concordância perfeita; zero, a mesma do acaso",
      },
      {
        id: "ae-rotular-em-dupla--kappa-com-classe-rara",
        text: "Com classe rara, o mesmo 93 em 100 conta histórias opostas: com metade de cada lado, o kappa fica perto de 0,86; com só 1 urgente em comum e 7 discordâncias, cai para 0,19. Mostre sempre a tabela junto do número",
      },
      {
        id: "ae-rotular-em-dupla--discordancia-e-pista",
        text: "Leia cada discordância e dê um nome à causa: distração, guia omisso, informação que falta na mensagem ou caso com duas respostas válidas. Só a primeira se resolve pedindo atenção; as outras três mudam o guia ou a tarefa",
      },
      {
        id: "ae-rotular-em-dupla--terceira-opiniao",
        text: "Quando os dois não se entendem, uma terceira pessoa decide e escreve o porquê em uma linha. Guarde os três votos: o caso que exigiu desempate para gente também será difícil para o sistema",
      },
      {
        id: "ae-rotular-em-dupla--cansaco-e-controle",
        text: "Cansaço e ordem mexem no resultado: sessões curtas, ordem sorteada para cada pessoa e dez casos já resolvidos misturados sem aviso. Se o acerto nesses dez cai no fim do dia, refaça o que veio depois",
      },
      {
        id: "ae-rotular-em-dupla--planilha-ou-ferramenta",
        text: "Planilha com uma aba por pessoa resolve até algumas centenas de casos. Ferramenta de anotação passa a valer quando há marcação dentro do texto, várias pessoas, fila e cálculo de concordância automático",
      },
    ],
    tools: [
      "Planilha com uma aba por pessoa e a coluna de motivo",
      "Label Studio instalado na própria máquina",
      "`cohen_kappa_score`, do scikit-learn, para conferir a sua conta",
      "Guia de rótulo em uma página, com versão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: kappa de Cohen",
        url: "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Label Studio: guia de rotulagem",
        url: "https://labelstud.io/guide/labeling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: boas práticas de avaliação",
        url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
        free: true,
        lang: "en",
        note: "Leia o trecho sobre calibrar a nota automática com a opinião de pessoas.",
      },
    ],
    ai: {
      strategy:
        "A IA serve para agrupar discordâncias e apontar onde o guia se cala, não para desempatar. Se ela votar, o gabarito passa a carregar os vícios do tipo de sistema que será julgado por ele. Leve as propostas dela para a dupla e deixe a decisão com quem conhece a tarefa.",
      prompt: `Duas pessoas rotularam as mesmas mensagens sem se ver. Ajude a melhorar o guia. Você não vota.

Guia atual: [cole definição, exemplos e contraexemplos]
Tabela de contagem: [linhas: pessoa A; colunas: pessoa B]
Discordâncias: [número do caso | mensagem | rótulo A | motivo A | rótulo B | motivo B]

1. Agrupe as discordâncias por causa: distração, guia omisso, informação que falta, duas respostas válidas. Justifique cada caso citando um trecho do guia ou a ausência dele.
2. Para cada grupo "guia omisso", escreva a pergunta que o guia deveria responder. Depois proponha duas redações que levem a rótulos diferentes, para a dupla escolher.
3. Diga se algum par de rótulos concentra as discordâncias e se faz sentido juntá-los ou criar um campo separado.
4. Aponte casos em que os dois concordaram, mas o guia, lido ao pé da letra, daria outra resposta.
5. Calcule a concordância bruta e o kappa a partir da tabela, mostrando as contas.

Proibido: dizer quem acertou, sugerir o rótulo final de um caso, propor que um modelo rotule no lugar das pessoas. Se os motivos escritos forem vagos demais, liste as perguntas que devo fazer à dupla.`,
    },
    challenge:
      "Escreva um guia de uma página para marcar urgência em mensagens e convide outra pessoa. Rotulem 60 mensagens separadamente, com dez já resolvidas escondidas no meio. Calcule à mão a concordância bruta e o kappa e confira com a biblioteca. Leia as discordâncias, dê uma causa a cada uma, mude o guia e rotulem 60 mensagens novas. Entregue as duas versões do guia, as duas tabelas, os dois kappas e um parágrafo explicando se a melhora veio do guia ou de mensagens mais fáceis, e como você soube distinguir.",
    mastery: [
      "Calcula o kappa a partir de uma tabela de quatro números, sem biblioteca.",
      "Explica por que a mesma concordância bruta pode dar kappas bem diferentes.",
      "Dá uma causa a cada discordância e muda o guia por causa dela.",
      "Aponta os casos que pessoas não resolvem e decide o que o sistema fará com eles.",
    ],
    selfCheck: [
      {
        question: "Concordância de 93 em 100 e kappa de 0,19. Qual dos dois está mentindo?",
        answer:
          "Nenhum. Quase todas as mensagens eram normais, e concordar nelas é fácil; por acaso já se esperaria cerca de 91 em 100. O kappa mostra que, no que era difícil, a dupla quase não se entendeu: das oito mensagens que alguém marcou como urgente, só uma teve o voto dos dois. Olhe a tabela, colha mais urgentes e converse sobre a definição antes de medir de novo.",
      },
      {
        question: "Não seria mais rápido uma pessoa rotular e a outra revisar?",
        answer:
          "Mais rápido, sim, mas mede outra coisa. Quem revisa vê a resposta pronta e tende a aceitar, a não ser que o erro salte aos olhos. A concordância parece alta e o guia nunca é posto à prova. Uma saída econômica é rotular às cegas uma parte, por exemplo 60 casos, até a dupla se entender, e só então dividir o resto, com uma amostra dupla de vez em quando.",
      },
      {
        question: "O kappa subiu na segunda rodada. Isso prova que o guia melhorou?",
        answer:
          "Não sozinho. A segunda leva pode ter mensagens mais fáceis, ou a dupla pode ter conversado e passado a pensar igual sem que isso esteja escrito. Teste assim: entregue o guia novo a uma terceira pessoa que não participou da conversa. Se ela concordar com a dupla, a melhora está no papel. Se não, está só na cabeça dos dois e vai se perder quando um deles sair.",
      },
    ],
  }),

  defineTopic("ae-metrica-pelo-custo-do-erro", {
    summary:
      "Escolher a medida pelo estrago que cada erro causa, montar a tabela de acertos e erros à mão e achar o ponto em que o sistema deve responder, calar ou chamar uma pessoa.",
    why: "Acertar 95 em cada 100 soa ótimo. Se uma em cada vinte mensagens é urgente, um programa que nunca avisa nada faz esses mesmos 95. A média trata todos os erros como iguais, e no atendimento eles não são: ler um alarme falso custa três minutos, perder uma ameaça de processo custa muito mais. Quando o custo entra na conta, a escolha entre duas versões deixa de ser gosto, o limite do alarme ganha justificativa e o sistema passa a ter o direito de dizer que não sabe.",
    subtopics: [
      {
        id: "ae-metrica-pelo-custo-do-erro--quatro-casas",
        text: "Monte a tabela de quatro casas à mão antes de usar biblioteca: era urgente e avisou, era urgente e calou, não era e avisou, não era e calou. Toda medida desta página sai dessas quatro contagens",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--precisao-e-revocacao",
        text: "Precisão: dos avisos dados, quantos eram verdade. Revocação: dos urgentes que existiam, quantos foram avisados. Com 100 avisos, 40 certos, e 50 urgentes no total, a precisão é 0,4 e a revocação, 0,8",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--acuracia-enganosa",
        text: "Acurácia, o acerto geral, engana quando um lado é raro. Em mil mensagens com 50 urgentes, nunca avisar dá 0,95; o sistema da linha de cima, que encontra 40 delas, dá 0,93 e parece pior",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--perda-esperada",
        text: "Dê preço ao erro em minutos: 3 por alarme falso e 120 por urgente perdida. Com 60 alarmes falsos e 10 perdidas, a perda é 1.380 minutos; quem nunca avisa perde 6 mil, e quem avisa sempre, 2.850",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--limiar-pelo-custo",
        text: "O limite do alarme sai do custo: avise quando a chance de ser urgente passar de `3 / (3 + 120)`, cerca de 0,024. Parece baixo demais, e é o que a conta pede. Só vale se a chance estimada for confiável, o que se confere",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--responder-recusar-encaminhar",
        text: "Três saídas em vez de duas: responder, recusar e encaminhar para uma pessoa. Mostre as duas taxas juntas, o acerto no que foi respondido e a parte que foi respondida; uma sobe quando a outra desce",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--acerto-por-campo",
        text: "Em extração, conte por campo e por documento: com cinco campos a 0,95 cada um, e erros independentes, só uns 77 em cada 100 documentos saem inteiros. O valor da fatura não pesa o mesmo que o nome da rua",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--nota-por-grupo",
        text: "Uma nota só esconde o grupo que piorou. Abra por assunto, canal, tamanho e origem do caso, com a contagem ao lado: 60 em cada 100 num grupo de cinco casos ainda não é notícia",
      },
      {
        id: "ae-metrica-pelo-custo-do-erro--nota-perfeita",
        text: "Zero falha pede cuidado: sem nenhum erro em 40 casos, a taxa real ainda pode chegar a uns 7 em cada 100. Para o que é proibido, conte com barreira no código, e não com uma amostra limpa",
      },
    ],
    tools: [
      "Papel e quatro casas, antes de qualquer biblioteca",
      "Planilha com o custo de cada tipo de erro e a perda total",
      "`confusion_matrix` e `precision_recall_curve`, do scikit-learn",
      "Conversa com quem paga pelo erro, para obter os minutos",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google: acurácia, precisão e revocação",
        url: "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Google: limiares e a matriz de confusão",
        url: "https://developers.google.com/machine-learning/crash-course/classification/thresholding?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: ajustar o limiar de decisão",
        url: "https://scikit-learn.org/stable/modules/classification_threshold.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: métricas e qualidade das previsões",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
        note: "Página de consulta: vá direto à métrica que a sua tarefa pede.",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA conteste os seus custos, em vez de sugerir a métrica da moda. Ela consegue simular quem sofre com cada erro e perguntar o que você esqueceu. As contas, refaça você numa planilha: somar tabelas em texto é um lugar comum de engano, dito com segurança.",
      prompt: `Preciso escolher como julgar um sistema que erra de dois jeitos. Discuta a minha conta.

Tarefa: [descreva]
Em mil casos típicos, quantos são do tipo raro: [número e de onde tirei]
Alarme falso: custa [tempo ou consequência], quem paga é [pessoa]
Caso perdido: custa [tempo ou consequência], quem paga é [pessoa]
Versão 1, as quatro contagens: [cole]
Versão 2, as quatro contagens: [cole]

1. Faça o papel de quem recebe o alarme falso e, depois, de quem sofreu o caso perdido. Em três linhas cada, conteste o custo que anotei.
2. Liste custos que não aparecem: alarme demais que ninguém lê mais, retrabalho, dano à confiança. Diga como eu mediria cada um em uma semana.
3. Escreva a fórmula da perda para as duas versões com os meus números, sem dar o resultado. Eu calculo e volto com ele.
4. Depois que eu responder, diga até que custo do caso perdido a versão escolhida continua sendo a melhor.
5. Sugira um único gráfico ou tabela para mostrar a decisão a alguém que não conhece as palavras precisão e revocação.

Se os meus números forem inconsistentes, pare e aponte antes de seguir.`,
    },
    challenge:
      "Pegue 200 mensagens rotuladas, com cerca de 20 urgentes, e um sistema que dê uma nota de 0 a 10 de urgência, mesmo que seja uma regra. Entreviste alguém para obter o custo de cada erro em minutos. Monte as quatro contagens para cada limite possível, calcule a perda e desenhe a curva. Depois dobre o custo do caso perdido e veja para onde o melhor limite vai. Entregue a tabela, a curva, o limite escolhido e uma explicação de cinco linhas para o chefe do atendimento, sem usar nenhum termo técnico.",
    mastery: [
      "Preenche as quatro casas a partir de uma lista de casos e tira delas precisão e revocação.",
      "Mostra dois sistemas em que o de maior acurácia é o pior para o negócio.",
      "Calcula a perda esperada e escolhe o limite sem recorrer ao meio do caminho.",
      "Apresenta acerto e cobertura juntos quando o sistema pode se calar.",
    ],
    selfCheck: [
      {
        question: "Por que não usar 0,5 como limite, já que é o meio?",
        answer:
          "Porque 0,5 supõe que os dois erros custam o mesmo. Se perder um urgente custa 40 vezes um alarme falso, vale avisar mesmo com pouca chance: o ponto de equilíbrio é o custo do alarme falso dividido pela soma dos dois. Há uma condição: a nota do sistema precisa se comportar como chance. Confira se, entre os casos com nota 0,1, perto de um em cada dez era mesmo urgente.",
      },
      {
        question: "A versão nova recusa mais e o acerto subiu. Ela é melhor?",
        answer:
          "Não dá para dizer com um número só. Deixar de responder os casos difíceis aumenta o acerto no que sobra. Compare o acerto junto da parte respondida e ponha preço no encaminhamento: cada mensagem enviada a uma pessoa custa minutos dela. Se a perda total caiu, melhorou. Se só o acerto subiu, talvez o trabalho tenha apenas mudado de mesa.",
      },
      {
        question: "Cada campo sai certo em 95 de 100. Por que tanta nota fiscal vem com erro?",
        answer:
          "Porque o documento só está certo se todos os campos estiverem. Com cinco campos e erros independentes, 0,95 multiplicado cinco vezes dá 0,77: quase um em cada quatro tem algum erro. Na prática os erros costumam se juntar nos documentos ruins, então meça em vez de supor. E pese os campos: se só o valor e a data disparam pagamento, é neles que a exigência deve ser maior.",
      },
    ],
  }),

  defineTopic("ae-comparar-versoes", {
    summary:
      "Decidir se a versão nova é melhor ou se a diferença é sorte: mesmos casos, contagem de quem mudou de lado, intervalo por reamostragem e a regra escrita antes de ver o placar.",
    why: "Trocar uma palavra da instrução muda a nota em dois ou três pontos. Repetir a mesma instrução também. Sem saber o tamanho desse balanço natural, a equipe comemora ruído, publica a mudança e depois não entende por que a queixa continua. O contrário também acontece: uma melhora real é descartada porque veio num teste pequeno. As ferramentas para separar as duas situações cabem numa planilha ou em vinte linhas de Python, e o maior ganho nem é a conta: é combinar a regra antes de olhar.",
    subtopics: [
      {
        id: "ae-comparar-versoes--mesmos-casos",
        text: "Mesmos casos para as duas versões, na mesma ordem e com o mesmo conferidor. Nota de conjuntos diferentes mistura a versão com a dificuldade da prova, e nenhuma conta posterior separa as duas",
      },
      {
        id: "ae-comparar-versoes--quem-mudou-de-lado",
        text: "Olhe quem mudou de lado: em 100 casos, 12 passaram de errado para certo e 8 fizeram o caminho contrário. O ganho de 4 pontos sai desses 20; os outros 80 não dizem nada sobre qual versão é melhor",
      },
      {
        id: "ae-comparar-versoes--reamostragem",
        text: "Reamostragem em Python puro: sorteie 100 casos com reposição, recalcule a diferença e repita 10 mil vezes. A faixa que guarda 95 em cada 100 resultados é o intervalo; no exemplo de 12 contra 8, vai de -5 a +13",
      },
      {
        id: "ae-comparar-versoes--mesma-versao-duas-vezes",
        text: "Rode a mesma versão duas vezes antes de comparar com outra. Se ela mesma varia 3 pontos entre rodadas, um ganho de 2 não quer dizer nada; repita cada caso algumas vezes e use a média por caso",
      },
      {
        id: "ae-comparar-versoes--casos-que-faltam",
        text: "Quantos casos faltam depende da diferença que importa. Com a mesma proporção de mudanças, um ganho de 4 pontos que some em 100 casos ainda encosta no zero com 400. Para ver 1 ponto, prepare-se para milhares",
      },
      {
        id: "ae-comparar-versoes--vinte-tentativas",
        text: "Vinte tentativas acham um vencedor falso: mesmo com a regra do intervalo acima de zero, testar vinte variações iguais dá de 2 a 4 chances em 10 de alguma parecer melhor. Escolha no ajuste e confirme uma vez só na parte guardada",
      },
      {
        id: "ae-comparar-versoes--casos-em-grupo",
        text: "Casos que vêm juntos contam menos: dez perguntas sobre o mesmo documento acertam e erram em bloco. Sorteie documentos inteiros na reamostragem, senão o intervalo sai estreito demais",
      },
      {
        id: "ae-comparar-versoes--empate-tecnico",
        text: "Empate técnico é um resultado, e tem saída combinada: fica a mais barata, a mais rápida ou a que já está no ar. Não publique a nova só porque deu trabalho fazer",
      },
      {
        id: "ae-comparar-versoes--regra-antes-do-placar",
        text: "Escreva a regra antes do resultado, com data: trocar se o intervalo inteiro ficar acima de zero, nenhum erro proibido aparecer e o custo subir no máximo tanto. Regra escrita depois sempre combina com o preferido",
      },
    ],
    tools: [
      "`random` com semente, para reamostrar sem biblioteca",
      "Tabela com uma linha por caso e uma coluna por versão",
      "`scipy.stats.bootstrap`, para conferir a sua versão caseira",
      "Registro de decisão com a regra, a data e o resultado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: uma abordagem estatística para avaliar modelos",
        url: "https://www.anthropic.com/research/statistical-approach-to-model-evals",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Artigo: acrescentar barras de erro às avaliações",
        url: "https://arxiv.org/abs/2411.00640",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy: intervalo de confiança por bootstrap",
        url: "https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST: tamanho de amostra para uma taxa só (não para versões pareadas)",
        url: "https://www.itl.nist.gov/div898/handbook/prc/section2/prc242.htm",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não pergunte à IA qual versão ganhou: ela escolhe a de número maior. Entregue os casos que mudaram de lado e peça que procure um padrão nos dois sentidos. E escreva você a reamostragem, que tem poucas linhas; depois confira com a biblioteca se os intervalos batem.",
      prompt: `Comparei duas versões do meu sistema nos mesmos casos. Ajude a entender a mudança, sem dar o veredito.

O que mudou entre elas: [uma mudança só; se forem várias, liste]
Regra de decisão que escrevi ANTES, com data: [cole]
Contagem: certos nas duas [n], errados nas duas [n], só a nova acertou [n], só a antiga acertou [n]
Intervalo que calculei: [de, até] e como calculei: [descreva]
Casos que mudaram de lado: [número | entrada | esperado | antiga | nova]

1. Diga se a minha regra pode ser aplicada como está, ou se falta alguma informação. Aplique só o que está escrito.
2. Procure um padrão nos casos que pioraram. Se houver, descreva em uma frase o grupo afetado e quantos são.
3. Faça o mesmo com os que melhoraram. Diga se a mudança feita explica essa melhora ou se parece acaso.
4. Aponte fraquezas da comparação: casos do mesmo documento, resposta sorteada uma vez só, muitas versões testadas antes desta, conferidor que mudou.
5. Proponha o próximo experimento mais barato que reduziria a dúvida, com o número de casos e o motivo.

Não use a palavra "significativo". Se com estes dados a resposta honesta é "não dá para saber", escreva isso na primeira linha.`,
    },
    challenge:
      "Escreva uma função que recebe os acertos de duas versões nos mesmos casos e devolve as quatro contagens, a diferença e o intervalo por reamostragem. Teste com três pares preparados: um com ganho verdadeiro, um que é a mesma versão rodada duas vezes e um em que a média subiu e um grupo desabou. Antes de rodar, escreva a sua regra de decisão num arquivo com data. Depois simule vinte versões idênticas e conte quantas a regra aprovaria por engano. Entregue o código, os três vereditos, a contagem dos enganos e o que você mudou na regra.",
    mastery: [
      "Monta as quatro contagens de duas versões e diz quantos casos carregam a diferença.",
      "Escreve a reamostragem sem biblioteca e confere o intervalo com a do SciPy.",
      "Mede a variação da mesma versão antes de atribuir um ganho à mudança.",
      "Mantém a regra escrita antes mesmo quando o resultado preferido perde.",
    ],
    selfCheck: [
      {
        question: "A nova ganhou por 4 pontos em 100 casos. Publica?",
        answer:
          "Olhe os casos que mudaram. Se foram 12 para um lado e 8 para o outro, dois sistemas iguais produziriam uma diferença assim ou maior metade das vezes, e o intervalo vai de -5 a +13. Não há prova de ganho. Se fossem 15 contra 5, o intervalo já ficaria acima de zero. Aplique a regra combinada: em empate, fica a mais barata ou a que já está no ar, e a busca por mais casos continua.",
      },
      {
        question: "O intervalo inclui o zero. Isso prova que as versões são iguais?",
        answer:
          "Não. Prova que este teste não conseguiu separá-las. Um intervalo de -5 a +13 é compatível com piora pequena, com nada e com um ganho grande. Para afirmar que são equivalentes, o intervalo precisa ser estreito e caber dentro da diferença que você considera irrelevante, por exemplo de -1 a +1. Com poucos casos isso quase nunca acontece, então diga a frase certa: ainda não sabemos.",
      },
      {
        question: "Por que não testar trinta instruções e ficar com a de maior nota?",
        answer:
          "Porque a de maior nota é, em parte, a mais sortuda. Quanto mais tentativas, maior a chance de uma se destacar por acaso, e a vantagem encolhe quando ela encontra casos novos. Use a parte de ajuste para escolher as duas ou três melhores e a parte guardada para uma única confirmação contra a versão atual. Se você olhar a parte guardada trinta vezes, ela virou ajuste também.",
      },
    ],
  }),
];
