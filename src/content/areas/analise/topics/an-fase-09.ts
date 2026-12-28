import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_09: Topic[] = [
  defineTopic("an-evento-e-plano-de-medicao", {
    summary:
      "Escrever, antes de qualquer linha de código, o que será registrado quando um sócio usa o sistema das casas: quem, o quê, quando, onde, com que nome, e o que fica de fora de propósito.",
    why: "Quem só decide o que medir depois recebe o que o programa calhou de anotar. A direção pergunta quantos sócios desistem da reserva no meio, e o registro tem cliques sem pessoa, nomes que mudaram em março e nada sobre quem conseguiu. O plano de medição é o documento que quem analisa entrega a quem programa; programar o envio é trabalho de Full Stack.",
    subtopics: [
      {
        id: "an-evento-e-plano-de-medicao--quatro-campos",
        text: "Evento é um fato com quatro campos: quem (um código de pessoa, não o nome), o quê (`reservou`), quando (data, hora e fuso) e onde (casa ou canal). Uma linha por acontecimento, como na tabela `evento` (pessoa, nome, hora)",
      },
      {
        id: "an-evento-e-plano-de-medicao--nome-que-nao-muda",
        text: "Nome no passado, curto e estável: `reservou`, nunca `clique_botao_azul`. Se a tela muda, o nome continua; se o significado muda, nasce um nome novo e o antigo é encerrado com data, para a série não misturar duas coisas",
      },
      {
        id: "an-evento-e-plano-de-medicao--detalhe-do-evento-e-da-pessoa",
        text: "Detalhe do evento (qual ferramenta, por quantos dias) viaja com o acontecimento; detalhe da pessoa (casa, mês de entrada) fica no cadastro e é juntado pelo código. Copiar o cadastro em cada evento espalha dado pessoal e congela a casa antiga",
      },
      {
        id: "an-evento-e-plano-de-medicao--clicar-nao-e-conseguir",
        text: "Clicar em reservar é uma tentativa; reserva gravada é um resultado. Registre o sucesso quando o sistema confirma, e a recusa como outro evento com motivo (sem unidade, sócio com multa). Sem isso a falta de estoque se confunde com desistência",
      },
      {
        id: "an-evento-e-plano-de-medicao--dois-relogios",
        text: "O relógio do aparelho pode estar errado e o evento pode chegar horas depois, quando a internet volta. Guarde a hora do aparelho e a hora em que o servidor recebeu, e escreva qual das duas vale para cada conta",
      },
      {
        id: "an-evento-e-plano-de-medicao--repetido",
        text: "O mesmo evento chega duas vezes quando o envio é repetido após falha de rede. Peça um código único por acontecimento, para a contagem descartar a cópia; sem ele, só resta adivinhar por pessoa, nome e hora muito próximas",
      },
      {
        id: "an-evento-e-plano-de-medicao--o-que-nao-coletar",
        text: "Para cada campo, escreva a pergunta que ele responde; sem pergunta, fica fora. Documento, telefone, endereço, texto digitado e localização exata não entram no evento. A Lei Geral de Proteção de Dados (LGPD) manda limitar o tratamento ao mínimo necessário para a finalidade (art. 6º, III)",
      },
      {
        id: "an-evento-e-plano-de-medicao--plano-em-tabela",
        text: "O plano cabe numa tabela: nome do evento, quando dispara exatamente, detalhes com tipo e valores aceitos, pergunta que responde, quem vai usar e por quanto tempo o registro fica guardado",
      },
      {
        id: "an-evento-e-plano-de-medicao--sessao-conhecida",
        text: "Conferir com uma sessão conhecida: faça você mesmo um roteiro (ver a serra, reservar, desistir, reservar de novo), anote a hora de cada gesto e compare com o que foi registrado, linha por linha, antes de confiar em qualquer total",
      },
    ],
    tools: [
      "Planilha, para o plano em tabela",
      "Documentação do sistema de medição que a equipe usa (Google Analytics ou Umami)",
      "Consulta em SQL para conferir a sessão de teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google Analytics: eventos recomendados e seus parâmetros",
        url: "https://developers.google.com/analytics/devguides/collection/ga4/reference/events?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Serve de catálogo de exemplo: veja como cada evento tem parâmetros com tipo e obrigatoriedade.",
      },
      {
        kind: "documentacao",
        title: "Umami: registrar eventos",
        url: "https://docs.umami.is/docs/track-events",
        free: true,
        lang: "en",
        note: "Ferramenta aberta; a página mostra o limite de tamanho do nome e o que é gravado como texto.",
      },
      {
        kind: "norma",
        title: "LGPD (Lei 13.709/2018), texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: arts. 5º e 6º.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente o papel de quem vai programar e não conhece as casas: ele aponta onde a definição do evento admite duas leituras. Envie só o rascunho do plano, sem nenhum registro real.",
      prompt:
        "Você vai implementar o registro descrito abaixo e não pode me fazer perguntas depois. Liste toda frase que você teria de interpretar.\n\nServiço: empréstimo de ferramentas entre vizinhos (dados inventados). Perguntas que o registro precisa responder:\n[liste as perguntas]\n\nPlano de medição:\n[cole a tabela: evento | quando dispara | detalhes | pergunta]\n\nPara cada evento, diga: (1) um caso em que ele dispararia duas vezes; (2) um caso em que não dispararia e deveria; (3) um campo que coleta mais do que a pergunta pede. Se não achar problema num evento, escreva que não achou, sem inventar.",
    },
    challenge:
      "Escreva o plano de medição da reserva de ferramentas com 5 eventos, incluindo a recusa. Para cada um: nome, disparo, detalhes, pergunta e prazo de guarda. Depois, no papel ou numa planilha, registre uma sessão de dez gestos feita por outra pessoa e confira se o seu plano dá conta dos dez. Entregue o plano, a sessão e a lista do que você decidiu não coletar, com o motivo.",
    mastery: [
      "Diz o instante exato em que cada evento dispara, inclusive na falha.",
      "Liga todo campo coletado a uma pergunta escrita e retira os que sobram.",
      "Separa tentativa de resultado e detalhe de evento de detalhe de pessoa.",
      "Confere o registro contra uma sessão conhecida antes de publicar um total.",
    ],
    selfCheck: [
      {
        question:
          "O registro mostra 40 eventos `clicou_reservar` e 22 reservas no sistema. Qual é a taxa de desistência?",
        answer:
          "Não dá para saber com isso. Os cliques podem repetir a mesma pessoa, incluir recusas por falta de unidade ou falhas de rede. Falta contar pessoas, separar recusa de sucesso e confirmar que o sucesso foi registrado pelo mesmo critério do sistema. A conta 18 em 40 mistura tudo.",
      },
      {
        question: "Por que guardar o código do sócio no evento e não o nome e a casa?",
        answer:
          "O código liga o evento ao cadastro sem espalhar quem é a pessoa em cada linha, e permite apagar ou corrigir o cadastro num lugar só. A casa copiada no evento ficaria errada quando o sócio muda; se a análise precisa da casa na época do fato, isso é uma decisão escrita no plano, não um acidente.",
      },
    ],
  }),

  defineTopic("an-funil", {
    summary:
      "Contar quantas pessoas chegam a cada passo de ver, reservar e retirar uma ferramenta, com a regra de ordem e de prazo escrita antes da conta.",
    why: "A frase “metade desiste na reserva” muda de tamanho conforme se conta clique ou pessoa, se o passo precisa vir na ordem e quanto tempo se espera. Sem essas três regras no texto, duas pessoas chegam a dois números do mesmo registro e a reunião vira discussão sobre quem errou.",
    subtopics: [
      {
        id: "an-funil--passos-na-ordem",
        text: "Funil é uma sequência de passos escolhidos (`viu`, `reservou`, `retirou`) e a contagem de quem alcança cada um tendo passado pelos anteriores. Escreva os passos antes de abrir os dados",
      },
      {
        id: "an-funil--pessoa-e-nao-clique",
        text: "Conte pessoa e não linha: quem abriu a página da serra três vezes é uma pessoa que viu. `COUNT(*)` responde quantos acontecimentos; `COUNT(DISTINCT pessoa)` responde quanta gente, e o funil pergunta a segunda",
      },
      {
        id: "an-funil--registro-das-seis",
        text: "O registro inventado de seis pessoas, em dias de março: A viu no dia 2, reservou no 2 e retirou no 4; B viu no 2, reservou no 3 e retirou no 12; C viu e reservou no 5; D viu no 5 e retirou no 6 sem reservar; E viu no 7 e parou; F reservou no 5 e retirou no 6 sem ter o evento de ver",
      },
      {
        id: "an-funil--tres-funis",
        text: "Esse registro dá três funis: 5, 4 e 4 (quem teve cada evento, sem ordem: viu A a E; reservou A, B, C e F; retirou A, B, D e F); 5, 3 e 2 (na ordem: reservou A, B e C; retirou A e B); e 5, 3 e 1 (na ordem e com retirada em até 7 dias depois de ver: B levou 10 e sai). Cada um responde a outra pergunta, e o texto diz qual foi usado",
      },
      {
        id: "an-funil--ordem-e-prazo-em-sql",
        text: "O funil com ordem e prazo, um passo por nome: `WITH v AS (SELECT pessoa, MIN(hora) AS viu FROM evento WHERE nome = 'viu' GROUP BY pessoa), r AS (SELECT v.pessoa, v.viu, MIN(e.hora) AS reservou FROM v JOIN evento e ON e.pessoa = v.pessoa AND e.nome = 'reservou' AND e.hora >= v.viu GROUP BY v.pessoa, v.viu), t AS (SELECT DISTINCT r.pessoa FROM r JOIN evento e ON e.pessoa = r.pessoa AND e.nome = 'retirou' AND e.hora >= r.reservou AND julianday(e.hora) - julianday(r.viu) <= 7) SELECT (SELECT COUNT(*) FROM v), (SELECT COUNT(*) FROM r), (SELECT COUNT(*) FROM t)`. Sem a última condição de `t`, o resultado volta a 5, 3 e 2",
      },
      {
        id: "an-funil--quem-pulou-passo",
        text: "Quem reservou sem ver (ligou para a casa, ou o evento se perdeu) e quem retirou no balcão sem reserva: decida se entram, se abrem um funil à parte ou se ficam de fora, e informe quantos são",
      },
      {
        id: "an-funil--prazo-para-completar",
        text: "Sem prazo, quem viu ontem aparece como desistente quando ainda tem a semana inteira. Dê o mesmo prazo a todos e só inclua quem já teve o prazo completo: quem viu há 7 dias ou menos ainda não entra (em 1º de abril, a conta vai até quem viu em 24 de março)",
      },
      {
        id: "an-funil--sessao-pessoa-aparelho",
        text: "Sessão é uma visita, aparelho é o celular ou o computador, pessoa é o sócio. Quem vê no celular e reserva no computador da casa some do meio do funil se a ligação for pelo aparelho. Diga qual identificador uniu os passos",
      },
      {
        id: "an-funil--duas-taxas",
        text: "Taxa entre passos (reservaram, dos que viram) mostra onde a perda se concentra; taxa do começo ao fim (retiraram, dos que viram) mostra o resultado. Mostre as contagens: 3 de 5 e 2 de 3 parecem taxas próximas, e uma pessoa muda qualquer uma das duas em 20 pontos ou mais",
      },
      {
        id: "an-funil--por-casa-e-periodo",
        text: "Quebrar por casa, mês ou canal acha onde o passo trava, mas divide o grupo: com 4 pessoas numa casa, uma só muda a taxa em 25 pontos. O funil serve para escolher o que investigar; o motivo aparece olhando os casos e perguntando a quem parou",
      },
    ],
    tools: [
      "SQL do próprio site",
      "Google Planilhas ou LibreOffice Calc",
      "DuckDB ou SQLite na máquina",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google Analytics: análise de funil",
        url: "https://support.google.com/analytics/answer/9327974?hl=pt-BR",
        free: true,
        lang: "pt-BR",
        note: "Compare o funil aberto e o fechado: é a regra de entrada que este tópico pede para escrever.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: medir a taxa de conclusão de um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/measuring-completion-rate",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: a cláusula WITH",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
        note: "Para montar um passo de cada vez, com um nome para cada lista de pessoas.",
      },
    ],
    ai: {
      strategy:
        "Monte o funil à mão com seis pessoas inventadas antes de pedir ajuda. O assistente serve para procurar o caso que a sua consulta conta errado, e você confere o caso no registro pequeno.",
      prompt:
        "Tabela evento (pessoa, nome, hora). Passos: viu, reservou, retirou, na ordem, uma vez por pessoa, com prazo de 7 dias entre o primeiro viu e a retirada. Minha consulta:\n[cole o SQL]\n\nEscreva linhas inventadas que façam essa consulta contar errado: passo fora de ordem, evento repetido, mesma hora em dois passos, retirada depois do prazo, pessoa sem o primeiro passo. Para cada linha, diga o que a consulta devolve e o que deveria devolver. Não reescreva a consulta antes de mostrar o defeito.",
    },
    challenge:
      "Crie uma tabela inventada com 12 pessoas e pelo menos um caso de cada: clique repetido, passo fora de ordem, passo pulado e retirada fora do prazo. Calcule o funil de três maneiras (sem ordem, com ordem, com ordem e prazo) em SQL e confira uma delas contando à mão. Entregue as três linhas de números e a frase que você mandaria à gerente, com a regra escolhida dita nela.",
    mastery: [
      "Escreve passos, regra de ordem, prazo e identificador antes de calcular.",
      "Obtém o mesmo número à mão e por consulta num registro pequeno.",
      "Explica por que dois funis do mesmo registro diferem.",
      "Informa contagens junto das taxas e não tira causa do funil.",
    ],
    selfCheck: [
      {
        question:
          "Hoje é 1º de abril e o prazo do funil é de 7 dias. Quem viu a serra em 30 de março entra na conta de março?",
        answer:
          "Ainda não. Essa pessoa tem até 6 de abril para completar. Incluí-la agora a conta como desistente por falta de tempo e derruba a taxa do fim do mês. Ou a conta vai até quem viu em 24 de março, ou o número é publicado depois de 7 de abril, e o texto diz qual das duas.",
      },
      {
        question:
          "A taxa de `viu` para `reservou` caiu na casa Ilha, de 3 em 4 para 1 em 4. A tela de reserva está com defeito?",
        answer:
          "O funil não diz. São duas pessoas a menos num grupo de quatro, o que acontece por acaso. Antes de culpar a tela, veja se as recusas por falta de unidade foram registradas, se houve feriado e se o evento de reserva continuou chegando daquela casa.",
      },
    ],
  }),

  defineTopic("an-retencao-por-turma", {
    summary:
      "Separar os sócios pelo mês em que entraram e acompanhar, mês a mês, quantos de cada turma voltaram a usar, sem confundir o que não aconteceu com zero.",
    why: "O total de sócios ativos sobe enquanto os novos cobrem os que somem. A rede cresce no gráfico e cada turma se esvazia em dois meses. A tabela por turma mostra isso, desde que o pedaço que ainda é futuro fique em branco: um zero ali inventa um abandono que ninguém viu.",
    subtopics: [
      {
        id: "an-retencao-por-turma--turma-pelo-mes-de-entrada",
        text: "Turma (em inglês, coorte) é o grupo que começou no mesmo período: aqui, o mês da primeira retirada, ou o mês de `entrou` no cadastro. Escolha um dos dois e escreva: quem entrou e nunca retirou só aparece no segundo",
      },
      {
        id: "an-retencao-por-turma--passos-relativos",
        text: "A coluna conta meses desde a entrada (0, 1, 2), não o calendário. Assim o segundo mês de quem entrou em janeiro fica ao lado do segundo mês de quem entrou em fevereiro",
      },
      {
        id: "an-retencao-por-turma--tabela-em-triangulo",
        text: "Caso inventado, hoje 1º de abril: turma de janeiro, 20 sócios, voltaram 9 (45%) e 7 (35%); de fevereiro, 8 sócios, voltaram 3 (37,5%) no mês seguinte; de março, 30 sócios e só o mês 0. O resto da grade está vazio porque abril não acabou",
      },
      {
        id: "an-retencao-por-turma--vazio-nao-e-zero",
        text: "Em SQL, deixe `NULL` quando mês de entrada mais passo ultrapassa o último mês completo, e zero quando o mês acabou e ninguém voltou. Na planilha, célula vazia e não 0, porque `MÉDIA` ignora a vazia e conta o zero",
      },
      {
        id: "an-retencao-por-turma--naquele-mes-ou-algum",
        text: "“Voltou naquele mês” e “voltou em algum momento depois” são números diferentes: num grupo inventado de cinco, 2 voltaram no segundo mês, 3 no terceiro e 4 em pelo menos um dos dois. Para ferramenta de uso esporádico, o segundo costuma servir melhor; escreva qual é",
      },
      {
        id: "an-retencao-por-turma--turma-pequena",
        text: "Numa turma de 8, uma pessoa vale 12,5 pontos. Mostre o tamanho da turma ao lado de cada linha e não comente diferença que duas pessoas desfazem",
      },
      {
        id: "an-retencao-por-turma--forma-da-curva",
        text: "Curva que cai e assenta indica um núcleo que fica; curva que segue até perto de zero indica que ninguém cria hábito. Três pontos não mostram se assentou: espere meses antes de dizer",
      },
      {
        id: "an-retencao-por-turma--comparar-no-mesmo-ponto",
        text: "Compare turmas na mesma coluna (mês 1 com mês 1), nunca pela diagonal ou pelo total. Se março entrou num mutirão com inscrição na hora, é outro público: diga o que mudou antes de chamar de piora",
      },
    ],
    tools: [
      "SQL do próprio site",
      "Planilha com tabela dinâmica",
      "pandas, no Jupyter ou no Colab (fora do site)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google Analytics: análise de coorte",
        url: "https://support.google.com/analytics/answer/9670133?hl=pt-BR",
        free: true,
        lang: "pt-BR",
        note: "Repare no critério de inclusão e no de retorno: as duas escolhas que este tópico pede.",
      },
      {
        kind: "documentacao",
        title: "Umami: retenção",
        url: "https://docs.umami.is/docs/retention",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de data",
        url: "https://www.sqlite.org/lang_datefunc.html",
        free: true,
        lang: "en",
        note: "Para tirar o mês de uma data e contar meses decorridos.",
      },
    ],
    ai: {
      strategy:
        "Faça o triângulo de duas turmas no papel e use o assistente para atacar a consulta que o reproduz. O sinal de defeito mais fácil de ver é uma célula do futuro preenchida.",
      prompt:
        "Tenho uso (socio, mes) com meses numerados e quero retenção por turma: linhas são o mês do primeiro uso, colunas são meses desde a entrada. O último mês completo é [número]. Esta é a consulta:\n[cole o SQL]\n\nVerifique, com um exemplo inventado de no máximo oito linhas: célula futura vira vazia ou zero? Turma sem nenhum retorno num mês encerrado aparece como zero? O denominador é o tamanho original da turma em todas as colunas? Mostre a saída esperada escrita à mão antes de dizer se a consulta acerta.",
    },
    challenge:
      "Invente seis meses de uso para quatro turmas de tamanhos diferentes, uma delas com menos de dez pessoas. Monte o triângulo em SQL ou na planilha, com o tamanho da turma na primeira coluna e o futuro em branco. Escreva três frases: o que se pode afirmar, o que ainda não dá para saber e o que você perguntaria à casa sobre a turma que destoa.",
    mastery: [
      "Define turma e retorno em uma frase cada, antes da conta.",
      "Distingue célula vazia de zero e calcula médias sem contaminar uma com a outra.",
      "Compara turmas no mesmo passo e informa o tamanho.",
      "Diz quanto tempo falta para uma turma nova poder ser avaliada.",
    ],
    selfCheck: [
      {
        question:
          "A média da coluna “mês 1” de janeiro (45%), fevereiro (37,5%) e março (vazio) é quanto?",
        answer:
          "41,25% se for a média simples das duas turmas que já têm o mês 1. Juntando as pessoas, 12 de 28, ou cerca de 43%. Tratar março como zero daria 27,5%, um número que não descreve ninguém. Diga qual das duas médias usou, porque turmas de tamanhos diferentes as separam.",
      },
      {
        question: "O total de ativos da rede sobe há três meses. Isso mostra que as pessoas ficam?",
        answer:
          "Não. Pode ser entrada de sócios novos maior que a saída. Só a leitura por turma separa as duas coisas: se cada linha cai até perto de zero, o total depende de continuar trazendo gente.",
      },
    ],
  }),

  defineTopic("an-quem-e-ativo", {
    summary:
      "Definir “sócio ativo” pela ação que mostra uso de verdade e por um prazo compatível com o hábito, dizendo quem a definição deixa de fora.",
    why: "Uma furadeira se pega poucas vezes por ano. Chamar de perdido quem não apareceu no último mês condena sócio satisfeito; chamar de ativo quem abriu a tela uma vez enche o número de curiosos. A definição decide o tamanho da rede no relatório, e a direção decide compra e mutirão olhando esse tamanho.",
    subtopics: [
      {
        id: "an-quem-e-ativo--acao-que-conta",
        text: "Escolha a ação que entrega o que o serviço promete: retirar ou devolver uma ferramenta, participar de mutirão. Abrir o aplicativo ou ler um aviso mostra contato, não uso",
      },
      {
        id: "an-quem-e-ativo--prazo-pelo-habito",
        text: "O prazo sai do intervalo entre usos: se a metade das retiradas seguintes acontece em até quatro meses, uma janela de 30 dias chama de sumido quem está no ritmo normal. Meça os intervalos antes de escolher",
      },
      {
        id: "an-quem-e-ativo--tres-definicoes",
        text: "Numa base inventada de 200 sócios, “abriu a tela em 30 dias” deu 74 ativos, “retirou em 30 dias” deu 33 e “retirou em 180 dias” deu 135. O número não é da rede, é da definição, e a troca de uma por outra muda a conversa",
      },
      {
        id: "an-quem-e-ativo--conta-das-definicoes",
        text: "De onde saem os três números, pela última retirada de cada um dos 200: 33 há até 30 dias, 102 entre 31 e 180 dias (33 + 102 = 135) e 65 há mais tempo ou nunca. Dos 74 que abriram a tela em 30 dias, 21 retiraram no mesmo período e 53 não; os outros 12 dos 33 retiraram no balcão sem abrir nada",
      },
      {
        id: "an-quem-e-ativo--quatro-estados",
        text: "Quatro estados por período: novo (primeiro uso agora), estável (usou agora e antes), voltou (usou agora, tinha parado) e sumiu (usava, não usou agora). As entradas e saídas explicam o total, que sozinho não explica nada",
      },
      {
        id: "an-quem-e-ativo--conta-dos-estados",
        text: "Os quatro estados com os 33 (inventado): 5 novos, 18 estáveis (retiraram também nos 30 dias anteriores) e 10 que voltaram (já tinham retirado antes, mas não nos 30 anteriores). No período anterior eram 32, dos quais 14 sumiram. A conta fecha: 32 − 14 + 5 + 10 = 33. O total subiu 1, e por baixo dele 29 pessoas entraram ou saíram",
      },
      {
        id: "an-quem-e-ativo--definicao-que-infla",
        text: "Desconfie da definição que só sobe: login automático, aviso que abre a tela, ação que todo mundo é obrigado a fazer. Teste com três pessoas que você sabe que pararam: se contam como ativas, a regra está frouxa",
      },
      {
        id: "an-quem-e-ativo--trocar-sem-mentir",
        text: "Para trocar a definição, calcule a nova sobre o passado também, ou mostre as duas lado a lado por alguns períodos, com a data da troca no gráfico. Linha única que muda de regra no meio inventa queda ou crescimento",
      },
      {
        id: "an-quem-e-ativo--quem-fica-de-fora",
        text: "Toda definição exclui alguém: quem só faz mutirão, quem pega pelo vizinho, a casa que anota no caderno. Liste esses grupos na ficha do indicador, com o tamanho aproximado quando der para contar",
      },
      {
        id: "an-quem-e-ativo--ficha-curta",
        text: "Registre ao lado do número: ação, janela, data de corte, quem conta, quem não conta e a decisão que ele alimenta. Sem isso, “135 ativos” vira “135 pessoas satisfeitas” na reunião seguinte",
      },
    ],
    tools: ["SQL do próprio site", "Google Planilhas ou LibreOffice Calc"],
    resources: [
      {
        kind: "documentacao",
        title: "Google Analytics: atividade do usuário em 1, 7 e 30 dias",
        url: "https://support.google.com/analytics/answer/12995458?hl=pt-BR",
        free: true,
        lang: "pt-BR",
        note: "Mostra janelas móveis de uma ferramenta; a sua janela precisa vir do hábito do seu serviço.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: como definir as métricas de um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success/how-to-set-performance-metrics-for-your-service",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: definir uma métrica",
        url: "https://docs.growthbook.io/app/metrics",
        free: true,
        lang: "en",
        note: "Útil para ver numerador, denominador e janela como partes separadas da definição.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como advogado contrário: dê a definição e peça pessoas inventadas que ela classifica de modo absurdo. Quem decide se o caso é aceitável é você e quem conhece a casa.",
      prompt:
        "Definição de sócio ativo numa rede de empréstimo de ferramentas: [ação] nos últimos [número] dias. A decisão que o número alimenta: [decisão].\n\nDescreva oito sócios inventados, com o histórico de cada um em uma linha, escolhidos para que a definição erre: quatro contados como ativos que não deveriam e quatro deixados de fora que deveriam contar. Depois diga qual dado eu precisaria olhar para saber quantos casos reais existem de cada tipo. Não proponha porcentagem de mercado nem cite empresas.",
    },
    challenge:
      "Com uma base inventada de retiradas de um ano (pelo menos 40 pessoas), calcule os ativos por três definições e o intervalo mediano entre duas retiradas da mesma pessoa. Escolha uma definição, escreva a ficha com a lista de quem fica de fora e mostre o que mudaria no total se a janela dobrasse.",
    mastery: [
      "Justifica a ação escolhida pelo que o serviço entrega.",
      "Tira a janela do intervalo observado entre usos, e não do costume do mercado.",
      "Separa o total em novos, estáveis, que voltaram e que sumiram.",
      "Troca a definição mostrando o que a troca faz na série passada.",
    ],
    selfCheck: [
      {
        question: "A direção quer “ativo no mês” porque é o que os outros usam. O que você mostra?",
        answer:
          "A distribuição dos intervalos entre retiradas da própria rede e quantos sócios que seguem usando ficariam fora da janela de 30 dias. Se um valor comparável com o exterior for necessário, publique os dois, com a definição escrita, e diga qual decide a compra de ferramentas.",
      },
      {
        question:
          "Os ativos subiram no mês em que a rede começou a mandar um aviso com link. O que conferir?",
        answer:
          "Se a definição conta abrir a tela, o próprio aviso fabrica a alta. Calcule a mesma série pela retirada ou pela reserva. Se essa não mudou, subiu o contato e não o uso.",
      },
    ],
  }),

  defineTopic("an-segmentar-sem-rotular", {
    summary:
      "Dividir os sócios em poucos grupos por regras simples, cada um com uma ação própria, sem dar à pessoa um rótulo que a diminua ou que esconda um atributo sensível.",
    why: "“Sócios em geral” recebem o mesmo aviso, e ele não serve nem para quem pegou a betoneira ontem nem para quem sumiu há um ano. Mas grupo sem ação é só um apelido, e apelido como “mau pagador” vaza para a conversa do balcão e vira tratamento desigual.",
    subtopics: [
      {
        id: "an-segmentar-sem-rotular--grupo-muda-acao",
        text: "Teste de utilidade: para cada grupo, escreva a ação que só ele recebe (convite para o mutirão, ligação da casa, lembrete). Dois grupos com a mesma ação são um só; grupo sem ação sai",
      },
      {
        id: "an-segmentar-sem-rotular--regra-simples",
        text: "Comece por regra que se diz em voz alta: retirou nos últimos 180 dias ou não; três retiradas ou mais no ano ou menos. Agrupamento por algoritmo é assunto de Ciência de dados e precisa ser explicado depois; a regra explica a si mesma",
      },
      {
        id: "an-segmentar-sem-rotular--rfv",
        text: "Recência (há quanto tempo usou), frequência (quantas vezes) e valor (quanto trouxe, ou quanto custou emprestar) são três perguntas sobre comportamento, conhecidas pela sigla RFV. Numa rede sem venda, troque valor por horas de ferramenta ou mutirões",
      },
      {
        id: "an-segmentar-sem-rotular--poucos-grupos",
        text: "Três ou quatro grupos cabem na cabeça de quem atende. Cruzar três critérios com três faixas dá 27 caixas, várias vazias ou com duas pessoas: junte até cada caixa ter gente e ação",
      },
      {
        id: "an-segmentar-sem-rotular--gente-muda",
        text: "A pessoa muda de grupo; o grupo é uma foto com data. Recalcule num ritmo combinado, não grave o rótulo no cadastro como se fosse característica e conte quantos migraram entre duas fotos",
      },
      {
        id: "an-segmentar-sem-rotular--nome-que-nao-ofende",
        text: "Nomeie pelo fato observado (“sem retirada há 6 meses”), não pelo julgamento (“abandonou”, “inadimplente crônico”). Faça a pergunta: a pessoa aceitaria ler o nome do próprio grupo?",
      },
      {
        id: "an-segmentar-sem-rotular--atributo-substituto",
        text: "Não segmente por origem, religião, saúde e outros dados que a LGPD chama de sensíveis. E olhe os substitutos: rua, bairro ou horário podem reproduzir renda ou deficiência mesmo sem a coluna. Veja quem cai em cada grupo antes de agir",
      },
      {
        id: "an-segmentar-sem-rotular--conferir-diferenca",
        text: "Depois de definir, confira se os grupos se comportam mesmo diferente num dado que não entrou na regra (retorno no mês seguinte, atraso). Se não diferem, a divisão não informa nada",
      },
    ],
    tools: ["SQL do próprio site, com funções de janela", "Planilha com tabela dinâmica"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: funções de janela",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
        note: "`NTILE` e `ROW_NUMBER` ordenam sócios sem sair da consulta.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: estrutura de ética de dados e IA",
        url: "https://www.gov.uk/government/publications/data-ethics-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "LGPD: texto atualizado na Câmara",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Consultada em 28/12/2026: art. 5º, II (dado sensível) e art. 6º, IX (não discriminação). Não é consultoria jurídica.",
      },
    ],
    ai: {
      strategy:
        "Descreva os grupos e as ações, sem nenhum nome, e peça ao assistente que aponte o efeito que cada ação teria em quem foi classificado errado. A lista com quem é quem fica só com você: para discutir a regra ela não é necessária.",
      prompt:
        "Proposta de grupos para uma rede inventada de empréstimo de ferramentas:\n[cole: nome do grupo | regra | ação | quantas pessoas]\n\nPara cada grupo, responda: (1) um exemplo de pessoa que cai nele por um motivo que a regra não vê (viagem, obra parada, falta da ferramenta); (2) o que a ação causa a essa pessoa; (3) se o nome do grupo julga alguém; (4) se alguma coluna da regra pode substituir um dado sensível. Diga também quais dois grupos você juntaria e o que se perde.",
    },
    challenge:
      "Numa base inventada de 60 sócios com data da última retirada e número de retiradas no ano, proponha no máximo quatro grupos, com regra escrita, tamanho e ação. Recalcule três meses depois (mude parte dos dados) e conte quem migrou. Peça a outra pessoa que leia os nomes dos grupos como se fosse sócia e anote o que ela estranhou.",
    mastery: [
      "Define cada grupo por uma regra que outra pessoa aplica e chega ao mesmo resultado.",
      "Liga cada grupo a uma ação e descarta o que não muda nada.",
      "Verifica substitutos de atributo sensível olhando quem caiu em cada grupo.",
      "Trata o grupo como foto datada, não como característica da pessoa.",
    ],
    selfCheck: [
      {
        question:
          "Um grupo “atrasa sempre” deveria perder o direito de reservar. Que problemas esse desenho tem?",
        answer:
          "O nome julga, a regra olha o passado sem ver o motivo (casa distante, horário de funcionamento, idoso que depende de carona) e a ação é uma punição que dificilmente se desfaz. Comece pelo fato (quantos atrasos em quanto tempo), ofereça lembrete ou prazo diferente, permita contestar e confira quem caiu no grupo.",
      },
      {
        question: "A direção quer dez perfis de sócio. O que você responde?",
        answer:
          "Peço as dez ações diferentes. Sem elas, dez nomes viram decoração e vários terão meia dúzia de pessoas. Entrego três ou quatro grupos com ação e tamanho, e digo que um novo grupo nasce quando houver uma ação nova para ele.",
      },
    ],
  }),

  defineTopic("an-dinheiro-por-cliente", {
    summary:
      "Fazer a conta de se um plano de sócio se paga: quanto entra, quanto custa atender, quanto custou trazer a pessoa e em quanto tempo isso volta, separando o observado do suposto.",
    why: "A casa Serra quer um mutirão de divulgação porque “cada sócio se paga em seis meses”. A conta ignorou que parte sai antes disso. Mesmo numa rede sem fins de lucro, sócio que custa mais do que devolve consome o dinheiro da próxima ferramenta. Os valores daqui são inventados.",
    subtopics: [
      {
        id: "an-dinheiro-por-cliente--receita-e-margem",
        text: "Receita é o que o sócio paga; margem de contribuição é a receita menos o que só existe porque ele existe (consumível, reparo de uso). Exemplo inventado: paga 15 reais por mês, custa 5, sobram 10 para cobrir aluguel e reposição",
      },
      {
        id: "an-dinheiro-por-cliente--custo-de-trazer",
        text: "Custo de trazer é o gasto para conseguir gente nova (mutirão, panfleto, horas) dividido pelos que entraram. Separe os que entrariam de qualquer jeito, senão o mutirão parece melhor do que é",
      },
      {
        id: "an-dinheiro-por-cliente--retorno-ingenuo",
        text: "Com custo de 60 reais e margem de 10, a conta ingênua dá 6 meses. Ela supõe que ninguém sai e que todo mundo paga em dia, duas suposições que é preciso escrever ao lado do número",
      },
      {
        id: "an-dinheiro-por-cliente--retorno-com-saida",
        text: "Com a permanência inventada de 100%, 80%, 68%, 60%, 55% e 52% nos seis primeiros meses, o acumulado por sócio trazido é 41,50 reais no sexto mês, não 60. Se ficasse em metade depois disso, chegaria a 60 por volta do décimo mês",
      },
      {
        id: "an-dinheiro-por-cliente--observado-e-suposto",
        text: "Marque cada número como observado (meses que já existem) ou suposto (o que vem depois). Valor ao longo da vida somando anos à frente é quase tudo suposição: dê um limite de meses e diga qual",
      },
      {
        id: "an-dinheiro-por-cliente--media-puxada",
        text: "Num grupo inventado de 20 sócios, 18 pagaram 20 reais em taxas, um 30 e um 400 em multas. A média é 39,50 e a mediana 20. O plano precisa dizer o que acontece se aquela pessoa sair",
      },
      {
        id: "an-dinheiro-por-cliente--turma-antiga",
        text: "A permanência da turma de janeiro, que veio por indicação, não garante a da turma do mutirão. Projete com a turma mais parecida e mostre o cenário em que a nova sai mais rápido",
      },
      {
        id: "an-dinheiro-por-cliente--desconto-que-antecipa",
        text: "Desconto em anuidade paga adiantada traz dinheiro hoje e tira do ano que vem, e quem aceita costuma ser quem já ficaria. Compare o total recebido dos mesmos sócios nos dois planos, não só o caixa do mês",
      },
    ],
    tools: ["Google Planilhas ou LibreOffice Calc", "SQL do próprio site para somar por turma"],
    resources: [
      {
        kind: "documentacao",
        title: "Google Analytics: análise de coorte",
        url: "https://support.google.com/analytics/answer/9670133?hl=pt-BR",
        free: true,
        lang: "pt-BR",
        note: "A permanência que entra na conta vem da leitura por turma.",
      },
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
        note: "Capítulo de resumo de dados: média, mediana e o efeito de um valor extremo.",
      },
      {
        kind: "documentacao",
        title: "pandas: agrupar e resumir",
        url: "https://pandas.pydata.org/docs/user_guide/groupby.html",
        free: true,
        lang: "en",
        note: "Para repetir a conta por turma no Jupyter ou no Colab; o pandas não roda no site.",
      },
    ],
    ai: {
      strategy:
        "Monte a conta em células visíveis e peça ao assistente que ache a suposição escondida, sem refazer os números. Digite você mesmo cada entrada: valor inventado, nunca a planilha da rede.",
      prompt:
        "Plano de sócio de uma rede sem fins de lucro, com números inventados. Entra por mês: [valor]. Custa atender por mês: [valor]. Custo de trazer um sócio: [valor]. Permanência observada por mês: [lista]. Daí em diante eu supus: [suposição].\n\n1. Liste cada suposição que sustenta o prazo de retorno, inclusive as que eu não escrevi.\n2. Diga qual delas, se piorar um pouco, mais atrasa o retorno, mostrando a conta com o valor alterado.\n3. Separe o que já foi observado do que é projeção.\nNão traga referência de mercado.",
    },
    challenge:
      "Numa planilha, projete por 12 meses o acumulado de duas turmas inventadas (uma por indicação, uma por mutirão) com permanências diferentes. Mostre o mês em que cada uma recupera o custo de trazer, e um cenário em que a segunda não recupera. Escreva em quatro linhas o que é observado, o que é suposto e qual decisão a diretoria pode tomar.",
    mastery: [
      "Calcula margem por sócio separando o custo que só existe com ele.",
      "Refaz o prazo de retorno considerando quem sai.",
      "Marca cada número como observado ou suposto e fixa o horizonte.",
      "Mostra o que um valor extremo faz com a média.",
    ],
    selfCheck: [
      {
        question:
          "Por que dividir o custo de trazer pela margem mensal costuma dar um prazo otimista?",
        answer:
          "Porque supõe que todos ficam e pagam durante o prazo inteiro. Quem sai no segundo mês não devolve o que custou. A conta certa soma, mês a mês, a margem multiplicada pela fração que ainda está, e para quando o acumulado passa do custo, se passar.",
      },
      {
        question:
          "A turma de um mutirão tem retorno de 2 meses nos primeiros 2 meses de vida. Dá para anunciar?",
        answer:
          "Não como fato de longo prazo. Dois meses é o observado, e o resto é suposição, num público que pode sair mais cedo que o das turmas antigas. Anuncie o que já voltou, com o tamanho da turma, e a data em que a conta será refeita.",
      },
    ],
  }),

  defineTopic("an-o-numero-caiu-ontem", {
    summary:
      "Investigar uma queda na ordem certa: primeiro se o dado chegou e se a regra mudou, depois calendário e variação normal, e só então as causas no mundo, anotando o que foi descartado.",
    why: "A direção vê retiradas caindo de 40 para 33 e quer saber por quê antes do almoço. A primeira explicação que soa bem (a chuva, o aviso novo) é aceita sem teste, e no dia seguinte descobre-se que a casa Mirante não enviou os registros. A ordem da investigação evita a reunião sobre uma queda que não existiu.",
    subtopics: [
      {
        id: "an-o-numero-caiu-ontem--chegou-inteiro",
        text: "Comece pelo dado: contagem por casa e por hora, horário da última linha recebida, duplicatas e atraso de envio. Inventado: ontem 33 contra 40, e a casa Mirante aparece com zero quando costuma ter 8",
      },
      {
        id: "an-o-numero-caiu-ontem--definicao-mudou",
        text: "Alguém mudou a regra? Filtro do painel, fuso, o que conta como retirada, um status novo. Confira o histórico da consulta e rode a versão anterior sobre o mesmo dia",
      },
      {
        id: "an-o-numero-caiu-ontem--calendario",
        text: "Feriado, véspera, mutirão, férias escolares e dia da semana mudam o movimento. Compare com o mesmo dia da semana anterior e com o mesmo feriado, não com a véspera",
      },
      {
        id: "an-o-numero-caiu-ontem--dentro-da-faixa",
        text: "Olhe as últimas semanas do mesmo dia: se 33 já aconteceu várias vezes sem causa, é variação normal. Só investigue a fundo o que sai da faixa combinada, ou o que se repete",
      },
      {
        id: "an-o-numero-caiu-ontem--abrir-em-partes",
        text: "Divida o número por casa, ferramenta e canal e some de volta: a diferença das partes tem de dar os 7. Queda toda numa parte aponta para um lugar; queda espalhada, para algo comum a todos",
      },
      {
        id: "an-o-numero-caiu-ontem--o-que-foi-publicado",
        text: "Pergunte o que entrou no ar ou foi anunciado: tela nova, regra de multa, horário de casa, obra na rua. Anote a data e a hora, e veja se a queda começa antes ou depois",
      },
      {
        id: "an-o-numero-caiu-ontem--testar-contra-quem-nao-mudou",
        text: "Uma causa precisa prever quem cai e quem não cai. Se foi o aviso novo, casas que não o receberam deveriam estar normais; se também caíram, a explicação não serve",
      },
      {
        id: "an-o-numero-caiu-ontem--registro-e-parada",
        text: "Escreva cada hipótese, o teste e o resultado, inclusive as descartadas. Combine antes quando parar: se a causa não aparecer, diga o que se sabe, o que se descartou e qual número será vigiado até quando",
      },
    ],
    tools: [
      "SQL do próprio site",
      "Planilha para a tabela de hipóteses",
      "Painel da equipe, para o histórico de consultas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Metabase: comparar séries no tempo",
        url: "https://www.metabase.com/learn/metabase-basics/querying-and-dashboards/time-series/time-series-comparisons",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GrowthBook: onde a experimentação dá errado",
        url: "https://docs.growthbook.io/using/experimentation-problems",
        free: true,
        lang: "en",
        note: "Leia a lei de Twyman: número que surpreende pede conferência do dado antes da explicação.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: estrutura de qualidade de dados",
        url: "https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a tabela de partes já somada e peça hipóteses que se possam derrubar com o que você tem. Recuse explicação que não diga qual número a desmentiria.",
      prompt:
        "Um indicador diário caiu. Dados inventados, mesma definição de sempre até onde sei.\nDia de ontem, por parte: [tabela]. Mesmo dia da semana anterior, por parte: [tabela]. O que mudou ou foi anunciado: [lista].\n\nProponha até seis hipóteses, na ordem em que eu devo testá-las, começando por problema no dado e por mudança de regra. Para cada uma: o teste que eu consigo rodar com essas tabelas ou o dado que falta, e o resultado que a descartaria. Não escolha a causa.",
    },
    challenge:
      "Peça a alguém que plante um defeito numa base inventada de retiradas (casa sem envio, filtro trocado, feriado ou causa real em uma casa) sem contar qual. Investigue seguindo a ordem do tópico e entregue a tabela de hipóteses com teste e resultado, a soma das partes conferida e uma mensagem de cinco linhas à direção.",
    mastery: [
      "Confere chegada do dado e definição antes de propor causa no mundo.",
      "Decompõe a queda em partes que somam o total.",
      "Testa uma causa contra quem não deveria ser afetado.",
      "Registra descartes e diz o que será vigiado quando a causa não aparece.",
    ],
    selfCheck: [
      {
        question:
          "Retiradas caíram só na casa que começou a cobrar a multa nova. Está provado que foi a multa?",
        answer:
          "Não ainda. A casa pode ter mandado os registros incompletos, ou ter fechado mais cedo. Confira o envio, o horário de funcionamento, a data de início da cobrança contra o começo da queda e outra casa parecida sem multa nova. A coincidência de lugar é uma pista.",
      },
      {
        question:
          "A queda era de 7 e a casa sem envio explica 8. O que fazer com a diferença de 1?",
        answer:
          "Mostrar as duas contas. Sem os 8, a comparação das outras casas fica 33 contra 32, ou seja, um a mais que na semana anterior: não há queda a explicar. Peça o reenvio e refaça o total antes de publicar; não preencha o buraco com estimativa sem avisar.",
      },
    ],
  }),
];
