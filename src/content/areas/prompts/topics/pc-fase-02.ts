import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_02: Topic[] = [
  defineTopic("pc-escolher-exemplos", {
    summary:
      "Fazer a curadoria dos exemplos que entram no pedido: começar com um, variar o assunto sem mudar a forma, limpar o caso real e descobrir quando um detalhe do exemplo vazou para a resposta.",
    why: "Exemplo ensina depressa e ensina tudo, inclusive o que você não queria. A bibliotecária mostra a ficha de um romance, e as fichas de receita passam a trazer personagem principal. O síndico cola uma ata curta, e a assembleia de três horas vira quatro linhas. Quem escolhe exemplo por ser bonito, e não pelo que ele ensina, passa a corrigir o resultado sem desconfiar da causa. Aprender a escolher, a limpar e a testar com um caso diferente tira esse defeito da raiz.",
    subtopics: [
      {
        id: "pc-escolher-exemplos--comecar-com-um",
        text: "Para ver o que cada exemplo ensina, rode sem nenhum e depois com um. O segundo entra quando você diz o que faltou no primeiro: `ele não mostra o caso sem data`. É um teste, não o número final: o Google recomenda sempre incluir exemplos, e o guia do Claude fala em 3 a 5",
      },
      {
        id: "pc-escolher-exemplos--o-que-ele-ensina",
        text: "O exemplo ensina a forma melhor que o critério. Num estudo de 2022 com 12 modelos, trocar as respostas dos exemplos por outras sorteadas quase não piorou a classificação; pesaram mais o formato, o tipo de texto e a lista de respostas possíveis. Os modelos mudaram desde então. A precaução continua boa: escreva também o critério, em palavras",
      },
      {
        id: "pc-escolher-exemplos--variar-o-assunto",
        text: "Varie o assunto e mantenha a forma. Para resumir atas de condomínio, use a do telhado, a da garagem e a da festa junina, todas com as mesmas três linhas: decisão, responsável, prazo. O que se repete é lido como regra; o que muda, como conteúdo",
      },
      {
        id: "pc-escolher-exemplos--copiado-sem-querer",
        text: "Copiado sem querer: o tamanho, a primeira palavra, um adjetivo, o nome de um bairro. Para achar o vazamento, procure na resposta nova as palavras que só existem no exemplo. Se uma delas apareceu fora de lugar, troque o exemplo antes de mexer na instrução",
      },
      {
        id: "pc-escolher-exemplos--proporcao",
        text: "Proporção: se quatro dos cinco exemplos terminam em `urgente`, você contou ao modelo que urgente é o normal. Mostre cada resposta possível ao menos uma vez, incluindo a que devolve o caso para uma pessoa, e não empilhe as iguais",
      },
      {
        id: "pc-escolher-exemplos--ordem",
        text: "A ordem pesa. Um estudo de 2021 pôs os mesmos quatro exemplos em 24 ordens: numa tarefa de classificar frases, o acerto ia de quase o melhor da época até perto do chute, e a ordem boa num modelo não valia para outro. Se a resposta parece puxar para o último exemplo, embaralhe e compare",
      },
      {
        id: "pc-escolher-exemplos--caso-real-limpo",
        text: "Caso real, limpo: troque nome, número, endereço e data por outros inventados e coerentes, e mantenha o que atrapalha, como a frase cortada, o erro de digitação e o assunto no meio do desabafo. Exemplo polido demais prepara o modelo para um mundo que não chega à sua mesa",
      },
      {
        id: "pc-escolher-exemplos--contradiz-a-regra",
        text: "Passe o exemplo pela sua própria lista de pronto. Se a regra pede até 60 palavras e o exemplo tem 90, a resposta pode seguir qualquer um dos dois. Acontece muito quando a regra muda e o exemplo antigo fica",
      },
      {
        id: "pc-escolher-exemplos--prova-diferente",
        text: "Prova com caso diferente de todos: guarde três que nunca entram no pedido, de assunto distante dos exemplos. Se um deles revelar defeito e virar exemplo, arranje outro para a prova. Caso que ensinou não serve mais para conferir",
      },
    ],
    tools: [
      "Pasta com casos reais já limpos, separados em `ensinar` e `provar`",
      "Busca do editor, para achar palavra do exemplo na resposta",
      "Assistente de chat, em conversa nova a cada rodada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: estratégias para escrever pedidos",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "Recomenda sempre incluir exemplos, com formato igual em todos, e avisa do risco de exemplo demais.",
      },
      {
        kind: "especificacao",
        title: "Rethinking the Role of Demonstrations (artigo original)",
        url: "https://arxiv.org/abs/2202.12837",
        free: true,
        lang: "en",
        note: "A figura 1 já conta a história. O limite: classificação e múltipla escolha, com modelos de 2022.",
      },
      {
        kind: "especificacao",
        title: "Fantastically Ordered Prompts (artigo original)",
        url: "https://arxiv.org/abs/2104.08786",
        free: true,
        lang: "en",
        note: "A figura 1 mostra as 24 ordens dos mesmos quatro exemplos, em modelos anteriores aos assistentes de hoje.",
      },
      {
        kind: "documentacao",
        title: "Claude: artigo de boas práticas para escrever pedidos",
        url: "https://claude.com/resources/articles/best-practices-for-prompt-engineering",
        free: true,
        lang: "en",
        note: "Sugere começar com um exemplo e avisa que os modelos atuais reparam em cada detalhe dele.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para ler seus exemplos com olhos de quem não conhece a tarefa: peça que ele deduza a regra só a partir deles. A diferença entre o que ele deduziu e o que você queria é a lista de defeitos. Não peça que ele invente os exemplos: viriam limpos demais e parecidos entre si.",
      prompt: `Vou colar os exemplos que uso num pedido, sem a instrução. Descubra o que eles ensinam por conta própria.

Exemplos, na ordem em que aparecem:
[cole de um a cinco, com entrada e saída, sem dado pessoal]

1. Escreva a tarefa e as regras que você deduz só dos exemplos, como se fosse explicar a um colega. Não peça a instrução verdadeira ainda.
2. Liste tudo o que é igual em todos: tamanho, primeira palavra, assunto, tom, tipo de pessoa, número de itens, resposta final. Para cada item, diga "parece regra" ou "parece coincidência".
3. Conte as respostas finais: quantas de cada tipo e que tipo nunca aparece.
4. Descreva dois casos reais que esses exemplos não ajudariam a resolver.

Espere. Eu vou colar a instrução verdadeira. Então:
5. Aponte onde a instrução diz uma coisa e um exemplo mostra outra, copiando os dois trechos.
6. Diga qual exemplo eu poderia tirar sem perder nada e qual coincidência eu deveria quebrar, trocando só um detalhe.

Não escreva exemplos novos completos. Diga que característica o próximo precisa ter, e eu procuro nos meus casos reais.`,
    },
    challenge:
      "Escolha uma tarefa repetida, como resumir ata ou escrever descrição de produto artesanal. Separe oito casos reais limpos: cinco para ensinar e três para provar. Rode os três de prova com nenhum exemplo, com um e com três, em conversas novas, e repita a versão de três com a ordem trocada. Entregue os casos, as doze respostas, a lista do que foi copiado sem querer e a decisão sobre quantos exemplos ficam, com o motivo de cada um.",
    mastery: [
      "Diz, para cada exemplo do pedido, o que ele ensina e que outro não ensina.",
      "Encontra na resposta um detalhe que vazou do exemplo.",
      "Limpa um caso real mantendo o que ele tem de difícil.",
      "Testa com casos que nunca apareceram no pedido.",
    ],
    selfCheck: [
      {
        question:
          "Pus cinco exemplos ótimos e as respostas ficaram todas parecidas entre si. O que houve?",
        answer:
          "Eles devem ter muito em comum além da regra: mesmo tamanho, mesma abertura, mesmo tipo de caso. O modelo não sabe o que é essencial e o que é acaso. Liste o que se repete nos cinco e quebre as coincidências uma a uma, ou fique com dois bem diferentes. Se o conteúdo precisa variar de verdade, como em ideias, talvez o melhor seja descrever o critério e não mostrar nenhum.",
      },
      {
        question: "Tenho dois exemplos bons e uma regra escrita. Se eles discordarem, quem ganha?",
        answer:
          "Não dá para contar com nenhum dos dois, e por isso a discordância precisa sumir. Confira o exemplo com a sua lista de pronto, item por item, como se fosse a resposta do assistente. O que falhar, conserte no exemplo. Faça isso sempre que mudar a regra: é comum a instrução ganhar um limite novo e o exemplo do ano passado continuar mostrando o antigo, com toda a força de um modelo aprovado.",
      },
      {
        question: "Posso pedir que o assistente crie os exemplos?",
        answer:
          "Para ensaiar, sim. Para ensinar, prefira os seus. Exemplo gerado tende a vir com frase completa, assunto comum e problema claro, e o seu dia tem mensagem pela metade e pedido misturado. Uma saída intermediária: pegue um caso real, tire os dados pessoais e peça ajuda só para trocar nomes e datas por outros coerentes. Depois confira se o que o caso tinha de difícil continua lá.",
      },
    ],
  }),

  defineTopic("pc-contraexemplo", {
    summary:
      "Usar um erro como material de ensino: o par ruim e bom, com uma diferença só e o motivo ao lado, posto no lugar certo e mantido apenas enquanto a comparação mostrar que ele ajuda.",
    why: "Há defeito que nenhuma descrição pega. Você pede que não soe como folheto, e a resposta sai com cara de folheto educado. Mostrar o erro ao lado do conserto resolve isso, porque a diferença fica visível. Só que é uma ferramenta de dois gumes: a frase ruim, escrita no pedido, vira mais um texto disponível para imitar, e um erro absurdo não ensina nada sobre o erro sutil que de fato acontece. Vale aprender a dosar, a marcar e a retirar.",
    subtopics: [
      {
        id: "pc-contraexemplo--par-com-motivo",
        text: "Três partes: ruim, bom e porquê. `Ruim: “Seu pedido foi indeferido.” Bom: “Falta a cópia do RG; envie até sexta e o pedido volta a andar.” Porquê: a pessoa precisa saber o que fazer, não o nome da decisão.` Sem o porquê, o modelo adivinha qual das diferenças importava",
      },
      {
        id: "pc-contraexemplo--quase-certo",
        text: "Erro quase certo ensina mais que erro absurdo. Ninguém precisa mostrar uma carta com xingamento. Mostre a que passaria pela revisão num dia corrido: educada, correta, sem o prazo. É ali, perto da fronteira, que o modelo decide errado",
      },
      {
        id: "pc-contraexemplo--uma-diferenca",
        text: "Uma diferença por par: se o bom é mais curto, mais simpático e ainda traz o prazo, o par ensina três coisas ao mesmo tempo e nenhuma com clareza. Conserte só o defeito que está em aula e deixe o resto igual, palavra por palavra",
      },
      {
        id: "pc-contraexemplo--frase-que-volta",
        text: "A frase proibida que volta: listar dez clichês a evitar põe dez clichês na frente de quem vai escrever. Em vez da lista, descreva o que eles têm em comum (`elogio que serviria a qualquer empresa`) e mostre o que ocupa o lugar. O guia do Claude aconselha o mesmo: dizer o que fazer",
      },
      {
        id: "pc-contraexemplo--onde-colocar",
        text: "Onde colocar: numa parte com título próprio, `Erros que já aconteceram`, depois dos exemplos bons e antes da tarefa. Dentro do par, o ruim vem primeiro e o bom fecha. Não termine o pedido com o texto ruim: ele ficaria encostado na resposta",
      },
      {
        id: "pc-contraexemplo--com-e-sem",
        text: "Compare com e sem em cinco casos, contando duas coisas: quantas vezes o defeito apareceu e o que mais mudou. Às vezes o defeito some e o texto encolhe junto, ou fica defensivo. Se com e sem deram no mesmo, o par sai",
      },
      {
        id: "pc-contraexemplo--nasce-de-falha",
        text: "O contraexemplo nasce de falha anotada: guarde a resposta ruim no dia em que ela apareceu, com data e o que ela causou, sem dado pessoal. Erro imaginado gasta espaço com um problema que talvez o modelo nem tenha",
      },
      {
        id: "pc-contraexemplo--quando-dispensar",
        text: "Quando dispensar: se dá para dizer numa linha com número ou presença (`cite o prazo na primeira frase`), diga. O par serve para o que resiste à descrição, como ironia que ofende, falsa intimidade, explicação que culpa o leitor",
      },
    ],
    tools: [
      "Caderno de falhas: data, resposta ruim, o que causou, conserto",
      "Os mesmos cinco casos, rodados com e sem o par",
      "Duas cores de marca-texto, para mostrar a única diferença do par",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Veja, na parte de formato, o conselho de dizer o que fazer em vez do que não fazer.",
      },
      {
        kind: "documentacao",
        title: "Google: estratégias para escrever pedidos",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "O modelo procura padrão em tudo que recebe como exemplo. Isso explica o risco de mostrar o errado sem marcar.",
      },
      {
        kind: "documentacao",
        title: "Claude: artigo de boas práticas para escrever pedidos",
        url: "https://claude.com/resources/articles/best-practices-for-prompt-engineering",
        free: true,
        lang: "en",
        note: "Recomenda reduzir, dentro dos exemplos, os padrões que você quer evitar.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que estrague um texto bom de um jeito específico. Ele faz isso bem, e daí sai o par com uma diferença só. Depois confira com o caderno de falhas se aquele erro acontece na sua vida. O par que só existe no treino dele fica de fora.",
      prompt: `Quero montar um par ruim e bom para um defeito que já apareceu.

O defeito, com as minhas palavras: [descreva]
A resposta em que ele apareceu: [cole, sem dado pessoal]
O que ele causou: [ligação, retrabalho, reclamação]
Um texto que eu aprovo para a mesma situação: [cole]

1. Aponte no texto ruim o trecho exato que carrega o defeito. Se houver mais de um defeito, liste e pergunte qual vamos tratar. Um par por defeito.
2. Escreva o par mínimo: pegue o texto aprovado e introduza só aquele defeito. As duas versões devem ser iguais em todo o resto.
3. Escreva o porquê em uma frase, falando do efeito em quem lê, e não de gosto.
4. Tente resolver sem o par: uma instrução de uma linha que diga o que fazer. Diga se ela basta ou o que ela deixaria passar.
5. Invente uma terceira versão que fuja do defeito e ainda assim irrite o mesmo leitor. Se for fácil, o meu porquê está fraco.

Não use erro exagerado. Não acrescente palavras que eu proibi à lista de exemplos bons.
Termine com um teste: três situações em que eu rodaria o pedido com e sem o par, e o que contar em cada resposta.`,
    },
    challenge:
      "Durante uma semana, anote respostas ruins de um assistente ou mensagens ruins de um serviço qualquer. Escolha dois defeitos que se repetiram e monte um par para cada um, com uma única diferença grifada e o porquê. Rode cinco casos com e sem os pares, em conversas novas, contando o defeito e um efeito colateral. Entregue o caderno, os dois pares, a contagem das vinte respostas e a decisão sobre cada par: fica, vira instrução de uma linha ou sai.",
    mastery: [
      "Monta um par com uma única diferença e explica o motivo.",
      "Escolhe um erro que passaria pela revisão, e não um absurdo.",
      "Mostra, com contagem, se o par reduziu o defeito e o que mais mudou.",
      "Transforma um par em instrução de uma linha quando isso basta.",
    ],
    selfCheck: [
      {
        question: "Escrevi `não use a palavra incrível` e ela apareceu. O que fazer?",
        answer:
          "Primeiro, tire a palavra do pedido e diga o que ocupa o lugar dela: `descreva o produto por medida, material e uso`. Assim o modelo tem o que escrever em vez de só um buraco para evitar. Se precisar mesmo barrar um termo, por exigência legal ou de marca, mantenha a proibição e confira com a busca do editor, que não falha. A proibição escrita reduz a chance; quem garante é a busca.",
      },
      {
        question: "Quantos contraexemplos cabem num pedido?",
        answer:
          "Os que a contagem justificar, e costuma sobrar pouco. Cada par ocupa espaço e traz para dentro um texto que você não quer ver de novo. Comece pelo defeito que mais custou no mês, teste, e só depois pense no segundo. Se juntou cinco, olhe se três não são o mesmo problema visto de ângulos diferentes: falta de próximo passo, por exemplo, explica muita mensagem fria.",
      },
      {
        question:
          "Mostrei o texto ruim e o bom, e ele passou a escrever tudo igual ao bom. É o esperado?",
        answer:
          "É o risco de qualquer exemplo: o bom virou molde. Veja se você deu um par só, sobre um assunto só. Diga no pedido o que o par ensina e o que ele não ensina: `repare apenas em como o prazo aparece; assunto e tamanho mudam conforme o caso`. Se não resolver, troque por dois pares curtos de situações bem diferentes, com o mesmo defeito. A repetição do defeito em contextos distintos mostra qual é a lição.",
      },
    ],
  }),

  defineTopic("pc-separar-instrucao-de-material", {
    summary:
      "Marcar onde termina a sua ordem e começa o texto colado, com título, etiqueta ou cerca, e resolver os casos em que a marca falha: nome vago, marca repetida no material, etiqueta aberta e formatação que some ao colar.",
    why: "Você cola uma carta que termina em `responda até sexta-feira` e pede um resumo. O assistente responde à carta. Para ele, tudo chegou como um texto só, e a ordem mais recente parecia ser aquela. Quando o pedido tem uma frase e o material tem três páginas, a sua voz é a menor da sala. Marcar as partes custa dez segundos e evita esse tipo de confusão. Também ajuda quem vai usar o pedido depois de você, que passa a ver onde se cola o material novo.",
    subtopics: [
      {
        id: "pc-separar-instrucao-de-material--tres-partes",
        text: "Três partes com funções diferentes: instrução (o que fazer), material (sobre o quê) e pergunta (o que responder agora). Num pedido que se repete, só o material e a pergunta mudam. Se você não consegue pintar cada frase com uma das três cores, o modelo também não consegue",
      },
      {
        id: "pc-separar-instrucao-de-material--titulo-etiqueta-cerca",
        text: "Título, etiqueta e cerca: uma linha `Material:`; um par `<ata>` e `</ata>`, que abre e fecha; ou uma linha de sinais, como `=====`, antes e depois. Texto curto se resolve com título. Material longo ou mais de um documento pede etiqueta, porque ela diz onde acaba",
      },
      {
        id: "pc-separar-instrucao-de-material--nome-que-diz",
        text: "Nome que diz o que há dentro: `<contrato_2024>` e `<contrato_proposto>`, em vez de `<texto1>` e `<texto2>`. A instrução usa o mesmo nome: `aponte o que mudou de contrato_2024 para contrato_proposto`. Não existe nome secreto que funcione melhor",
      },
      {
        id: "pc-separar-instrucao-de-material--marca-repetida",
        text: "Material que já usa a sua marca: um relatório cheio de linhas tracejadas confunde a cerca de traços, e um manual com o capítulo `Instruções` briga com o seu título `Instruções`. Antes de colar, busque a marca no material. Se ela aparecer, escolha outra, como `===MATERIAL===`",
      },
      {
        id: "pc-separar-instrucao-de-material--varios-documentos",
        text: "Vários documentos: cada um com número, título e data dentro da marca, `Documento 2: ata de 14 de maio de 2026`. Peça que a resposta cite o número. Se dois tiverem o mesmo título, acrescente o que os distingue, ou a resposta misturará os dois sem avisar",
      },
      {
        id: "pc-separar-instrucao-de-material--marca-que-nao-fecha",
        text: "Marca que não fecha: esquecido o `</ata>`, a sua pergunta passa a fazer parte da ata. Confira com a busca: o número de aberturas tem de ser igual ao de fechamentos. Num pedido que a equipe reaproveita, deixe o par pronto, com `[cole aqui]` no meio",
      },
      {
        id: "pc-separar-instrucao-de-material--quanto-mexe",
        text: "Quanto o formato mexe: num estudo de 2023, com modelos abertos, mudar só espaços, dois-pontos e maiúsculas entre pedidos equivalentes variou o acerto em cerca de 10 pontos na média, e em até 76 no pior caso, com o LLaMA-2-13B. Em 2024, pesquisadores da Microsoft viram o GPT-3.5 variar bastante e o GPT-4, no conjunto, menos. Nenhum formato venceu em tudo: teste no seu",
      },
      {
        id: "pc-separar-instrucao-de-material--markdown-que-some",
        text: "Markdown que some ao colar: Markdown é a escrita em que `#` vira título e asteriscos viram negrito. No chat fica bonito; no e-mail ou no sistema interno, aparecem os sinais crus, ou a tabela desmancha. Diga onde será colado e peça `texto simples, sem asterisco nem cerquilha`",
      },
      {
        id: "pc-separar-instrucao-de-material--organiza-nao-protege",
        text: "Marca organiza, não protege. Se o material foi escrito por outra pessoa e contém uma ordem disfarçada, a etiqueta reduz a confusão, mas não impede que o modelo a siga. Material de fora pede outros cuidados, vistos na fase de segurança desta trilha",
      },
    ],
    tools: [
      "Busca do editor, para contar aberturas e fechamentos",
      "Bloco de notas simples, que mostra os sinais escondidos",
      "Modelo de pedido com as etiquetas prontas e o lugar de colar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A parte sobre texto longo mostra vários documentos, cada um na sua etiqueta, com número e fonte.",
      },
      {
        kind: "especificacao",
        title: "Quantifying Language Models' Sensitivity to Spurious Features (artigo original)",
        url: "https://arxiv.org/abs/2310.11324",
        free: true,
        lang: "en",
        note: "O resumo traz o número de 76 pontos e o modelo em que foi medido. São modelos abertos de 2023.",
      },
      {
        kind: "especificacao",
        title: "Does Prompt Formatting Have Any Impact on LLM Performance? (artigo original)",
        url: "https://arxiv.org/abs/2411.10541",
        free: true,
        lang: "en",
        note: "Compara texto simples, Markdown e dois formatos de programa (JSON e YAML) em modelos GPT-3.5 e GPT-4. Não testou etiquetas XML.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: guia de escrita de pedidos",
        url: "https://developers.openai.com/api/docs/guides/prompt-engineering",
        free: true,
        lang: "en",
        note: "Mostra títulos em Markdown e etiquetas trabalhando juntos no mesmo pedido.",
      },
    ],
    ai: {
      strategy:
        "Antes de confiar numa separação, pergunte ao assistente o que ele entendeu como ordem e o que entendeu como material, sem executar nada. É um teste rápido e mostra na hora a etiqueta aberta ou a frase do documento que ele tomou como instrução.",
      prompt: `Antes de fazer qualquer tarefa, quero saber como você leu este pedido. Não execute nada dele.

=====INICIO DO PEDIDO EM TESTE=====
[cole o pedido inteiro, com o material dentro, sem dado pessoal]
=====FIM DO PEDIDO EM TESTE=====

Responda em cinco partes:
1. Instruções: copie cada frase que você entendeu como ordem minha.
2. Material: diga onde começa e onde termina cada documento, copiando as cinco primeiras e as cinco últimas palavras.
3. Pergunta: o que você responderia agora, em uma linha.
4. Zona cinzenta: frases dentro do material que têm cara de ordem, e frases minhas que podem ser confundidas com o material.
5. Marcas: liste as que encontrou, quantas abrem, quantas fecham e se alguma também aparece dentro do material.

Depois proponha o mínimo de mudança: que marca trocar, que nome dar, onde fechar. Mostre só as linhas que mudam, sem reescrever o pedido.

Se eu disser que o resultado vai para e-mail, planilha ou sistema interno, avise que sinais de formatação apareceriam crus ali e qual instrução evita isso.`,
    },
    challenge:
      "Monte um pedido com três documentos curtos, inventados por você: um deve conter uma ordem no meio (`responda até sexta`), outro, uma linha de traços, e o terceiro, um capítulo chamado `Instruções`. Peça a comparação entre eles primeiro sem marca nenhuma e depois com etiquetas de nome claro. Cole a resposta final num e-mail para você mesmo. Entregue os dois pedidos, as duas respostas, a confusão que a versão sem marca causou, se causou, e o que apareceu de sujeira no e-mail.",
    mastery: [
      "Separa instrução, material e pergunta com marcas que não aparecem no material.",
      "Acha uma etiqueta aberta pela contagem de aberturas e fechamentos.",
      "Identifica vários documentos por número, título e data e pede a citação do número.",
      "Entrega texto que não se desmancha ao ser colado no destino.",
    ],
    selfCheck: [
      {
        question: "Preciso mesmo dessas etiquetas com sinais de maior e menor?",
        answer:
          "Nem sempre. Para um parágrafo colado, `Texto:` numa linha própria já resolve, e os guias atuais dizem que os modelos novos se viram bem com títulos claros. A etiqueta ganha quando há mais de um documento, quando o material é longo ou quando o pedido será reaproveitado, porque ela marca também o fim. O critério é prático: se alguém que não conhece o assunto consegue circular o material com uma caneta, está bom.",
      },
      {
        question:
          "O estudo fala em 76 pontos de diferença por causa do formato. Devo me preocupar?",
        answer:
          "Leia o número com o endereço dele: um modelo aberto de 2023, com 13 bilhões de parâmetros, na tarefa que mais variou, entre dez formatos sorteados. Na média, a variação foi bem menor. Outro estudo, de 2024, viu o modelo maior oscilar menos que o menor. A lição que sobra é modesta: formato pode mudar o resultado, não se sabe de antemão para que lado, e trocar o formato de um pedido que funciona merece uma rodada de teste.",
      },
      {
        question: "Coloquei a carta entre etiquetas e ele ainda assim respondeu à carta. Por quê?",
        answer:
          "Confira três coisas. A etiqueta fecha? Se não, a sua pergunta foi lida como parte da carta. A pergunta aparece depois do material? Se só veio antes, três páginas a separam da resposta. E a instrução diz o que fazer com o conteúdo? `A carta abaixo é material; não a responda; resuma em três linhas para a diretora` não deixa dúvida. Se as três estiverem certas, teste em conversa nova: a anterior pode estar puxando.",
      },
    ],
  }),

  defineTopic("pc-ordem-das-partes", {
    summary:
      "Decidir o que abre e o que fecha o pedido, e também a resposta: material longo no alto, pergunta no fim, parte fixa separada da que muda, motivo antes da nota e opções em ordem que não decida por você.",
    why: "Duas pessoas escrevem o mesmo pedido, com as mesmas frases, em ordens diferentes, e recebem respostas de qualidade diferente. Parece injusto e tem explicação: o texto da resposta é escrito logo depois da última linha lida, e cada campo da resposta se apoia no que já foi escrito antes dele. Se a nota vem primeiro, o motivo é escrito para combinar com ela. Ordem é o ajuste mais barato que existe: não acrescenta nenhuma palavra e dá para testar em cinco minutos.",
    subtopics: [
      {
        id: "pc-ordem-das-partes--frase-de-ligacao",
        text: "Material no alto, pergunta no fim, e uma frase que ligue as duas: `com base no regulamento acima, a reforma da varanda precisa de aprovação?`. Google e Anthropic dão o mesmo conselho para texto longo; a Anthropic relata até 30% de melhora em testes dela, sobretudo com vários documentos",
      },
      {
        id: "pc-ordem-das-partes--fixo-e-variavel",
        text: "O que não muda vem num bloco só, no começo: quem lê, regras, molde. O que muda a cada uso, como o caso do dia, vem no fim. Fica fácil de colar sem apagar uma regra por acidente. Para quem usa a interface de programação, começo idêntico ainda sai mais barato e mais rápido, porque é reaproveitado",
      },
      {
        id: "pc-ordem-das-partes--motivo-antes-da-nota",
        text: "Motivo antes da nota: peça trecho, comentário e só então a nota. Num teste de 2024, o GPT-3.5, obrigado a responder num formato rígido de programa (JSON), punha a resposta antes do raciocínio e foi muito pior na tarefa de juntar a última letra de cada palavra. Nota escrita primeiro transforma o motivo em defesa da nota",
      },
      {
        id: "pc-ordem-das-partes--ordem-de-quem-le",
        text: "A ordem boa para fazer não é a boa para ler. Quem decide quer a conclusão no alto. Peça as duas coisas em sequência: primeiro a análise com motivos, depois `a versão para a diretora, com a decisão na primeira linha`. Entregue só a segunda e guarde a primeira",
      },
      {
        id: "pc-ordem-das-partes--repetir-no-fim",
        text: "Repetir no fim ajuda quando há páginas entre a regra e a resposta: uma linha, com as mesmas palavras, sobre o que não pode falhar. Em pedido de dez linhas, repetição é ruído, e repetição com outras palavras cria duas regras parecidas para o modelo conciliar",
      },
      {
        id: "pc-ordem-das-partes--ordem-das-opcoes",
        text: "Ordem das opções: diante de `A, B ou C`, a posição pode pesar na escolha. Um estudo de 2023 deixou a resposta certa sempre na letra A dos exemplos, e os modelos passaram a favorecer a letra A. Troque a ordem e pergunte de novo: se a escolha mudou, ela não era do conteúdo",
      },
      {
        id: "pc-ordem-das-partes--ordem-dos-passos",
        text: "Ordem dos passos dentro da tarefa: `escreva a resposta e confira o prazo no edital` convida a conferir depois de já ter escrito o prazo errado. Vire: `copie do edital o prazo e o documento exigido; com eles, escreva a resposta`",
      },
      {
        id: "pc-ordem-das-partes--duas-ordens",
        text: "Duas ordens, mesmos casos: copie o pedido, mude só a posição de um bloco e rode cinco casos em cada versão, duas vezes. Compare com a sua lista de pronto, sem olhar qual é qual. Se empatou, fique com a mais fácil de manter e pare por aí",
      },
    ],
    tools: [
      "Editor que permita arrastar blocos inteiros",
      "Cinco casos e a lista de pronto já combinada",
      "Folha com três faixas: fixo, material, pergunta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "A parte sobre texto longo traz a recomendação de pôr o material no alto e o número de 30%.",
      },
      {
        kind: "documentacao",
        title: "Google: estratégias para escrever pedidos",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "Na parte sobre refinar o pedido, sugere trocar a ordem de exemplos, contexto e entrada para comparar.",
      },
      {
        kind: "documentacao",
        title: "Claude: cache de prompt",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-caching",
        free: true,
        lang: "pt-BR",
        note: "É assunto de quem programa. Basta entender por que o começo igual, repetido, pode ser reaproveitado.",
      },
      {
        kind: "especificacao",
        title: "Let Me Speak Freely? (artigo original)",
        url: "https://arxiv.org/abs/2408.02442",
        free: true,
        lang: "en",
        note: "O trecho dos resultados conta o caso da resposta escrita antes do motivo. São modelos de baixo custo, de 2024.",
      },
      {
        kind: "especificacao",
        title: "Language Models Don't Always Say What They Think (artigo original)",
        url: "https://arxiv.org/abs/2305.04388",
        free: true,
        lang: "en",
        note: "O teste da resposta sempre na letra A, com GPT-3.5 e Claude 1.0.",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao assistente qual ordem é melhor: ele responderá com uma teoria. Peça que monte a segunda versão movendo um bloco e nada mais, e rode as duas. Ele é útil também para achar referência perdida, como um `acima` que deixou de estar acima depois da troca.",
      prompt: `Quero testar a ordem de um pedido sem mudar o conteúdo.

Pedido atual, com os blocos numerados:
[1] [cole]
[2] [cole]
[3] [cole]

O que muda a cada uso: [bloco ou trecho]
O defeito que me incomoda: [exemplo: esquece o limite de palavras quando o texto é longo]

Faça assim:
1. Classifique cada bloco: fixo, material ou pergunta. Se um bloco misturar dois tipos, mostre onde cortar.
2. Proponha uma única mudança de posição que tenha relação com o defeito. Explique em duas frases o que espera que melhore e o que pode piorar.
3. Escreva a versão nova movendo só esse bloco. Nenhuma palavra muda, com uma exceção: referências como "acima", "abaixo" e "a seguir". Liste as que precisou corrigir.
4. Olhe a ordem dos campos da resposta. Se uma nota, categoria ou conclusão vem antes do motivo, aponte e sugira a troca.
5. Se houver lista de opções, escreva a mesma lista em outra ordem, para eu perguntar duas vezes.

Não diga qual versão vai ganhar. Termine com a folha de teste: cinco linhas, duas colunas e o critério que decide, tirado do defeito que descrevi.`,
    },
    challenge:
      "Pegue um pedido com material longo, como um regulamento de dez páginas e uma pergunta. Prepare três ordens com as mesmas palavras: pergunta antes, pergunta depois e pergunta depois com frase de ligação. O guia do Claude fala de textos bem maiores, acima de 20 mil tokens (pedaços de palavra); com dez páginas, não ver diferença também é resultado. Rode cinco perguntas de resposta conhecida em cada uma. Em seguida, peça uma avaliação de três textos com nota antes do motivo e com motivo antes da nota. Entregue a grade de acertos, as notas dos dois jeitos e a ordem que você adotou, dizendo também onde não houve diferença.",
    mastery: [
      "Separa a parte fixa da que muda e explica o ganho disso.",
      "Pede o motivo antes da nota e mostra o efeito num caso.",
      "Detecta uma escolha que mudou só porque a ordem das opções mudou.",
      "Compara duas ordens com os mesmos casos, sem alterar o texto.",
    ],
    selfCheck: [
      {
        question: "O guia manda pôr a pergunta no fim. Devo reordenar todos os meus pedidos?",
        answer:
          "Só os que têm material longo e estão falhando. A recomendação nasceu de texto extenso, com vários documentos, e o ganho relatado é de teste da própria empresa. Num pedido de quinze linhas, a ordem pesa menos, e mexer no que funciona traz risco sem prêmio. Comece pelo pedido que mais incomoda, mova um bloco, compare em cinco casos e registre. Se não mudou nada, você ganhou a informação de que o defeito mora em outro lugar.",
      },
      {
        question:
          "Quero a conclusão no começo do relatório. Isso não contraria o motivo antes da nota?",
        answer:
          "Contraria só se você pedir tudo de uma vez. São dois textos com leitores diferentes. O primeiro é a análise, na ordem em que se pensa: trecho, comentário, conclusão. O segundo é o relatório, na ordem em que se lê: conclusão, razões principais, detalhes. Peça o segundo a partir do primeiro, na mesma conversa, e confira se a conclusão continuou igual. Nos modelos que já raciocinam antes de responder, a diferença pode ser menor: teste.",
      },
      {
        question:
          "Perguntei qual de três fornecedores escolher e ele indicou o primeiro da lista. Confio?",
        answer:
          "Ainda não. Repita em conversa nova com a lista em outra ordem. Se a indicação acompanhar o fornecedor, ótimo, ela vem do conteúdo. Se acompanhar a posição, o modelo não tem base para escolher, e a primeira linha levou vantagem. Nesse caso, falta critério no pedido: diga o que pesa, como prazo, garantia e distância, peça a tabela com os três avaliados item por item e deixe a escolha para depois da tabela, ou para você.",
      },
    ],
  }),

  defineTopic("pc-molde-da-resposta", {
    summary:
      "Desenhar a resposta à mão antes de pedir: partes com título, ordem e tamanho, lugar para o que não consta e para a dúvida, coluna de origem, e nada que obrigue o modelo a preencher por preencher.",
    why: "Quem não decide a forma recebe a do modelo: uma abertura simpática, cinco tópicos em negrito, um resumo do que acabou de dizer e uma oferta de ajuda. Dá para usar uma vez. Na décima, cada resposta veio de um jeito, ninguém acha a informação no mesmo lugar e a comparação entre casos vira trabalho manual. Um molde de meia página conserta isso para a equipe toda. Ele tem um perigo próprio, porém: cada espaço em branco pede para ser preenchido, haja ou não o que dizer.",
    subtopics: [
      {
        id: "pc-molde-da-resposta--rascunho-a-mao",
        text: "Rascunhe a resposta ideal à mão, com um caso de verdade, antes de escrever o pedido. O que você riscou para caber é a prioridade; o que foi buscar em outro lugar é material que falta anexar. Se nem você consegue escrever o ideal, o modelo não tem como adivinhar",
      },
      {
        id: "pc-molde-da-resposta--partes-com-tamanho",
        text: "Partes com título fixo, ordem e tamanho: `Situação (uma frase). O que mudou (até três itens). O que preciso de você (uma linha, com data).` Escreva o tamanho em cada parte: um limite geral pode ser gasto todo na primeira",
      },
      {
        id: "pc-molde-da-resposta--nao-consta-e-duvida",
        text: "Dois espaços diferentes: `não consta` é ausência no material; `dúvida` é presença confusa, como duas datas para o mesmo evento. Quem recebe age de modo diferente: no primeiro caso, pede o documento; no segundo, pergunta a alguém",
      },
      {
        id: "pc-molde-da-resposta--coluna-de-origem",
        text: "Coluna de origem: ao lado de cada dado, a página ou o item de onde veio. Serve a quem confere e muda o próprio preenchimento, porque dado sem origem fica à vista. Se a coluna vier cheia de `documento`, sem lugar, peça a página e três palavras do trecho",
      },
      {
        id: "pc-molde-da-resposta--obriga-a-inventar",
        text: "Molde que obriga a inventar: `Três riscos:`, `Data da reunião: ___`, `Próximos passos` num texto que não trouxe nenhum. Troque por `até três riscos`, `data, se houver` e uma frase para o vazio. Teste com um documento pobre: o que o molde faz com quase nada?",
      },
      {
        id: "pc-molde-da-resposta--niveis",
        text: "Níveis de detalhe no mesmo molde: uma linha para o assunto do e-mail, um parágrafo para quem decide, uma página para quem executa. Cada nível precisa fazer sentido sozinho, porque muita gente para no primeiro. Confira se o número da linha é o mesmo da página",
      },
      {
        id: "pc-molde-da-resposta--so-o-miolo",
        text: "Só o miolo: `comece direto pelo título Situação e termine no último item, sem abertura, sem despedida, sem oferta de continuar`. Dizer por onde começar e onde parar funciona melhor que pedir `sem enrolação`, porque é uma instrução que se vê cumprida",
      },
      {
        id: "pc-molde-da-resposta--um-por-leitor",
        text: "Um molde por leitor: o do plantão que assume o turno começa pelas pendências; o da coordenação, pelos números da semana. Tentar servir aos dois cria um formulário comprido que cada um lê pela metade. Dois moldes curtos, mesma fonte de dados",
      },
      {
        id: "pc-molde-da-resposta--molde-no-pedido",
        text: "Mostre o molde como ele deve sair, com as lacunas entre colchetes, em vez de descrevê-lo em prosa. A forma do pedido puxa a da resposta: pedido cheio de tópicos recebe tópicos, pedido em parágrafos recebe parágrafos. É o que o guia do Claude observa sobre formato",
      },
    ],
    tools: [
      "Papel e caneta, para o rascunho da resposta ideal",
      "Três documentos de teste: um rico, um pobre e um confuso",
      "A pessoa que vai receber a resposta, por dez minutos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: aumentar a consistência da saída",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/increase-consistency",
        free: true,
        lang: "pt-BR",
        note: "Mostra um relatório descrito parte por parte. A técnica de pré-preencher a resposta não vale nos modelos novos.",
      },
      {
        kind: "documentacao",
        title: "Claude: melhores práticas de prompting",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
        note: "Leia a parte de formato da resposta: dizer o que fazer e escrever o pedido no estilo que se espera.",
      },
      {
        kind: "documentacao",
        title: "Google: estratégias para escrever pedidos",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
        note: "Leia a parte sobre formato da resposta. Pule a de completar uma resposta já começada, que nem todo modelo atual aceita.",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente o seu rascunho feito à mão e peça que ele ache o defeito do molde, e não que o embeleze. O teste decisivo é o documento pobre: se um material com três informações rende um relatório cheio, o molde está fabricando. Mostre o resultado a quem vai ler antes de adotar.",
      prompt: `Desenhei um molde de resposta e quero achar os defeitos dele antes de usar com a equipe.

Meu rascunho da resposta ideal, escrito à mão para um caso real:
[cole, sem dado pessoal]

O molde que tirei dele:
[títulos, tamanho de cada parte, espaços para preencher]

Quem lê e o que faz depois: [preencha]

Etapa 1. Preencha o molde com este material pobre, que tem poucas informações de propósito:
[cole um texto curto e incompleto]
Depois do molde preenchido, liste cada espaço em que você ficou tentado a completar com algo que o texto não diz.

Etapa 2. Critique o molde:
- espaço que exige quantidade fixa;
- parte que repete outra;
- informação que o leitor precisa para agir e que não tem lugar;
- título que duas pessoas preencheriam de modos diferentes;
- falta de lugar para "não consta" ou para dúvida.

Etapa 3. Mostre o molde corrigido com o mínimo de mudança, no formato em que deve sair, com lacunas entre colchetes e o tamanho de cada parte. Diga por qual palavra a resposta começa e em que ponto termina.

Não acrescente partes "para ficar completo". Se o molde puder ficar menor, mostre o que sai.`,
    },
    challenge:
      "Escolha uma resposta que se repete no seu trabalho, como a passagem de turno, o resumo de reunião ou o retorno a um candidato. Escreva uma à mão, tire dela o molde e rode com três materiais: um rico, um pobre e um com informação contraditória. Mostre os três resultados a quem recebe esse texto e pergunte o que ela pulou. Entregue o rascunho, o molde antes e depois, as três respostas e a lista de espaços que inventaram conteúdo, com o conserto de cada um.",
    mastery: [
      "Extrai o molde de uma resposta escrita à mão.",
      "Dá tamanho e ordem a cada parte e diz onde a resposta começa e termina.",
      "Acha, com um documento pobre, o espaço que força invenção.",
      "Diferencia ausência de informação de informação duvidosa.",
    ],
    selfCheck: [
      {
        question:
          "Meu molde tem quinze campos e as respostas vêm completas. Por que eu deveria desconfiar?",
        answer:
          "Porque é difícil um material real trazer quinze informações pedidas. Pegue uma dessas respostas e procure no original os cinco campos menos comuns. Se algum não estiver lá, o molde está empurrando o modelo a completar. A saída é dar a cada campo uma frase para o vazio e perguntar ao leitor quais ele usa. O que ninguém usa sai, e o risco de invenção diminui junto com o tamanho.",
      },
      {
        question: "Pedi texto corrido e veio cheio de tópicos. O que tentar?",
        answer:
          "Olhe para o próprio pedido: se ele está escrito em lista, com títulos e marcadores, a resposta tende a imitar. Reescreva-o em parágrafos e diga a forma pelo lado positivo: `três parágrafos corridos, de quatro a seis linhas, ligados entre si`. Mostrar um parágrafo no estilo certo ajuda ainda mais. A frase `não use tópicos` sozinha deixa o modelo sem saber o que pôr no lugar.",
      },
      {
        question:
          "A resposta segue o molde, mas quem recebe continua ligando para perguntar. O que falta?",
        answer:
          "Anote o que a pessoa pergunta na ligação: é o campo que falta, ou o que está enterrado. É comum o molde ter sido desenhado pela ordem em que o dado chega, e não pela decisão de quem lê. Ponha no alto o que ela precisa fazer e até quando, e deixe o histórico embaixo. Depois peça que ela leia uma resposta nova e diga em voz alta o próximo passo. Se acertar sem perguntar, o molde ficou bom.",
      },
    ],
  }),

  defineTopic("pc-resposta-para-planilha", {
    summary:
      "Pedir no chat uma resposta que a planilha abre sem conserto: separador certo, vírgula decimal e data sem ambiguidade, lista fechada de valores, uma linha por item e a contagem que prova que nada sumiu.",
    why: "A lista fica perfeita na tela e desmorona na planilha: o preço vira texto, a data troca o dia pelo mês, a observação com ponto e vírgula empurra o resto para a coluna errada. Consertar à mão come o tempo que a ferramenta tinha poupado, e o pior erro nem aparece, porque a soma dá um número plausível. Planilha não interpreta intenção, segue regra de separador e de região. Aprender meia dúzia dessas regras e pedir já no formato certo resolve sem escrever uma linha de programa.",
    subtopics: [
      {
        id: "pc-resposta-para-planilha--separador",
        text: "Separador: CSV é o arquivo de texto em que um sinal divide as colunas. O nome vem de vírgula, em inglês, mas no Brasil a vírgula já está ocupada pelos centavos. Peça ponto e vírgula, ou tabulação se for colar direto, e diga isso: `colunas separadas por ponto e vírgula, com cabeçalho`",
      },
      {
        id: "pc-resposta-para-planilha--aspas-e-quebra",
        text: "Dentro do campo: se a observação contém o separador, aspas ou uma quebra de linha, o campo inteiro vai entre aspas duplas, e aspas internas são dobradas. Está nas regras 6 e 7 da RFC 4180, o documento que descreve o formato. Mais simples ainda é pedir `observação em uma linha, sem ponto e vírgula`",
      },
      {
        id: "pc-resposta-para-planilha--virgula-e-data",
        text: "Número e data: `1.250,50` aqui é `1,250.50` em inglês, e `03/04` é abril ou março conforme a região. Peça número com vírgula decimal e sem ponto de milhar, e data no formato `2026-04-03`, que não tem duas leituras. Diga a unidade no cabeçalho, nunca na célula",
      },
      {
        id: "pc-resposta-para-planilha--lista-fechada",
        text: "Lista fechada: `situação` só pode ser `aberto`, `em análise` ou `resolvido`, escritos exatamente assim, em minúscula. Sem isso, o filtro mostra `Resolvido`, `resolvida` e `ok` como três coisas. Inclua `outro`, com uma coluna para explicar: é ali que aparece a categoria que você esqueceu",
      },
      {
        id: "pc-resposta-para-planilha--uma-linha-por-item",
        text: "Uma linha por item, com o número que já vinha no original: 48 recibos entram, 48 linhas saem. Peça no fim, fora da tabela, quantos itens leu e quais não conseguiu ler. Depois conte você, na planilha, porque o total que ele escreve também é texto gerado",
      },
      {
        id: "pc-resposta-para-planilha--sinal-de-igual",
        text: "Célula que começa com `=`, `+`, `-` ou `@` pode ser lida como fórmula. Se o texto veio de desconhecidos, como um formulário público, isso vira porta para golpe, que a OWASP, organização de segurança, chama de injeção de CSV. Importe essas colunas como texto e deixe desligada a opção de avaliar fórmulas",
      },
      {
        id: "pc-resposta-para-planilha--zero-a-esquerda",
        text: "Zero à esquerda e número comprido: CEP, matrícula e código de barras são texto, embora só tenham algarismos. A planilha come o zero e arredonda o longo. Ao importar, marque a coluna como texto; se já estragou, refaça a importação, porque o zero perdido não volta sozinho",
      },
      {
        id: "pc-resposta-para-planilha--json-lido-por-gente",
        text: 'JSON é outro formato de dados, em pares como `"prazo": "2026-04-03"`, entre chaves. Um colega de sistemas pode pedi-lo. Para conferir a olho: nome do campo igual em todos os itens, aspas retas, vírgula entre pares e nenhuma depois do último. Quem consome é um programa, então não improvise campo novo',
      },
      {
        id: "pc-resposta-para-planilha--pensar-depois-formatar",
        text: "Pensar livre, formatar depois: em 2024, um estudo com cinco modelos de baixo custo viu o acerto cair em problemas de raciocínio quando a resposta tinha de sair em formato rígido. Responder em texto e converter em seguida quase não perdeu. Para só classificar, o formato rígido às vezes até ajudou. Separe em dois pedidos quando houver julgamento",
      },
    ],
    tools: [
      "LibreOffice Calc, grátis, com a tela de importação de texto",
      "Editor de texto simples, para ver o separador de verdade",
      "Uma tabela de teste com cinco linhas maldosas",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4180: formato comum de arquivos CSV",
        url: "https://www.rfc-editor.org/info/rfc4180/",
        free: true,
        lang: "en",
        note: "São poucas páginas. Leia as sete regras da seção 2, com exemplos.",
      },
      {
        kind: "documentacao",
        title: "LibreOffice: importação de texto",
        url: "https://help.libreoffice.org/latest/pt-BR/text/shared/00/00000208.html",
        free: true,
        lang: "pt-BR",
        note: "Explica separador, idioma dos números, coluna como texto e a opção de avaliar fórmulas.",
      },
      {
        kind: "documentacao",
        title: "OWASP: injeção de CSV",
        url: "https://owasp.org/www-community/attacks/CSV_Injection",
        free: true,
        lang: "en",
        note: "Lista os sinais perigosos no começo da célula e avisa que os consertos no Excel podem se desfazer ao salvar.",
      },
      {
        kind: "especificacao",
        title: "Let Me Speak Freely? (artigo original)",
        url: "https://arxiv.org/abs/2408.02442",
        free: true,
        lang: "en",
        note: "Resumo e figuras 2 e 3 bastam: raciocínio perde com formato rígido, classificação nem sempre.",
      },
      {
        kind: "documentacao",
        title: "Claude: saídas estruturadas",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/structured-outputs",
        free: true,
        lang: "pt-BR",
        note: "Só para saber que existe: na interface de programação, o formato é garantido pelo sistema, e não pelo pedido.",
      },
    ],
    ai: {
      strategy:
        "Antes de mandar o lote inteiro, faça o assistente produzir cinco linhas difíceis e abra na sua planilha, no seu computador. O que quebra ali quebra em quinhentas. Peça a ele também que confesse o que normalizou, porque data ambígua e nome escrito de dois jeitos são consertados em silêncio.",
      prompt: `Vou transformar um texto em linhas de planilha. Primeiro quero um ensaio com linhas difíceis.

Colunas, na ordem: [nome, tipo e unidade de cada uma]
Valores permitidos na coluna [nome]: [lista exata]
Onde vou abrir: [programa e idioma da região]

Regras de formato:
- colunas separadas por ponto e vírgula, com cabeçalho;
- decimal com vírgula, sem separador de milhar e sem símbolo de moeda;
- data como AAAA-MM-DD;
- observação em uma linha só, sem ponto e vírgula;
- dado ausente: escreva nao_consta.

Ensaio: invente cinco linhas que testem isso de verdade: valor com centavos, código que começa com zero, observação que pediria aspas, data incompleta e um item que não cabe em nenhum valor permitido. Entregue num bloco só, sem comentário dentro. Depois do bloco, diga o que cada linha testa.

Espere eu abrir na planilha e contar o que quebrou.

Com o ensaio aprovado, vou colar o material. Então entregue as linhas mantendo o número original de cada item e, fora do bloco:
- quantos itens leu e quantas linhas escreveu;
- lista do que você ajustou, com o antes e o depois;
- itens que ficaram em dúvida e por quê.

Não some nem calcule nada: isso eu faço na planilha.`,
    },
    challenge:
      "Junte vinte recibos, avisos ou pedidos fictícios em texto corrido, com pelo menos dois valores com milhar, três datas em formatos diferentes, um código com zero à esquerda, uma observação com ponto e vírgula e uma que comece com sinal de igual. Peça a tabela, importe no LibreOffice e confira. Entregue o texto original, o pedido, o arquivo que saiu, a contagem de linhas, a soma feita pela planilha contra a sua soma e a lista do que precisou de conserto.",
    mastery: [
      "Escolhe separador, decimal e data que abrem certo na planilha brasileira.",
      "Impõe uma lista fechada e usa `outro` para achar a categoria que falta.",
      "Prova, por contagem e soma próprias, que nenhum item se perdeu.",
      "Importa texto de estranhos sem deixar que uma célula vire fórmula.",
      "Separa o pedido de julgamento do pedido de formatação.",
    ],
    selfCheck: [
      {
        question:
          "Colei a tabela e o valor `1.250,50` ficou alinhado à esquerda. O que isso me diz?",
        answer:
          "Que a planilha o tratou como texto, provavelmente porque a região configurada espera ponto decimal ou porque veio um espaço ou um símbolo de moeda junto. Texto não entra na soma, e o total sai menor sem aviso. Refaça a importação escolhendo o idioma português na tela de importar texto, ou peça o número sem ponto de milhar e sem símbolo. Depois some uma coluna pequena à mão e compare com o total.",
      },
      {
        question: "Ele disse que leu 48 itens. Preciso contar?",
        answer:
          "Precisa, e leva dez segundos. A frase `48 itens lidos` é gerada como o resto do texto e pode repetir o número que você mesmo citou. Olhe a última linha da planilha, confira se os números originais vão de 1 a 48 sem buraco e sem repetição, e compare a soma de uma coluna com a do documento, se houver. Quando faltar um, peça só a faixa em que ele sumiu, em vez de refazer tudo.",
      },
      {
        question:
          "Por que não pedir a classificação e a tabela no mesmo pedido, para ganhar tempo?",
        answer:
          "Quando a classificação é óbvia, peça tudo junto. Quando exige julgamento, a linha curta da tabela não deixa espaço para o motivo, e o valor sai antes de qualquer análise. No estudo de 2024, foi em tarefa de raciocínio que o formato rígido atrapalhou. Peça primeiro cada item com o motivo em uma frase, leia os duvidosos e depois mande converter. Você ganha também uma folha com os motivos, útil quando alguém contestar.",
      },
    ],
  }),
];
