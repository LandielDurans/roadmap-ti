import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_12: Topic[] = [
  defineTopic("dv-plantao-que-se-sustenta", {
    summary:
      "Montar uma escala que cobre os horários em que a falha dói sem esgotar quem atende: quantas pessoas ela pede, o que se combina antes, o que se entrega ao próximo e quando dizer que a conta não fecha.",
    why: "Na empresa de balsas, “qualquer coisa liga para a Bia” funcionou até a Bia viajar. Na semana seguinte um alarme tocou oito vezes pelo mesmo disco, sem pedir ação nenhuma, e na nona, que era a venda parada, a pessoa silenciou o celular dormindo. Plantão ruim não falha por falta de vontade: falha por aritmética e por barulho. Com poucas pessoas, muito alarme e nenhum combinado sobre descanso, quem mais sabe é quem primeiro pede para sair, e leva o conhecimento junto.",
    subtopics: [
      {
        id: "dv-plantao-que-se-sustenta--quantas-pessoas",
        text: "Plantão é ficar disponível, fora ou dentro do expediente, para agir quando o alarme toca. Com turno semanal e duas pessoas por semana, quatro pessoas passam metade das semanas de plantão, seis passam um terço e oito passam um quarto. Oito é o mínimo que o livro de SRE do Google sugere para cobrir dia e noite num lugar só. Refaça a conta com alguém de férias: das quatro sobram três, e cada uma fica em duas de cada três semanas",
      },
      {
        id: "dv-plantao-que-se-sustenta--cobrir-menos-horas",
        text: "Se faltam pessoas, encolha a cobertura antes de esticar gente. A balsa roda das 5h às 23h; das 23h às 4h30 ninguém embarca, e uma falha na venda às 2h pode esperar o primeiro turno se a página avisar. Escreva quais serviços e quais horários valem acordar alguém, e leve a lista a quem responde pelo negócio: é essa pessoa que aceita o risco das horas descobertas",
      },
      {
        id: "dv-plantao-que-se-sustenta--duas-linhas",
        text: "A primeira linha recebe o alarme e confirma que viu. Sem resposta em cinco minutos, ele passa para a segunda, e depois para uma lista maior. Túnel, banho e sono pesado acontecem, e a segunda linha existe para isso não virar pane. Uma saída boa é pôr na segunda quem foi primeira na semana anterior, porque chega sabendo o que ficou pendente. O custo são duas semanas seguidas: diga isso ao montar",
      },
      {
        id: "dv-plantao-que-se-sustenta--tempo-de-resposta",
        text: "“Responder em cinco minutos” custa vida: computador na mochila, sinal de celular, nada de cinema nem estrada longa. “Em trinta” já deixa jantar fora. Escolha pelo que a meta do serviço permite: com 99,9% em 30 dias cabem cerca de 43 minutos de falha total, e quem leva 30 só para abrir o computador gasta mais de dois terços antes de começar. `aviso` e o relatório da noite podem ter prazo bem maior que `bilhete`",
      },
      {
        id: "dv-plantao-que-se-sustenta--passagem",
        text: "A passagem cabe em cinco linhas: o que ainda está aberto, o que foi remendado e pode voltar, o que muda nesta semana (publicação, feriado, manutenção de fornecedor), que alarme está calado e até quando, e quem decidir se piorar. Quem recebe repete com as próprias palavras. Sem isso, o mesmo defeito é investigado do zero duas vezes, por gente diferente",
      },
      {
        id: "dv-plantao-que-se-sustenta--contar-e-limitar",
        text: "Conte incidentes por turno, e não avisos: dez alarmes da mesma pane são um. O livro do Google calcula seis horas de trabalho por incidente, somando atender, consertar e escrever, e daí tira um teto de dois por turno de 12 horas. O seu número pode ser outro, mas precisa existir, com a consequência escrita: passou do teto por duas semanas, a equipe para uma novidade e conserta o que mais toca",
      },
      {
        id: "dv-plantao-que-se-sustenta--folga-e-aprendiz",
        text: "Noite interrompida muda o dia seguinte: a pessoa começa mais tarde, não publica e não conduz nada delicado, e isso vale sem precisar pedir. Como compensar horas é assunto do contrato e das regras do seu país, com RH junto. Quem chega à escala acompanha antes: uma semana recebendo os mesmos avisos sem agir, outra agindo com alguém experiente ao lado, e só então sozinho",
      },
      {
        id: "dv-plantao-que-se-sustenta--revisao-do-alarme",
        text: "Uma vez por semana, passe os alarmes um a um: pediu ação? a ação era urgente? dava para esperar o expediente? Quem respondeu “não” três vezes seguidas some, vira tarefa ou muda de regra. Traga também o contrário: a falha que ninguém avisou e o cliente descobriu. Trinta minutos bastam, se quem estava de plantão chega com a lista pronta",
      },
      {
        id: "dv-plantao-que-se-sustenta--quando-nao-fecha",
        text: "A escala não fecha quando alguém fica mais de 4 semanas em cada 10, quando férias dependem de favor ou quando só uma pessoa sabe mexer num serviço. Leve isso a quem decide como escolha, com a conta: menos horas cobertas, meta mais frouxa, mais gente treinada ou menos serviços sob a mesma equipe. “Vamos nos esforçar” é escolher a quarta pessoa a sair",
      },
    ],
    tools: [
      "Planilha de escala com férias marcadas e contagem de semanas por pessoa",
      "Alertmanager, para mandar cada alarme ao destino combinado",
      "Modelo de passagem em cinco linhas, guardado no repositório",
      "Lista de alarmes da semana, com a coluna “pediu ação?”",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: estar de plantão",
        url: "https://sre.google/sre-book/being-on-call/",
        free: true,
        lang: "en",
        note: "Mostra de onde saem o mínimo de oito pessoas e o teto de dois incidentes por turno.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: plantão na prática",
        url: "https://sre.google/workbook/on-call/",
        free: true,
        lang: "en",
        note: "Leia a parte sobre reduzir a quantidade de chamados.",
      },
      {
        kind: "documentacao",
        title: "PagerDuty: como se preparar para o plantão",
        url: "https://docs.pagerduty.com/ops-guides/incident-response-guide/being-oncall",
        free: true,
        lang: "en",
        note: "Guia aberto; vale para qualquer ferramenta.",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom em achar furo numa escala: peça que ele procure semanas dobradas, férias sem cobertura e serviço que só uma pessoa conhece. Leve iniciais ou letras, nunca nome, telefone ou motivo de folga. A decisão sobre quem aguenta o quê sai de conversa entre pessoas, e não da tabela.",
      prompt:
        "Confira uma escala de plantão como se você fosse a pessoa mais cansada dela.\n\nQuem participa: [letras, ex.: A a F]. Horas que precisam de cobertura: [ex.: 4h30 às 23h, todos os dias].\nPrazo combinado para atender: [minutos]. Pessoas por turno: [1 ou 2].\nAusências já sabidas: [letra e semana].\nServiços e quem sabe mexer em cada um: [liste]\nEscala proposta:\n[cole, uma semana por linha]\n\nPrimeiro, só as contas: semanas de plantão por letra, maior sequência sem folga e fração do tempo de cada uma. Mostre a divisão.\nDepois, os furos, do mais grave ao mais leve: semana sem ninguém que conheça um dos serviços, troca que depende de favor, pessoa em primeira e segunda linha ao mesmo tempo.\nPor fim, três saídas diferentes para o furo mais grave, sendo pelo menos uma que cubra menos horas em vez de pedir mais das mesmas pessoas. Diga o que se perde em cada uma.\n\nNão calcule pagamento nem interprete lei trabalhista. Se eu mandar algum nome próprio, avise e troque por letra.",
    },
    challenge:
      "Seis pessoas (A a F) cobrem das 4h30 às 23h, todos os dias, com duas por semana. C falta na semana 3 e E nas semanas 5 e 6. Só B e D conhecem o `embarque`. Monte oito semanas sem ninguém em mais de duas seguidas e com B ou D presente em pelo menos seis delas. Depois revise a semana 1, com 14 avisos inventados: oito de disco em 80%, sem ação; três do ambiente de teste; dois da mesma falha de venda; e um do `embarque` sem resposta. Entregue a escala com a contagem por pessoa, quantos incidentes de verdade houve, o destino novo de cada alarme, a passagem em cinco linhas e o parágrafo que você mandaria a quem decide, dizendo o que esta escala não cobre.",
    mastery: [
      "Calcula a fração de tempo de plantão para uma equipe, com e sem alguém de férias.",
      "Transforma um prazo de resposta em consequências para a rotina de quem atende.",
      "Escreve uma passagem que evita investigar duas vezes o mesmo defeito.",
      "Propõe cobrir menos horas ou mudar a meta quando a escala não fecha, com o risco nomeado.",
    ],
    selfCheck: [
      {
        question:
          "Quatro pessoas, duas por semana, dia e noite. Por que isso preocupa se elas toparam?",
        answer:
          "Porque cada uma fica de plantão em metade das semanas, e isso no melhor caso. Uma saída de férias leva as três restantes a duas de cada três. Topar hoje não muda a conta de seis meses. As saídas são cobrir só as horas em que a falha dói, afrouxar a meta à noite, deixar uma pessoa por vez com uma lista de reserva ou treinar mais gente. Escolha com quem responde pelo serviço, antes da primeira desistência.",
      },
      {
        question: "O alarme de disco tocou oito vezes e ninguém precisou agir. Basta ignorar?",
        answer:
          "Ignorar é o que ensina a ignorar o nono. Se nunca houve ação, ele não merece acordar ninguém: transforme em tarefa para o expediente ou troque a pergunta, de “passou de 80%” para “vai encher antes de amanhã, neste ritmo”. Aproveite para descobrir por que o disco cresce. A revisão semanal existe para essa decisão não depender da irritação de quem estava acordado.",
      },
      {
        question:
          "Quem está entrando na escala pode começar já na primeira linha, com o roteiro na mão?",
        answer:
          "É melhor não. O roteiro cobre o que já aconteceu, e a primeira noite costuma trazer o que não está nele. Uma semana recebendo os avisos sem agir mostra o ritmo; outra, agindo com alguém do lado, mostra onde faltam acesso e instrução. Você também ganha: cada pergunta do novato aponta uma linha que o roteiro não tinha.",
      },
    ],
  }),

  defineTopic("dv-conduzir-o-incidente", {
    summary:
      "O que fazer entre o alarme e o “voltou ao normal” quando há quatro equipes na conversa: declarar cedo, dar gravidade, separar papéis, tentar uma coisa por vez, avisar com hora marcada e encerrar com critério.",
    why: "Véspera de feriado, 18h12, o alarme toca: a compra está falhando. Em dez minutos há onze pessoas no grupo: uma volta a versão do `bilhete`, outra reinicia a `fila`, uma terceira aumenta as cópias, e ninguém sabe o que cada mudança causou. Quando melhora, não dá para dizer por quê, e ninguém sabe se vai voltar. O conhecimento estava todo ali. Faltou alguém com a única tarefa de manter a ordem: quem faz o quê, o que já foi tentado e quando se olha de novo.",
    subtopics: [
      {
        id: "dv-conduzir-o-incidente--declarar-cedo",
        text: "Incidente é a falha que pede coordenação, e declarar é dizer isso em voz alta, num lugar só. Três perguntas bastam: preciso de outra equipe? quem usa já percebeu? estou há uma hora sem avançar? Um “sim” declara. Fechar em dez minutos um incidente que era pequeno custa pouco; montar a organização duas horas depois, com onze pessoas mexendo, custa a noite",
      },
      {
        id: "dv-conduzir-o-incidente--gravidade-pelo-efeito",
        text: "Gravidade se mede pelo efeito em quem usa, e nunca pelo susto de quem opera. Escreva antes, com exemplos seus: 1, ninguém compra ou ninguém embarca; 2, parte das pessoas falha ou há um caminho mais lento; 3, incômodo sem perda, como o relatório atrasado. O número decide quem é chamado e de quanto em quanto tempo se avisa. Na dúvida entre dois, comece pelo mais grave e rebaixe depois",
      },
      {
        id: "dv-conduzir-o-incidente--tres-papeis",
        text: "Quem conduz mantém o quadro geral, reparte tarefas e decide, sem abrir terminal. Quem opera investiga e altera o sistema, e só essa frente altera. Quem comunica fala com atendimento, direção e público, e protege os outros das perguntas. Com três pessoas, uma acumula comunicação e anotação, mas a condução fica separada da operação: quem está lendo registro linha a linha perde a visão do resto",
      },
      {
        id: "dv-conduzir-o-incidente--estancar-primeiro",
        text: "Primeiro diminua o dano, mesmo sem saber a causa. As alavancas de uso geral são voltar a última publicação ou configuração, desligar uma chave, tirar do caminho a peça doente e recusar parte da entrada para atender o resto. Elas só servem se já existiam e alguém as ensaiou. Antes de reiniciar qualquer coisa, gaste um minuto guardando registro e estado, porque reiniciar apaga a prova",
      },
      {
        id: "dv-conduzir-o-incidente--uma-por-vez",
        text: "Uma mudança por vez, anunciada antes: “vou voltar a configuração da `fila` para 60; espero ver a falha cair em três minutos; se não cair, desfaço”. A frase leva ação, efeito esperado, prazo e caminho de volta. Duas mudanças simultâneas podem se anular ou esconder qual funcionou. Se a tentativa não ajudou, desfaça antes da próxima, a menos que quem conduz decida manter",
      },
      {
        id: "dv-conduzir-o-incidente--ritmo-de-decisao",
        text: "A cada dez ou quinze minutos, quem conduz para todo mundo por um: o que sabemos, o que estamos tentando, o que descartamos, quando olhamos de novo. Se duas rodadas passam sem nada novo, algo precisa mudar: chamar outra pessoa, tentar a alavanca mais larga ou dividir a investigação em frentes com dono. O pior cenário é uma hora inteira na primeira hipótese porque ninguém marcou o relógio",
      },
      {
        id: "dv-conduzir-o-incidente--aviso-para-fora",
        text: "O aviso diz o que a pessoa sente, desde quando, o que ela pode fazer e a hora do próximo: “Desde 17h52, parte das compras falha. Passagem já comprada vale normalmente. Se falhar, não pague de novo antes de conferir o e-mail. Próximo aviso às 19h”. Cumpra a hora mesmo sem novidade. Causa e previsão só entram depois de confirmadas; prometer “em dez minutos” e falhar gera mais ligação do que o defeito",
      },
      {
        id: "dv-conduzir-o-incidente--registro-e-passagem",
        text: "Anote enquanto acontece, com hora: o que se viu, o que se mudou, quem decidiu. Uma linha por fato, num documento que todos abrem e que não mora no sistema que caiu. Se a pane passa de poucas horas, a condução troca de mãos: quem sai lê o estado em voz alta, pergunta “agora é com você, certo?”, espera o sim e avisa o grupo. Condução que muda calada deixa dois chefes ou nenhum",
      },
      {
        id: "dv-conduzir-o-incidente--encerrar-e-ensaiar",
        text: "Encerre por critério, e não por alívio: a medida de quem usa voltou ao normal e ficou assim por trinta minutos, os remendos estão listados com dono e a análise tem data. Depois treine sem pane: uma hora de ensaio de mesa, em que alguém narra o incidente e os três papéis respondem o que fariam. Troque os papéis a cada ensaio, senão só uma pessoa sabe conduzir",
      },
    ],
    tools: [
      "Documento de incidente em modelo curto: estado, papéis, linha do tempo e próximas ações",
      "Canal único de conversa, combinado antes",
      "Página de situação hospedada fora do sistema que ela descreve",
      "Relógio com alarme para as rodadas de decisão",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: conduzir incidentes",
        url: "https://sre.google/sre-book/managing-incidents/",
        free: true,
        lang: "en",
        note: "Compara o mesmo incidente sem condução e com condução.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: resposta a incidentes",
        url: "https://sre.google/workbook/incident-response/",
        free: true,
        lang: "en",
        note: "Quatro casos reais; repare no que cada demora em declarar custou.",
      },
      {
        kind: "documentacao",
        title: "PagerDuty: guia aberto de resposta a incidentes",
        url: "https://docs.pagerduty.com/ops-guides/incident-response-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PagerDuty: níveis de gravidade",
        url: "https://docs.pagerduty.com/ops-guides/incident-response-guide/severity-levels",
        free: true,
        lang: "en",
        note: "Use como exemplo de formato e escreva os seus pelo efeito em quem usa.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para o ensaio, onde ele faz bem o papel de quem narra a pane e só responde o que foi perguntado. Em incidente de verdade, ele pode organizar a linha do tempo que você colar, sem dado de cliente. Não peça a ele que decida a próxima ação: ele não vê o que mudou nos últimos cinco minutos.",
      prompt:
        "Narre um incidente para eu treinar condução. Eu conduzo; você é o sistema, as outras equipes e o relógio.\n\nEmpresa: venda de passagem de balsa, quatro serviços (`bilhete`, `fila`, `embarque`, `aviso`), véspera de feriado, números inventados.\nDificuldade: [fácil, uma causa | difícil, uma causa e uma coincidência].\nA minha tabela de gravidade: [cole as três linhas]\n\nComo jogar:\n- Sorteie a causa e escreva-a no fim da primeira mensagem embaralhada letra a letra, para eu conferir depois que você não mudou de ideia.\n- Comece com um alarme e a hora. Cada resposta sua adianta o relógio de 2 a 5 minutos.\n- Só mostre dado que eu pedir a alguém. Se eu não disser a quem, responda “ninguém entendeu que era com ele”.\n- Se eu mandar duas mudanças juntas, aplique as duas e não me diga qual fez efeito.\n- A cada 15 minutos do relógio, a direção pergunta o que está acontecendo.\n\nTermina quando eu declarar o encerramento. Aí revele a causa e me dê a linha do tempo com: hora em que declarei, maior intervalo sem aviso para fora, mudanças simultâneas e o momento em que o dano poderia ter parado mais cedo. Critique as decisões, sem nota.",
    },
    challenge:
      "Junte duas pessoas e faça um ensaio de uma hora. Prepare antes: a tabela de gravidade com exemplos dos quatro serviços, o modelo do documento e o texto do primeiro aviso com lacunas. Outra pessoa, ou o assistente, narra a falha da compra na véspera do feriado e só entrega dado pedido. Uma conduz, uma opera, uma comunica. Entregue o documento preenchido com hora em cada linha, os avisos na ordem em que saíram, a lista de mudanças com efeito esperado e observado, a hora em que se declarou e a que se encerrou, com o critério. Sozinho, faça duas rodadas em dias diferentes, conduzindo nas duas, e compare o tempo até declarar e até a primeira ação que reduziu o dano.",
    mastery: [
      "Decide em menos de um minuto se um caso dado é incidente e com que gravidade.",
      "Conduz um ensaio sem tocar no sistema e com rodada de decisão marcada no relógio.",
      "Anuncia uma mudança com efeito esperado, prazo e volta antes de executá-la.",
      "Escreve um aviso que diz o que a pessoa sente, o que fazer e a hora do próximo.",
      "Encerra por medida e tempo, com a lista de remendos e seus donos.",
    ],
    selfCheck: [
      {
        question: "A melhor investigadora da equipe assumiu a condução. O que você teme?",
        answer:
          "Que ela resolva um pedaço e o resto fique sem dono. Quem investiga mergulha: cinco minutos num registro viram vinte, e nesse tempo ninguém sabe o que foi tentado, quem avisou o cais ou se a segunda equipe entrou. Deixe-a operando e ponha na condução alguém que saiba perguntar e marcar tempo, mesmo que conheça menos o sistema. Se não há outra pessoa, ela conduz e entrega o teclado.",
      },
      {
        question: "São 18h40, melhorou sozinho e ninguém sabe por quê. Pode encerrar?",
        answer:
          "Não ainda. Sem causa e sem ação que explique, o provável é que volte. Mantenha a gravidade menor, uma pessoa olhando a medida de quem usa e um prazo, por exemplo trinta minutos. Enquanto isso, guarde registros e liste o que mudou perto do começo e do fim. Se continuar bem, encerre dizendo por escrito que a causa é desconhecida, e a análise começa por aí.",
      },
      {
        question: "A direção entra no grupo e manda aumentar as cópias. Quem conduz faz o quê?",
        answer:
          "Trata como sugestão, na fila: “anotado; agora estamos voltando a configuração da `fila`, olhamos em três minutos, e a sua ideia é a próxima se não resolver”. Ordem que entra pelo lado quebra a regra de uma mudança por vez. Isso se combina antes do incidente, em dia calmo: durante a pane, quem conduz decide, e quem discorda assume a condução às claras ou espera a análise.",
      },
    ],
  }),

  defineTopic("dv-achar-o-que-mudou", {
    summary:
      "Um método para chegar à causa sem adivinhar: listar tudo o que variou, escrever hipóteses que possam cair, cortar a busca ao meio e provar com um teste que ligue e desligue o defeito.",
    why: "Às 18h05 alguém publicou o `bilhete`. Às 18h12 o alarme tocou. A conclusão parece pronta, e a equipe volta a versão: nada muda. O registro mostra que a primeira compra falhou às 17h52, treze minutos antes da publicação, dois minutos depois de alguém dobrar um número na configuração da `fila`. A suspeita mais visível ganhou da mais provável. Com método, a investigação deixa de depender de quem fala mais alto e de quem teve sorte da outra vez.",
    subtopics: [
      {
        id: "dv-achar-o-que-mudou--tudo-o-que-varia",
        text: "Monte a linha do tempo de tudo o que varia, e não só do código: publicação, configuração, chave ligada, dado carregado, tarefa agendada, quantidade de gente, certificado e prazo que venceram, fornecedor. Comece pela hora do primeiro sintoma no registro, que costuma vir antes da hora do alarme. O que aconteceu depois do primeiro sintoma sai da lista de causas, por mais suspeito que pareça",
      },
      {
        id: "dv-achar-o-que-mudou--hipotese-que-cai",
        text: "Hipótese boa diz o que você veria se ela fosse falsa. “É o banco” não serve. “As compras falham porque todas as conexões do banco estão ocupadas; se for isso, o medidor de conexões está no máximo desde 17h52, e o `embarque`, que usa outro conjunto, está bem” serve: são duas olhadas. Comece pela que for barata de derrubar, mesmo que não seja a favorita",
      },
      {
        id: "dv-achar-o-que-mudou--corte-no-caminho",
        text: "Corte o caminho do pedido ao meio. Entre celular, entrada, `fila`, `bilhete` e banco, pergunte primeiro no meio: o pedido chegou ao `bilhete` e saiu dele com erro? Se chegou, o começo está inocente; se não chegou, o fim está. Cinco peças pedem duas ou três perguntas, e não cinco. O rastro de um pedido que falhou, ao lado do de um que deu certo, faz boa parte do corte de graça",
      },
      {
        id: "dv-achar-o-que-mudou--corte-no-historico",
        text: "Corte o histórico ao meio com o Git quando o defeito se repete sob comando. `git bisect start HEAD v1.4.0` marca o ruim e o bom, e `git bisect run ~/prova.sh` testa sozinho a versão do meio, várias vezes. Guarde a prova fora do repositório: num commit, ela some nas versões antigas. Ela sai com 0 se está bom, 1 se está ruim e 125 se não dá para testar. Com 60 mudanças e uma que não montava, sete provas acharam a culpada. `git bisect reset` devolve você ao ramo",
      },
      {
        id: "dv-achar-o-que-mudou--comparar-pares",
        text: "Compare o que funciona com o que não funciona e procure a única diferença. Falha para todos ou só para quem paga com cartão? Nas três cópias ou numa? No cais 2 e não no 1? Uma tabela com uma linha por pedido, dez que falharam e dez que passaram, mostra em minutos a coluna que se repete. Sem o grupo que deu certo, qualquer coisa em comum parece causa",
      },
      {
        id: "dv-achar-o-que-mudou--coincidencia",
        text: "Duas curvas que sobem juntas não provam que uma empurra a outra: a véspera do feriado puxa as duas. A prova é ligar e desligar. Você desfaz a mudança suspeita e o defeito some; refaz, num ambiente de teste, e ele volta. Se só a primeira metade foi feita, escreva “provável”, e não “causa”. Em produção raramente vale religar o defeito para ter certeza",
      },
      {
        id: "dv-achar-o-que-mudou--efeito-atrasado",
        text: "Algumas mudanças só cobram depois: a configuração lida no próximo reinício, o disco que enche aos poucos, a conexão que não é devolvida, o certificado que vence, a tarefa do primeiro dia do mês. Se nada mudou hoje, pergunte o que reiniciou, encheu ou venceu hoje, e aí procure a mudança que preparou aquilo dias antes. Por isso a linha do tempo volta uma semana, e não uma hora",
      },
      {
        id: "dv-achar-o-que-mudou--descartes-e-ajuda",
        text: "Anote cada hipótese derrubada com a prova: “não é a versão: voltamos às 18h27 e a falha seguiu em 30%”. Essa lista impede refazer teste e deixa outra pessoa entrar em dois minutos. Combine também o limite: três hipóteses derrubadas ou trinta minutos sem uma nova, chame alguém. Pedir ajuda com a lista pronta é trabalho feito, e não desistência",
      },
      {
        id: "dv-achar-o-que-mudou--dois-defeitos",
        text: "Às vezes são dois defeitos ao mesmo tempo. O sinal é a conta que não fecha: a correção derruba a falha de 30% para 4%, e não para o normal; ou os exemplos se dividem em dois grupos sem nada em comum. Trate cada grupo como uma investigação própria, com sua linha do tempo. Encerrar quando “melhorou bastante” deixa o segundo para a madrugada",
      },
    ],
    tools: [
      "`git bisect` com um roteiro de prova que dá 0, 1 ou 125",
      "`git log --since` nos repositórios de código e de configuração",
      "Marcas de publicação e de mudança sobre o gráfico, no Grafana",
      "Caderno de hipóteses: o que eu veria se fosse falsa, prova, resultado",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: resolver problemas com método",
        url: "https://sre.google/sre-book/effective-troubleshooting/",
        free: true,
        lang: "en",
        note: "Leia o trecho sobre resultado negativo e o caso do fim.",
      },
      {
        kind: "documentacao",
        title: "Git: git bisect",
        url: "https://git-scm.com/docs/git-bisect",
        free: true,
        lang: "en",
        note: "O sentido de cada código de saída está na parte sobre `bisect run`.",
      },
      {
        kind: "documentacao",
        title: "Grafana: anotar gráficos",
        url: "https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/annotate-visualizations/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça hipóteses, e não a resposta: o assistente lembra causas que você esqueceu, mas escolhe a mais comum no mundo, sem saber o que mudou na sua casa. Cada sugestão entra na lista só com um jeito de derrubá-la. Antes de colar registro, tire nome, documento, telefone, endereço e qualquer credencial.",
      prompt:
        "Faça o papel de quem tenta derrubar as minhas hipóteses.\n\nSintoma, como a pessoa sente: [descreva]\nPrimeira ocorrência no registro: [hora]. Hora do alarme: [hora].\nO que mudou nos últimos sete dias, com hora: [código, configuração, chave, dado, tarefa, fornecedor]\nO que funciona: [quem, onde, qual caminho]\nO que falha: [quem, onde, qual caminho]\nMinhas hipóteses: [liste]\nJá descartado, e com que prova: [liste]\n\n1. Risque da lista de mudanças tudo o que veio depois da primeira ocorrência e diga o que sobrou.\n2. Para cada hipótese minha, escreva o que eu veria se ela fosse falsa e a consulta ou o comando que só lê, sem alterar nada, para conferir.\n3. Acrescente no máximo três hipóteses novas. Pelo menos uma precisa ser de efeito atrasado, algo que mudou dias antes.\n4. Ordene pelo custo de derrubar, e não pela sua confiança.\n5. Aponte se os exemplos de falha parecem um grupo ou dois.\n\nVocê não viu o sistema: não escreva “a causa é”. Se faltar o grupo que funciona, peça isso antes de tudo.",
    },
    challenge:
      "Crie um repositório de treino com 60 mudanças pequenas num roteiro que calcula o preço com desconto, uma delas errada em um centavo e outra que nem executa, consertada na mudança seguinte e longe da errada. Peça a alguém para escolher as posições, ou sorteie. Escreva `prova.sh`, use `git bisect run` e confira com o autor. Depois resolva no papel o caso da véspera: a configuração da `fila` passou de 60 para 120 às 17h50, a primeira falha foi às 17h52, o `bilhete` foi publicado às 18h05, o alarme tocou às 18h12 e a volta da versão, às 18h27, não mudou a falha de 30%. Entregue a saída do `bisect` com a quantidade de provas, a linha do tempo, três hipóteses com a prova que derrubaria cada uma e a frase final dizendo o que é causa provável e o que ainda falta provar.",
    mastery: [
      "Parte do primeiro sintoma, e não do alarme, e elimina o que veio depois dele.",
      "Escreve hipóteses que dizem o que se veria se fossem falsas.",
      "Acha a mudança culpada com `git bisect run`, inclusive com versão que não dá para testar.",
      "Percebe quando há dois defeitos misturados e separa os exemplos.",
    ],
    selfCheck: [
      {
        question:
          "A falha começou às 17h52 e a publicação foi às 18h05. Ainda vale voltar a versão?",
        answer:
          "Como correção da causa, não: o que veio depois do começo não pode ter começado. Confira só se os dois relógios concordam, porque máquinas com hora diferente já inverteram muita linha do tempo. Se a versão nova pode ter piorado a falha, voltar é uma tentativa barata de reduzir dano, desde que anunciada assim e desfeita se não ajudar. O principal suspeito é o que mudou às 17h50.",
      },
      {
        question: "Quantas provas o corte ao meio gasta com 60 mudanças? E com 1.000?",
        answer:
          "Por volta de 6 e de 10, porque cada prova joga fora metade das candidatas: 2 elevado a 6 dá 64, e a 10 dá 1.024. Uma versão que não dá para testar custa uma prova a mais. O ganho só existe se a prova é confiável. Se o defeito aparece uma vez em cada cinco, repita a prova várias vezes dentro do roteiro, senão uma versão ruim passa por boa e o corte segue para o lado errado.",
      },
      {
        question: "O gráfico de memória sobe junto com o de erros. Achei a causa?",
        answer:
          "Achou uma pista. A memória pode provocar os erros, os erros podem provocar a memória (pedidos presos acumulam) ou o movimento do feriado empurra os dois. Veja quem subiu primeiro, procure um período com memória alta e sem erro e, num ambiente de teste, encha a memória de propósito. Só vira causa quando mexer nela muda o erro.",
      },
    ],
  }),

  defineTopic("dv-analise-sem-culpa", {
    summary:
      "Escrever o que aconteceu de um jeito que ensina: a linha do tempo com o que cada pessoa via na hora, as condições que se juntaram e poucas ações que mudam o sistema, cobradas meses depois.",
    why: "“Causa: o operador dobrou o limite sem avisar. Ação: orientar a equipe a ter mais cuidado.” Esse relatório fecha o assunto e prepara a repetição. Ele não conta por que dobrar parecia certo, por que nada segurou o valor, por que a queda só foi notada vinte minutos depois. E ensina uma lição ruim: da próxima vez, quem errou vai demorar a dizer. Análise sem culpa não é gentileza. É o jeito de obter a informação que só aparece quando ninguém precisa se defender.",
    subtopics: [
      {
        id: "dv-analise-sem-culpa--quando-escrever",
        text: "Combine antes o que obriga a escrever: quem usa sentiu acima de tal limite, houve perda de dado, alguém precisou intervir à mão, a falha foi descoberta por fora do alarme. Quase acidente também conta, e é o mais barato de estudar. Rascunho em dois dias úteis, enquanto a memória está fresca; leitura em grupo na semana seguinte. Pane pequena pede meia página, e não o modelo completo",
      },
      {
        id: "dv-analise-sem-culpa--o-que-se-via",
        text: "Na linha do tempo, cada fato leva hora, fonte e o que a pessoa enxergava naquele instante. “17h50: limite da `fila` passa de 60 para 120. A tela mostrava 4.000 pessoas esperando e nada sobre o banco” explica a decisão. “17h50: alteração indevida” só julga. Quem lê já sabe o final; quem estava lá não sabia, e o texto precisa devolver essa ignorância ao leitor",
      },
      {
        id: "dv-analise-sem-culpa--condicoes",
        text: "Troque “a causa” por condições que se juntaram. O limite dobrou; o banco aguentava 80 conexões e ninguém tinha escrito isso; a configuração não passava por revisão; o alarme olhava o servidor, e não a compra; o pico era o maior do ano. Tire qualquer uma e a pane some ou encolhe. Cada condição é um lugar onde dá para mexer, enquanto a causa única oferece um só e costuma apontar para uma pessoa",
      },
      {
        id: "dv-analise-sem-culpa--por-que-parecia-boa",
        text: "Para cada decisão que olhando de trás parece errada, escreva por que ela fazia sentido: que dado havia, que pressão, que costume. “O roteiro mandava subir o limite quando a espera passa de 3.000, e isso funcionou em setembro.” Se a única explicação for descuido, a entrevista terminou cedo. Pergunte “o que você estava vendo?”; “por que você fez isso?” soa como acusação",
      },
      {
        id: "dv-analise-sem-culpa--o-que-ajudou",
        text: "Registre também o que evitou o pior: a configuração estava no Git, e voltar levou quatro minutos; alguém do cais ligou antes do alarme. Sorte vai em lista separada, com esse nome. O que ajudou por projeto se mantém; o que ajudou por sorte precisa virar projeto, porque da próxima vez a pessoa que lembrou da senha pode estar de férias",
      },
      {
        id: "dv-analise-sem-culpa--acao-que-muda",
        text: "Ação boa muda o sistema, tem um dono, uma data e um jeito de saber que terminou: “o pipeline recusa limite da `fila` maior que a capacidade registrada do banco; dona: equipe da fila; até dia 20; pronto quando uma mudança com 120 é barrada”. “Ter mais cuidado”, “reforçar o processo” e “melhorar o monitoramento” não passam nesse teste. Três ações feitas valem mais que quinze escritas",
      },
      {
        id: "dv-analise-sem-culpa--ler-e-acompanhar",
        text: "Leia em grupo com gente que não estava lá, porque são elas que perguntam o que ficou óbvio demais. Depois acompanhe: as ações entram na mesma fila de trabalho das novidades, com prazo por gravidade, e alguém mostra todo mês quantas estão abertas e há quanto tempo. Três meses depois, tente repetir a pane em ambiente de teste: a barreira segura?",
      },
      {
        id: "dv-analise-sem-culpa--padrao-entre-analises",
        text: "Uma análise ensina sobre um dia; vinte ensinam sobre a casa. Guarde todas num lugar só, com três marcas: que tipo de mudança disparou, como foi percebida, o que estancou. Em seis meses aparece algo como “metade veio de configuração, e nenhuma dessas passava por revisão”, e aí uma ação resolve dez casos futuros. Sem as marcas, cada equipe acha que o seu foi um azar isolado",
      },
      {
        id: "dv-analise-sem-culpa--o-que-nao-publicar",
        text: "Escreva funções, e não nomes: “quem operava a `fila`”. A versão que circula na empresa omite dado de cliente, credencial, endereço interno e detalhe de segurança ainda aberto. A versão para fora é outro texto: o que as pessoas sentiram, por quanto tempo, o que mudou. Se houve má intenção ou assunto disciplinar, isso corre em outro lugar, com outras pessoas, e não entra aqui",
      },
    ],
    tools: [
      "Modelo de análise em uma página: impacto, linha do tempo, condições, o que ajudou, ações",
      "Registro e gráficos do período, exportados antes que o prazo de guarda vença",
      "Quadro de tarefas da equipe, com uma etiqueta para ação de incidente",
      "Planilha com uma linha por análise e as três marcas",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: cultura de análise após incidente",
        url: "https://sre.google/sre-book/postmortem-culture/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: uma análise ruim e a mesma, refeita",
        url: "https://sre.google/workbook/postmortem-culture/",
        free: true,
        lang: "en",
        note: "Compare as duas versões linha por linha antes de fazer o desafio.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: exemplo de análise completa",
        url: "https://sre.google/sre-book/example-postmortem/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PagerDuty: boas práticas de análise",
        url: "https://docs.pagerduty.com/ops-guides/postmortem-best-practices",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente o papel de leitor de fora, que não estava na sala e só tem o texto. Ele é útil para caçar julgamento disfarçado, ação sem dono e salto na linha do tempo. Não deixe que ele complete o que falta: horário e motivo inventados numa análise viram verdade da empresa. Troque nomes por funções antes de colar.",
      prompt:
        "Você lê análises de incidente de outras empresas e nunca viu a nossa. Leia o rascunho abaixo e me diga onde ele deixa de ensinar.\n\n[cole o rascunho, com funções no lugar de nomes]\n\nMarque trechos usando estas letras:\nJ, julgamento: palavra que só faz sentido para quem já sabia o final (indevido, deveria, esqueceu, óbvio).\nB, buraco: intervalo de mais de dez minutos sem nada escrito, ou fato sem fonte.\nU, causa única: lugar em que uma pessoa ou um ato explica tudo.\nV, ação vaga: sem dono, sem data ou sem um jeito de saber que terminou.\n\nPara cada marca, copie a frase e escreva a pergunta que eu preciso fazer a alguém para consertá-la. Não reescreva por mim e não preencha horário, motivo nem número que não esteja no texto.\n\nEm seguida, liste as condições que o próprio texto menciona e que nenhuma ação toca.\nTermine escolhendo a única ação da lista que você manteria se só uma pudesse ser feita, e diga que condição ela remove.",
    },
    challenge:
      "Conserte esta análise ruim, linha por linha: “18h: sistema caiu. O operador alterou a `fila` de forma indevida. 18h27: voltaram a versão, sem efeito. 18h38: normalizou. Causa: erro humano. Ações: orientar o operador; melhorar o monitoramento; ter mais atenção em feriado”. Fatos disponíveis, todos inventados: o limite passou de 60 para 120 às 17h50, seguindo um roteiro de setembro; a primeira falha foi às 17h52; o banco aceita 80 conexões, dado que não estava escrito; o alarme tocou às 18h12; a configuração voltou às 18h34. Entregue a versão nova em até duas páginas, a duração calculada desde a primeira falha, cinco condições, três ações com dono, data e prova de conclusão, e um convite na agenda para daqui a três meses com o teste que você vai repetir.",
    mastery: [
      "Reescreve uma linha que julga como uma linha que mostra o que a pessoa via.",
      "Lista ao menos quatro condições de uma pane e diz o que mudaria sem cada uma.",
      "Transforma “ter mais cuidado” em ação com dono, data e prova de conclusão.",
      "Compara várias análises e aponta um padrão que nenhuma mostrava sozinha.",
    ],
    selfCheck: [
      {
        question: "No caso do desafio, quanto durou a pane: 38 minutos ou 46?",
        answer:
          "Quarenta e seis: da primeira falha, às 17h52, até normalizar, às 18h38. O “18h” do rascunho é a hora em que alguém percebeu que era sério, e não o começo. A diferença importa, porque os vinte minutos entre 17h52 e o alarme das 18h12 são tempo em que gente falhava e a equipe ainda não agia. É quase metade da duração, e aponta para uma ação sobre o alarme.",
      },
      {
        question: "Sem culpa quer dizer que ninguém responde por nada?",
        answer:
          "Não. A equipe dona do sistema responde pelas ações, com data, e isso é cobrado. O que sai de cena é punir quem tomou uma decisão razoável com a informação que tinha. Se a punição entra, o relato some: as pessoas passam a contar menos e mais tarde, e a empresa perde a única fonte sobre o que falhou. Conduta de má-fé é outro processo, com outras regras.",
      },
      {
        question: "Quinze ações saíram da reunião. Isso é um bom sinal?",
        answer:
          "É sinal de que ninguém escolheu. Quinze itens disputam com o trabalho normal, e os fáceis são feitos antes dos importantes. Veja quais condições aparecem mais vezes ou deixariam a pane pequena mesmo se todo o resto falhasse, fique com três e registre as demais como descartadas, com o motivo. Se em três meses as três estão fechadas e testadas, a análise valeu.",
      },
    ],
  }),

  defineTopic("dv-do-roteiro-ao-botao", {
    summary:
      "Decidir qual tarefa repetida merece virar programa, com a conta das horas, e subir por degraus: texto, comando pronto, botão e, só no fim, automático, sempre com um freio que o impede de insistir.",
    why: "Vinte e duas vezes por mês alguém solta à mão uma passagem presa, e cada vez leva dezoito minutos. A equipe quer automatizar “tudo”, começa pelo que é divertido e, seis meses depois, continua soltando passagem à mão. O outro perigo vem do sucesso: um programa que reinicia o serviço doente sem limite derruba as cópias boas mais depressa do que qualquer pessoa conseguiria. Falta escolher pela conta e desenhar, junto com o botão, o que o faz parar.",
    subtopics: [
      {
        id: "dv-do-roteiro-ao-botao--cinco-perguntas",
        text: "Trabalho repetido, ou toil, tem teste. É feito à mão? Já se repetiu várias vezes? Uma máquina faria igual, sem julgamento? Quando termina, o serviço fica do mesmo jeito que estava? Cresce junto com o número de clientes ou de serviços? Três ou mais “sim” e ele entra na lista. Reunião e revisão podem cansar, mas pedem julgamento e não são isso",
      },
      {
        id: "dv-do-roteiro-ao-botao--contar-um-mes",
        text: "Conte um mês antes de escolher. Uma linha por vez: tarefa, minutos com a mão nela, o que disparou, hora. Estimativa de memória infla o que irrita e esquece o que é curto. No caso, soltar passagem deu 22 vezes de 18 minutos, ou 6,6 horas; o conserto que todos odeiam deu uma vez de 40 minutos. A primeira some da lista de queixas porque já virou costume",
      },
      {
        id: "dv-do-roteiro-ao-botao--roteiro-com-parada",
        text: "Antes do programa, o roteiro: sintoma que o justifica, como confirmar que é este caso, comando com a saída esperada, e ponto de parada (“se aparecer mais de uma passagem para o mesmo código, não siga; chame a equipe do `bilhete`”). Outra pessoa executa sem ajuda, em três ocasiões. Onde ela hesita, falta uma linha; onde ela decide, mora o julgamento que o programa não terá",
      },
      {
        id: "dv-do-roteiro-ao-botao--quatro-degraus",
        text: "Suba um degrau por vez. Texto: a pessoa faz. Comando pronto: um programa faz, a pessoa confere cada etapa. Botão: a pessoa autoriza, e o programa confere sozinho. Automático: o programa decide e avisa depois. Suba quando o degrau atual rodou vinte vezes sem ninguém corrigir nada. Muita tarefa deve parar no botão, porque a autorização humana custa segundos e segura o caso estranho",
      },
      {
        id: "dv-do-roteiro-ao-botao--freio",
        text: "O freio nasce com o botão. Limite por hora: três execuções por serviço e, na quarta, o programa não age, sai com o código 4 e chama gente. Conte antes de agir, senão a execução que morre no meio nunca é contada, e o limite não chega. Uma trava, como `flock`, impede duas execuções ao mesmo tempo. E um interruptor geral, num arquivo ou chave, para tudo sem publicar nada",
      },
      {
        id: "dv-do-roteiro-ao-botao--alcance-e-lista-vazia",
        text: "Limite também o tamanho: no máximo uma cópia de cada vez, no máximo dez passagens por execução, e recusa quando o pedido passa disso. Trate a lista vazia como “nada a fazer”. O livro do Google conta um programa de limpeza em que vazio significava “todas”: ele apagou os discos de quase todas as máquinas de borda em minutos. Ensaio que só mostra o que faria vem ligado por padrão",
      },
      {
        id: "dv-do-roteiro-ao-botao--automacao-na-pane",
        text: "Automação pode piorar o incidente. O programa vê a cópia lenta e a reinicia; as outras recebem a carga dela, ficam lentas e também são reiniciadas. Pergunte de cada uma: se o sinal estiver errado, o que ela faz com um serviço são? Deixe visível no canal do incidente tudo o que o programa fez, e que quem conduz consiga desligá-lo com um comando conhecido",
      },
      {
        id: "dv-do-roteiro-ao-botao--a-conta",
        text: "A conta: horas poupadas por mês, menos as de manutenção, contra as horas de construir. Soltar passagem: 6,6 horas viram 0,4 com um botão de um minuto; tirando 1 de manutenção, sobram 5,2 por mês. Se construir custa 16, paga-se em pouco mais de três meses. A tarefa rara de 40 minutos nunca se paga em tempo, mas pode valer pelo risco, se errar nela às 3h for grave. Escreva qual dos dois é o motivo",
      },
      {
        id: "dv-do-roteiro-ao-botao--deveria-existir",
        text: "A melhor automação às vezes é apagar a tarefa. Por que a passagem fica presa? Porque o pagamento confirma depois que a reserva venceu. Arrumar isso no `bilhete` custa mais que o botão e elimina os 22 casos, o botão e a manutenção dele. Botão que esconde defeito tira a pressa de consertar: conte quantas vezes ele foi usado e leve o número à equipe dona do serviço",
      },
    ],
    tools: [
      "Planilha de um mês, com tarefa, minutos, gatilho e hora",
      "Python com `argparse`, `--ensaio` ligado por padrão e códigos de saída combinados",
      "`flock` para impedir duas execuções juntas",
      "Canal de operação onde o programa escreve cada ação",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: eliminar trabalho repetido",
        url: "https://sre.google/sre-book/eliminating-toil/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: reduzir trabalho repetido, com dois casos",
        url: "https://sre.google/workbook/eliminating-toil/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: a evolução da automação",
        url: "https://sre.google/sre-book/automation-at-google/",
        free: true,
        lang: "en",
        note: "O caso dos discos apagados está no fim, na parte sobre falhar em grande escala.",
      },
      {
        kind: "datasheet-manual",
        title: "Manual do comando flock",
        url: "https://man7.org/linux/man-pages/man1/flock.1.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva o roteiro e o freio você, e deixe o esqueleto do programa para o assistente. Ele costuma entregar o caminho feliz: peça que tente quebrar o próprio código com sinal errado, lista vazia, duas execuções juntas e morte no meio. Rode tudo contra um serviço de mentira antes de chegar perto do verdadeiro.",
      prompt:
        "Tenho um roteiro que funciona à mão e quero transformá-lo em comando com freio.\n\nRoteiro, com a saída esperada de cada passo:\n[cole]\nPonto de parada, onde a pessoa hoje pede ajuda: [descreva]\nVezes por mês e minutos por vez: [números medidos]\nO pior estrago se ele agir no alvo errado: [descreva]\n\nAntes de escrever código, responda: algum passo depende de julgamento? Se sim, pare no comando que mostra e pede confirmação, e diga em qual passo.\n\nDepois entregue um arquivo em Python, só com a biblioteca padrão:\n- sem argumento de confirmação, ele apenas mostra o que faria;\n- no máximo [3] ações por hora e por alvo, contadas antes de agir e guardadas em arquivo;\n- trava contra duas execuções simultâneas;\n- lista vazia não faz nada, e mais de [10] alvos é recusado;\n- saída 0 quando terminou, 4 quando precisa de gente, 2 quando a chamada está errada;\n- uma linha de registro por ação, sem dado pessoal.\n\nEm seguida, ataque o que escreveu: mostre o que acontece se o processo morrer logo depois da ação, se o relógio da máquina voltar uma hora e se o sinal que o dispara estiver sempre ligado. Conserte o que quebrar e diga o que ficou sem conserto.",
    },
    challenge:
      "Conte por duas semanas (ou use a tabela inventada: soltar passagem, 22 vezes de 18 minutos; renovar acesso de fornecedor, 1 vez de 40; limpar pasta de teste, 60 vezes de 3) e monte a conta de cada tarefa com 1 hora mensal de manutenção e a sua estimativa de construção. Escolha uma e escreva o roteiro com ponto de parada. Depois faça `reiniciar-com-freio SERVICO` contra um serviço de mentira que nunca melhora: três reinícios na hora e, na quarta chamada, saída 4 sem agir. Entregue a conta, o roteiro testado por outra pessoa, a transcrição de cinco chamadas seguidas, a de duas chamadas simultâneas, a de um processo morto logo depois de agir (a contagem precisa ter subido) e um parágrafo dizendo se a tarefa deveria existir.",
    mastery: [
      "Separa trabalho repetido de trabalho chato usando as cinco perguntas.",
      "Calcula em quantos meses uma automação se paga, com manutenção na conta.",
      "Mostra o programa parando na quarta tentativa e chamando gente.",
      "Explica por que a contagem é gravada antes da ação.",
      "Aponta uma tarefa que deve ser eliminada em vez de automatizada.",
    ],
    selfCheck: [
      {
        question:
          "Limpar a pasta de teste: 60 vezes de 3 minutos por mês. Vale um botão de um minuto?",
        answer:
          "Como botão, quase não. São 3 horas por mês; com 60 cliques de um minuto sobra uma delas, e a poupança de 2 horas cai para 1 depois da manutenção. Como tarefa agendada, sem clique, a conta muda: poupa cerca de 2 por mês já descontada a manutenção. E a pergunta anterior continua de pé: por que a pasta enche? Se o teste limpasse o que cria, não haveria o que automatizar.",
      },
      {
        question:
          "O programa reinicia o serviço doente e grava a contagem depois. O que dá errado?",
        answer:
          "Se ele morre entre reiniciar e gravar, a tentativa some. Na próxima vez a conta ainda está em zero, e o ciclo segue sem fim: reinicia, morre, reinicia. O caso não é raro, porque o próprio reinício pode derrubar quem o pediu. Gravando antes, o pior que acontece é contar uma tentativa que não ocorreu, e a consequência é chamar gente um pouco mais cedo.",
      },
      {
        question: "O botão rodou 40 vezes sem erro. Hora de deixar automático?",
        answer:
          "Talvez. Olhe as vezes em que alguém abriu a tela, leu e resolveu não apertar: é ali que está o julgamento. Se houve cinco dessas, o programa teria agido errado em cinco. Se não houve nenhuma, suba com freio menor que o de costume, aviso a cada ação e uma data para rever. E pergunte o que as 40 vezes dizem sobre o defeito que continua sem conserto.",
      },
    ],
  }),
];
