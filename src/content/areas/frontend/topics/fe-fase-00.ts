import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_00: Topic[] = [
  defineTopic("fe-como-usar-este-roadmap", {
    summary:
      "Como estudar front-end quando a IA (inteligência artificial) escreve uma tela em segundos: o que continua sendo trabalho seu, qual ciclo seguir em cada tópico e como provar para si mesmo que aprendeu.",
    why: "A IA entrega uma tela que parece pronta antes de você saber julgar se ela está pronta. Os defeitos ficam onde o iniciante não olha: foco do teclado, texto longo, contraste, conexão lenta. Quem só copia junta páginas e continua sem critério. Este roteiro coloca o esforço no que sobra para você: escolher o problema, prever o comportamento, conferir no navegador e explicar cada decisão.",
    subtopics: [
      {
        id: "fe-como-usar-este-roadmap--divisao-de-trabalho",
        text: "Divisão de trabalho: a IA rascunha, varia, traduz e aponta suspeitas; você define a pessoa e a tarefa, escolhe a direção, confere no navegador real e responde pelo resultado",
      },
      {
        id: "fe-como-usar-este-roadmap--ciclo-de-cinco-passos",
        text: "Ciclo de cada tópico: ler, prever no papel o que vai aparecer, escrever, quebrar de propósito e explicar em voz alta; a previsão errada é a parte que mais ensina",
      },
      {
        id: "fe-como-usar-este-roadmap--primeiro-rascunho-humano",
        text: "Primeiro rascunho seu: 20 minutos de papel ou código antes de abrir a IA, para ter com o que comparar e não ancorar na primeira resposta dela",
      },
      {
        id: "fe-como-usar-este-roadmap--degraus-de-ajuda",
        text: "Degraus de ajuda: pergunta, dica, revisão, trecho e só no fim solução inteira; peça o menor degrau que destrava e anote qual foi",
      },
      {
        id: "fe-como-usar-este-roadmap--caderno-de-erros",
        text: "Caderno de erros em quatro linhas: sintoma, hipótese, causa real e como perceber mais cedo da próxima vez; releia em 1, 3 e 8 semanas",
      },
      {
        id: "fe-como-usar-este-roadmap--ambiente-minimo",
        text: "Ambiente mínimo: editor, dois navegadores com DevTools (as ferramentas do desenvolvedor), Git e um arquivo `index.html`. Aberto direto do disco, ele serve para ver HTML e CSS; para medir rede lenta ou usar módulo, abra por um servidor local, com a extensão Live Preview do VS Code ou `python3 -m http.server --bind 127.0.0.1` na pasta; empacotador e framework ficam para depois",
      },
      {
        id: "fe-como-usar-este-roadmap--fonte-primaria-e-baseline",
        text: "Fonte primária: MDN e especificação antes de tutorial; o selo Baseline separa recurso recém-disponível nos navegadores principais de recurso amplamente disponível (30 meses depois)",
      },
      {
        id: "fe-como-usar-este-roadmap--prova-de-aprendizado",
        text: "Prova de que aprendeu: refazer uma semana depois, sem consulta, com um requisito trocado (outro idioma, tela estreita, lista vazia)",
      },
    ],
    tools: [
      "MDN Web Docs e o MDN Curriculum",
      "VS Code ou outro editor com destaque de sintaxe",
      "DevTools do Chrome e do Firefox",
      "Git para guardar cada versão do estudo",
      "Caderno de erros em papel ou arquivo de texto",
      "Claude como tutor e revisor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: aprender desenvolvimento web",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "MDN Curriculum: o que um front-end precisa dominar",
        url: "https://developer.mozilla.org/en-US/curriculum/",
        free: true,
        lang: "en",
        note: "Use como lista de conferência do que você já sabe explicar.",
      },
      {
        kind: "curso",
        title: "MDN: seu primeiro site, para quem nunca escreveu HTML",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Your_first_website",
        free: true,
        lang: "pt-BR",
        note: "Para o marco zero basta a parte de HTML básico.",
      },
      {
        kind: "documentacao",
        title: "Baseline: o que já funciona nos navegadores principais",
        url: "https://web.dev/baseline",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "AI Fluency: delegar, descrever, avaliar e responder pelo uso de IA",
        url: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Ponha a IA no papel de tutora que faz perguntas. Mostre a sua tentativa e a sua previsão, peça a menor ajuda que destrava e feche cada sessão explicando o assunto com as suas palavras para ela apontar buracos.",
      prompt:
        'Você é meu tutor de front-end. Estou estudando: [tópico]. Meu nível: [o que já sei fazer sozinho].\n\nO que eu tentei:\n[código ou descrição]\nO que eu esperava ver: [previsão]\nO que aconteceu: [resultado]\n\nRegras:\n1. Não escreva a solução. Comece por uma pergunta que me faça olhar para o lugar certo.\n2. Se eu travar, suba um degrau por vez: pergunta, dica, trecho de até 5 linhas, explicação completa.\n3. Diga o que é regra da linguagem, o que é convenção e o que é preferência sua.\n4. Se citar suporte de navegador, escreva "conferir o Baseline na MDN" em vez de afirmar de memória.\n5. Quando eu acertar, peça que eu explique com as minhas palavras e aponte só o que faltou.\n\nTermine cada resposta com um experimento de 5 minutos que eu possa fazer no DevTools para confirmar o que você disse.\nPronto quando: eu conseguir prever o resultado de uma variação que você inventar.',
    },
    challenge:
      "Faça o seu marco zero. Se você nunca escreveu HTML, passe antes pelo guia da MDN sobre o primeiro site, nos recursos. Em 60 minutos, com a MDN aberta e sem IA, monte a página de uma receita ou de um evento do bairro com título, foto, lista e um link. Salve no Git ou, se ainda não usa, em uma pasta com a data. Depois peça à IA a mesma página e compare as duas só com a tecla Tab, em 320 px no modo de dispositivo do DevTools e com zoom de 200% (Ctrl e +). Entregue as duas versões e uma nota com cinco coisas que a sua fez melhor, cinco que a dela fez melhor e três que você ainda não sabe explicar. Refaça a sua em uma semana, sem consulta.",
    mastery: [
      "Explica o que delegou à IA em um exercício e o que conferiu sozinho, com exemplo.",
      "Escreve uma previsão antes de rodar o código e comenta a diferença para o resultado.",
      "Encontra na MDN o estado de Baseline de um recurso e diz o que ele significa para o projeto.",
      "Refaz um exercício antigo sem consulta, com um requisito trocado.",
    ],
    selfCheck: [
      {
        question:
          "A IA gerou a página, ela abriu bonita no seu notebook. O que falta para você dizer que aprendeu?",
        answer:
          "Falta conseguir prever e explicar. Abrir bonita em um tamanho de tela prova pouco: troque a largura, use só o teclado, aumente o texto, apague a imagem. Depois explique por que cada regra existe e refaça a página dias depois, com um requisito diferente. Se você não consegue mudar a página sem pedir outra versão, ela é da ferramenta.",
      },
      {
        question: "Por que fazer um rascunho próprio antes de pedir ajuda, se o da IA sai melhor?",
        answer:
          "Porque o seu rascunho mostra o que você entendeu do problema e serve de base de comparação. Quem começa pela resposta da ferramenta passa a ajustar aquela resposta e deixa de perguntar se o caminho era outro. Vinte minutos de tentativa também tornam a sua pergunta melhor: você já sabe onde travou.",
      },
      {
        question: "Um recurso de CSS está marcado como recém-disponível no Baseline. Você usa?",
        answer:
          "Depende do que acontece quando ele falta. Recém-disponível quer dizer que as versões atuais dos navegadores principais já têm o recurso, mas muita gente usa versões antigas. Se a ausência só tira um detalhe, use. Se ela quebra a tarefa, ofereça uma base que funciona sem ele ou espere o estágio amplamente disponível, olhando também os navegadores do seu público.",
      },
    ],
  }),

  defineTopic("fe-pensamento-critico", {
    summary:
      "Técnicas para examinar o pedido, a tela e a resposta da IA antes de aceitar qualquer um dos três: separar fato de palpite, inverter o briefing, caçar o contraexemplo, criticar com evidência e decidir com critérios escritos.",
    why: 'O pedido costuma chegar disfarçado de solução ("coloca um chatbot"), a tela chega com um acabamento que parece certeza e a IA usa o mesmo tom quando acerta e quando inventa. Nada disso é evidência. Sem método, a discussão vira disputa de gosto e vence quem fala mais alto. Com método, você descobre cedo que resolvia o problema errado, defende uma escolha em duas frases e muda de ideia sem drama quando aparece um dado melhor.',
    subtopics: [
      {
        id: "fe-pensamento-critico--duas-perguntas-de-base",
        text: 'As duas perguntas de base, que vêm de John Dewey: "o que sustenta esta ideia?" e "se ela for verdade, o que mais eu deveria encontrar?"; a segunda transforma opinião em algo que dá para procurar',
      },
      {
        id: "fe-pensamento-critico--quatro-etiquetas",
        text: 'Quatro etiquetas para cada frase da discussão: fato ("o botão tem 28 px de altura"), inferência ("vão errar o toque"), suposição ("o público é jovem") e gosto ("acho frio"); fato se confere, inferência se testa, suposição se confirma, gosto se declara; a área de IA usa três, porque lá a suposição entra como premissa e o gosto, como opinião',
      },
      {
        id: "fe-pensamento-critico--do-pedido-ao-problema",
        text: 'Do pedido ao problema: reescreva "quero um carrossel" como quem, em que situação, tenta fazer o quê, o que atrapalha e como saberemos que melhorou; se a frase não fecha, falta conversa com quem pediu',
      },
      {
        id: "fe-pensamento-critico--inverter-o-briefing",
        text: 'Inverter o briefing: escreva o pedido oposto e defenda-o por cinco minutos; "cadastro rápido" vira "cadastro lento de propósito" e revela onde a pressa causa erro, o que merece confirmação e o que ninguém precisava perguntar',
      },
      {
        id: "fe-pensamento-critico--premortem",
        text: "Pré-mortem: imagine que se passaram seis meses e a tela fracassou; cada pessoa escreve sozinha três causas, o grupo junta e as mais prováveis viram teste ou mudança no desenho de hoje",
      },
      {
        id: "fe-pensamento-critico--contraexemplo",
        text: 'Contraexemplo de propósito: para cada "cabe em uma linha", "todo mundo tem foto" ou "são poucos itens", teste nome de 60 letras, nenhuma foto, zero itens, mil itens, zoom de 400% e conexão ruim',
      },
      {
        id: "fe-pensamento-critico--explicacao-rival",
        text: 'Explicação rival: "trocamos o botão e os pedidos subiram" pode ser o botão, a campanha, o dia do pagamento ou acaso; antes de aceitar a causa, escreva outras duas e o dado que separaria uma da outra',
      },
      {
        id: "fe-pensamento-critico--critica-em-quatro-partes",
        text: 'Crítica com evidência em quatro partes: o que está na tela, o efeito em quem faz qual tarefa, o critério que sustenta e o próximo teste; "está poluído" vira "o prazo aparece depois de seis blocos do mesmo peso, e quem veio pelo prazo lê tudo antes"',
      },
      {
        id: "fe-pensamento-critico--matriz-de-criterios",
        text: "Matriz de critérios: de 4 a 6 critérios com peso escritos antes de ver as opções, eliminatórios à parte (contraste, tarefa concluída), nota sempre com uma linha de evidência; mude um peso e veja se o vencedor muda",
      },
      {
        id: "fe-pensamento-critico--interrogar-a-ia",
        text: "Interrogar a resposta da IA: qual premissa ela aceitou sem avisar, o que não verificou, que dado a faria mudar de ideia; peça o argumento contrário em conversa nova, porque ela tende a concordar com a direção da pergunta",
      },
      {
        id: "fe-pensamento-critico--armadilhas-de-quem-cria",
        text: "Armadilhas de quem cria e o antídoto de cada uma: apego à primeira versão (compare três), confirmação (escreva o que provaria que você errou), maldição do conhecimento (peça a alguém de fora para narrar a tela)",
      },
      {
        id: "fe-pensamento-critico--registro-de-decisao",
        text: "Registro de decisão em cinco linhas: escolha, alternativas descartadas, evidência, o que faria rever e data; gaste mais tempo no que é caro de desfazer e menos no que se troca amanhã",
      },
    ],
    tools: [
      "Folha dividida em quatro colunas (fato, inferência, suposição, gosto)",
      "Planilha para a matriz de critérios",
      "As dez heurísticas de usabilidade como lista de perguntas",
      "Gravador de tela para observar alguém usando",
      "Claude em conversa nova, sem saber qual opção é a sua",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Pensamento crítico (Enciclopédia de Filosofia de Stanford)",
        url: "https://plato.stanford.edu/entries/critical-thinking/",
        free: true,
        lang: "en",
        note: "Leia a definição de Dewey e os exemplos da seção 2; são curtos e concretos.",
      },
      {
        kind: "documentacao",
        title: "As dez heurísticas de usabilidade, na fonte",
        url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Como conduzir uma avaliação heurística",
        url: "https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/",
        free: true,
        lang: "en",
        note: "Traz o roteiro de avaliar sozinho antes de comparar com o grupo.",
      },
      {
        kind: "documentacao",
        title: "Princípios de design do governo britânico",
        url: "https://www.gov.uk/guidance/government-design-principles",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como oposição, não como plateia. Escreva primeiro a sua decisão e a evidência, depois abra uma conversa nova e descreva todas as opções com o mesmo espaço e o mesmo tom, sem autoria. Cada crítica que ela fizer entra como hipótese: ou você confere na tela, ou testa com uma pessoa, ou descarta por escrito.",
      prompt:
        'Contexto: [produto], para [quem], na situação [onde e quando a pessoa usa]. Tarefa principal: [o que ela precisa concluir].\nPedido original, com as palavras de quem pediu: "[pedido]"\nOpções em avaliação, com nome, CPF e dado de saúde cobertos: A) [descrição ou captura] B) [descrição ou captura]\n\nTrabalhe em cinco etapas, nesta ordem:\n1. Reescreva o pedido como problema: quem, situação, tentativa, obstáculo e sinal de melhora. Marque o que você precisou supor.\n2. Inverta o pedido: qual seria o pedido oposto e o que ele revela de útil?\n3. Separe as afirmações do meu contexto em fato, inferência, suposição e gosto. Não promova suposição a fato.\n4. Para cada opção, escreva a melhor defesa e o ataque mais forte. Use o formato: o que está na tela, efeito na tarefa, critério, como testar.\n5. Dê três contraexemplos concretos (conteúdo, pessoa ou situação) que quebrariam cada opção.\n\nRegras: não invente pesquisa, número nem depoimento. Se faltar dado, escreva "não sei" e diga qual observação resolveria. Não escolha por mim.\nPronto quando: eu tiver uma lista de no máximo 5 testes, do mais barato ao mais caro, e souber qual resultado mudaria a decisão.',
    },
    challenge:
      "Autópsia de uma tela real, em três sessões de até 90 minutos. Escolha um fluxo que dê para percorrer sem login e sem concluir (simular um frete, descobrir como pedir a segunda via) e cubra dado pessoal nas capturas. (1) Inverta o briefing que a tela parece responder, etiquete 12 afirmações, confira três fatos e escreva três críticas em quatro partes. (2) Defina cinco critérios com peso, só então esboce duas alternativas e preencha a matriz. Registre, com data, cinco previsões: onde a pessoa vai travar, o que fará ali, a sua confiança de 0 a 100 e o que mostraria que você errou. (3) Com o acordo da pessoa, observe-a fazer a tarefa pensando em voz alta; não ajude e pare antes de confirmar. Compare previsto e observado, marque as travas que você nem listou e dê duas explicações rivais para a maior surpresa. Entregue até três páginas, com a seção `Onde eu estava errado` e uma regra para a próxima vez. Em duas semanas, aplique a regra em outra tela, repita da previsão em diante e compare as tabelas.",
    mastery: [
      "Reescreve um pedido em forma de solução como problema, com sinal observável de melhora.",
      "Separa fato, inferência, suposição e gosto e aponta a premissa escondida em uma resposta da IA.",
      "Escreve uma crítica com observação, efeito, critério e teste, sem adjetivo solto.",
      "Define critérios e pesos antes de ver as opções e mostra se a escolha resiste à troca de um peso.",
      "Registra previsão e confiança antes do teste, compara com o observado e muda uma regra própria.",
    ],
    selfCheck: [
      {
        question: 'O cliente pede "um site mais moderno". Qual é a sua primeira resposta?',
        answer:
          'Uma pergunta que troca o adjetivo por um fato: "o que aconteceu que fez você pensar nisso?". A resposta costuma trazer o problema de verdade: um concorrente, uma reclamação, uma venda perdida, vergonha de mandar o link. Cada um pede uma solução diferente, e alguns nem são visuais. Depois registre o problema em uma frase e combine como vocês vão saber que melhorou. Só então faz sentido falar de aparência.',
      },
      {
        question: "Três pessoas e a IA preferiram a opção B. Isso é evidência de que ela é melhor?",
        answer:
          "É evidência de preferência, e fraca. Ninguém ali tentou concluir a tarefa, e a IA pode ter seguido a pista da sua pergunta. Preferência serve para medir gosto e tom. Para saber qual opção funciona, observe gente do público usando as duas em uma tarefa concreta e anote erro, demora e pedido de ajuda. Registre também o que faria você trocar de opção.",
      },
      {
        question: "Você previu cinco travas e acertou quatro. Isso prova que você entende a tela?",
        answer:
          'Ajuda, mas confira três coisas. Previsão vaga ("vai ficar confusa") acerta sempre: só conta a que diz onde e o quê. A trava que você nem listou ensina mais que o acerto, porque mostra o que você não estava olhando. E observar uma pessoa revela que um problema existe, sem dizer com que frequência acontece. Compare as rodadas e procure o tipo de erro que se repete: é ele que você corrige no seu modo de olhar.',
      },
      {
        question: "Por que escrever os critérios antes de ver as alternativas?",
        answer:
          "Porque depois de se encantar com uma opção é fácil escolher critérios que a favoreçam, sem perceber. Com critérios e pesos escritos antes, a matriz pode contrariar você, e é aí que ela serve. A nota não decide sozinha: se o resultado incomoda, ou falta um critério importante ou o incômodo é apego. Descobrir qual dos dois já é metade do trabalho.",
      },
    ],
  }),

  defineTopic("fe-processo-criativo", {
    summary:
      "Um processo que se repete em qualquer projeto: abrir muitas opções, trocar a restrição a cada rodada, cruzar ideias distantes e escolher com critério, com a IA entrando depois da sua primeira leva.",
    why: "A primeira ideia quase sempre é a mais comum, porque é a que está mais à mão, e um exemplo visto cedo puxa as seguintes. Em um experimento com 60 pessoas e uma tarefa de desenho, quem teve gerador de imagens ficou mais preso ao exemplo inicial e, em média, criou menos ideias e menos variadas que quem não teve apoio. Com busca de imagens aconteceu o mesmo: por isso a primeira leva sai sem IA e sem galeria aberta. Com texto, um estudo com 36 pessoas viu cerca de uma ideia a mais por pessoa com o ChatGPT do que com um baralho criativo, porém ideias mais parecidas entre pessoas, e começar pelas próprias não mudou o resultado. Trate a ordem como precaução barata e confira em você. Criatividade aqui é rotina: cota, restrição, combinação e corte.",
    subtopics: [
      {
        id: "fe-processo-criativo--dois-losangos",
        text: "Dois losangos (Duplo Diamante, do Design Council): abrir e fechar o problema, depois abrir e fechar a solução; gerar e julgar são momentos separados, e misturar os dois mata a ideia estranha antes de ela mostrar serviço",
      },
      {
        id: "fe-processo-criativo--perguntas-como-poderiamos",
        text: 'Perguntas "como poderíamos…": reescreva o problema de oito jeitos (ampliar o que já é bom, explorar o oposto, levar ao extremo, tirar a pior parte); a boa pergunta não traz a solução embutida nem serve para qualquer produto',
      },
      {
        id: "fe-processo-criativo--dez-variacoes",
        text: "Dez variações, uma restrição por vez: só tipografia; uma cor; no máximo 12 palavras; tudo é uma lista; tudo é um mapa; como recibo; como linha do tempo; para 320 px primeiro; para ser lida em voz alta; e a versão que você teria vergonha de mostrar",
      },
      {
        id: "fe-processo-criativo--lista-de-operacoes",
        text: "Lista de operações SCAMPER sobre algo que já existe: substituir, combinar, adaptar, modificar, dar outro uso, eliminar e inverter; aplique as sete a um carrinho de compras e guarde as duas mais férteis",
      },
      {
        id: "fe-processo-criativo--analogia-distante",
        text: "Analogia distante: ache fora da tela quem já resolveu o mesmo problema (painel de aeroporto para mudança de estado, partitura para simultaneidade, feira para comparar) e traga a regra, não a aparência",
      },
      {
        id: "fe-processo-criativo--cruzamento-forcado",
        text: "Cruzamento forçado: uma coluna de formas (recibo, constelação, jornal, jogo de tabuleiro), outra de situações da pessoa (com pressa, com medo, voltando depois de meses); sorteie três pares e desenhe cada um",
      },
      {
        id: "fe-processo-criativo--esbocos-em-oito-minutos",
        text: "Esboço em cota: oito quadros em oito minutos, caneta grossa, sem apagar e com o texto verdadeiro; o traço feio permite jogar fora sem dó",
      },
      {
        id: "fe-processo-criativo--prototipos-em-paralelo",
        text: "Protótipos em paralelo: leve três direções à mesma fidelidade antes de pedir opinião; em um estudo de Stanford com 33 pessoas criando um banner, quem fez várias peças antes da crítica chegou a resultados mais variados e mais bem avaliados do que quem refinou uma de cada vez",
      },
      {
        id: "fe-processo-criativo--hora-certa-da-ia",
        text: "A hora certa da IA: depois da sua primeira leva, uma conversa para abrir famílias de ideias em texto e outra, nova, para desenvolver cada direção escolhida; troque a restrição a cada pedido e descarte as respostas que qualquer concorrente receberia",
      },
      {
        id: "fe-processo-criativo--convergir",
        text: 'Convergir sem fazer média: agrupe por ideia central, vote em silêncio, passe os eliminatórios e combine no máximo duas ("o esqueleto da 3 com o ritmo da 7"), com uma delas mandando',
      },
      {
        id: "fe-processo-criativo--destravar",
        text: "Destravar: troque o meio (palavra, colagem, código, maquete de papel), diminua o problema para uma única tela ou inverta a pergunta; só pare depois da cota, porque as ideias boas costumam vir depois das óbvias",
      },
      {
        id: "fe-processo-criativo--onde-inovar",
        text: "Onde inovar e onde seguir convenção: surpresa no conteúdo, na narrativa e na composição; previsibilidade no link, no campo e no botão de voltar; uma surpresa forte por tela basta",
      },
    ],
    tools: [
      "Papel, caneta grossa e cronômetro",
      "Fichas ou notas adesivas para agrupar ideias",
      "Quadro digital ou ferramenta de desenho para pôr as direções lado a lado",
      "Claude para gerar famílias de direções depois da sua leva",
      "Matriz de critérios do tópico anterior",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Design Council: o Duplo Diamante",
        url: "https://www.designcouncil.org.uk/resources/the-double-diamond/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: 'd.school de Stanford: perguntas "How Might We"',
        url: "https://dschool.stanford.edu/tools/how-might-we-questions",
        free: true,
        lang: "en",
        note: "Folha de exercício para baixar, com estratégias para reformular o problema.",
      },
      {
        kind: "documentacao",
        title:
          "Ideias mais parecidas entre pessoas que usam o ChatGPT (Creativity and Cognition 2024)",
        url: "https://arxiv.org/abs/2402.01536",
        free: true,
        lang: "en",
        note: "36 pessoas, comparando o ChatGPT 3.5 com um baralho de cartas criativas.",
      },
      {
        kind: "documentacao",
        title: "Protótipos em paralelo: estudo original de Dow e colegas (PDF)",
        url: "https://hci.stanford.edu/publications/2010/parallel-prototyping/ParallelPrototyping2010-final.pdf",
        free: true,
        lang: "en",
        note: "33 pessoas, nenhuma designer profissional, criando um banner: leia como pista.",
      },
      {
        kind: "documentacao",
        title: "Efeito da IA generativa na fixação e no pensamento divergente (CHI 2024)",
        url: "https://arxiv.org/abs/2403.11164",
        free: true,
        lang: "en",
        note: "60 pessoas em três grupos e uma tarefa de 20 minutos. Leia também o grupo da busca de imagens.",
      },
    ],
    ai: {
      strategy:
        'Gere sozinho a primeira leva e só então chame a IA para aumentar a distância entre as ideias. Peça descrição em texto, porque imagem pronta encanta e encerra a busca cedo. Se duas respostas parecerem irmãs, o problema é a restrição: troque-a em vez de pedir "mais criativo".',
      prompt:
        "Quero ampliar opções, não receber uma resposta final.\n\nConteúdo real da tela: [cole o texto verdadeiro, com nomes e números inventados no lugar de dado pessoal]\nPessoa e situação: [quem, onde, com que pressa, com que receio]\nA tela precisa permitir: [tarefa]\nDireções que eu já desenhei: [lista curta]\nProibido porque é o caminho comum: [ex.: três cartões iguais, gradiente roxo, imagem genérica no topo]\n\nProponha 12 direções em texto, sem código, em 4 famílias de 3:\n- Família 1: muda a estrutura (lista, mapa, linha do tempo, tabela, conversa).\n- Família 2: vem de um objeto ou lugar fora da tela que já resolve este problema.\n- Família 3: tira algo que parece obrigatório.\n- Família 4: contradiz uma das minhas direções.\n\nPara cada uma: nome de até 3 palavras, a regra que a governa, o que a pessoa vê primeiro, o que fica pior e para quem.\n\nRegras: duas direções que só trocam cor ou fonte contam como uma. Não repita as minhas. Marque as 2 mais previsíveis da sua própria lista e substitua-as. Não invente dado nem depoimento.\nPronto quando: eu conseguir desenhar as 12 em quadros de um minuto e nenhuma se confundir com outra. Termine com 3 perguntas que me ajudem a escolher, sem recomendar vencedora.",
    },
    challenge:
      'Treino em duas sessões, com conteúdo fixo: a confirmação de uma consulta inventada (nome, médico, data, endereço, preparo, como cancelar). (1) 75 minutos, sem IA e sem galeria aberta: desenhe dez variações, cinco minutos cada, seguindo as dez restrições da lista, com o texto completo. Descreva cada quadro em uma frase sem citar cor nem fonte; se a frase servir para dois, refaça um. (2) 90 minutos: rode o prompt e marque só as direções que você não tinha. Leve três, suas ou dela, ao mesmo acabamento no papel, anote a resposta que espera e pergunte a duas pessoas "o que você faria agora?". Escolha com a matriz. Entregue as dez com as frases, o registro da decisão com a melhor ideia descartada e duas listas: o que só você trouxe e o que só a IA trouxe.',
    mastery: [
      "Produz dez variações em que a mesma frase de estrutura não serve para duas.",
      "Explica qual restrição gerou cada ideia e o que ela revelou sobre o conteúdo.",
      "Extrai a regra de um sistema fora da tela e aplica essa regra a uma interface.",
      "Leva três direções à mesma fidelidade e escolhe uma com critério escrito.",
      "Mostra o que veio antes e o que veio depois de usar a IA no processo.",
    ],
    selfCheck: [
      {
        question:
          "Você pediu dez variações e recebeu dez telas com a mesma estrutura em cores diferentes. O que mudar?",
        answer:
          'Mude a restrição, não o adjetivo. "Mais ousado" deixa a estrutura intocada. Uma regra que torna a solução anterior impossível obriga a reorganizar: sem imagem, tudo em uma lista, só 12 palavras, lida em voz alta. Dê uma regra diferente a cada variação e, ao desenvolver as escolhidas, abra uma conversa para cada uma, para uma não contaminar a outra. Defina também o que conta como diferente: trocar cor e fonte não conta.',
      },
      {
        question: "Por que não pedir opinião assim que a primeira direção fica pronta?",
        answer:
          'Porque com uma única opção na mesa as pessoas comentam detalhes dela, e você passa a polir em vez de explorar. Com três direções no mesmo acabamento a conversa vira comparação: o que cada uma resolve e o que cada uma custa. Também dói menos descartar, porque a crítica deixa de ser sobre "a sua ideia". O estudo de protótipos em paralelo citado nos recursos aponta nessa direção.',
      },
      {
        question: "Quanto uma tela pode fugir da convenção?",
        answer:
          "Pode fugir bastante na narrativa, na composição e no modo de mostrar o conteúdo, e pouco nos controles. Quem chega já aprendeu em outros lugares como são um link, um campo e um botão de voltar, e gasta atenção para reaprender. Escolha uma surpresa que ajude a entender o assunto e deixe o resto previsível. Se ela precisar de instrução, teste antes de defender.",
      },
    ],
  }),

  defineTopic("fe-repertorio-e-referencias", {
    summary:
      "Como montar um repertório que ensina: desmontar cada tela admirada em decisões, medir em vez de adjetivar, buscar referência fora da web e usar influência sem copiar.",
    why: 'Quem não tem repertório pede "moderno e limpo" e recebe a média. Quem tem pede "uma coluna estreita, um corpo grande, a data como elemento principal, sem caixa", e consegue julgar o que voltou. Salvar capturas bonitas não basta: a coleção só ensina quando você descobre qual decisão produz o efeito, o que ela custa e em que situação falharia. É também o que separa aprender com alguém de copiar o trabalho dessa pessoa.',
    subtopics: [
      {
        id: "fe-repertorio-e-referencias--desmontar-em-decisoes",
        text: "Desmontar em decisões: o que se vê primeiro, quantos tamanhos de texto há, onde estão os alinhamentos, que papel cada cor cumpre, o que se repete, o que foi deixado de fora e quem paga o preço disso",
      },
      {
        id: "fe-repertorio-e-referencias--cadeia-decisao-efeito-custo",
        text: 'Cadeia completa para cada achado: decisão → efeito → custo → quando falharia; "título gigante → tom de manifesto → empurra o conteúdo para baixo → ruim para quem volta todo dia"',
      },
      {
        id: "fe-repertorio-e-referencias--medir-em-vez-de-adjetivar",
        text: 'Medir em vez de adjetivar: abra o DevTools e anote tamanho, entrelinha, largura da coluna, espaços e cores; "elegante" vira "corpo de 19 px, 62 caracteres por linha, dois pesos, uma cor de destaque em 3 lugares"',
      },
      {
        id: "fe-repertorio-e-referencias--redesenhar-de-memoria",
        text: "Redesenhar de memória: olhe por dois minutos, feche, desenhe e compare; o que você errou é o que ainda não sabia ver (a cópia de estudo fica no caderno e não vai para o portfólio)",
      },
      {
        id: "fe-repertorio-e-referencias--ficha-de-referencia",
        text: "Ficha de referência: captura com data, endereço e autoria, contexto de uso, três decisões, uma fraqueza e o problema que ela ajuda a resolver",
      },
      {
        id: "fe-repertorio-e-referencias--fora-da-web",
        text: "Referência fora da web: cartaz, mapa, bula, jornal, bilhete de trem, azulejo, partitura; acervos abertos de museus e bibliotecas trazem soluções que as galerias de tendência não repetem",
      },
      {
        id: "fe-repertorio-e-referencias--mesmo-html-outra-pele",
        text: "Mesmo conteúdo, outra leitura: no CSS Zen Garden o HTML é igual em todas as versões; escolha três e descreva o que muda de sentido quando só o CSS muda",
      },
      {
        id: "fe-repertorio-e-referencias--origem-e-contexto",
        text: "Origem e contexto: descubra que problema a forma resolvia na época (grade suíça, cartaz de festa popular, sinalização de metrô) antes de usar o estilo; símbolo de uma cultura fora do contexto vira caricatura",
      },
      {
        id: "fe-repertorio-e-referencias--influencia-ou-copia",
        text: "Influência ou cópia: leve a regra e deixe a superfície, misture pelo menos três fontes de campos diferentes e confira a licença de foto, fonte e ilustração; se o autor reconheceria a peça, e não só o método, refaça",
      },
      {
        id: "fe-repertorio-e-referencias--antirreferencias",
        text: "Antirreferências com motivo: gradiente roxo, tudo em cartão, três colunas iguais, ícone que não informa, frase que serve a qualquer empresa; a lista vira restrição no briefing",
      },
      {
        id: "fe-repertorio-e-referencias--arquivo-de-versoes",
        text: "Ler o que mudou: compare versões antigas de um site no Wayback Machine e proponha uma hipótese para cada coisa removida; é o mais perto que se chega das decisões de outra equipe",
      },
      {
        id: "fe-repertorio-e-referencias--manutencao-da-colecao",
        text: "Manutenção: 15 minutos por semana, até cinco fichas, etiqueta pelo problema (comparar, esperar, escolher, confirmar) e não pelo estilo; descarte todo mês o que você não sabe explicar",
      },
    ],
    tools: [
      "DevTools, aba de estilos computados, para medir",
      "Pasta, planilha ou quadro com etiquetas por problema",
      "Acervos abertos: Biblioteca Nacional Digital e Rijksmuseum",
      "Wayback Machine para versões antigas de páginas",
      "Caderno e lápis para redesenhar de memória",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Biblioteca Nacional Digital: cartazes, mapas, revistas e jornais",
        url: "https://bndigital.bn.gov.br/",
        free: true,
        lang: "pt-BR",
        note: "Confira a situação de direito autoral de cada item antes de reutilizar a imagem.",
      },
      {
        kind: "ferramenta",
        title: "CSS Zen Garden: um HTML, muitos designs",
        url: "https://www.csszengarden.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Rijksmuseum: acervo com busca",
        url: "https://www.rijksmuseum.nl/en/collection",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Wayback Machine: páginas ao longo do tempo",
        url: "https://web.archive.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Cookbook: estética de front-end e os padrões genéricos",
        url: "https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics",
        free: true,
        lang: "en",
        note: "Útil para a lista de antirreferências: descreve para onde o modelo vai quando ninguém o dirige.",
      },
    ],
    ai: {
      strategy:
        "Faça a sua leitura da imagem antes de pedir a dela, senão você adota as palavras da IA como se fossem o seu olhar. Peça que separe o que está visível do que está supondo e use a comparação para achar o que você não viu. Medida que ela der a partir de uma captura é estimativa: confirme no DevTools.",
      prompt:
        'Vou anexar a captura de uma tela que admiro: [imagem]. Contexto que conheço: [produto, público, momento de uso].\n\nAntes de analisar, peça a minha leitura e espere. Depois da minha resposta, desmonte a tela assim:\n1. Ordem do olhar: o que chama primeiro, segundo e terceiro, e qual recurso causa isso (tamanho, peso, cor, espaço, posição).\n2. Sistema: quantos tamanhos de texto, alinhamentos principais, repetição e quebra. Marque tudo que for estimativa.\n3. Cinco decisões no formato: decisão → efeito → custo → situação em que falharia.\n4. O que foi deixado de fora e o que isso sugere.\n5. Uma regra transferível, escrita sem citar cor, fonte nem nome da marca.\n6. Dois usos dessa regra em um assunto bem diferente: [meu projeto].\n\nRegras: separe "visível na imagem" de "suposição". Não afirme intenção da equipe nem resultado de negócio. Aponte onde a minha leitura e a sua discordam e que observação desempataria.\nPronto quando: eu conseguir desenhar algo novo usando só a regra do item 5, sem voltar a olhar a captura.',
    },
    challenge:
      "Desmonte quatro peças: três telas que você admira, de setores diferentes, e uma de fora da web (cartaz, mapa, bula ou jornal antigo). Para cada uma, faça a ficha com pelo menos cinco medidas tiradas no DevTools ou com régua, três cadeias de decisão, efeito, custo e falha, e um redesenho de memória. Depois desenhe no papel, ou monte em HTML, uma página de uma dobra para o horário de um posto de saúde usando uma regra de cada uma de três fontes. Entregue as fichas, a página e um parágrafo que diga o que veio de onde e o que você se recusou a copiar.",
    mastery: [
      "Desmonta uma tela em cinco decisões com efeito, custo e situação de falha.",
      "Troca adjetivo por medida observável ao descrever uma referência.",
      "Transfere uma regra de uma peça fora da web para uma interface, sem levar a aparência.",
      "Explica a origem e a licença do que usou e onde fica a linha entre influência e cópia.",
    ],
    selfCheck: [
      {
        question:
          "Você salvou 200 capturas de sites premiados e seu trabalho continua genérico. Qual é o provável motivo?",
        answer:
          'A coleção guarda a aparência das telas, sem as decisões, e vem de uma fonte única. Galerias premiam estilos parecidos na mesma época, então o acervo reforça a média em vez de fugir dela. Escolha 20, escreva a cadeia de decisão, efeito, custo e falha de cada uma e apague as que não souber explicar. Depois busque fora da web e etiquete por problema: na hora do projeto você procura "como comparar", não "minimalista".',
      },
      {
        question: "Como usar uma referência sem copiar?",
        answer:
          'Leve a regra e deixe a superfície. "O número é a imagem principal e o texto cabe na margem" é uma regra, e serve a mil peças diferentes. A paleta, a ilustração, a foto, o texto e o arranjo reconhecível pertencem à peça. Misturar três fontes de campos diferentes ajuda, porque a combinação passa a ser sua. Imagem, fonte e ícone têm licença própria, que precisa ser lida mesmo quando o arquivo é fácil de baixar.',
      },
      {
        question: "Por que anotar o custo de uma decisão bonita?",
        answer:
          "Porque toda decisão visual tira de um lado para dar a outro, e o custo só aparece em outro contexto. O título gigante que funciona em uma campanha atrapalha quem abre a ferramenta dez vezes por dia. A animação de entrada encanta na primeira visita e irrita na quinta. Com o custo anotado, você sabe quando a referência serve ao seu caso e quando só serve à captura.",
      },
    ],
  }),

  defineTopic("fe-como-o-navegador-monta-a-tela", {
    summary:
      "O caminho do endereço digitado até os pixels: rede, HTML, CSS, JavaScript, layout e pintura, e onde cada etapa atrasa ou quebra a tela que você desenhou.",
    why: 'Sem esse mapa, todo defeito parece mistério: a página pisca, o texto pula quando a fonte chega, o botão não responde por um segundo. Com o mapa, você formula a pergunta certa ("foi a rede, o script ou o layout?") e abre a aba certa do DevTools. É também o que permite conferir o código da IA, que costuma funcionar na máquina rápida de quem testa e sofrer em um celular modesto com rede ruim.',
    subtopics: [
      {
        id: "fe-como-o-navegador-monta-a-tela--do-endereco-a-resposta",
        text: "Do endereço à resposta: consulta de nome (DNS), conexão, acordo de criptografia (TLS) e requisição HTTP; cada ida e volta custa tempo, e cada domínio novo na página repete parte do caminho",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--resposta-http",
        text: 'Ler a resposta: código (200, 301, 304, 404, 500), `content-type` e `cache-control`; o cache evita baixar de novo e também explica o "aqui ainda aparece a versão antiga"',
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--html-vira-dom",
        text: "HTML vira DOM, a árvore de elementos em memória: o navegador conserta marcação errada em silêncio, por isso o código-fonte e a aba Elements podem mostrar coisas diferentes",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--css-bloqueia-a-pintura",
        text: "CSS vira CSSOM e segura a primeira pintura: a folha de estilo não impede a leitura do HTML, mas a tela espera por ela, e um script que vem depois também espera",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--scripts-async-defer",
        text: 'Script clássico no meio do HTML pausa a leitura; `defer` roda depois do documento e em ordem, `async` roda assim que chega, e `type="module"` já se comporta como `defer`',
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--estilo-layout-pintura",
        text: "Estilo, layout, pintura e composição: mudar `width` recalcula posições, mudar `color` só repinta, e `transform` e `opacity` podem ficar na composição, a etapa mais barata",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--thread-principal",
        text: "Uma fila só: script, estilo e layout disputam a thread principal; a 60 quadros por segundo há cerca de 16 ms por quadro, e uma tarefa longa deixa o clique esperando",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--arvore-de-acessibilidade",
        text: "A segunda árvore: do mesmo HTML sai a árvore de acessibilidade, com papel, nome e estado de cada controle; é ela que o leitor de tela consulta, e uma `div` clicável chega ali sem função",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--onde-nasce-o-html",
        text: "Onde o HTML nasce: pronto no build, montado no servidor a cada pedido ou criado no navegador por JavaScript; compare o que aparece com o JavaScript desligado",
      },
      {
        id: "fe-como-o-navegador-monta-a-tela--salto-de-layout",
        text: "Por que a tela pula: imagem sem `width` e `height`, fonte que troca e anúncio que chega tarde empurram o conteúdo; reserve o espaço antes de o recurso chegar",
      },
    ],
    tools: [
      "DevTools do Chrome, abas Network, Elements e Performance",
      "Simulação de rede e de processador lentos no DevTools",
      "Painel de acessibilidade do navegador",
      "`curl -I` para ver só os cabeçalhos da resposta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: como os navegadores funcionam",
        url: "https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: desempenho de renderização e o caminho dos pixels",
        url: "https://web.dev/articles/rendering-performance",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Chrome: o que acontece no processo de renderização",
        url: "https://developer.chrome.com/blog/inside-browser-part3",
        free: true,
        lang: "en",
        note: "Desenhos claros de cada etapa; leia depois da MDN.",
      },
      {
        kind: "documentacao",
        title: "DevTools: inspecionar a rede",
        url: "https://developer.chrome.com/docs/devtools/network",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe a linha do tempo antes de perguntar. Depois entregue à IA o que você mediu (cascata de rede, códigos, tempos) e peça hipóteses com o teste que separaria uma da outra. Explicação de desempenho sem medição é palpite, venha de quem vier.",
      prompt:
        "Estou aprendendo como o navegador monta uma página. Quero diagnosticar com você; deixe a página como está.\n\nHTML do `<head>` e início do `<body>`:\n[cole o trecho]\nO que medi na aba Network (rede simulada: [qual]):\n[arquivo, tipo, tamanho, início e fim de cada requisição]\nSintoma que eu vejo: [ex.: tela branca por 3 segundos, texto pula, clique demora]\nMinha linha do tempo desenhada: [descreva em ordem]\n\nFaça:\n1. Aponte onde a minha linha do tempo contraria os dados e cite a linha que mostra isso.\n2. Dê até 3 hipóteses para o sintoma, cada uma com a etapa responsável (rede, leitura do HTML, CSS, script, layout, pintura).\n3. Para cada hipótese, um teste que mude uma coisa só e o resultado esperado se ela estiver certa e se estiver errada.\n4. Diga o que não dá para concluir com esses dados.\n\nRegras: não proponha biblioteca. Não estime ganho em número. Separe comportamento garantido pela especificação de detalhe de um navegador.\nPronto quando: eu souber qual teste rodar primeiro e por quê.",
    },
    challenge:
      "Monte uma página lenta de propósito: script clássico grande no `<head>`, foto sem `width` e `height`, fonte externa e três blocos de texto. Se você ainda não escreve HTML, peça a página à IA e ache cada defeito no código. Sirva a pasta com um servidor local: em arquivo aberto do disco, a rede lenta não age. Desenhe a ordem em que as coisas vão aparecer, grave as abas Network e Performance com rede lenta e compare. Faça três correções, uma por vez, medindo depois de cada uma: `defer` no script, `width` e `height` na foto, fonte do sistema no lugar da externa. Anote também o que piorou, porque uma correção pode revelar outro defeito. Entregue o desenho da previsão, o do que aconteceu, as quatro medições e uma frase por correção dizendo qual etapa ela aliviou.",
    mastery: [
      "Narra o caminho do endereço até a tela e diz o que cada etapa produz.",
      "Prevê a ordem de aparição de uma página simples em rede lenta e confere na aba Network.",
      "Escolhe entre `defer`, `async` e módulo e justifica pelo efeito na leitura do HTML.",
      "Localiza a causa de um salto de layout e corrige reservando espaço.",
    ],
    selfCheck: [
      {
        question:
          "A página fica branca por três segundos em rede lenta e depois aparece inteira. Onde procurar primeiro?",
        answer:
          "No que segura a primeira pintura. Olhe a aba Network em ordem: a resposta do HTML demorou, há uma folha de estilo grande ou de outro domínio, há um script clássico no `<head>`? Se o corpo do HTML vem quase vazio, o conteúdo depende de JavaScript, e a tela só existe depois de baixar e executar tudo. Cada caso tem uma correção diferente, por isso a cascata de rede vem antes do conserto.",
      },
      {
        question: "Por que animar `transform` costuma ser mais suave que animar `width`?",
        answer:
          "Mudar `width` obriga o navegador a recalcular a posição dos vizinhos e repintar a cada quadro, na mesma fila que atende cliques. `transform` move ou escala o resultado já desenhado e muitas vezes fica só na composição, fora da thread principal. Não é garantia: depende do elemento e do que mais está acontecendo. Grave na aba Performance antes de afirmar que melhorou.",
      },
      {
        question:
          "O código-fonte mostra uma estrutura e a aba Elements mostra outra. Quem está certo?",
        answer:
          "Os dois, sobre momentos diferentes. O código-fonte é o texto que o servidor mandou. A aba Elements mostra a árvore atual, depois de o navegador consertar marcação inválida (uma `<div>` dentro de um `<p>` fecha o parágrafo, por exemplo) e de os scripts mexerem nela. A diferença é uma pista: ou o HTML estava errado, ou algum JavaScript mudou a página.",
      },
    ],
  }),
];
