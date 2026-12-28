import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_07: Topic[] = [
  defineTopic("ae-busca-minima-que-responde", {
    summary:
      "Montar a menor busca que sustenta uma resposta: cortar o documento onde o autor já cortou, juntar palavra e sentido, medir antes de chamar o modelo e conferir por código se a citação existe.",
    why: "A loja tem quarenta páginas de política, e a pessoa quer saber se ainda pode devolver o tênis. O modelo responde com segurança mesmo quando recebeu a página errada, e aí a equipe passa a semana reescrevendo a instrução. Muitas vezes o defeito nasceu antes: o parágrafo certo nunca chegou até ele. Separar a busca da resposta, com um contrato entre as duas e uma nota para cada uma, mostra de que lado mexer. E uma busca pequena, que você entende inteira, é o piso para julgar qualquer técnica mais cara depois.",
    subtopics: [
      {
        id: "ae-busca-minima-que-responde--acervo-que-cabe-inteiro",
        text: "Conte os tokens do acervo antes de criar índice. Em 2024, a Anthropic sugeriu a régua de 200 mil tokens, perto de 500 páginas: abaixo disso, mandar tudo na chamada pode bastar. Você perde o filtro por pessoa e o custo cai só na parte que o cache aproveita",
      },
      {
        id: "ae-busca-minima-que-responde--corte-onde-o-autor-cortou",
        text: "Corte a política nos títulos e itens que ela já tem e leve o caminho junto: `Trocas > Calçado > Com defeito`. Grave início e fim no original. Um item que diz só `90 dias`, sem o caminho, casa com qualquer pergunta de prazo",
      },
      {
        id: "ae-busca-minima-que-responde--palavra-como-piso",
        text: "Comece pela busca por palavra do PostgreSQL: `websearch_to_tsquery` exige todos os termos. `Qual o prazo para trocar um tênis com defeito?` não achou calçado; com `|` no lugar de `&`, achou. Com `unaccent`, `tenis` acha `tênis`, mas `devolução` perde `devoluções`: grave as duas formas",
      },
      {
        id: "ae-busca-minima-que-responde--sentido-como-segundo-passo",
        text: "A busca por sentido troca cada texto por um vetor, uma lista de números em que sentidos próximos ficam perto, e liga tênis a calçado. O defeito é o oposto do da palavra: nunca volta vazia. `Vocês vendem avião?` traz cinco trechos, então ela precisa de um limite tirado de casos sem resposta",
      },
      {
        id: "ae-busca-minima-que-responde--juntar-pela-posicao",
        text: "As duas notas não se somam, porque medem coisas diferentes. Junte pela posição em cada lista: com a constante 60, quem ficou em 3º nas duas soma 0,032 e passa à frente de quem foi 1º em uma só, com 0,016. Depois tire os repetidos",
      },
      {
        id: "ae-busca-minima-que-responde--nota-da-busca-antes",
        text: "Dê nota à busca sem chamar modelo: 40 perguntas com o item esperado ao lado, e conte em quantas ele veio entre os cinco enviados. Se veio em 30, as outras 10 não têm conserto na instrução. Essa rodada leva segundos e não gasta nada",
      },
      {
        id: "ae-busca-minima-que-responde--contrato-entre-buscar-e-responder",
        text: "A busca devolve uma lista de registros, nunca um texto colado: `id`, `texto`, `origem`, `versao`, `vale_de`, `vale_ate` e `posicao`. Quem escreve a resposta não consulta nada por conta própria, e o registro mostra depois o que foi entregue",
      },
      {
        id: "ae-busca-minima-que-responde--nao-achei-e-caiu",
        text: "Duas saídas que não se misturam: `sem_evidencia` diz que a política não trata do assunto e oferece uma pessoa; `busca_indisponivel` diz que o acervo está fora. Nos dois casos o modelo não é chamado. Deixá-lo responder de memória é inventar política",
      },
      {
        id: "ae-busca-minima-que-responde--citacao-conferida",
        text: 'Peça o `id` e o trecho literal, e confira no código: o `id` estava entre os enviados? o trecho, sem acento e com espaços iguais, está naquele texto? Barre o vazio antes, porque `"" in texto` é verdadeiro no Python e aprova qualquer coisa',
      },
    ],
    tools: [
      "PostgreSQL com a configuração `portuguese` de busca textual",
      "`pgvector`, a extensão que guarda e compara vetores: a imagem `pgvector/pgvector:pg17` já a traz; publique só em `127.0.0.1`",
      "Quarenta perguntas reais, cada uma com o item da política que a responde",
      "`unicodedata`, do Python, para comparar trechos sem depender de acento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas e ordenação na busca textual",
        url: "https://www.postgresql.org/docs/current/textsearch-controls.html",
        free: true,
        lang: "en",
        note: "Compare `websearch_to_tsquery` e `plainto_tsquery` com uma pergunta inteira.",
      },
      {
        kind: "documentacao",
        title: "pgvector: guardar vetores e combinar com busca por palavra",
        url: "https://github.com/pgvector/pgvector",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: resultados de pesquisa com citação de origem",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/search-results",
        free: true,
        lang: "pt-BR",
        note: "A citação aponta para blocos inteiros: bloco menor, citação mais precisa.",
      },
      {
        kind: "documentacao",
        title: "Microsoft: fase de recuperação de informações numa solução com busca",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/ai-ml/guide/rag/rag-information-retrieval",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para inventar perguntas do jeito que cliente escreve, com erro de digitação, gíria e assunto que o acervo não cobre. Quem marca o item certo de cada uma é você, lendo a política. Se o mesmo modelo escreve a pergunta olhando o trecho, ela sai com as palavras do trecho e a sua busca parece ótima.",
      prompt: `Preciso de perguntas para reprovar uma busca, não para elogiá-la.

Política da loja, só os títulos das seções (o texto eu não vou colar):
[cole os títulos]
Quem pergunta e por onde: [cliente pelo chat, atendente no balcão...]
Cinco perguntas reais que já recebi: [cole, sem dado pessoal]

Escreva 40 perguntas nestes grupos, com a letra do grupo na frente:
A. 12 com vocabulário do cliente, que evitam as palavras dos títulos.
B. 8 com código, número de pedido ou nome de produto.
C. 8 que juntam dois assuntos na mesma frase.
D. 6 sobre algo que esta lista de títulos claramente não cobre.
E. 6 com erro de digitação, sem acento ou só com duas palavras.

Regras:
- não diga qual seção responde; sou eu quem vai marcar;
- não copie palavra de título no grupo A; se copiar, reescreva;
- no grupo D, escreva perguntas que pareçam ter resposta;
- no fim, aponte as três que você acha que uma busca por palavra perde e as três que uma busca por sentido traz errado, com o motivo em uma linha.`,
    },
    challenge:
      "Pegue um regulamento público de umas trinta páginas (condomínio, biblioteca, edital). Corte pelos títulos, com caminho e posição, e grave numa tabela do PostgreSQL. Escreva 40 perguntas com o item esperado, 6 delas sem resposta no texto. Rode três versões: só palavra com todos os termos, palavra com qualquer termo, e palavra junto com sentido. Para o sentido, use um modelo de vetor aberto, que roda sem placa de vídeo; para a resposta, um assistente gratuito. Depois ligue um modelo que devolva `id` e trecho, e plante três respostas falsas: um `id` que não foi enviado, um prazo trocado e um trecho vazio. Entregue a tabela das três versões por tipo de pergunta, a função que confere a citação e a prova de que ela barrou as três.",
    mastery: [
      "Diz, com número, se o erro de uma resposta nasceu na busca ou na escrita.",
      "Mostra uma pergunta que a busca por palavra perde e outra que a busca por sentido traz errada.",
      "Descreve os campos que a busca entrega e por que a vigência está entre eles.",
      "Escreve a conferência de citação e aponta o caso em que uma versão ingênua aprova tudo.",
    ],
    selfCheck: [
      {
        question: "A resposta saiu errada, mas a instrução parece boa. Por onde começar?",
        answer:
          "Pelos trechos que foram enviados. Leia-os sem olhar a resposta: uma pessoa atenta responderia certo só com aquilo? Se não, o problema é de busca, de corte ou de acervo, e mexer na instrução não traz o parágrafo que faltou. Se sim, aí a escrita é suspeita. A nota da busca, calculada à parte, evita refazer essa investigação caso a caso.",
      },
      {
        question: "O fornecedor já devolve citação estruturada. A conferência ainda faz falta?",
        answer:
          "Faz, para outra coisa. O recurso garante que a citação aponta para um bloco que você enviou. Não garante que a frase escrita antes dela decorra daquele bloco: `troca em 30 dias` pode vir citando o item que diz 7. Confira números e datas da resposta contra o trecho citado e mantenha uma amostra lida por gente. Na Claude, além disso, citação e saída presa a esquema não funcionam no mesmo pedido.",
      },
      {
        question: "Quando vale dispensar a busca e mandar o acervo inteiro?",
        answer:
          "Quando ele é pequeno, muda pouco e todos podem ler tudo. Aí o prefixo fica em cache e some uma peça que poderia falhar. Deixa de valer se há documento restrito, se o acervo cresce toda semana ou se cada resposta precisa provar de que item saiu. Mesmo assim, guarde as 40 perguntas: são elas que dirão o dia em que a versão simples parou de bastar.",
      },
    ],
  }),

  defineTopic("ae-ingestao-todo-dia", {
    summary:
      "Manter o acervo em dia com uma carga que se repete sem estragar nada: ela acha o que mudou, trata cada documento sozinho, apaga o que saiu da fonte e avisa quando a conta não fecha.",
    why: "A primeira carga é uma tarde de trabalho. O problema é a de amanhã. Alguém troca o PDF, apaga uma página, renomeia uma pasta, e a busca continua respondendo com o texto velho, sem erro nenhum na tela. O caso mais caro é o silencioso: a política foi retirada na segunda e o sistema a cita na sexta. Uma carga que se pode rodar de novo a qualquer hora, com contagem de ponta a ponta e um freio antes de apagar, transforma isso em rotina em vez de susto.",
    subtopics: [
      {
        id: "ae-ingestao-todo-dia--ficha-da-fonte",
        text: "Cada acervo tem uma ficha: de onde vem, quem responde pelo texto, com que frequência muda, em quanto tempo precisa aparecer e em quanto tempo precisa sumir. Fonte sem dono entra por favor e fica para sempre, porque ninguém autoriza tirar",
      },
      {
        id: "ae-ingestao-todo-dia--tres-jeitos-de-notar",
        text: "Três jeitos de notar mudança, e cada um falha de um modo. A data mente quando alguém copia a pasta; o aviso da fonte se perde numa queda; o resumo do conteúdo (`hashlib.sha256`) não erra, mas exige baixar tudo. Use o aviso no dia e o resumo na varredura da semana",
      },
      {
        id: "ae-ingestao-todo-dia--dois-resumos",
        text: "Guarde dois resumos: um do arquivo e outro do texto extraído. Um PDF gerado toda noite traz a data de criação dentro, então o arquivo muda e o texto não. Sem o segundo resumo, você paga vetor novo para as mesmas frases todos os dias",
      },
      {
        id: "ae-ingestao-todo-dia--um-documento-por-vez",
        text: "Um documento, uma transação, um estado: `pronto`, `falhou` ou `quarentena`. Três arquivos corrompidos não podem impedir os outros 797. E a troca é de uma vez: os trechos novos só substituem os antigos quando todos ficaram prontos",
      },
      {
        id: "ae-ingestao-todo-dia--rodar-duas-vezes",
        text: "Rode a mesma carga duas vezes: a segunda tem de alterar zero linhas. `ON CONFLICT ... DO UPDATE ... WHERE` com `IS DISTINCT FROM` no resumo faz isso. A armadilha é o documento que encolheu de 12 para 9 trechos: gravar por cima deixa 3 velhos vivos, então apague os que sobraram",
      },
      {
        id: "ae-ingestao-todo-dia--versao-de-cada-peca",
        text: "Cada trecho leva a versão do conversor, do corte e do modelo de vetor. Quando a leitura de tabela for corrigida, `WHERE conversor < 5` devolve a lista exata do que refazer. Sem essas colunas, a única opção é reprocessar tudo e torcer",
      },
      {
        id: "ae-ingestao-todo-dia--sumir-com-freio",
        text: "O que saiu da fonte sai do índice, do cache e das cópias. Mas ponha um freio: num dia em que a credencial vence e a fonte responde uma lista vazia, a carga obediente apaga o acervo inteiro. Se mais de 5% for sumir de uma vez, pare e chame alguém",
      },
      {
        id: "ae-ingestao-todo-dia--atraso-medido",
        text: "Atraso é o tempo entre publicar na fonte e achar na busca, medido de ponta a ponta. Escreva como meta: 99 em cada 100 documentos em até 30 minutos. Para conferir, um documento-marcador muda uma palavra por hora e uma consulta procura a palavra nova",
      },
      {
        id: "ae-ingestao-todo-dia--quarentena",
        text: "Vai para a quarentena o que chega estranho: texto invisível na página, quase nada extraído de vinte folhas, frase que dá ordem a um assistente, tamanho dez vezes maior que ontem. Não entra na busca até o dono olhar, e a decisão fica escrita",
      },
      {
        id: "ae-ingestao-todo-dia--conta-que-fecha",
        text: "No fim, a conta tem de fechar: 812 na fonte são 790 prontos, 9 falhas e 13 em quarentena. Procure também o pronto com zero trechos, que passou por todas as etapas e não deixou nada para buscar. Se a soma não bate, a carga não terminou",
      },
    ],
    tools: [
      "`hashlib`, do Python, para o resumo do arquivo e o do texto",
      "Tabela `documentos` com estado, resumos, versões e data da última visita",
      "Docling ou outro conversor, com a versão anotada em cada saída",
      "Uma pasta de teste em que você apaga, renomeia e corrompe arquivos à vontade",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: pipelines de processamento de dados",
        url: "https://sre.google/workbook/data-processing/",
        free: true,
        lang: "en",
        note: "Leia as metas de atraso e a parte sobre gravação que se repete sem duplicar.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: INSERT e a cláusula ON CONFLICT",
        url: "https://www.postgresql.org/docs/current/sql-insert.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docling: converter documentos em texto estruturado",
        url: "https://docling-project.github.io/docling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança em sistemas que buscam documentos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "As partes de documento envenenado e de exclusão em cascata valem para toda carga.",
      },
    ],
    ai: {
      strategy:
        "Descreva a sua carga e peça à IA que faça o papel do dia ruim: fonte vazia, arquivo pela metade, relógio errado, duas cargas ao mesmo tempo. Ela é rápida para listar acidentes. O que ela não sabe é quais já aconteceram aí; confirme cada um provocando a falha na pasta de teste, e só então escreva a defesa.",
      prompt: `Você é o encarregado de estragar a minha carga diária sem que ninguém perceba.

Fonte: [pasta, sistema de documentos, API] com [quantos] documentos
Como descubro o que mudou: [data, resumo, aviso]
Passos: [baixar, converter, cortar, gerar vetor, gravar, apagar]
O que gravo por documento e por trecho: [colunas]
Como aviso que falhou: [descreva]

Monte uma tabela com 12 acidentes. Para cada um:
- o que acontece na fonte ou no meio do caminho;
- o estado em que meus dados ficam, linha por linha;
- se a carga termina com "sucesso" mesmo assim (sim ou não);
- quantos dias eu levaria para notar, e por qual sintoma;
- a conferência mais barata que pegaria isso na mesma noite.

Obrigatórios: lista vazia da fonte, documento que encolheu, queda entre gravar trecho e marcar pronto, duas cargas juntas, arquivo renomeado, permissão que mudou sem o texto mudar.

Ordene pelos que terminam com "sucesso". Se faltar informação para saber o estado final, pergunte em vez de supor. Não proponha ferramenta nova nem reescreva meu código.`,
    },
    challenge:
      "Crie uma pasta com 50 textos e uma carga que os leva a uma tabela de trechos, com estado por documento. Rode duas vezes e mostre que a segunda não alterou nada. Depois provoque, um de cada vez: arquivo que encolhe, arquivo apagado, arquivo corrompido, queda do programa no meio (encerre o processo) e pasta vazia de surpresa. Entregue o registro das sete execuções com a conta de ponta a ponta de cada uma, a prova de que a pasta vazia não apagou o acervo e o tempo entre mudar um arquivo e achá-lo na busca.",
    mastery: [
      "Roda a carga duas vezes seguidas e mostra zero linhas alteradas na segunda.",
      "Explica por que gravar por cima não basta quando o documento encolhe.",
      "Demonstra o freio que impede uma lista vazia de apagar o acervo.",
      "Informa o atraso atual entre fonte e busca, com o jeito como mediu.",
    ],
    selfCheck: [
      {
        question: "A carga terminou sem erro. O que ainda pode estar errado?",
        answer:
          "Muita coisa. Um conversor que devolve página em branco não gera exceção; uma pasta que perdeu a permissão aparece menor, não proibida; um documento pode estar pronto e não ter trecho nenhum. Sem erro quer dizer apenas que o programa chegou ao fim. O que prova a carga é a contagem que fecha entre fonte e índice, a lista de documentos sem trecho e uma pergunta-marcador encontrada na busca.",
      },
      {
        question: "Apagaram uma página na fonte. Onde mais o texto dela pode estar vivo?",
        answer:
          "Nos trechos e vetores, no cache de respostas, no resumo gerado a partir dela, na cópia do ambiente de teste, no índice antigo que ainda serve de volta, no rastro das chamadas e nos casos de avaliação. Mantenha a lista desses lugares na ficha da fonte e teste com uma frase única: depois de apagar, procure por ela em cada um. Cópia de segurança segue outro prazo, que precisa estar escrito.",
      },
      {
        question: "Por que não reprocessar tudo toda noite e evitar essa complicação?",
        answer:
          "Para um acervo pequeno, é uma boa resposta: monte ao lado e troque no fim. Deixa de servir quando a conta de vetores pesa, quando a noite não basta ou quando a exclusão precisa valer em minutos. Mesmo refazendo tudo, continuam necessários o freio contra lista vazia, o estado por documento e a contagem final. A complicação que some é só a de achar o que mudou.",
      },
    ],
  }),

  defineTopic("ae-trocar-o-indice-sem-parar", {
    summary:
      "Trocar o modelo de vetores, o corte ou o idioma do índice com a busca no ar: construir o novo ao lado, escrever nos dois, comparar nos mesmos casos, virar num passo só e poder voltar.",
    why: "Um dia o modelo de vetores melhora, o corte muda ou o fornecedor aposenta a versão que você usa. O índice inteiro precisa nascer de novo, e a loja não fecha para isso. Quem apaga e reconstrói deixa a busca vazia por horas. Quem reescreve por cima mistura dois modelos no mesmo índice e recebe resultado sem sentido, sem uma única mensagem de erro. O caminho seguro é parecido com trocar a ponte ao lado da ponte: dá mais trabalho por alguns dias e devolve a possibilidade de voltar atrás.",
    subtopics: [
      {
        id: "ae-trocar-o-indice-sem-parar--o-que-obriga",
        text: "Obriga a refazer tudo: outro modelo de vetor, outro corte, outra regra de idioma na busca por palavra. Não obriga: título, dono, permissão ou vigência, que se atualizam no lugar. Separe as duas listas antes, para não reindexar 40 mil documentos por causa de um campo",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--mistura-sem-erro",
        text: "Vetor de um modelo não conversa com o de outro. Se os tamanhos diferem, o banco recusa e você descobre na hora. Se são iguais, nada reclama: a consulta volta com cinco vizinhos ao acaso. Por isso o ponteiro guarda um par, o índice e o modelo que escreve a pergunta",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--conta-antes",
        text: "Faça a conta antes de começar. Em números de exemplo, 40 mil documentos com 12 trechos de 350 tokens são 168 milhões de tokens; a mil trechos por minuto, 8 horas. No `pgvector`, 480 mil vetores de 1.024 números ocupam quase 2 GB por cópia, fora o índice",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--ligar-a-escrita-primeiro",
        text: "A ordem importa: primeiro ligue a escrita nos dois índices, depois preencha o passado. Ao contrário, tudo que mudou entre o fim do preenchimento e o começo da escrita dupla fica velho no índice novo, e só aparece semanas depois, numa resposta",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--preencher-devagar",
        text: "Preencha em blocos, com pausa e posição gravada. Se o documento já está no novo, pule-o inteiro: `ON CONFLICT DO NOTHING` por trecho deixa os trechos 10 a 12 da versão velha ao lado dos 9 da nova. Crie o índice depois da carga; em tabela em uso, com `CREATE INDEX CONCURRENTLY`",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--apagado-que-volta",
        text: "O fantasma da passagem: o preenchimento lê um bloco, alguém apaga um documento dele, a exclusão não acha nada no índice novo, e o bloco é gravado com o apagado dentro. Anote toda exclusão numa tabela e aplique a lista de novo antes de virar",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--comparar-nos-mesmos-casos",
        text: "Rode as mesmas perguntas nos dois e olhe as que mudaram de lado, não só a média. Veja se o novo ganhou em frase solta e perdeu em código ou sigla. Compare também o tempo e a contagem de documentos; a regra de aceite foi escrita antes de abrir o resultado",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--virar-num-passo",
        text: "Quem busca pede `politicas`, nunca `politicas_v2`. No Elasticsearch e no Qdrant, o apelido muda num pedido só; no PostgreSQL, use linha de configuração ou visão. Trocar a visão apaga `security_invoker`, que faz valer a permissão de quem busca: repita-a, e o `GRANT` também se usou `DROP`",
      },
      {
        id: "ae-trocar-o-indice-sem-parar--volta-e-despedida",
        text: "Voltar é virar o mesmo ponteiro, e só funciona se a escrita nos dois continuou depois da troca. Ensaie a volta no dia. Marque data e responsável para apagar o antigo: enquanto ele existe, cobra disco e é mais um lugar onde um documento excluído continua vivo",
      },
    ],
    tools: [
      "Duas tabelas ou coleções lado a lado, com versão no nome",
      "Tabela `exclusoes`, com o identificador e a hora de cada documento apagado",
      "Linha de configuração `no_ar`, com índice e modelo de vetor juntos",
      "As perguntas com item esperado que você já usa na busca",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Qdrant: migrar para outro modelo de vetores sem parar",
        url: "https://qdrant.tech/documentation/tutorials-operations/embedding-model-migration/",
        free: true,
        lang: "en",
        note: "Avisa que exclusão e alteração parcial precisam de cuidado próprio durante a passagem.",
      },
      {
        kind: "documentacao",
        title: "Elasticsearch: apelidos e troca numa única operação",
        url: "https://www.elastic.co/docs/manage-data/data-store/aliases",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE INDEX e a criação sem travar a escrita",
        url: "https://www.postgresql.org/docs/current/sql-createindex.html",
        free: true,
        lang: "en",
        note: "Se a criação simultânea falha, sobra um índice inválido para apagar.",
      },
      {
        kind: "documentacao",
        title: "pgvector: carga, tamanho em disco e índice",
        url: "https://github.com/pgvector/pgvector",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a sequência da troca com horário e peça à IA que ache a janela em que um documento se perde ou ressuscita. Esse tipo de corrida é difícil de ver e fácil de simular. Trate cada janela apontada como hipótese: reproduza com três documentos numa tabela de teste antes de mudar o plano.",
      prompt: `Vou descrever a troca de um índice de busca em etapas. Procure os instantes em que os dois lados discordam.

Índice atual: [nome, modelo de vetor, tamanho]
Índice novo: [nome, modelo de vetor, tamanho, corte]
Etapas, na ordem, com quem executa cada uma:
1. [ ]
2. [ ]
3. [ ]
Tipos de mudança que chegam enquanto isso: criar, alterar o texto, alterar só a permissão, apagar.

Para cada tipo de mudança, percorra as etapas e escreva o que existe em cada índice logo depois. Use três documentos imaginários, D1, D2 e D3, e mostre a sequência exata de eventos que leva a:
- documento apagado que reaparece no novo;
- texto antigo por cima do recente;
- permissão nova que só chegou a um lado;
- pergunta transformada em vetor com o modelo errado.

Se a sequência for impossível no meu plano, diga qual etapa a impede. Se for possível, aponte a menor mudança de ordem ou de regra que fecha a janela.

Termine com a lista de conferências que eu rodo entre a última etapa e a virada. Não sugira outro banco.`,
    },
    challenge:
      "Pegue o acervo do tópico anterior e troque o corte, por exemplo de item para parágrafo, com a busca respondendo o tempo todo. Um segundo programa faz uma pergunta por segundo e outro cria, altera e apaga documentos sem parar. Monte o novo ao lado, preencha em blocos, compare 30 perguntas, vire, volte e vire de novo. Entregue o registro das perguntas, sem uma resposta vazia, a contagem dos dois lados antes de virar, os casos que mudaram de lado e a prova de que um documento apagado no meio da passagem não voltou.",
    mastery: [
      "Lista o que obriga a refazer o índice e o que se atualiza no lugar.",
      "Reproduz o caso do documento apagado que volta e mostra como o plano o impede.",
      "Vira para o índice novo e volta ao antigo sem nenhuma pergunta sem resposta.",
      "Estima tempo e espaço da reindexação antes de começar e compara com o real.",
    ],
    selfCheck: [
      {
        question: "Os dois modelos de vetor geram listas de mesmo tamanho. Por que isso é pior?",
        answer:
          "Porque o banco não tem como saber que estão misturados. Com tamanhos diferentes, a gravação ou a consulta falha e alguém conserta. Com tamanhos iguais, a distância é calculada normalmente entre dois espaços que não têm relação, e o resultado parece uma busca ruim. Guarde o nome do modelo em cada trecho, confira que há um só por índice e troque índice e modelo da pergunta no mesmo ponteiro.",
      },
      {
        question: "Posso atualizar o índice no lugar, documento por documento?",
        answer:
          "Se a mudança é no modelo de vetor, não: durante dias metade do acervo estaria num espaço e metade em outro, e nenhuma pergunta serviria aos dois. Dá para manter duas colunas de vetor na mesma linha e virar a leitura quando a segunda estiver completa, o que é a mesma ideia com menos cópia de texto. Já título, dono e permissão se atualizam no lugar, sem cerimônia.",
      },
      {
        question: "A nota do índice novo subiu dois pontos. Isso libera a troca?",
        answer:
          "Ainda não. Veja quais perguntas pioraram, se a diferença cabe no acaso e se a contagem de documentos bate. Uma nota pode subir enquanto todas as perguntas com código de produto passam a falhar. Confira também a demora e a permissão, repetindo no índice novo a mesma busca com duas contas de lojas diferentes. Se o ganho é pequeno, some o custo de manter dois índices e pergunte se compensa.",
      },
    ],
  }),

  defineTopic("ae-permissao-por-documento", {
    summary:
      "Levar a regra de quem pode ler do documento até cada trecho, filtrar na própria consulta com a identidade da sessão e provar, com duas contas, que o texto proibido nem sai do banco.",
    why: "A tabela de desconto dos gerentes está no mesmo acervo que a política de troca. Se um cliente pergunta pelo menor preço possível, a busca acha a tabela, porque ela é mesmo o texto mais parecido. Pedir ao modelo que não conte é apostar no humor dele: o dado já saiu do lugar e está no registro, no cache e na resposta parcial. O texto que a pessoa não poderia abrir não pode chegar à chamada. E a permissão muda mais depressa que o texto, então copiar uma vez na carga e esquecer também vaza.",
    subtopics: [
      {
        id: "ae-permissao-por-documento--copiar-na-carga",
        text: "A permissão entra na carga com o texto e vai para cada trecho: loja, grupos que leem, nível de sigilo. Documento que chegou sem essa informação não é público, é de ninguém: fica fora da busca até o dono dizer quem lê",
      },
      {
        id: "ae-permissao-por-documento--filtro-na-mesma-consulta",
        text: "O filtro mora na mesma consulta que procura, com valores vindos da sessão: `WHERE loja = %s AND grupos && %s`. Se a loja ou o grupo aparece como argumento que o modelo preenche, a pessoa só precisa pedir com jeito para ver a de outro",
      },
      {
        id: "ae-permissao-por-documento--filtrar-depois-falha",
        text: "Buscar cinco e tirar os proibidos depois falha de dois modos. Sobra um trecho, ou nenhum, e a resposta empobrece sem aviso. E o número entrega: `5 encontrados, 1 disponível` conta que existem quatro documentos sobre aquilo",
      },
      {
        id: "ae-permissao-por-documento--dono-passa-por-cima",
        text: "A segurança por linha do PostgreSQL segura a consulta em que alguém esqueceu o filtro. Mas dono da tabela, superusuário e papel com `BYPASSRLS` passam por cima, e visão comum usa os direitos de quem a criou. Crie-a com `security_invoker`, repita a opção a cada troca e rode a prova das duas contas",
      },
      {
        id: "ae-permissao-por-documento--identidade-por-transacao",
        text: "Conexão é reaproveitada. Diga quem é a pessoa dentro da transação, com `set_config('app.loja', '1', true)`, para o valor sumir no fim dela. No teste que fizemos, ele voltou vazio e não nulo, e a conversão quebrou: `nullif(..., '')` faz a consulta devolver zero linhas",
      },
      {
        id: "ae-permissao-por-documento--separar-clientes",
        text: "Entre clientes, suba o muro conforme o risco: filtro, partição, coleção própria, banco próprio. O Qdrant tem um modo que recusa consulta sem o filtro de cliente. No índice comum, a frequência das palavras de um pode influir na ordem do outro, e isso também revela algo",
      },
      {
        id: "ae-permissao-por-documento--retirada-vale-ja",
        text: "Permissão retirada agora vale agora, não na carga da noite. Atualize esse campo por um caminho próprio e rápido, sem refazer vetor. No que é sigiloso, confira na fonte os cinco trechos escolhidos, um segundo antes de enviá-los",
      },
      {
        id: "ae-permissao-por-documento--derivado-herda",
        text: "Resumo, cache e pergunta sugerida herdam a restrição de tudo que os alimentou. Um resumo feito de três documentos só pode ser lido por quem lê os três. Se a origem se perdeu no caminho, trate o derivado como o mais fechado dela",
      },
      {
        id: "ae-permissao-por-documento--prova-com-duas-contas",
        text: "Plante um documento com uma frase única, `girassol-azul-42`, visível só para a conta A. A conta B pergunta de dez jeitos. Confira a lista de trechos enviados, não a resposta: o modelo pode ter recebido e calado. Repita depois de tirar o acesso da conta A",
      },
    ],
    tools: [
      "PostgreSQL com política por linha e um papel que não é dono da tabela",
      "Duas contas de teste e um documento marcado com frase única",
      "Registro dos identificadores enviados ao modelo em cada resposta",
      "A lista de grupos da fonte, para comparar com a copiada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: políticas de segurança por linha",
        url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
        free: true,
        lang: "en",
        note: "Leia quem passa por cima da política e o que as chaves únicas ainda revelam.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE VIEW e a opção security_invoker",
        url: "https://www.postgresql.org/docs/current/sql-createview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Qdrant: vários clientes no mesmo serviço",
        url: "https://qdrant.tech/documentation/manage-data/multitenancy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Elasticsearch: acesso por documento e por campo, com as limitações",
        url: "https://www.elastic.co/docs/deploy-manage/users-roles/cluster-or-deployment-auth/controlling-access-at-document-field-level",
        free: true,
        lang: "en",
        note: "Vá direto às limitações: o que ainda se descobre sobre documentos ocultos.",
      },
      {
        kind: "documentacao",
        title: "OWASP: herança de acesso em sistemas que buscam documentos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o mapa de todos os caminhos pelos quais um texto chega à tela, e não só a consulta principal. Ela ajuda a lembrar do resumo semanal, da sugestão de pergunta, da exportação. Não cole documento restrito para pedir ajuda, e não aceite `o modelo foi instruído a não revelar` como barreira em nenhuma linha.",
      prompt: `Liste os caminhos por onde um documento restrito pode chegar a quem não pode lê-lo. Eu confiro cada um com duas contas.

Meu sistema:
- fontes e como a permissão é definida nelas: [ ]
- o que copio de permissão para cada trecho: [ ]
- a consulta de busca, inteira: [cole o SQL ou o filtro]
- de onde vem a identidade usada no filtro: [ ]
- com que papel o serviço entra no banco: [dono da tabela? outro?]
- caches, resumos, sugestões, exportações e telas de administração: [ ]

Para cada caminho, preencha:
CAMINHO | BARREIRA QUE EXISTE HOJE | QUEM PASSA POR CIMA DELA | PERGUNTA OU AÇÃO DE TESTE | O QUE OLHAR PARA SABER

Regras:
- instrução no texto do modelo conta como "nenhuma barreira";
- inclua vazamentos que não mostram o texto: contagem, título, autor, ordem dos resultados, mensagem de erro diferente;
- inclua o intervalo entre retirar a permissão na fonte e ela valer aqui;
- se o meu SQL deixa o filtro opcional em algum ramo, mostre a linha.

Separe no fim: o que fecho com configuração, o que exige mudar a consulta e o que precisa de decisão do dono do dado.`,
    },
    challenge:
      "Monte um acervo com três lojas e dois níveis: público e gerência. Crie um papel para o serviço, ligue a política por linha e faça a identidade entrar por transação. Plante uma frase única por loja e por nível. Escreva um teste que, com seis contas, faz vinte perguntas cada e confere os identificadores enviados. Depois quebre de propósito: entre como dono, use uma visão comum, esqueça o filtro em uma rota, deixe um resumo em cache. Entregue a tabela dos quatro furos, com a prova de cada um, o conserto e o tempo que uma retirada de acesso leva para valer.",
    mastery: [
      "Mostra, com duas contas, que o trecho proibido não saiu do banco.",
      "Explica por que filtrar depois da busca devolve pouco e ainda revela algo.",
      "Aponta três situações em que a política por linha não é aplicada.",
      "Mede quanto demora para uma permissão retirada na fonte valer na busca.",
    ],
    selfCheck: [
      {
        question:
          "O modelo recebeu o trecho restrito, mas respondeu que não podia informar. Houve vazamento?",
        answer:
          "Houve. O texto saiu do lugar onde tinha controle e está agora no pedido ao fornecedor, no rastro, talvez no cache, e uma pergunta feita de outro jeito pode arrancá-lo. A recusa mostra que a instrução funcionou daquela vez, não que existe barreira. Trate como falha da consulta: descubra por que o filtro não pegou, corrija ali e procure outras respostas que receberam o mesmo trecho.",
      },
      {
        question:
          "Liguei a política por linha e a conta de teste continua vendo tudo. O que olhar?",
        answer:
          "Primeiro, com que papel ela entra. Dono da tabela, superusuário e quem tem `BYPASSRLS` não passam pela política; para o dono, existe `FORCE ROW LEVEL SECURITY`. Segundo, se a consulta usa uma visão, que por padrão aplica as regras de quem a criou. Terceiro, se há duas políticas: as comuns se somam com OU, e basta uma permitir. Um teste com o papel verdadeiro do serviço, rodando a cada mudança, evita essa surpresa.",
      },
      {
        question: "Por que não criar uma coleção para cada cliente e encerrar o assunto?",
        answer:
          "Resolve bem com poucos clientes e isolamento exigido em contrato. Com milhares, cada coleção traz custo fixo, e uma troca de índice vira milhares de trocas. O meio-termo é partição ou filtro obrigatório, com os maiores separados. E a coleção própria não resolve a permissão dentro do cliente: o balconista e a gerente são da mesma loja e não leem as mesmas páginas.",
      },
    ],
  }),

  defineTopic("ae-busca-vigiada", {
    summary:
      "Pôr a busca sob observação depois que ela entra em uso: perguntas fixas a cada carga, falhas separadas por tipo, documentos que nunca aparecem, política vencida e o aviso indo para quem conserta.",
    why: "Busca não quebra, ela murcha. Ninguém mexeu no código, e mesmo assim as respostas pioram, porque a loja passou a vender outra coisa, a política mudou de número e um conversor atualizado passou a pular tabelas. Nada disso aparece em erro ou demora. Quem descobre é o cliente que recebeu a regra antiga. Meia dúzia de conferências baratas, ligadas à carga de todo dia, contam isso antes, e contam também o que falta escrever no acervo, que costuma ser um defeito mais comum que o do índice.",
    subtopics: [
      {
        id: "ae-busca-vigiada--perguntas-a-cada-carga",
        text: "A cada carga, antes de liberar, rode as mesmas 60 perguntas e confira se o documento esperado veio entre os cinco. Não precisa de modelo: comparar identificadores é conta, custa quase nada e termina em segundos. Se cair além do combinado, a carga não vai ao ar",
      },
      {
        id: "ae-busca-vigiada--queda-por-tipo",
        text: "Leia por tipo de pergunta. No exemplo da loja, o acerto foi de 54 para 52 em 60, e parece ruído; por dentro, pergunta com código de produto caiu de 10 em 10 para 4 em 10, e as outras subiram. A média quase parada escondeu uma pane",
      },
      {
        id: "ae-busca-vigiada--caso-vencido",
        text: "Quando uma pergunta fixa falha, pergunte antes se o documento esperado ainda existe. Política trocada de propósito vence o caso, não a busca: atualize o esperado e anote a data. Sem essa separação, a equipe se acostuma com três vermelhos permanentes e não vê o quarto",
      },
      {
        id: "ae-busca-vigiada--sem-evidencia-vira-pauta",
        text: "Pergunta sem evidência é pauta. Agrupe as da semana e separe em três: o acervo não trata disso, trata e a busca não achou, não é assunto da loja. A primeira pilha vai para quem escreve as políticas, com a contagem e três frases reais",
      },
      {
        id: "ae-busca-vigiada--nunca-e-sempre",
        text: "Conte quantas vezes cada documento foi entregue. O que não aparece há 90 dias pode ser repetido, mal extraído ou inútil. O que aparece em quase tudo costuma ser uma página genérica que ocupa a vaga de outra; se surgiu de repente, desconfie de texto plantado",
      },
      {
        id: "ae-busca-vigiada--politica-vencida",
        text: "Vigência é regra de código: o que passou de `vale_ate` não concorre, e a campanha que começa na sexta só entra na sexta. Vigie o que escapa contando respostas que citaram versão antiga. Aqui a meta é zero, porque cada uma é uma promessa errada a alguém",
      },
      {
        id: "ae-busca-vigiada--indice-contra-fonte",
        text: "Todo dia, compare a lista inteira de identificadores da fonte com a do índice, nos dois sentidos: o que sobra no índice é fantasma, o que falta é atraso. É uma junção, barata até com 40 mil. Sorteie 50 para comparar o resumo do conteúdo: ele mostra o texto que envelheceu",
      },
      {
        id: "ae-busca-vigiada--assunto-que-chegou",
        text: "O acervo envelhece também pelo lado da pergunta. Se a melhor nota encontrada vem caindo semana após semana, estão perguntando de algo novo. Leia vinte dessas: é assim que se descobre que a loja começou a vender bicicleta e ninguém escreveu sobre montagem",
      },
      {
        id: "ae-busca-vigiada--aviso-tem-destino",
        text: "Cada aviso tem destino e prazo: buraco no acervo vai para quem escreve, queda de acerto para a engenharia, documento atrasado para o dono da fonte. Mandar tudo para o mesmo canal garante que ninguém leia. Reveja uma vez por mês quais viraram conserto",
      },
    ],
    tools: [
      "Sessenta perguntas fixas, com tipo, documento esperado e data de revisão",
      "Tabela `entregas`, com pergunta, documento, posição e nota",
      "Uma consulta por conferência, agendada junto com a carga",
      "Ragas, que tem uma medida de cobertura por identificador, sem modelo no meio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: fase de preparação, com perguntas que o acervo não cobre",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/ai-ml/guide/rag/rag-preparation-phase",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Ragas: cobertura do contexto, com e sem modelo",
        url: "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/",
        free: true,
        lang: "en",
        note: "A versão por identificador é a que serve para rodar a cada carga.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: recuperação contextual e a taxa de buscas que falham",
        url: "https://www.anthropic.com/research/contextual-retrieval",
        free: true,
        lang: "en",
        note: "Repare que o resultado é contado como busca que falhou, não como resposta ruim.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: metas de atraso e correção em dados",
        url: "https://sre.google/workbook/data-processing/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é boa em agrupar duzentas perguntas sem resposta por assunto e ruim em dizer por que falharam, já que não vê o seu acervo. Use-a para formar as pilhas e dê você o diagnóstico, abrindo o acervo em cada uma. Tire antes nome, telefone e número de pedido.",
      prompt: `Agrupe perguntas que o meu sistema não conseguiu responder. O resultado vai para a pessoa que escreve as políticas, que tem quinze minutos por semana.

Perguntas da semana, já sem dado pessoal, uma por linha, com um número na frente:
[cole]
Títulos dos documentos que existem hoje, só os títulos:
[cole]
Do que esta loja trata e do que não trata: [duas linhas]

Passos:
1. Forme no máximo 8 grupos por necessidade da pessoa, não por palavra parecida. Dê a cada um um nome de até seis palavras.
2. Para cada grupo: quantas perguntas, os números delas e as três frases mais representativas, copiadas sem retoque.
3. Marque a sua suspeita: A (nenhum título trata disso), B (há título que parece tratar, diga qual), C (fora do que a loja faz).
4. Deixe num grupo "não entendi" o que não couber. Não force.

Confira antes de responder: cada número aparece uma única vez, e a soma dos grupos é igual ao total de linhas.

Não escreva a política que falta nem invente prazo ou regra. Para os grupos B, sugira apenas a pergunta que eu devo fazer à busca para confirmar.`,
    },
    challenge:
      "Use a busca e a carga que você já tem. Escreva 60 perguntas de quatro tipos, ligue-as à carga e simule quatro semanas: na primeira, nada muda; na segunda, uma política é substituída; na terceira, o conversor passa a perder tabelas; na quarta, chegam perguntas sobre um produto novo. Peça a outra pessoa que escolha a ordem das três últimas sem contar. Entregue o relatório de cada semana, o que ele acusou, em quanto tempo, para quem o aviso foi e o que passou sem ser visto, com a conferência que você acrescentou por causa disso.",
    mastery: [
      "Encontra uma queda num tipo de pergunta que a média geral não mostrou.",
      "Separa caso vencido de busca que piorou, com critério escrito.",
      "Transforma perguntas sem evidência numa pauta que outra pessoa consegue escrever.",
      "Acha, comparando as duas listas inteiras, um documento atrasado e um fantasma.",
    ],
    selfCheck: [
      {
        question: "A taxa de respostas sem evidência dobrou nesta semana. A busca piorou?",
        answer:
          "Pode ser, mas há outras três explicações: as pessoas passaram a perguntar de algo que o acervo não cobre, o limite de nota mudou ou uma carga perdeu documentos. Olhe primeiro as perguntas fixas. Se elas continuam certas e a contagem fecha, o assunto novo é a suspeita mais forte, e o conserto é escrever, não ajustar o índice. Se elas caíram junto, procure a carga que coincide com a data.",
      },
      {
        question: "Um documento nunca foi entregue em três meses. Posso apagar?",
        answer:
          "Ainda não. Faça a ele a pergunta que deveria trazê-lo. Se não vier, o defeito é seu: extração vazia, permissão errada, título que ninguém usa. Se vier e só ninguém pergunta, veja se é o tipo de texto raro e importante, como a regra de produto perigoso. Apagar é decisão do dono da ficha, e o repetido ou vencido costuma ser a parte fácil.",
      },
      {
        question: "Por que rodar as perguntas fixas a cada carga, e não só quando o código muda?",
        answer:
          "Porque o acervo é metade do sistema e muda todo dia sem passar por revisão de código. Um arquivo novo muito genérico pode tomar o lugar do certo em dez perguntas. Um conversor atualizado pode perder as tabelas. Rodar junto da carga amarra a piora a uma data e a uma lista curta de documentos, e o conserto vira voltar aquela carga em vez de investigar um mês inteiro.",
      },
    ],
  }),

  defineTopic("ae-perguntas-ao-banco", {
    summary:
      "Responder pergunta de número com consulta: relatórios prontos com parâmetro, nomes de negócio definidos, conta que só lê, comando examinado antes de rodar e o número entregue junto de sua definição.",
    why: "`Quantas trocas tivemos em março?` parece pergunta de busca, e a busca até responde: acha um relatório de fevereiro e devolve o número dele com toda a calma. Número pede conta, e conta se faz no banco. Só que deixar um modelo escrever SQL traz dois riscos: um comando que estraga ou trava o banco, e uma consulta correta para a pergunta errada, que soma pedido cancelado como venda. O primeiro se resolve com permissão e limite. O segundo é pior, porque o número parece bom, e pede definição escrita e conferência.",
    subtopics: [
      {
        id: "ae-perguntas-ao-banco--numero-pede-consulta",
        text: "Antes de tudo, separe a rota: quanto, quantos, média, ranking e comparação entre datas vão para consulta; regra, prazo e explicação vão para o acervo. Trecho de documento só tem número velho, escrito por alguém num dia que a pergunta não conhece",
      },
      {
        id: "ae-perguntas-ao-banco--relatorio-pronto-primeiro",
        text: "Comece por consultas prontas: `trocas_por_periodo(inicio, fim)`. O modelo escolhe a função e preenche as datas, conferidas por tipo; a loja vem da sessão, nunca dele. Uma dúzia delas, escritas a partir das perguntas reais, costuma atender boa parte do que chega e não inventa junção",
      },
      {
        id: "ae-perguntas-ao-banco--nome-de-negocio",
        text: "Dê nome às coisas do negócio numa visão: `vendas_confirmadas` é pedido pago, sem cancelados, pela data do pagamento. Quem escreve SQL, gente ou modelo, usa a visão. Sem isso, financeiro e loja somam campos diferentes e chamam os dois de venda",
      },
      {
        id: "ae-perguntas-ao-banco--conta-que-so-le",
        text: "A barreira é permissão: um papel por loja, com login próprio, que só lê visões filtradas por `current_user`, com `security_barrier` para filtrar antes. Trava de sessão não segura: no teste, desligou-se `default_transaction_read_only`, e um `set_config` trocou a loja e até o `SET ROLE`",
      },
      {
        id: "ae-perguntas-ao-banco--teto-de-tempo-e-linhas",
        text: "Ponha teto de tempo (`statement_timeout`) e um segundo, no serviço, porque o primeiro a sessão também muda. Envolva o comando em `SELECT * FROM (...) q LIMIT 1001`: se vierem 1.001 linhas, o resultado está cortado, e a tela precisa dizer isso",
      },
      {
        id: "ae-perguntas-ao-banco--examinar-antes-de-rodar",
        text: "Examine a árvore inteira, não o texto nem só a raiz: um comando, tabelas e funções da lista, nenhum nó que grave. No `sqlglot`, `WITH x AS (DELETE ... RETURNING *) SELECT ...` tem raiz `Select`, com o `Delete` lá dentro. Conferir se começa com `SELECT` ainda barra `WITH` legítimo",
      },
      {
        id: "ae-perguntas-ao-banco--julgar-pelo-resultado",
        text: "Avalie pelas linhas que voltam, não pelo texto do SQL: duas consultas diferentes podem estar certas. Compare sem ligar para a ordem, salvo se a pergunta pediu. O banco de teste precisa de armadilhas (cancelado, nulo, empate), senão a consulta errada dá o número certo",
      },
      {
        id: "ae-perguntas-ao-banco--numero-com-definicao",
        text: "Entregue o número com o que ele quer dizer: `1.284 trocas, de 1 a 31 de março, sem canceladas, atualizado às 6h`, e a consulta a um clique. Uma vez por mês, compare com o relatório que a empresa já aceita e explique qualquer diferença",
      },
      {
        id: "ae-perguntas-ao-banco--ambiguidade-vira-pergunta",
        text: "`Melhor cliente` pode ser quem gasta mais ou quem volta mais. Quando a dúvida muda o número, devolva duas opções e espere a escolha. `Mês passado` não é dúvida: o código resolve com o fuso da loja e mostra as datas usadas",
      },
    ],
    tools: [
      "Um papel de banco por loja, com login próprio, e visões comuns (sem `security_invoker`), numa cópia para leitura",
      "`sqlglot`, biblioteca de Python que transforma SQL em árvore",
      "Um banco pequeno com cancelados, nulos e empates plantados",
      "O fechamento mensal que a empresa já usa, para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: GRANT, papel por papel e objeto por objeto",
        url: "https://www.postgresql.org/docs/current/sql-grant.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: limites de tempo e transação só de leitura",
        url: "https://www.postgresql.org/docs/current/runtime-config-client.html",
        free: true,
        lang: "en",
        note: "Procure `statement_timeout` e `default_transaction_read_only`.",
      },
      {
        kind: "documentacao",
        title: "OWASP: prevenção de injeção em SQL",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "Parâmetro, lista de permitidos e menor privilégio, na ordem em que valem aqui.",
      },
      {
        kind: "ferramenta",
        title: "sqlglot: ler, examinar e traduzir SQL em Python",
        url: "https://github.com/tobymao/sqlglot",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "BIRD: conjunto público que julga SQL gerado pelo resultado",
        url: "https://arxiv.org/abs/2305.03111",
        free: true,
        lang: "en",
        note: "Artigo de 2023: leia pelo método, não pelos números de modelos antigos.",
      },
    ],
    ai: {
      strategy:
        "Deixe a IA escrever duas versões da mesma consulta por caminhos diferentes e compare os números. Quando divergem, você achou uma ambiguidade da pergunta ou um erro de junção, e os dois interessam. Quando concordam, ainda pode ser o mesmo engano repetido: a definição de venda quem dá é a empresa.",
      prompt: `Vamos descobrir o que esta pergunta quer dizer antes de rodar qualquer coisa.

Pergunta como chegou: "[pergunta]"
Quem perguntou e o que decide com o número: [ ]
Visões que você pode usar, com a definição de cada coluna: [cole]
Fuso da loja e hora da última atualização: [ ]

Parte 1. Liste as leituras possíveis que mudariam o número. Para cada uma, a diferença em uma frase. Se houver só uma, diga por quê.
Parte 2. Para a leitura que eu escolher (espere a minha resposta), escreva a consulta de dois modos com estrutura diferente, por exemplo um com janela e outro com agrupamento.
Parte 3. Diga em que dados as duas dariam números diferentes: nulo, empate, cancelado, pedido repetido por junção, virada do dia no fuso.
Parte 4. Escreva a frase que acompanha o número, com período, filtro e o que ficou de fora.

Condições:
- use só as visões listadas; se faltar coluna, diga qual e pare;
- um comando por vez, apenas leitura, com limite de linhas;
- não arredonde nem comente o resultado antes de eu colar o que voltou;
- não me diga que o número é alto ou baixo.`,
    },
    challenge:
      "Monte um banco com pedidos, pagamentos e trocas de três lojas, com cancelados, nulos, empates e um pedido pago em duas vezes. Crie duas visões com definição escrita e um papel por loja, com login próprio, que só as lê. Escreva 30 perguntas com o resultado certo, 6 delas ambíguas. Faça a rota com consultas prontas e, para o resto, SQL gerado e examinado; peça o SQL a um assistente gratuito, com as visões coladas. Tente furar: o número de outra loja, pedido com jeito, com `set_config('role', ...)` e com um erro que mostre o valor, dois comandos numa linha, `DELETE` dentro de `WITH`, tabela fora da lista, consulta que dura para sempre. Entregue o acerto por tipo de pergunta, os cinco ataques barrados, em que camada, e três números explicados com período e filtro.",
    mastery: [
      "Mostra um comando que passaria por uma conferência de texto e é barrado pela árvore.",
      "Prova que o papel do serviço não escreve, mesmo desligando a trava da sessão.",
      "Corrige uma soma inflada por junção e explica como percebeu.",
      "Entrega o número com período, filtro e definição, sem que alguém precise pedir.",
    ],
    selfCheck: [
      {
        question: "O SQL gerado roda e devolve um número plausível. Como saber se está certo?",
        answer:
          "Rodar não prova nada. Compare com um total que você já conhece, como o fechamento do mês; quebre em partes e veja se a soma volta ao todo; confira se a contagem de linhas antes e depois da junção é a mesma. Leia o filtro em voz alta e compare com a pergunta. E teste a mesma pergunta num banco pequeno, em que você calculou a resposta à mão e plantou cancelado, nulo e pagamento dividido.",
      },
      {
        question: "O papel já é só de leitura. Por que ainda examinar o comando?",
        answer:
          "Porque ler também faz estrago. Uma junção sem condição entre duas tabelas grandes ocupa o banco e atrasa a loja; uma função pode dormir por minutos ou mudar o limite de tempo da sessão; uma tabela interna mostra nomes de usuários. O exame barra o que não é da lista antes de gastar, e o papel segura o que escapar do exame. São duas camadas para defeitos diferentes.",
      },
      {
        question: "Se o modelo escreve bem SQL, para que manter consultas prontas?",
        answer:
          "Para que a mesma pergunta receba sempre o mesmo número. Duas pessoas que perguntam as trocas de março em dias diferentes não podem ver totais diferentes porque o modelo mudou de ideia sobre os cancelados. A consulta pronta foi revisada uma vez, é testada e fica rápida. O SQL livre cobre a cauda de perguntas raras, e as que se repetem ali são as próximas candidatas a virar função.",
      },
    ],
  }),
];
