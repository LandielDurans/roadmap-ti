import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_01_PENSAMENTO: Topic[] = [
  defineTopic("ia-pensamento-critico-com-ia", {
    summary:
      "Usar a IA para pensar melhor, não para pensar no seu lugar: formar a sua posição antes de perguntar, separar fato, inferência e opinião, procurar o contraexemplo, pedir o argumento contrário e saber quanto confiar.",
    why: "O texto da IA chega pronto, organizado e seguro de si, e é fácil trocar a pergunta `isto é verdade?` por `isto soa bem?`. Quem aceita a primeira resposta erra junto com ela e, com o tempo, perde a prática de julgar. Checar fatos resolve parte do problema; a outra parte é raciocínio: premissa escondida, conclusão que não segue, alternativa que ninguém citou. Isso nenhuma ferramenta faz por quem vai assinar a decisão.",
    subtopics: [
      {
        id: "ia-pensamento-critico-com-ia--posicao-antes",
        text: "Posição antes da pergunta: escreva em três linhas o que você acha, por quê e com que confiança, e só então abra a IA. Num estudo com 199 pessoas, desenhos que forçavam a pensar antes de aceitar a sugestão reduziram a confiança excessiva na IA, e foram justamente os de que as pessoas menos gostaram: espere algum incômodo",
      },
      {
        id: "ia-pensamento-critico-com-ia--fato-inferencia-opiniao",
        text: "Fato, inferência, opinião: marque cada frase da resposta com uma das três. Fato pede fonte (`a API devolve 429`); inferência pede premissas (`logo, o gargalo é o limite de uso`); opinião pede critério (`é melhor usar fila`). O erro caro é tratar inferência como fato",
      },
      {
        id: "ia-pensamento-critico-com-ia--premissas",
        text: "Premissas à vista: pergunte o que precisa ser verdade para a conclusão valer e qual premissa, se cair, derruba tudo. Confira essa primeiro. Muitas respostas certas são certas para outro contexto: outra versão, outro país, outro tamanho de empresa",
      },
      {
        id: "ia-pensamento-critico-com-ia--contraexemplo",
        text: "Contraexemplo: diante de `sempre`, `nunca` e `a melhor forma é`, procure um caso em que a afirmação falha. Decida antes que resultado faria você mudar de ideia; se nenhum faria, você não está testando, está buscando apoio",
      },
      {
        id: "ia-pensamento-critico-com-ia--argumento-contrario",
        text: "Argumento contrário: em conversa nova, apresente as opções sem dizer qual é a sua e peça o melhor caso para cada uma. Modelos tendem a concordar com quem pergunta, então `minha ideia é boa?` rende elogio; `quais motivos fariam um especialista recusar esta ideia?` rende trabalho",
      },
      {
        id: "ia-pensamento-critico-com-ia--calibrar-confianca",
        text: "Calibrar a confiança: `tenho 90% de certeza`, dito pelo modelo, não é medida, e estudos mostram que essa declaração tende ao excesso. Sinais melhores: a resposta se mantém em conversas novas, traz fonte que você abriu e sobrevive ao contraexemplo. Anote as suas previsões e confira depois quantas acertou",
      },
      {
        id: "ia-pensamento-critico-com-ia--quando-pensar-sem-ia",
        text: "Quando pensar sem IA: ao aprender algo que você precisará fazer sozinho; quando a decisão é sobre valores ou sobre uma pessoa que você conhece e o modelo não; quando ainda não sabe o que quer; e quando conferir daria mais trabalho que fazer",
      },
      {
        id: "ia-pensamento-critico-com-ia--registro-de-decisao",
        text: "Registro de decisão: pergunta, sua posição inicial, o que a IA trouxe de novo, o que você verificou, a decisão e a data para rever. Se a coluna `o que mudou` fica sempre vazia ou sempre cheia, algo está errado no seu uso",
      },
    ],
    tools: [
      "Bloco de notas aberto antes do chat, para a sua posição inicial",
      "Planilha de previsões: afirmação, confiança, data e resultado",
      "Duas conversas separadas para os dois lados do argumento",
      "Fontes primárias: documentação, lei, artigo original, dado bruto",
    ],
    resources: [
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (AI Fluency e AI capabilities and limitations)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
        note: "Veja o módulo Discernment, sobre avaliar o que a IA entrega.",
      },
      {
        kind: "documentacao",
        title: "Reduzir alucinações (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "To Trust or to Think: confiança excessiva em decisões com IA (artigo original)",
        url: "https://arxiv.org/abs/2102.09692",
        free: true,
        lang: "en",
        note: "O experimento em que pensar antes de ver a sugestão reduziu a confiança cega.",
      },
      {
        kind: "especificacao",
        title: "Towards Understanding Sycophancy in Language Models (artigo original)",
        url: "https://arxiv.org/abs/2310.13548",
        free: true,
        lang: "en",
        note: "Por que assistentes tendem a concordar com quem pergunta.",
      },
      {
        kind: "especificacao",
        title: "Can LLMs Express Their Uncertainty? (artigo original)",
        url: "https://arxiv.org/abs/2306.13063",
        free: true,
        lang: "en",
        note: "O que vale a confiança que o modelo declara sobre si mesmo.",
      },
    ],
    ai: {
      strategy:
        "Dê à IA o papel de adversário e de organizador, não o de juiz. Mostre a sua posição só depois que ela trouxer os dois lados. Exija que separe o que sabe do que deduziu e, no fim, escreva a conclusão com as suas palavras e sem olhar a tela. Se não conseguir, você ainda não entendeu.",
      prompt: `Preciso decidir algo e quero testar o raciocínio, não receber a resposta pronta.

<decisao>
Pergunta: [escreva de forma neutra, sem indicar a sua preferência]
Opções: [liste, inclusive "não fazer nada"]
Contexto que muda a resposta: [prazo, tamanho, restrições, país, versão]
O que já verifiquei, com a fonte: [liste ou "nada ainda"]
</decisao>

<tarefa>
1. Para cada opção, escreva o melhor argumento a favor, como faria alguém competente que a defende.
2. Para cada opção, dê o caso concreto em que ela falha.
3. Liste as premissas de que cada argumento depende. Marque a que derruba mais coisa se for falsa.
4. Classifique cada frase importante sua como fato (com a fonte que devo abrir), inferência (com as premissas) ou opinião (com o critério).
5. Diga o que falta saber e qual é a verificação mais barata que mudaria a decisão.
</tarefa>

<regras>
- Não recomende uma opção. Se achar que uma premissa minha está errada, diga isso primeiro.
- "Não sei" e "depende de [o quê]" são respostas aceitas.
- Não invente fonte, número nem estudo. Sem fonte, marque como inferência.
- Não expresse confiança em porcentagem. Diga o que faria você mudar de ideia.
</regras>

Depois da sua resposta eu vou escrever a minha posição. Aí, e só aí, aponte o ponto mais fraco dela.

Pronto quando: cada opção tem um argumento forte e um caso de falha, cada frase importante está classificada e existe uma próxima verificação que eu consigo fazer hoje.`,
    },
    challenge:
      "Escolha três decisões reais desta semana (uma técnica, uma de trabalho, uma pessoal sem dado sensível). Para cada uma, escreva a sua posição e a confiança antes de abrir a IA, rode o prompt e classifique dez frases da resposta em fato, inferência ou opinião. Abra a fonte de pelo menos três fatos. Entregue os três registros de decisão, com o que mudou e por quê, e uma nota sobre uma vez em que a IA convenceu você de algo que a fonte não sustentava, ou sobre como procurou e não achou.",
    mastery: [
      "Registra a própria posição antes de consultar a IA e mostra o que mudou depois.",
      "Separa fato, inferência e opinião numa resposta longa e aplica a checagem certa a cada um.",
      "Produz um contraexemplo para uma afirmação geral do modelo.",
      "Explica por que a confiança declarada pelo modelo não basta e usa sinais melhores.",
    ],
    selfCheck: [
      {
        question:
          "Pedi à IA que criticasse o meu plano e ela concordou com quase tudo. O plano está bom?",
        answer:
          "Você ainda não sabe. Ao dizer que o plano é seu, a pergunta já sugeriu a resposta, e modelos tendem a agradar. Repita em conversa nova, sem autoria, ao lado de uma alternativa razoável, e peça os motivos para recusar cada uma. Se a crítica continuar fraca, pergunte que premissa derrubaria o plano e confira essa fora do chat, com dado ou com alguém que conheça o assunto.",
      },
      {
        question: "Três perguntas iguais em conversas novas deram a mesma resposta. Posso confiar?",
        answer:
          "Aumenta um pouco a confiança, mas não prova. Consistência mostra que o modelo não está chutando ao acaso; ele ainda pode repetir o mesmo erro, porque aprendeu dos mesmos textos. Para fato, abra a fonte primária. Para inferência, confira as premissas. A repetição é mais útil quando dá respostas diferentes: aí você sabe na hora que precisa verificar.",
      },
      {
        question: "Se a IA explica bem o raciocínio, não basta avaliar a explicação?",
        answer:
          "Não. Explicação bem escrita convence também quando a conclusão está errada, e há estudos em que mostrar a justificativa da IA não reduziu a confiança cega nela. Avalie a explicação contra algo de fora: refaça a conta, rode o código, leia o trecho citado, procure o caso em que o argumento falha. O que você verificou vale mais do que o que lhe pareceu claro.",
      },
    ],
  }),

  defineTopic("ia-pensamento-criativo-com-ia", {
    summary:
      "Usar a IA para ampliar as suas ideias sem ficar com a média de todo mundo: gerar antes de julgar, começar pela sua lista, forçar variedade com restrição, analogia e combinação, e escolher com critério escrito e teste barato.",
    why: "Peça dez ideias a um modelo e você recebe dez boas ideias que milhares de pessoas também receberam. Os estudos mostram isso por dois lados: histórias escritas com ajuda saem mais bem avaliadas e mais parecidas entre si, e modelos diferentes dão respostas muito parecidas a perguntas abertas. O valor está em usar a IA para ir a lugares aonde você não iria e em manter com você a escolha do que merece existir. Isso é método, e método se treina.",
    subtopics: [
      {
        id: "ia-pensamento-criativo-com-ia--divergir-depois-convergir",
        text: "Divergir, depois convergir: uma fase só para gerar, sem julgamento, e outra só para escolher, em pedidos separados. Misturar as duas (`dê as melhores ideias`) faz o modelo filtrar antes de você ver, e o que ele corta primeiro é o estranho",
      },
      {
        id: "ia-pensamento-criativo-com-ia--sua-lista-primeiro",
        text: "Sua lista primeiro: escreva dez ideias suas, inclusive as ruins, antes de abrir a IA. A primeira sugestão que você lê vira âncora e puxa as seguintes para perto dela. Depois mostre a lista e peça o que está fora dela, não uma versão melhorada",
      },
      {
        id: "ia-pensamento-criativo-com-ia--variedade-de-verdade",
        text: "Variedade de verdade: pedir `mais dez` rende variações das mesmas. Peça direções que discordem entre si, uma ideia por público ou por época, e as menos prováveis junto com as óbvias. Pedir várias respostas com a probabilidade estimada de cada uma e escolher entre as raras é uma técnica com estudo publicado",
      },
      {
        id: "ia-pensamento-criativo-com-ia--restricao",
        text: "Restrição: corte um recurso e veja o que sobra. Sem tela, em um dia, só com o que já existe, para quem não lê, com metade das etapas. Restrição concreta tira o modelo do caminho comum melhor que o pedido `seja criativo`",
      },
      {
        id: "ia-pensamento-criativo-com-ia--analogia",
        text: "Analogia: procure quem já resolveu um problema com a mesma estrutura em outra área (fila de chamados e triagem de hospital, entrega de software e lista de checagem de voo). Peça o mapa ponto a ponto e o lugar onde a analogia quebra, porque é ali que ela engana",
      },
      {
        id: "ia-pensamento-criativo-com-ia--combinacao",
        text: "Combinação: liste três ou quatro dimensões do problema (quem usa, quando, formato, como se paga o esforço), três opções em cada, e cruze ao acaso. A IA preenche a matriz depressa; você olha os cruzamentos que ninguém pediria",
      },
      {
        id: "ia-pensamento-criativo-com-ia--criterio-de-escolha",
        text: "Critério antes da lista: escreva de três a cinco critérios com peso antes de ver as ideias, para não inventar motivo para a favorita. Dê nota você mesmo e peça à IA só a defesa das duas que ficaram em último: às vezes a melhor foi mal entendida",
      },
      {
        id: "ia-pensamento-criativo-com-ia--teste-barato",
        text: "Teste barato: transforme as duas finalistas em algo que uma pessoa real possa ver em um dia (rascunho, página falsa, conversa de dez minutos) e escreva antes o resultado que faria você desistir. Ideia sem teste continua sendo opinião",
      },
      {
        id: "ia-pensamento-criativo-com-ia--treino-sem-ia",
        text: "Treino sem IA: em experimentos com 1.100 participantes, a ajuda melhorou o resultado na hora, mas pode ter atrapalhado o desempenho depois, quando a pessoa voltou a trabalhar sozinha. Reserve rodadas sem ferramenta e use a IA mais como quem faz perguntas do que como quem entrega respostas",
      },
    ],
    tools: [
      "Papel ou quadro para a primeira lista, com a tela fechada",
      "Conversas separadas para gerar e para avaliar",
      "Planilha com ideias nas linhas e critérios com peso nas colunas",
      "Artefatos do Claude ou papel, para o protótipo de um dia",
    ],
    resources: [
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (AI Fluency para trabalho criativo)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "IA generativa, criatividade e diversidade de histórias (artigo original)",
        url: "https://arxiv.org/abs/2312.00506",
        free: true,
        lang: "en",
        note: "Histórias mais bem avaliadas uma a uma, porém mais parecidas entre si.",
      },
      {
        kind: "especificacao",
        title: "Artificial Hivemind: a homogeneidade dos modelos de linguagem (artigo original)",
        url: "https://arxiv.org/abs/2510.22954",
        free: true,
        lang: "en",
        note: "O mesmo modelo se repete, e modelos diferentes também se parecem.",
      },
      {
        kind: "especificacao",
        title: "Human Creativity in the Age of LLMs (artigo original)",
        url: "https://arxiv.org/abs/2410.03703",
        free: true,
        lang: "en",
        note: "O que acontece com quem volta a trabalhar sem ajuda.",
      },
      {
        kind: "especificacao",
        title:
          "Verbalized Sampling: respostas com probabilidade para aumentar a variedade (artigo original)",
        url: "https://arxiv.org/abs/2510.01171",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Gere em uma conversa e avalie em outra, para a crítica não proteger a própria ideia. Entregue a sua lista antes e proíba variações dela. Desconfie do entusiasmo do modelo: pergunte quem já tentou algo parecido e por que não pegou, e confira essa resposta fora do chat.",
      prompt: `Quero ampliar o leque de ideias para um problema. Nesta conversa só geramos. A escolha é minha e vem depois.

<problema>
Quem tem o problema e quando ele aparece: [descreva uma situação concreta]
O que já existe e por que não basta: [liste]
Limites reais, que não podem mudar: [liste]
Limites que são só costume: [liste, ou peça que eu descubra]
</problema>

<minha_lista>
[cole pelo menos 10 ideias suas, sem polir]
</minha_lista>

<tarefa>
1. Diga em duas linhas que suposição a minha lista inteira compartilha.
2. Gere 4 grupos de 4 ideias, fora dessa suposição:
   a) restrição: cada ideia abre mão de um recurso que parece obrigatório;
   b) analogia: cada ideia vem de uma área diferente que resolve problema de mesma estrutura, com o mapa ponto a ponto e onde a comparação quebra;
   c) combinação: cruze duas ideias minhas que não têm nada a ver;
   d) improváveis: ideias que você consideraria raras como resposta a este pedido, com a sua estimativa de quão rara é cada uma.
3. Para cada ideia: uma frase, para quem serve e a primeira coisa que daria errado.
</tarefa>

<regras>
- Não repita nem melhore item da minha lista.
- Não ordene por qualidade e não diga qual prefere.
- Se duas ideias forem a mesma com outro nome, junte e gere outra.
- Se afirmar que algo já existe ou já foi tentado, diga que eu preciso conferir.
</regras>

Pronto quando: há 16 ideias que não derivam umas das outras, cada uma com o seu primeiro ponto de falha, e a suposição escondida da minha lista está escrita.`,
    },
    challenge:
      "Escolha um problema real do seu trabalho ou do seu bairro. Escreva dez ideias em dez minutos com a tela fechada e, em outra folha, cinco critérios com peso. Rode o prompt, junte tudo e dê nota você mesmo. Leve as duas finalistas a três pessoas em forma de rascunho. Entregue a sua lista, a da IA, a tabela de notas, o que as pessoas disseram e um parágrafo respondendo: qual ideia final não existiria sem você, e qual não existiria sem a IA?",
    mastery: [
      "Produz a própria lista antes de consultar a IA e identifica a suposição que ela esconde.",
      "Usa restrição, analogia e combinação para gerar ideias que não são variações umas das outras.",
      "Escolhe com critérios escritos antes de ver as opções e explica a nota.",
      "Testa duas ideias com pessoas reais em até um dia e define antes o que faria desistir.",
    ],
    selfCheck: [
      {
        question: "Pedi 50 ideias e recebi 50. Por que pareço ter umas cinco?",
        answer:
          "Porque o modelo tende ao que é típico: sem direção, ele varia a redação em torno das mesmas poucas soluções, e isso acontece até entre modelos diferentes. Quantidade não é variedade. Mude a pergunta, não o número: imponha uma restrição, troque o público, exija direções que se contradigam ou peça as respostas raras com a estimativa de probabilidade. Depois agrupe por mecanismo e conte os grupos.",
      },
      {
        question: "Que mal faz começar pela lista da IA, se eu depois edito?",
        answer:
          "A primeira lista define o espaço em que você vai pensar. Mesmo discordando dela, você passa a ajustar aquelas ideias em vez de procurar outras, e outras pessoas com o mesmo pedido estão ajustando as mesmas. Escrever a sua antes custa dez minutos e preserva o que só você sabe: o cliente específico, a tentativa que falhou, o detalhe do lugar.",
      },
      {
        question: "Posso pedir que a IA escolha a melhor ideia?",
        answer:
          "Pode pedir uma análise, mas a escolha depende de valores, de risco e de contexto que só você tem, e o modelo tende a premiar a ideia bem escrita e familiar. Dê os critérios e os pesos, peça a crítica de cada finalista em conversa nova e decida você. Melhor que qualquer nota é mostrar um rascunho a quem usaria aquilo.",
      },
    ],
  }),
];
