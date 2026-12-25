import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_00: Topic[] = [
  defineTopic("ia-como-usar-este-roadmap", {
    summary:
      "Como percorrer esta trilha: escolher o caminho pelo seu objetivo, praticar com tarefas suas, separar anúncio de evidência e montar um caderno de provas que mostra o que funcionou e o que falhou.",
    why: "Toda semana aparece um modelo, um curso e um atalho novo, e muita gente estuda ferramenta em vez de fundamento. O resultado é saber apertar botões que mudam no mês seguinte. O que dura é entender como o modelo funciona, pedir com precisão, verificar a resposta e medir o resultado. Com esse núcleo, trocar de ferramenta vira questão de ler a documentação.",
    subtopics: [
      {
        id: "ia-como-usar-este-roadmap--tres-caminhos",
        text: "Três caminhos pela trilha: quem usa IA no trabalho faz as fases 0 a 2; quem programa segue pelo Claude Code e pela API, a porta que liga um programa ao modelo (fases 3 e 4); quem constrói sistemas continua em RAG (o modelo responde com base nos seus documentos), GraphRAG (o mesmo, com um grafo de relações), agentes (o modelo usa ferramentas e decide o próximo passo) e produção (fases 5 a 10)",
      },
      {
        id: "ia-como-usar-este-roadmap--fundamento-antes-de-ferramenta",
        text: "Fundamento antes de ferramenta: tokens, contexto, verificação e avaliação valem para qualquer modelo; menu, plano e nome de recurso mudam e se consultam na página oficial na hora do uso",
      },
      {
        id: "ia-como-usar-este-roadmap--pratica-com-tarefas-reais",
        text: "Prática com tarefas suas: escolher de 5 a 10 tarefas que você já faz e cuja resposta certa você conhece, para conseguir julgar o que a IA entrega",
      },
      {
        id: "ia-como-usar-este-roadmap--ler-anuncio-com-criterio",
        text: "Como ler um anúncio de IA: separar demonstração de medição, perguntar em que tarefa foi medido, por quem, contra qual alternativa, e se o recurso já está disponível no seu plano e na sua região",
      },
      {
        id: "ia-como-usar-este-roadmap--caderno-de-provas",
        text: "Caderno de provas: para cada experimento, guardar tarefa, prompt, modelo, resposta, veredito (certo, parcial, errado) e o que mudou; depois de um mês ele vale mais que qualquer lista de prompts prontos",
      },
      {
        id: "ia-como-usar-este-roadmap--ia-como-tutora",
        text: "IA como tutora, não como gabarito: tentar primeiro, pedir pistas em vez da solução, explicar com as próprias palavras e pedir que ela aponte o erro no seu raciocínio",
      },
    ],
    tools: [
      "Um assistente de IA com plano gratuito (Claude, ChatGPT ou Gemini) para os exercícios das fases 0 a 2",
      "Uma planilha ou arquivo de texto como caderno de provas",
      "Repetição espaçada (as revisões deste site ou o Anki) para os conceitos",
    ],
    resources: [
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (Claude Academy)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
        note: "Comece por AI Fluency e Claude 101; os cursos de API e Claude Code servem às fases 3 e 4.",
      },
      {
        kind: "curso",
        title: "Machine Learning Crash Course (Google)",
        url: "https://developers.google.com/machine-learning/crash-course?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Fundamentos com exercícios interativos, para consultar ao longo da fase 0.",
      },
      {
        kind: "curso",
        title: "Hugging Face LLM Course",
        url: "https://huggingface.co/learn/llm-course/chapter1/1",
        free: true,
        lang: "en",
        note: "O caminho para quem quer ver os modelos por dentro, com código.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar o plano e cobrar você, não para estudar no seu lugar. Dê tempo real disponível, objetivo e ponto de partida, e exija que cada semana termine em algo que você consegue mostrar. Desconfie de plano que promete domínio em poucos dias.",
      prompt: `Quero aprender a usar IA com precisão e preciso de um plano que eu consiga cumprir.

<contexto>
Objetivo em uma frase: [ex.: usar IA nos relatórios do trabalho / construir um app com a API]
O que já sei: [ex.: uso chat de vez em quando, não programo]
Tempo real por semana: [horas]
Tarefas que faço toda semana e cuja resposta certa eu sei julgar: [liste de 3 a 5]
</contexto>

<tarefa>
Monte um plano de 4 semanas. Para cada semana, traga: um conceito, uma prática sobre uma das minhas tarefas e uma prova concreta que eu possa mostrar.
</tarefa>

<regras>
1. O total de horas por semana não passa do tempo que informei. Mostre a soma.
2. Cada prática usa uma tarefa da minha lista, não um exemplo genérico.
3. Não cite curso, livro ou link de memória. Descreva o que procurar e eu confiro na fonte oficial.
4. Se faltar informação para decidir algo, faça até 3 perguntas antes de montar o plano.
</regras>

Termine com as duas maiores chances de eu abandonar este plano e um ajuste para cada uma.

Pronto quando: as 4 semanas têm conceito, prática sobre uma tarefa da minha lista e prova que eu possa mostrar, e a soma de horas de cada semana aparece e cabe no tempo que informei.`,
    },
    challenge:
      "Abra seu caderno de provas com 5 tarefas reais que você sabe corrigir. Rode cada uma num assistente de IA, sem capricho no pedido, e registre prompt, resposta e veredito com uma linha de justificativa. Escolha a pior das cinco e escreva o que faltou no pedido. Guarde: você vai refazer essas mesmas cinco no fim da fase 1 e comparar.",
    mastery: [
      "Explica qual caminho da trilha serve ao seu objetivo e o que pode pular agora.",
      "Mantém um caderno de provas com pelo menos 5 tarefas julgadas por você.",
      "Lê um anúncio de IA e aponta o que foi medido, o que foi só demonstrado e o que falta conferir.",
    ],
    selfCheck: [
      {
        question: "Por que praticar primeiro com tarefas cuja resposta você já sabe julgar?",
        answer:
          "Porque a IA escreve com a mesma fluência quando acerta e quando erra. Se você não domina o assunto, não percebe o erro e aprende a confiar pelo motivo errado. Com tarefas conhecidas, você calibra: descobre em que tipo de pedido o modelo é confiável, onde ele falha e que informação faltava no prompt. Só depois faz sentido levar esse faro para assuntos novos, sempre com verificação externa.",
      },
      {
        question: "O que perguntar antes de acreditar que um modelo novo é melhor?",
        answer:
          "Melhor em qual tarefa, medido por quem, com que critério e comparado a quê. Um resultado bom num teste público não garante ganho no seu caso. O teste que decide é rodar as suas próprias tarefas, com o mesmo prompt e o mesmo critério de correção, nos dois modelos e comparar os vereditos.",
      },
    ],
  }),

  defineTopic("ia-panorama-da-ia", {
    summary:
      "O mapa do campo: o que é inteligência artificial, machine learning, deep learning e IA generativa, como um modelo é treinado e usado, e quando uma regra simples resolve melhor que qualquer modelo.",
    why: "Chamar tudo de IA esconde diferenças que mudam a decisão. Prever inadimplência, reconhecer uma placa e escrever um e-mail pedem técnicas, dados e cuidados diferentes. Sem o mapa, a pessoa usa um modelo de linguagem para somar planilha, ou treina um modelo onde bastava uma regra. Com ele, você escolhe a ferramenta certa e entende o que o fornecedor está vendendo.",
    subtopics: [
      {
        id: "ia-panorama-da-ia--ia-ml-dl-e-generativa",
        text: "As camadas do campo: IA (sistemas que fazem tarefas associadas à inteligência), machine learning (aprender padrões a partir de dados), deep learning (redes neurais com muitas camadas) e IA generativa (modelos que produzem texto, imagem, áudio, vídeo ou código)",
      },
      {
        id: "ia-panorama-da-ia--regras-vs-aprendizado",
        text: "Regra escrita à mão ou aprendizado: quando a lógica é conhecida e estável, um `if` ou uma fórmula é mais barato, previsível e auditável; aprendizado compensa quando a regra é difícil de escrever e há exemplos",
      },
      {
        id: "ia-panorama-da-ia--tipos-de-aprendizado",
        text: "Tipos de aprendizado: supervisionado (exemplos com resposta), não supervisionado (achar grupos e anomalias), por reforço (tentativa com recompensa) e autossupervisionado (prever a parte escondida do próprio dado, a base dos modelos de linguagem)",
      },
      {
        id: "ia-panorama-da-ia--treino-e-inferencia",
        text: "Treino e inferência: no treino os parâmetros são ajustados com muitos dados e custo alto; na inferência os parâmetros ficam fixos e o modelo só responde. Conversar com o chat não altera os pesos do modelo durante a conversa",
      },
      {
        id: "ia-panorama-da-ia--generalizacao-e-overfitting",
        text: "Generalização e overfitting: um modelo só presta se acerta em dados que nunca viu; separar treino, validação e teste é a versão formal de não corrigir a prova com o gabarito na mão",
      },
      {
        id: "ia-panorama-da-ia--modelos-de-fundacao",
        text: "Modelos de fundação: um modelo grande, treinado uma vez em dados amplos, reaproveitado em muitas tarefas por instrução (prompt), por contexto (documentos) ou por ajuste (fine-tuning)",
      },
      {
        id: "ia-panorama-da-ia--modalidades",
        text: "Modalidades: texto, imagem, áudio, vídeo e modelos multimodais; diferença entre um modelo que entende imagem (visão) e um que gera imagem (difusão e outras técnicas)",
      },
      {
        id: "ia-panorama-da-ia--modelo-produto-e-api",
        text: "Modelo, produto e API são coisas diferentes: o modelo gera a resposta; o produto (app) acrescenta busca, memória, arquivos e regras; a API entrega o modelo para o seu programa, sem esses extras",
      },
    ],
    tools: [
      "Caderno ou quadro para desenhar o mapa do campo",
      "Exercícios interativos do Machine Learning Crash Course",
      "Uma planilha com dados simples para comparar regra fixa e previsão",
    ],
    resources: [
      {
        kind: "curso",
        title: "Machine Learning Crash Course (Google)",
        url: "https://developers.google.com/machine-learning/crash-course?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Módulos de regressão, classificação, dados e redes neurais.",
      },
      {
        kind: "documentacao",
        title: "Glossário de machine learning (Google)",
        url: "https://developers.google.com/machine-learning/glossary?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Hugging Face LLM Course, capítulo 1 em português",
        url: "https://huggingface.co/learn/llm-course/pt/chapter1/1",
        free: true,
        lang: "pt-BR",
        note: "O que são Transformers e o que cada família de modelo faz.",
      },
      {
        kind: "livro-livre",
        title: "Speech and Language Processing (Jurafsky e Martin)",
        url: "https://web.stanford.edu/~jurafsky/slp3/",
        free: true,
        lang: "en",
        note: "Livro de referência em PLN, para quem quer a matemática por trás.",
      },
    ],
    ai: {
      strategy:
        "Peça comparação e contraexemplo, que é onde o conceito aparece. Escreva primeiro a sua classificação e use a IA para contestar. Se ela concordar com tudo, peça o caso em que você estaria errado.",
      prompt: `Quero testar se entendi quando usar regra fixa, machine learning clássico ou IA generativa.

<minha_classificacao>
1. [problema 1]: eu usaria [regra | ML clássico | IA generativa], porque [motivo]
2. [problema 2]: eu usaria [...], porque [...]
3. [problema 3]: eu usaria [...], porque [...]
</minha_classificacao>

<tarefa>
Para cada item, diga se concorda. Se discordar, explique o que eu não considerei. Se concordar, descreva uma mudança pequena no problema que faria a minha escolha ficar errada.
</tarefa>

<regras>
1. Avalie por: existe uma regra conhecida e estável, há exemplos rotulados, qual o custo de um erro, a decisão precisa ser explicada a alguém.
2. Não elogie. Vá direto ao ponto fraco de cada escolha.
3. Se um item estiver descrito de forma vaga, diga qual informação mudaria a resposta.
4. Sem números de mercado e sem citar estudos que eu não possa conferir.
</regras>

Formato: uma tabela com as colunas problema, minha escolha, sua avaliação, o que mudaria a resposta.

Pronto quando: cada problema tem uma linha na tabela com o ponto que deixei de considerar ou com a mudança que faria a minha escolha ficar errada.`,
    },
    challenge:
      "Liste 10 problemas do seu trabalho ou estudo (ex.: separar notas fiscais por tipo, estimar demanda, responder dúvida repetida, revisar texto). Classifique cada um em regra fixa, machine learning clássico, IA generativa ou nada disso, com uma frase de justificativa e o custo de um erro. Marque os dois em que uma regra simples ganha da IA e explique por quê. Entregue a tabela.",
    mastery: [
      "Explica a diferença entre IA, machine learning, deep learning e IA generativa com um exemplo próprio de cada.",
      "Decide entre regra fixa e modelo citando estabilidade da regra, exemplos disponíveis e custo do erro.",
      "Descreve o que acontece no treino e na inferência, e por que conversar não retreina o modelo.",
      "Diferencia modelo, produto e API ao avaliar uma ferramenta.",
    ],
    selfCheck: [
      {
        question:
          "Uma loja quer dar 10 por cento de desconto para compras acima de certo valor. Precisa de IA?",
        answer:
          "Não. A regra é conhecida, estável e precisa ser aplicada sempre do mesmo jeito. Uma condição no sistema é exata, barata, auditável e testável. Um modelo acrescentaria custo e chance de erro sem ganho. IA entraria em outro problema da mesma loja, como sugerir produtos ou classificar mensagens de clientes, em que escrever a regra à mão é difícil.",
      },
      {
        question: "Se eu corrigir o chat hoje, o modelo aprendeu para todo mundo?",
        answer:
          "Não. A correção entra no contexto daquela conversa e influencia as próximas respostas ali. Os pesos do modelo não mudam durante o uso. Alguns produtos têm memória, que guarda anotações sobre você e as recoloca no contexto depois, e isso também não é treino. Se o fornecedor usa ou não conversas para treinar versões futuras é outra questão, definida na política de dados e nas suas configurações.",
      },
      {
        question: "Por que um modelo que acerta tudo nos dados de treino pode ser ruim?",
        answer:
          "Porque ele pode ter decorado os exemplos em vez de aprender o padrão, o que se chama overfitting. O sinal é acertar no treino e cair em dados novos. Por isso se separa um conjunto que o modelo nunca viu e se mede nele. A mesma lógica vale para prompts: um prompt ajustado em cima de três exemplos pode falhar no quarto.",
      },
    ],
  }),

  defineTopic("ia-como-llms-funcionam", {
    summary:
      "O que acontece entre o seu pedido e a resposta de um LLM (Large Language Model, modelo de linguagem de grande porte): o texto vira tokens, a atenção relaciona os tokens da janela de contexto e o modelo gera a continuação um token por vez.",
    why: "Quase todo comportamento estranho de um LLM tem explicação mecânica. Ele erra a contagem de letras porque lê tokens, esquece o começo porque a janela tem fim, inventa porque foi feito para continuar o texto de forma plausível, e responde diferente porque há sorteio na geração. Quem conhece o mecanismo para de tentar truques e corrige a causa.",
    subtopics: [
      {
        id: "ia-como-llms-funcionam--tokens",
        text: "Tokens: o texto é quebrado em pedaços (palavras, partes de palavras, sinais) por um tokenizador próprio de cada modelo; português costuma gastar mais tokens que inglês para dizer o mesmo, e a cobrança e os limites da API são em tokens",
      },
      {
        id: "ia-como-llms-funcionam--embeddings-de-tokens",
        text: "De token a vetor: cada token vira uma lista de números que representa seu uso; posição e contexto mudam essa representação, e por isso `banco` de praça e `banco` de dinheiro acabam diferentes",
      },
      {
        id: "ia-como-llms-funcionam--atencao-e-transformer",
        text: "Atenção e Transformer: ao gerar texto, cada token pondera os tokens anteriores da janela para decidir o que importa; a arquitetura foi apresentada no artigo Attention Is All You Need (2017) e é a base dos LLMs de hoje",
      },
      {
        id: "ia-como-llms-funcionam--proximo-token",
        text: "Geração um token por vez: o modelo calcula uma probabilidade para cada próximo token possível, escolhe um, acrescenta ao texto e repete; não existe consulta a um banco de fatos nesse processo",
      },
      {
        id: "ia-como-llms-funcionam--amostragem-e-temperatura",
        text: "Amostragem: temperatura concentra ou abre o sorteio, top-k o limita aos k tokens mais prováveis e top-p aos que somam a probabilidade p; eles existem em modelos abertos e em outros fornecedores, mas a partir da versão `2026-10-21` da API do Claude enviá-los dá erro em qualquer modelo, e o ajuste disponível é o esforço de raciocínio, que muda quanto o modelo pensa, não o sorteio",
      },
      {
        id: "ia-como-llms-funcionam--janela-de-contexto",
        text: "Janela de contexto: tudo o que o modelo enxerga ao responder (instruções, histórico, documentos, resultados de ferramentas e a própria resposta), medido em tokens; o que ficou fora da janela não existe para ele",
      },
      {
        id: "ia-como-llms-funcionam--pre-treino-e-pos-treino",
        text: "Pré-treino e pós-treino: primeiro o modelo aprende a continuar texto em escala; depois é ajustado com exemplos de instrução e com preferências humanas ou de outro modelo para ajudar, recusar o que é perigoso e seguir formato",
      },
      {
        id: "ia-como-llms-funcionam--corte-de-conhecimento",
        text: "Data de corte de conhecimento: o que aconteceu depois do treino só chega ao modelo por busca, documento ou ferramenta; por isso a mesma pergunta melhora muito quando você cola a fonte",
      },
      {
        id: "ia-como-llms-funcionam--modelos-que-raciocinam",
        text: "Modelos que raciocinam antes de responder: geram um rascunho interno (thinking) que gasta tokens e tempo e ajuda em problemas de vários passos; não ajuda quando o que falta é informação",
      },
    ],
    tools: [
      "Página de tokenizador, sem código, como o Tokenizer Playground no Hugging Face; a contagem vale para o modelo escolhido ali e serve de aproximação para os outros",
      "Para quem programa: `count_tokens` da API do Claude ou a biblioteca `transformers` do Hugging Face",
      "Um assistente de chat para repetir a mesma pergunta e observar a variação",
    ],
    resources: [
      {
        kind: "curso",
        title: "Introdução a modelos de linguagem grandes (Google)",
        url: "https://developers.google.com/machine-learning/crash-course/llm?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Hugging Face LLM Course, capítulo 1 em português",
        url: "https://huggingface.co/learn/llm-course/pt/chapter1/1",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Glossário da documentação do Claude",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/glossary",
        free: true,
        lang: "pt-BR",
        note: "Tokens, janela de contexto, temperatura e fine-tuning em definições curtas.",
      },
      {
        kind: "ferramenta",
        title: "The Tokenizer Playground (Hugging Face)",
        url: "https://huggingface.co/spaces/Xenova/the-tokenizer-playground",
        free: true,
        lang: "en",
        note: "Cole um texto e veja os tokens no navegador, sem escrever código.",
      },
      {
        kind: "especificacao",
        title: "Attention Is All You Need (artigo original do Transformer)",
        url: "https://arxiv.org/abs/1706.03762",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Janelas de contexto (Claude)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar em camadas e depois tente explicar de volta sem olhar. O ponto forte dela aqui é achar o furo na sua explicação. Um LLM não é boa fonte sobre os próprios detalhes internos: números de parâmetros e datas se conferem na página do fornecedor.",
      prompt: `Vou explicar com as minhas palavras como um LLM gera uma resposta. Quero que você encontre os erros.

<minha_explicacao>
[escreva de 8 a 12 linhas cobrindo: tokens, janela de contexto, atenção, escolha do próximo token, por que a resposta varia]
</minha_explicacao>

<tarefa>
1. Aponte cada afirmação errada ou imprecisa, citando o trecho exato entre aspas.
2. Para cada uma, dê a correção em uma frase e um exemplo pequeno que mostre a diferença.
3. Depois, faça 3 perguntas que só acerta quem entendeu, uma por vez, e espere minha resposta.
</tarefa>

<regras>
- Se a minha explicação estiver certa num ponto, não comente esse ponto.
- Diga "não sei" se algo depender de detalhes internos que o fornecedor não publicou.
- Não use analogia sem dizer onde ela deixa de valer.
</regras>

Pronto quando: cada erro apontado traz o meu trecho entre aspas, a correção e um exemplo, e a primeira pergunta foi feita sem a resposta junto.`,
    },
    challenge:
      "Faça três experimentos e registre o resultado. Um: envie 5 vezes, em conversas novas, o mesmo pedido criativo e o mesmo pedido de extração de dados, e compare a variação. Dois: numa página de tokenizador, conte os tokens de um parágrafo em português e da tradução em inglês, com o mesmo modelo. Três: faça uma pergunta sobre algo recente sem busca, depois cole a fonte e pergunte de novo. Para cada um, escreva em duas frases qual parte do mecanismo explica o que você viu.",
    mastery: [
      "Descreve o caminho do texto até a resposta usando token, atenção, probabilidade e amostragem.",
      "Explica por que a mesma pergunta pode ter respostas diferentes e o que reduz a variação.",
      "Estima se um documento cabe na janela contando tokens em vez de páginas.",
      "Diferencia falha por falta de informação de falha de raciocínio e escolhe a correção de cada uma.",
    ],
    selfCheck: [
      {
        question: "Por que um LLM pode errar quantas letras r existem numa palavra?",
        answer:
          "Porque ele não recebe letras, recebe tokens. Uma palavra pode chegar como dois ou três pedaços, e a composição em letras não está explícita na entrada. O modelo responde pelo que aprendeu sobre a palavra. Pedir que soletre primeiro ajuda, porque coloca as letras no contexto como tokens separados. Para contagem exata em volume, o certo é usar código.",
      },
      {
        question: "Uma janela de contexto maior resolve o problema de o modelo ignorar informação?",
        answer:
          "Não por si só. Ela permite colocar mais texto, mas a atenção se divide entre tudo o que está lá, e a precisão em achar um detalhe tende a cair conforme o contexto cresce. A documentação do Claude chama isso de context rot. O que resolve é curadoria: pôr só o que serve à tarefa, organizar por seções e pedir que o modelo cite o trecho que usou.",
      },
      {
        question: "O que muda quando o modelo raciocina antes de responder?",
        answer:
          "Ele gera tokens de raciocínio antes da resposta final, o que permite decompor o problema, testar caminhos e corrigir erros intermediários. Isso ajuda em matemática, código e planejamento. Custa mais tokens e tempo, e não cria informação: se o dado necessário não está no contexto nem no treino, pensar mais só produz um palpite mais elaborado.",
      },
    ],
  }),

  defineTopic("ia-limites-e-verificacao", {
    summary:
      "Por que um modelo de linguagem inventa com segurança, quais tipos de erro esperar e um método curto para verificar: quebrar a resposta em afirmações, checar cada uma na fonte e decidir pelo custo do erro.",
    why: "Alucinação é quando o modelo afirma algo falso com aparência de certo: uma lei que não existe, uma citação inventada, uma conta errada no meio de um texto bom. O texto fluente desarma a crítica de quem lê. O dano não vem de a IA errar, vem de ninguém ter checado antes de enviar, assinar ou publicar. Verificar é a habilidade que separa uso profissional de aposta.",
    subtopics: [
      {
        id: "ia-limites-e-verificacao--por-que-alucina",
        text: "Por que acontece: o modelo foi treinado para continuar texto de forma plausível, e um palpite específico soa melhor que um `não sei`; o risco cresce com nomes, números, datas, citações, links e temas raros",
      },
      {
        id: "ia-limites-e-verificacao--tipos-de-erro",
        text: "Tipos de erro para procurar: fato inventado, referência inexistente, conta errada, conclusão que não segue das premissas, trecho do documento distorcido, informação velha e omissão do que era importante",
      },
      {
        id: "ia-limites-e-verificacao--bajulacao",
        text: "Bajulação (sycophancy): tendência de concordar com a premissa de quem pergunta; perguntar `por que X causa Y?` já entrega a conclusão, enquanto `X causa Y? Quais evidências a favor e contra?` deixa espaço para o não",
      },
      {
        id: "ia-limites-e-verificacao--reduzir-no-prompt",
        text: "O que reduz o problema já no pedido: autorizar o `não sei`, fornecer a fonte e limitar a resposta a ela, pedir citação literal antes da conclusão e pedir que retire a afirmação que não tiver apoio",
      },
      {
        id: "ia-limites-e-verificacao--metodo-de-checagem",
        text: "Método de checagem: listar as afirmações verificáveis, marcar as que doem se estiverem erradas, abrir a fonte primária de cada uma e registrar confirmado, refutado ou não encontrado",
      },
      {
        id: "ia-limites-e-verificacao--verificadores-externos",
        text: "Verificadores melhores que a opinião de outro chat: código que recalcula, teste automatizado, busca literal no documento, lei no site oficial, número batido contra a planilha de origem",
      },
      {
        id: "ia-limites-e-verificacao--quando-nao-usar",
        text: "Quando não usar: decisão de alto impacto sem revisão humana (saúde, direito, crédito, segurança), resposta que precisa ser exata e repetível, dado que não pode sair da empresa, ou assunto que ninguém na equipe consegue conferir",
      },
    ],
    tools: [
      "Busca literal no documento original (Ctrl+F no PDF ou `grep` no texto)",
      "Planilha ou Python para refazer contas",
      "Sites oficiais como fonte primária (planalto.gov.br para leis, documentação do fornecedor para software)",
      "Citações da busca na web do assistente, abertas uma a uma",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "O Claude está dando respostas incorretas ou enganosas: o que fazer",
        url: "https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Reduce hallucinations (Claude Docs)",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations",
        free: true,
        lang: "en",
        note: "Técnicas com exemplos: permitir não sei, citar trechos, restringir à fonte.",
      },
      {
        kind: "documentacao",
        title: "AI Risk Management Framework (NIST)",
        url: "https://www.nist.gov/itl/ai-risk-management-framework",
        free: true,
        lang: "en",
        note: "Referência para pensar risco, medição e governança de sistemas de IA.",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10 para aplicações com LLM (lista de 2026)",
        url: "https://genai.owasp.org/top-10-for-llm-applications-2026/",
        free: true,
        lang: "en",
        note: "Inclui desinformação e confiança excessiva entre os riscos.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar a lista de checagem, não para dar o veredito. Pedir ao mesmo chat que confirme a própria resposta costuma render uma reafirmação. Uma conversa nova, que só vê o texto e a fonte, revisa melhor. A última palavra é da fonte que você abriu.",
      prompt: `Você vai preparar uma checagem de fatos. Não corrija o texto e não diga se ele é bom.

<texto_a_checar>
[cole aqui a resposta da IA ou o rascunho]
</texto_a_checar>

<fonte_que_tenho>
[cole aqui o documento de origem, ou escreva "nenhuma"]
</fonte_que_tenho>

<tarefa>
1. Liste cada afirmação verificável do texto: número, data, nome, lei, citação, relação de causa.
2. Para cada uma, procure apoio na fonte que colei. Se houver, copie o trecho literal. Se não houver, escreva "sem apoio na fonte".
3. Classifique o dano se estiver errada: alto, médio ou baixo.
4. Diga onde confirmar: qual tipo de fonte primária e o que buscar nela.
</tarefa>

<regras>
- Só vale como apoio um trecho copiado palavra por palavra. Paráfrase não conta.
- Não use seu conhecimento geral para confirmar nada. Se precisar dele, marque "conferir fora".
- Não escreva links de memória.
</regras>

Formato: tabela com afirmação, apoio literal, dano, onde confirmar. Ordene por dano, do maior para o menor.

Pronto quando: todo número, data, nome, lei e citação do texto está em uma linha da tabela, e cada apoio literal é encontrado por busca exata na fonte que colei.`,
    },
    challenge:
      "Peça a um assistente, sem busca na web, um texto de uma página sobre um tema que você domina, com números, datas e referências. Extraia todas as afirmações verificáveis para uma tabela e cheque cada uma na fonte primária. Depois repita o pedido colando uma fonte e exigindo citação literal. Entregue as duas tabelas com a contagem de confirmado, refutado e não encontrado, e uma conclusão de cinco linhas sobre o que mais reduziu erro.",
    mastery: [
      "Transforma uma resposta em lista de afirmações e verifica as de maior dano em fonte primária.",
      "Reescreve uma pergunta que induz a resposta para uma versão neutra.",
      "Aplica pelo menos três técnicas de prompt que reduzem alucinação e explica o limite de cada uma.",
      "Decide quando não usar IA e justifica pelo custo do erro e pela possibilidade de checagem.",
    ],
    selfCheck: [
      {
        question: "A IA citou um artigo com autor, ano e revista. Isso é evidência?",
        answer:
          "Ainda não. Autor, ano e nome de revista são exatamente o tipo de detalhe que um modelo compõe de forma plausível. A evidência só existe depois que você acha o artigo na base ou no site da revista, confere que ele trata do assunto e lê o trecho que sustenta a afirmação. Um artigo real citado para defender algo que ele não diz é um erro tão grave quanto um artigo inventado.",
      },
      {
        question: "Por que `tem certeza?` é uma checagem fraca?",
        answer:
          "Porque não acrescenta informação nova. O modelo pode manter o erro com mais ênfase ou trocar uma resposta certa por uma errada só para acomodar a dúvida. Uma checagem útil traz algo externo: a fonte colada, um cálculo feito por código, um teste que passa ou falha, ou uma conversa nova instruída a procurar contradições entre o texto e o documento.",
      },
      {
        question:
          "Num contrato de 80 páginas, como pedir um resumo que dê para conferir sem reler tudo?",
        answer:
          "Peça primeiro as citações literais relevantes para a sua pergunta, com página ou cláusula, e só depois o resumo, com cada frase apontando para uma citação. Autorize a dizer que não encontrou. Assim você confere uma dúzia de trechos em vez de 80 páginas. Restam as omissões: para elas, pergunte especificamente por multa, prazo, rescisão e renovação, e leia essas cláusulas você mesmo.",
      },
    ],
  }),

  defineTopic("ia-privacidade-etica-e-lgpd", {
    summary:
      "O que pode e o que não pode entrar num prompt: dados pessoais e a LGPD (Lei Geral de Proteção de Dados), sigilo de empresa, direitos autorais, viés e transparência, com um roteiro de decisão para antes de colar.",
    why: "Colar uma planilha de clientes num chat leva segundos e pode ser um tratamento de dados sem base legal, uma quebra de contrato ou um incidente de segurança. Quem trabalha com IA precisa saber o que a lei brasileira diz, o que o fornecedor faz com os dados e como chegar ao mesmo resultado expondo menos. Este tópico ensina a decidir; caso concreto e de risco pede o jurídico ou o encarregado de dados da empresa.",
    subtopics: [
      {
        id: "ia-privacidade-etica-e-lgpd--dado-pessoal-e-sensivel",
        text: "Dado pessoal e dado sensível na LGPD (Lei 13.709/2018, art. 5º): pessoal identifica ou permite identificar alguém; sensível inclui saúde, biometria, genética, raça, religião, opinião política, filiação sindical e vida sexual, com regras mais rígidas",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--bases-legais-e-principios",
        text: "Bases legais e princípios: consentimento é só uma das hipóteses do art. 7º (há também obrigação legal, contrato, legítimo interesse e outras); finalidade, necessidade e transparência valem também quando quem processa é uma IA",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--decisao-automatizada",
        text: "Decisão automatizada (art. 20): a pessoa pode pedir revisão de decisão tomada só por tratamento automatizado que afete seus interesses, como perfil de crédito, consumo ou trabalho; por isso triagem por IA precisa de critério registrado e caminho de revisão",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--anonimizar-e-minimizar",
        text: "Minimizar e anonimizar antes de colar: trocar nome por código, remover CPF, telefone e endereço, enviar só as colunas necessárias; trocar nome por código com a tabela guardada é pseudonimização, e o dado continua pessoal",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--politica-do-fornecedor",
        text: "Política do fornecedor: se conversas podem treinar modelos, por quanto tempo ficam retidas, diferença entre conta pessoal e plano empresarial, onde desligar o uso para treino e o que o chat anônimo realmente faz",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--direitos-autorais",
        text: "Direitos autorais: a Lei 9.610/1998 define autor como a pessoa física criadora da obra; subir obra de terceiros, imitar estilo e publicar texto gerado levantam questões ainda em disputa, então registre a sua contribuição e confira a licença do que entra e do que sai",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--vies-e-transparencia",
        text: "Viés e transparência: testar a mesma entrada mudando só gênero, bairro ou idade, avisar quando o conteúdo ou o atendimento é feito por IA e manter uma pessoa responsável pela decisão",
      },
      {
        id: "ia-privacidade-etica-e-lgpd--regulacao-em-movimento",
        text: "Regulação em movimento: a ANPD (Agência Nacional de Proteção de Dados) fiscaliza a LGPD e publica estudos sobre IA generativa; o projeto de lei de IA (PL 2338/2023) deve ser acompanhado na página da Câmara antes de afirmar que virou lei; o AI Act vale na União Europeia e pode alcançar quem oferece serviço lá",
      },
    ],
    tools: [
      "Localizar e substituir, ou um script, para trocar dados pessoais por códigos",
      "Configurações de privacidade do assistente que você usa",
      "Um modelo local (ex.: via Ollama) para conteúdo que não pode sair da máquina",
      "Uma ficha de uma página com o que a sua equipe pode e não pode colar",
    ],
    resources: [
      {
        kind: "norma",
        title: "Lei Geral de Proteção de Dados (Lei 13.709/2018), texto oficial",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
        note: "Leia os arts. 5º, 6º, 7º, 11, 18 e 20.",
      },
      {
        kind: "documentacao",
        title: "Radar Tecnológico da ANPD: IA generativa",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/radar_tecnologico_ia_generativa_anpd.pdf",
        free: true,
        lang: "pt-BR",
        note: "Riscos de IA generativa analisados à luz da LGPD.",
      },
      {
        kind: "documentacao",
        title: "Guias e publicações da ANPD",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Lei de Direitos Autorais (Lei 9.610/1998), texto oficial",
        url: "https://www.planalto.gov.br/ccivil_03/leis/l9610.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Usar chats anônimos no Claude",
        url: "https://support.claude.com/en/articles/12260368-using-incognito-chats",
        free: true,
        lang: "en",
        note: "O que não é salvo, o que ainda é retido e o que muda em contas de empresa.",
      },
    ],
    ai: {
      strategy:
        "Peça ajuda para desenhar o processo sem mostrar o dado: descreva as colunas, não cole as linhas. Trate a análise jurídica da IA como rascunho de perguntas para o encarregado de dados, nunca como parecer.",
      prompt: `Quero usar IA numa tarefa com dados de pessoas e preciso reduzir a exposição antes de começar. Não vou colar dado real aqui.

<situacao>
Tarefa: [ex.: resumir reclamações de clientes por tema]
Campos que existem: [ex.: nome, telefone, bairro, texto da reclamação]
Quem vai ver o resultado: [ex.: gerência]
Ferramenta e tipo de conta: [ex.: assistente X, conta pessoal / plano da empresa]
</situacao>

<tarefa>
1. Marque cada campo como: necessário, dispensável ou pode ser substituído. Justifique em uma linha.
2. Aponte quais campos podem ser dado sensível, inclusive os escondidos em texto livre.
3. Proponha o menor conjunto de dados que ainda resolve a tarefa e como transformar os campos.
4. Liste o que devo conferir na política do fornecedor e com o encarregado de dados antes de rodar.
</tarefa>

<regras>
- Diferencie anonimização de pseudonimização e diga em qual caso cada proposta cai.
- Só cite artigo da LGPD se puder dizer o que ele trata, e marque "conferir no planalto.gov.br".
- Se existir um jeito de resolver sem dado pessoal, comece por ele.
- Isto é um roteiro de trabalho, não parecer jurídico. Aponte os pontos que exigem um profissional.
</regras>

Pronto quando: todos os campos que listei têm marcação e justificativa, e nenhum campo marcado como dispensável aparece no conjunto final.`,
    },
    challenge:
      "Pegue uma tarefa real com dados de pessoas. Crie uma versão fictícia da planilha com 20 linhas, faça a tabela campo por campo (necessário, dispensável, substituível) e gere a versão minimizada. Rode a tarefa com a versão minimizada e verifique se o resultado ainda serve. Leia a política de dados da ferramenta que você usa e anote três respostas com link: treina com conversas, por quanto tempo retém, como desligar. Entregue a ficha de uma página com as regras de uso.",
    mastery: [
      "Classifica campos em pessoal, sensível e não pessoal, inclusive dentro de texto livre.",
      "Explica por que trocar nome por código não basta para tirar o dado do alcance da LGPD.",
      "Localiza na política do fornecedor o uso para treino, a retenção e o controle correspondente.",
      "Testa um prompt de triagem quanto a viés trocando um único atributo por vez.",
      "Reconhece quando parar e chamar o jurídico ou o encarregado de dados.",
    ],
    selfCheck: [
      {
        question: "Troquei os nomes por números e guardei a tabela de correspondência. Anonimizei?",
        answer:
          "Não, isso é pseudonimização. Como existe um meio razoável de voltar à pessoa, o dado continua pessoal e a LGPD continua valendo. Anonimizar exige que a associação deixe de ser possível com meios técnicos razoáveis e disponíveis. A pseudonimização ainda é uma boa medida, porque reduz o dano de um vazamento e o que o fornecedor vê, mas não dispensa base legal nem controle de acesso.",
      },
      {
        question: "Uma empresa rejeita candidatos só pela nota dada por uma IA. Qual o problema?",
        answer:
          "É uma decisão automatizada que afeta interesses da pessoa e entra no art. 20 da LGPD: o candidato pode pedir revisão e informação sobre os critérios. Há também risco de discriminação, porque a nota pode refletir vieses dos dados. O caminho mais seguro é usar a IA para organizar informação, manter critérios escritos e ligados ao cargo, testar se atributos irrelevantes mudam a nota e deixar a decisão com uma pessoa que consiga explicá-la.",
      },
      {
        question: "Usar chat anônimo libera colar dado de cliente?",
        answer:
          "Não. O chat anônimo muda o que fica no histórico e na memória, e no Claude essas conversas não são usadas para treino, mas o conteúdo ainda é enviado ao fornecedor e pode ficar retido por um período. Enviar dado de cliente continua sendo tratamento de dado pessoal, sujeito à LGPD e ao contrato. O que ajuda é minimizar, usar a conta e o plano aprovados pela empresa, ou rodar um modelo local.",
      },
    ],
  }),

  defineTopic("ia-mapa-de-ferramentas", {
    summary:
      "Um método para escolher ferramenta pela tarefa e não pela fama: categorias de IA, critérios de decisão, um teste comparativo justo e o cuidado de rever a escolha quando a tarefa ou o produto muda.",
    why: "Existem assistentes gerais, geradores de imagem, transcritores, agentes de código e modelos que rodam no seu computador, e as funções se sobrepõem. Escolher por ranking de internet leva a pagar por três ferramentas parecidas ou a usar a errada para o dado que você tem. Um critério simples, tarefa, dado, verificação e custo, resolve a maior parte dos casos e continua valendo quando os nomes mudarem.",
    subtopics: [
      {
        id: "ia-mapa-de-ferramentas--assistentes-gerais",
        text: "Assistentes gerais (Claude, ChatGPT, Gemini, Microsoft Copilot): todos conversam, leem arquivos e buscam na web com variações por plano; a diferença prática costuma estar na integração com o que você já usa, nas políticas de dados e no resultado na sua tarefa",
      },
      {
        id: "ia-mapa-de-ferramentas--pesquisa-e-documentos",
        text: "Pesquisa e leitura: busca com citações para fatos recentes, modos de pesquisa aprofundada para perguntas abertas, e ferramentas presas aos seus documentos quando a resposta precisa sair só deles",
      },
      {
        id: "ia-mapa-de-ferramentas--imagem-audio-e-video",
        text: "Imagem, áudio e vídeo: geração e edição de imagem, transcrição, voz sintética e vídeo; conferir licença de uso comercial, direito de imagem e voz de pessoas e se a peça precisa informar que foi gerada por IA",
      },
      {
        id: "ia-mapa-de-ferramentas--codigo-e-agentes",
        text: "Código: do autocompletar no editor ao agente que lê o projeto, edita arquivos e roda testes (como o Claude Code); quanto mais autonomia, mais importam permissões, testes e revisão",
      },
      {
        id: "ia-mapa-de-ferramentas--modelos-abertos-e-locais",
        text: "Modelos de pesos abertos e execução local (Ollama, Hugging Face): o dado fica na sua máquina e não há cobrança por uso, em troca de hardware, manutenção e qualidade que você precisa medir; licença de modelo aberto também tem condições",
      },
      {
        id: "ia-mapa-de-ferramentas--criterios-de-escolha",
        text: "Critérios em ordem: o dado pode sair daqui? a resposta dá para verificar? a qualidade basta na minha tarefa? integra com o meu fluxo? quanto custa por mês e qual o limite de uso? consigo exportar e sair?",
      },
      {
        id: "ia-mapa-de-ferramentas--teste-comparativo",
        text: "Teste comparativo justo: as mesmas 5 a 10 tarefas reais, o mesmo prompt e os mesmos arquivos, critério de correção escrito antes, e avaliação sem saber qual ferramenta gerou cada resposta",
      },
      {
        id: "ia-mapa-de-ferramentas--sem-ia",
        text: "A opção sem IA: planilha, busca comum, modelo de documento ou script; se resolvem de forma exata e repetível, ganham em custo, velocidade e auditoria",
      },
    ],
    tools: [
      "Claude, ChatGPT, Gemini e Microsoft Copilot (planos e limites na página oficial de cada um)",
      "Ollama para rodar modelos abertos no próprio computador",
      "Hugging Face para ler a ficha (model card) e a licença de modelos",
      "Planilha de comparação com critério e nota por tarefa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Escolhendo o modelo certo (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/models/choosing-a-model",
        free: true,
        lang: "pt-BR",
        note: "O raciocínio de critérios e testes serve para qualquer fornecedor.",
      },
      {
        kind: "documentacao",
        title: "Documentação do Microsoft Copilot",
        url: "https://learn.microsoft.com/pt-br/copilot/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Documentação da API do Gemini",
        url: "https://ai.google.dev/gemini-api/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Model Cards (Hugging Face)",
        url: "https://huggingface.co/docs/hub/model-cards",
        free: true,
        lang: "en",
        note: "Como ler uso pretendido, limitações e licença de um modelo.",
      },
      {
        kind: "ferramenta",
        title: "Biblioteca de modelos do Ollama",
        url: "https://ollama.com/library",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Um assistente não é juiz neutro de si mesmo nem dos concorrentes, e o que ele sabe sobre produtos envelhece. Use a IA para montar o critério e a planilha de teste. Preço, limite e recurso você confere na página oficial, e a nota quem dá é você, às cegas.",
      prompt: `Preciso escolher uma ferramenta de IA para uma tarefa e quero decidir com teste, não com opinião. Não recomende marca.

<tarefa_real>
O que faço hoje: [descreva a tarefa e quanto tempo leva]
Entrada típica: [ex.: PDF de 10 páginas, planilha, áudio de 30 min]
Saída que considero boa: [descreva ou cole um exemplo que você aprovou]
O dado pode sair da empresa? [sim | não | não sei]
Pior erro possível: [ex.: valor trocado num contrato]
</tarefa_real>

<o_que_quero>
1. Uma lista de critérios eliminatórios, do mais importante ao menos, específicos para esta tarefa.
2. Um roteiro de teste com 6 casos: 3 típicos, 2 difíceis e 1 em que a resposta certa é dizer que falta informação.
3. Uma rubrica de correção de 0 a 2 por critério, escrita de modo que duas pessoas deem a mesma nota.
4. A alternativa sem IA que também devo testar.
</o_que_quero>

<regras>
- Não afirme preço, limite ou recurso de produto. Liste-os como itens a conferir na página oficial.
- Se a resposta sobre o dado for "não" ou "não sei", trate isso primeiro e diga o que muda no teste.
</regras>

Pronto quando: os 6 casos estão escritos, cada nota de 0 a 2 descreve algo que se vê na resposta, e nenhum produto foi recomendado antes do teste.`,
    },
    challenge:
      "Escolha uma tarefa que você repete toda semana. Escreva a rubrica antes de testar. Rode os mesmos 5 casos em duas ferramentas de IA e numa alternativa sem IA. Peça a alguém para embaralhar as respostas e dê as notas sem saber a origem. Entregue a planilha com notas, tempo gasto e a decisão em três linhas, incluindo o que faria você mudar de ideia.",
    mastery: [
      "Escolhe a categoria de ferramenta a partir da tarefa, do dado e da forma de verificar.",
      "Conduz um teste comparativo com os mesmos casos, rubrica prévia e avaliação às cegas.",
      "Lê a ficha e a licença de um modelo aberto e diz se o uso pretendido é permitido.",
      "Aponta pelo menos um caso em que a alternativa sem IA é melhor e explica por quê.",
    ],
    selfCheck: [
      {
        question: "Por que escrever a rubrica antes de ver as respostas?",
        answer:
          "Porque depois de ler um texto bonito é fácil ajustar o critério para justificar a preferência. A rubrica escrita antes fixa o que importa, como valores corretos, cláusulas citadas e tamanho, e permite que outra pessoa chegue à mesma nota. Avaliar sem saber qual ferramenta gerou cada resposta remove o efeito da marca.",
      },
      {
        question: "Um modelo local é sempre a escolha mais segura para dados sigilosos?",
        answer:
          "Ele elimina o envio a um fornecedor, o que resolve um risco importante. Os outros continuam: quem acessa a máquina, onde ficam os registros, se o disco é cifrado, se a interface está aberta na rede. A qualidade também pode cair, e um erro numa tarefa sensível é outro tipo de dano. Um plano empresarial com contrato adequado pode ser aceitável em muitos casos. A decisão junta risco do dado, qualidade medida e capacidade de operar.",
      },
      {
        question: "Quando faz sentido trocar de ferramenta?",
        answer:
          "Quando o seu próprio teste mostra ganho que compensa o custo de mudar, quando muda uma condição eliminatória (política de dados, limite de uso, fim de um recurso) ou quando a tarefa muda. Lançamento novo é motivo para rodar o teste de novo, com os mesmos casos, e não para migrar. Guardar prompts e arquivos fora da ferramenta deixa a troca barata.",
      },
    ],
  }),
];
