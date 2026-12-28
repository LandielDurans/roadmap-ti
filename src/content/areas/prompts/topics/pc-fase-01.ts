import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_01: Topic[] = [
  defineTopic("pc-leitor-e-uso", {
    summary:
      "Descrever o leitor pelo que ele já sabe, pelo que teme e pelo que fará depois de ler, e dizer onde o texto será lido. Muda muito o resultado e é fácil esquecer de escrever.",
    why: "Sem leitor, o modelo escreve para ninguém em particular: explica o que o diretor já sabe, usa sigla com quem nunca a ouviu e põe tabela de seis colunas numa mensagem de celular. O texto sai correto e não serve. Quem trabalha com público conhece bem essa pessoa, com nome, pressa e desconfiança, mas esquece de contar. Uma frase sobre quem lê e o que faz em seguida decide sozinha o tamanho, a ordem, as palavras e o que cortar, e poupa meia dúzia de instruções de estilo.",
    subtopics: [
      {
        id: "pc-leitor-e-uso--sabe-teme-tem",
        text: "Leitor em três traços: o que já sabe, o que teme e o que tem na mão. `Para leigos` diz pouco. `Para o morador que recebeu a primeira multa, nunca leu o regimento e acha que é perseguição do síndico` já escolhe as palavras",
      },
      {
        id: "pc-leitor-e-uso--acao-depois",
        text: "Que ação vem depois: assinar, comparecer, ligar, aprovar, ou apenas ficar sabendo. O texto se organiza em torno dela, com o passo e o prazo à vista. Se nada muda depois da leitura, talvez o texto não precise existir",
      },
      {
        id: "pc-leitor-e-uso--lugar-de-leitura",
        text: "Onde se lê: cartaz, em pé e de longe, cabe uma ideia; e-mail é decidido pelo assunto e pelas duas primeiras linhas; mensagem de celular quebra tabela larga; parecer volta à mesa anos depois, sem ninguém para explicar. Diga o lugar e o tamanho da tela ou do papel",
      },
      {
        id: "pc-leitor-e-uso--para-o-ouvido",
        text: "Texto para o ouvido, como fala em reunião, rádio comunitária ou áudio, pede outra escrita: frase curta, número arredondado, sigla por extenso, nada entre parênteses, e o importante dito duas vezes, porque quem escuta não volta a linha",
      },
      {
        id: "pc-leitor-e-uso--mais-de-um-leitor",
        text: "Mais de um leitor: a gerente decide e a equipe executa. Peça duas partes com título próprio, ou dois textos. Se tiver de ser um só, diga quem é o principal e mande o detalhe do outro para o fim, em vez de pedir algo que agrade aos dois",
      },
      {
        id: "pc-leitor-e-uso--um-fato-tres-leitores",
        text: "Um fato, três leitores: a rua fecha para obra. O comerciante quer saber por onde entra a mercadoria; o motorista, o desvio; a vereadora, o custo e o prazo. Mudam ordem e detalhe, nunca o fato: ponha as três versões lado a lado e confira data e número",
      },
      {
        id: "pc-leitor-e-uso--leitor-que-discorda",
        text: "Leitor que discorda: escreva no pedido a objeção mais forte dele, com as palavras dele, e mande responder a ela logo no começo, sem chamar de engano. Texto que finge não conhecer a reclamação perde o leitor na primeira linha",
      },
      {
        id: "pc-leitor-e-uso--sinais-de-leitor-trocado",
        text: "Sinais de que o leitor foi trocado: define o que ele usa todo dia, pula o passo em que ele trava, agradece demais ou soa como folheto. Antes de mexer no tom, releia o pedido e veja se o leitor estava lá",
      },
    ],
    tools: [
      "Ficha do leitor: sabe, teme, tem na mão, faz depois",
      "Um leitor de verdade, para ouvir a versão final em voz alta",
      "O próprio celular, para ver como a mensagem chega",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A parte sobre dar contexto mostra como o motivo e o destino do texto mudam a resposta.",
      },
      {
        kind: "documentacao",
        title: "Claude: artigo de boas práticas para escrever pedidos",
        url: "https://claude.com/resources/articles/best-practices-for-prompt-engineering",
        free: true,
        lang: "en",
        note: "O exemplo do cardápio mostra a diferença entre pedir para qualquer um e pedir para alguém com uma condição de saúde.",
      },
      {
        kind: "documentacao",
        title: "Nielsen Norman Group: escrever para especialistas",
        url: "https://www.nngroup.com/articles/writing-domain-experts/",
        free: true,
        lang: "en",
        note: "Bom contraponto, de 2017: quem entende do assunto também quer texto curto e fácil de percorrer.",
      },
    ],
    ai: {
      strategy:
        "Descreva o leitor você, a partir de gente que atende de verdade. Se pedir que o assistente o invente, virá um retrato médio, educado e sem pressa. O melhor uso dele aqui é ler o texto pronto no lugar dessa pessoa e dizer onde pararia, com a ressalva de que só o leitor real confirma.",
      prompt: `Vou descrever um leitor e colar um texto. Leia o texto como essa pessoa leria e conte o que acontece.

Quem lê: [o que já sabe], [o que teme ou desconfia], [o que tem na mão nessa hora].
Onde lê: [cartaz, celular no ônibus, e-mail entre outros quarenta, fala em reunião].
O que precisa fazer depois: [ação e prazo].

Texto:
[cole, sem dado pessoal]

Conte a leitura em ordem:
1. A primeira frase em que essa pessoa desiste, se confunde ou se irrita. Copie a frase e diga o que ela pensou.
2. O que ela já sabia e teve de ler de novo.
3. A pergunta que ela faria a um vizinho depois de ler.
4. O que ela faria em seguida. É a ação que eu queria? Se não for, o que a levou para outro lado?

Depois proponha até três mudanças, cada uma ligada a um dos quatro pontos, mostrando só o trecho antes e depois.

Limites: use só o que escrevi sobre essa pessoa, sem supor idade, escolaridade ou gênero. Datas, valores e direitos não mudam. Se o texto já funciona, diga e pare.`,
    },
    challenge:
      "Escolha um fato com data e número, como a mudança de endereço de um posto de atendimento. Escreva a ficha de três leitores bem diferentes, um deles contrário à mudança, e gere uma versão para cada um. Mostre cada texto a uma pessoa parecida com o leitor e pergunte só: `o que você faz agora?`. Entregue as três fichas, os três textos, as respostas ouvidas e uma tabela com data, número e endereço em cada versão, provando que os fatos ficaram iguais.",
    mastery: [
      "Descreve um leitor em três traços que mudam o texto, sem rótulo genérico.",
      "Escreve o mesmo fato para três leitores sem alterar data nem número.",
      "Adapta tamanho e formato ao lugar em que o texto será lido.",
      "Leva para o texto a objeção de quem discorda e responde a ela.",
    ],
    selfCheck: [
      {
        question: "Coloquei `linguagem simples, para o público geral`. Já defini o leitor?",
        answer:
          "Ainda não. Público geral reúne quem conhece o assunto e quem nunca ouviu falar, quem tem dez minutos e quem está na fila. Escolha a pessoa que mais perde se não entender e escreva para ela: o que já sabe, o que receia, o que tem de fazer. Em geral os outros também entendem. Se dois grupos precisam de coisas que não combinam, a saída é fazer dois textos.",
      },
      {
        question: "O texto vai para o diretor e, se ele aprovar, para os clientes. Como pedir?",
        answer:
          "Como dois serviços. Para o diretor, a decisão pedida, o custo, o risco e o anexo com a mensagem proposta. Para o cliente, só a mensagem. Quando tudo vai num texto só, o cliente acaba lendo justificativa interna, ou o diretor aprova algo sem ver o risco. Peça os dois na mesma conversa, com títulos separados, e confira se o que se promete ao cliente é o que o diretor aprovou.",
      },
      {
        question: "Vale dizer ao modelo a idade ou a escolaridade do leitor?",
        answer:
          "Só se isso mudar algo que você consegue nomear. Rótulo de idade ou de estudo costuma trazer caricatura: diminutivo para idoso, gíria para jovem. Troque pelo efeito: `lê no celular com letra grande`, `nunca preencheu este formulário`, `vai ler para outra pessoa`. São fatos sobre a leitura, e deles saem escolhas concretas, como frase curta, passo numerado e telefone visível, sem tratar ninguém como incapaz.",
      },
    ],
  }),

  defineTopic("pc-criterio-que-da-para-conferir", {
    summary:
      "Caçar os adjetivos do pedido e trocar cada um por algo que se conta, se encontra ou se compara, até ter no máximo cinco itens que outra pessoa conferiria do mesmo jeito que você.",
    why: "`Claro, profissional e conciso` parece instrução e é só torcida: cada leitor da equipe entende uma coisa, o modelo entende outra, e a discussão sobre a resposta vira gosto. Critério que se confere muda a conversa. Ou o número do protocolo está na mensagem, ou não está; ou passou de 120 palavras, ou não passou. Escrito dentro do pedido, ele também orienta quem escreve, porque o modelo passa a ter alvo. E, se a resposta falhar, você aponta o item em vez de pedir `mais capricho`.",
    subtopics: [
      {
        id: "pc-criterio-que-da-para-conferir--caca-ao-adjetivo",
        text: "Caça ao adjetivo: circule claro, profissional, conciso, humano, robusto, criativo, adequado. Para cada um pergunte o que você apontaria com o dedo num texto que não é assim. A resposta é o critério: `sem jargão` vira `nenhum termo da lista ao lado`",
      },
      {
        id: "pc-criterio-que-da-para-conferir--contar",
        text: "Critério de contar: até 120 palavras, três opções, uma ação por parágrafo, no máximo um número por frase. Quem confere é o contador do editor, e a dúvida acaba ali",
      },
      {
        id: "pc-criterio-que-da-para-conferir--achar",
        text: "Critério de achar: `traz o número do protocolo`, `diz quem responde e até quando`, `não contém “em breve” nem “o mais rápido possível”`, `a decisão está na primeira frase`. Resolve-se com a busca do editor ou com os olhos em dez segundos",
      },
      {
        id: "pc-criterio-que-da-para-conferir--comparar",
        text: "Critério de comparar, para o que não se conta: `tão formal quanto esta carta aprovada`, `mais curto que o modelo anexo`. Ponha os dois lado a lado e pergunte a alguém qual é mais formal. Sem a peça de comparação, volta a ser adjetivo",
      },
      {
        id: "pc-criterio-que-da-para-conferir--piso-e-teto",
        text: "Piso e teto juntos: só o teto (`até 80 palavras`) convida a cortar o essencial, só o piso convida a encher. Combine a faixa com o que não pode faltar: `entre 60 e 80 palavras, com prazo, local e documento necessário`",
      },
      {
        id: "pc-criterio-que-da-para-conferir--o-que-sai-aproximado",
        text: "O que sai aproximado: número exato de letras, sílabas ou palavras. O modelo escreve em pedaços de palavra e não conta enquanto escreve. Um teste do Google de 2023 reuniu 25 tipos de instrução conferíveis por programa, e o melhor dos dois modelos cumpriu cerca de 84% delas. Peça faixa, confira no editor",
      },
      {
        id: "pc-criterio-que-da-para-conferir--pronto-em-cinco",
        text: "Pronto em até cinco itens, do que causa mais dano ao que causa menos, cada um com quem confere e com quê: contador, busca, planilha, colega. Lista de vinte ninguém confere na terça-feira, e o item importante morre no meio",
      },
      {
        id: "pc-criterio-que-da-para-conferir--criterio-que-faz-inventar",
        text: "Critério que faz inventar: `cite três estudos`, `aponte cinco falhas`. Se o material só tem duas, a terceira será fabricada para cumprir a conta. Escreva `até cinco; se houver menos, diga quantas encontrou`",
      },
    ],
    tools: [
      "Contador de palavras e busca do editor de texto",
      "Ficha de cinco linhas: item, quem confere, com quê",
      "Um texto aprovado e um reprovado, para testar cada critério",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: defina critérios de sucesso",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/develop-tests",
        free: true,
        lang: "pt-BR",
        note: "Leia só a primeira parte, com os pares de critério ruim e bom. O resto é avaliação automática.",
      },
      {
        kind: "especificacao",
        title: "Instruction-Following Evaluation for Large Language Models (artigo original)",
        url: "https://arxiv.org/abs/2311.07911",
        free: true,
        lang: "en",
        note: "A tabela 1 lista os 25 tipos de instrução conferível: boa fonte de ideias, com resultados de modelos de 2023.",
      },
      {
        kind: "documentacao",
        title: "Claude: aumentar a consistência da saída",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/increase-consistency",
        free: true,
        lang: "pt-BR",
        note: "Mostra formato descrito parte por parte. Ignore a seção de resposta pré-preenchida, que os modelos novos não aceitam.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um texto ruim que cumpra todos os seus critérios. Se ele conseguir, falta critério ou sobra adjetivo. Ele também é bom em sugerir formas de medir. O limite de cada medida é você quem dá, porque sai do trabalho real: do espaço no cartaz, da paciência de quem lê.",
      prompt: `Quero trocar os adjetivos de um pedido por critérios que qualquer colega confira do mesmo jeito.

O pedido: [cole]
Para que serve o resultado: [uso real]
Um resultado que eu aprovei: [cole, sem dado pessoal]
Um que eu devolvi: [cole, e diga o que incomodou]

Passo 1. Liste cada adjetivo ou expressão vaga do pedido.
Passo 2. Para cada um, dê três candidatos: um que se conta, um que se encontra no texto e um que se compara com o resultado aprovado.
Passo 3. Teste cada candidato nos dois exemplos e escreva "aceita o aprovado?" e "reprova o devolvido?". Descarte o que não separa os dois.
Passo 4. Monte a lista final com até cinco itens, dizendo quem confere e com quê.
Passo 5. Escreva um texto curto que cumpra os cinco e ainda assim seja inútil. Diga que item faltou para barrá-lo.

Cuidados:
- Limite numérico que eu não informei aparece entre colchetes, como pergunta para mim.
- Nada de quantidade obrigatória que force a inventar conteúdo: use "até" e diga o que escrever quando houver menos.
- Se um adjetivo não virar critério, sugira apagá-lo do pedido.`,
    },
    challenge:
      "Pegue um pedido com pelo menos cinco adjetivos, seu ou de um anúncio de serviço. Troque cada um por critério e reduza a lista a cinco itens. Junte seis textos curtos, três que você aprovaria e três que devolveria, e peça a duas pessoas que confiram os seis pela lista, sem conversar entre si. Entregue o pedido antes e depois, a grade com as marcas das duas pessoas, os itens em que discordaram e como você reescreveu cada um deles.",
    mastery: [
      "Converte um adjetivo em algo que se conta, se encontra ou se compara.",
      "Mostra um critério que aceita um texto bom e reprova um ruim.",
      "Escreve a lista de pronto com até cinco itens, com quem confere e com quê.",
      "Reconhece a exigência que empurra o modelo a inventar.",
    ],
    selfCheck: [
      {
        question: "Pedi exatamente 100 palavras e vieram 108. O modelo desobedeceu?",
        answer:
          "Ele errou uma coisa em que é fraco. O texto sai em pedaços de palavra, um após o outro, sem um contador rodando ao lado, então quantidade exata vira estimativa. Pergunte se 100 importa: se é o limite de um formulário, corte você as oito, com o contador do editor. Se era só para ficar curto, peça uma faixa, como de 80 a 110, e gaste a exigência no que o leitor sente falta.",
      },
      {
        question: "O tom precisa ser acolhedor. Como se confere isso?",
        answer:
          "Por presença e por comparação. Junte duas mensagens da sua equipe que você considera acolhedoras e veja o que elas fazem: repetem o problema antes de responder, usam o nome da pessoa, dizem o próximo passo, não culpam ninguém. Isso vira três itens de achar. Para o resto, a comparação: mostre a resposta nova e a mensagem aprovada a um colega e pergunte qual das duas ele preferiria receber.",
      },
      {
        question: "A resposta cumpriu os cinco itens e mesmo assim ficou ruim. O que isso ensina?",
        answer:
          "Que a lista mede outra coisa. Olhe o que incomodou e tente apontar no texto: talvez a ordem, talvez a falta da consequência para quem lê. Se conseguir apontar, há um sexto item, e ele provavelmente vale mais que um dos cinco: troque, não some. Se não conseguir, peça a outra pessoa que leia sem saber da sua reação. Lista de pronto se corrige com o uso, como o pedido.",
      },
    ],
  }),

  defineTopic("pc-limites-e-excecoes", {
    summary:
      "Prever a mensagem vazia, a incompleta, a dupla, a fora do assunto e a grave, e escrever para cada uma o que fazer e o que dizer, antes que o modelo improvise no lugar de quem responde pelo serviço.",
    why: "O pedido nasce pensando no caso comum, e o caso comum se resolve sozinho. O estrago vem do resto: a mensagem que só diz `oi`, a que mistura duas reclamações, a que conta um acidente no meio de uma dúvida de horário. Sem instrução para elas, o modelo faz o que sabe: responde com gentileza e inventa o que falta. Uma tabela com seis linhas, escrita por quem atende, tira esse improviso. E ainda registra a decisão que hoje cada pessoa do balcão toma de um jeito.",
    subtopics: [
      {
        id: "pc-limites-e-excecoes--vazia-e-incompleta",
        text: "Vazia e incompleta: `oi`, só o anexo, `e aí, resolveram?`. Diga que dado é indispensável, como o número do agendamento, e o que fazer sem ele: pedir uma vez, com um exemplo de onde encontrar, e não adivinhar de qual caso se trata",
      },
      {
        id: "pc-limites-e-excecoes--dupla-e-outra-lingua",
        text: "Mensagem dupla e outra língua: duas perguntas pedem duas respostas numeradas, ou a mais urgente primeiro e a outra anunciada. Em outra língua, decida se responde nela, se responde em português simples ou se passa a alguém; as três servem, o que não serve é cada dia uma",
      },
      {
        id: "pc-limites-e-excecoes--grave-vai-para-gente",
        text: "Caso grave vai para gente: num agendamento de saúde, `estou com dor no peito desde cedo` não é dúvida de horário. A instrução para tudo, orienta a ligar para o Samu (192) e avisa a equipe. Escreva os sinais, a pessoa que recebe e o que vai junto",
      },
      {
        id: "pc-limites-e-excecoes--tabela-de-tres-colunas",
        text: "A tabela tem três colunas: situação, o que fazer, frase pronta. A primeira descreve o que se vê na mensagem (`pede remédio pelo nome`), e não o que se supõe da pessoa (`paciente ansioso`). A frase pronta evita que a resposta delicada saia diferente a cada vez",
      },
      {
        id: "pc-limites-e-excecoes--nao-consta",
        text: "`Não consta` é resposta aceita, e o pedido precisa dizer isso com todas as letras: `se o edital não trouxer o prazo, escreva “o edital não informa o prazo” e siga`. Sem essa permissão, campo em branco parece defeito, e o modelo o preenche",
      },
      {
        id: "pc-limites-e-excecoes--ordem",
        text: "Ordem das exceções: a primeira linha que servir é a que vale, então o mais grave fica em cima. Mensagem com queixa de cobrança e relato de acidente cai na linha do acidente. Sem ordem escrita, a escolha é sorteio",
      },
      {
        id: "pc-limites-e-excecoes--excecao-que-engole",
        text: "Exceção que engole a regra: `salvo quando fizer sentido`, `exceto casos especiais`, `use o bom senso`. Quem lê resolve qualquer coisa com isso. Troque por um fato que se verifica, ou apague e deixe o caso ir para uma pessoa",
      },
      {
        id: "pc-limites-e-excecoes--limite-que-protege",
        text: "Limite que protege quem lê: não prometer data que depende de outro setor, não dar diagnóstico, não dizer que alguém tem ou não direito. Junto do limite, escreva a saída: `isso quem confirma é a coordenação, no telefone tal, até sexta`",
      },
    ],
    tools: [
      "Tabela de três colunas: situação, o que fazer, frase pronta",
      "Dez mensagens estranhas lembradas pela equipe, reescritas sem dado pessoal",
      "Quem atende há mais tempo, por meia hora",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: reduzir alucinações",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
        note: "O primeiro conselho é o deste tópico: autorizar o modelo a dizer que não tem a informação.",
      },
      {
        kind: "documentacao",
        title: "Claude: aumentar a consistência da saída",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/increase-consistency",
        free: true,
        lang: "pt-BR",
        note: "Veja o exemplo do suporte técnico: ele diz o que responder quando a base não traz a informação.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: guia de escrita de pedidos",
        url: "https://developers.openai.com/api/docs/guides/prompt-engineering",
        free: true,
        lang: "en",
        note: "É para quem programa, mas a divisão entre instrução, exemplo e contexto ajuda a ver onde a tabela mora.",
      },
    ],
    ai: {
      strategy:
        "Peça mensagens estranhas ao assistente, não as respostas. Ele inventa variações que você não lembraria; a decisão de cada uma pertence a quem responde pelo serviço. Depois rode as mesmas mensagens com a tabela no pedido e procure a que ele resolveu sem usar nenhuma linha.",
      prompt: `Monto as exceções de um atendimento por mensagem e preciso de casos que me peguem desprevenido.

O serviço: [o que atende, para quem, em que horário]
O que o atendimento resolve sozinho: [lista curta]
O que nunca pode dizer: [lista curta]
Minha tabela até agora (situação | o que fazer | frase):
[cole as linhas]

Primeira etapa: escreva 12 mensagens curtas como gente de verdade digita, com erro e sem contexto. Misture: vazia ou quase; sem o dado indispensável; com dois assuntos; em outra língua; fora do serviço; irritada; e duas com um sinal grave escondido no meio de um assunto banal. Invente tudo e não use nome real.

Segunda etapa: para cada mensagem, diga qual linha da tabela se aplica. Se nenhuma servir, escreva SEM REGRA. Se servirem duas, escreva quais e qual está mais acima.

Terceira etapa: mostre as linhas que usam palavras elásticas ("quando necessário", "casos especiais", "bom senso") e pergunte que fato eu quis dizer.

Não escreva regra nova nem responda às mensagens. Quero só ver onde a tabela falha. Eu completo, você testa de novo com outras 12.`,
    },
    challenge:
      "Escreva a tabela de exceções de um serviço que você conhece, como a secretaria de uma escola ou a recepção de um consultório, com seis a oito linhas em ordem de gravidade. Peça a três pessoas que inventem quatro mensagens difíceis cada uma e rode as doze num assistente, com a tabela no pedido. Entregue a tabela, as doze mensagens com a linha usada em cada uma, as que ficaram sem regra, o conserto que você fez e a nova rodada dessas mensagens.",
    mastery: [
      "Escreve situação observável, ação e frase para seis casos estranhos.",
      "Ordena as exceções e resolve uma mensagem que cai em duas delas.",
      "Autoriza por escrito a resposta de que a informação não existe no material.",
      "Encontra uma exceção elástica e a troca por um fato verificável.",
    ],
    selfCheck: [
      {
        question: "Em vez de listar exceções, não basta pedir que o modelo use o bom senso?",
        answer:
          "O bom senso dele é o de um texto médio, não o da sua secretaria. Ele não sabe que a coordenação só atende às quintas nem que aquele pedido já causou processo. Em tarefa simples isso passa. Quando a resposta estranha custa caro, escreva a linha. O que continua sem regra deve ter destino certo: uma última linha da tabela dizendo `qualquer outra situação: não responda ao mérito e encaminhe`.",
      },
      {
        question: "Quantas exceções são demais?",
        answer:
          "Demais é quando ninguém consegue dizer de memória qual vence. Comece pelas que já aconteceram e pelas que seriam graves mesmo que nunca tenham acontecido. Se a tabela passar de umas dez linhas, veja se várias dizem a mesma coisa: falta de número, de data e de nome talvez sejam uma só, `falta dado indispensável`. O que sobrar de raro e complicado fica melhor com uma pessoa do que com a décima quinta linha.",
      },
      {
        question: "Autorizei `não consta` e agora ele usa essa saída o tempo todo. E agora?",
        answer:
          "Confira se ela está certa. Pegue três dessas respostas e procure no material: se o dado estava lá, a instrução ficou larga ou o documento chegou incompleto. Peça que, antes de escrever `não consta`, ele diga em que partes procurou e copie o trecho mais próximo. Assim dá para separar ausência verdadeira de busca preguiçosa. Se o dado não estava, o modelo acertou, e o problema é o documento.",
      },
    ],
  }),

  defineTopic("pc-regra-com-motivo", {
    summary:
      "Escrever a regra junto do motivo e do que fazer no lugar, e olhar o que os testes mediram sobre caixa alta, ameaça, gorjeta e boas maneiras antes de repetir esses conselhos.",
    why: "Circula muito truque: ameaçar, prometer gorjeta, escrever em maiúsculas, pedir com jeitinho. São conselhos fáceis de passar adiante, e alguns já foram medidos, com resultado bem menos animador que a fama. Enquanto se discute o truque, a regra continua ruim: diz o que não pode, não diz por quê, e o modelo tropeça no primeiro caso que você não previu. Uma regra com motivo tem outra vantagem: seu colega também entende, lembra e sabe quando ela deixou de valer.",
    subtopics: [
      {
        id: "pc-regra-com-motivo--motivo-colado",
        text: "Motivo colado à regra: `não informe valores por mensagem, porque a tabela muda toda segunda-feira`. Quando alguém pede `só uma ideia do preço`, caso que a regra não citava, o motivo já responde: nem uma ideia, e sim onde ver a tabela do dia",
      },
      {
        id: "pc-regra-com-motivo--o-que-por-no-lugar",
        text: "Diga o que pôr no lugar. `Não seja frio` deixa o modelo procurando; `comece repetindo o problema com as palavras da pessoa` é algo que ele faz. Proibição sem alternativa resolve pouco, e ainda deixa a palavra proibida martelando no texto",
      },
      {
        id: "pc-regra-com-motivo--caixa-alta",
        text: "Caixa alta e `CRÍTICO` serviam a modelos que obedeciam pouco. O guia do Claude conta que, em modelos que já seguem bem a instrução, esse tom pode fazer a ferramenta ser acionada além da conta, e sugere trocar o grito por uma frase normal com a condição: `use a tabela quando perguntarem de prazo`. Se tudo é urgente, nada é",
      },
      {
        id: "pc-regra-com-motivo--gorjeta-e-ameaca",
        text: "Gorjeta e ameaça foram testadas em 2025 por pesquisadores da Universidade da Pensilvânia: cinco modelos, 298 perguntas difíceis de múltipla escolha, 25 vezes cada. Na média, sem ganho relevante. Uma ameaça em forma de e-mail até atrapalhou: dois modelos passaram a responder ao e-mail e largaram a pergunta",
      },
      {
        id: "pc-regra-com-motivo--por-favor",
        text: "`Por favor` contra `ordeno que`: em outro teste do grupo, com dois modelos e 198 perguntas repetidas 100 vezes, a diferença sumiu na média. Em perguntas isoladas, ora um ajudava, ora o outro, sem aviso. Seja educado pelo hábito e pelos colegas que vão ler, não pelo rendimento",
      },
      {
        id: "pc-regra-com-motivo--regra-dura-de-verdade",
        text: "Regra dura de verdade são duas ou três: não dar diagnóstico, não expor dado de outra pessoa. Escreva a regra, a consequência e a saída. E não confie só nela: texto orienta, não impede. O que não pode falhar nem uma vez precisa de alguém conferindo antes de enviar",
      },
      {
        id: "pc-regra-com-motivo--teste-do-motivo",
        text: "Teste do motivo: cubra a regra, mostre só o motivo a um colega e pergunte que regra ele escreveria. Se ele chega perto, o motivo é bom. Se o motivo é `sempre foi assim`, a regra é a primeira candidata a sair",
      },
    ],
    tools: [
      "Tabela de quatro colunas: regra, motivo, o que fazer no lugar, quem pediu",
      "Buscar e localizar, para achar NUNCA, SEMPRE e pontos de exclamação",
      "Três mensagens fora do previsto, para ver se o motivo responde",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Prompting Science Report 3: gorjeta e ameaça (artigo original)",
        url: "https://arxiv.org/abs/2508.00614",
        free: true,
        lang: "en",
        note: "Resumo e conclusão bastam. O limite: provas acadêmicas de múltipla escolha, com modelos de 2024 e 2025.",
      },
      {
        kind: "especificacao",
        title: "Prompting Science Report 1: depende do caso (artigo original)",
        url: "https://arxiv.org/abs/2503.04818",
        free: true,
        lang: "en",
        note: "Veja a figura que compara pedir por favor e dar ordem, pergunta a pergunta.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Procure o trecho sobre suavizar linguagem agressiva e o que manda dizer o que fazer.",
      },
    ],
    ai: {
      strategy:
        "O modelo é bom em reescrever regra gritada e em inventar o caso que ela não cobre. Só não aceite o motivo que ele propuser sem confirmar com quem criou a regra: ele produz uma justificativa bonita para qualquer proibição, e motivo falso ensina errado a quem ler depois.",
      prompt: `Tenho uma lista de regras escritas às pressas, com proibição e letra maiúscula. Ajude a transformar cada uma em regra que se entende.

Regras atuais:
[cole, uma por linha]

O que sei sobre a origem delas:
[quem pediu, que problema aconteceu; escreva "não sei" quando for o caso]

Para cada regra, preencha:
- Regra em tom normal, dizendo o que fazer.
- Motivo, só com o que informei acima. Se eu escrevi "não sei", deixe a pergunta que devo levar a quem criou a regra.
- Um caso que a regra não prevê e que o motivo resolve. Mostre como.
- Um caso em que obedecer à letra da regra daria um resultado absurdo.
- Tipo: dura (causa dano se falhar) ou preferência (gosto ou hábito).

Depois:
- Diga quais são as duras. Se passarem de três, pergunte quais eu rebaixaria.
- Para cada dura, lembre que o texto não garante e sugira quem confere e em que momento.
- Mostre as regras sem motivo nem lembrança de problema: são candidatas a sair.

Não use maiúsculas para dar ênfase, nem elogio, nem promessa de recompensa no texto das regras.`,
    },
    challenge:
      "Junte dez regras de um lugar onde você trabalha ou estuda, do aviso na parede ao modelo de e-mail. Reescreva cada uma com motivo e com o que fazer no lugar, perguntando a origem a quem souber. Escolha três e invente, para cada uma, uma situação que o texto original não previa. Rode essas situações num assistente com as duas versões, em conversas novas. Entregue a tabela das dez, as seis respostas e uma frase por situação dizendo se o motivo fez diferença ou não.",
    mastery: [
      "Reescreve uma proibição com o motivo e a alternativa.",
      "Mostra um caso não previsto que o motivo resolve.",
      "Conta o que o teste de 2025 mediu sobre gorjeta e ameaça, com o limite dele.",
      "Separa regra dura de preferência e diz quem confere a dura.",
    ],
    selfCheck: [
      {
        question: "Um colega jura que ameaçar o modelo melhora a resposta. O que mostrar a ele?",
        answer:
          "Primeiro, o teste publicado: cinco modelos, quase trezentas perguntas, 25 repetições, e nenhum ganho relevante na média. Depois, a parte que explica a impressão dele: em perguntas isoladas o resultado variou bastante para os dois lados, então quem testa uma vez pode ver melhora de verdade e tirar a lição errada. Convide-o a repetir o pedido dele cinco vezes, com e sem ameaça, sem saber qual é qual na hora de julgar.",
      },
      {
        question: "Se maiúscula não ajuda, como destaco o que mais importa?",
        answer:
          "Com posição, motivo e pouca companhia. Ponha a regra importante numa parte própria, com título, e diga o que acontece se ela falhar. Tire do lado dela as preferências que disputam atenção. Se ainda assim ela falha, o destaque não era o problema: talvez outra regra peça o contrário, ou o caso não esteja descrito. Palavra em maiúscula de vez em quando não faz mal; um texto inteiro nesse tom não destaca nada.",
      },
      {
        question: "A regra veio da diretoria e ninguém sabe o motivo. Escrevo um?",
        answer:
          "Não invente. Motivo inventado vira argumento: o modelo vai usá-lo para resolver casos novos, e os colegas vão repeti-lo como se fosse oficial. Escreva `motivo a confirmar com a diretoria`, com data, e pergunte. Às vezes a resposta revela que a regra perdeu a razão de ser. Enquanto não vier, mantenha a regra como está e registre os casos em que ela deu resultado estranho.",
      },
    ],
  }),

  defineTopic("pc-regras-que-brigam", {
    summary:
      "Cruzar as regras de um pedido para achar as que se contradizem, escrever qual vence, tirar as que não mudam nada e parar de somar remendo a cada falha.",
    why: "Pedido usado há meses vira gaveta: cada falha deixou uma frase, cada pessoa acrescentou a sua, e ninguém tirou nenhuma. Um dia ele manda ser completo na linha 3 e caber em meia página na linha 19. O modelo não avisa; escolhe uma, e amanhã escolhe a outra. A resposta parece instável, a equipe culpa a ferramenta e acrescenta mais uma frase. Achar a briga e resolver por escrito devolve a previsibilidade, e quase não custa: basta uma tabela, uma tarde e coragem de apagar.",
    subtopics: [
      {
        id: "pc-regras-que-brigam--regra-contra-regra",
        text: "Tabela regra contra regra: doze regras formam 66 pares, então não cruze tudo. Junte por assunto (tamanho, tom, dado, destino) e cruze dentro de cada grupo. Em cada par, pergunte se existe uma mensagem em que obedecer a uma quebra a outra",
      },
      {
        id: "pc-regras-que-brigam--briga-escondida",
        text: "Briga escondida não usa as mesmas palavras: `explique tudo` e `meia página`; `nunca invente` e `sempre dê uma solução`; `use as palavras do cliente` e `evite gíria`. Só aparece com um caso concreto na mão",
      },
      {
        id: "pc-regras-que-brigam--quem-vence",
        text: "Escreva quem vence e o que se sacrifica: `se não couber em meia página, corte os exemplos; prazo e documento ficam`. Isso vale mais que `priorize a clareza`, porque diz exatamente que tesoura usar",
      },
      {
        id: "pc-regras-que-brigam--um-valor-um-lugar",
        text: "Um valor, um lugar: o prazo é cinco dias na regra, sete no exemplo e uma semana no molde. O modelo também aprende o número pelo exemplo. Escreva o número uma vez só e, nos outros pontos, aponte para ele: `o prazo da tabela`",
      },
      {
        id: "pc-regras-que-brigam--muitas-de-uma-vez",
        text: "Muitas de uma vez também falham: num teste de julho de 2025, com 20 modelos, os melhores cumpriram 68% de 500 instruções simultâneas. Eram instruções fáceis, incluir uma palavra num relatório. Com dezenas de regras os melhores iam bem; modelos menores caíam cedo, e as do fim da lista sofriam mais",
      },
      {
        id: "pc-regras-que-brigam--teste-de-remocao",
        text: "Teste de remoção: tire uma regra e rode os mesmos cinco casos, duas vezes cada. Se nada piorou, ela sai. Muita regra só repete o que o modelo já faria, e ocupa a atenção que faltou à importante. Comece pelas mais antigas",
      },
      {
        id: "pc-regras-que-brigam--remendo-com-data",
        text: "Remendo com data: `incluída em 12 de março, por causa do caso da matrícula em dobro; rever em junho`. A regra nascida de um susto ganha dono, motivo e dia de julgamento. Sem isso ela fica para sempre, porque ninguém sabe se pode tirar",
      },
      {
        id: "pc-regras-que-brigam--por-momento",
        text: "Agrupe por momento de uso: o que olhar antes de escrever, o que vale enquanto escreve, o que verificar antes de entregar. Regras que brigam acabam lado a lado e ficam visíveis, e quem dá manutenção sabe onde pôr a próxima",
      },
    ],
    tools: [
      "Planilha com as regras nas linhas e nas colunas",
      "Cinco casos guardados, para repetir a cada mudança",
      "Coluna de data, motivo e dono ao lado de cada regra",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "How Many Instructions Can LLMs Follow at Once? (artigo original)",
        url: "https://arxiv.org/abs/2507.11538",
        free: true,
        lang: "en",
        note: "As figuras 1 e 2 mostram a queda por modelo. O limite: a tarefa era só incluir palavras num relatório.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A parte de migração conta que regra escrita para um modelo antigo pode atrapalhar o novo.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: guia de escrita de pedidos",
        url: "https://developers.openai.com/api/docs/guides/prompt-engineering",
        free: true,
        lang: "en",
        note: "Sugere separar o texto em identidade, instruções, exemplos e contexto: um começo de arrumação para a gaveta.",
      },
    ],
    ai: {
      strategy:
        "Deixe o assistente procurar as brigas, porque ele compara a linha 3 com a 19 sem cansar. Exija uma mensagem de exemplo para cada conflito: sem ela, ele acusa brigas que nunca vão acontecer. A decisão de quem vence é sua, e às vezes precisa subir a quem criou as duas regras.",
      prompt: `Este pedido cresceu por remendo. Procure regras que se contradizem e regras que sobram. Não reescreva nada ainda.

Pedido com as linhas numeradas:
[cole; numere cada regra]

Cinco casos típicos que ele atende:
[descreva em uma linha cada, sem dado pessoal]

1. Conflitos. Para cada um: os números das regras, uma mensagem curta que obriga a escolher entre elas e o que sai de errado em cada escolha. Conflito sem mensagem que o provoque não entra.
2. Valores repetidos. Liste prazos, limites, nomes e tamanhos que aparecem em mais de um lugar e mostre as diferenças.
3. Sobras. Regras que nenhum dos cinco casos aciona e regras que repetem outra com palavras diferentes.
4. Remendos. Regras tão específicas que parecem nascidas de um único incidente. Diga o que eu deveria perguntar sobre a origem.

Feche com:
- as perguntas de "quem vence?" para eu responder, uma por conflito, com as duas opções e o que se perde em cada uma;
- a ordem em que você testaria a retirada das sobras, começando pela que menos arrisca.

Se não encontrar conflito, diga isso. Não force um para mostrar serviço.`,
    },
    challenge:
      "Monte ou recupere um pedido com pelo menos doze regras; pode ser o manual de atendimento de uma loja imaginária. Plante dois conflitos e três sobras e entregue a um colega para achar, enquanto você faz o mesmo com o dele. Resolva os conflitos com uma frase de quem vence e teste a retirada das sobras em cinco casos. Entregue a tabela dos pares cruzados, as respostas antes e depois, a lista final com data e motivo em cada regra e o que você apagou.",
    mastery: [
      "Mostra um conflito com uma mensagem que obriga a escolher.",
      "Escreve qual regra vence e o que é sacrificado.",
      "Retira uma regra e prova, com os mesmos casos, que nada piorou.",
      "Identifica um valor escrito em dois lugares com números diferentes.",
      "Registra data, motivo e dono de uma regra nova.",
    ],
    selfCheck: [
      {
        question: "Duas regras se contradizem, mas a resposta sai boa. Preciso mexer?",
        answer:
          "Precisa, porque a boa resposta de hoje foi uma escolha que ninguém fez. O modelo ficou com uma das duas, e uma palavra diferente na mensagem, ou uma atualização do produto, pode inverter. Procure um caso que obrigue a escolher e veja o que sai. Depois escreva quem vence. Custa uma linha e evita a tarde em que alguém vai jurar que `ontem funcionava`.",
      },
      {
        question: "Se modelos bons cumprem mais de cem regras, por que cortar as minhas quinze?",
        answer:
          "Porque aquele teste media regras independentes e triviais, como citar uma palavra. As suas pedem julgamento, dependem umas das outras e podem se contradizer, o que o teste evitava. E há quem mantém: quinze regras com motivo cabem na cabeça da equipe; quinze sem história viram superstição. O corte serve às pessoas tanto quanto ao modelo. Tire só o que o teste de remoção mostrar que não faz falta.",
      },
      {
        question: "Apareceu uma falha nova. Acrescento uma regra?",
        answer:
          "Por último. Primeiro leia o pedido à procura de uma frase que já trata do assunto e está vaga: consertá-la resolve sem crescer. Depois veja se a falha não é briga entre duas que existem. Se o caso é mesmo novo, escreva a regra de modo que sirva a uma família de casos, ponha data e motivo, e rode os cinco casos guardados para ter certeza de que ela não estragou nada.",
      },
    ],
  }),

  defineTopic("pc-papel-sem-magia", {
    summary:
      "Tratar o papel (`aja como…`) como atalho de vocabulário e de ponto de vista, saber o que os testes mostram que ele não dá, e decidir comparando a mesma tarefa com e sem ele.",
    why: "Muito pedido começa com um cargo pomposo, e a esperança é que o título traga competência. Nos testes publicados com perguntas de resposta certa, ele não trouxe. O papel serve para outra coisa: escolher de que lado da mesa olhar. `Leia como quem vai fiscalizar` faz procurar o que falta; `leia como quem vai pagar` faz procurar o que encarece. Quem entende essa diferença troca o elogio por uma instrução útil, evita o estereótipo que vem de carona e ganha um bom crítico de graça.",
    subtopics: [
      {
        id: "pc-papel-sem-magia--atalho",
        text: "Papel é atalho: em três palavras ele escolhe vocabulário e ângulo. `Do ponto de vista de quem atende o telefone` já traz a dúvida repetida e a pressa. Funciona melhor quando o ofício é conhecido e o que você quer é o olhar dele, não o diploma",
      },
      {
        id: "pc-papel-sem-magia--162-papeis",
        text: "O que ele não faz: um estudo revisto em outubro de 2024 pôs 162 papéis em 2.410 perguntas de fato, com modelos abertos de quatro famílias. No conjunto, nenhum ganho sobre não usar papel. E os métodos automáticos para achar o melhor papel de cada pergunta, em geral, não venceram o sorteio",
      },
      {
        id: "pc-papel-sem-magia--especialista",
        text: "`Você é especialista em…` também foi medido: em dezembro de 2025, com seis modelos e provas difíceis, o título certo em geral não melhorou os acertos, e fingir ser criança costumou piorar. Um modelo com título de outra área chegou a se recusar a responder em boa parte das tentativas",
      },
      {
        id: "pc-papel-sem-magia--trocar-por-criterio",
        text: "Troque o título pelo que ele faria: `como um grande jornalista` vira `abra com o fato, diga a fonte de cada número, nenhuma frase acima de 25 palavras`. Se você não consegue dizer o que o especialista faria diferente, o papel era só esperança",
      },
      {
        id: "pc-papel-sem-magia--caricatura",
        text: "O papel traz caricatura junto: `como uma enfermeira` pode vir com diminutivo e afago, `como um advogado`, com latim e ameaça, `como uma avó`, com receita. Peça a tarefa do ofício, e não a personagem: `confira se a orientação diz a dose, o horário e quando voltar`",
      },
      {
        id: "pc-papel-sem-magia--papeis-que-brigam",
        text: "Papéis que brigam: `vendedor entusiasmado e auditor rigoroso` numa resposta só dá um texto morno. Faça duas passadas, uma para escrever e outra para atacar, em conversas separadas, e fique você com a decisão do que aceitar",
      },
      {
        id: "pc-papel-sem-magia--leitor-dificil",
        text: "O melhor uso é o leitor difícil: o morador que não confia na prefeitura, o fornecedor à procura de brecha no contrato, a mãe com dois minutos na fila. Peça que essa pessoa diga onde parou de acreditar, e não que reescreva",
      },
      {
        id: "pc-papel-sem-magia--com-e-sem",
        text: "Com e sem: rode a mesma tarefa três vezes de cada jeito, em conversas novas, e julgue sem saber qual é qual. Separe duas perguntas: mudou o jeito de falar? mudou o acerto? A primeira pode ser motivo para manter o papel. A segunda pede prova",
      },
    ],
    tools: [
      "Dois arquivos com a mesma tarefa, um com papel e outro sem",
      "Um colega que embaralhe as respostas antes de você julgar",
      "Lista de leitores difíceis do seu trabalho",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Personas in System Prompts Do Not Improve Performances (artigo original)",
        url: "https://arxiv.org/abs/2311.10054",
        free: true,
        lang: "en",
        note: "Resumo e figura 4. O limite: perguntas de fato com uma resposta certa e modelos abertos de até 2024.",
      },
      {
        kind: "especificacao",
        title: "Prompting Science Report 4: fingir ser especialista (artigo original)",
        url: "https://arxiv.org/abs/2512.05858",
        free: true,
        lang: "en",
        note: "Os autores avisam que mediram só acerto: o papel pode servir para tom e ponto de vista.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A seção sobre papel defende o uso para foco e tom. Leia junto com os artigos e compare o que cada um promete.",
      },
    ],
    ai: {
      strategy:
        "Use o papel para receber crítica, não para receber autoridade. Descreva o leitor difícil com o que ele quer e o que já sofreu, e peça trechos, não nota. Quando sentir vontade de escrever um título importante, escreva em vez disso três coisas que essa pessoa conferiria.",
      prompt: `Quero descobrir se o papel que uso num pedido faz algum trabalho.

Meu pedido, com o papel:
[cole]

Tarefa de teste, com material inventado ou sem dado pessoal:
[cole]

1. Traduza o papel: o que alguém desse ofício faria nesta tarefa que outra pessoa não faria? Liste ações visíveis no texto, até cinco. Elogio e adjetivo não contam.
2. Diga o que esse papel pode trazer de carona: maneirismo, suposição sobre quem fala, jargão, excesso de cuidado.
3. Escreva a versão sem papel: o mesmo pedido, com as ações da parte 1 no lugar do título.
4. Diga em que o resultado das duas versões deveria ser diferente, para eu conferir quando rodar cada uma em conversa nova.
5. Sugira um leitor difícil para esta tarefa: o que ele quer, o que já deu errado com ele, em que palavra ele pararia.

Não responda à tarefa de teste. Não diga qual versão é melhor: quem compara sou eu, com as respostas embaralhadas.
Se a parte 1 ficar vazia, diga que o papel pode sair.`,
    },
    challenge:
      "Escolha uma tarefa sua que hoje começa com um papel. Escreva a versão em que o título vira três a cinco ações e rode cada uma três vezes, em conversas novas. Peça a alguém que embaralhe as seis respostas e julgue duas coisas separadas: o jeito de escrever e o acerto. Depois dê o texto preferido a um leitor difícil que você descreveu. Entregue os dois pedidos, a grade do julgamento, a crítica do leitor difícil e a decisão: o papel fica, sai ou muda de lugar.",
    mastery: [
      "Explica o que o papel muda e o que os testes não encontraram.",
      "Converte um título em ações que se conferem no texto.",
      "Compara respostas com e sem papel sem saber qual é qual.",
      "Aponta um estereótipo trazido por um papel e o elimina.",
    ],
    selfCheck: [
      {
        question:
          "O guia do fabricante recomenda papel e os artigos dizem que não ajuda. Quem está certo?",
        answer:
          "Eles falam de coisas diferentes. O guia trata de foco e tom, e ali uma frase de papel muda mesmo o jeito da resposta. Os artigos mediram acerto em prova com resposta certa, e nisso o título não rendeu. As duas informações cabem juntas: use para orientar o olhar, não espere conhecimento a mais. E, como modelos mudam, o que decide é a comparação na sua tarefa.",
      },
      {
        question: "`Aja como advogado e me diga se tenho direito` tem algum problema?",
        answer:
          "Tem dois. O papel deixa o texto com cara de parecer, com termos técnicos e segurança, sem que haja mais apoio por trás. E pede uma conclusão que depende de documento, prazo e norma que não estão na conversa. Peça outra coisa: que perguntas um advogado faria, que documentos pediria e que lei eu devo ler no site oficial. Com isso em mãos, a conversa com o profissional rende mais.",
      },
      {
        question: "Quando o papel ajuda de verdade?",
        answer:
          "Quando ele diz algo que daria trabalho explicar. `Leia como quem vai montar o móvel com a caixa aberta no chão` traz de uma vez a ordem dos passos, as mãos ocupadas e a peça que sobra. Repare que não é um título, é uma situação. Se der para descrever a situação, descreva; se o nome do ofício já basta para todos entenderem, use o nome. Nos dois casos, confira se as respostas mudaram.",
      },
    ],
  }),

  defineTopic("pc-perguntar-antes-de-fazer", {
    summary:
      "Fazer o assistente levantar, antes de começar, só as perguntas que mudam o resultado, declarar o que supôs quando não puder perguntar e juntar as respostas num pedido único.",
    why: "Diante de uma lacuna, o assistente costuma preferir entregar algo a perguntar, e a suposição vai embutida no texto sem aviso: ele escolheu que o evento é presencial, que o leitor é adulto, que o prazo conta em dias corridos. Mandar perguntar tudo também cansa, porque vêm quinze perguntas e doze não mudariam nada. O meio do caminho é pedir poucas, boas e de uma vez. O mesmo roteiro serve com gente: evita refazer o relatório porque o chefe queria outra coisa e não disse.",
    subtopics: [
      {
        id: "pc-perguntar-antes-de-fazer--pergunta-que-muda",
        text: "Pergunta que muda o resultado: se a resposta fosse outra, o texto sairia diferente? `É para imprimir ou para o celular?` muda. `Gostaria de um tom amigável?` quase nada muda. Peça que cada pergunta venha com o que ela altera",
      },
      {
        id: "pc-perguntar-antes-de-fazer--teto-e-de-uma-vez",
        text: "Teto e tudo de uma vez: até três perguntas, na mesma mensagem, da que mais muda para a que menos muda, cada uma com a resposta mais provável já sugerida. Você corrige com `1 sim, 2 não, é para pais, 3 tanto faz` em meio minuto",
      },
      {
        id: "pc-perguntar-antes-de-fazer--suposicao-declarada",
        text: "Suposição declarada, para quando não dá para perguntar: no fim da resposta, `supus evento presencial; se for on-line, mudam o segundo e o quarto parágrafo`. Quem lê sabe o que conferir e o tamanho do conserto",
      },
      {
        id: "pc-perguntar-antes-de-fazer--perguntar-ou-supor",
        text: "Perguntar ou supor depende do custo do engano. A especificação de comportamento publicada pela OpenAI segue essa linha: pergunta banal gasta o tempo da pessoa, suposição errada pode estragar o trabalho. Rascunho se supõe; mensagem que será enviada a mil pessoas se pergunta",
      },
      {
        id: "pc-perguntar-antes-de-fazer--juntar-e-reescrever",
        text: "Respondeu? Junte. Peça que ele escreva o pedido inteiro, com as respostas no lugar das lacunas, leia e só então mande executar, de preferência em conversa nova. O pedido reunido fica guardado e serve da próxima vez, sem a entrevista",
      },
      {
        id: "pc-perguntar-antes-de-fazer--respostas-antes-da-hora",
        text: "O perigo de contar aos poucos: o estudo sobre conversas em várias mensagens, de 2025, viu os modelos se adiantarem com uma resposta completa, supondo o que faltava, e depois se apegarem a ela. `Não comece antes de eu responder` é a frase que segura esse impulso",
      },
      {
        id: "pc-perguntar-antes-de-fazer--em-lote-nao-pergunte",
        text: "Em lote, perguntar trava: com oitenta fichas para classificar, a dúvida na terceira para as outras 77. Dê a regra de suposição e uma coluna `dúvida`, com o motivo em poucas palavras. No fim, você resolve as nove duvidosas juntas",
      },
      {
        id: "pc-perguntar-antes-de-fazer--entrevistar-quem-pediu",
        text: "Entreviste quem encomendou, com o mesmo espírito: o que acontece se isso não for feito? Quem vai reclamar do resultado? Tem um antigo que ficou bom? O que não pode aparecer de jeito nenhum? Quatro perguntas em cinco minutos valem mais que o parágrafo que veio por mensagem",
      },
    ],
    tools: [
      "Bloco de notas para juntar as respostas no pedido final",
      "Planilha com coluna de dúvida, nas tarefas em lote",
      "Cinco minutos com quem encomendou o trabalho",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "OpenAI: especificação de comportamento dos modelos (29 de outubro de 2026)",
        url: "https://model-spec.openai.com/2026-10-29.html",
        free: true,
        lang: "en",
        note: "Procure a parte sobre incerteza, suposições e perguntas de esclarecimento: os exemplos mostram quando perguntar e quando supor. A página avisa quando existe versão mais nova.",
      },
      {
        kind: "especificacao",
        title: "LLMs Get Lost In Multi-Turn Conversation (artigo original)",
        url: "https://arxiv.org/abs/2505.06120",
        free: true,
        lang: "en",
        note: "O apêndice F descreve por que o modelo se perde: responde cedo demais e se apoia na própria tentativa.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Explica por que `sugira` e `faça` levam a respostas diferentes: diga qual dos dois você quer.",
      },
    ],
    ai: {
      strategy:
        "Antes de ler as perguntas do assistente, anote as duas que você faria no lugar dele. Se nenhuma apareceu, o pedido engana quem lê: parece completo e não é. Responda com fatos e com o que não pode, e desconfie da pergunta que já traz a resposta que ele gostaria de dar.",
      prompt: `Quero encomendar um trabalho. Não comece antes de eu responder.

O que preciso: [uma ou duas frases, do jeito que está na sua cabeça]
O que já decidi e não muda: [lista curta]
Para quando e para quem: [preencha]

Etapa 1. Faça no máximo três perguntas, todas nesta mensagem. Para cada uma:
- a pergunta, que eu possa responder em poucas palavras;
- o que muda no resultado se a resposta for A ou B;
- a resposta que você suporia se eu não estivesse aqui.
Pergunta cuja resposta não muda nada fica de fora. Se nenhuma mudar, diga "posso começar" e liste o que está supondo.

Etapa 2. Depois das minhas respostas, escreva a encomenda completa em um texto só, como se eu tivesse contado tudo de uma vez. Marque com [supus] o que ainda não veio de mim. Espere eu aprovar ou corrigir.

Etapa 3. Só com a encomenda aprovada, faça o trabalho. No fim, repita as suposições que sobraram e diga que parágrafo mudaria se cada uma estivesse errada.

Se no meio surgir uma dúvida que invalide o que já foi feito, pare e pergunte. Se for pequena, escolha, anote e siga.`,
    },
    challenge:
      "Pegue um pedido curto que alguém fez a você, como `prepara um texto para o dia das mães da escola`. Em duas conversas novas, execute-o sem nenhuma instrução de perguntar e, depois, com o teto de três perguntas. Faça as mesmas perguntas a quem encomendou. Entregue as suposições que você encontrou escondidas na primeira resposta, as três perguntas com o que cada uma mudou, o pedido reunido e a opinião de quem encomendou sobre os dois textos, sem contar qual é qual.",
    mastery: [
      "Separa pergunta que muda o resultado de pergunta de enfeite.",
      "Encontra suposições não declaradas numa resposta pronta.",
      "Escreve a regra de suposição e a coluna de dúvida de uma tarefa em lote.",
      "Transforma perguntas e respostas num pedido único e reutilizável.",
    ],
    selfCheck: [
      {
        question: "Pedi que ele perguntasse antes, e vieram doze perguntas. Como melhorar?",
        answer:
          "Ponha teto e exija consequência: três no máximo, e cada uma dizendo o que muda conforme a resposta. Isso já derruba as de cortesia. Peça também a resposta provável, para você só confirmar. Se ainda vierem muitas importantes, o recado é outro: a tarefa não está decidida, e nenhuma quantidade de perguntas ao assistente substitui uma conversa com quem encomendou.",
      },
      {
        question: "Quando é melhor que ele simplesmente faça e diga o que supôs?",
        answer:
          "Quando errar sai barato e dá para voltar: um rascunho, uma lista de ideias, um resumo para você mesmo. Ver algo pronto, com as suposições à mostra, ajuda até a descobrir o que você queria. Pergunte antes quando o resultado vai direto para outra pessoa, quando refazer leva horas ou quando a suposição envolve prazo, dinheiro ou alguém citado pelo nome. A diferença está no preço do engano, não no tamanho do texto.",
      },
      {
        question: "Respondi às perguntas na conversa. Por que reescrever tudo num pedido?",
        answer:
          "Por três razões. A primeira: você relê a encomenda inteira e percebe a contradição que as respostas soltas escondiam. A segunda: o modelo passa a trabalhar com um texto só, sem as hipóteses que ele levantou no caminho. A terceira: na semana que vem, o pedido parecido começa pronto. São dois minutos, e o pedido reunido é o que você mostra a um colega quando ele pergunta como aquilo foi feito.",
      },
    ],
  }),
];
