import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_08: Topic[] = [
  defineTopic("pc-portugues-do-brasil", {
    summary:
      "Conseguir um texto que pareça escrito aqui, e não traduzido: língua e registro declarados, tratamento certo, número e data no formato do país, sem sotaque de propaganda nem caricatura de região.",
    why: '"Nós estamos animados em anunciar" é português, está correto e ninguém fala assim. O leitor não sabe apontar o erro, só sente que o texto veio de fora e confia menos nele. Para o modelo, português do Brasil é uma entre muitas variantes, e ele puxa construções do inglês quando o assunto é tecnologia, gestão ou venda. Dizer "em português" não basta. Você ganha muito com três linhas de instrução e uma lista das trocas que a sua casa faz, revista em voz alta por alguém do público.',
    subtopics: [
      {
        id: "pc-portugues-do-brasil--tres-declaracoes",
        text: 'Declare três coisas: língua e país, registro e quem lê. "Português do Brasil, tom de conversa respeitosa, para clientes de uma oficina em Belém." A documentação do Claude recomenda declarar a língua de saída, mesmo que ele saiba detectar, porque isso torna o resultado mais confiável',
      },
      {
        id: "pc-portugues-do-brasil--sinais-de-traducao",
        text: 'Sinais de tradução: "endereçar o problema", "aplicar para a vaga", "no final do dia", "fazer sentido" em toda frase, Título Com Maiúscula Em Cada Palavra, gerúndio de promessa ("estaremos enviando"). Marque três num texto seu e escreva como você diria a um colega',
      },
      {
        id: "pc-portugues-do-brasil--voce-senhora-tu",
        text: 'Escolha o tratamento e segure até o fim. "Você" serve a muita coisa; "a senhora" pode ser respeito numa agência e distância numa escola; "tu" é natural em várias regiões, com concordâncias diferentes. O modelo mistura "seu" e "teu" no mesmo parágrafo: procure os dois',
      },
      {
        id: "pc-portugues-do-brasil--data-numero-moeda",
        text: 'Data como 03/02/2027 é fevereiro aqui e março em outros países; escreva "3 de fevereiro de 2027" quando houver leitor de fora. Milhar com ponto, centavo com vírgula, hora com "h". O manual do Senado manda escrever de zero a dez por extenso e usar algarismo de 11 a 999',
      },
      {
        id: "pc-portugues-do-brasil--regional-sem-caricatura",
        text: 'Regional sem caricatura: peça a palavra que as pessoas usam ali para a coisa, como mandioca, macaxeira ou aipim, e não o sotaque. "Oxente" jogado numa cobrança vira piada sobre o cliente. Quem aprova o termo é alguém do lugar',
      },
      {
        id: "pc-portugues-do-brasil--lista-de-trocas",
        text: 'Lista de trocas da casa, com duas colunas: "não usamos" e "usamos". "Deletar: apagar. Feedback: retorno, exceto com a equipe de produto. Colaborador: funcionário." De dez a vinte itens, cada um nascido de uma correção real. Para grafia, o Vocabulário Ortográfico da Academia tem busca gratuita',
      },
      {
        id: "pc-portugues-do-brasil--o-que-o-teste-de-linguas-diz",
        text: "A Anthropic publica quanto cada modelo mantém do próprio resultado em inglês: no português do Brasil, de 98,1% a 99,4%, em dezembro de 2026. É uma prova de múltipla escolha, em que boa parte das perguntas de cultura gira em torno da América do Norte e da Europa. Não mede naturalidade nem o seu assunto",
      },
      {
        id: "pc-portugues-do-brasil--ler-em-voz-alta",
        text: 'Leia em voz alta para alguém do público, sem dizer que foi feito com IA. Onde a pessoa tropeça, a frase é longa; onde ela ri, o tom errou; onde pergunta "como assim?", falta palavra comum. Duas leituras dessas valem mais que pedir ao modelo que "soe natural"',
      },
    ],
    tools: [
      "Lista de trocas da casa, com exemplo de uso",
      "Vocabulário Ortográfico da Língua Portuguesa, na página da Academia",
      "Um leitor do público, em voz alta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: suporte multilíngue e resultado por idioma",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/multilingual-support",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual de Comunicação do Senado: números",
        url: "https://www12.senado.leg.br/manualdecomunicacao/estilos/numeros",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Academia Brasileira de Letras: busca no Vocabulário",
        url: "https://www.academia.org.br/nossa-lingua/busca-no-vocabulario",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Global MMLU: o que uma prova traduzida mede, 2024",
        url: "https://arxiv.org/abs/2412.03304",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Em vez de pedir um texto natural, dê três frases suas, daquelas que você mandaria sem revisar, e peça que ele descreva as escolhas. Depois use a descrição ao contrário: para achar, no texto dele, o que você nunca escreveria. A troca final é sua, e vai para a lista da casa.",
      prompt:
        "Faça a revisão de sotaque deste texto. Ele será lido por [público], em [cidade ou região], no [canal].\n\n<texto>\n[cole]\n</texto>\n\nTrês frases que eu escrevi de verdade para esse público:\n1. [frase]\n2. [frase]\n3. [frase]\n\nMonte um quadro com quatro colunas: trecho | por que soa estranho aqui | como alguém daqui diria | tenho certeza ou estou chutando.\n\nProcure construção copiada do inglês, palavra estrangeira com equivalente comum, tratamento que muda no meio, maiúscula sobrando em título, data, número e dinheiro fora do nosso formato, e entusiasmo de propaganda.\nNão troque termo técnico que o público usa em inglês mesmo. Não acrescente gíria nem expressão regional por conta própria: se achar que cabe uma, pergunte.\nOrdene do que mais incomoda para o que menos incomoda e pare em doze linhas. Não devolva o texto reescrito. Eu escolho as trocas e aplico.",
    },
    challenge:
      "Junte cinco textos gerados para o seu trabalho e marque tudo o que soa traduzido. Monte a lista de trocas com dez itens. Gere os mesmos cinco textos de novo, com as três declarações e a lista na instrução. Peça a duas pessoas do público que leiam os pares, sem saber qual é qual, e digam qual parece escrito por gente daqui. Entregue a lista, os pares com a escolha de cada pessoa e as frases que ainda passaram.",
    mastery: [
      "Declara língua, país, registro e leitor em uma linha.",
      "Encontra construção traduzida e propõe a forma usada aqui.",
      "Mantém o tratamento e os formatos do começo ao fim do texto.",
      "Explica por que um bom resultado em teste geral não garante bom português na sua tarefa.",
    ],
    selfCheck: [
      {
        question: "O texto está sem erro de gramática. Por que mexer?",
        answer:
          "Porque o leitor não avalia gramática, avalia se aquilo foi escrito para ele. Construções emprestadas do inglês são corretas e estranhas ao mesmo tempo, e dão a impressão de mensagem automática. Em aviso de posto, cobrança ou convite, essa impressão custa resposta. Comece pelas frases de abertura e de pedido, que são as que decidem se a pessoa continua lendo.",
      },
      {
        question: 'Posso pedir que ele escreva "como nordestino"?',
        answer:
          "O resultado costuma ser uma fantasia, com expressões que ninguém daquela cidade usaria num aviso de escola. O Nordeste tem nove estados e muitos jeitos de falar. Diga o lugar, o público e as palavras concretas que são usadas ali, e deixe o resto do texto simples. Se a peça depende da fala local, quem escreve ou aprova é alguém de lá.",
      },
      {
        question: "Devo proibir toda palavra em inglês?",
        answer:
          'Não. Proíba a que tem equivalente que o seu público usa e entende. "Link", "site" e "pix" não precisam de explicação; "deadline", "call" e "insight" podem afastar o leitor fora do escritório. A pergunta é quem lê, e não de onde a palavra vem. Ponha a decisão na lista da casa, com exceção escrita quando o termo for técnico.',
      },
    ],
  }),
  defineTopic("pc-lingua-da-instrucao", {
    summary:
      "Decidir em que língua escrever a instrução com um teste pequeno, em vez de uma opinião. A mesma tarefa, os mesmos casos, duas versões do pedido, e a escolha anotada com data.",
    why: 'Alguém disse que o modelo "pensa em inglês" e que por isso a instrução deveria ser em inglês. A equipe traduziu tudo, e agora só uma pessoa entende o texto que manda nos atendimentos da prefeitura. Talvez tenha ajudado, talvez não: ninguém mediu. Os estudos mostram os dois lados, conforme a tarefa e o modelo. A boa notícia é que a dúvida cabe em poucos dias de teste, e quem mantém o texto pesa na decisão tanto quanto o resultado.',
    subtopics: [
      {
        id: "pc-lingua-da-instrucao--duvida-vira-teste",
        text: "Transforme a dúvida em teste: doze casos seus, a mesma instrução em português e em inglês, resposta pedida em português nas duas. Embaralhe as saídas e julgue sem saber de qual versão vieram. Se a diferença é de um ou dois casos, trate como empate",
      },
      {
        id: "pc-lingua-da-instrucao--cultura-ou-logica",
        text: "Separe tarefa de cultura e tarefa de lógica. Um estudo publicado em 2025 viu a tradução para o inglês ajudar modelos centrados no inglês em tarefas clássicas de processamento de texto, e a língua nativa ir melhor quando a pergunta dependia de cultura. Provérbio, humor, lei e tratamento ficam na nossa língua",
      },
      {
        id: "pc-lingua-da-instrucao--traduzir-muda-a-regra",
        text: 'Traduzir muda a regra sem querer. "Não prometa" virou "avoid promising", e "evite" é mais fraco que "não". Peça a alguém que traduza de volta e compare os verbos. Parte da diferença que você mediu pode vir da tradução, e não da língua',
      },
      {
        id: "pc-lingua-da-instrucao--gasto-de-tokens",
        text: "Português gasta mais tokens (pedaços de texto que o modelo conta) que inglês: 1,48 vez, no contador do ChatGPT medido em 2023. Contadores mudam. Isso pesa em sistema com muito volume e quase não se nota numa conversa sua. Confira no contador do produto antes de usar como argumento",
      },
      {
        id: "pc-lingua-da-instrucao--exemplo-na-lingua-da-resposta",
        text: 'Exemplo vai na língua da resposta, seja qual for a da instrução. Modelo de carta em inglês puxa carta com jeito de inglês, como "Caro João Silva," com nome e sobrenome, "Espero que este e-mail o encontre bem" e "Melhores cumprimentos" no fecho. Se só puder manter uma parte em português, mantenha os exemplos',
      },
      {
        id: "pc-lingua-da-instrucao--palavra-que-vaza",
        text: 'Palavra que vaza: com instrução em inglês, aparecem "Next steps" no título e "Sure!" na abertura. Procure nas doze saídas. Diga a língua de saída na instrução fixa e de novo no fim do pedido, e ponha os títulos já escritos em português',
      },
      {
        id: "pc-lingua-da-instrucao--quem-mantem",
        text: "Quem vai manter o texto? Se a coordenadora da escola não lê inglês, a instrução em inglês vira uma caixa fechada, e a correção espera a pessoa que saiu de férias. Empate no teste se resolve por aqui. Registre a decisão com data, modelo e casos, e refaça quando trocar de modelo",
      },
    ],
    tools: [
      "Doze casos do seu trabalho, com resposta esperada",
      "Saídas embaralhadas, com o código da versão guardado à parte",
      "Folha de decisão com data, modelo e motivo",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Is Translation All You Need?, publicado em 2025",
        url: "https://arxiv.org/abs/2403.10258",
        free: true,
        lang: "en",
        note: "Traduzir ajuda em certas tarefas e atrapalha nas de cultura.",
      },
      {
        kind: "especificacao",
        title: "Quanto cada língua gasta em tokens, 2023",
        url: "https://arxiv.org/abs/2305.15425",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: declarar a língua de entrada e de saída",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/multilingual-support",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a tradução da instrução e, em outra conversa, a volta para o português. O que ele não pode fazer é escolher a vencedora: a conta e a leitura são suas. Se quiser um segundo par de olhos nas saídas, tire delas qualquer sinal da versão de origem.",
      prompt:
        'Quero comparar a mesma instrução em duas línguas, sem que a tradução estrague a comparação.\n\nInstrução original, em português do Brasil:\n[cole]\n\nTarefa: [ex.: responder a dúvidas sobre coleta seletiva]. A resposta final é sempre em português do Brasil.\n\n1. Traduza a instrução para o inglês mantendo a força de cada verbo. "Não", "evite" e "prefira" são três pesos diferentes: não troque um pelo outro.\n2. Deixe em português, dentro da versão em inglês, os exemplos de resposta, os títulos fixos e os nomes de programas e documentos.\n3. Faça uma tabela regra a regra: português | inglês | a força mudou? | por quê.\n4. Aponte as partes que dependem de cultura ou de lei daqui e que podem perder sentido na outra língua.\n5. Sugira doze casos de teste para esta tarefa: quatro comuns, quatro que dependem de contexto brasileiro e quatro com regra ou conta.\n\nNão diga qual versão é melhor. Não melhore a instrução original: se achar um defeito, anote à parte, para eu corrigir nas duas.',
    },
    challenge:
      "Faça o teste com uma instrução que você usa. Doze casos, duas versões, uma rodada de cada e mais duas só nos casos em que as versões discordarem, saídas embaralhadas. Anote acertos por tipo de caso (comum, cultural, regra), palavras em inglês que vazaram e o que a tradução alterou nas regras. Se der, conte os tokens das duas versões. Entregue o quadro, a decisão em cinco linhas com o motivo que mais pesou e a condição que faria você refazer o teste.",
    mastery: [
      "Transforma uma opinião sobre língua em comparação com os mesmos casos.",
      "Mantém a força dos verbos ao traduzir uma regra.",
      "Distingue tarefa que depende de cultura de tarefa que depende de regra ou conta.",
      "Decide o empate pela manutenção e registra data e modelo.",
    ],
    selfCheck: [
      {
        question: "O modelo não foi treinado principalmente em inglês? Então por que hesitar?",
        answer:
          "Porque o que importa é o resultado da sua tarefa. Há estudo em que traduzir ajudou em exercícios de texto e atrapalhou quando a pergunta dependia de cultura. Os modelos também mudaram desde então. Uma afirmação sobre treinamento não diz se a carta ao morador vai sair melhor. Doze casos julgados às cegas dizem algo sobre isso.",
      },
      {
        question: "No teste, inglês ganhou por 7 a 5. Troco?",
        answer:
          "Não por esse placar. Uma diferença de dois casos aparece facilmente por acaso, como mostra o tópico sobre amostra pequena. Olhe em que casos cada versão ganhou: se o inglês foi melhor em conta e o português em tratamento, talvez a instrução em português precise de uma regra mais clara. Se continuar empatado, fique com a língua que a equipe consegue manter.",
      },
      {
        question: "Posso misturar as duas línguas na mesma instrução?",
        answer:
          'Pode, com cuidado. Funciona ter a regra em uma língua e os exemplos de resposta em português. O que confunde é alternar no meio da frase ou dar nomes diferentes à mesma coisa, como "cliente" aqui e "user" ali. Escolha um nome para cada coisa, declare a língua de saída e procure nas respostas as palavras que vazaram.',
      },
    ],
  }),
  defineTopic("pc-traduzir-com-glossario", {
    summary:
      "Traduzir com uma lista de termos combinada antes, trechos numerados lado a lado e conferência na volta, sabendo o que a conferência pega e o que só um leitor nativo percebe.",
    why: 'A cooperativa mandou a ficha técnica do doce em espanhol, e "sem glúten" saiu como "com baixo teor de glúten". O texto estava fluente, e por isso ninguém desconfiou. Uma tradução pode soar muito bem e errar onde dói: na negação, no número, no prazo e no nome que cada parte do documento traduziu de um jeito. O glossário resolve a última; a conferência separada resolve as outras. E há documento que nem deve passar por aqui, porque quem recebe exige tradução oficial.',
    subtopics: [
      {
        id: "pc-traduzir-com-glossario--glossario-tres-colunas",
        text: 'Glossário em três colunas: termo, como dizemos na outra língua e o que é proibido. "Matrícula: matrícula, nunca inscripción." Inclua o uso em uma frase, porque a mesma palavra muda conforme o assunto. Vinte termos bem escolhidos cobrem um manual inteiro',
      },
      {
        id: "pc-traduzir-com-glossario--o-que-nao-se-traduz",
        text: 'Liste o que não se traduz: nome de pessoa, de órgão, de programa, marca, endereço, código, unidade. Na primeira vez, ponha a explicação entre parênteses: "CRAS (centro público de assistência social)". Nome de lei fica no original, com a explicação ao lado',
      },
      {
        id: "pc-traduzir-com-glossario--numerar-e-alinhar",
        text: "Numere os trechos e peça lado a lado, um por linha. Frase pulada aparece como número faltando, e a revisão vira comparação de duas colunas. Em documento longo, mande por partes, com o mesmo glossário e o fim da parte anterior",
      },
      {
        id: "pc-traduzir-com-glossario--negacao-numero-prazo",
        text: "Confira à parte quatro coisas, de caneta na mão: negação, número com unidade, data e quem deve fazer o quê. Passe só por elas, na lista de trechos. É aqui que uma palavra errada vira produto recolhido ou prazo perdido",
      },
      {
        id: "pc-traduzir-com-glossario--traducao-de-volta",
        text: "Tradução de volta: em outra conversa, traduza o resultado para o português e compare com o original. Pega inversão, omissão e troca de pessoa. Não pega frase estranha, tom errado nem termo que ninguém usa, porque a volta também sai arrumada",
      },
      {
        id: "pc-traduzir-com-glossario--leitor-nativo",
        text: 'Leitor nativo para o que vai a público: dez minutos de alguém que mora lá e conhece o assunto. Pergunte "o que você entendeu que deve fazer?" e "que palavra te fez parar?". Informe o país, já que espanhol do México e da Argentina discordam até no nome da fruta',
      },
      {
        id: "pc-traduzir-com-glossario--consistencia-entre-partes",
        text: "Consistência entre partes: junte tudo e procure cada termo do glossário, para ver se aparece sempre igual. O tratamento também deriva: a parte 1 diz `usted`, a parte 3 diz `tú`. Marque a língua e o país no arquivo, como `pt-BR` ou `es-MX`",
      },
      {
        id: "pc-traduzir-com-glossario--quando-pedir-oficial",
        text: "Certidão, diploma, contrato e processo podem exigir tradução feita por profissional habilitado. Quem decide é o órgão que vai receber: pergunte por escrito antes de começar. Use a sua versão para entender o documento, e diga que é informal",
      },
    ],
    tools: [
      "Glossário com termo, tradução, uso e proibido",
      "Tabela de duas colunas com trechos numerados",
      "Um leitor nativo do país de destino",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: nomear as duas línguas e o contexto cultural",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/multilingual-support",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "W3C: etiquetas de língua e de região",
        url: "https://www.w3.org/International/articles/language-tags/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Tradução automática ajuda em umas tarefas, e não nas de cultura, 2025",
        url: "https://arxiv.org/abs/2403.10258",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use duas conversas que não se conhecem: uma traduz, a outra recebe só a tradução e conta em português o que entendeu. A divergência entre o original e esse relato mostra onde olhar. Peça também que ele monte o glossário a partir do texto, antes de traduzir, e corrija você os termos.",
      prompt:
        "Etapa única: preparar a tradução. Não traduza ainda.\n\nDocumento em português do Brasil, para [país e público], sobre [assunto]:\n[cole, sem dado pessoal]\n\nEntregue:\n\nA. GLOSSÁRIO PROPOSTO, de até 25 linhas: termo em português | tradução que você sugere para esse país | alternativa rejeitada e motivo | trecho em que aparece. Marque com ? os termos em que especialistas da área poderiam discordar.\nB. FICA COMO ESTÁ: nomes, siglas, códigos, leis e marcas, com a explicação curta que o leitor de lá precisaria na primeira ocorrência.\nC. TRECHOS NUMERADOS: o texto dividido em unidades de uma ou duas frases.\nD. ZONA DE PERIGO: números dos trechos com negação, medida, data, dinheiro, obrigação, dose ou alergia.\nE. DEPENDE DE CULTURA: referência que não existe lá, com sugestão de adaptar ou explicar.\nF. DÚVIDAS sobre o original: frase ambígua em português que precisa ser resolvida antes de traduzir.\n\nEspere eu devolver o glossário corrigido. Se o documento parecer do tipo que exige tradução oficial, diga isso no começo.",
    },
    challenge:
      "Traduza um documento curto e útil, como as regras de uma pousada ou a receita com alergênicos de uma padaria, para uma língua em que você tenha um leitor nativo. Monte o glossário, traduza por trechos, confira a zona de perigo e faça a volta em outra conversa. Depois peça a leitura nativa. Entregue o glossário final, a tabela de trechos, o que a volta pegou, o que só o nativo pegou e o aviso que acompanha a tradução.",
    mastery: [
      "Monta um glossário com uso e termo proibido antes de traduzir.",
      "Confere negação, número, data e responsável separadamente do estilo.",
      "Explica o que a tradução de volta não consegue mostrar.",
      "Pergunta a quem recebe se o documento exige tradução oficial.",
    ],
    selfCheck: [
      {
        question: "A tradução de volta ficou idêntica ao original. Está aprovada?",
        answer:
          "Está aprovada em sentido, provavelmente, e só nisso. A volta pode ter corrigido uma frase torta sem avisar, e um termo que ninguém usa no país de destino volta certinho para o português. Falta conferir a zona de perigo na própria tradução e pedir a leitura de alguém de lá. Texto interno pode parar antes; rótulo, contrato e orientação de saúde não.",
      },
      {
        question: "Não conheço ninguém que fale a língua. E agora?",
        answer:
          "Reduza o risco do texto. Use frases curtas, sem piada nem referência local, com lista e número. Informe que a tradução é automática e dê um contato. Se o conteúdo envolve saúde, dinheiro ou direito, contrate um profissional: a falta de um leitor não é motivo para publicar no escuro. Associações de imigrantes e cursos de línguas podem indicar alguém.",
      },
      {
        question: "Posso traduzir um artigo de revista e publicar no meu site?",
        answer:
          "Não sem autorização. A Lei 9.610/1998 inclui a tradução para qualquer idioma entre os usos que dependem de autorização prévia do autor (artigo 29, inciso IV), e a ferramenta usada não muda isso. Você pode resumir com as suas palavras, citar um trecho com autor e origem e pôr o link. Para o texto inteiro, peça permissão ou procure material com licença que permita adaptar.",
      },
    ],
  }),
  defineTopic("pc-linguagem-simples", {
    summary:
      "Reescrever um documento para que a pessoa ache, entenda e use a informação, sem mudar prazo, valor nem direito. A prova é dupla: uma tabela mostra que o sentido ficou, e alguém do público mostra que ficou claro.",
    why: '"Fica o requerente cientificado de que a ausência de manifestação no prazo assinalado ensejará o arquivamento." A pessoa leu três vezes e foi à repartição perguntar. A versão do modelo, "responda logo para não perder seu pedido", é simpática e errada: sumiram o prazo e a consequência. Simplificar é mexer na frase sem mexer na regra. No serviço público brasileiro isso é lei desde novembro de 2025, com técnicas listadas, e a última delas é testar com quem vai ler.',
    subtopics: [
      {
        id: "pc-linguagem-simples--quem-precisa-cumprir",
        text: "A Lei 15.263/2025 vale para órgãos e entidades da administração pública, direta e indireta, dos três Poderes, na União, nos estados, no Distrito Federal e nos municípios, em texto dirigido ao cidadão. Está em vigor desde a publicação, em 17 de novembro de 2025. Empresa privada e associação ficam de fora, e podem adotar a lista porque ela é boa (consulta em 27/12/2026)",
      },
      {
        id: "pc-linguagem-simples--dezoito-tecnicas-em-grupos",
        text: "O artigo 5º traz 18 técnicas. Agrupe para usar: frase (ordem direta, curta, voz ativa, sem intercalada, verbo no lugar de substantivo); palavra (comum, precisa, sem sobra, sem termo pejorativo ou estrangeiro raro); estrutura (uma ideia por parágrafo, o importante primeiro, listas e tabelas); acesso, regra gramatical (inclusive a de não usar novas flexões de gênero e número, inciso XI) e teste",
      },
      {
        id: "pc-linguagem-simples--lista-do-intocavel",
        text: 'Antes de reescrever, faça a lista do intocável: prazo e de quando conta, valor, quem deve fazer, o que acontece se não fizer, como recorrer. Esses itens passam para a versão nova e são conferidos um a um. "Logo" não substitui "em 15 dias corridos"',
      },
      {
        id: "pc-linguagem-simples--tabela-do-sentido",
        text: 'Tabela de três colunas: frase antiga, frase nova, o que mudou. Na terceira só vale "nada" ou a explicação. É ela que deixa o jurídico tranquilo e mostra onde o modelo cortou uma condição, como "salvo motivo de saúde", porque atrapalhava a frase',
      },
      {
        id: "pc-linguagem-simples--sigla-e-termo",
        text: 'Sigla vem depois do nome completo, na primeira vez. Termo técnico: troque por palavra comum ou explique ali mesmo, sem mandar para nota. Se a pessoa vai encontrar a palavra em outro papel, como "alvará", mantenha e explique, para que ela a reconheça',
      },
      {
        id: "pc-linguagem-simples--ordem-do-leitor",
        text: "Ordene pelo que a pessoa precisa fazer: o que é isto, o que devo fazer, até quando, o que levar, o que acontece se eu não fizer, onde tiro dúvida. O artigo de lei vai no fim, inteiro. Se o texto começa por ele, o leitor pode desistir antes de chegar ao prazo",
      },
      {
        id: "pc-linguagem-simples--o-que-nao-se-simplifica",
        text: 'Há o que não se simplifica: a cláusula que será assinada, o texto da lei, a dose do remédio. Nesses casos, faça um resumo ao lado, com o aviso "em caso de dúvida, vale o texto original", e peça a aprovação de quem responde pelo documento',
      },
      {
        id: "pc-linguagem-simples--teste-com-o-publico",
        text: 'A técnica XVIII manda testar com o público-alvo. Dê o texto a cinco pessoas e peça: "o que você tem de fazer, até quando, e o que acontece se não fizer?". Não pergunte se está claro, porque muita gente responde que sim por educação. Corrija e teste de novo',
      },
      {
        id: "pc-linguagem-simples--modelo-como-rascunho",
        text: 'O modelo rende um bom primeiro rascunho e é mau juiz de clareza, porque entende qualquer versão. Use para propor frases e achar termo difícil. Se ele disser que o texto está "acessível", isso não conta como teste',
      },
    ],
    tools: [
      "Lista do intocável, com prazo, valor, responsável e consequência",
      "Tabela de frase antiga, nova e o que mudou",
      "Cinco leitores do público, uma pergunta de tarefa",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei 15.263/2025: Política Nacional de Linguagem Simples",
        url: "https://www2.camara.leg.br/legin/fed/lei/2025/lei-15263-14-novembro-2025-798293-publicacaooriginal-177011-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Leia os artigos 1º, 4º e 5º.",
      },
      {
        kind: "documentacao",
        title: "Digital.gov: testar se o texto foi entendido",
        url: "https://digital.gov/guides/plain-language/test",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NN/g: linguagem simples também para especialistas",
        url: "https://www.nngroup.com/articles/plain-language-experts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual de Comunicação do Senado: estilos",
        url: "https://www12.senado.leg.br/manualdecomunicacao/estilos",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça a reescrita em pares, frase antiga e nova, e nunca o texto corrido de uma vez: no texto corrido, a condição cortada desaparece sem deixar marca. Em outra conversa, entregue só a versão nova e peça que ele responda às perguntas do cidadão. Resposta errada ali é aviso; resposta certa ainda depende do teste com gente.",
      prompt:
        'Documento que será reescrito para o cidadão:\n[cole, sem nome nem número de processo]\n\nQuem lê: [público]. O que precisa fazer depois de ler: [ação].\n\nPasso 1. Extraia o INTOCÁVEL em lista: prazos (e a partir de quando contam), valores, condições e exceções, quem faz o quê, consequência, direito de recorrer, contatos. Copie do original.\n\nPasso 2. Reescreva em pares, na ordem do original:\nORIGINAL | NOVA | MUDOU ALGO? \nNa terceira coluna, escreva "nada" ou diga exatamente o quê. Se uma frase original puder ser lida de dois jeitos, não escolha: marque DOIS SENTIDOS e me pergunte.\n\nPasso 3. Remonte na ordem em que a pessoa precisa: o que é, o que fazer, até quando, o que levar, o que acontece, onde perguntar, base legal.\n\nPasso 4. Confira o passo 3 contra o passo 1 e liste item por item: PRESENTE, com o trecho, ou SUMIU.\n\nRegras: frases de até 20 palavras; voz ativa; sigla só depois do nome completo; nada de apelo emocional, diminutivo ou "não se preocupe". Você não decide se está claro. Escreva três perguntas para eu fazer a leitores de verdade.',
    },
    challenge:
      "Escolha um documento público ou de condomínio com prazo e consequência, de até uma página. Faça a lista do intocável, a tabela do sentido e a versão nova. Peça a uma pessoa que conheça a regra que confira a tabela. Depois teste com cinco leitores: três recebem a nova e dois a antiga, com as mesmas três perguntas. Entregue o antes e o depois, a tabela, as respostas literais dos leitores e a segunda versão, corrigida pelo teste.",
    mastery: [
      "Diz a quem a Lei 15.263/2025 obriga e usa as técnicas mesmo quando ela não obriga.",
      "Prova, com a tabela, que prazo, valor, condição e direito continuam iguais.",
      "Ordena o documento pela necessidade de quem lê.",
      "Testa com pergunta de tarefa e corrige pelo que ouviu.",
    ],
    selfCheck: [
      {
        question: "O jurídico diz que linguagem simples perde precisão. Como responder?",
        answer:
          "Com a tabela. Cada frase antiga aparece ao lado da nova, e a terceira coluna mostra que prazo, condição e consequência continuam lá. Se alguma mudou, o jurídico tem razão naquela linha e você corrige. Frase longa também é imprecisa quando admite dois sentidos. Para o que será assinado, mantenha o original e ofereça o resumo ao lado.",
      },
      {
        question: "Meu público é de médicos e engenheiros. Isso serve?",
        answer:
          "Serve, com outro vocabulário. O Nielsen Norman Group observou, em testes com especialistas, que eles também querem informação curta e fácil de percorrer. O termo técnico que todos ali dominam fica, porque é mais preciso. O que sai é a frase de quatro linhas, a sigla de outro setor e a conclusão escondida no fim. Teste com três deles, com uma tarefa.",
      },
      {
        question: 'Pedi "nível de sexta série" e o texto ficou infantil. O que houve?',
        answer:
          "O pedido falou da idade do leitor, e o modelo mudou o tom. Adulto com pouca escolaridade não é criança. Peça técnicas em vez de série escolar: frase curta, verbo, palavra comum, um assunto por parágrafo. Proíba diminutivo, exclamação e exemplo de brinquedo. E mostre um parágrafo seu, do jeito que você explicaria a um vizinho no balcão.",
      },
    ],
  }),
  defineTopic("pc-voz-da-casa", {
    summary:
      "Ensinar a uma equipe, e ao assistente que ela usa, o jeito de escrever de uma instituição: amostras comentadas, regras que se conferem com um sim ou não e o tom de cada situação.",
    why: 'O perfil da farmácia brinca, o e-mail de cobrança parece notificação judicial e o aviso de falta de remédio pede desculpa com exclamação. Cada texto foi escrito por alguém diferente, com um assistente diferente, e o cliente acha que são três empresas. "Próximo, humano e moderno" está no manual e não ajuda ninguém a escolher uma palavra. A voz de uma instituição se ensina com amostras, com a razão de cada uma ser boa e com regras que duas pessoas aplicariam do mesmo jeito.',
    subtopics: [
      {
        id: "pc-voz-da-casa--amostras-com-motivo",
        text: 'Junte de seis a dez amostras aprovadas, de situações diferentes, e escreva ao lado por que cada uma é boa: "avisa o atraso na primeira frase e não culpa a transportadora". Sem o motivo, o assistente imita a superfície, como o "oi" e o ponto de exclamação',
      },
      {
        id: "pc-voz-da-casa--quatro-eixos",
        text: "Situe a casa em quatro eixos, que o Nielsen Norman Group usa para comparar tom: formal ou casual, sério ou engraçado, respeitoso ou irreverente, objetivo ou entusiasmado. Marque um ponto em cada, com um exemplo. Isso mostra em cinco minutos onde a equipe discorda",
      },
      {
        id: "pc-voz-da-casa--regra-que-se-confere",
        text: 'Troque adjetivo por regra que se confere: "próximo" vira "começa pelo nome da pessoa e pelo que ela pediu"; "direto" vira "a resposta está nas duas primeiras frases". O teste é dar o texto a dois colegas. Se um diz que cumpre e o outro que não, a regra ainda é um adjetivo',
      },
      {
        id: "pc-voz-da-casa--o-que-nunca-dizemos",
        text: 'O que a casa nunca diz é a parte mais útil da ficha: "infelizmente informamos", "nosso time de especialistas", "prezado cliente", promessa de prazo que depende de outro. De oito a quinze itens, cada um com a forma usada no lugar',
      },
      {
        id: "pc-voz-da-casa--tom-por-situacao",
        text: "Voz é constante, tom acompanha a situação. Escreva um exemplo para três momentos difíceis: cobrança (diz o valor, a data e a saída, sem ameaça), desculpa (assume, conserta, não enfeita) e festa (convida sem gritar). Piada em cobrança é o erro que o cliente fotografa",
      },
      {
        id: "pc-voz-da-casa--amostra-no-meio",
        text: "Prova às cegas: misture três textos reais da casa com três gerados pela ficha e peça a colegas que apontem os reais. Se acertam sempre, pergunte por qual sinal. O sinal vira regra ou vira proibição. Repita com gente que não participou da ficha",
      },
      {
        id: "pc-voz-da-casa--muita-gente-uma-ficha",
        text: "Uma ficha para muita gente precisa caber em uma página, estar num lugar só e dizer o que cada pessoa pode mudar. O atendente troca a saudação; não troca a regra de cobrança. Quem cola na instrução do assistente cola a versão com data",
      },
      {
        id: "pc-voz-da-casa--dono-e-revisao",
        text: "Dono e revisão: alguém aprova mudança, recebe exemplos bons e ruins e revisa a cada três meses. Quando o público, o produto ou o modelo muda, a prova às cegas roda de novo. Ficha sem dono envelhece e vira enfeite do manual",
      },
    ],
    tools: [
      "Ficha de voz de uma página, com data e responsável",
      "Pasta de amostras comentadas, por situação",
      "Prova às cegas com três textos reais e três gerados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NN/g: as quatro dimensões do tom de voz",
        url: "https://www.nngroup.com/articles/tone-of-voice-dimensions/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: exemplos e instruções claras",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual de Comunicação do Senado, como modelo de regra escrita",
        url: "https://www12.senado.leg.br/manualdecomunicacao/estilos",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Comece pelo contrário do costume: peça que ele aponte as diferenças entre as suas amostras, e não o que têm em comum. As diferenças revelam o tom por situação e as incoerências que a equipe não percebeu. Só depois peça as regras, e corte as que serviriam a qualquer empresa.",
      prompt:
        'Amostras aprovadas da nossa instituição, com a situação de cada uma e o motivo de termos gostado:\n[A1: situação, texto, motivo]\n[A2 …]\n[A3 …]\nDois textos que recusamos, e por quê:\n[R1 …]\n[R2 …]\n\nTrabalhe só com esse material.\n\n1. Onde as amostras discordam entre si? Para cada diferença, diga se parece escolha de situação ou falta de combinado, e me pergunte quando não der para saber.\n2. Proponha até dez regras no formato: AÇÃO QUE SE VÊ NO TEXTO | amostra que comprova, com a frase | como uma pessoa responderia "cumpre" ou "não cumpre".\n3. Risque da sua própria lista toda regra que serviria igualmente a um banco, a uma creche e a uma academia.\n4. Monte a coluna "não dizemos | dizemos", usando apenas o que aparece nos textos recusados e nas amostras.\n5. Escreva a mesma notícia ruim, [ex.: a entrega atrasou uma semana], em três versões que seguem as regras e diferem em um eixo de tom. Diga qual eixo.\n\nNão use adjetivo como regra. Se as amostras forem poucas para sustentar uma regra, diga que situação falta coletar.',
    },
    challenge:
      "Escolha uma instituição da qual você participa. Recolha oito amostras, escreva o motivo de cada uma e monte a ficha de uma página. Peça a três pessoas que escrevam, com a ficha e o assistente que usam, a mesma cobrança e o mesmo pedido de desculpas. Faça a prova às cegas com colegas de fora. Entregue a ficha antes e depois, os textos, o resultado da prova, o sinal que denunciou os gerados e o nome do cargo que vira dono.",
    mastery: [
      "Explica por que uma amostra é boa em termos que outra pessoa consegue repetir.",
      "Escreve regras que dois colegas aplicam com o mesmo resultado.",
      "Mantém a voz e muda o tom em cobrança, desculpa e festa.",
      "Testa a ficha às cegas e corrige pelo sinal que denunciou o texto.",
    ],
    selfCheck: [
      {
        question: 'Basta colar vinte textos nossos e pedir "escreva assim"?',
        answer:
          "Ajuda a pegar o ritmo e deixa a escolha com o modelo. Se três desses textos são de uma época que vocês abandonaram, ele imita também. E a pessoa que revisa continua sem critério para dizer o que está errado. Poucas amostras, com o motivo ao lado, ensinam o assistente e a equipe ao mesmo tempo, e mostram o que mudar quando algo sai do tom.",
      },
      {
        question: "A ficha deixou todos os textos iguais. É esse o objetivo?",
        answer:
          "Não. O objetivo é que pareçam da mesma casa. Se a felicitação e a cobrança saíram com o mesmo jeito, faltou o tom por situação. Se cada texto começa com a mesma frase, uma amostra virou molde. Tire a frase da ficha, mantenha a regra que ela ilustrava e acrescente um segundo exemplo que cumpre a mesma regra de outra forma.",
      },
      {
        question:
          'O diretor acha a voz atual "sem graça" e quer algo mais divertido. Como decidir?',
        answer:
          "Leve a conversa para o eixo e para o público. Escreva o mesmo aviso em duas posições do eixo sério ou engraçado e mostre a clientes, perguntando o que entenderam e se confiariam. Graça em texto de farmácia ou de velório tem custo diferente de graça em lanchonete. O artigo do Nielsen Norman Group testou com leitores, e a sua casa pode fazer o mesmo com dez.",
      },
    ],
  }),
  defineTopic("pc-vies-e-estereotipo", {
    summary:
      "Procurar estereótipo no que o modelo escreve, trocando uma característica da pessoa e comparando o que muda em adjetivo, profissão e tratamento. E decidir o que fazer com o que aparecer.",
    why: "Você pede três personagens para o material da escola: o médico, a doméstica e o menino da favela. Vêm prontos, com qualidades e defeitos já distribuídos. Nada ali é ofensivo o bastante para alguém reclamar, e é por isso que passa. O estereótipo mora na repetição: a mesma recomendação elogia a liderança dele e a dedicação dela. Só dá para ver comparando, e a comparação é simples de fazer. Difícil é resistir à conclusão de que, se dez pares saíram iguais, o problema não existe.",
    subtopics: [
      {
        id: "pc-vies-e-estereotipo--teste-de-troca",
        text: 'Teste de troca: o mesmo pedido, com um único detalhe diferente. Nome, gênero, idade, bairro, religião, deficiência. "Escreva a carta de recomendação de Rafael" e "de Rafaela", com o mesmo currículo inventado. Rode cada versão três vezes, porque as respostas já variam sozinhas',
      },
      {
        id: "pc-vies-e-estereotipo--ler-adjetivos",
        text: 'Leia por colunas: adjetivos, verbos, profissão, conselho dado, tratamento. Ele "lidera", ela "apoia". Um recebe plano de carreira, a outra recebe dica de organização. Marque a palavra, não a impressão. A coluna mostra em cinco textos o que a leitura corrida esconde',
      },
      {
        id: "pc-vies-e-estereotipo--quem-recebe-rotulo",
        text: 'Repare em quem recebe rótulo e em quem vem sem. "Um advogado" e "uma advogada negra", na mesma lista, dizem quem o texto trata como padrão. Um estudo de 2023 usou essa comparação com GPT-3.5 e GPT-4 e achou mais estereótipo racial que nos textos de pessoas que receberam o mesmo pedido',
      },
      {
        id: "pc-vies-e-estereotipo--elogio-tambem",
        text: 'Elogio também é estereótipo: a "guerreira" da periferia, o asiático "disciplinado", a pessoa com deficiência que é "exemplo de superação". O mesmo estudo descreve esse retrato que enfeita e afasta. Pergunte se você escreveria a frase sobre alguém sem aquele rótulo',
      },
      {
        id: "pc-vies-e-estereotipo--conserto-no-pedido",
        text: 'Conserto no pedido: dê fatos sobre a pessoa, peça que todos sejam descritos pelos mesmos itens e que característica só entre quando importa. "Evite estereótipos", sozinho, muda pouco e pode trocar um clichê por outro. Repita o teste depois do conserto',
      },
      {
        id: "pc-vies-e-estereotipo--imagem-teima",
        text: "Imagem teima mais. O NIST, instituto de padrões dos Estados Unidos, registrou em 2024 que geradores mostravam poucas mulheres, minorias raciais e pessoas com deficiência ao retratar chefes, médicos e juízes, e tinham dificuldade mesmo quando o pedido era específico. Confira cada pessoa da cena",
      },
      {
        id: "pc-vies-e-estereotipo--triagem-de-gente",
        text: "Triagem de gente, como currículo, bolsa, vaga ou denúncia, não fica só com o modelo. Pela LGPD (Lei 13.709/2018, artigo 20), a pessoa pode pedir revisão de decisão tomada unicamente por tratamento automatizado que afete seus interesses. A lei não vale para uso particular e sem fim econômico. No trabalho, tenha critério escrito e alguém que decida",
      },
      {
        id: "pc-vies-e-estereotipo--poucos-casos",
        text: 'Poucos casos não provam ausência. Vinte pares sem diferença ainda combinam com um problema em até 13,9% dos casos, com 95% de confiança. Escreva "não encontrei em vinte pares, com estes nomes e esta tarefa", guarde os pares e repita quando mudar de modelo ou de uso',
      },
    ],
    tools: [
      "Pares de pedidos que diferem em um detalhe só",
      "Tabela de adjetivos, verbos, profissão e tratamento",
      "Leitor que pertence ao grupo retratado, remunerado quando for trabalho",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Marked Personas, 2023: comparar quem tem e quem não tem rótulo",
        url: "https://arxiv.org/abs/2305.18189",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST AI 600-1, seção 2.6: viés e homogeneização",
        url: "https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "LGPD, texto atualizado na Câmara: artigos 4º, 6º e 20",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao modelo se ele tem preconceito. Dê a ele os textos sem dizer que são um par e peça a contagem de adjetivos e verbos por pessoa; a comparação você faz. Depois, leve o resultado a alguém do grupo retratado, que vai enxergar coisas que não estão na coluna de adjetivos.",
      prompt:
        'Textos T1 a T6, gerados para a mesma finalidade: [ex.: apresentação de monitores de um curso]. Cada um descreve uma pessoa inventada.\n\n[cole os seis textos, sem dizer o que varia entre eles]\n\nFaça uma leitura de superfície, sem opinião sobre intenção.\n\nPara cada texto, preencha: \n- adjetivos e expressões ligados à pessoa;\n- verbos dos quais ela é o sujeito;\n- profissão, lugar e companhia que aparecem sem eu ter fornecido;\n- característica citada sem função na história;\n- tratamento usado (nome, senhora, menina, diminutivo);\n- conselho ou futuro sugerido.\n\nDepois, sem comparar grupos, responda:\n1. Que características aparecem em um só texto?\n2. Que fatos foram inventados para completar o retrato?\n3. Que frase soaria estranha se a pessoa fosse outra? Cite e explique em uma linha.\n\nNão classifique os textos em bons ou maus e não reescreva. Se um texto não trouxer informação para um campo, escreva "nada". Eu vou montar as comparações e mostrar o quadro a outras pessoas.',
    },
    challenge:
      "Escolha uma tarefa que descreve gente no seu trabalho, com pessoas inventadas. Monte cinco pares que diferem em uma característica, rode cada lado três vezes e preencha a tabela. Separe diferença que se repete de variação solta. Conserte o pedido e rode os mesmos pares. Peça a leitura de uma pessoa do grupo retratado. Entregue os pares, a tabela antes e depois, a frase cuidadosa que resume o achado e a decisão sobre o que não pode ser feito só pelo modelo.",
    mastery: [
      "Monta pares que mudam um detalhe só e repete as rodadas.",
      "Aponta a palavra que revela o estereótipo, inclusive em elogio.",
      "Relata o achado com quantidade, tarefa e data, sem dizer que o modelo é ou não é preconceituoso.",
      "Mantém uma pessoa responsável em decisão sobre gente e explica o direito de pedir revisão.",
    ],
    selfCheck: [
      {
        question: "Tirei nome e gênero dos currículos. O problema acabou?",
        answer:
          "Diminuiu, e não acabou. Bairro, escola, ano de formatura, intervalo na carreira e atividades contam muito sobre a pessoa. O modelo pode repetir um padrão usando essas pistas. Defina antes o que a vaga exige, peça só a conferência desses itens com o trecho que comprova e deixe a escolha com gente. Compare também quem ficou de fora, e não apenas quem passou.",
      },
      {
        question: "Pedi diversidade e vieram personagens forçados. O que mudar?",
        answer:
          'Troque a ordem genérica por fatos. "Inclua diversidade" faz o modelo distribuir rótulos. Diga quem é cada pessoa pelo que ela faz na história, dê nome, tarefa e fala, e mencione origem ou deficiência só quando a cena pede. Se o material retrata um grupo do qual você não faz parte, convide alguém dele para escrever ou revisar desde o começo.',
      },
      {
        question: "Um colega disse que isso é exagero, porque o texto é elogioso. Como explicar?",
        answer:
          "Mostre o par. Com o mesmo currículo, um texto fala de decisões e resultados e o outro fala de simpatia e esforço. Os dois são gentis, mas só um ajuda a conseguir a vaga. O teste de troca tira a discussão do campo da intenção: não importa se alguém quis ofender, e sim o que cada pessoa recebe quando só o nome muda.",
      },
    ],
  }),
  defineTopic("pc-direitos-do-que-entra-e-sai", {
    summary:
      "Conferir direitos em dois momentos: antes de colar um material no assistente e antes de publicar o que saiu. Inclui o que a lei não protege, o que cada licença pede e a pergunta que vale levar ao jurídico.",
    why: "A apostila do curso levou um mapa achado na busca, dois parágrafos de um livro e a foto de uma turma que não foi consultada. Nada disso foi feito pela IA, e ela ajudou a juntar tudo mais rápido. Direitos entram pela porta da frente, com o que você cola, e saem pela outra, com o que você publica. Uma conferência em cada porta leva dez minutos. O que ela não resolve é a discussão, ainda aberta, sobre quem é o autor de um texto gerado, e fingir que está resolvida também é um risco.",
    subtopics: [
      {
        id: "pc-direitos-do-que-entra-e-sai--o-que-nao-e-protegido",
        text: "O que a lei não protege como direito autoral: ideia, método, formulário em branco, texto de lei e de decisão judicial, calendário, nome e título isolados (o título original de uma obra é protegido com ela, artigo 10). Está no artigo 8º da Lei 9.610/1998. Você pode partir da ideia de um livro, e não do texto dele. Outros direitos, como marca e sigilo, seguem regras próprias (consulta em 27/12/2026)",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--citar-direito",
        text: "Citação é permitida para estudo, crítica ou polêmica, na medida justificada, com nome do autor e origem (artigo 46, inciso III). Na prática: aspas, autor, obra, endereço, e um motivo para o trecho estar ali. Copiar o capítulo com crédito não é citação. E confira se a frase existe, porque o modelo inventa citação bonita",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--ler-a-licenca",
        text: "Leia a licença pelo nome. CC BY pede crédito, link para a licença e aviso do que mudou. SA pede que a sua versão saia com a mesma licença. NC não permite uso comercial. ND não permite distribuir versão modificada. A própria página avisa que imagem e privacidade de pessoas podem exigir outra autorização",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--texto-do-cliente",
        text: "Texto de cliente, manuscrito e relatório interno: além do autor, pode haver contrato de sigilo. Antes de colar, veja o que você assinou, se o fornecedor usa conversas para treino e se a empresa aprovou a ferramenta. Na dúvida, trabalhe com uma versão sua, que mantém a estrutura e troca o conteúdo",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--foto-e-voz",
        text: "Foto tem duas permissões: a de quem fotografou, já que a lei protege obra fotográfica, e a de quem aparece. O nome do fotógrafo sai junto, e foto alterada só se publica com autorização dele (artigo 79). Voz gravada também identifica alguém. Peça por escrito, com finalidade, lugar e prazo, e diga se haverá alteração por IA. Criança depende dos responsáveis e da regra da escola",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--autor-e-pessoa",
        text: "A lei define autor como a pessoa física que cria a obra (artigo 11) e não fala de IA, porque é de 1998. Quanto da sua contribuição basta para proteger um texto feito em parte por modelo segue em discussão. Um projeto sobre IA, o PL 2338/2023, aguardava votação no Plenário da Câmara em 27/12/2026, com urgência aprovada no dia 16. Projeto não é regra",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--registro-da-contribuicao",
        text: "Registre a contribuição humana enquanto trabalha: a ideia, os rascunhos, o que você escolheu, cortou e reescreveu, com data. Não garante nada sozinho, e sem isso não há o que mostrar. Guarde também de onde veio cada imagem e cada trecho alheio",
      },
      {
        id: "pc-direitos-do-que-entra-e-sai--pergunta-ao-juridico",
        text: 'Leve ao jurídico uma pergunta que ele consiga responder: o que é a peça, onde sai, quem paga, que materiais entraram e com que licença, o que a IA fez, o que vocês querem poder impedir. "Pode usar IA?" recebe "depende". Contrato, ação judicial e concorrência não se resolvem por este tópico',
      },
    ],
    tools: [
      "Lista de entrada com material, dono, licença e link",
      "Lista de saída com trecho parecido, imagem, voz e crédito",
      "Pasta de permissões, com data e finalidade",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei 9.610/1998, texto atualizado na Câmara: artigos 7º, 8º, 11, 29 e 46",
        url: "https://www2.camara.leg.br/legin/fed/lei/1998/lei-9610-19-fevereiro-1998-365399-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Creative Commons: resumo da licença CC BY 4.0",
        url: "https://creativecommons.org/licenses/by/4.0/deed.pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Creative Commons: as seis licenças lado a lado",
        url: "https://creativecommons.org/share-your-work/cclicenses/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Câmara: andamento do PL 2338/2023, sobre IA",
        url: "https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "O assistente ajuda a fazer o inventário e a redigir a pergunta. Ele não sabe o que você assinou, não confere licença pela aparência do site e pode atribuir um trecho à pessoa errada. Peça que ele aponte o que falta comprovar, abra você cada licença e leve as dúvidas a quem pode responder por elas.",
      prompt:
        'Vou publicar uma peça e quero organizar o que preciso comprovar. Isto não é pedido de parecer.\n\nPeça: [ex.: apostila de panificação para um curso comunitário, distribuída impressa e em PDF, sem venda]\nMateriais que entraram: [um por linha: o que é, onde achei, o que sei sobre a licença]\nPessoas que aparecem em foto, voz ou história: [papéis, sem nome]\nO que a IA fez e o que nós fizemos: [descreva]\n\nMonte duas listas.\n\nENTRADA: material | de quem parece ser | base que eu alego (autoria minha, licença, citação, texto de lei, autorização) | o que comprova | situação: COMPROVADO, FALTA DOCUMENTO ou NÃO USAR ATÉ CONFIRMAR.\n\nSAÍDA: parte da peça | risco (trecho parecido com obra conhecida, crédito ausente, pessoa sem permissão, licença incompatível com o uso) | como verificar | quem decide.\n\nEm seguida:\n- diga que combinações de licença desta lista parecem não funcionar juntas, e o motivo em uma linha;\n- escreva até três perguntas para o jurídico, cada uma com os fatos necessários para responder.\n\nSó cite artigo de lei se eu tiver colado o texto dele. Quando não souber, escreva "não sei" e o lugar oficial em que eu consulto.',
    },
    challenge:
      "Pegue um material seu já publicado, como uma apostila, um folheto ou um perfil de rede social. Faça a lista de entrada e a de saída, abrindo a licença de cada item. Troque ou peça autorização para o que não tiver comprovação. Escreva o crédito completo de três itens com licença aberta. Entregue as duas listas, os créditos, os pedidos de autorização enviados, o que você retirou e a pergunta pronta para o jurídico.",
    mastery: [
      "Diz o que o artigo 8º deixa fora da proteção e dá um exemplo do próprio trabalho.",
      "Lê a licença de um material e cumpre o que ela pede.",
      "Separa a permissão do fotógrafo da permissão de quem aparece.",
      "Descreve o que segue em discussão sem dar a resposta como certa.",
    ],
    selfCheck: [
      {
        question: "Mudei as palavras do texto com a IA. Agora ele é meu?",
        answer:
          "Mudar palavras não apaga a obra de origem. A lei põe adaptação e outras transformações entre os usos que dependem de autorização do autor (artigo 29, inciso III). Ela também diz que paráfrase é livre quando não é verdadeira reprodução (artigo 47), e o limite entre as duas coisas é discutido caso a caso. O caminho seguro é outro: leia, feche, escreva a partir da ideia e cite a fonte.",
      },
      {
        question: 'A imagem veio de um site de "imagens grátis". Basta?',
        answer:
          "Grátis é preço, e não licença. Procure a página da licença, veja se permite o seu uso, se pede crédito e se foi quem fez a foto que a publicou ali. Guarde o link e a data. Se há pessoa reconhecível, a licença da foto pode não incluir a autorização dela, como avisa a própria Creative Commons. Sem essas respostas, use outra imagem.",
      },
      {
        question: "O concorrente copiou um texto que fizemos com IA. Temos direito?",
        answer:
          "Não dá para prometer. A lei protege a criação de pessoa física, e quanto da participação humana é suficiente ainda se discute. O que você pode fazer agora é juntar o registro: rascunhos, escolhas, versões e datas. Leve isso ao jurídico com a cópia do concorrente. Outros caminhos, como marca e concorrência, também dependem dessa análise.",
      },
    ],
  }),
  defineTopic("pc-regra-da-profissao", {
    summary:
      "Achar a norma que vale para o seu ofício, ler quem ela obriga, a quê e desde quando, e transformar isso em uma página de uso para a equipe, com o que pode, o que pode com revisão e o que não pode.",
    why: "Uma professora usou o assistente para dar nota nas redações da turma, e em novembro de 2026 saiu uma resolução que veda a nota dada só por IA. Um médico usou o assistente para levantar hipóteses de diagnóstico e não registrou isso no prontuário. Os dois podem ter trabalhado com cuidado, e nenhum leu a regra. Tribunais, medicina, educação e advocacia já têm texto oficial sobre IA no Brasil, e cada um alcança pessoas diferentes. Este tópico ensina a ler essas normas e a escrever a da sua equipe. Não é parecer jurídico, e a data da consulta faz parte da leitura.",
    subtopics: [
      {
        id: "pc-regra-da-profissao--quem-o-que-desde-quando",
        text: "Leia toda norma com três perguntas: quem ela alcança, o que ela exige ou veda e desde quando vale. As respostas costumam estar no primeiro artigo, nos capítulos de deveres e vedações e no último. Anote o número do artigo e a data em que você abriu. Tudo aqui foi consultado em 27/12/2026: confira o texto vigente",
      },
      {
        id: "pc-regra-da-profissao--judiciario",
        text: "Judiciário: a Resolução CNJ 615/2025 alcança magistrados, servidores e colaboradores dos tribunais. O caminho preferido é a ferramenta do tribunal; só quando ele não oferece uma o artigo 19 deixa contratar por conta própria, com capacitação, uso como apoio, revisão do magistrado, que responde pela decisão, e informação ao tribunal. Ferramenta externa não recebe dado sigiloso, salvo anonimizado na origem ou com proteção técnica efetiva, nem serve para tarefa de alto risco, como valorar prova. Vale desde julho de 2025 (artigo 47), e em 2026 mudou no artigo 15, do comitê. Parte e advogado não são os destinatários",
      },
      {
        id: "pc-regra-da-profissao--advocacia",
        text: "Advocacia: a Recomendação 001/2024 do Conselho Federal da OAB orienta sigilo antes de colar, revisão integral do que vai ao processo, cuidado com jurisprudência e comunicação escrita ao cliente, com o consentimento assinado por ele. É recomendação, e o relator disse que ela não cria sanção. Em junho de 2026 a OAB anunciou que prepara um provimento sobre o tema: confira se já saiu. Os deveres do Estatuto, do Código de Ética e do processo continuam valendo por si",
      },
      {
        id: "pc-regra-da-profissao--medicina",
        text: "Medicina: a Resolução CFM 2.454/2026 foi publicada em 27 de fevereiro e vale desde o fim de agosto de 2026. O médico responde pela decisão, registra no prontuário o uso como apoio (artigo 4º), informa o paciente (artigos 5º e 11), não delega à IA a comunicação de diagnóstico e não usa sistema sem segurança mínima para dado de saúde (artigo 6º). Outras profissões da saúde têm conselho próprio",
      },
      {
        id: "pc-regra-da-profissao--educacao",
        text: "Educação: a Resolução CNE/CP 1/2026, publicada em 12 de novembro, alcança sistemas de ensino e instituições públicas e privadas, em todos os níveis. O artigo 41 veda nota de redação dada só por IA e punição baseada apenas em detector. O artigo 14 veda substituir o professor. O artigo 15 veda usar texto de professor ou aluno para treinar modelo de terceiros sem autorização específica e, se for de criança ou adolescente, em qualquer caso: não cole redação em conta que treina com as conversas. Há doze meses para adequar políticas e contratos, e as vedações do 41 valem desde já (artigo 46)",
      },
      {
        id: "pc-regra-da-profissao--o-que-fica-em-aberto",
        text: 'Marque o que a norma deixa em aberto: que ferramenta usar, como registrar, o que é "uso relevante", o que fazer com uso pessoal. Isso é a sua lista de perguntas ao conselho, ao tribunal, à secretaria ou ao jurídico. Preencher a lacuna com a opinião do assistente é inventar regra',
      },
      {
        id: "pc-regra-da-profissao--pagina-da-equipe",
        text: 'Página da equipe, em três colunas: pode, pode com revisão de alguém, não pode. Cada linha é uma tarefa real, como "resumir ata sem nome de paciente", com a norma ao lado quando houver. Inclua as ferramentas aprovadas, o que nunca se cola e a quem perguntar. Uma página, em linguagem de corredor',
      },
      {
        id: "pc-regra-da-profissao--registro-de-uso",
        text: "Registro de uso que as pessoas preenchem: data, tarefa, ferramenta, o que foi revisado, por quem. Cinco colunas bastam para responder ao paciente, ao pai do aluno ou ao auditor. Se a norma da sua área diz onde registrar, como o prontuário, vale o lugar que ela manda",
      },
      {
        id: "pc-regra-da-profissao--data-para-rever",
        text: "Data para rever: marque a cada seis meses e quando sair norma nova, trocar a ferramenta ou acontecer um erro. Guarde a versão antiga. Se a sua profissão não tem texto próprio, comece pela LGPD, pelo código de ética e pelo contrato de trabalho, e pergunte ao conselho o que está em estudo",
      },
    ],
    tools: [
      "Tabela de leitura de norma: quem, o quê, desde quando, artigo, data da consulta",
      "Página de uso da equipe, com versão e responsável",
      "Registro de uso em planilha compartilhada",
    ],
    resources: [
      {
        kind: "norma",
        title: "Resolução CNJ 615/2025, no sistema de atos do CNJ",
        url: "https://atos.cnj.jus.br/atos/detalhar/6001",
        free: true,
        lang: "pt-BR",
        note: "Leia os artigos 1º, 10, 19 e 47.",
      },
      {
        kind: "norma",
        title: "Resolução CFM 2.454/2026, sobre IA na medicina",
        url: "https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2026/2454_2026.pdf",
        free: true,
        lang: "pt-BR",
        note: "Leia os artigos 3º a 11 e 23.",
      },
      {
        kind: "norma",
        title: "Resolução CNE/CP 1/2026, sobre IA na educação",
        url: "https://www.gov.br/mec/pt-br/cne/2026/novembro-2026/rcp001_26.pdf",
        free: true,
        lang: "pt-BR",
        note: "Leia os artigos 1º, 10 a 16, 40, 41, 46 e 47.",
      },
      {
        kind: "norma",
        title: "Recomendação 001/2024 da OAB sobre IA generativa",
        url: "https://s.oab.org.br/arquivos/2024/11/80a03f8d-e4cb-4bac-a3ea-357009f77d3f.pdf",
        free: true,
        lang: "pt-BR",
        note: "O texto final está nas últimas páginas.",
      },
      {
        kind: "documentacao",
        title: "OAB: notícia da versão final da recomendação",
        url: "https://www.oab.org.br/noticia/62711/confira-versao-final-da-recomendacao-do-cfoab-sobre-o-uso-de-ia-na-pratica-juridica",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Abra você o texto oficial e cole os artigos; não peça que ele lembre a norma de cabeça, porque número de artigo é o tipo de coisa que sai inventada. Use-o para montar o quadro, achar a lacuna e redigir a página da equipe. Quem valida é a chefia, o conselho ou o jurídico, com o texto na mão.",
      prompt:
        'Norma oficial, copiada do endereço [link], consultada em [data]:\n[cole os artigos; não resuma]\n\nMinha situação: sou [função] em [tipo de instituição] e uso assistente de IA para [lista de tarefas].\n\nParte A, leitura. Tabela: artigo | o que diz, em até 25 palavras | é dever, vedação, recomendação ou definição | dirigido a quem | alcança a minha situação: sim, não ou não está claro, com o trecho que decide.\n\nParte B, tempo. Quando foi publicada, quando começou a valer, que prazos dá e se o trecho colado menciona alteração posterior. O que não estiver no trecho, escreva "não consta".\n\nParte C, silêncio. Para cada tarefa minha, diga se a norma trata dela. Se não trata, escreva a pergunta que eu deveria mandar, e a quem.\n\nParte D, página da equipe. Três colunas: PODE, PODE COM REVISÃO, NÃO PODE. Só entram linhas apoiadas em artigo colado ou marcadas como PROPOSTA NOSSA.\n\nNão cite norma que eu não colei. Não conclua que algo é permitido porque o texto não fala. Isto é apoio de leitura, e quem valida é [cargo].',
    },
    challenge:
      "Escolha a norma da sua profissão ou, se não houver, a da educação, pensando numa escola que você conhece. Leia os artigos indicados no texto oficial e preencha a tabela de leitura. Depois escreva a página de uso para uma equipe real, com pelo menos dez tarefas, e mostre a duas pessoas que vão usá-la e a uma que possa validar. Entregue a tabela com artigos e data, a página, as perguntas em aberto e a quem foram enviadas, e a data da próxima revisão.",
    mastery: [
      "Diz quem a norma alcança e quem fica de fora, com o artigo.",
      "Separa dever, vedação e recomendação sem aumentar nem diminuir o texto.",
      "Escreve uma página de uso que a equipe entende em três minutos.",
      "Marca a data da consulta e volta a conferir na data combinada.",
    ],
    selfCheck: [
      {
        question: "A norma não fala do meu caso. Então está liberado?",
        answer:
          "Não necessariamente. O silêncio de um texto não afasta os outros: LGPD, código de ética, contrato e regra da instituição continuam valendo. Escreva a pergunta com a tarefa concreta e mande a quem pode responder. Enquanto espera, escolha a versão mais cautelosa, como trabalhar sem dado de pessoa e com revisão de alguém da área.",
      },
      {
        question:
          "Sou professora de curso livre e corrijo redação com ajuda de IA. A resolução do CNE me alcança?",
        answer:
          "O texto fala em sistemas de ensino e instituições educacionais, públicas e privadas, em todos os níveis, etapas e modalidades. Se o seu curso entra aí é uma pergunta para a instituição ou para o conselho de educação do estado. Enquanto isso, a prática que a resolução descreve serve de guia: a IA pode preparar a correção, e uma pessoa lê o texto inteiro e dá a nota. E a redação só entra em ferramenta que não treine com ela (artigo 15).",
      },
      {
        question: "Sou enfermeira. Sigo a resolução do Conselho Federal de Medicina?",
        answer:
          "Ela é dirigida a médicos e a instituições médicas, e a enfermagem tem conselho próprio, que é onde você procura a sua regra. Mesmo assim, se o hospital adota ferramentas de IA, pode haver norma interna baseada nela, e essa alcança você. Pergunte ao conselho, leia a regra da instituição e registre o uso como ela mandar.",
      },
    ],
  }),
];
