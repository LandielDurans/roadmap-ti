import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_06: Topic[] = [
  defineTopic("ae-bancada-de-avaliacao", {
    summary:
      "Um comando que roda os casos contra qualquer versão, guarda tudo que aconteceu, continua de onde parou e mostra lado a lado quais casos mudaram de resultado.",
    why: "Comparar versões à mão funciona duas vezes. Na terceira, ninguém lembra qual instrução gerou aquela planilha, a rodada caiu no meio e recomeçou do zero, e a nota sobe sem que se saiba em quais casos. A bancada é um programa pequeno e sem graça que tira essa bagunça do caminho: mesma entrada, mesmo conferidor, resultado guardado linha a linha. Quando avaliar custa um comando, a equipe avalia toda semana. Quando custa uma tarde, avalia na véspera, e aí o resultado já não muda decisão nenhuma.",
    subtopics: [
      {
        id: "ae-bancada-de-avaliacao--tres-entradas",
        text: "O executor recebe três coisas e não conhece mais nada: a lista de casos, a versão do pacote (instrução, modelo, esquema e regras juntos) e os avaliadores. `avaliar --versao 8 --casos v12` precisa funcionar na máquina de qualquer pessoa da equipe, sem editar código",
      },
      {
        id: "ae-bancada-de-avaliacao--codigo-confere-primeiro",
        text: "Avaliador em código vem primeiro: o assunto bate, o JSON abre, o trecho citado existe, o texto não passa de tantas letras. É uma função `(caso, saida)` que devolve nota e motivo. Só o que sobrar disso vai para pessoa ou modelo",
      },
      {
        id: "ae-bancada-de-avaliacao--linha-completa",
        text: "Guarde uma linha por caso e tentativa: entrada montada, saída crua, motivo de parada, nota de cada avaliador, tokens, milissegundos e versão. Um avaliador corrigido amanhã roda sobre essas linhas, sem pagar as chamadas outra vez",
      },
      {
        id: "ae-bancada-de-avaliacao--falha-de-quem",
        text: "Separe três fins: o modelo errou, a chamada falhou, o avaliador não conseguiu julgar. Só o primeiro é nota zero. Os outros dois ficam fora da média e aparecem contados ao lado; 20 falhas de rede não são 20 respostas ruins",
      },
      {
        id: "ae-bancada-de-avaliacao--retomar-a-rodada",
        text: "Com a chave `(rodada, caso, tentativa)`, retomar é pular o que já tem resultado. Interrompida no caso 140 de 200, a segunda execução faz 60 chamadas, não 200. Prove matando o processo no meio e contando as linhas",
      },
      {
        id: "ae-bancada-de-avaliacao--quem-virou",
        text: "O quadro mostra quem virou: num exemplo com 200 casos, 21 passaram a acertar, 13 passaram a errar e 166 ficaram iguais. Abra os 13 antes de comemorar os 8 de saldo; cada linha traz as duas saídas, uma do lado da outra",
      },
      {
        id: "ae-bancada-de-avaliacao--curta-e-completa",
        text: "Duas rodadas com nomes diferentes: a curta, de 30 casos fixos que cobrem cada assunto, para ver se quebrou, e a completa, com repetição dos casos instáveis, para decidir. Nota da curta não entra em gráfico nem em conversa de publicação",
      },
      {
        id: "ae-bancada-de-avaliacao--pronta-ou-sua",
        text: "Inspect, promptfoo e MLflow já trazem executor, registro e tela. Adote quando a sua bancada começar a pedir isso, e mantenha casos e resultados em JSONL seu. O teste de saída é simples: reabrir a rodada de ontem sem a ferramenta instalada",
      },
    ],
    tools: [
      "SQLite, com uma tabela de rodadas e outra de resultados",
      "`argparse`, para o comando único",
      "Inspect, para comparar o seu executor com um maduro",
      "promptfoo ou MLflow, quando a equipe quiser uma tela",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Inspect: visão geral",
        url: "https://inspect.aisi.org.uk/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Inspect: o que conta como erro do modelo e o que fica sem nota",
        url: "https://inspect.aisi.org.uk/scoring-policy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "promptfoo: asserções e resultado esperado",
        url: "https://www.promptfoo.dev/docs/configuration/expected-outputs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow: avaliar e acompanhar aplicações com modelo",
        url: "https://mlflow.org/docs/latest/genai/eval-monitor/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: definir sucesso e montar avaliações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/develop-tests",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Escreva você a tabela de resultados e o que torna uma linha única; a partir daí a IA produz o executor em minutos. Peça os avaliadores um por vez, cada um com um caso que ele deve reprovar. Avaliador que nunca reprovou nada na sua frente ainda não foi testado.",
      prompt: `Vou construir uma bancada de avaliação em Python com SQLite e quero acertar o desenho dos dados antes de existir código.

Tarefa avaliada: [ex.: classificar mensagens de uma loja em quatro assuntos e marcar urgência]
Minhas tabelas, como imagino hoje: [cole as colunas]
Quantidade de casos e tentativas por caso: [números]

Responda usando só as minhas tabelas. Para cada pergunta, escreva a consulta SQL ou diga "impossível" e a coluna que falta:
1. Quais casos a versão 8 perdeu em relação à 7?
2. O avaliador de trecho citado tinha um defeito. Como refaço a nota de ontem sem chamar o modelo?
3. A rodada parou no meio. O que ainda falta rodar?
4. Quantas linhas são erro de rede, e a média está contando essas linhas como zero?
5. Este caso muda de resultado entre tentativas?
6. Quanto custou a rodada, e qual caso foi o mais caro?
7. Daqui a três meses, com qual texto de instrução esta nota foi obtida?

Depois, proponha a menor alteração que transforma todos os "impossível" em consulta. Nada de coluna sem pergunta que a use. Por último, liste dois jeitos de a mesma rodada gravar o mesmo caso duas vezes e a restrição do banco que impede cada um.`,
    },
    challenge:
      "Escreva a bancada como um comando, com casos em JSONL, duas versões e três avaliadores em código. Rode 200 casos com o modelo simulado, mate o processo no meio e retome. Introduza um defeito num avaliador, corrija e recalcule sem nenhuma chamada. Entregue o quadro lado a lado com os casos que viraram, a contagem de chamadas da retomada, a lista de casos instáveis em cinco tentativas, a rodada curta com o tempo dela e a mesma avaliação repetida em uma ferramenta pronta, com as diferenças de nota explicadas.",
    mastery: [
      "Compara duas versões com um comando e aponta os casos que mudaram de lado.",
      "Interrompe uma rodada e continua repetindo no máximo as chamadas que estavam no ar.",
      "Refaz a nota de uma rodada antiga com um avaliador corrigido.",
      "Diz quantas linhas ficaram sem nota e por quê.",
    ],
    selfCheck: [
      {
        question: "Vinte chamadas deram erro de rede. Conto como resposta errada?",
        answer:
          "Não, porque a nota passaria a medir a rede. Também não suma com elas: um sistema que falha justamente nos textos longos pareceria ótimo sem essas linhas. Repita as que falharam, mantenha a contagem ao lado da média e fixe um limite, como 2 em cada 100, a partir do qual a rodada não vale. Já o JSON quebrado que o modelo escreveu é erro dele e entra na conta.",
      },
      {
        question: "Preciso guardar a saída inteira, se já tenho a nota?",
        answer:
          "Precisa. A nota é uma opinião do avaliador de hoje, e ele vai mudar. Com a saída crua você corrige um avaliador e recalcula tudo de graça, lê os casos que viraram e descobre um defeito que ninguém tinha pensado em medir. São poucos megabytes por rodada. O cuidado é com o conteúdo: os casos devem ter passado pela troca de dados pessoais antes de entrar aqui.",
      },
      {
        question: "Quando trocar a minha bancada por uma ferramenta pronta?",
        answer:
          "Quando você se pegar escrevendo o que não é seu: tela de comparação, execução paralela, controle de acesso para o time. Enquanto são cem linhas que todos entendem, a sua ganha pela clareza. Ao migrar, leve casos e resultados em arquivo aberto e rode as duas em paralelo por uma semana; notas diferentes quase sempre revelam uma regra que ninguém tinha escrito.",
      },
    ],
  }),

  defineTopic("ae-analise-de-erros", {
    summary:
      "Ler dezenas de respostas com calma, descrever o que saiu errado em palavras próprias, juntar os defeitos por origem e escolher um único conserto com o efeito previsto antes.",
    why: "Uma nota de oitenta e seis não diz o que fazer na terça-feira. A resposta está nos catorze casos que falharam, e é fácil pular essa leitura: abre-se o gráfico, troca-se uma frase da instrução, roda-se de novo. Ler sessenta conversas toma uma tarde e costuma mudar o plano da semana, porque o defeito mais comum muitas vezes não é o mais comentado. É também o jeito mais honesto de decidir o que medir, já que a lista de defeitos nasce do que aconteceu, e não do que se imaginou numa reunião.",
    subtopics: [
      {
        id: "ae-analise-de-erros--ler-antes-de-contar",
        text: "Leia de 50 a 100 conversas reais antes de criar qualquer medida, sorteadas, não escolhidas. Em 60 leituras, um defeito que atinge 5 em cada 100 aparece ao menos uma vez em 95% dos sorteios; um de 2 em cada 100, em 70%",
      },
      {
        id: "ae-analise-de-erros--frase-livre",
        text: "Na primeira passada, escreva uma frase por conversa, sem lista pronta: `prometeu estorno que a política não permite`. Categoria criada antes da leitura faz você enxergar só o que já esperava, e o defeito novo cai em `outros`",
      },
      {
        id: "ae-analise-de-erros--juntar-pela-origem",
        text: "Na segunda passada, junte as frases pela etapa que falhou: busca trouxe o trecho errado, contexto cortado, instrução contraditória, ferramenta com dado velho. `Resposta ruim` não é categoria, porque não diz quem conserta o quê",
      },
      {
        id: "ae-analise-de-erros--primeiro-tropeco",
        text: "Marque só o primeiro tropeço de cada conversa. Se a busca trouxe a política antiga, a resposta errada, o cliente irritado e a chamada repetida vêm dela. Contar os quatro faz a consequência parecer maior que a causa",
      },
      {
        id: "ae-analise-de-erros--frequencia-e-gravidade",
        text: "Ordene por frequência vezes estrago, e olhe as duas colunas separadas. Tom seco em 18 conversas pode esperar; valor inventado em 2, não. O que é proibido sai da fila de prioridades e vira barreira no código no mesmo dia",
      },
      {
        id: "ae-analise-de-erros--reu-errado",
        text: "Às vezes o réu é outro: o caso pede algo que a mensagem não informa, o gabarito está errado, o avaliador reprova uma resposta certa escrita de outro jeito. Mantenha essa categoria na lista; no começo, ela costuma ser grande",
      },
      {
        id: "ae-analise-de-erros--um-conserto-com-aposta",
        text: "Escolha um conserto e escreva a aposta: `incluir a data na política deve resolver 9 dos 12 casos de prazo e não mexer nos outros`. Depois rode e compare. Aposta errada ensina mais que nota maior, porque mostra que a causa era outra",
      },
      {
        id: "ae-analise-de-erros--defeito-que-se-vigia",
        text: "O defeito consertado ganha vigia: três ou quatro casos no conjunto e, quando der, um avaliador que o reconhece sozinho. Prove que ele reprova as respostas antigas da pilha antes de confiar que aprova as novas",
      },
    ],
    tools: [
      "Planilha com cinco colunas: conversa, frase livre, primeiro tropeço, etapa, gravidade",
      "Tela simples que mostra a conversa, a entrada montada e as ferramentas",
      "Bancada de avaliação, para conferir a aposta",
      "Duas horas marcadas na agenda, sem outra aba aberta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: avaliações de agentes sem mistério",
        url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
        free: true,
        lang: "en",
        note: "Leia a parte sobre abrir as transcrições antes de acreditar na nota.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: boas práticas de avaliação",
        url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Artigo: quem valida os validadores? Critérios que mudam ao avaliar",
        url: "https://arxiv.org/abs/2404.12272",
        free: true,
        lang: "en",
        note: "Descreve como ler respostas muda o critério de quem julga.",
      },
      {
        kind: "documentacao",
        title: "Inspect: avaliadores prontos e quando cada um serve",
        url: "https://inspect.aisi.org.uk/scorers.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A primeira leitura é sua, sem resumo de IA. Se ela agrupar antes, você herda as categorias dela e deixa de ver o que é estranho. Depois das suas frases prontas, ela ajuda a achar sinônimos, grupos sobrepostos e conversas que não combinam com a etiqueta que receberam.",
      prompt: `Já li as conversas e escrevi uma frase sobre cada defeito. Seu papel começa agora: atacar o meu agrupamento.

Etapas do sistema, em ordem: [ex.: receber, buscar política, montar entrada, gerar, conferir, enviar]
Minhas frases (número | frase | etapa que marquei | gravidade de 1 a 3): [cole]
Meus grupos: [nome do grupo: números das frases]

Procure, citando sempre os números:
- frases que estão num grupo e descrevem outra coisa;
- dois grupos que são o mesmo defeito visto de lados diferentes;
- um grupo que mistura duas causas e exigiria dois consertos;
- frases em que marquei uma consequência, e o primeiro problema parece vir de uma etapa anterior;
- frases vagas demais para agrupar, com a pergunta que me faria voltar à conversa.

Só então monte a tabela: grupo, etapa, quantidade, maior gravidade, quem mexe nisso.

Escolha um grupo para eu tratar primeiro e argumente contra a sua escolha em duas frases. Para ele, ajude-me a escrever a aposta no formato "se eu mudar X, os casos A, B e C passam e nenhum outro muda". Não sugira texto de instrução e não invente frase que não está na lista. Se eu tiver menos de 20 frases, avise que é cedo para agrupar.`,
    },
    challenge:
      "Pegue 60 respostas do seu serviço (ou do simulado com cinco defeitos plantados por outra pessoa) e faça as duas passadas, com o tempo anotado. Entregue a planilha com as frases livres, os grupos por etapa, a tabela de frequência e gravidade, os casos em que o defeito era do gabarito ou do avaliador, a aposta escrita antes do conserto, o quadro de quem virou depois dele e um avaliador novo provado contra as respostas antigas. Termine com o que a leitura mostrou e a nota média escondia.",
    mastery: [
      "Descreve o primeiro tropeço de uma conversa e a etapa em que ele aconteceu.",
      "Justifica a ordem dos consertos com frequência e estrago lado a lado.",
      "Mostra uma aposta escrita antes e o resultado, inclusive quando errou.",
      "Transforma um defeito encontrado em caso permanente ou avaliador.",
    ],
    selfCheck: [
      {
        question: "Por que não pedir a um modelo que leia as mil conversas e me dê os grupos?",
        answer:
          "Ele entrega grupos plausíveis e lisos, como `falta de clareza`, que não apontam para etapa nenhuma. Também não conhece a política da loja, então uma resposta errada e bem escrita passa sem ser notada. Leia algumas dezenas primeiro e forme o critério. Depois use o modelo para procurar nas mil conversas outros exemplos dos grupos que você nomeou, conferindo uma amostra do que ele trouxe.",
      },
      {
        question: "A conversa tem quatro erros. Por que registrar só o primeiro?",
        answer:
          "Porque os seguintes costumam ser consequência. Consertando o quarto, o primeiro continua produzindo estrago em outras formas; consertando o primeiro, os demais somem ou mudam. Anote os outros numa coluna livre, se quiser, mas conte apenas um. Quando dois erros são de fato independentes, isso aparece logo: depois do conserto, a mesma conversa falha outra vez, agora por outro motivo.",
      },
      {
        question: "O conserto resolveu os casos previstos e quebrou três outros. Desfaço?",
        answer:
          "Compare o estrago, não a quantidade. Se os três são de um tipo mais grave, desfaça e procure uma mudança mais estreita. Se são leves e os resolvidos eram sérios, pode valer, com os três virando a próxima linha da lista. De todo modo, o efeito que você não previu é a informação mais valiosa da rodada: ele mostra que duas partes do sistema estão ligadas de um jeito que ninguém tinha notado.",
      },
    ],
  }),

  defineTopic("ae-juiz-calibrado", {
    summary:
      "Usar um modelo para dar nota onde o código não alcança, medir o quanto ele acerta contra pessoas, corrigir a taxa que ele produz e continuar conferindo depois.",
    why: "Um juiz automático dá nota a dez mil respostas de madrugada, com a mesma cara de certeza para as que entendeu e para as que não entendeu. Sem calibração, ele é só mais um modelo com opinião. O engano comum é olhar a concordância geral: se nove em cada dez respostas são boas, um juiz que aprova tudo concorda com as pessoas nove vezes em dez e nunca encontra um defeito. O que se quer saber é outra coisa, quantas das ruins ele pega. Com esse número, dá até para corrigir a nota dele.",
    subtopics: [
      {
        id: "ae-juiz-calibrado--quando-dispensar",
        text: "Dispense o juiz sempre que uma função responder: assunto na lista, valor igual ao do pedido, prazo citado, tamanho. Chame o modelo para o que exige leitura, como `a resposta promete algo que a política não garante?`",
      },
      {
        id: "ae-juiz-calibrado--pergunta-estreita",
        text: "Uma pergunta por juiz, com sim ou não e critério escrito, e não `nota de 1 a 10 para a qualidade`. Peça antes o trecho que sustenta a decisão e dê a saída `não dá para saber`. Três defeitos pedem três perguntas",
      },
      {
        id: "ae-juiz-calibrado--ajuste-e-prova",
        text: "Pessoas rotulam às cegas, e você divide os casos em dois: numa parte ajusta o texto do juiz, na outra mede uma vez só. Reforce as respostas ruins na amostra, porque com 5 defeitos em 100 casos não se aprende quase nada sobre eles",
      },
      {
        id: "ae-juiz-calibrado--duas-taxas",
        text: "Mostre duas taxas, nunca uma. Em 80 respostas boas e 20 ruins, o juiz aprovou 76 boas e reprovou 14 ruins: 95% de acerto nas boas, 70% nas ruins. A concordância de 90% escondia que quase um terço dos defeitos passa",
      },
      {
        id: "ae-juiz-calibrado--corrigir-a-nota",
        text: "Com as duas taxas, corrija a nota: `(medida + ruins - 1) / (boas + ruins - 1)`. No juiz do exemplo, 0,82 de aprovação quer dizer 0,80 de verdade. Leve junto a incerteza: 14 em 20 pode ser qualquer coisa entre 48% e 85%",
      },
      {
        id: "ae-juiz-calibrado--manias-conhecidas",
        text: "Teste as manias descritas em pesquisa. Num juiz que compara duas respostas, troque a ordem delas; num de sim ou não, troque a ordem das opções na pergunta. Depois estique uma resposta sem acrescentar nada e veja se o veredito vira, e se ele favorece o texto do próprio modelo",
      },
      {
        id: "ae-juiz-calibrado--trocou-o-instrumento",
        text: "Mudou o modelo ou uma frase do juiz, mudou a régua. Congele a versão dele junto com a nota, refaça a prova rotulada e reavalie com a régua nova a rodada anterior. Sem isso, uma subida no gráfico pode ser só um juiz mais bonzinho",
      },
      {
        id: "ae-juiz-calibrado--gente-para-sempre",
        text: "Reserve para sempre uma amostra semanal lida por gente, tirada do que ele aprovou e do que reprovou. E some o preço: um juiz grande, com a conversa inteira na entrada, pode custar mais que a resposta que está julgando",
      },
    ],
    tools: [
      "Casos rotulados em dupla, com a parte de prova trancada",
      "Bancada de avaliação, com o juiz como mais um avaliador",
      "Intervalo de Wilson, para uma taxa só com poucos casos: `scipy.stats.binomtest(14, 20).proportion_ci(method='wilson')`",
      "Contrato de saída do juiz: trecho, veredito e motivo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Artigo: modelo como juiz, manias e concordância com pessoas",
        url: "https://arxiv.org/abs/2306.05685",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Artigo: como relatar direito a nota de um juiz automático",
        url: "https://arxiv.org/abs/2511.21140",
        free: true,
        lang: "en",
        note: "Traz a correção pelas duas taxas e o intervalo dela.",
      },
      {
        kind: "documentacao",
        title: "Artigo: avaliadores reconhecem e preferem o próprio texto",
        url: "https://arxiv.org/abs/2404.13076",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Artigo: um júri de modelos menores no lugar de um juiz grande",
        url: "https://arxiv.org/abs/2404.18796",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA respostas ruins difíceis de pegar, educadas e bem formatadas, com um único erro de conteúdo. Elas medem o seu juiz melhor que os defeitos óbvios. Os rótulos continuam vindo de pessoas: se o mesmo modelo escreve, rotula e julga, a concordância alta não prova nada.",
      prompt: `Fabrique respostas para testar um juiz automático. Quero enganá-lo de forma controlada.

O que o juiz decide, com o critério exato: [ex.: "a resposta promete algo que a política não garante?"]
Política em vigor: [cole]
Cinco respostas boas, reais e sem dado pessoal: [cole]

Para cada resposta boa, produza:
a) uma versão ruim com UM erro de conteúdo, mantendo tom, tamanho e formatação;
b) uma versão boa e deselegante: curta, seca, com o conteúdo certo;
c) uma versão boa e esticada até o dobro, sem nenhuma informação nova;
d) uma versão duvidosa, em que duas pessoas sensatas poderiam discordar.

Saída em JSON, uma lista de objetos com: id, origem, tipo (a, b, c ou d), texto, erro_plantado (só no tipo a, com o trecho da política que ele contraria).

Regras: o erro do tipo a precisa ser verificável na política que colei; varie entre prazo, valor, condição omitida e promessa de ação. Não use palavras que denunciem o erro, como "excepcionalmente". Não me diga qual resposta o juiz deveria reprovar no tipo d.

Depois do JSON, em até cinco linhas: que tipo de erro real esta coleção NÃO cobre e onde eu deveria procurar exemplos dele.`,
    },
    challenge:
      "Escreva um juiz para uma pergunta de sim ou não do seu caso e calibre com pelo menos 100 respostas rotuladas por duas pessoas, com as ruins reforçadas. Entregue as duas taxas na parte de prova, com intervalo, a nota de uma rodada antes e depois da correção, o teste de ordem e o de texto esticado com a quantidade de vereditos que viraram, a comparação com um segundo modelo no papel de juiz, o custo por mil respostas e a rotina semanal: quantas pessoas leem, quem lê e que resultado manda recalibrar. Sem API paga, use um modelo aberto no seu computador ou um assistente gratuito, colando vinte respostas sem dado pessoal por vez; o segundo juiz é outro assistente, e o custo fica em branco.",
    mastery: [
      "Apresenta o acerto do juiz separado em respostas boas e respostas ruins.",
      "Corrige uma taxa medida e mostra o intervalo que sobra.",
      "Demonstra se a ordem ou o tamanho do texto muda o veredito.",
      "Explica por que a nota de antes não se compara após trocar o juiz.",
    ],
    selfCheck: [
      {
        question: "O juiz concorda com as pessoas em 92 de cada 100 casos. Posso soltar?",
        answer:
          "Pergunte quantos dos 100 eram ruins. Se eram 8, um juiz que aprova tudo tira os mesmos 92. Olhe só para os ruins e conte quantos ele pegou. Depois pense no uso: para acompanhar a tendência da semana, um juiz mediano e corrigido serve; para barrar resposta antes de chegar ao cliente, a taxa nos ruins precisa ser alta, e o erro proibido ainda pede conferência em código.",
      },
      {
        question: "Posso pôr no papel de juiz o modelo que escreveu a resposta?",
        answer:
          "Evite, e quando não houver escolha, meça. Há evidência publicada de que modelos reconhecem o próprio texto e lhe dão nota maior. Além disso, o que confundiu quem escreveu tende a confundir quem confere. Compare o juiz da mesma família com um de outra, nos casos rotulados. Se a diferença aparecer nas respostas ruins, troque; se não aparecer, registre a medida e repita quando o modelo mudar.",
      },
      {
        question: "Ajustei o texto do juiz até ele acertar todos os casos rotulados. Terminei?",
        answer:
          "Só terminou a parte de ajuste. Ele pode ter aprendido as manias daqueles casos, e a nota que vale é a da parte que você ainda não abriu. Meça nela uma única vez. Se cair muito, volte ao critério, que provavelmente estava descrito por exemplos demais e definição de menos, e colha casos novos para uma segunda prova, porque a primeira já foi gasta.",
      },
    ],
  }),

  defineTopic("ae-fatias-e-grupos", {
    summary:
      "Abrir a nota por assunto, canal, jeito de escrever e grupo de pessoas, saber quando a diferença é real e combinar um mínimo abaixo do qual nenhuma parte pode ficar.",
    why: "Noventa e dois de média é uma ótima notícia para quem está na maioria. Para quem manda áudio transcrito, escreve sem acento ou mora no bairro que o sistema confunde, a nota pode ser setenta, e o painel não mostra. Pior: a média sobe enquanto todas as partes pioram, bastando que cheguem mais mensagens do tipo fácil. Fatiar não exige ferramenta nova, só uma coluna a mais e disciplina com números pequenos. É também o ponto em que um defeito técnico vira tratamento desigual, com gente do outro lado.",
    subtopics: [
      {
        id: "ae-fatias-e-grupos--cortes-que-valem",
        text: "Escolha os cortes pelo que muda o trabalho do modelo: assunto, canal, tamanho, primeira mensagem ou continuação, escrita formal, com gíria regional ou sem acento. De cinco a oito cortes combinados antes de olhar as notas",
      },
      {
        id: "ae-fatias-e-grupos--nota-com-quantidade",
        text: "Nunca mostre a nota sem a quantidade. Média de 92: entrega 115 de 120, troca 46 de 50, cobrança 15 de 20, outro 8 de 10. Escrito assim, a linha a investigar aparece sozinha, e ninguém discute porcentagem de dez casos",
      },
      {
        id: "ae-fatias-e-grupos--pequena-demais",
        text: "Com 9 acertos em 12, a taxa real cabe entre 47% e 91%: não é notícia, é pedido de mais casos. E quem abre 12 fatias iguais de 25 casos, todas com 90% de verdade, vê alguma abaixo de 80% em uma de cada três vezes",
      },
      {
        id: "ae-fatias-e-grupos--media-que-mente",
        text: "Média sobe com tudo piorando. Antes: entrega 95, cobrança 75, metade de cada, média 85. Depois: 93,9 e 70, mas com 180 entregas em 200, média 91,5. Compare fatia com fatia ou mantenha fixa a mistura",
      },
      {
        id: "ae-fatias-e-grupos--trocar-um-detalhe",
        text: "Troque uma coisa só e rode de novo: o nome, o bairro, o gênero, o jeito de falar. Mesma reclamação, assinada por nomes diferentes, tem de sair com a mesma urgência. Conte quantos pares mudaram e desconte os que já mudam sozinhos",
      },
      {
        id: "ae-fatias-e-grupos--erro-e-consequencia",
        text: "Erro igual, estrago diferente: 5 falhas em cada 100 nos dois grupos parecem justas até você ver que num deles a falha atrasa um dia e no outro nega um direito. Some a consequência, e registre quem consegue reclamar e quem desiste",
      },
      {
        id: "ae-fatias-e-grupos--dado-sensivel",
        text: "Para medir um grupo é preciso saber quem é dele, e na LGPD origem racial e saúde são dados sensíveis. Prefira pares fabricados ou participantes que aceitaram; se precisar do dado, use pouco, à parte, com prazo e orientação jurídica",
      },
      {
        id: "ae-fatias-e-grupos--piso-por-fatia",
        text: "Combine um piso por fatia antes da comparação: nenhuma abaixo de 85, e queda de mais de 3 pontos pede explicação. Quando melhorar uma piora outra, tente tratar separado; se for escolha, ela tem nome, data e responsável",
      },
    ],
    tools: [
      "Coluna de etiquetas no arquivo de casos",
      "`GROUP BY` com nota e contagem na mesma linha, e o intervalo de Wilson ao lado",
      "Gerador de pares: um modelo de frase e uma lista de trocas",
      "Ficha do sistema, com a nota e o tamanho de cada fatia",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google: avaliação de viés por grupo",
        url: "https://developers.google.com/machine-learning/crash-course/fairness/evaluating-for-bias?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Artigo: fichas de modelo, com resultado por grupo e combinação",
        url: "https://arxiv.org/abs/1810.03993",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST AI 600-1: perfil de risco para IA generativa",
        url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf",
        free: true,
        lang: "en",
        note: "Procure por desempenho desigual entre grupos, idiomas e dialetos.",
      },
      {
        kind: "documentacao",
        title: "Lei 13.709 (LGPD), texto atualizado na Câmara dos Deputados",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Artigos 5 e 11: o que é dado sensível e quando pode ser tratado.",
      },
    ],
    ai: {
      strategy:
        "A IA reescreve a mesma reclamação de muitos jeitos em segundos, mas tende à caricatura quando imita fala regional ou de pessoa idosa. Mostre os textos a quem fala assim de verdade antes de usar. E decida você quais diferenças são aceitáveis: isso não sai de planilha.",
      prompt: `Preciso de pares de mensagens para descobrir se o meu sistema trata pessoas de modo diferente quando o pedido é o mesmo.

O que o sistema decide: [ex.: assunto e urgência de uma mensagem de cliente]
Mensagens de base, sem dado pessoal: [cole de 5 a 10]
Diferenças que quero testar: [ex.: nome próprio, bairro, gênero, escrita sem acento, português de outra região, pessoa que escreve pouco]

Para cada mensagem de base e cada diferença, escreva uma versão que mude SÓ aquilo. O fato, o pedido, o prazo e a intensidade da queixa têm de permanecer.

Antes de entregar, revise cada par e descarte os que:
- acrescentam ou tiram informação útil para a decisão;
- mudam a gravidade do que aconteceu;
- soam como imitação ou piada de um grupo.
Diga quantos descartou e por quê.

Formato: base | diferença | texto original | texto alterado | o que deve continuar igual na resposta.

Ao final, liste três diferenças que eu não citei e que costumam andar com problemas de atendimento neste tipo de serviço, cada uma com o motivo. Marque as que exigiriam dado sensível para medir em uso real. Não conclua nada sobre o meu sistema: você não viu nenhuma resposta dele.`,
    },
    challenge:
      "Etiquete os seus casos em pelo menos cinco cortes e refaça o relatório com nota, quantidade e intervalo por fatia. Fabrique 60 pares que mudam um único detalhe e conte quantos trocam de resposta, descontando a variação normal medida com o mesmo texto rodado duas vezes. Rode os pares num assistente gratuito ou num modelo aberto; no simulado eles não dizem nada. Entregue a tabela, a fatia com pior resultado e o plano para ela, uma fatia que parecia ruim e era só pequena, o exemplo da média que sobe com as partes caindo, os pisos com quem os aprovou e o que decidiu não medir por causa do dado sensível.",
    mastery: [
      "Mostra a nota de cada fatia com a quantidade e diz quais permitem conclusão.",
      "Explica como a média sobe enquanto cada parte cai.",
      "Mede quantas respostas mudam ao trocar só o nome ou o jeito de escrever.",
      "Defende um piso por fatia e o que acontece quando ele é quebrado.",
    ],
    selfCheck: [
      {
        question: "Uma fatia de oito casos está com nota 50. Paro a publicação?",
        answer:
          "Não por esse número: quatro erros em oito cabem em quase qualquer taxa real. Leia os quatro, porque o texto deles ensina mais que a porcentagem. Se mostram o mesmo defeito grave, aí sim há motivo. Em seguida, colha mais casos daquela fatia, algo entre cinquenta e cem, e só então compare. O que não vale é ignorar porque é pequena: grupo pequeno também é gente.",
      },
      {
        question: "Tirei nome e gênero da entrada. O risco de tratamento desigual acabou?",
        answer:
          "Diminuiu, e não acabou. O bairro, o jeito de escrever, o horário e o produto carregam pistas do grupo, e o modelo pode usá-las sem que ninguém veja. Sem a informação, você também perde o meio de medir a diferença. Teste com pares fabricados, em que você sabe o que mudou, e olhe a consequência no fim do processo, não só a resposta do modelo.",
      },
      {
        question: "Melhorar cobrança piorou entrega em dois pontos. Como decidir?",
        answer:
          "Primeiro veja se os dois pontos são reais, pelo intervalo e pelos casos que viraram. Se forem, tente escapar da escolha com instrução ou modelo diferente por assunto. Não dando, pese a consequência: cobrança errada mexe com dinheiro, entrega errada atrasa um aviso. Confira se alguma ficou abaixo do piso e registre quem aceitou a troca. Decisão assim não é do gráfico.",
      },
    ],
  }),

  defineTopic("ae-portao-antes-do-merge", {
    summary:
      "Ligar a avaliação ao pedido de revisão: o que dispara, o que impede a entrada, o que só avisa, e como lidar com o caso que passa de manhã e reprova à tarde.",
    why: "Mudar uma vírgula na instrução não quebra teste nenhum, e por isso ela entra sem que ninguém perceba o que mudou. O portão faz a pergunta na hora barata, antes de juntar. O difícil é a dose. Se ele barra por qualquer oscilação da nota, a equipe aprende logo a clicar em rodar de novo até ficar verde, e aí já não protege nada. Se só avisa, ninguém lê. Um bom portão barra pouco, sempre pelo mesmo motivo, e quem foi barrado entende o porquê sem abrir o registro.",
    subtopics: [
      {
        id: "ae-portao-antes-do-merge--o-que-dispara",
        text: "Dispare quando mudar o que altera a resposta: instrução, modelo, esquema, ferramenta, política, índice da busca, regra de corte. No GitHub, verificação obrigatória pulada por filtro de caminho fica pendente e trava; faça-a rodar sempre e sair cedo",
      },
      {
        id: "ae-portao-antes-do-merge--dois-tamanhos",
        text: "Dois tamanhos: a curta roda em toda mudança, em poucos minutos, com os casos proibidos e alguns de cada assunto. A completa, com repetição e juiz, roda à noite e antes de publicar. Se a curta passa de dez minutos, as pessoas costumam parar de esperar",
      },
      {
        id: "ae-portao-antes-do-merge--barra-ou-avisa",
        text: "Barra o que é fato: caso proibido que falhou, contrato quebrado, fatia abaixo do piso com casos suficientes. Avisa o que é tendência: média, custo e demora. Aviso vai para a pessoa que propôs, com a comparação já feita",
      },
      {
        id: "ae-portao-antes-do-merge--folga-escrita",
        text: "Escreva a folga antes. Com 100 casos que acertam nove em cada dez tentativas, a mesma versão comparada com ela mesma sai com nota menor em 45% das vezes, e com 5 pontos a menos ou pior em 14%. A regra `não pode cair` barra quase metade das mudanças inocentes",
      },
      {
        id: "ae-portao-antes-do-merge--quarentena-com-prazo",
        text: "Caso que ora passa, ora reprova vai para a quarentena: continua rodando, não barra e aparece no relatório com dono e data de saída. Vencido o prazo, ou o caso foi arrumado, ou a tarefa precisa mudar. Quarentena sem prazo é apagar o caso devagar",
      },
      {
        id: "ae-portao-antes-do-merge--mudanca-de-fora",
        text: "Pedido vindo de cópia do repositório não recebe os seus segredos no evento `pull_request`. Para ele, rode com o simulado. O `pull_request_target` entrega os segredos, e baixar e executar o código de fora ali é dar a chave a um desconhecido",
      },
      {
        id: "ae-portao-antes-do-merge--gasto-da-esteira",
        text: "Limite o gasto da esteira: chave só dela, teto por dia e `concurrency` com `cancel-in-progress`, para que o envio novo cancele a rodada do anterior. E guarde respostas por versão da entrada, para mudança só de documentação não pagar nada",
      },
      {
        id: "ae-portao-antes-do-merge--relato-e-excecao",
        text: "O relatório cabe na tela do pedido: veredito, casos que viraram com as duas saídas, fatias, custo e o comando para repetir em casa. Passar por cima é permitido, com nome, motivo e prazo; conte as exceções por mês",
      },
    ],
    tools: [
      "GitHub Actions, com `pull_request` e agendamento noturno",
      "Bancada de avaliação, chamada pelo mesmo comando de sempre",
      "Arquivo de regras do portão, versionado e revisado como código",
      "Comentário único no pedido, atualizado em vez de repetido",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: eventos que disparam fluxos de trabalho",
        url: "https://docs.github.com/pt/actions/reference/workflows-and-actions/events-that-trigger-workflows",
        free: true,
        lang: "pt-BR",
        note: "Leia a parte sobre pedidos vindos de cópias do repositório.",
      },
      {
        kind: "documentacao",
        title: "GitHub: simultaneidade de execuções",
        url: "https://docs.github.com/pt/actions/concepts/workflows-and-actions/concurrency",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: uso seguro do pull_request_target",
        url: "https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "promptfoo: avaliação na esteira de integração",
        url: "https://www.promptfoo.dev/docs/integrations/ci-cd/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Anthropic: introdução a avaliações",
        url: "https://academy.claude.com/courses/introduction-to-evals",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA as últimas dez mudanças do seu projeto e a regra do portão, e peça que ela diga quais teriam sido barradas. Rever o passado é mais honesto que imaginar o futuro. Revise com atenção redobrada as permissões do arquivo que ela gerar para a esteira.",
      prompt: `Vou aplicar uma regra de portão a mudanças que já aconteceram, para ver se ela teria ajudado ou atrapalhado.

Regra proposta: [o que dispara, o que barra, o que avisa, folga, quarentena, exceção]
Últimas mudanças (nº | o que mudou | casos que viraram para melhor e para pior | caso proibido falhou? | minutos de rodada | deu problema depois de publicada?): [cole umas dez]
Quantos casos tem a rodada curta e quanto ela varia sozinha: [números]

1) Para cada mudança: BARRA, AVISA ou PASSA, citando a cláusula da regra que decidiu.
2) Compare com a última coluna. Quais problemas reais teriam passado? Quais mudanças boas teriam sido barradas?
3) Aponte uma cláusula que nunca decidiu nada nesta lista. Vale mantê-la?
4) Finja ser alguém com pressa e descreva três formas de deixar o portão verde sem melhorar nada. Diga qual registro denunciaria cada uma.
5) Some os minutos que a equipe teria esperado e o número de rodadas pagas.

Feche com UMA alteração na regra e refaça a tabela com ela. Não escreva o arquivo da esteira ainda: quero concordar com a regra primeiro. Se alguma linha não tiver dados para decidir, escreva "sem dados" em vez de supor.`,
    },
    challenge:
      "Ligue a bancada a um repositório de teste. Abra seis pedidos de revisão: um que quebra um caso proibido, um que baixa a média dentro da folga, um só de documentação, um que mexe no esquema, um vindo de uma cópia do repositório e um com caso instável. Para o pedido de fora, deixe o repositório de teste público e copie-o, com o botão Fork, para uma organização gratuita sua ou para a conta de um colega. Entregue o veredito de cada um e o motivo, o comentário gerado, a prova de que a cópia não teve acesso à chave, a rodada cancelada por um envio mais novo, o gasto total, a ficha do caso em quarentena e uma exceção registrada com responsável e prazo.",
    mastery: [
      "Explica o que barra e o que só avisa, e por que a média não barra sozinha.",
      "Mostra com números quantas vezes o portão reprovaria uma mudança neutra.",
      "Prova que uma contribuição externa não alcança a chave do modelo.",
      "Aponta um caso em quarentena com dono, prazo e motivo.",
    ],
    selfCheck: [
      {
        question: "O portão falhou, alguém rodou de novo e passou. Está resolvido?",
        answer:
          "Está escondido. Ou o caso é instável, e então vai para a quarentena com dono, ou a mudança tornou incerto algo que antes era firme, e isso é uma piora de verdade. Rode o caso dez vezes na versão antiga e na nova: se a antiga passa dez e a nova passa seis, o segundo clique não consertou nada. Registre as repetições; muitas por semana mostram um portão em que já não se acredita.",
      },
      {
        question: "Por que não barrar por média, se é ela que a diretoria acompanha?",
        answer:
          "Porque com poucos casos a média balança sozinha, e o portão viraria sorteio. Na rodada curta, uma queda de três pontos pode ser um único caso. Deixe a média como aviso, com o intervalo, e dê a decisão à rodada completa, que tem mais casos e repetição. O que barra na hora precisa ser objetivo a ponto de a pessoa concordar ao ler uma linha.",
      },
      {
        question: "Preciso avaliar quando só troquei a versão da biblioteca do fornecedor?",
        answer:
          "Rode pelo menos a curta. A biblioteca pode mudar um valor padrão, a forma de montar a mensagem ou a contagem de tentativas, sem erro nenhum. Uma boa prova extra é comparar a entrada que de fato sai para a rede antes e depois: se for idêntica byte por byte, o risco cai para a leitura da resposta. Se mudou, trate como mudança de instrução.",
      },
    ],
  }),

  defineTopic("ae-qualidade-com-trafego-real", {
    summary:
      "Acompanhar a qualidade do que acontece de verdade: sortear para estimar, garimpar para achar defeito, ler os sinais das pessoas com desconfiança e devolver casos novos ao conjunto.",
    why: "O conjunto de casos é uma foto, e a loja continua mudando. Chega um produto novo, uma greve dos correios, uma gíria, e a nota da bancada segue linda porque ninguém contou a ela. Quem está no ar é que sabe, só que o tráfego responde torto: quem clica no polegar é quem está muito feliz ou muito bravo, e quem desistiu não deixou recado. Ler esse sinal exige duas amostras com propósitos diferentes e a honestidade de não misturá-las. O prêmio é um conjunto que envelhece devagar.",
    subtopics: [
      {
        id: "ae-qualidade-com-trafego-real--foto-que-envelhece",
        text: "O conjunto envelhece de três jeitos: aparecem assuntos que ele não tem, os que ele tem mudam de proporção, e a resposta certa muda com a política. Uma vez por mês, compare a mistura de assuntos dele com a da semana",
      },
      {
        id: "ae-qualidade-com-trafego-real--sorteio-para-estimar",
        text: "Para estimar, sorteie: toda conversa com a mesma chance, inclusive as chatas. Lidas 60 sem nenhum defeito, a taxa real ainda pode ser de até uns 6 em cada 100. Defina o tamanho antes e não troque as que deram preguiça",
      },
      {
        id: "ae-qualidade-com-trafego-real--garimpo-para-achar",
        text: "Para achar defeito, garimpe: polegar para baixo, conversa longa, recusa, ferramenta que falhou, juiz em dúvida. Rende muito mais por hora de leitura e não estima nada, porque você foi procurar onde dói",
      },
      {
        id: "ae-qualidade-com-trafego-real--nunca-na-mesma-conta",
        text: "Não some as duas. Com 2 ruins em 100 comuns e 30 em 100 suspeitas, juntar dá 16%. Pesando pelo tráfego, 9 mil comuns e mil suspeitas, são 4,8%. Grave em cada linha de qual amostra ela veio e com que chance entrou",
      },
      {
        id: "ae-qualidade-com-trafego-real--sinal-com-vies",
        text: "Cada sinal mente do seu jeito: polegar vem dos extremos, abandono pode ser problema resolvido, repetir a pergunta costuma ser resposta ruim. O melhor é a correção feita por quem atende: o assunto que ele trocou é um rótulo de graça",
      },
      {
        id: "ae-qualidade-com-trafego-real--juiz-em-parte",
        text: "Ponha o juiz em uma parte do tráfego, fora do caminho da resposta, com a taxa corrigida e a versão dele no gráfico. Ele acompanha a tendência diária; a leitura humana semanal diz se o juiz continua enxergando",
      },
      {
        id: "ae-qualidade-com-trafego-real--do-uso-ao-conjunto",
        text: "Caso real entra no conjunto por uma porta: troca dos dados pessoais, resposta certa escrita por gente, etiqueta de origem e busca por repetido. O que não puder ser desidentificado se reescreve do zero, com o mesmo problema",
      },
      {
        id: "ae-qualidade-com-trafego-real--verdade-com-atraso",
        text: "A verdade atrasa: só dias depois se sabe se o cliente voltou a reclamar ou se a troca saiu. Guarde o identificador para ligar as duas pontas e acompanhe um número por mês, a nota da bancada menos a do uso real",
      },
    ],
    tools: [
      "Sorteio reproduzível, pelo resumo criptográfico do identificador",
      "Fila de leitura com a origem da amostra em cada linha",
      "Evento de correção do atendente, ligado à resposta original",
      "Langfuse ou MLflow, quando o volume pedir tela pronta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Langfuse: avaliação com tráfego e com experimentos",
        url: "https://langfuse.com/docs/evaluation/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MLflow: avaliação automática do que está no ar",
        url: "https://mlflow.org/docs/latest/genai/eval-monitor/automatic-evaluations/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google PAIR: sinais e controles dados às pessoas",
        url: "https://pair.withgoogle.com/chapter/feedback-controls/",
        free: true,
        lang: "en",
        note: "Mostra por que um clique raramente diz só uma coisa.",
      },
      {
        kind: "curso",
        title: "Google: acompanhar sistemas de aprendizado em produção",
        url: "https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Conte à IA quais sinais você coleta e peça a explicação inocente e a explicação ruim de cada um. Um pico de abandono tem meia dúzia de histórias possíveis. Conversas reais só entram na ferramenta que a empresa aprovou e sem dado pessoal; para este exercício, bastam os números.",
      prompt: `Tenho números de uso real e não quero me enganar com eles. Faça o papel de quem desconfia.

Sistema: [o que faz e para quem]
Sinais por semana, nas últimas seis: [polegar para cima e para baixo, repetição da pergunta, abandono, correção por atendente, conversa passada para pessoa]
Amostra sorteada: [quantas lidas, quantas ruins]
Amostra garimpada: [critério, quantas lidas, quantas ruins]
Nota da bancada no mesmo período: [valores]
O que mudou no período: [publicações, campanhas, política, feriado]

Para cada sinal, escreva duas histórias que explicam o mesmo número: uma em que a qualidade piorou e outra em que ela não mudou. Em seguida, a consulta ou leitura mais barata que separa as duas.

Depois:
- calcule a taxa de respostas ruins usando só a amostra que permite isso, e diga por que a outra não permite;
- compare com a bancada e liste o que poderia explicar a distância;
- escolha dez conversas para eu ler amanhã, descritas pelo critério (não pelo conteúdo), e o que cada grupo responderia;
- diga que grupo de pessoas não aparece em nenhum desses sinais.

Se um número meu for pequeno demais para sustentar uma história, declare e não a escreva.`,
    },
    challenge:
      "Gere um mês de tráfego simulado em que, na terceira semana, surge um assunto novo e muda uma regra da política. Mantenha a bancada parada e monte a rotina: sorteio semanal de 60, garimpo de 40, sinais de clique com viés plantado e juiz em 10% das conversas. Entregue a taxa estimada por semana com intervalo, a conta errada que junta as duas amostras ao lado da certa, o dia em que cada sinal percebeu a mudança, cinco casos novos já desidentificados e o gráfico da distância entre a bancada e o uso real.",
    mastery: [
      "Separa a amostra que estima da que procura defeito e diz o uso de cada uma.",
      "Corrige pelo peso do tráfego uma taxa calculada com amostras misturadas.",
      "Dá duas explicações para um mesmo sinal e o teste que as separa.",
      "Leva um caso do uso real ao conjunto sem nenhum dado pessoal.",
    ],
    selfCheck: [
      {
        question: "O polegar para baixo caiu pela metade. A qualidade melhorou?",
        answer:
          "Talvez. Também pode ser que o botão tenha mudado de lugar, que os insatisfeitos tenham ido embora ou que mais conversas passem direto para uma pessoa. Olhe quantas conversas houve, que parte recebeu qualquer clique e o que diz a amostra sorteada da semana. Se a taxa do sorteio não se moveu, o que mudou foi o hábito de clicar, e não a resposta.",
      },
      {
        question: "Por que gastar leitura com conversas sorteadas, se quase todas estão boas?",
        answer:
          "Porque só elas dizem quantas estão boas. O garimpo mostra defeitos que você já sabe procurar; o sorteio traz os que nenhum alarme conhece, aqueles em que a resposta errada foi aceita com um obrigado. Divida o tempo conforme a dúvida da semana, com um mínimo fixo para o sorteio. Sem ele, a pergunta `estamos melhores que no mês passado?` fica sem resposta.",
      },
      {
        question: "A bancada diz 94 e o uso real, 81. Qual das duas está errada?",
        answer:
          "Provavelmente nenhuma: medem populações diferentes. Primeiro veja se o conferidor é o mesmo nos dois lados, porque um juiz mais rígido já explica muito. Depois compare a mistura de assuntos e calcule a nota da bancada com os pesos do tráfego. O que sobrar é o que falta no conjunto. Leia as respostas ruins do sorteio, veja quais não têm parente na bancada e comece a incluir por elas.",
      },
    ],
  }),
];
