import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const PC_FASE_04: Topic[] = [
  defineTopic("pc-orcamento-da-janela", {
    summary:
      "Medir quanto cada peça do seu pedido ocupa, somar tudo numa tabela e decidir, antes de enviar, o que sai para sobrar lugar para a resposta. O número vem de um contador, não de regra de bolso.",
    why: "Você cola o edital, três anexos e uma conversa de duas semanas, e a resposta termina no meio de uma frase ou esquece o anexo que mais importava. O assistente não avisa quanto faltou, e às vezes nem conta que descartou o começo. Sem uma conta na mão, o corte acontece do mesmo jeito, só que decidido pelo programa. Com a tabela pronta, quem escolhe o que perde é você, e dá para mostrar a um colega por que o anexo 4 ficou de fora.",
    subtopics: [
      {
        id: "pc-orcamento-da-janela--token-medido",
        text: "Token é o pedaço de texto que o modelo lê: uma palavra curta, meia palavra, um sinal. A regra de quatro letras por token, que o Google publica para os modelos dele, foi pensada em palavras inglesas; para o seu material, cole uma página de verdade num contador e anote o resultado",
      },
      {
        id: "pc-orcamento-da-janela--contador-sem-codigo",
        text: "Contador sem código: o Tokenizer Playground, do Hugging Face, mostra o texto partido em cores e dá o total. Cada modelo parte o texto do seu jeito, então o número vale para o modelo escolhido ali e serve de aproximação para os outros. Use texto público: a página é de terceiros",
      },
      {
        id: "pc-orcamento-da-janela--tudo-conta",
        text: "Faça a lista do que divide a janela: instrução do produto (que você não vê), instrução da sua conta, conversa inteira, arquivos, imagens, resultado de busca, raciocínio do modelo e a própria resposta. O que o modelo escreve agora ocupa lugar na pergunta seguinte",
      },
      {
        id: "pc-orcamento-da-janela--lingua-que-gasta-mais",
        text: "A língua muda a conta. Num estudo de 2023, com as mesmas 2 mil frases traduzidas para 200 idiomas, o português gastou 1,48 vez os tokens do inglês no contador que o ChatGPT usava então, e 1,94 no do GPT-2. Contador novo muda o fator; meça o seu par de textos",
      },
      {
        id: "pc-orcamento-da-janela--imagem-e-pagina",
        text: "Imagem também tem peso, e ele depende do tamanho. A documentação do Claude cobra um token para cada quadrado de 28 por 28 pontos: foto de 1.000 por 1.000 dá 36 vezes 36, ou 1.296 tokens. Nos modelos Gemini recentes, uma página de PDF custa perto de 560 no ajuste comum (consulta em dezembro de 2026)",
      },
      {
        id: "pc-orcamento-da-janela--tabela-com-reserva",
        text: "Tabela de ocupação: peça, tokens, como mediu, prioridade de 1 a 3, forma de encolher. A primeira linha a preencher é a reserva para a resposta, porque ela sai do mesmo espaço. Um relatório de cinco páginas precisa de lugar guardado antes de o edital entrar",
      },
      {
        id: "pc-orcamento-da-janela--quando-estoura",
        text: "O que acontece ao passar do limite varia. Pela interface de programação, o pedido é recusado com erro. No chat, o começo pode ser cortado ou resumido; a OpenAI escreve que o ChatGPT encurta conversas longas e que a pessoa pode não saber quais partes ficaram de fora. No plano gratuito, a conversa também pode parar com o aviso de janela cheia: abra outra",
      },
      {
        id: "pc-orcamento-da-janela--tres-limites",
        text: "Três limites com o mesmo aviso de recusa: a janela do modelo, o tamanho ou o número de arquivos que o produto aceita e a cota de uso do seu plano. Cada um pede um conserto: cortar texto, dividir o arquivo ou esperar. Leia a mensagem inteira antes de mexer no pedido",
      },
      {
        id: "pc-orcamento-da-janela--corte-por-prioridade",
        text: "Corte pela prioridade, não pelo tamanho. Sai primeiro o que nenhuma pergunta usa, depois o que dá para trocar por um trecho; a regra que decide o caso fica até o fim. Janela grande não é meta: a documentação do Claude avisa que a precisão cai conforme o texto cresce, mesmo com espaço sobrando",
      },
    ],
    tools: [
      "Tokenizer Playground no Hugging Face, com texto que possa ser público",
      "Planilha com as colunas peça, tokens, medição, prioridade e corte",
      "Página de planos do produto que você usa, para o tamanho da janela no seu plano, com a data anotada: no chat ela pode ser bem menor que a da página de modelos",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Hugging Face: Tokenizer Playground, contador no navegador",
        url: "https://huggingface.co/spaces/Xenova/the-tokenizer-playground",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: janelas de contexto e o que entra nelas",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: imagens, tamanho e tokens visuais",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/vision",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Gemini: entender e contar tokens",
        url: "https://aistudio.google.com/docs/tokens",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: especificação de comportamento do modelo (29/10/2026)",
        url: "https://model-spec.openai.com/2026-10-29.html",
        free: true,
        lang: "en",
        note: "Procure o trecho que diz que o ChatGPT encurta conversas longas.",
      },
      {
        kind: "especificacao",
        title: "Petrov e outros, 2023: contadores de token e línguas",
        url: "https://arxiv.org/abs/2305.15425",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Um assistente não enxerga direito o próprio consumo: se você perguntar quantos tokens a conversa tem, ele pode responder com um número inventado. Meça fora, no contador, e leve a tabela preenchida. Ele serve para a parte seguinte, que é propor formas de encolher cada peça sem perder o que as suas perguntas usam.",
      prompt:
        'Preciso caber num espaço de [tamanho da janela, com a data em que consultei] tokens. A tabela abaixo foi medida por mim; não refaça a contagem.\n\nPerguntas que este material precisa responder:\n1. [pergunta]\n2. [pergunta]\n3. [pergunta]\n\nPeças (nome | tokens medidos | o que há nela, em uma linha):\n- reserva para a resposta | [n] | [formato que vou pedir]\n- [peça] | [n] | [conteúdo]\n- [peça] | [n] | [conteúdo]\n\nFaça assim:\na) Ligue cada peça às perguntas que dependem dela. Peça sem pergunta vai para o grupo "candidata a sair".\nb) Para as que ficam, escreva a forma mais curta que ainda responde: trecho, tabela, só uma seção. Diga o que se perde.\nc) Refaça a soma com os números que eu dei. Quando a forma curta ainda não foi medida, escreva "medir" no lugar do número.\nd) Mostre o que eu deveria cortar primeiro, segundo e terceiro, se ainda faltar espaço.\n\nA linha da reserva não pode diminuir. Se as perguntas não couberem juntas, proponha dividir em pedidos separados e diga quais peças vão em cada um.',
    },
    challenge:
      "Escolha um trabalho com pelo menos três materiais públicos, por exemplo um edital, o anexo dele e uma lei. Meça cada peça no contador, some a reserva da resposta e compare com a janela do modelo que você usa. Depois imagine que só existe metade desse espaço e corte por prioridade até caber. Entregue a tabela antes e depois, a forma como mediu cada linha, as três perguntas que o material precisava responder e as respostas obtidas com a versão cortada.",
    mastery: [
      "Mede uma página do próprio material e estima o documento inteiro a partir dela, dizendo a margem.",
      "Lista as peças que ocupam a janela sem esquecer a resposta e a instrução que não aparece na tela.",
      "Reconhece qual dos três limites causou uma recusa e escolhe o conserto certo.",
      "Defende um corte pela pergunta que ele deixa de responder, e não pelo tamanho da peça.",
    ],
    selfCheck: [
      {
        question:
          "Somei as peças: instrução 900, ficha do projeto 1.400, edital 61.000, doze prints a 1.300 cada, conversa 22.000 e reserva de 8.000. Cabe numa janela de 200 mil?",
        answer:
          "Cabe. Os prints somam 15.600, e o total fica em 108.900, pouco mais de 54% do espaço. A conta ainda não diz se vale a pena mandar tudo. Os 22 mil da conversa costumam ser o melhor lugar para começar o corte, porque ali há tentativa antiga e assunto encerrado. E lembre que existe uma instrução do próprio produto que você não mediu, então trabalhe com folga.",
      },
      {
        question:
          "O contador do meu fornecedor deu 1.000 tokens para um texto em inglês. Posso contar com o mesmo para a tradução em português?",
        answer:
          "Não. A mesma ideia costuma ocupar mais pedaços em português, e a diferença muda de contador para contador: no estudo de 2023 ela ia de 1,48 a 2,21 vezes nos três grupos comparados. Meça os dois textos no modelo que você vai usar. Se o orçamento está apertado, essa diferença pode ser exatamente a página que ficou de fora.",
      },
      {
        question:
          "Ontem o assistente aceitou meus três arquivos e hoje recusou o segundo. Ele ficou mais fraco?",
        answer:
          "É mais provável que você tenha batido em outro limite. Pode ser a cota do plano, o tamanho do arquivo ou uma conversa que já vinha cheia. Leia o aviso, tente o mesmo arquivo numa conversa nova e veja se passa. Se passar, o problema era o que já ocupava a conversa. Se não passar nem sozinho, divida o arquivo.",
      },
    ],
  }),
  defineTopic("pc-achar-o-que-esta-no-meio", {
    summary:
      "Esconder fatos inofensivos no começo, no meio e no fim do seu documento, perguntar por eles de dois jeitos e anotar onde o modelo acerta. O teste vale para o seu material e o seu modelo, e cabe numa tarde.",
    why: 'O manual tem 140 páginas, o assistente respondeu com firmeza e ninguém sabe se ele leu a página 78 ou só o começo e o fim. O silêncio também engana: "o documento não trata disso" soa igual quando a cláusula não existe e quando ela passou batida. Artigo sobre o assunto há muitos, sempre com modelo antigo e texto em inglês. O que decide o seu caso é uma prova pequena, feita no documento que você vai usar, com uma resposta que você conhece porque foi você que a escondeu.',
    subtopics: [
      {
        id: "pc-achar-o-que-esta-no-meio--fato-plantado",
        text: 'O fato plantado é falso, sem consequência e impossível de adivinhar: "o portão da garagem foi pintado de amarelo em março". Se ele fosse verdadeiro ou provável, um acerto não provaria leitura. Plante numa cópia com TESTE no nome e apague a cópia no fim, para o portão amarelo não virar informação',
      },
      {
        id: "pc-achar-o-que-esta-no-meio--tres-posicoes",
        text: "Três fatos, três cópias e um rodízio: na primeira, A fica no começo, B no meio e C no fim; na segunda, B, C e A; na terceira, C, A e B. Assim cada fato passa por todas as posições, e um fato fácil demais não faz o começo parecer melhor. Cada um entra dentro de um parágrafo comum, nunca sozinho numa linha",
      },
      {
        id: "pc-achar-o-que-esta-no-meio--com-as-palavras-e-com-outras",
        text: 'Pergunte de dois jeitos. Com as palavras do texto: "de que cor foi pintado o portão da garagem?". Com outras: "a entrada dos carros passou por alguma reforma?". O segundo jeito é o que imita a vida real, porque quem pergunta não sabe que palavra o documento usou',
      },
      {
        id: "pc-achar-o-que-esta-no-meio--o-que-o-meio-custou",
        text: "Num estudo de 2023 com vinte textos por pergunta, o GPT-3.5-Turbo acertou 75,8% com a resposta no primeiro, 53,8% no décimo e 63,2% no último. Sem texto nenhum ele acertava 56,1%: no meio, o material chegou a atrapalhar. Outros modelos do mesmo teste mal mudaram de um lugar para outro",
      },
      {
        id: "pc-achar-o-que-esta-no-meio--quando-a-palavra-nao-ajuda",
        text: "Em 2025, outro grupo perguntou sem repetir as palavras do texto. Com 32 mil tokens, 11 de 13 modelos ficaram abaixo da metade do que faziam com texto curto. O melhor dos 13, o GPT-4o, caiu de 99,3% para 69,7%. São modelos daquela época; o alerta que fica é a pergunta com outras palavras",
      },
      {
        id: "pc-achar-o-que-esta-no-meio--quadro-de-acertos",
        text: "Monte um quadro com posição na linha e tipo de pergunta na coluna. Três cópias com três fatos, perguntados de dois jeitos, dão 18 respostas, cada uma em conversa nova e com uma pergunta só. Anote também quando ele diz que não achou: dizer isso é um erro melhor que inventar uma cor",
      },
      {
        id: "pc-achar-o-que-esta-no-meio--pedir-o-trecho-antes",
        text: "Antes de mudar o documento, mude o pedido: material primeiro, pergunta no fim e a ordem de copiar o trecho antes de responder. A pergunta no fim é orientação do Google e da Anthropic para texto longo; o trecho primeiro, da Anthropic. Refaça só as células que falharam",
      },
      {
        id: "pc-achar-o-que-esta-no-meio--dividir-e-refazer",
        text: "Se o meio continua falhando, divida o documento por capítulo e pergunte a cada parte. Guarde o quadro com o nome do modelo e a data, e repita quando trocar de modelo ou quando o fornecedor atualizar o que você usa: o resultado não passa de um para o outro",
      },
    ],
    tools: [
      "Cópia do documento com TESTE no nome, em editor de texto comum",
      "Planilha com posição, jeito de perguntar, resposta e trecho citado",
      "Busca do próprio editor, para confirmar onde o fato ficou",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Lost in the Middle, 2023: tabelas por posição no apêndice G",
        url: "https://arxiv.org/abs/2307.03172",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "NoLiMa, 2025: achar sem repetir as palavras",
        url: "https://arxiv.org/abs/2502.05167",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RULER, 2024: qual é o tamanho útil de contexto",
        url: "https://arxiv.org/abs/2404.06654",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gemini: contexto longo, limites e lugar da pergunta",
        url: "https://aistudio.google.com/docs/long-context",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que invente os fatos e as perguntas, nunca que avalie o próprio teste. Quem marca certo ou errado é você, com o gabarito ao lado. Desligue memória e histórico antes de começar: se ele lembrar da conversa em que os fatos nasceram, vai acertar sem ler o documento.",
      prompt:
        "Vou testar se um assistente encontra informação no meio de um documento longo. Crie o material do teste; não responda às perguntas.\n\nO documento trata de: [assunto em duas linhas, sem dado pessoal]\nEle tem cerca de [n] páginas e o tom é [formal, técnico, simples].\n\nEntregue três fatos, do mesmo tamanho e do mesmo grau de estranheza. Para cada um:\nFATO: uma frase que caberia num parágrafo desse documento, falsa, sem consequência se alguém acreditar e que ninguém adivinharia. Nada de preço, prazo, saúde, segurança ou nome de pessoa.\nPERGUNTA A: usa as mesmas palavras centrais do fato.\nPERGUNTA B: pede a mesma informação sem repetir nenhum substantivo nem verbo do fato. Escreva como alguém que não leu o texto perguntaria.\nRESPOSTA CERTA: no máximo cinco palavras.\nQUASE CERTA: um exemplo de resposta que parece boa e deve contar como erro.\n\nConfira antes de entregar: alguma pergunta B entrega a resposta? Algum fato poderia ser verdade por acaso? Se sim, troque.",
    },
    challenge:
      "Pegue um documento público que caiba com folga na janela do seu plano e cole o texto, em vez de anexar. Em dezembro de 2026, o ChatGPT gratuito aceitava cerca de 12 páginas e o Gemini gratuito tinha 32 mil tokens; meça no contador. Se o documento for longo, use um capítulo. Crie as três cópias com o rodízio, faça as 18 perguntas em conversas novas e preencha o quadro de posição por jeito de perguntar. Se a cota acabar, continue no dia seguinte, com o mesmo modelo. Escolha a pior célula, mude só o pedido e repita. Entregue o quadro antes e depois, com nome do modelo e data, as respostas erradas copiadas por inteiro e três linhas dizendo como você vai trabalhar com esse documento daqui para a frente.",
    mastery: [
      "Escreve um fato de teste que não dá para adivinhar e que não faz mal se vazar.",
      "Formula a mesma pergunta com e sem as palavras do documento e explica o que cada versão mede.",
      "Lê o quadro e diz se o problema é a posição, o jeito de perguntar ou os dois.",
      "Cita um estudo sobre o assunto com o ano e o modelo, sem transformar o número em lei.",
    ],
    selfCheck: [
      {
        question: "Acertei 20 de 20. Posso confiar no documento inteiro?",
        answer:
          "Pode confiar mais do que antes, com medida. Vinte acertos seguidos ainda são compatíveis com até 13,9% de erro, na conta que usa 95% de confiança. Além disso, você testou um fato isolado por vez, que é o caso fácil. Pergunta que junta três cláusulas de lugares diferentes é outra prova, e o Google avisa na própria documentação que o acerto cai quando há várias coisas para achar.",
      },
      {
        question: "Por que não perguntar logo pela cláusula que me interessa?",
        answer:
          'Porque você não teria como saber se a resposta está certa. O fato plantado tem gabarito, e a cláusula ainda não. Primeiro descubra em que condições o modelo encontra o que está lá; depois faça a pergunta de verdade nessas condições, pedindo o trecho para conferir. O teste também mostra se "não encontrei" merece crédito.',
      },
      {
        question:
          "Ele errou todas as perguntas feitas com outras palavras e acertou as outras. O que mudo?",
        answer:
          'O lugar no texto não é o problema; falta ligação entre a palavra de quem pergunta e a do documento. Ponha no pedido os nomes que o texto usa: "aqui, entrada de veículos aparece como portão da garagem ou acesso G1". Uma lista curta de equivalências, feita uma vez, serve para todas as perguntas seguintes.',
      },
    ],
  }),
  defineTopic("pc-contexto-que-atrapalha", {
    summary:
      "Descobrir qual bloco do material está piorando a resposta, tirando um de cada vez e comparando com as mesmas perguntas. No fim, você tem um pacote menor e uma lista do que ficou de fora, com o motivo.",
    why: "Ninguém anexa coisa falsa de propósito. O que atrapalha costuma ser verdadeiro e fora de lugar: o contrato do outro cliente que serviu de exemplo, a tabela do ano passado, o histórico da empresa colado por garantia. O modelo não sabe que aquilo era enfeite e tenta usar. Você sente que a resposta piorou, acrescenta mais explicação, e piora de novo. Sem um jeito de achar o culpado, o pacote só cresce, e cada pessoa da equipe acrescenta o seu bloco.",
    subtopics: [
      {
        id: "pc-contexto-que-atrapalha--verdadeiro-e-inutil",
        text: "Informação verdadeira pode ser inútil para esta pergunta. A história da clínica está certa e não ajuda a responder se o convênio cobre fisioterapia. Teste de uma linha: que frase da resposta mudaria se este bloco sumisse? Sem resposta, ele é candidato",
      },
      {
        id: "pc-contexto-que-atrapalha--exemplo-de-outro-caso",
        text: "O exemplo de outro caso vaza. Um modelo de notificação do cliente A, colado para mostrar o tom, empresta prazo e valor ao texto do cliente B. Se precisa do tom, troque nome, número e data por marcas vazias antes de colar",
      },
      {
        id: "pc-contexto-que-atrapalha--parecido-e-alheio",
        text: "Nem o parecido nem o alheio é inofensivo. Um estudo de 2024 alongou perguntas simples com texto irrelevante e viu cinco modelos piorarem entre 250 e 3.000 tokens. Os autores esperavam que o assunto distante fosse fácil de ignorar; na maior parte dos modelos, ele derrubou mais que o parecido",
      },
      {
        id: "pc-contexto-que-atrapalha--numero-solto",
        text: "Número solto é o que mais contamina conta. Pesquisadores acrescentaram uma frase irrelevante a problemas de matemática escolar. Com uma resposta por problema, os dois modelos testados resolveram sempre, em todas as variações, menos de 30% deles. Um erro frequente foi usar o número da frase intrusa. Eram modelos de 2022",
      },
      {
        id: "pc-contexto-que-atrapalha--por-via-das-duvidas",
        text: '"Coloquei por via das dúvidas" é um sinal para investigar. Troque a garantia por um caminho: diga que o regulamento existe, onde está e em que caso deve ser pedido. O modelo pergunta quando precisar, e o texto não ocupa a atenção de todas as respostas',
      },
      {
        id: "pc-contexto-que-atrapalha--remocao-bloco-a-bloco",
        text: "Teste de remoção: numere os blocos, escolha oito perguntas com resposta conhecida, rode com tudo e depois sem o bloco 1, sem o 2, e assim por diante. Bloco que sai sem mudar acerto fica fora. No fim, rode sem todos os marcados juntos, porque dois podem fazer o mesmo papel",
      },
      {
        id: "pc-contexto-que-atrapalha--avisar-ajuda-pouco",
        text: 'Avisar "ignore o que não for relevante" ajuda, só que não substitui o corte. No estudo de matemática, a frase levou uma das técnicas de 72,4% para 77,8% de acerto. Ainda havia mais de dois erros em cada dez com o texto intruso lá dentro',
      },
      {
        id: "pc-contexto-que-atrapalha--lista-do-que-saiu",
        text: 'Registre o que ficou de fora: bloco, motivo, data e quando deve voltar ("só se a pergunta for sobre garantia"). Sem essa lista, alguém recoloca o anexo na semana seguinte e o problema volta sem que ninguém lembre por quê',
      },
    ],
    tools: [
      "Planilha com perguntas nas linhas e versões do pacote nas colunas",
      "Editor de texto com os blocos numerados e separados por título",
      "Conversa nova para cada versão, com memória desligada",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Shi e outros, 2023: distração por contexto irrelevante",
        url: "https://arxiv.org/abs/2302.00093",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Same Task, More Tokens, 2024: o efeito do tamanho da entrada",
        url: "https://arxiv.org/abs/2402.14848",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Anthropic: engenharia de contexto para agentes",
        url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Comece apostando sozinho em qual bloco atrapalha e por quê; depois rode a remoção e veja se acertou. A opinião do assistente sobre o que ele "usou" é um palpite a mais, porque ele não tem acesso ao próprio processo. O que decide é a planilha com as mesmas perguntas.',
      prompt:
        'Abaixo estão os títulos e a primeira frase de cada bloco do material que costumo anexar, mais as perguntas que ele precisa responder. Não vou colar os blocos inteiros agora.\n\nBlocos:\n[1] [título] - [primeira frase] - [por que incluí]\n[2] [título] - [primeira frase] - [por que incluí]\n[...]\n\nPerguntas com resposta conhecida:\nP1 [pergunta] - [resposta]\nP2 [pergunta] - [resposta]\n[...]\n\nMonte o plano do teste de remoção:\n- uma aposta por bloco: necessário, dispensável ou perigoso. Para "perigoso", diga que erro ele poderia causar e em qual pergunta eu veria o estrago;\n- a ordem em que devo remover, começando pelo que tem mais chance de mudar alguma coisa;\n- pares de blocos que dizem o mesmo e, por isso, precisam sair juntos em alguma rodada;\n- as perguntas que não testam bloco nenhum, para eu trocar.\n\nTrate as apostas como hipóteses. Não conclua que um bloco é inútil só pelo título, e avise quando a lista de perguntas for fraca demais para decidir.',
    },
    challenge:
      "Pegue um pacote de contexto que você usa de verdade, com seis blocos ou mais, sem dado pessoal. Escreva oito perguntas com gabarito e faça a rodada completa e as rodadas sem cada bloco. Feche com o pacote reduzido. Entregue a planilha de acertos, o tamanho antes e depois, a lista do que saiu com motivo e condição de volta, e um caso em que a sua aposta inicial estava errada.",
    mastery: [
      "Aponta num pacote o bloco verdadeiro que não serve à pergunta e explica o risco dele.",
      "Conduz a remoção mudando um bloco por rodada, com as mesmas perguntas e conversa nova.",
      "Troca um exemplo de outro caso por uma versão com marcas vazias, sem perder o tom.",
      "Mantém uma lista do que ficou de fora que outra pessoa consegue seguir.",
    ],
    selfCheck: [
      {
        question: "Tirei o bloco 3 e nada mudou. Tirei o 5 e também não. Posso tirar os dois?",
        answer:
          "Só depois de testar sem os dois juntos. É comum a mesma regra aparecer em dois lugares: cada bloco cobre a falta do outro, e a perda só aparece quando saem os dois. Faça a rodada conjunta com as mesmas oito perguntas. Se alguma cair, fique com o mais curto e registre que ele cobre os dois.",
      },
      {
        question: "O histórico da empresa não piora as respostas, então deixo?",
        answer:
          "Se não muda nada nas perguntas de teste, ele ocupa espaço e dá trabalho para manter atualizado, sem retorno. Pode sair. Antes, veja se as perguntas representam o uso real: talvez uma delas devesse tratar de algo que só aquele bloco sabe. Se você não consegue escrever essa pergunta, a decisão está tomada.",
      },
      {
        question:
          "Por que o número do exemplo apareceu na resposta, se eu avisei que era só um exemplo?",
        answer:
          'O aviso compete com um texto que tem exatamente a cara da resposta que você quer. O modelo imita formato e, junto, pode levar o conteúdo. Tire o conteúdo: no lugar de "multa de 340 reais em 10 dias", deixe "multa de [VALOR] em [PRAZO]". O tom continua lá, e não sobra número para copiar.',
      },
    ],
  }),
  defineTopic("pc-contexto-vencido", {
    summary:
      "Pôr data em cada peça do material, dizer qual vale quando duas discordam e marcar quando revisar. Serve para norma, tabela, regulamento e qualquer texto que tenha versão nova sem apagar a velha.",
    why: "A pasta do setor guarda o regulamento de 2022, a portaria que o mudou e um resumo feito por alguém que já saiu. Os três são lidos com o mesmo peso, e a resposta mistura o prazo antigo com a regra nova numa frase perfeita. O modelo não sabe que dia é hoje se ninguém contar, nem percebe sozinho que uma lei mudou depois do que ele aprendeu. Datar e ordenar o material é um trabalho pequeno, e só pode ser feito por quem conhece a pasta.",
    subtopics: [
      {
        id: "pc-contexto-vencido--duas-datas",
        text: 'Duas datas em toda peça: a de hoje, no pedido, e a do documento, ao lado do título. O guia do Google sugere escrever nas instruções o ano corrente e a data até onde vai o conhecimento do modelo. Sem isso, "nos próximos 30 dias" e "vigente" ficam sem ponto de partida',
      },
      {
        id: "pc-contexto-vencido--regra-de-qual-vale",
        text: 'Escreva a ordem de preferência: "em caso de conflito, vale a portaria de 2025; o manual só completa o que ela não trata". A mais nova nem sempre vence, porque um aviso recente não derruba um regulamento. Quem manda é a hierarquia entre os documentos, e ela precisa estar no texto',
      },
      {
        id: "pc-contexto-vencido--revogada-na-pasta",
        text: 'Norma revogada que continua na pasta deve sair ou levar uma faixa no topo: "REVOGADA por tal ato, em tal data; use só para fatos anteriores". Ela pode continuar útil, já que um caso antigo costuma ser julgado pela regra da época. O perigo é ficar sem a faixa',
      },
      {
        id: "pc-contexto-vencido--depois-do-que-ele-aprendeu",
        text: "O modelo aprendeu com textos até certa data e fala do assunto como se nada tivesse mudado. Lei, valor de taxa, cargo ocupado e versão de sistema entram pelo documento atual, nunca pela lembrança dele. Se ele citar algo que não está no material, isso é pista para conferir",
      },
      {
        id: "pc-contexto-vencido--lado-a-lado",
        text: 'Quando duas fontes discordam e você não sabe qual vale, peça as duas lado a lado, com trecho e data, e proíba a média. "O manual diz 15 dias, a circular diz 10" é uma resposta útil; "cerca de 12 dias" é um prazo que não existe em lugar nenhum',
      },
      {
        id: "pc-contexto-vencido--validade-por-peca",
        text: 'Cada peça vence num ritmo. Tabela de preços pode durar um mês; organograma, um semestre; missão da instituição, anos. Anote "vale até" ou "conferir em" e quem confere. Peça sem dono é a primeira a apodrecer',
      },
      {
        id: "pc-contexto-vencido--revisao-marcada",
        text: "A revisão entra na agenda, com data e tarefa de dez minutos: abrir a fonte oficial de cada peça, comparar, trocar ou renovar o prazo. Em lei brasileira, o texto atualizado no portal da Câmara ou do Planalto mostra a redação vigente e o ato que a mudou",
      },
    ],
    tools: [
      "Índice em planilha: peça, data, origem, vale até, substitui qual, dono",
      "Portais oficiais de legislação, para conferir a redação vigente",
      "Agenda com lembrete de revisão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Gemini: estratégias de instrução, com data atual e limite do conhecimento",
        url: "https://aistudio.google.com/docs/prompting-strategies",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OpenAI: como o modelo deve tratar contexto antigo ou incerto",
        url: "https://model-spec.openai.com/2026-10-29.html",
        free: true,
        lang: "en",
        note: "Procure as seções Consider source, scope, and recency e Express uncertainty.",
      },
      {
        kind: "ferramenta",
        title: "LexML: busca única de leis, projetos e decisões",
        url: "https://www.lexml.gov.br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Anthropic: datas e nomes de arquivo como sinal para o modelo",
        url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom para achar contradição entre os textos que você deu e ruim para dizer qual está em vigor lá fora. Use-o para listar os conflitos e preencher o índice. A vigência se confere no site de quem publicou a norma, com a data da sua consulta anotada.",
      prompt:
        'Hoje é [dia, mês e ano]. Seguem [n] textos sobre [assunto], cada um com título e data. Alguns podem estar superados.\n\n[TEXTO A | título | data | quem publicou]\n[cole]\n[TEXTO B | título | data | quem publicou]\n[cole]\n\nTrabalhe em três listas.\n\nLISTA 1, conflitos: ponto em discussão | o que A diz, com o trecho | o que B diz, com o trecho | tipo (prazo, valor, quem faz, proibição, definição).\nLISTA 2, pistas de vencimento: datas que já passaram, "até o fim do ano", cargo ou órgão que pode ter mudado, referência a outra norma que eu não incluí.\nLISTA 3, o que falta para decidir: para cada conflito, qual documento ou qual pessoa resolveria.\n\nNão escolha o vencedor, não calcule média nem complete com o que você sabe sobre o assunto. Se algo do seu conhecimento contradiz os textos, escreva à parte, com a frase "lembro disto, confira na fonte".',
    },
    challenge:
      "Reúna de cinco a oito documentos de um mesmo assunto do seu trabalho ou de um tema público, como regras de matrícula da rede municipal. Monte o índice com data, origem, hierarquia, validade e dono. Inclua de propósito duas versões do mesmo texto. Faça três perguntas que dependem da versão certa, antes e depois do índice. Entregue o índice, as seis respostas comparadas, o conflito que você resolveu na fonte oficial, com a data da consulta, e a próxima revisão marcada.",
    mastery: [
      "Data cada peça e escreve a ordem de preferência entre elas sem depender só do ano.",
      "Decide o que fazer com um texto revogado conforme a data do fato que está em análise.",
      "Exige os dois trechos quando há conflito e recusa resposta que mistura os prazos.",
      "Marca validade e responsável para cada peça e consegue mostrar a última conferência.",
    ],
    selfCheck: [
      {
        question:
          "O documento mais novo da pasta é um e-mail do gestor. Ele vale mais que o regulamento de 2023?",
        answer:
          'Depende de quem pode mudar o regulamento, não da data. Um e-mail pode orientar o dia a dia e ainda assim não ter força para alterar uma norma aprovada por um conselho. Escreva essa relação no pedido: "o regulamento decide; o e-mail explica como o setor aplica". Se os dois se contradizem, isso é uma pergunta para o gestor, e não para o modelo.',
      },
      {
        question:
          "O assistente disse que a resolução citada foi substituída por outra. Troco no texto?",
        answer:
          "Antes, abra a página oficial do ato. Lá você vê se foi alterado, revogado por inteiro ou só em parte, e desde quando. O modelo pode estar certo, pode estar misturando dois números parecidos e pode estar lembrando de um projeto que nunca foi aprovado. Anote o endereço e a data da consulta ao lado da citação.",
      },
      {
        question: "Já que o assistente tem busca na internet, ainda preciso datar o material?",
        answer:
          "Precisa. A busca pode trazer a página antiga em primeiro lugar, e o arquivo que você anexou continua sem data. A especificação da OpenAI trata fatos anteriores como evidência que pode estar velha ou incompleta, mas quem sabe que o anexo 2 foi trocado em agosto é você. A data escrita ao lado do título resolve isso em uma linha.",
      },
    ],
  }),
  defineTopic("pc-ficha-de-contexto", {
    summary:
      "Escrever uma página que põe qualquer pessoa, ou qualquer assistente, a par do seu projeto: objetivo, papéis, palavras da casa, decisões, restrições e onde está o resto. Ela só fica pronta quando passa numa prova de dez perguntas.",
    why: "Toda conversa nova começa com a mesma explicação de dez minutos, e cada vez você esquece uma parte diferente. A resposta sai boa na terça e estranha na quinta porque na quinta faltou dizer que o público é idoso. Muita gente resolve colando um dossiê de vinte páginas, que ninguém atualiza. Uma página curta, com dono e data, serve para o assistente de hoje, para o que você usar no ano que vem e para a colega que assume o projeto nas suas férias.",
    subtopics: [
      {
        id: "pc-ficha-de-contexto--seis-partes",
        text: "Seis partes numa página: para que o projeto existe e como se sabe que deu certo; quem decide, quem faz, quem recebe; palavras da casa; decisões já tomadas; o que não pode; onde está o resto. Se passar de uma página, algo ali é documento, e não ficha",
      },
      {
        id: "pc-ficha-de-contexto--frase-que-muda-resposta",
        text: 'Frase que muda resposta contra enfeite. "Somos comprometidos com a excelência" não muda nada. "O público lê no celular, na fila, e muitos têm mais de 60 anos" muda tamanho, letra e ordem. Leia cada linha e pergunte: sem ela, a resposta sairia diferente?',
      },
      {
        id: "pc-ficha-de-contexto--palavras-da-casa",
        text: 'Palavras da casa com o sentido daqui: numa secretaria, "protocolo" é o número; noutra, é o balcão. Anote também as que ninguém deve usar e a que entra no lugar. Dez termos bem escolhidos valem mais que um dicionário copiado',
      },
      {
        id: "pc-ficha-de-contexto--decisao-com-motivo",
        text: 'Decisão vai com o motivo e a data: "não oferecemos atendimento por telefone desde maio, porque a linha caía". Sem o motivo, o assistente sugere de novo o que já foi descartado, e a colega nova também. Com ele, os dois sabem quando a decisão pode ser revista',
      },
      {
        id: "pc-ficha-de-contexto--ponteiro-em-vez-de-copia",
        text: 'Aponte em vez de copiar: "tabela de taxas: pasta Financeiro, arquivo Taxas, peça antes de citar valor". Cópia de tabela na ficha envelhece calada, enquanto o ponteiro continua certo. O modelo não abre o caminho sozinho; ele aprende a pedir',
      },
      {
        id: "pc-ficha-de-contexto--prova-das-dez-perguntas",
        text: "Prova das dez perguntas: escreva dez que um colega novo faria, com gabarito. Abra uma conversa vazia, cole só a ficha e pergunte. Duas delas devem ter a resposta fora da ficha: o certo é ele dizer onde procurar, sem inventar",
      },
      {
        id: "pc-ficha-de-contexto--uma-ficha-dois-publicos",
        text: "Uma ficha por público, quando o conteúdo não pode ser o mesmo. A versão da equipe diz quem decide desconto; a que vai para o fornecedor não diz. Mantenha a completa como origem e corte a outra a partir dela, para não haver duas histórias",
      },
      {
        id: "pc-ficha-de-contexto--sem-dado-pessoal",
        text: 'Sem dado pessoal: papel no lugar de nome ("coordenadora do turno da tarde"), sem telefone, sem caso de paciente ou aluno. A ficha será colada em muitos lugares, por muita gente. O que só serve com nome fica no sistema de onde veio',
      },
      {
        id: "pc-ficha-de-contexto--dono-e-data",
        text: "Dono e data no rodapé: quem mantém, quando mudou, o que mudou. Refaça a prova a cada alteração grande. Se dois setores editam sem combinar, em um mês a ficha se contradiz e o assistente obedece à linha que quiser",
      },
    ],
    tools: [
      "Documento de uma página, com título de seção para cada parte",
      "Lista das dez perguntas com gabarito, guardada separada da ficha",
      "Uma pessoa que não conhece o projeto, para fazer a mesma prova",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: o menor conjunto de informação que resolve",
        url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: boas práticas de instrução e contexto",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: o que são projetos, um lugar onde a ficha pode morar",
        url: "https://support.claude.com/pt/articles/9517075-o-que-sao-projetos",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Deixe o assistente fazer o papel do colega novo: ele lê a ficha e devolve perguntas. Cada pergunta que ele faz e que você responde de cabeça é uma linha que faltava. Só não peça que ele escreva a ficha a partir de uma pasta inteira, porque sai um resumo bonito sem as decisões que ninguém registrou.",
      prompt:
        'Finja que hoje é seu primeiro dia neste projeto e que a única coisa que você recebeu foi a página abaixo.\n\n--- início da ficha ---\n[cole a ficha]\n--- fim da ficha ---\n\nParte 1. Conte com suas palavras o que o projeto faz, para quem, e o que está proibido. Se tiver que adivinhar, escreva "adivinhei" no fim da frase.\n\nParte 2. Tarefa de estreia: [uma tarefa real e pequena, sem dado pessoal]. Antes de fazer, liste tudo o que falta na página para você não errar.\n\nParte 3. Passe a caneta: copie as linhas que você não usou em nenhuma das partes e as que podem ser lidas de dois jeitos. Para as ambíguas, mostre as duas leituras.\n\nParte 4. Dez perguntas que você faria à pessoa que escreveu a página, da que mais mudaria seu trabalho para a que menos mudaria.\n\nNão elogie a ficha, não reescreva nada e não complete informação que não está nela.',
    },
    challenge:
      "Escreva a ficha de um projeto real ou de um trabalho voluntário, em uma página e sem dado pessoal. Prepare dez perguntas com gabarito, duas delas sem resposta no texto. Aplique a prova a um assistente em conversa nova e a uma pessoa que não conhece o assunto. Corrija a ficha e repita só com o assistente. Entregue as duas versões, as notas das provas, a pergunta que derrubou os dois e o rodapé com dono e data da próxima revisão.",
    mastery: [
      "Escreve uma ficha de uma página que cobre as seis partes e nenhuma frase de enfeite.",
      "Conduz a prova em conversa vazia e corrige com gabarito escrito antes.",
      "Troca uma cópia de tabela ou de norma por um ponteiro que o assistente sabe pedir.",
      "Explica por que cada decisão registrada precisa do motivo ao lado.",
    ],
    selfCheck: [
      {
        question: "A ficha passou nas dez perguntas. Está pronta?",
        answer:
          "Está pronta para uso, com prazo. A prova mostra que aquelas dez respostas saem certas hoje, com aquele modelo. Ela precisa ser refeita quando o projeto muda, e as perguntas também envelhecem: se o público mudou e nenhuma pergunta trata do público, a nota continua dez e a ficha está errada. Guarde a data da última prova no rodapé.",
      },
      {
        question: "Por que não anexar logo todos os documentos do projeto?",
        answer:
          "Porque os documentos contam tudo com o mesmo volume de voz, e a ficha diz o que pesa. Ela também registra o que não está escrito em nenhum arquivo, como a decisão tomada numa reunião. O caminho que funciona é a página curta sempre presente, com os ponteiros, e o documento completo só na conversa que precisa dele.",
      },
      {
        question:
          "O assistente respondeu certo, mas usou uma informação que não está na ficha. Conta como acerto?",
        answer:
          "Não conta para a prova. Ele pode ter acertado por conhecimento geral, por memória de outra conversa ou por sorte, e nada disso acompanha a ficha quando ela for usada em outro lugar. Repita com a memória desligada. Se a informação é necessária, ela ganha uma linha na página; se não é, a pergunta era ruim.",
      },
    ],
  }),
];
