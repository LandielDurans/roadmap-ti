import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_11: Topic[] = [
  defineTopic("an-receber-um-pedido", {
    summary:
      "Transformar um “me puxa um dado” em pedido escrito, com a decisão, a pessoa que decide, o prazo e a ordem na fila à vista de todos.",
    why: "A gerente pede “a lista das furadeiras paradas” e, na entrega, descobre-se que ela queria saber se deve comprar outra. A lista estava certa e não servia. Quem analisa sem perguntar pela decisão trabalha duas vezes, atende quem fala mais alto e nunca fica sabendo se a resposta foi usada.",
    subtopics: [
      {
        id: "an-receber-um-pedido--a-decisao-escondida",
        text: "Atrás de “quantas furadeiras ficaram paradas?” há uma escolha: comprar, doar, mudar de casa ou não fazer nada. Pergunte “o que você vai fazer com o número?” e anote a resposta antes de abrir qualquer arquivo",
      },
      {
        id: "an-receber-um-pedido--quem-quando-qual-opcao",
        text: "Três coisas: quem decide (nem sempre quem pede), quando decide e entre quais opções. Se ninguém decide nada, o pedido é curiosidade; atenda se sobrar tempo e diga isso",
      },
      {
        id: "an-receber-um-pedido--ja-existe",
        text: "Antes de fazer, procure: um painel, um relatório de outro mês ou uma conta que a colega já entregou. Devolver o link com uma linha de explicação é uma entrega, e a mais barata",
      },
      {
        id: "an-receber-um-pedido--prazo-contra-precisao",
        text: "Negocie versões: contagem de cabeça em uma hora, conta conferida em um dia, análise com folga em uma semana. Diga o que cada uma não garante e deixe quem decide escolher",
      },
      {
        id: "an-receber-um-pedido--dizer-nao-com-alternativa",
        text: "Quando o dado não existe (ninguém anota a ferramenta que o sócio procurou e não achou), diga o que dá para responder hoje e o que passaria a ser possível se começassem a registrar, com o custo de registrar",
      },
      {
        id: "an-receber-um-pedido--pedido-em-seis-linhas",
        text: "Seis linhas: decisão, quem decide, pergunta, período e grupo, prazo, como saberemos que serviu. Quem pede confere antes de você começar; a discordância aparece aqui, e não na reunião",
      },
      {
        id: "an-receber-um-pedido--fila-a-vista",
        text: "Uma fila que todos leem, com pedido, dono, situação e data prometida. O critério de ordem vai escrito: prazo da decisão, tamanho do que está em jogo e esforço. Quem quer passar na frente vê quem vai atrasar",
      },
      {
        id: "an-receber-um-pedido--fechar-e-perguntar",
        text: "Entregar não fecha. Uma semana depois da decisão, pergunte se o número foi usado, o que faltou e se precisa repetir. Pedido que volta todo mês vira consulta salva ou painel",
      },
    ],
    tools: [
      "Planilha para a fila de pedidos",
      "Modelo de texto de seis linhas, no editor que a equipe usa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: pesquisa com usuários",
        url: "https://www.gov.uk/service-manual/user-research",
        free: true,
        lang: "en",
        note: "Perguntar a necessidade antes de construir vale também para quem pede um número.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Aqua Book, garantia de qualidade da análise",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
        note: "Leia o papel de quem encomenda a análise e o de quem a faz.",
      },
      {
        kind: "documentacao",
        title: "ONS: linguagem simples",
        url: "https://service-manual.ons.gov.uk/content/writing-for-users/plain-language",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Ensaie a conversa: o assistente faz o papel de quem pede com pressa e respostas vagas, e você treina chegar à decisão sem interrogatório. Não cole pedido real com nome de colega ou de sócio.",
      prompt:
        "Faça o papel da gerente de uma casa de empréstimo de ferramentas entre vizinhos. Ela está com pressa, pede um número vago e só revela a decisão que quer tomar se for bem perguntada. Invente a decisão e não me diga qual é.\n\nResponda uma fala de cada vez. Quando eu escrever FIM, mostre, em lista curta: a decisão que você tinha em mente, as perguntas minhas que chegaram perto, a que faltou e um pedido em seis linhas como ficaria se eu tivesse perguntado bem.",
    },
    challenge:
      "Peça a alguém que lhe traga três pedidos vagos (podem ser da casa, do trabalho ou inventados). Para cada um, escreva as seis linhas depois de conversar, classifique como “já existe”, “fazer” ou “não dá, com alternativa” e monte a fila com o critério de ordem escrito. Depois de entregar um, pergunte se serviu e registre a resposta.",
    mastery: [
      "Chega à decisão e a quem decide antes de abrir dado.",
      "Oferece versões de prazo dizendo o que cada uma deixa de garantir.",
      "Recusa um pedido sem encerrar a conversa, com alternativa concreta.",
      "Mantém fila visível com critério e fecha perguntando se serviu.",
    ],
    selfCheck: [
      {
        question:
          "A direção pede “um panorama da rede” para sexta. O que você faz antes de aceitar?",
        answer:
          "Pergunto o que a direção vai decidir na sexta. Panorama sem decisão vira vinte gráficos. Se a decisão é abrir uma sexta casa, a pergunta vira demanda recusada por bairro; se é reajustar a contribuição, vira custo por sócio. Devolvo as seis linhas para conferirem.",
      },
      {
        question:
          "Dois gerentes querem resposta no mesmo dia e só cabe uma. Como decidir sem comprar briga?",
        answer:
          "Pelo critério já escrito e à vista: qual decisão vence primeiro, o que se perde se atrasar e quanto esforço cada uma pede. Digo aos dois a ordem e a nova data do segundo. Se discordarem, quem decide entre eles é a direção, e não eu em silêncio.",
      },
    ],
  }),

  defineTopic("an-da-analise-a-recomendacao", {
    summary:
      "Passar do que foi achado ao que fazer: opções comparadas, custo de errar para cada lado, o que faria mudar de ideia e quando rever.",
    why: "Um relatório que termina em “a betoneira ficou parada 21 dias em março” deixa a decisão para quem não viu os detalhes. Uma recomendação sem alternativas parece ordem, e sem condição de revisão vira dogma. Recomendar é assumir o que se sabe e dizer o que mudaria a resposta.",
    subtopics: [
      {
        id: "an-da-analise-a-recomendacao--achado-consequencia-acao",
        text: "Três frases separadas: o achado (a betoneira da Barra teve 3 pedidos recusados em março), a consequência (vizinhos adiam obra) e a recomendação (deslocar uma unidade da Serra por dois meses). Quem lê pode discordar de cada uma",
      },
      {
        id: "an-da-analise-a-recomendacao--duas-ou-tres-opcoes",
        text: "Liste duas ou três opções, incluindo não fazer nada, com custo, prazo e o que cada uma resolve. Opção única faz a escolha às escondidas",
      },
      {
        id: "an-da-analise-a-recomendacao--custo-de-errar",
        text: "Pergunte o que acontece se a recomendação estiver errada em cada sentido: comprar e sobrar máquina (dinheiro parado) ou não comprar e continuar recusando. Quando um erro é muito pior que o outro, a escolha muda mesmo com o mesmo número",
      },
      {
        id: "an-da-analise-a-recomendacao--o-que-faria-mudar",
        text: "Escreva o que a derrubaria: “se a Barra tiver menos de 2 recusas por mês em abril e maio, não comprar”. Sem essa linha, nenhum dado futuro conta contra",
      },
      {
        id: "an-da-analise-a-recomendacao--numero-acompanhado",
        text: "Toda recomendação vem com o número que dirá se funcionou, o valor de hoje e o esperado, e quem vai olhar. Aqui: recusas de betoneira na Barra, 3 por mês, esperado 1 ou menos",
      },
      {
        id: "an-da-analise-a-recomendacao--quem-perde",
        text: "Deslocar da Serra tira de quem usava lá. Nomeie quem perde, quanto e como avisar; recomendação que só conta ganhadores volta como queixa",
      },
      {
        id: "an-da-analise-a-recomendacao--dado-incompleto",
        text: "Se a decisão não espera, recomende o passo reversível e barato (empréstimo entre casas antes da compra) e diga qual dado vai faltar e até quando ele chega",
      },
      {
        id: "an-da-analise-a-recomendacao--data-para-rever",
        text: "Marque a data de revisão e a pessoa responsável. Na data, compare o número acompanhado com o esperado e escreva se a recomendação fica, muda ou cai",
      },
    ],
    tools: ["Planilha, para a tabela de opções e custos", "Documento de uma página"],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: The Magenta Book, avaliação",
        url: "https://www.gov.uk/government/publications/the-magenta-book",
        free: true,
        lang: "en",
        note: "Para planejar como saber depois se a ação funcionou.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Aqua Book",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
        note: "Trata de como comunicar incerteza a quem decide.",
      },
      {
        kind: "documentacao",
        title: "Registros de decisão (ADR)",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
        note: "O formato de contexto, decisão e consequência serve para recomendação aceita.",
      },
    ],
    ai: {
      strategy:
        "Escreva a recomendação e peça o contraditório antes de levá-la à reunião. O assistente não conhece a casa: trate cada objeção como pergunta a verificar, não como fato.",
      prompt:
        "Minha recomendação para uma rede inventada de empréstimo de ferramentas:\nAchado: [frase]. Recomendação: [frase]. Opções descartadas: [lista]. O que me faria mudar: [frase].\n\nAja como quem perde com essa decisão. Levante as três objeções mais fortes, diga para cada uma qual informação as confirmaria ou derrubaria, e aponte uma opção que eu não listei. Não invente números nem fatos sobre a rede. Termine dizendo se minha condição de revisão é verificável e, se não for, o que falta nela.",
    },
    challenge:
      "Pegue uma queixa da rede inventada (falta de escada no sábado) e escreva a recomendação em uma página: achado, três opções com custo de errar para os dois lados, escolha, número acompanhado, quem perde e data de revisão. Depois reescreva supondo que o erro de sobrar equipamento é muito mais caro e mostre se a escolha muda.",
    mastery: [
      "Separa achado, consequência e recomendação em frases que podem ser contestadas.",
      "Compara opções, incluindo não agir, com custo de errar para cada lado.",
      "Escreve condição de revisão que um dado consegue cumprir ou não.",
      "Nomeia quem perde e como acompanhar o resultado.",
    ],
    selfCheck: [
      {
        question:
          "A análise aponta que sábado concentra pedidos recusados de escada. Qual seria uma recomendação fraca e uma melhor?",
        answer:
          "Fraca: “melhorar o atendimento de sábado”. Não diz o que fazer nem como saber se deu certo. Melhor: “levar duas escadas da casa Centro para a Barra nas sextas de abril; acompanhar recusas de sábado, hoje 4 por mês; se não caírem a 1, voltar atrás e avaliar compra”.",
      },
      {
        question: "Os dados só cobrem um mês. Recomendar ou esperar?",
        answer:
          "Depende do custo de esperar e de quanto a ação se desfaz. Deslocar equipamento entre casas pode ser testado já, dizendo que um mês não separa hábito de acaso. Comprar é difícil de desfazer: ali vale esperar mais dois meses, com o registro de recusas funcionando.",
      },
    ],
  }),

  defineTopic("an-relatorio-de-uma-pagina", {
    summary:
      "Escrever uma página em que a conclusão vem primeiro, um gráfico a sustenta e quem quiser conferir acha o caminho.",
    why: "Quem decide lê o começo, olha um gráfico e passa ao próximo assunto. Se a conclusão estiver no fim, ou o limite no rodapé, a decisão é tomada sem eles. Uma página obriga a escolher o que importa, e o resto vai para onde possa ser encontrado.",
    subtopics: [
      {
        id: "an-relatorio-de-uma-pagina--conclusao-no-topo",
        text: "Primeira frase: o que se recomenda e o número principal. “Levar uma betoneira da Serra para a Barra: foram 3 recusas em março contra nenhuma na Serra.” Nada de começar por metodologia",
      },
      {
        id: "an-relatorio-de-uma-pagina--pagina-pronta",
        text: "A página do caso inventado começa assim: “Recomendação: levar uma betoneira da Serra para a Barra por dois meses. Em março a Barra recusou 3 pedidos de betoneira; a Serra, nenhum.” Abaixo, o gráfico: barras de recusas por casa em março, Centro 0, Barra 3, Mirante 0, Ilha 0 e Serra 0, com o título “Só a Barra recusou betoneira em março”",
      },
      {
        id: "an-relatorio-de-uma-pagina--pagina-pronta-resto",
        text: "O resto da mesma página. “Como foi feito: pedidos de betoneira de 1 a 31 de março com situação recusado, sem os cancelados; conferido pela gerente da Barra. Limite: um mês não mostra se é hábito, e não ter recusa não prova que sobre máquina na Serra. Próximo passo: combinar com a Serra, acompanhar as recusas e rever em 1º de junho; com menos de 2 por mês em abril e maio, não comprar.” Rodapé: data do relatório (1º de abril), dado até 31 de março, versão 1 e quem procurar",
      },
      {
        id: "an-relatorio-de-uma-pagina--um-grafico",
        text: "Um gráfico que sustenta a frase, com título que já diz a conclusão, eixo com unidade e período. Se precisa de dois, talvez sejam duas mensagens",
      },
      {
        id: "an-relatorio-de-uma-pagina--como-foi-feito",
        text: "Três linhas: de onde veio o dado e de quando, o que foi contado e como (inclusive o que ficou de fora) e quem conferiu",
      },
      {
        id: "an-relatorio-de-uma-pagina--limite-que-muda",
        text: "Diga só os limites que mudariam a decisão, perto da frase a que se referem: “março teve feriado; um mês não mostra se é hábito”. Lista de ressalvas genéricas no rodapé ninguém pesa",
      },
      {
        id: "an-relatorio-de-uma-pagina--anexo",
        text: "Tabelas por casa, consulta, planilha e definições vão no anexo ou em link. A página aponta para elas; quem quer conferir não precisa pedir",
      },
      {
        id: "an-relatorio-de-uma-pagina--cortar-metade",
        text: "Escreva tudo e corte a metade: tire o que não muda o que o leitor faria, os números com casas que ninguém usa e o relato de como você chegou ali. Releia em voz alta",
      },
      {
        id: "an-relatorio-de-uma-pagina--dois-leitores",
        text: "Direção e balcão leem o mesmo texto. Troque sigla e jargão por palavra comum, escreva a ação de cada um e teste pedindo a alguém de cada lado que diga o que vai fazer",
      },
      {
        id: "an-relatorio-de-uma-pagina--versao-data-contato",
        text: "Data do relatório, data do dado, versão e quem procurar. Uma página sem data circula por um ano como se fosse de ontem",
      },
    ],
    tools: ["Documentos Google, LibreOffice Writer ou Quarto", "Planilha para o gráfico"],
    resources: [
      {
        kind: "documentacao",
        title: "Analysis Function: escrever sobre dados",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/writing-about-data/",
        free: true,
        lang: "en",
        note: "Manda pôr o mais importante primeiro, em pirâmide invertida.",
      },
      {
        kind: "documentacao",
        title: "ONS: linguagem simples",
        url: "https://service-manual.ons.gov.uk/content/writing-for-users/plain-language",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Analysis Function: comunicar qualidade, incerteza e mudança",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/",
        free: true,
        lang: "en",
        note: "A própria página avisa que está em revisão (consultada em 28/12/2026).",
      },
    ],
    ai: {
      strategy:
        "Cole o rascunho com números inventados e peça corte e leitura do primeiro parágrafo por quem não conhece a rede. Os números continuam sendo seus: confira cada um depois de qualquer reescrita.",
      prompt:
        "Leia o relatório abaixo como um diretor com um minuto, sem conhecimento da rede.\n[cole o rascunho]\n\n1. Escreva o que você entendeu que deve fazer, só com o primeiro parágrafo.\n2. Liste frases que podem sair sem mudar a decisão.\n3. Aponte número sem período, sem unidade ou que aparece diferente em dois lugares.\n4. Aponte limite importante escondido no fim.\nNão reescreva o texto nem acrescente dados. Se o primeiro parágrafo não disser o que fazer, diga isso antes de tudo.",
    },
    challenge:
      "Transforme uma análise sua (ou a queda de retiradas inventada) em uma página: conclusão, um gráfico, três linhas de método, limite, ação e data. Dê a duas pessoas diferentes, peça que expliquem o que fariam depois de um minuto de leitura e corrija o que entenderam errado.",
    mastery: [
      "Coloca recomendação e número principal na primeira frase.",
      "Sustenta a conclusão com um gráfico legível sem explicação oral.",
      "Põe o limite que muda a decisão junto da afirmação.",
      "Deixa o caminho para conferir, com data e contato.",
    ],
    selfCheck: [
      {
        question:
          "O relatório começa com três parágrafos sobre como o dado foi limpo. O que está errado?",
        answer:
          "Quem tem pouco tempo não chega à conclusão. A limpeza importa para a confiança, mas vai em três linhas depois do resultado e, detalhada, no anexo. Se a limpeza mudou a conclusão, aí ela entra no topo como limite, em uma frase.",
      },
      {
        question: "O gráfico tem legenda, seis cores e o título “Pedidos por casa”. Como melhorar?",
        answer:
          "O título passa a dizer a conclusão (“Só a Barra recusou betoneira em março”), as outras quatro casas ficam em cinza, a Barra em uma cor, e os valores vão nas barras. A legenda some porque o rótulo está no próprio eixo.",
      },
    ],
  }),

  defineTopic("an-apresentar-ao-vivo", {
    summary:
      "Levar a análise a uma sala: abrir pela decisão, mostrar um gráfico de cada vez, aguentar a pergunta que derruba o plano e deixar por escrito o que ficou combinado.",
    why: "No relatório o leitor volta atrás; na sala ele se perde e interrompe. Quem abre por vinte minutos de contexto é cortado antes do que importa, e quem não sabe dizer “não sei” inventa na hora um número que depois precisa desmentir.",
    subtopics: [
      {
        id: "an-apresentar-ao-vivo--abrir-pela-decisao",
        text: "Primeira fala: o que precisa ser decidido hoje, o que recomendo e por quê em uma frase. Assim, se cortarem o tempo, o essencial já foi dito",
      },
      {
        id: "an-apresentar-ao-vivo--um-grafico-por-vez",
        text: "Cada tela com um gráfico e a frase que ele mostra, dita em voz alta antes de detalhar. Se a tela precisa de duas frases, divida",
      },
      {
        id: "an-apresentar-ao-vivo--ler-o-eixo",
        text: "Diga o que é cada eixo, a unidade e o período (“em cima, casas; altura, recusas em março”) antes do achado. Serve a quem não enxerga a tela e a quem olha de longe",
      },
      {
        id: "an-apresentar-ao-vivo--pergunta-que-derruba",
        text: "Ouça até o fim, repita a pergunta com suas palavras e distinga: é sobre o dado, sobre a conta ou sobre a decisão? Se a objeção está certa, diga que está e o que muda",
      },
      {
        id: "an-apresentar-ao-vivo--nao-sei-com-prazo",
        text: "“Não sei. Olho o registro da casa Mirante e mando até quinta.” Anote a pergunta à vista da sala e cumpra. Chute dito com segurança entra na ata como fato",
      },
      {
        id: "an-apresentar-ao-vivo--sala-dividida",
        text: "Se duas pessoas querem coisas opostas, separe o que é divergência de fato (o dado resolve) do que é de prioridade (o dado não resolve). Proponha o que verificar e quem decide",
      },
      {
        id: "an-apresentar-ao-vivo--video-celular-e-acesso",
        text: "Em videochamada e no celular, fonte grande e poucos rótulos; descreva o visual em palavras, não use só cor para distinguir e mande o material antes, em formato que um leitor de tela abra",
      },
      {
        id: "an-apresentar-ao-vivo--ensaio-com-relogio",
        text: "Ensaie em voz alta com relógio, para metade do tempo reservado, porque o resto é conversa. Treine a versão de dois minutos para quando atrasarem a pauta",
      },
      {
        id: "an-apresentar-ao-vivo--o-que-mandar-depois",
        text: "No mesmo dia: decisão tomada, quem faz o quê, até quando, perguntas em aberto com dono e o material corrigido, se algo mudou na sala",
      },
    ],
    tools: [
      "LibreOffice Impress ou Apresentações Google",
      "Gravação do próprio celular, para o ensaio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "W3C: apresentações acessíveis",
        url: "https://www.w3.org/WAI/teach-advocate/accessible-presentations/",
        free: true,
        lang: "en",
        note: "Descrever o que está no slide e fornecer o material em formato acessível.",
      },
      {
        kind: "documentacao",
        title: "Analysis Function: gráficos em publicações",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ONS: guia de visualização de dados",
        url: "https://service-manual.ons.gov.uk/data-visualisation/guidance",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça as perguntas difíceis antes da reunião e responda em voz alta, cronometrando. Quando a resposta certa for não sei, treine a frase com o prazo em que vai responder.",
      prompt:
        "Vou apresentar a uma direção de rede de empréstimo de ferramentas (dados inventados) a seguinte recomendação: [frase], apoiada em: [lista curta de gráficos e o que cada um mostra].\n\nEscreva oito perguntas que pessoas diferentes fariam (tesoureira, gerente da casa que perde, sócio antigo, alguém que desconfia do dado). Para cada uma, diga se eu responderia com o que tenho ou precisaria de outro dado. Não escreva as respostas por mim. No fim, indique a pergunta que mais ameaça a recomendação e explique por quê.",
    },
    challenge:
      "Prepare quatro telas sobre uma análise inventada e apresente a uma pessoa de fora em oito minutos. Ela interrompe com duas perguntas, uma que você não sabe. No fim, pede que ela diga o que entendeu e o que decidiria. Anote a diferença entre isso e o que você quis dizer e mude uma tela.",
    mastery: [
      "Começa pela decisão e consegue reduzir a dois minutos.",
      "Lê eixo, unidade e período em voz alta antes do achado.",
      "Responde “não sei” com o que fará e até quando.",
      "Envia no mesmo dia o que foi decidido e o que ficou em aberto.",
    ],
    selfCheck: [
      {
        question:
          "No meio da segunda tela, alguém diz que o dado da casa Ilha está errado. Como reagir?",
        answer:
          "Perguntar qual registro e por quê, anotar e não discutir no chute. Dizer o que muda se ele tiver razão: se a Ilha sair, a recomendação fica? Se sim, seguir; se não, suspender a decisão e marcar a conferência com prazo.",
      },
      {
        question: "Por que não mostrar um painel com nove gráficos de uma vez?",
        answer:
          "Cada pessoa olha um diferente, a fala perde o fio e surgem perguntas sobre o que não é o assunto. Um por vez, com a frase, deixa a sala no mesmo lugar. O painel completo pode ir no anexo, para quem quiser explorar depois.",
      },
    ],
  }),

  defineTopic("an-numero-que-ninguem-quer", {
    summary:
      "Dar má notícia cedo, distinguir um pedido legítimo de recorte de um pedido de maquiagem e corrigir o próprio erro depois de publicado.",
    why: "O número que contraria o projeto de alguém atrai pedidos: tirar a casa que estraga a média, começar a série no mês bom, esperar o relatório seguinte. Sem critério escrito, quem analisa cede aos poucos, ou briga por tudo. E quando o erro é seu, escondê-lo custa mais que mostrá-lo.",
    subtopics: [
      {
        id: "an-numero-que-ninguem-quer--cedo-e-com-contexto",
        text: "Avise a pessoa afetada antes da reunião, com o número, o período, o que ainda se investiga e o que dá para fazer. Surpresa em público vira defesa, não conserto",
      },
      {
        id: "an-numero-que-ninguem-quer--tres-pedidos-parecidos",
        text: "Três pedidos: tirar a casa que ficou fechada o mês inteiro (legítimo, se a regra vale para todas); tirar a semana do mutirão (só com nota e os dois números); tirar os sócios que atrasaram para a taxa melhorar (maquiagem)",
      },
      {
        id: "an-numero-que-ninguem-quer--o-que-pode-mudar",
        text: "Pode mudar: ordem, destaque, linguagem, contexto acrescentado. Não muda sem aparecer: definição, período, quem entra e o valor. Se mudar, o texto diz o que era, o que passou a ser e por quê",
      },
      {
        id: "an-numero-que-ninguem-quer--nao-por-escrito",
        text: "Recuse com respeito e registro: “posso mostrar com e sem a casa, lado a lado, mas não só sem ela, porque o leitor não saberia”. O e-mail ou a mensagem guarda o pedido e a resposta",
      },
      {
        id: "an-numero-que-ninguem-quer--erro-seu",
        text: "Ao achar erro já publicado, confirme, meça o tamanho (o que muda na conclusão e quem já decidiu com base nele), corrija e avise a mesma lista que recebeu o original",
      },
      {
        id: "an-numero-que-ninguem-quer--nota-de-correcao",
        text: "A nota diz: o que estava errado, o valor certo, desde quando, o efeito na conclusão e o que passa a ser conferido. Sem culpar colega e sem substituir o arquivo em silêncio",
      },
      {
        id: "an-numero-que-ninguem-quer--a-quem-recorrer",
        text: "Combine com quem você responde, antes de precisar, quem decide quando há pressão para publicar errado. Leve o pedido por escrito a essa pessoa; canal de denúncia e direito do trabalho ficam fora deste tópico",
      },
      {
        id: "an-numero-que-ninguem-quer--proteger-a-fonte",
        text: "Má notícia não precisa expor quem registrou o dado ou quem reclamou: conte o fato e a conta, sem nome, e evite detalhe que aponte para uma pessoa só",
      },
    ],
    tools: ["Documento de texto, para a nota de correção", "Planilha com as duas versões da conta"],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: estrutura de ética de dados e IA",
        url: "https://www.gov.uk/government/publications/data-ethics-framework",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Analysis Function: comunicar qualidade, incerteza e mudança",
        url: "https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/",
        free: true,
        lang: "en",
        note: "A própria página avisa que está em revisão (consultada em 28/12/2026).",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Aqua Book",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para ensaiar a conversa difícil e revisar o tom da nota de correção. A decisão sobre o que é aceitável mudar é sua e de quem responde pela análise.",
      prompt:
        "Sou analista numa rede inventada de empréstimo de ferramentas. Recebi este pedido sobre um resultado ruim:\n[descreva o pedido]\n\nClassifique: recorte legítimo, recorte que só vale com nota e os dois números, ou maquiagem. Explique o que um leitor entenderia errado se eu atendesse sem avisar. Depois faça o papel de quem pediu, insistindo, uma fala por vez, para eu treinar a recusa. Não use argumentos de lei que você não possa mostrar. Quando eu escrever FIM, aponte onde minha recusa cedeu ou ficou agressiva.",
    },
    challenge:
      "Escreva sua resposta por escrito a três pedidos inventados (um de cada tipo) e uma nota de correção para um erro em que a taxa publicada foi 8 em vez de 18 atrasos a cada 100. Peça a outra pessoa que leia a nota e diga o que estava errado, o que mudou e se a decisão anterior continua valendo.",
    mastery: [
      "Avisa quem é afetado antes da exposição, com contexto e próximo passo.",
      "Classifica um pedido de mudança pelo que o leitor entenderia.",
      "Recusa por escrito oferecendo uma saída.",
      "Corrige erro publicado dizendo o efeito na decisão.",
    ],
    selfCheck: [
      {
        question:
          "A gerente pede para começar o gráfico em fevereiro, porque em janeiro a casa estava em reforma. Aceitar?",
        answer:
          "Só se a reforma for fato e o critério valer para as outras casas e anos. Mostre a série inteira com a reforma marcada, ou o recorte com uma nota dizendo que janeiro foi retirado e quanto muda. Cortar sem avisar não.",
      },
      {
        question: "O erro era pequeno e ninguém percebeu. Vale avisar?",
        answer:
          "Se muda o número que as pessoas guardaram ou podem repetir, sim, em proporção ao tamanho: uma nota curta basta quando não muda a conclusão. O silêncio deixa o número errado circular e, se alguém descobre depois, todo o resto perde crédito.",
      },
    ],
  }),
];
