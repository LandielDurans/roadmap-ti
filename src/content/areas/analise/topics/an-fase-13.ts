import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AN_FASE_13: Topic[] = [
  defineTopic("an-portfolio-de-analise", {
    summary:
      "Montar três respostas completas a perguntas reais, com dado aberto de licença conferida e o caminho visível da origem ao número.",
    why: "Trinta gráficos soltos não mostram se você sabe escolher uma pergunta, conferir uma conta ou dizer o limite. Três casos fechados, que outra pessoa refaz, mostram. E um conjunto copiado sem licença ou com dado de gente vira problema no dia em que alguém pergunta de onde veio.",
    subtopics: [
      {
        id: "an-portfolio-de-analise--tres-perguntas",
        text: "Três perguntas diferentes (descrever um serviço, comparar períodos, avaliar uma mudança), cada uma com alguém que se importaria com a resposta. Um caso fechado vale mais que muitos começados",
      },
      {
        id: "an-portfolio-de-analise--dado-aberto-com-licenca",
        text: "Cada caso diz a origem, a data do download e a licença, lida na página do conjunto e não só no rodapé do site. A ODbL pede aviso com a origem até no gráfico, e que a base derivada fique sob a mesma licença. Isso vale também quando você só publica o gráfico feito dela: ofereça a base limpa ou o arquivo com as mudanças",
      },
      {
        id: "an-portfolio-de-analise--sem-dado-de-pessoa",
        text: "Fuja de conjunto com nomes, documentos ou perfil de gente, mesmo público. Portais de cidades trazem chamados, iluminação e bibliotecas, que dão boas perguntas sem expor ninguém",
      },
      {
        id: "an-portfolio-de-analise--pergunta-limite-mudanca",
        text: "Cada página conta: a pergunta, a resposta com número e período, o que o dado não permite dizer e o que mudou de ideia no caminho. A dúvida resolvida mostra mais que o gráfico",
      },
      {
        id: "an-portfolio-de-analise--mostrar-o-erro",
        text: "Inclua um erro que você achou, o sintoma que o denunciou e como corrigiu (duplicata que dobrava um total, data lida no formato errado). Sem inventar erro para parecer cuidadoso",
      },
      {
        id: "an-portfolio-de-analise--pagina-que-abre-no-celular",
        text: "Publique uma página por caso (GitHub Pages ou um documento com link público), com o gráfico legível na tela pequena, texto alternativo e o repositório ligado. Abra no seu celular antes de divulgar",
      },
      {
        id: "an-portfolio-de-analise--ir-ao-ar",
        text: "Para ir ao ar pelo GitHub Pages: num repositório público, ponha um `index.md` ou `index.html` na raiz do ramo; abra Settings, depois Pages; em Source, escolha Deploy from a branch, o ramo e a pasta, e salve. A publicação pode levar até 10 minutos, e tudo o que for publicado fica visível a qualquer pessoa. Sem Git, serve um documento com link público só de leitura: teste o link numa janela anônima antes de enviar",
      },
      {
        id: "an-portfolio-de-analise--conjunto-batido",
        text: "Base que todo curso usa dá um caso igual a muitos. Escolha um dado da sua cidade ou de um tema que você conhece, porque aí você percebe quando o número está esquisito",
      },
      {
        id: "an-portfolio-de-analise--nada-de-emprego-anterior",
        text: "Dado, gráfico e código de emprego anterior não entram, nem “anonimizados por mim”. Descreva o problema em palavras gerais ou refaça com dados abertos ou inventados, dizendo que são inventados",
      },
      {
        id: "an-portfolio-de-analise--alguem-refaz",
        text: "Antes de publicar, peça a uma pessoa que baixe, rode e explique o resultado. Onde ela travar ou entender outra coisa, o problema é do seu texto, não dela",
      },
    ],
    tools: ["Git e GitHub Pages", "Quarto, para juntar texto e código", "Planilha, SQL ou Python"],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Pages",
        url: "https://docs.github.com/pt/pages",
        free: true,
        lang: "pt-BR",
        note: "O site publicado fica visível a qualquer pessoa: confira o que há nele.",
      },
      {
        kind: "documentacao",
        title: "Quarto: guia",
        url: "https://quarto.org/docs/guide/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Open Data Commons: licença ODbL",
        url: "https://opendatacommons.org/licenses/odbl/1-0/",
        free: true,
        lang: "en",
        note: "Leia as cláusulas 4.3, 4.4 e 4.6: aviso, mesma licença e acesso à base derivada.",
      },
      {
        kind: "documentacao",
        title: "Dados abertos da Prefeitura do Recife",
        url: "https://dados.recife.pe.gov.br/dataset",
        free: true,
        lang: "pt-BR",
        note: "Confira a licença indicada em cada conjunto antes de usar.",
      },
    ],
    ai: {
      strategy:
        "Peça crítica de leitor, não texto de portfólio. O que um recrutador não entende em um minuto é defeito a corrigir, e as frases finais são suas. Confira cada observação olhando a própria página.",
      prompt:
        "Abaixo está a página de um caso do meu portfólio (dado aberto, sem dado pessoal).\n[cole o texto e descreva o gráfico]\n\nLeia como quem avalia candidaturas com um minuto. Diga: (1) qual é a pergunta e a resposta que você entendeu; (2) o que te faria duvidar do número; (3) o que está faltando para refazer (origem, data, licença, comando); (4) o que cortar. Não reescreva em tom de propaganda e não sugira números que não estão no texto. Se faltar informação para julgar, diga qual.",
    },
    challenge:
      "Publique o primeiro caso completo: pergunta, dado aberto com licença e data citadas, limpeza com diário, um gráfico, resposta com limite e um erro que você achou. Peça a uma pessoa que refaça e a outra que leia no celular. Anote o que mudou depois dos dois testes.",
    mastery: [
      "Escolhe perguntas que alguém faria, não só dados fáceis de desenhar.",
      "Cita origem, data e licença de cada conjunto e respeita a condição.",
      "Mostra limite e erro sem pedir desculpa.",
      "Entrega um caminho que outra pessoa percorre sozinha.",
    ],
    selfCheck: [
      {
        question: "Você limpou uma base sob ODbL e quer pôr o CSV limpo no repositório. Pode?",
        answer:
          "Pode, atendendo à licença: cite a origem (também junto do gráfico), diga que a base está sob ODbL e ofereça a sua versão derivada sob a mesma licença. Se a base tiver dado de pessoa, a licença não resolve a privacidade, e o melhor é não publicar.",
      },
      {
        question: "Seu melhor caso veio do trabalho anterior. Como mostrá-lo?",
        answer:
          "Sem o material. Conte o tipo de problema e o que você fez em termos gerais, se o contrato permitir falar disso, ou reconstrua o caso com dados inventados, deixando claro que são inventados. Não publique tela, número ou código da empresa.",
      },
    ],
  }),

  defineTopic("an-teste-tecnico-e-caso", {
    summary:
      "Resolver um teste ou um caso de entrevista pensando em voz alta, começando pela pergunta, conferindo o resultado e entregando no prazo com o que ficou de fora dito.",
    why: "Uma consulta entregue em silêncio, que ninguém entende, não mostra como você pensa; perguntar o que falta, testar num caso pequeno e dizer onde não teve certeza mostra. A resposta certa contada mal parece sorte, e o teste para casa sem limite de horas vira trabalho gratuito de vários dias.",
    subtopics: [
      {
        id: "an-teste-tecnico-e-caso--ler-duas-vezes",
        text: "Na primeira leitura, entenda o assunto; na segunda, sublinhe a unidade (pessoa ou linha), o período, o filtro, o desempate e o formato pedido. É fácil errar aí",
      },
      {
        id: "an-teste-tecnico-e-caso--perguntar-o-que-falta",
        text: "Pergunte o que o enunciado não diz: inclui cancelados? o dia do prazo conta? o que vai acontecer com a resposta? Se não puder perguntar, escreva a suposição no topo",
      },
      {
        id: "an-teste-tecnico-e-caso--comecar-pela-pergunta",
        text: "Antes do código, diga a resposta que espera ver: “uma linha por casa, com taxa e quantidade”. Desenhar a saída à mão evita a consulta certa para outra pergunta",
      },
      {
        id: "an-teste-tecnico-e-caso--o-que-ficou-de-fora",
        text: "Ao entregar, liste o que não fez e por quê, o que faria com mais um dia e o que não conseguiu conferir. É informação para quem avalia, não confissão",
      },
      {
        id: "an-teste-tecnico-e-caso--sql-ao-vivo",
        text: "Monte por partes, rode cada uma, conte linhas antes e depois de juntar e confira um caso à mão. Diga o que espera antes de rodar; se vier diferente, investigue em voz alta",
      },
      {
        id: "an-teste-tecnico-e-caso--caso-de-queda",
        text: "Para “o número caiu”, siga a ordem: dado, definição, calendário, variação normal, partes e causas. Diga a ordem antes de propor hipótese e não escolha a causa sem teste",
      },
      {
        id: "an-teste-tecnico-e-caso--estimar-em-voz-alta",
        text: "Estimativa decompõe em pedaços com suposição dita: casas × ferramentas por casa × empréstimos por ferramenta no mês. Dê a faixa e a suposição que mais a mexe, sem fingir precisão",
      },
      {
        id: "an-teste-tecnico-e-caso--teste-para-casa",
        text: "Combine o limite de horas e o que será avaliado; pergunte o que será feito com a entrega. Se o pedido parece trabalho real da empresa sem limite, você pode recusar ou reduzir o escopo por escrito",
      },
      {
        id: "an-teste-tecnico-e-caso--conversa-sobre-erro",
        text: "Prepare um erro seu verdadeiro: contexto, o que aconteceu, o que você fez, o que passou a conferir. Erro inventado desmorona na segunda pergunta",
      },
    ],
    tools: ["SQL do próprio site, para treinar ao vivo", "Cronômetro e gravação da própria voz"],
    resources: [
      {
        kind: "livro-livre",
        title: "OpenIntro Statistics",
        url: "https://www.openintro.org/book/os/",
        free: true,
        lang: "en",
        note: "Exercícios de interpretação para treinar a explicação falada.",
      },
      {
        kind: "documentacao",
        title: "SQLite: funções de janela",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
        note: "Assunto de teste ao vivo: ordenar, numerar e acumular sem perder linhas.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: The Aqua Book",
        url: "https://www.gov.uk/government/publications/the-aqua-book-guidance-on-producing-quality-analysis-for-government",
        free: true,
        lang: "en",
        note: "Vocabulário de suposição, incerteza e conferência para usar na resposta.",
      },
    ],
    ai: {
      strategy:
        "Faça o assistente de entrevistador que só responde quando você pergunta. Grave a sua fala e compare a mesma solução contada com e sem método, e anote o que mudou na escuta.",
      prompt:
        "Você vai me entrevistar para uma vaga de analista iniciante com um caso inventado de uma rede de empréstimo de ferramentas. Faça o enunciado vago de propósito e só revele detalhes quando eu perguntar. Um passo de cada vez, sem dar a solução.\n\nQuando eu escrever FIM, avalie: perguntas que faltaram, suposições não declaradas, onde pulei a conferência e o que ficou confuso na explicação. Cite o trecho da minha fala em cada ponto. Não dê nota em escala nem prometa resultado de seleção.",
    },
    challenge:
      "Simule uma entrevista de 30 minutos com outra pessoa: um exercício de SQL em uma tabela inventada e um caso de queda de número. Grave. Depois resolva um teste para casa com limite de quatro horas, anotando o tempo de cada parte, e escreva a seção do que ficou de fora. Compare a gravação com a lista de perguntas que deveria ter feito.",
    mastery: [
      "Pergunta o que o enunciado não diz ou declara a suposição.",
      "Fala enquanto resolve e testa num caso pequeno antes de afirmar.",
      "Entrega no limite, com o que ficou de fora escrito.",
      "Conta um erro próprio com o que mudou depois.",
    ],
    selfCheck: [
      {
        question:
          "No meio do SQL ao vivo, o total vem o dobro do que você esperava. O que dizer e fazer?",
        answer:
          "Dizer que o número não bate com a expectativa e conferir: contar as linhas antes e depois da junção, porque uma linha de um lado com duas do outro dobra o total. Mostrar o raciocínio vale mais que consertar em silêncio.",
      },
      {
        question:
          "O enunciado não diz se o empréstimo ainda em aberto conta como atrasado. Como seguir?",
        answer:
          "Perguntar. Sem resposta, escolher uma regra, por exemplo, conta se o prazo já venceu na data da consulta, escrevê-la no topo e mostrar quanto o número muda com a outra. Assim o avaliador vê a decisão e não um engano.",
      },
    ],
  }),

  defineTopic("an-primeiros-noventa-dias", {
    summary:
      "Entrar num lugar novo aprendendo o vocabulário e quem usa cada número, refazendo contas antes de confiar e entregando uma primeira vitória pequena.",
    why: "Quem chega mostrando painel novo na primeira semana refaz um indicador que a casa já tinha, com outra definição, e perde crédito nas duas pontas. O começo é para descobrir o que os números significam ali, quem depende deles e qual deles está quebrado sem ninguém saber.",
    subtopics: [
      {
        id: "an-primeiros-noventa-dias--vocabulario-da-casa",
        text: "Faça um glossário próprio: o que é “ativo”, “atraso”, “devolvido”, qual casa conta mutirão e qual não. A mesma palavra com dois sentidos explica muita briga antiga",
      },
      {
        id: "an-primeiros-noventa-dias--quem-usa-qual-numero",
        text: "Monte um mapa: número, quem olha, quando, o que decide com ele e de onde sai. Converse com quem usa antes de ler o código, porque o uso real não está documentado",
      },
      {
        id: "an-primeiros-noventa-dias--painel-herdado",
        text: "Para cada painel que ninguém explica, escolha: adotar (conferir, documentar e ter dono), consertar (dizer o defeito e o prazo) ou aposentar (avisar, esperar e desligar), sempre com o motivo escrito",
      },
      {
        id: "an-primeiros-noventa-dias--refazer-antes-de-confiar",
        text: "Refaça pelo menos uma conta importante do zero, a partir do dado de origem, e compare. A diferença encontrada é a primeira conversa útil, desde que dita sem acusar quem fez",
      },
      {
        id: "an-primeiros-noventa-dias--primeira-vitoria",
        text: "Escolha algo pequeno e sentido por alguém em poucas semanas: a lista de ferramentas paradas, um relatório que levava horas e passa a sair em minutos. Grande demais, o prazo some antes da entrega",
      },
      {
        id: "an-primeiros-noventa-dias--areas-que-mudam-o-trabalho",
        text: "Operação pede o número de hoje; finanças, o fechado e conciliado; produto, comportamento e experimento; saúde, cuidado com dado sensível; serviço público, transparência e prestação de contas. Pergunte o que pesa ali",
      },
      {
        id: "an-primeiros-noventa-dias--combinar-prazo",
        text: "Ao receber um pedido, diga quando entrega e o que entrega primeiro. Se o prazo não vai dar, avise antes, com o que já há pronto",
      },
      {
        id: "an-primeiros-noventa-dias--o-que-deixar",
        text: "Escreva para quem vem depois: fontes, definições, armadilhas já encontradas, o que não dá para responder e por quê. Faça isso no primeiro mês, enquanto o que é estranho ainda parece estranho",
      },
    ],
    tools: [
      "Documento de glossário e mapa de números",
      "Painel da equipe",
      "Planilha para refazer contas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: medir o sucesso de um serviço",
        url: "https://www.gov.uk/service-manual/measuring-success",
        free: true,
        lang: "en",
        note: "Boas perguntas para descobrir por que cada número existe.",
      },
      {
        kind: "documentacao",
        title: "Metabase: análise de uso",
        url: "https://www.metabase.com/docs/latest/usage-and-performance-tools/usage-analytics",
        free: true,
        lang: "en",
        note: "Mostra quem abre cada painel; segundo a própria página, o recurso só existe nos planos pagos. Sem ele, pergunte às pessoas.",
      },
      {
        kind: "documentacao",
        title: "Garantia de qualidade de código de análise (Duck Book)",
        url: "https://best-practice-and-impact.github.io/qa-of-code-guidance/intro.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para organizar as perguntas da primeira semana e revisar o glossário, sem nomes, números ou documentos internos da empresa, a menos que ela autorize a ferramenta.",
      prompt:
        "Comecei como analista em uma organização de [tipo de serviço, sem nome]. Minha primeira semana: [o que sei até agora, em termos gerais, sem dado interno].\n\nProponha um roteiro de conversas com quem usa os números: o que perguntar a cada papel, em que ordem, e o que registrar. Depois liste sinais de que um painel herdado está quebrado sem ninguém ter percebido, e como conferir cada um. Não presuma o setor além do que eu disse e pergunte antes de supor qualquer regra interna.",
    },
    challenge:
      "Escolha um lugar que você conhece (associação, grupo de bairro, um serviço) ou use a rede inventada. Escreva o mapa de cinco números (quem olha, quando, o que decide, de onde vem), refaça um deles do zero, decida o destino de um relatório antigo e escreva a nota de passagem para quem viria depois de você.",
    mastery: [
      "Levanta o vocabulário e o uso dos números antes de construir.",
      "Refaz uma conta importante e relata a diferença sem acusar.",
      "Decide adotar, consertar ou aposentar com motivo escrito.",
      "Deixa um registro que outra pessoa aproveita.",
    ],
    selfCheck: [
      {
        question:
          "Você achou que a taxa de atraso do painel antigo está calculada de outro jeito que a sua. Qual é o primeiro passo?",
        answer:
          "Descobrir por quê antes de trocar: quem usa, qual definição foi combinada e desde quando. Pode haver razão que você não conhece. Se for defeito, mostre as duas lado a lado, o efeito nas decisões e a data da correção.",
      },
      {
        question: "Ninguém abre um relatório semanal que consome duas horas. Pode apagar?",
        answer:
          "Não de imediato. Pergunte a quem o recebe e a quem pediu; há quem use o anexo uma vez por trimestre ou cite o número em prestação de contas. Avise, suspenda por um período combinado e só então desligue, registrando o motivo.",
      },
    ],
  }),
];
