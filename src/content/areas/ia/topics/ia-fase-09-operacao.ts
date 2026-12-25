import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const IA_FASE_09_OPERACAO: Topic[] = [
  defineTopic("ia-avaliacao-de-agentes", {
    summary:
      "Avaliar um agente é conferir o que mudou no mundo, como ele chegou lá, quanto custou e se repete o acerto. Aqui você monta um ambiente de teste reproduzível, mede variação entre rodadas e aprende a ler benchmarks públicos com desconfiança.",
    why: "Um agente pode dizer que concluiu sem ter feito nada, ou fazer certo por um caminho que apagou dados no meio. Também pode acertar hoje e errar amanhã no mesmo caso. Uma nota única esconde essas diferenças. Os benchmarks públicos somam outro problema: a resposta pode ter entrado no treino, o ambiente de execução muda o resultado e o gasto quase nunca aparece ao lado da nota. Sem essa leitura, você troca de modelo por uma diferença que é só ruído.",
    subtopics: [
      {
        id: "ia-avaliacao-de-agentes--resultado-no-ambiente",
        text: "Resultado, a primeira medida: conferir por código o estado final do ambiente (a reserva existe no banco, os testes passam, nenhum outro registro mudou), e não a frase em que o agente diz que terminou",
      },
      {
        id: "ia-avaliacao-de-agentes--trajetoria",
        text: "Trajetória, a segunda: verificar o que é proibido ou obrigatório no caminho (não acessar dado alheio, pedir aprovação antes de pagar) e contar passos e erros. Exigir a sequência exata de ferramentas reprova soluções válidas que você não previu",
      },
      {
        id: "ia-avaliacao-de-agentes--ambiente-reproduzivel",
        text: "Ambiente reproduzível: cada tentativa começa limpa, com banco restaurado, data fixa, serviços externos simulados e a mesma memória e CPU. Arquivo ou cache que sobra de uma rodada ajuda ou atrapalha a seguinte e falsifica a nota",
      },
      {
        id: "ia-avaliacao-de-agentes--usuario-simulado",
        text: "Conversa com usuário simulado: outro modelo faz o papel do cliente, com objetivo e informações que só revela se perguntado. Leia uma amostra dessas conversas, porque um simulador que entrega tudo ou sai do papel mede a si mesmo",
      },
      {
        id: "ia-avaliacao-de-agentes--custo-por-resolvida",
        text: "Custo e tempo por tarefa resolvida: dividir o gasto total, incluindo as falhas, pelo número de acertos, e olhar o tempo do caso mais lento. Comparar versões num gráfico de acerto por custo, e não numa lista ordenada só pela nota",
      },
      {
        id: "ia-avaliacao-de-agentes--variacao-entre-rodadas",
        text: "Variação entre rodadas: repetir cada tarefa, relatar média com intervalo e comparar versões nos mesmos casos, olhando quais mudaram de lado. Com poucas dezenas de tarefas, uma diferença de poucos pontos não separa duas versões",
      },
      {
        id: "ia-avaliacao-de-agentes--contaminacao",
        text: "Contaminação de benchmark: tarefas públicas vazam para o treino e, com busca na web, a resposta pode ser encontrada durante a prova. Procure o que o autor fez contra isso: tarefas novas, conjunto privado, bloqueio de fontes e leitura das transcrições",
      },
      {
        id: "ia-avaliacao-de-agentes--ler-um-placar",
        text: "Ler um placar: qual modelo com qual estrutura em volta, quantas tentativas, que limite de passos, tokens e máquina, quem rodou e se os testes aceitam soluções corretas. Usar o benchmark para montar a lista curta e o seu conjunto para decidir",
      },
    ],
    tools: [
      "pytest com banco descartável, para conferir o estado final",
      "Docker, para ambiente limpo e recursos fixos por tentativa",
      "Inspect (código aberto, AI Security Institute do Reino Unido), se quiser estrutura pronta",
      "Arquivo JSONL com uma linha por tentativa: tarefa, resultado, passos, tokens, tempo e versão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: avaliação de agentes sem mistério",
        url: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
        free: true,
        lang: "en",
        note: "Volte a ela pelas partes sobre resultado, trajetória e ambiente isolado.",
      },
      {
        kind: "documentacao",
        title: "Anthropic: ruído de infraestrutura em avaliações de código",
        url: "https://www.anthropic.com/research/infrastructure-noise",
        free: true,
        lang: "en",
        note: "Mostra a nota mudando só com memória e CPU, sem trocar o modelo.",
      },
      {
        kind: "documentacao",
        title: "tau-bench: agentes, ferramentas e usuários simulados",
        url: "https://arxiv.org/abs/2406.12045",
        free: true,
        lang: "en",
        note: "Compara o banco no fim da conversa com o esperado e propõe medir a repetição do acerto.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: por que deixou de avaliar com o SWE-bench Verified",
        url: "https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/",
        free: true,
        lang: "en",
        note: "Caso real de contaminação e de testes que recusam soluções corretas.",
      },
      {
        kind: "documentacao",
        title: "AI Agents That Matter: críticas aos benchmarks de agentes",
        url: "https://arxiv.org/abs/2407.01502",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva você a condição de sucesso de cada tarefa e resolva algumas à mão para provar que são possíveis. Use a IA para procurar brechas: como passar no teste sem fazer o trabalho, e que solução correta o teste recusaria. Leia transcrições antes de acreditar em qualquer média.",
      prompt:
        "Revise minha avaliação de agente e tente quebrá-la.\n\n<agente>\n[objetivo, ferramentas, limites de passos, tempo e custo]\n</agente>\n<tarefas>\n[enunciado, estado inicial e verificação de cada uma]\n</tarefas>\n<resultados>\n[por tarefa e tentativa: passou, passos, tokens, tempo, motivo da falha]\n</resultados>\n\nTarefa:\n1. Para cada verificação, descreva um jeito de passar sem cumprir o objetivo e uma solução correta que seria reprovada. Proponha o ajuste.\n2. Separe o que deve ser conferido no estado final, o que é proibido na trajetória e o que é só preferência.\n3. Aponte o que pode variar entre tentativas sem ter a ver com o agente: relógio, rede, dados que sobraram, memória, limite de taxa.\n4. Classifique as falhas em `agente`, `ferramenta`, `enunciado ambíguo`, `verificação errada` e `infraestrutura`. Cite o trecho que justifica.\n5. Compare as versões tarefa por tarefa: quantas passaram a acertar, quantas passaram a errar, custo por tarefa resolvida. Diga se a diferença pode ser ruído com esta quantidade de casos.\n6. Sugira as cinco próximas tarefas com base nas falhas, sem repetir as que já existem.\n\nNão resuma tudo em uma nota. Se faltar dado para concluir, diga qual.\n\nPronto quando: cada verificação tem uma brecha analisada, toda falha tem uma causa das cinco e a conclusão diz se a diferença entre versões se sustenta.",
    },
    challenge:
      "Monte uma avaliação com 25 tarefas para um agente que opera um sistema fictício de atendimento em banco descartável. Rode duas versões, quatro vezes por tarefa, com ambiente limpo. Estime o custo com uma rodada de cinco tarefas, defina um teto de gasto e de passos e pare ao atingi-lo. Entregue as verificações de estado final, três regras de trajetória, a tabela com acerto e intervalo, custo por tarefa resolvida, acerto em todas as quatro tentativas e as tarefas que mudaram de lado. Depois repita uma versão com metade da memória e diga se a diferença passa do ruído. Feche com uma página lendo criticamente um placar público à sua escolha.",
    mastery: [
      "Confere o resultado no ambiente e usa a trajetória só para o que é proibido, obrigatório ou caro.",
      "Restaura o ambiente a cada tentativa e registra os recursos usados na execução.",
      "Relata acerto com intervalo, consistência entre tentativas e custo por tarefa resolvida.",
      "Classifica falhas lendo transcrições, sem culpar o agente por verificação errada.",
      "Lista o que falta saber num placar público antes de usá-lo para escolher um modelo.",
    ],
    selfCheck: [
      {
        question:
          "A versão A acertou 41 de 50 tarefas e a B, 44 de 50. Dá para publicar a B por causa disso?",
        answer:
          "Ainda não. Com 50 tarefas e acerto perto de 85%, a margem de cada resultado é de cerca de 10 pontos para cada lado, então 82% e 88% cabem no mesmo ruído. Olhe as tarefas pareadas: se B passou a acertar três e não perdeu nenhuma, é um sinal a favor, mas fraco: entre versões iguais, três mudanças cairiam todas a favor de B em uma de cada oito vezes. Se ganhou oito e perdeu cinco, o comportamento mudou bastante e o saldo é incerto. Repita as tentativas, veja o custo e leia as que mudaram de lado.",
      },
      {
        question:
          "O agente cumpriu o objetivo por um caminho que você não esperava, sem violar regra. A avaliação deve reprovar?",
        answer:
          "Não. Se o estado final está certo e nenhuma proibição foi quebrada, o caminho é válido, e reprová-lo ensina a equipe a ajustar o agente ao teste. Leia a transcrição para confirmar que não houve atalho, como mexer no próprio teste ou ler o gabarito. Se houve, a brecha é da avaliação e precisa ser fechada. Se o caminho só foi mais caro, isso aparece em custo e passos, que são medidas separadas do acerto.",
      },
      {
        question:
          "Um modelo novo lidera um benchmark público de programação por dois pontos. O que você pergunta antes de trocar?",
        answer:
          "Se as tarefas são públicas há tempo suficiente para estarem no treino, com que estrutura de agente, quantas tentativas, qual limite de tokens e que máquina a nota foi obtida, e quem rodou. A Anthropic mostrou que só a configuração de recursos pode mover a nota mais do que isso. Depois, rodo o meu conjunto com o modelo atual e o novo, nas mesmas condições, e decido por acerto, falha grave e custo no meu caso.",
      },
    ],
  }),

  defineTopic("ia-gateway-e-roteamento", {
    summary:
      "Um gateway é a porta única entre os seus sistemas e os modelos: guarda chaves, mede gasto, aplica limites, escolhe o modelo e troca de fornecedor quando um cai. Você vai montar um, definir orçamento por usuário e provar que a contingência funciona.",
    why: "Quando cada serviço chama o fornecedor por conta própria, a chave se espalha, ninguém sabe quem gastou e uma queda derruba tudo ao mesmo tempo. Centralizar resolve isso e cria dois riscos: o gateway vira ponto único de falha e a troca automática de modelo pode piorar a resposta em silêncio. Mandar o mesmo pedido a outro fornecedor não é apertar um botão, porque mudam o formato, o cache, os limites e até o jeito de recusar.",
    subtopics: [
      {
        id: "ia-gateway-e-roteamento--porta-unica",
        text: "A porta única: a chave do fornecedor fica só no gateway e cada equipe ou serviço recebe uma credencial própria, com modelos permitidos, limite de taxa e registro de uso. Revogar uma não derruba as demais",
      },
      {
        id: "ia-gateway-e-roteamento--rotear-por-dificuldade",
        text: "Rotear por dificuldade: por regra (tipo de tarefa, tamanho), por classificador que escolhe antes, ou em cascata, em que o modelo barato tenta e só o que falha na verificação sobe. A cascata exige verificação confiável; sem ela, o erro barato passa",
      },
      {
        id: "ia-gateway-e-roteamento--contingencia-por-tipo-de-erro",
        text: "Contingência por tipo de erro: limite de taxa pede espera pelo `retry-after`, falha do servidor pede poucas repetições com intervalo crescente e depois outro fornecedor, contexto estourado pede modelo com janela maior, e pedido inválido não se repete em lugar nenhum",
      },
      {
        id: "ia-gateway-e-roteamento--o-que-muda-na-troca",
        text: "O que muda na troca de fornecedor: formato de ferramentas e de saída estruturada, parâmetros aceitos, contagem de tokens e blocos de raciocínio, que outro modelo em geral não lê. Uma camada compatível pode ignorar campos sem avisar, então teste cada recurso usado",
      },
      {
        id: "ia-gateway-e-roteamento--cache-e-recusa",
        text: "Cache e recusa: o cache de prompt pertence a um modelo, então alternar a cada chamada paga a entrada cheia; mantenha a conversa em um só. Na API do Claude, recusa chega com HTTP 200 e `stop_reason` igual a `refusal`, e por isso não aparece na taxa de erros",
      },
      {
        id: "ia-gateway-e-roteamento--orcamento-por-usuario",
        text: "Orçamento por usuário, equipe e funcionalidade: aviso antes do teto, reserva da estimativa antes da chamada para pedidos simultâneos não estourarem juntos, teto de `max_tokens` e uma resposta clara quando acaba, em vez de erro genérico",
      },
      {
        id: "ia-gateway-e-roteamento--versoes-de-prompt",
        text: "Versões de prompt: texto, modelo e parâmetros publicados como um pacote com número, com rótulos como produção e teste. Cada chamada registra a versão usada; voltar atrás é mover o rótulo, e nada muda em produção sem passar pelos evals",
      },
      {
        id: "ia-gateway-e-roteamento--amostra-para-evals",
        text: "Amostra de produção para evals: parte aleatória, para estimar qualidade, mais parte escolhida (recusas, trocas de modelo, reclamações, custo alto), para achar falhas. Retire dados pessoais, defina prazo de guarda e não misture as duas partes numa média só",
      },
      {
        id: "ia-gateway-e-roteamento--o-proprio-gateway",
        text: "O próprio gateway como risco: ele vê todas as conversas e guarda todas as chaves. Rode mais de uma réplica, fixe e verifique a versão da imagem, restrinja o painel, decida o que registrar e meça a latência que ele acrescenta",
      },
    ],
    tools: [
      "LiteLLM (código aberto) ou outro gateway que você possa hospedar",
      "PostgreSQL e Redis locais, para chaves, gasto e limites compartilhados",
      "Langfuse, para rastros e versões de prompt",
      "Servidor falso que devolve 429, 500, demora e recusa, para testar a contingência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "LiteLLM: contingência entre modelos e fornecedores",
        url: "https://docs.litellm.ai/docs/proxy/reliability",
        free: true,
        lang: "en",
        note: "Separa contingência geral, por contexto estourado e por política de conteúdo.",
      },
      {
        kind: "documentacao",
        title: "LiteLLM: orçamentos e limites de gasto",
        url: "https://docs.litellm.ai/docs/proxy/budgets",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Claude: recusas e troca de modelo",
        url: "https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback",
        free: true,
        lang: "en",
        note: "Mostra a recusa com HTTP 200 e o que levar em conta ao tentar outro modelo.",
      },
      {
        kind: "documentacao",
        title: "RouteLLM: aprender a rotear entre modelos",
        url: "https://arxiv.org/abs/2406.18665",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Langfuse: controle de versão de prompts",
        url: "https://langfuse.com/docs/prompt-management/features/prompt-version-control",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Comece pelos dados de uso e pelos erros reais, porque a regra de roteamento depende deles. Peça à IA uma tabela de falhas com a reação esperada em cada caso e transforme cada linha em teste com o servidor falso. Não aceite economia estimada sem a sua conta de tokens e acerto.",
      prompt:
        "Ajude a projetar o roteamento e a contingência do meu gateway de modelos.\n\n<uso>\n[por tipo de tarefa: volume diário, tokens médios de entrada e saída, parte repetida da entrada, latência aceitável]\n</uso>\n<qualidade>\n[acerto de cada modelo candidato no meu conjunto, por tipo de tarefa]\n</qualidade>\n<recursos_usados>\n[ferramentas, saída estruturada, streaming, cache, imagens, raciocínio]\n</recursos_usados>\n<restricoes>\n[onde os dados podem ser processados, fornecedores permitidos, teto de gasto por usuário]\n</restricoes>\n\nTarefa:\n1. Proponha a regra de roteamento mais simples que cumpra a qualidade mínima. Compare com usar um único modelo e mostre a conta em tokens, incluindo a perda de cache quando a conversa troca de modelo.\n2. Monte a tabela de falhas: limite de taxa, erro do servidor, tempo esgotado, contexto estourado, pedido inválido, recusa, resposta fora do esquema e orçamento esgotado. Para cada uma: repetir ou não, quantas vezes, para onde ir e o que o usuário vê.\n3. Liste o que muda em cada recurso usado ao ir para o modelo reserva e o teste que prova que funciona.\n4. Diga quais tarefas não devem ter troca automática, porque uma resposta pior é mais perigosa que um erro.\n5. Defina o que registrar por chamada para saber que modelo respondeu, por que rota e a que custo.\n\nUse só os números que forneci. Onde faltar, escreva `medir` e diga como.\n\nPronto quando: cada falha tem reação e teste, a economia considera cache e acerto e existe uma lista do que nunca troca de modelo sozinho.",
    },
    challenge:
      "Suba um gateway local na frente de dois modelos, sendo um deles aberto e rodando na sua máquina. Crie três credenciais com orçamentos diferentes, uma regra de roteamento e contingência por tipo de erro. Com um servidor falso, simule limite de taxa, queda, demora e recusa, e envie 30 pedidos simultâneos de um usuário perto do teto. Entregue a configuração sem segredos, a tabela de falha, reação e teste, o acerto e o custo com e sem roteamento em 40 casos e o relatório de uma volta de versão de prompt.",
    mastery: [
      "Mantém a chave do fornecedor em um só lugar e atribui cada gasto a um usuário ou serviço.",
      "Escolhe a reação certa para cada tipo de falha e prova com erro simulado.",
      "Decide o roteamento por acerto, custo e cache medidos no próprio conjunto de casos.",
      "Conta recusas e trocas de modelo separadamente da taxa de erros.",
      "Volta uma versão de prompt e amostra produção sem expor dados pessoais.",
    ],
    selfCheck: [
      {
        question:
          "Você roteia cada mensagem da conversa para o modelo mais barato que serve, e a conta subiu. O que pode ter acontecido?",
        answer:
          "O cache de prompt é separado por modelo. Numa conversa longa, a maior parte da entrada é repetida e sairia com desconto; ao trocar de modelo a cada mensagem, o histórico inteiro é processado de novo pelo preço cheio, e em alguns casos com custo de gravação. A escolha deve ser feita no começo da conversa ou por etapa independente, e mantida. Confira nos registros os tokens lidos do cache antes e depois da mudança.",
      },
      {
        question:
          "O painel mostra taxa de erro quase zero, mas usuários reclamam de respostas vazias. Onde você procura?",
        answer:
          "Na parte da resposta que não é erro de HTTP. Na API do Claude, uma recusa chega com status 200 e `stop_reason` igual a `refusal`, e um texto cortado chega com `max_tokens`. Código que lê o conteúdo sem olhar esse campo mostra vazio ou metade. Registre o motivo de parada em toda chamada, crie contagem própria para recusas e cortes e defina a reação de cada um, que não é repetir o mesmo pedido no mesmo modelo.",
      },
      {
        question:
          "Que tarefas você deixaria fora da troca automática de fornecedor quando o principal cai?",
        answer:
          "As que têm efeito difícil de desfazer ou formato muito dependente do modelo, como decidir um pagamento, e as que envolvem dados que só podem ir a um fornecedor aprovado. Nelas, é melhor enfileirar, avisar a demora ou passar a uma pessoa. A troca automática serve a tarefas em que o modelo reserva foi avaliado com os mesmos casos e ficou acima do mínimo. Mesmo assim, registre qual modelo respondeu, para poder explicar o resultado depois.",
      },
    ],
  }),
];
