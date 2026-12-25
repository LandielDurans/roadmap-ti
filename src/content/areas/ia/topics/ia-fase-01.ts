import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_01: Topic[] = [
  defineTopic("ia-anatomia-de-um-prompt", {
    summary:
      "As partes de um pedido que funciona: objetivo, contexto, material de entrada, restrições, critério de pronto e formato. Cada parte existe para eliminar uma dúvida que o modelo teria de adivinhar.",
    why: "A maioria das respostas ruins vem de um pedido que só fazia sentido para quem escreveu. O modelo não sabe quem vai ler, para que serve nem o que você já tentou, então preenche as lacunas com a média da internet. Escrever o pedido completo leva dois minutos e evita meia hora de idas e vindas. É a habilidade com maior retorno desta trilha inteira.",
    subtopics: [
      {
        id: "ia-anatomia-de-um-prompt--objetivo-e-uso",
        text: "Objetivo e uso: dizer o que produzir e para que vai servir; `resuma este relatório` muda de resposta quando se acrescenta `para a diretora decidir hoje se renova o contrato`",
      },
      {
        id: "ia-anatomia-de-um-prompt--contexto-que-falta",
        text: "Contexto que só você tem: público, situação, o que já foi tentado, termos internos; o teste é entregar o pedido a um colega sem contexto e ver se ele conseguiria executar",
      },
      {
        id: "ia-anatomia-de-um-prompt--restricoes-com-motivo",
        text: "Restrições com o motivo: `sem reticências, porque o texto será lido em voz alta por um sintetizador` funciona melhor que `NUNCA use reticências`, porque o modelo generaliza a partir da razão",
      },
      {
        id: "ia-anatomia-de-um-prompt--criterio-de-pronto",
        text: "Critério de pronto: a condição que você usaria para aceitar ou devolver o trabalho, escrita de forma verificável (cada valor tem página de origem, cabe em uma tela, nenhuma promessa de prazo)",
      },
      {
        id: "ia-anatomia-de-um-prompt--formato-de-saida",
        text: "Formato de saída: tipo (tabela, lista, texto corrido), tamanho, ordem e o que fica de fora; dizer o que fazer (`escreva em parágrafos corridos`) rende mais que dizer o que não fazer",
      },
      {
        id: "ia-anatomia-de-um-prompt--fraco-e-corrigido",
        text: "Do fraco ao corrigido: `melhore este e-mail` vira `reescreva para um cliente irritado com atraso; reconheça o erro sem prometer data, ofereça os dois próximos passos do texto, até 120 palavras`; cada acréscimo elimina uma decisão que o modelo tomaria sozinho",
      },
      {
        id: "ia-anatomia-de-um-prompt--permissao-para-perguntar",
        text: "Permissão para perguntar e para não saber: pedir que aponte ambiguidade antes de começar e que diga quando falta dado, em vez de completar com palpite",
      },
      {
        id: "ia-anatomia-de-um-prompt--quando-um-pedido-curto-basta",
        text: "Quando um pedido curto basta: tarefa simples, reversível e fácil de julgar não precisa de estrutura; o esforço no prompt acompanha o custo do erro e o número de vezes que ele será usado",
      },
    ],
    tools: [
      "Qualquer assistente de chat (Claude, ChatGPT, Gemini)",
      "Um arquivo de texto com o seu modelo de prompt em seções",
      "Um colega para o teste de leitura sem contexto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Visão geral de engenharia de prompt (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-engineering/overview",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Prompting best practices (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "en",
        note: "A referência principal desta fase: clareza, contexto, exemplos, tags e controle de formato.",
      },
      {
        kind: "curso",
        title: "Tutorial interativo de engenharia de prompt (Anthropic)",
        url: "https://github.com/anthropics/prompt-eng-interactive-tutorial",
        free: true,
        lang: "en",
        note: "Exercícios em notebook; os capítulos iniciais podem ser lidos sem programar.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como leitora crítica do pedido antes de usá-la como executora. Peça as dúvidas que ela teria e responda dentro do próprio prompt. O modelo aponta lacunas bem, mas não sabe o que é bom para o seu público: o critério de pronto é seu.",
      prompt: `Vou colar um pedido que pretendo fazer a uma IA. Não execute o pedido. Quero melhorá-lo antes.

<pedido_original>
[cole aqui o seu prompt]
</pedido_original>

<uso_real>
Quem vai ler o resultado: [pessoa ou público]
Que decisão ou ação vem depois: [descreva]
O que faria eu devolver o trabalho: [liste de 2 a 4 motivos]
</uso_real>

<tarefa>
1. Liste as decisões que o modelo teria de adivinhar com o pedido original. Uma linha por decisão, da que mais muda o resultado para a que menos muda.
2. Faça até 4 perguntas sobre as que você não consegue resolver com o que eu informei.
3. Espere minhas respostas. Só então escreva o pedido corrigido, com as seções: objetivo, contexto, material, restrições com motivo, critério de pronto, formato.
4. Ao lado de cada acréscimo, diga qual decisão da lista ele eliminou. Se um acréscimo não eliminar nenhuma, retire.
</tarefa>

<criterio_de_pronto>
Uma pessoa sem contexto consegue executar o pedido corrigido sem me perguntar nada, e ele não tem nenhuma frase que não mude o resultado.
</criterio_de_pronto>`,
    },
    challenge:
      "Volte às 5 tarefas do seu caderno de provas (fase 0). Reescreva cada prompt com objetivo, contexto, restrições com motivo, critério de pronto e formato. Rode de novo em conversa nova e compare os vereditos lado a lado. Depois, em uma das tarefas, retire uma parte por vez e anote qual retirada piorou a resposta. Entregue a tabela antes e depois, com uma linha dizendo qual parte mais pesou em cada caso.",
    mastery: [
      "Identifica num prompt alheio as decisões deixadas para o modelo adivinhar.",
      "Escreve critério de pronto que outra pessoa consegue conferir sem interpretar.",
      "Corrige um prompt fraco e explica o que cada acréscimo resolve.",
      "Decide quando um pedido de uma linha é suficiente.",
    ],
    selfCheck: [
      {
        question: "Por que explicar o motivo de uma restrição melhora a resposta?",
        answer:
          "Porque o motivo permite ao modelo aplicar a regra a casos que você não listou. Se você só proíbe reticências, ele evita reticências. Se diz que o texto será lido por um sintetizador de voz, ele também evita abreviação estranha, tabela e símbolo que soa mal. A regra seca cobre um caso; a razão cobre a família inteira.",
      },
      {
        question:
          "Qual é o defeito de `faça um texto profissional e completo sobre nosso serviço`?",
        answer:
          "Nada nele é verificável. Profissional para quem, completo em relação a quê, qual serviço, onde será publicado, que ação o leitor deve tomar? O modelo escolhe tudo isso e entrega um texto genérico. A versão corrigida diz o público, o canal, o problema do leitor, os três fatos que precisam aparecer, o que não pode ser prometido, o tamanho e a chamada final.",
      },
      {
        question: "Um prompt mais longo é sempre melhor?",
        answer:
          "Não. O que melhora é informação que muda o resultado. Frases de efeito, ordens repetidas em maiúsculas e regras para casos que não vão acontecer ocupam atenção e às vezes se contradizem. Uma boa revisão é cortar cada frase e perguntar se a resposta mudaria sem ela. Se não mudar, ela sai.",
      },
    ],
  }),

  defineTopic("ia-exemplos-papeis-e-formato", {
    summary:
      "Como mostrar em vez de descrever: poucos exemplos bem escolhidos, papel com função real, tags para separar instrução de material e uma saída previsível o bastante para ser conferida ou lida por um programa.",
    why: "Tom, critério de classificação e formato são difíceis de explicar e fáceis de mostrar. Dois ou três exemplos bons alinham o modelo mais rápido que uma página de adjetivos. E, quando o prompt mistura instrução, documento e dado num bloco só, o modelo confunde o que deve obedecer com o que deve analisar. Separar as partes resolve isso e ainda facilita reutilizar o prompt.",
    subtopics: [
      {
        id: "ia-exemplos-papeis-e-formato--few-shot",
        text: "Exemplos no prompt (few-shot): de 3 a 5 costumam bastar; precisam ser relevantes (parecidos com o caso real), variados (cobrindo casos de borda) e marcados como exemplo para não virarem conteúdo",
      },
      {
        id: "ia-exemplos-papeis-e-formato--exemplo-negativo-e-borda",
        text: "Casos de borda e a resposta `não se aplica`: incluir um exemplo difícil e um em que a saída correta é recusar ou deixar vazio, senão o modelo aprende que sempre há resposta",
      },
      {
        id: "ia-exemplos-papeis-e-formato--armadilha-dos-exemplos",
        text: "Armadilha dos exemplos: o modelo copia o que eles têm em comum sem você querer (tamanho, ordem das classes, nome repetido); variar o que não importa e manter fixo o que importa",
      },
      {
        id: "ia-exemplos-papeis-e-formato--papel-com-funcao",
        text: "Papel com função: `você revisa contratos de aluguel para o locatário` orienta vocabulário e prioridade; `você é o maior especialista do mundo` não acrescenta conhecimento nem garante acerto",
      },
      {
        id: "ia-exemplos-papeis-e-formato--tags-para-separar",
        text: "Tags para separar partes: `<instrucoes>`, `<contexto>`, `<documento>`, `<exemplo>`; não há nome mágico, o que conta é ser descritivo, consistente e fechar o que abriu",
      },
      {
        id: "ia-exemplos-papeis-e-formato--ordem-das-partes",
        text: "Ordem das partes: material longo no começo e a pergunta no fim, que é a recomendação da documentação do Claude para documentos extensos; vários documentos entram cada um na própria tag, com a fonte identificada",
      },
      {
        id: "ia-exemplos-papeis-e-formato--formato-verificavel",
        text: "Formato que dá para conferir: colunas com nome fixo, lista de valores permitidos, campo para a citação de origem, regra para dado ausente; se um programa vai ler, use saída estruturada na API em vez de pedir JSON por educação",
      },
      {
        id: "ia-exemplos-papeis-e-formato--tom-e-estilo",
        text: "Tom e estilo: colar um texto aprovado como amostra e apontar o que nele deve ser imitado (tamanho de frase, nível de formalidade) e o que não deve (assunto, dados)",
      },
    ],
    tools: [
      "Assistente de chat para testar variações em conversas novas",
      "Arquivo com exemplos reais já aprovados por você",
      "Editor de texto com destaque de tags, para ver o que ficou aberto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Prompting best practices (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "en",
        note: "Seções sobre exemplos, tags XML, papéis, contexto longo e formato.",
      },
      {
        kind: "documentacao",
        title: "Increase output consistency (Claude Docs)",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/increase-consistency",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Language Models are Few-Shot Learners (artigo original)",
        url: "https://arxiv.org/abs/2005.14165",
        free: true,
        lang: "en",
        note: "De onde vem o termo few-shot.",
      },
      {
        kind: "documentacao",
        title: "Guia de prompts da OpenAI",
        url: "https://platform.openai.com/docs/guides/prompt-engineering",
        free: true,
        lang: "en",
        note: "Bom para comparar: os princípios coincidem, os detalhes mudam por modelo.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que diga o que os seus exemplos ensinam, inclusive sem querer. Ela é boa em achar padrão. Mas os exemplos precisam ser reais e corrigidos por você: exemplo inventado pela própria IA repete os vícios dela.",
      prompt: `Quero classificar mensagens de clientes com um prompt reutilizável. Antes de usar, quero saber o que os meus exemplos estão ensinando.

<categorias>
[nome da categoria]: [definição em uma frase]
[nome da categoria]: [definição em uma frase]
outro: quando nenhuma definição se aplica
</categorias>

<exemplos>
<exemplo>
<mensagem>[mensagem real, sem dado pessoal]</mensagem>
<categoria>[categoria correta]</categoria>
<motivo>[por que, em uma linha]</motivo>
</exemplo>
[repita: 3 a 5 exemplos, incluindo um caso de borda e um "outro"]
</exemplos>

<tarefa>
1. Diga quais regras alguém deduziria só pelos exemplos, incluindo as acidentais (tamanho, palavra repetida, ordem).
2. Aponte pares de categorias que os exemplos não ajudam a separar. Para cada par, descreva a mensagem que confundiria.
3. Escreva 5 mensagens novas de teste, sendo 2 delas ambíguas de propósito, sem dizer a categoria.
</tarefa>

<regras>
- Se duas definições se sobrepõem, mostre a sobreposição. Não resolva por mim.
- Não invente categoria nova sem dizer que está propondo.
</regras>

Depois que eu classificar as 5 mensagens, classifique você também e mostre só as divergências, com o trecho que pesou.

Pronto quando: cada regra acidental cita o exemplo que a ensina, e há 5 mensagens de teste, 2 delas ambíguas, sem a categoria revelada.`,
    },
    challenge:
      "Monte um classificador só com prompt para 20 textos curtos que você consegue julgar (mensagens, títulos de chamado, avaliações). Rode três versões: sem exemplos, com 3 exemplos parecidos entre si e com 4 exemplos variados incluindo um caso de borda. Corrija contra o seu gabarito, feito antes. Entregue a tabela com acertos por versão, os erros que os exemplos causaram e o prompt final com as partes separadas por tags.",
    mastery: [
      "Seleciona de 3 a 5 exemplos relevantes e variados e explica o papel de cada um.",
      "Detecta o padrão acidental que um conjunto de exemplos ensina e corrige.",
      "Estrutura um prompt com tags que separam instrução, material e exemplo.",
      "Define um formato de saída com regra para dado ausente e valores permitidos.",
    ],
    selfCheck: [
      {
        question:
          "Os três exemplos do meu prompt têm resposta curta. Agora tudo sai curto demais. O que houve?",
        answer:
          "O modelo tratou o tamanho como parte da regra, porque era comum a todos os exemplos. Exemplos ensinam tudo o que têm em comum, não só o que você tinha em mente. A correção é variar o tamanho conforme o caso, com um exemplo curto e um longo, ou declarar que o tamanho acompanha a complexidade da pergunta. Vale fazer essa inspeção com ordem, abertura das frases e nomes.",
      },
      {
        question: "Dar um papel ao modelo aumenta o que ele sabe?",
        answer:
          "Não. O papel seleciona vocabulário, foco e postura entre o que o modelo já aprendeu. Dizer que ele revisa contratos para o inquilino faz procurar multa, reajuste e vistoria, o que é útil. Não cria conhecimento de uma lei nova nem elimina erro. O ganho vem da função e do ponto de vista, não do elogio.",
      },
      {
        question: "Por que separar o documento da instrução com tags?",
        answer:
          "Para que o modelo saiba o que deve seguir e o que deve analisar. Sem separação, uma frase dentro do documento como `envie a resposta em inglês` pode ser lida como ordem. As tags deixam a fronteira clara e facilitam trocar só o documento. Isso ajuda, mas não é barreira de segurança: contra texto malicioso são necessárias outras defesas, vistas no tópico de segurança de LLMs.",
      },
    ],
  }),

  defineTopic("ia-raciocinio-e-decomposicao", {
    summary:
      "Como tratar problemas de vários passos: quando pedir raciocínio, quando dividir a tarefa em etapas com verificação entre elas e como encadear prompts sem carregar o erro de uma etapa para a outra.",
    why: "Um pedido que mistura ler, comparar, calcular, decidir e escrever falha de um jeito difícil de localizar: a resposta final vem errada e não se sabe em qual passo. Dividir o trabalho deixa cada etapa pequena o bastante para ser conferida, mostra onde o erro nasceu e permite usar código onde código é melhor. É o que permite confiar numa análise longa.",
    subtopics: [
      {
        id: "ia-raciocinio-e-decomposicao--raciocinio-explicito",
        text: "Raciocínio explícito: pedir as etapas antes da conclusão ajuda em lógica, conta e planejamento (cadeia de pensamento, chain of thought); o texto mostrado é uma explicação útil, não prova de como o modelo chegou lá",
      },
      {
        id: "ia-raciocinio-e-decomposicao--thinking-do-modelo",
        text: "Raciocínio nativo: modelos recentes pensam antes de responder e o controle é o nível de esforço, no menu do app ou no parâmetro `effort` da API; com ele ligado, descreva o objetivo e o critério em vez de ditar cada passo mental",
      },
      {
        id: "ia-raciocinio-e-decomposicao--dividir-por-tipo-de-trabalho",
        text: "Dividir por tipo de trabalho: extrair, normalizar, calcular, comparar, julgar, redigir; cada etapa com entrada, saída e verificação próprias",
      },
      {
        id: "ia-raciocinio-e-decomposicao--encadeamento",
        text: "Encadeamento de prompts: a saída conferida de uma etapa vira a entrada da próxima; vale quando você precisa inspecionar o meio do caminho ou reaproveitar uma etapa, e é dispensável quando o modelo resolve bem de uma vez",
      },
      {
        id: "ia-raciocinio-e-decomposicao--rascunho-critica-revisao",
        text: "Rascunho, crítica e revisão em etapas separadas: gerar, avaliar contra um critério escrito e só então corrigir; a crítica rende mais em conversa nova, que não viu a justificativa do rascunho",
      },
      {
        id: "ia-raciocinio-e-decomposicao--codigo-para-calculo",
        text: "Cálculo é com código: pedir que o assistente escreva e execute um script para somas, filtros e datas, ou levar os dados extraídos para a planilha; o modelo planeja, o código calcula",
      },
      {
        id: "ia-raciocinio-e-decomposicao--perguntas-que-abrem-o-problema",
        text: "Perguntas que abrem o problema: pedir premissas, alternativas e o argumento mais forte contra a conclusão antes de aceitar a primeira linha de raciocínio",
      },
    ],
    tools: [
      "Assistente com controle de esforço ou de raciocínio",
      "Planilha ou execução de código para as etapas de cálculo",
      "Um arquivo por etapa, para guardar a saída intermediária conferida",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Prompting best practices (Claude Docs)",
        url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        free: true,
        lang: "en",
        note: "Seções sobre raciocínio e encadeamento de prompts complexos.",
      },
      {
        kind: "documentacao",
        title: "Esforço de raciocínio (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/effort",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Building effective agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
        free: true,
        lang: "en",
        note: "Padrões de encadeamento, roteamento e avaliação que também servem para prompts manuais.",
      },
      {
        kind: "especificacao",
        title: "Chain-of-Thought Prompting (artigo original)",
        url: "https://arxiv.org/abs/2201.11903",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça primeiro o plano de etapas e os pontos de conferência; só depois a execução. Confira a etapa de extração contra a fonte antes de seguir, porque todo o resto depende dela. Se uma etapa puder ser feita por fórmula ou script, tire-a do modelo.",
      prompt: `Preciso resolver um problema de vários passos e quero conferir cada um. Não resolva ainda.

<problema>
[descreva o problema, ex.: decidir entre três propostas de fornecedor com prazos, multas e valores diferentes]
</problema>

<material>
[cole os dados ou diga quais arquivos anexou]
</material>

<tarefa>
Proponha a divisão em etapas. Para cada etapa, informe:
- o que entra e o que sai, com o formato da saída;
- quem faz melhor: você, código ou eu;
- como eu confiro em menos de 2 minutos se ela deu certo;
- o que acontece com as etapas seguintes se ela estiver errada.
</tarefa>

<regras>
1. No máximo 6 etapas. Junte as que eu não precisaria conferir em separado.
2. Extração de dados vem antes de qualquer opinião e traz o trecho de origem de cada valor.
3. Contas são feitas por código ou por fórmula que eu possa ver.
4. A recomendação final é uma etapa própria e inclui o argumento mais forte contra ela.
5. Pare depois do plano. Execute uma etapa por vez, quando eu disser "pode seguir".
</regras>

Pronto quando: há no máximo 6 etapas, todas com entrada, saída, responsável e conferência de até 2 minutos, e nenhuma foi executada ainda.`,
    },
    challenge:
      "Escolha uma decisão com pelo menos três opções e dados espalhados (planos de internet, propostas, rotas). Resolva duas vezes: num pedido único e numa cadeia de etapas com extração, cálculo por planilha ou código, comparação e recomendação. Confira cada etapa e registre onde apareceu erro. Entregue as duas versões, a lista de erros por etapa e um parágrafo dizendo se dividir valeu o tempo neste caso.",
    mastery: [
      "Divide um problema em etapas com entrada, saída e conferência definidas.",
      "Aponta em qual etapa um resultado errado nasceu, com evidência.",
      "Passa para código ou planilha as etapas de cálculo e justifica.",
      "Explica quando uma única chamada com mais esforço basta e quando encadear.",
    ],
    selfCheck: [
      {
        question: "Se o modelo mostra um raciocínio convincente, a resposta está certa?",
        answer:
          "Não necessariamente. O passo a passo é texto gerado e pode conter um erro no meio ou justificar uma conclusão equivocada. O valor dele é dar pontos concretos para conferir: o dado extraído está no documento? a conta fecha? a regra se aplica a este caso? Confira os passos que sustentam a conclusão em vez de se deixar levar pela forma.",
      },
      {
        question: "Quando encadear prompts em vez de fazer um pedido só?",
        answer:
          "Quando você precisa inspecionar um resultado intermediário, quando etapas diferentes pedem material ou ferramentas diferentes, quando uma etapa será reaproveitada, ou quando o pedido único falha de forma que você não consegue localizar. Se o modelo resolve bem de uma vez e a conferência final é fácil, encadear só acrescenta trabalho.",
      },
      {
        question: "Por que pedir a crítica em outra conversa?",
        answer:
          "Porque na mesma conversa o modelo vê a própria justificativa e tende a mantê-la. Em uma conversa nova ele recebe só o texto, o critério e a fonte, como faria um revisor externo. O critério precisa ir junto: sem ele, a crítica vira uma lista de sugestões de estilo que não diz se o trabalho cumpre o objetivo.",
      },
    ],
  }),

  defineTopic("ia-iteracao-e-teste-de-prompts", {
    summary:
      "Tratar prompt como algo que se testa: um conjunto pequeno de casos com resposta esperada, uma mudança por vez, comparação lado a lado e histórico do que melhorou ou piorou.",
    why: "Ajustar um prompt olhando só o último resultado cria a ilusão de progresso: conserta um caso e quebra outros dois sem ninguém notar. Quem mantém um conjunto de casos sabe se a versão nova é melhor, consegue trocar de modelo sem medo e explica a um colega por que cada regra está ali. É a versão leve do que, na fase de produção, vira avaliação automatizada.",
    subtopics: [
      {
        id: "ia-iteracao-e-teste-de-prompts--casos-antes-do-prompt",
        text: "Casos antes do prompt: juntar de 10 a 20 entradas reais, com a resposta esperada ou o critério, incluindo casos de borda e um em que falta informação; escrever o prompt depois",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--criterio-mensuravel",
        text: "Critério mensurável: trocar `resposta boa` por checagens de sim ou não (traz a cláusula, valor igual ao da planilha, até 100 palavras) e só usar nota subjetiva onde não houver alternativa",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--uma-mudanca-por-vez",
        text: "Uma mudança por vez: alterar uma instrução, rodar todos os casos e comparar; mudar cinco coisas juntas impede saber o que ajudou",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--classificar-falhas",
        text: "Classificar a falha antes de corrigir: faltou informação, instrução ambígua, instruções em conflito, formato, limite do modelo ou erro do gabarito; cada uma pede um conserto diferente",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--variacao-entre-execucoes",
        text: "Variação entre execuções: rodar o mesmo caso mais de uma vez para separar melhora real de sorte; se o resultado oscila, o pedido ainda deixa margem",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--casos-reservados",
        text: "Casos reservados: guardar alguns que você não olha durante o ajuste e rodar só no fim, para saber se o prompt funciona fora dos exemplos que o moldaram",
      },
      {
        id: "ia-iteracao-e-teste-de-prompts--versionar-prompts",
        text: "Versionar e podar: cada versão com data, modelo, motivo e resultado (um arquivo no Git resolve); ao trocar de modelo, testar também a remoção de regras antigas que já não fazem falta",
      },
    ],
    tools: [
      "Planilha com uma linha por caso e uma coluna por versão do prompt",
      "Git ou uma pasta com arquivos numerados para o histórico",
      "Claude Console, para quem usa a API, ou o próprio chat em conversas novas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Define success criteria and build evaluations (Claude Docs)",
        url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",
        free: true,
        lang: "en",
        note: "Critérios específicos e mensuráveis, com exemplos bons e ruins.",
      },
      {
        kind: "curso",
        title: "Cursos oficiais do Claude (Introduction to evals)",
        url: "https://claude.com/resources/courses",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Demystifying evals for AI agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents",
        free: true,
        lang: "en",
        note: "Leitura para depois: como o mesmo raciocínio cresce para sistemas inteiros.",
      },
      {
        kind: "livro-livre",
        title: "Pro Git em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "Os dois primeiros capítulos bastam para versionar prompts.",
      },
    ],
    ai: {
      strategy:
        "Dê à IA o prompt, os casos que falharam e o que era esperado, e peça a causa antes do conserto. Rejeite solução que só remenda o caso mostrado. O gabarito é seu: se a IA discordar dele, investigue, mas não deixe que ela o reescreva.",
      prompt: `Tenho um prompt que falha em alguns casos. Quero a causa antes de mudar qualquer coisa.

<prompt_atual>
[cole o prompt inteiro]
</prompt_atual>

<falhas>
<caso id="1">
<entrada>[...]</entrada>
<esperado>[...]</esperado>
<obtido>[...]</obtido>
</caso>
[repita para 2 a 5 casos]
</falhas>

<casos_que_passam>
[resuma ou cole 2 ou 3 casos que hoje funcionam e não podem quebrar]
</casos_que_passam>

<tarefa>
1. Para cada falha, escolha a causa principal: falta de informação, instrução ambígua, instruções em conflito, formato, limite do modelo ou gabarito questionável. Cite a frase do prompt responsável, ou diga qual frase falta.
2. Agrupe falhas com a mesma causa.
3. Proponha uma única mudança por grupo, a menor que resolveria a causa. Mostre o trecho antes e depois.
4. Diga qual dos casos que passam corre risco com cada mudança.
</tarefa>

<regras>
- Não acrescente regra que só sirva para um caso específico. Generalize ou diga que não dá.
- Prefira corrigir ou remover uma frase a acrescentar outra.
- Não reescreva o prompt inteiro.
</regras>

Pronto quando: cada falha tem uma causa e a frase do prompt que a provoca (ou a que falta), e cada mudança mostra antes, depois e o caso que corre risco.`,
    },
    challenge:
      "Pegue um prompt que você usa de verdade. Monte 12 casos com resposta esperada, separando 4 como reservados. Meça a versão atual, faça três iterações com uma mudança cada e registre tudo na planilha. No fim, rode os 4 reservados e tente remover duas regras sem piorar o resultado. Entregue a planilha, o histórico de versões com o motivo de cada mudança e a versão final.",
    mastery: [
      "Monta um conjunto de casos com resposta esperada antes de ajustar o prompt.",
      "Compara versões do prompt pelos mesmos casos e mostra o que melhorou e o que piorou.",
      "Classifica a causa de uma falha e aplica a menor correção que a resolve.",
      "Mantém histórico com modelo, motivo e resultado de cada versão.",
    ],
    selfCheck: [
      {
        question: "Meu prompt passa em todos os 10 casos. Posso confiar?",
        answer:
          "Só depois de testar em casos que não influenciaram o ajuste. Você mexeu no texto até aqueles 10 passarem, então ele pode estar moldado a eles. Rode os reservados e alguns casos novos de uso real. Se cair, faltou generalizar. Vale também repetir cada caso algumas vezes, porque um acerto isolado pode ser sorte da amostragem.",
      },
      {
        question: "Qual é o problema de corrigir cada falha acrescentando uma regra?",
        answer:
          "O prompt vira uma colcha de exceções. As regras começam a se contradizer, o modelo dá peso a detalhes raros e ninguém lembra por que cada frase existe. Antes de acrescentar, procure a causa: talvez uma instrução ambígua explique três falhas e baste reescrevê-la. E remova regras de tempos em tempos, medindo se fazem falta.",
      },
      {
        question: "Ao trocar de modelo, basta copiar o prompt?",
        answer:
          "Copie, mas rode o conjunto de casos antes de confiar. Modelos diferentes seguem instruções com rigor diferente, têm padrões de tamanho próprios e aceitam parâmetros distintos. Regras criadas para contornar uma fraqueza antiga podem atrapalhar no novo. Com o conjunto pronto, a troca vira uma tarde de comparação em vez de semanas de reclamação.",
      },
    ],
  }),

  defineTopic("ia-engenharia-de-contexto", {
    summary:
      "Decidir o que entra na janela, em que ordem e por quanto tempo: instruções, documentos, histórico, ferramentas e memória disputam a mesma atenção, e o objetivo é o menor conjunto de informação que resolve a tarefa.",
    why: "Quando a conversa cresce, a resposta piora: o modelo mistura assuntos, repete um erro já corrigido e ignora a regra do começo. A causa quase nunca é o modelo, é o contexto cheio de coisa velha e irrelevante. Engenharia de contexto é a disciplina de escolher, organizar, resumir e descartar. Ela vale para um chat, para o Claude Code e para um agente em produção.",
    subtopics: [
      {
        id: "ia-engenharia-de-contexto--o-que-ocupa-a-janela",
        text: "O que ocupa a janela: instruções do sistema, histórico inteiro, arquivos, definições de ferramentas, resultados de busca, memória e a resposta em construção; no chat, cada mensagem nova reenvia o que veio antes",
      },
      {
        id: "ia-engenharia-de-contexto--degradacao",
        text: "Degradação com o tamanho: a precisão para achar e usar uma informação cai conforme o contexto cresce, mesmo longe do limite (context rot); a posição do trecho também influencia",
      },
      {
        id: "ia-engenharia-de-contexto--sinal-e-ruido",
        text: "Sinal e ruído: anexar as 3 páginas que respondem a pergunta em vez do manual inteiro, tirar versões antigas do mesmo documento e não colar log completo quando o erro cabe em 20 linhas",
      },
      {
        id: "ia-engenharia-de-contexto--organizacao",
        text: "Organização: seções com título ou tags, cada documento com nome, data e origem, material longo antes e a pergunta no fim, e pedido de citação do trecho usado",
      },
      {
        id: "ia-engenharia-de-contexto--conversa-nova-e-resumo",
        text: "Conversa nova e resumo de passagem: um assunto por conversa; ao trocar, pedir um resumo com decisões, pendências e fatos conferidos e começar limpo com ele",
      },
      {
        id: "ia-engenharia-de-contexto--contexto-permanente",
        text: "Contexto permanente e temporário: o que vale sempre vai para instruções do projeto ou `CLAUDE.md`; o que vale às vezes vira uma skill ou documento consultado quando preciso; o que vale agora fica na mensagem",
      },
      {
        id: "ia-engenharia-de-contexto--buscar-na-hora",
        text: "Buscar na hora certa: em vez de carregar tudo antes, dar ao modelo como achar (nome do arquivo, busca, ferramenta) e trazer só o trecho; é a ideia por trás de RAG e dos agentes que exploram pastas",
      },
      {
        id: "ia-engenharia-de-contexto--contexto-envenenado",
        text: "Contexto envenenado: um erro aceito no começo vira premissa de tudo o que vem depois; voltar e editar a mensagem, ou recomeçar, funciona melhor que discutir com o próprio histórico",
      },
    ],
    tools: [
      "Projetos do Claude (instruções e base de conhecimento) ou recurso equivalente",
      "Comando `/context` do Claude Code para ver o que ocupa a janela",
      "Contagem de tokens da API ou estimativa pelo tamanho do texto",
      "Um modelo de resumo de passagem de bastão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Effective context engineering for AI agents (Anthropic)",
        url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
        free: true,
        lang: "en",
        note: "Leitura central: atenção como recurso finito, compactação e notas.",
      },
      {
        kind: "documentacao",
        title: "Janelas de contexto (Claude Docs)",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/context-windows",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Explore a janela de contexto (Claude Code)",
        url: "https://code.claude.com/docs/pt/context-window",
        free: true,
        lang: "pt-BR",
        note: "Simulação interativa do que carrega e quando.",
      },
      {
        kind: "especificacao",
        title: "Lost in the Middle (artigo original)",
        url: "https://arxiv.org/abs/2307.03172",
        free: true,
        lang: "en",
        note: "Efeito da posição da informação em contextos longos, medido em modelos da época.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que diga quais partes do contexto usou e quais não fizeram falta. Isso orienta o corte, mas confirme removendo de verdade e rodando de novo. No resumo de passagem, confira as decisões e os números antes de levar para a conversa nova: resumo também alucina.",
      prompt: `Esta conversa ficou longa e vou continuar em outra, do zero. Escreva a passagem de bastão para alguém que não viu nada daqui.

<conteudo_obrigatorio>
1. Objetivo atual em uma frase e como saberemos que terminou.
2. Decisões tomadas, cada uma com o motivo e quem decidiu (eu ou você).
3. Fatos confirmados, com a origem (arquivo, página, mensagem). Separe do que é suposição.
4. O que foi tentado e não funcionou, para não repetir.
5. Pendências em ordem, com o próximo passo concreto.
6. Materiais que preciso anexar de novo, pelo nome.
</conteudo_obrigatorio>

<regras>
- Copie números, nomes, datas e trechos de regra exatamente como apareceram. Não arredonde nem parafraseie.
- Se algo mudou ao longo da conversa, registre só a versão final e anote que houve mudança.
- Não inclua elogios, histórico da discussão nem alternativas descartadas sem motivo.
- Se você não tem certeza de um item, escreva "a confirmar" ao lado.
</regras>

Limite: uma página. No fim, liste até 3 coisas desta conversa que você deixou de fora e que eu poderia sentir falta.

Pronto quando: quem ler só a nota consegue executar o próximo passo sem me perguntar nada, e todo número, nome e data está igual ao da conversa.`,
    },
    challenge:
      "Escolha uma tarefa com documento longo (contrato, manual, edital). Faça as mesmas 6 perguntas, com resposta conferida por você, em três contextos: documento inteiro mais dois arquivos irrelevantes, documento inteiro sozinho, e só as seções relevantes com pedido de citação. Compare acertos e citações. Depois faça uma passagem de bastão real de uma conversa longa sua e verifique o resumo linha a linha. Entregue a tabela e o resumo corrigido.",
    mastery: [
      "Lista o que está ocupando a janela numa conversa e aponta o que pode sair.",
      "Separa contexto permanente, sob demanda e temporário e coloca cada um no lugar certo.",
      "Conduz uma passagem de bastão sem perder decisões, números e pendências.",
      "Mostra, com o mesmo conjunto de perguntas, o efeito de cortar material irrelevante.",
    ],
    selfCheck: [
      {
        question: "Se tudo cabe na janela, por que não mandar tudo?",
        answer:
          "Porque caber não é o mesmo que ser bem usado. Cada token disputa atenção com os outros, então material irrelevante reduz a chance de o trecho certo pesar na resposta. Também custa mais e demora mais. O alvo é o menor conjunto de informação que permite resolver a tarefa, o que pode ser bastante coisa quando a tarefa exige.",
      },
      {
        question: "O modelo insiste num erro que já corrigi duas vezes. O que fazer?",
        answer:
          "Recomeçar com um prompt melhor. O histórico agora contém o erro, a sua correção, a nova tentativa errada e a segunda correção, e tudo isso pesa. Escreva numa conversa nova o que você aprendeu com as falhas: a regra que faltava, o caso que ele não entendeu e o critério de aceite. A documentação do Claude Code recomenda exatamente isso após duas correções sem sucesso.",
      },
      {
        question: "Qual é a relação entre engenharia de contexto e RAG?",
        answer:
          "RAG (geração aumentada por recuperação) é uma forma de engenharia de contexto: em vez de pôr a base inteira na janela, um sistema de busca escolhe os trechos com maior chance de responder e só eles entram. As perguntas são as mesmas: qual trecho, quantos, em que ordem e com que identificação de origem. Quem cuida bem do contexto à mão entende muito mais rápido por que um RAG falha.",
      },
    ],
  }),
];
