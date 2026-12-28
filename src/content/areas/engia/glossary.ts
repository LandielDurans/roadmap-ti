import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "ae-a2a",
    term: "A2A",
    expansion: "Agent2Agent",
    definition:
      "Protocolo para agentes de casas diferentes conversarem. Cada um publica um cartão dizendo o que faz e como se autentica. Trate o do outro lado como fornecedor: contrato, dado mínimo, prazo e limite de gasto, e leia o que ele devolve como texto de terceiro, nunca como ordem.",
    topicIds: ["ae-catalogo-de-ferramentas"],
    seeAlso: ["ae-catalogo-de-ferramentas", "ae-mcp"],
  },
  {
    id: "ae-adaptador-lora",
    term: "Adaptador (LoRA)",
    expansion: "Low-Rank Adaptation",
    definition:
      "Arquivo pequeno de pesos treinados que se soma a um modelo base sem alterá-lo. Vários dividem a mesma base na placa, e cada um só serve na versão em que nasceu: quando a base sai de linha, o adaptador vence junto. Por isso leva versão e data no nome.",
    topicIds: ["ae-adaptador-do-treino-ao-ar", "ae-decidir-o-ajuste-fino"],
    seeAlso: ["ae-linhagem", "ae-base-bem-instruida", "ae-vllm"],
  },
  {
    id: "ae-ai-act",
    term: "AI Act",
    definition:
      "Lei europeia sobre inteligência artificial, com obrigações que dependem do uso e do seu papel: quem fornece o sistema e quem o usa respondem por coisas diferentes. Os prazos entram em etapas e já mudaram, então anote cada data junto com a da consulta.",
    topicIds: ["ae-norma-virando-tarefa"],
    seeAlso: ["ae-alto-risco-ai-act", "ae-iso-iec-42001", "ae-lgpd"],
  },
  {
    id: "ae-alcada",
    term: "Alçada",
    definition:
      "O que cada um pode fazer sem pedir. Vale para o agente, com um degrau por ação e faixa de valor, e para quem aprova. Mora numa tabela lida pelo código, fora do alcance do modelo, com o nome de uma pessoa responsável por linha.",
    topicIds: ["ae-alcada-do-agente", "ae-aprovacao-que-protege"],
    seeAlso: ["ae-proposta-congelada", "ae-estado-desconhecido", "ae-origem-marcada"],
  },
  {
    id: "ae-alerta-por-ritmo",
    term: "Alerta por ritmo",
    definition:
      "Aviso que dispara quando os erros, no passo atual, vão consumir a folga do mês antes da hora, e não a cada falha. Usa duas janelas, uma longa para ter certeza e uma curta para parar de tocar depois que o problema passou.",
    topicIds: ["ae-metas-e-alertas"],
    seeAlso: ["ae-estoque-de-erro", "ae-ritmo-de-consumo", "ae-sinal-antecipado"],
  },
  {
    id: "ae-alto-risco-ai-act",
    term: "Alto risco (AI Act)",
    definition:
      "Faixa que a lei europeia dá a certos usos, como escolher candidatos a emprego. Quem define é a finalidade: o mesmo classificador que separa mensagens de loja muda de faixa quando passa a separar currículos.",
    topicIds: ["ae-norma-virando-tarefa"],
    seeAlso: ["ae-ai-act", "ae-fatia"],
  },
  {
    id: "ae-amostra-garimpada",
    term: "Amostra garimpada",
    definition:
      "Conversas escolhidas onde há sinal de problema: reclamação, recusa, ferramenta que falhou. Rende muito defeito por hora de leitura e não serve para estimar taxa nenhuma, porque você foi procurar onde dói.",
    topicIds: ["ae-qualidade-com-trafego-real"],
    seeAlso: ["ae-amostra-sorteada", "ae-analise-de-erros"],
  },
  {
    id: "ae-amostra-sorteada",
    term: "Amostra sorteada",
    definition:
      "Conversas em que todas tiveram a mesma chance de entrar, inclusive as sem graça. É a única que permite dizer “tantas em cada cem”, sempre com a margem ao lado. Defina o tamanho antes de começar a ler.",
    topicIds: ["ae-qualidade-com-trafego-real", "ae-lotes-de-milhares"],
    seeAlso: ["ae-amostra-garimpada", "ae-intervalo-de-confianca"],
  },
  {
    id: "ae-analise-de-erros",
    term: "Análise de erros",
    definition:
      "Ler dezenas de respostas, escrever uma frase sobre o primeiro tropeço de cada uma e só depois agrupar pela etapa que falhou. Vem antes de criar medida: categoria inventada sem leitura só encontra o que você já esperava.",
    topicIds: ["ae-analise-de-erros", "ae-ciclo-de-melhoria"],
    seeAlso: ["ae-amostra-garimpada", "ae-fatia", "ae-caso-sentinela"],
  },
  {
    id: "ae-asyncio",
    term: "asyncio",
    definition:
      "Parte do Python que deixa um processo só esperar várias respostas da rede ao mesmo tempo. Combina com chamada de modelo, em que quase todo o tempo é espera, e não ajuda em conta pesada. Uma função demorada comum no meio trava todas as outras.",
    topicIds: ["ae-python-espera-simultanea"],
    seeAlso: ["ae-semaforo", "ae-taskgroup"],
  },
  {
    id: "ae-avaliador",
    term: "Avaliador",
    definition:
      "Função que recebe o caso e a saída e devolve nota e motivo. Comece pelos que são código, como “o trecho citado existe?”. O que falhou por rede ou não deu para julgar sai contado à parte, e não como nota zero.",
    topicIds: ["ae-bancada-de-avaliacao", "ae-juiz-calibrado"],
    seeAlso: ["ae-bancada-de-avaliacao", "ae-juiz-calibrado", "ae-gabarito"],
  },
  {
    id: "ae-balde-de-fichas",
    term: "Balde de fichas",
    expansion: "token bucket",
    definition:
      "Conta que enche aos poucos até um teto e da qual cada pedido retira o que vai gastar. Aceita uma rajada curta e segura o excesso. Fornecedor que conta assim não devolve a cota cheia na virada do minuto.",
    topicIds: ["ae-limites-e-filas-justas"],
    seeAlso: ["ae-reserva-de-tokens", "ae-fila-justa", "ae-retry-after"],
  },
  {
    id: "ae-bancada-de-avaliacao",
    term: "Bancada de avaliação",
    expansion: "eval harness",
    definition:
      "Comando que roda os casos contra uma versão, guarda entrada, saída, nota e custo de cada tentativa e compara com outra versão. Retoma de onde parou e recalcula a nota sem chamar o modelo de novo.",
    topicIds: ["ae-bancada-de-avaliacao", "ae-portao-antes-do-merge"],
    seeAlso: ["ae-avaliador", "ae-portao", "ae-ponto-de-retomada", "ae-quadro-do-que-mudou"],
  },
  {
    id: "ae-base-bem-instruida",
    term: "Base bem instruída",
    definition:
      "O modelo sem ajuste, com a melhor instrução e os melhores exemplos que você conseguiu. É o adversário justo de um adaptador. Ganhar da base com instrução de três linhas não prova que o treino valeu.",
    topicIds: ["ae-adaptador-do-treino-ao-ar", "ae-decidir-o-ajuste-fino"],
    seeAlso: ["ae-adaptador-lora", "ae-linha-de-base"],
  },
  {
    id: "ae-cache-de-prefixo",
    term: "Cache de prefixo",
    expansion: "prompt caching",
    definition:
      "Aproveitamento, pelo fornecedor, do começo idêntico de várias chamadas. O modelo ainda escreve uma resposta nova, então o risco é baixo. Só rende se instrução e política vierem primeiro, sem mudar um caractere, se passarem do tamanho mínimo do modelo e se houver tráfego antes de ele vencer.",
    topicIds: ["ae-cache-em-camadas", "ae-custo-por-tarefa"],
    seeAlso: ["ae-cache-por-semelhanca", "ae-memoria-de-contexto"],
  },
  {
    id: "ae-cache-por-semelhanca",
    term: "Cache por semelhança",
    definition:
      "Guarda respostas e as devolve quando chega uma pergunta parecida. “Quero cancelar” e “não quero cancelar” são parecidas. Use só para dúvida geral, sem dado de pessoa, e meça quantas vezes serviu a resposta errada.",
    topicIds: ["ae-cache-em-camadas"],
    seeAlso: ["ae-cache-de-prefixo", "ae-limiar"],
  },
  {
    id: "ae-caixa-dos-que-falharam",
    term: "Caixa dos que falharam",
    expansion: "dead letter queue",
    definition:
      "Destino do trabalho que esgotou as tentativas. Cada item guarda por que falhou e em que versão, e alguém responde por esvaziar a caixa, consertando e reenviando. Item novo ali já é motivo de aviso; pilha antiga quer dizer que ninguém olha.",
    topicIds: ["ae-trabalho-longo-em-fila"],
    seeAlso: ["ae-posse", "ae-trabalho-em-fila"],
  },
  {
    id: "ae-caixa-fechada",
    term: "Caixa fechada",
    expansion: "sandbox",
    definition:
      "Ambiente em que o código escrito pelo agente roda sem alcançar disco, rede nem segredo seus, com teto de memória, processos e tempo. Uma por tarefa, destruída no fim. A prova é a bateria de fugas que você mesmo tenta.",
    topicIds: ["ae-caixa-fechada-para-codigo"],
    seeAlso: ["ae-gvisor", "ae-microvm", "ae-destino-permitido"],
  },
  {
    id: "ae-canario",
    term: "Canário",
    definition:
      "Versão nova atendendo uma fatia pequena de pessoas de verdade, comparada na mesma hora com a versão antiga. Responde se quebrou, não se ajudou. Com pouco tráfego, acha desastre e não enxerga diferença de dois pontos.",
    topicIds: ["ae-publicar-aos-poucos"],
    seeAlso: ["ae-sombra", "ae-freio-automatico", "ae-volta"],
  },
  {
    id: "ae-carga-aberta",
    term: "Carga aberta",
    expansion: "open workload",
    definition:
      "Teste em que os pedidos chegam num ritmo fixo, sem esperar a resposta anterior, como clientes de verdade. Quando cada usuário virtual espera para pedir de novo, o teste alivia o servidor bem na hora em que ele sofre.",
    topicIds: ["ae-carga-e-capacidade"],
    seeAlso: ["ae-cauda-lenta", "ae-vazao-dentro-da-meta"],
  },
  {
    id: "ae-caso-instavel",
    term: "Caso instável",
    expansion: "flaky",
    definition:
      "Caso que ora passa, ora reprova com a mesma versão. Não é defeito do teste nem prova de piora: é o modelo variando perto do limite. Repita, use a média por caso e não deixe que ele barre sozinho.",
    topicIds: ["ae-portao-antes-do-merge", "ae-comparar-versoes"],
    seeAlso: ["ae-quarentena", "ae-portao"],
  },
  {
    id: "ae-caso-sentinela",
    term: "Caso-sentinela",
    definition:
      "Caso fixo, com entrada e trechos congelados, rodado todo dia no mesmo horário. Se ele piora sem mudança sua, o comportamento mudou do lado de lá. Não o use para melhorar a instrução: caso que se tenta agradar deixa de vigiar.",
    topicIds: ["ae-perceber-a-mudanca"],
    seeAlso: ["ae-caso-instavel", "ae-diario-de-mudancas"],
  },
  {
    id: "ae-catalogo-de-ferramentas",
    term: "Catálogo de ferramentas",
    definition:
      "Lista do que os agentes da empresa podem usar, com dono, dado que cada ferramenta toca, versão revisada e vencimento. Quando a definição anunciada muda, a ferramenta fica suspensa até alguém ler.",
    topicIds: ["ae-catalogo-de-ferramentas"],
    seeAlso: ["ae-mcp", "ae-a2a", "ae-alcada"],
  },
  {
    id: "ae-cauda-lenta",
    term: "Cauda lenta",
    expansion: "tail latency",
    definition:
      "As poucas chamadas que demoram muito mais que o normal. A média não mostra, e é delas que o cliente se lembra. Para atacá-las, veja primeiro se são respostas mais longas ou se é mesmo o caminho que travou.",
    topicIds: ["ae-orcamento-de-latencia"],
    seeAlso: ["ae-percentil-95", "ae-orcamento-de-latencia"],
  },
  {
    id: "ae-chave-de-idempotencia",
    term: "Chave de idempotência",
    expansion: "idempotency key",
    definition:
      "Identificador de uma intenção, criado antes da primeira tentativa e repetido em todas as outras. Com ele, o servidor devolve o resultado já obtido em vez de agir de novo. Sorteado a cada tentativa, não protege nada.",
    topicIds: ["ae-efeito-uma-vez-so", "ae-agente-que-sobrevive-a-queda"],
    seeAlso: ["ae-compensacao", "ae-estado-desconhecido", "ae-diario-de-passos"],
  },
  {
    id: "ae-cliente-isca",
    term: "Cliente-isca",
    definition:
      "Pessoa fictícia com uma frase única, passada por todos os caminhos do sistema. Depois você procura a frase em cada destino do registro. Serve para achar vazamento e para provar que a exclusão funcionou.",
    topicIds: ["ae-registro-sem-vazamento", "ae-privacidade-no-desenho"],
    seeAlso: ["ae-mascaramento"],
  },
  {
    id: "ae-coletor",
    term: "Coletor",
    expansion: "collector",
    definition:
      "Programa que fica entre o serviço e o lugar onde os rastros são guardados: limpa atributos, junta em lote e reenvia. Trocar de ferramenta vira configuração. Se ele cair, o serviço tem de continuar atendendo.",
    topicIds: ["ae-rastro-que-explica"],
    seeAlso: ["ae-opentelemetry", "ae-span", "ae-rastro"],
  },
  {
    id: "ae-compensacao",
    term: "Compensação",
    definition:
      "Ação nova que desfaz o efeito de outra, como devolver ao estoque o que foi reservado. Também pode falhar, então tem chave e nova tentativa. O que não tem compensação, como um e-mail, fica por último.",
    topicIds: ["ae-efeito-uma-vez-so"],
    seeAlso: ["ae-chave-de-idempotencia", "ae-estado-desconhecido"],
  },
  {
    id: "ae-conjunto-guardado",
    term: "Conjunto guardado",
    expansion: "holdout",
    definition:
      "Parte dos casos trancada enquanto você ajusta, usada uma vez na hora da decisão. Mensagens da mesma conversa ficam todas do mesmo lado. Cada espiada gasta um pouco do valor dela.",
    topicIds: ["ae-conjunto-de-casos", "ae-comparar-versoes"],
    seeAlso: ["ae-gabarito", "ae-linhagem"],
  },
  {
    id: "ae-conta-que-fecha",
    term: "Conta que fecha",
    definition:
      "Conferência em que as parcelas precisam somar o total, como registros bons, defeituosos e vazios contra as linhas do arquivo. Vale para arquivo, carga de documentos e lote. É a forma mais barata de perceber perda silenciosa.",
    topicIds: ["ae-python-arquivos-e-formatos", "ae-ingestao-todo-dia", "ae-lotes-de-milhares"],
    seeAlso: ["ae-jsonl", "ae-lote", "ae-ponto-de-retomada"],
  },
  {
    id: "ae-contrato-de-saida",
    term: "Contrato de saída",
    definition:
      "O que o seu sistema aceita de uma resposta do modelo: campos, valores possíveis e o que fazer com o desconhecido. O fornecedor pode garantir a forma. Se o valor é possível e se é verdade, quem confere é você.",
    topicIds: ["ae-contrato-de-saida", "ae-saida-que-nao-serve"],
    seeAlso: ["ae-trecho-de-origem", "ae-pydantic", "ae-motivo-de-parada"],
  },
  {
    id: "ae-controlador",
    term: "Controlador",
    definition:
      "Na LGPD, quem decide por que e como o dado pessoal é tratado. O operador trata a mando dele. Saber qual dos dois você é, em cada uso, vem antes de listar obrigações, e quem confirma é o jurídico.",
    topicIds: ["ae-privacidade-no-desenho", "ae-norma-virando-tarefa"],
    seeAlso: ["ae-ripd", "ae-lgpd"],
  },
  {
    id: "ae-corte",
    term: "Corte",
    expansion: "truncamento",
    definition:
      "Resposta interrompida porque bateu no teto de tokens. Chega com HTTP 200 e, às vezes, com um JSON que quase fecha. Resolve-se com mais espaço ou tarefa menor, nunca completando a chave que falta.",
    topicIds: ["ae-saida-que-nao-serve", "ae-modelo-como-dependencia"],
    seeAlso: ["ae-motivo-de-parada", "ae-recusa"],
  },
  {
    id: "ae-custo-por-tarefa-resolvida",
    term: "Custo por tarefa resolvida",
    definition:
      "Tudo que se gastou, incluindo tentativa perdida, avaliação e revisão de gente, dividido pelo que ficou de fato resolvido. É o número que mostra quando o modelo de token mais barato sai mais caro.",
    topicIds: ["ae-custo-por-tarefa", "ae-roteador-que-se-paga"],
    seeAlso: ["ae-teto-de-gasto", "ae-roteador-de-modelos"],
  },
  {
    id: "ae-cyclonedx",
    term: "CycloneDX",
    definition:
      "Formato aberto de inventário de componentes, que aceita modelo de aprendizado de máquina ao lado das bibliotecas. Guardado a cada publicação, responde em qual serviço roda determinada versão de um peso.",
    topicIds: ["ae-origem-das-pecas"],
    seeAlso: ["ae-linhagem", "ae-safetensors"],
  },
  {
    id: "ae-destino-permitido",
    term: "Destino permitido",
    expansion: "allowlist",
    definition:
      "Lista curta de servidores para onde o sistema pode mandar algo, seja por ferramenta, link ou imagem. Confere-se pelo nome exato do servidor. Comparar só o começo do endereço deixa passar um domínio parecido.",
    topicIds: ["ae-conter-a-injecao", "ae-caixa-fechada-para-codigo"],
    seeAlso: ["ae-caixa-fechada", "ae-injecao-de-prompt"],
  },
  {
    id: "ae-diario-de-mudancas",
    term: "Diário de mudanças",
    definition:
      "Tabela única com tudo que mudou no sistema: publicação, documento, limite, configuração, regra. Existe para responder à frase “não mexemos em nada”, que costuma cair quando alguém lê a tabela.",
    topicIds: ["ae-perceber-a-mudanca", "ae-incidente-com-modelo"],
    seeAlso: ["ae-caso-sentinela", "ae-pacote-de-comportamento"],
  },
  {
    id: "ae-diario-de-passos",
    term: "Diário de passos",
    definition:
      "Tabela em que cada passo de uma execução é gravado antes e depois de acontecer. Na retomada, passo com saída gravada não roda de novo. O que começou e não terminou é dúvida, e precisa ser tratado assim.",
    topicIds: ["ae-agente-que-sobrevive-a-queda"],
    seeAlso: ["ae-execucao-duravel", "ae-chave-de-idempotencia", "ae-posse"],
  },
  {
    id: "ae-disjuntor",
    term: "Disjuntor",
    expansion: "circuit breaker",
    definition:
      "Peça que para de chamar um serviço depois de falhas demais, seguidas ou em proporção numa janela, espera e deixa passar uma tentativa de prova. Pedido inválido não conta, porque a culpa é sua, e a recusa de uma mensagem não pode abri-lo para as outras.",
    topicIds: ["ae-plano-b-ensaiado"],
    seeAlso: ["ae-plano-b", "ae-modo-reduzido", "ae-orcamento-de-tentativas"],
  },
  {
    id: "ae-duble-de-teste",
    term: "Dublê de teste",
    expansion: "mock",
    definition:
      "Objeto que ocupa o lugar do modelo num teste e devolve exatamente o que você mandou. Prova o seu código, não a qualidade da resposta. Quando precisa ter comportamento próprio, já virou um simulado.",
    topicIds: ["ae-testes-do-que-e-seu", "ae-uma-porta-para-o-modelo"],
    seeAlso: ["ae-modelo-simulado", "ae-porta-do-modelo"],
  },
  {
    id: "ae-ensaio-de-acao",
    term: "Ensaio de ação",
    expansion: "dry run",
    definition:
      "Execução que percorre o mesmo código da ação e para antes de gravar, dizendo o que faria. Serve para a proposta que a pessoa lê. Um caminho separado só para o ensaio acaba descrevendo outra coisa.",
    topicIds: ["ae-ferramenta-para-quem-erra", "ae-aprovacao-que-protege"],
    seeAlso: ["ae-proposta-congelada"],
  },
  {
    id: "ae-erro-proibido",
    term: "Erro proibido",
    definition:
      "Falha que não entra em média, como mostrar o dado de um cliente a outro. Um único caso reprova a versão ou abre um incidente. Não ter aparecido em quarenta casos não basta: a barreira precisa estar no código.",
    topicIds: ["ae-requisito-que-reprova", "ae-portao-antes-do-merge"],
    seeAlso: ["ae-portao", "ae-piso-por-fatia"],
  },
  {
    id: "ae-escrita-dupla",
    term: "Escrita dupla",
    definition:
      "Período em que toda mudança vai para o índice velho e para o novo. Liga-se antes de preencher o passado, para não deixar buraco, e continua depois da virada, porque é ela que permite voltar.",
    topicIds: ["ae-trocar-o-indice-sem-parar"],
    seeAlso: ["ae-virada-de-indice", "ae-ponteiro-de-versao"],
  },
  {
    id: "ae-estado-desconhecido",
    term: "Estado desconhecido",
    definition:
      "Situação de uma ação cujo prazo estourou sem resposta: pode ter acontecido ou não. Não é falha, então não se repete às cegas. Consulta-se o outro lado e, se não houver como, uma pessoa decide.",
    topicIds: ["ae-efeito-uma-vez-so", "ae-ferramenta-para-quem-erra"],
    seeAlso: ["ae-chave-de-idempotencia", "ae-compensacao"],
  },
  {
    id: "ae-estoque-de-erro",
    term: "Estoque de erro",
    expansion: "error budget",
    definition:
      "Quantas respostas ruins ainda cabem no mês sem quebrar a meta. Com 30 mil respostas e meta de 99%, são 300. Sobrando, dá para arriscar uma troca; acabou, só entra correção.",
    topicIds: ["ae-metas-e-alertas"],
    seeAlso: ["ae-ritmo-de-consumo", "ae-alerta-por-ritmo"],
  },
  {
    id: "ae-execucao-duravel",
    term: "Execução durável",
    expansion: "durable execution",
    definition:
      "Jeito de rodar um processo longo de modo que outro computador continue do último passo gravado depois de uma queda. Pode ser tabela sua, biblioteca sobre o banco ou serviço próprio, conforme a quantidade de equipes e o tempo de espera.",
    topicIds: ["ae-agente-que-sobrevive-a-queda"],
    seeAlso: ["ae-diario-de-passos", "ae-posse"],
  },
  {
    id: "ae-fatia",
    term: "Fatia",
    expansion: "slice",
    definition:
      "Parte dos casos vista em separado: um assunto, um canal, um jeito de escrever. A média pode subir enquanto todas as fatias caem, se a mistura mudou. Nunca mostre a nota de uma fatia sem a quantidade.",
    topicIds: ["ae-fatias-e-grupos", "ae-analise-de-erros"],
    seeAlso: ["ae-piso-por-fatia", "ae-intervalo-de-confianca"],
  },
  {
    id: "ae-ficha-do-sistema",
    term: "Ficha do sistema",
    definition:
      "Uma página, para quem não programa, que diz para que o sistema serve, onde não deve ser usado, quanto acerta em cada grupo, que dado guarda e quem responde por ele. Muda junto com o pacote.",
    topicIds: ["ae-combinar-com-produto-e-juridico", "ae-portfolio-que-mostra-operacao"],
    seeAlso: ["ae-taxa-com-condicao", "ae-registro-de-decisao"],
  },
  {
    id: "ae-fila-justa",
    term: "Fila justa",
    expansion: "fair queueing",
    definition:
      "Atendimento em rodízio entre clientes, com uma fila para cada um. Quem despeja cinco mil pedidos espera por si mesmo. Conte tokens no rodízio, porque uma mensagem longa ocupa a vaga de várias curtas.",
    topicIds: ["ae-limites-e-filas-justas"],
    seeAlso: ["ae-balde-de-fichas", "ae-reserva-de-tokens"],
  },
  {
    id: "ae-freio-automatico",
    term: "Freio automático",
    definition:
      "Condição que faz a publicação voltar sem reunião: erro proibido no ar, custo por conversa em dobro, recusa acima do piso. Poucos freios e com folga; o que dispara à toa logo é desligado por alguém.",
    topicIds: ["ae-publicar-aos-poucos"],
    seeAlso: ["ae-canario", "ae-volta"],
  },
  {
    id: "ae-gabarito",
    term: "Gabarito",
    definition:
      "A resposta combinada como certa para cada caso, com quem decidiu e por quê. Também erra: parte das reprovações do começo é culpa dele. Quando a política muda, o gabarito vence e precisa de revisão.",
    topicIds: ["ae-rotular-em-dupla", "ae-conjunto-de-casos"],
    seeAlso: ["ae-guia-de-rotulo", "ae-kappa-de-cohen", "ae-conjunto-guardado"],
  },
  {
    id: "ae-guia-de-rotulo",
    term: "Guia de rótulo",
    definition:
      "Página que diz, para cada resposta possível, o que ela significa, com exemplos e um contraexemplo. Muda a cada discordância mal resolvida. Um bom guia funciona com alguém que nunca conversou com você.",
    topicIds: ["ae-rotular-em-dupla"],
    seeAlso: ["ae-gabarito", "ae-kappa-de-cohen", "ae-rotulagem-as-cegas"],
  },
  {
    id: "ae-gvisor",
    term: "gVisor",
    definition:
      "Camada que põe um núcleo próprio, em espaço de usuário, entre o contêiner e o sistema da máquina. Fecha mais que o contêiner comum e cobra em desempenho e compatibilidade. No Docker, entra como outro modo de execução, o `runsc`.",
    topicIds: ["ae-caixa-fechada-para-codigo"],
    seeAlso: ["ae-caixa-fechada", "ae-microvm"],
  },
  {
    id: "ae-hmac",
    term: "HMAC",
    expansion: "hash-based message authentication code",
    definition:
      "Resumo criptográfico calculado com uma chave secreta. Troca um CPF por um código estável sem que se possa testar todas as combinações, desde que a chave fique longe do registro. Um resumo sem chave não oferece isso.",
    topicIds: ["ae-registro-sem-vazamento"],
    seeAlso: ["ae-mascaramento"],
  },
  {
    id: "ae-identidade-de-carga",
    term: "Identidade de carga",
    expansion: "workload identity",
    definition:
      "Forma de um serviço provar quem é pelo lugar em que roda, e não por uma senha guardada. Recebe um documento curto, renovado sozinho. O SPIFFE padroniza esse documento com o nome de SVID.",
    topicIds: ["ae-em-nome-de-quem"],
    seeAlso: ["ae-troca-de-token"],
  },
  {
    id: "ae-incidente-de-qualidade",
    term: "Incidente de qualidade",
    definition:
      "Situação em que o serviço está de pé e as respostas estão erradas a ponto de prejudicar alguém. Os painéis de servidor ficam verdes. Precisa de critério escrito antes, senão a discussão sobre o nome toma a primeira hora.",
    topicIds: ["ae-incidente-com-modelo"],
    seeAlso: ["ae-modo-reduzido", "ae-volta", "ae-erro-proibido"],
  },
  {
    id: "ae-injecao-de-prompt",
    term: "Injeção de prompt",
    expansion: "prompt injection",
    definition:
      "Texto de fora que consegue dar ordem ao modelo. Aqui se parte do princípio de que um dia vai funcionar, e o trabalho é deixar pouco a ganhar: alçada menor, leitor sem ferramenta e saída só para destino conhecido.",
    topicIds: ["ae-conter-a-injecao", "ae-filtros-e-seus-furos"],
    seeAlso: ["ae-origem-marcada", "ae-alcada", "ae-destino-permitido"],
  },
  {
    id: "ae-intervalo-de-confianca",
    term: "Intervalo de confiança",
    definition:
      "Faixa de valores compatíveis com a amostra que você viu. Escreva sempre ao lado da taxa: 45 certas em 50 quer dizer algo entre uns 79% e 96%. Se a faixa da diferença inclui o zero, pode ser sorte.",
    topicIds: ["ae-comparar-versoes", "ae-metas-e-alertas"],
    seeAlso: ["ae-reamostragem", "ae-intervalo-de-wilson"],
  },
  {
    id: "ae-intervalo-de-wilson",
    term: "Intervalo de Wilson",
    definition:
      "Fórmula de margem para taxa, como acertos sobre total. Comporta-se bem com poucos casos e perto de 0% ou 100%, situações comuns quando se lê amostra de conversa. Cabe em poucas linhas de Python.",
    topicIds: ["ae-metas-e-alertas"],
    seeAlso: ["ae-intervalo-de-confianca", "ae-amostra-sorteada"],
  },
  {
    id: "ae-iso-iec-42001",
    term: "ISO/IEC 42001",
    definition:
      "Norma internacional de sistema de gestão de IA, que uma empresa escolhe adotar e uma auditoria confere. Não é lei. Pede processo e evidência, e o que você gera por teste a cada versão entra nessa evidência.",
    topicIds: ["ae-norma-virando-tarefa"],
    seeAlso: ["ae-ai-act", "ae-nist-ai-rmf"],
  },
  {
    id: "ae-jsonl",
    term: "JSONL",
    expansion: "JSON Lines",
    definition:
      "Arquivo com um registro JSON por linha. Cresce por acréscimo e se lê aos pedaços, e o defeito fica preso à linha em que aconteceu. É o formato comum de registro de chamada, de casos e de lote.",
    topicIds: ["ae-python-arquivos-e-formatos", "ae-lotes-de-milhares"],
    seeAlso: ["ae-conta-que-fecha"],
  },
  {
    id: "ae-juiz-calibrado",
    term: "Juiz calibrado",
    expansion: "LLM as a judge",
    definition:
      "Modelo que dá nota a respostas e cujo erro é conhecido nos dois lados: quanto acerta nas boas e quanto nas ruins, contra rótulos de gente. Trocar o modelo ou o texto dele troca a régua, e as notas antigas deixam de se comparar.",
    topicIds: ["ae-juiz-calibrado"],
    seeAlso: ["ae-avaliador", "ae-kappa-de-cohen", "ae-intervalo-de-confianca"],
  },
  {
    id: "ae-juncao-que-multiplica",
    term: "Junção que multiplica",
    expansion: "fan-out",
    definition:
      "Repetição de linhas que acontece ao juntar uma tabela que tem mais de um registro por chave. A soma infla sem erro nenhum. Compare o total antes e depois, e resuma para uma linha por chave antes de juntar.",
    topicIds: ["ae-sql-para-investigar-chamadas", "ae-perguntas-ao-banco"],
    seeAlso: ["ae-conta-que-fecha"],
  },
  {
    id: "ae-kappa-de-cohen",
    term: "Kappa de Cohen",
    definition:
      "Medida de concordância entre duas pessoas que desconta o que o acaso daria. Com classe rara, 90 iguais em 100 podem render um kappa baixo. Leve a tabela de quatro casas junto, porque o número sozinho não diz onde se discorda.",
    topicIds: ["ae-rotular-em-dupla"],
    seeAlso: ["ae-gabarito", "ae-guia-de-rotulo", "ae-rotulagem-as-cegas"],
  },
  {
    id: "ae-last-event-id",
    term: "Last-Event-ID",
    definition:
      "Cabeçalho que o `EventSource` do navegador envia sozinho ao reconectar, com o número do último evento recebido; com `fetch`, quem manda é o seu código. Só permite continuar se a geração existir fora da conexão, gravada em algum lugar.",
    topicIds: ["ae-streaming-de-ponta-a-ponta"],
    seeAlso: ["ae-sse"],
  },
  {
    id: "ae-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados",
    definition:
      "Do lado de quem programa, a lei brasileira de dados pessoais vira três funções por lugar onde o dado mora (mostrar, corrigir e apagar), uma finalidade por uso e registro suficiente para explicar uma decisão. A hipótese legal quem escolhe é o jurídico.",
    topicIds: ["ae-privacidade-no-desenho", "ae-norma-virando-tarefa"],
    seeAlso: ["ae-controlador", "ae-ripd", "ae-revisao-de-decisao-automatizada"],
  },
  {
    id: "ae-limiar",
    term: "Limiar",
    expansion: "threshold",
    definition:
      "Valor a partir do qual o sistema age: avisa, responde, aceita um trecho. Sai do custo de cada erro e de casos rotulados, não do meio da escala. Anote de onde veio, senão vira um número que ninguém tem coragem de mexer.",
    topicIds: ["ae-metrica-pelo-custo-do-erro", "ae-busca-minima-que-responde"],
    seeAlso: ["ae-perda-esperada", "ae-cache-por-semelhanca"],
  },
  {
    id: "ae-linha-de-base",
    term: "Linha de base",
    expansion: "baseline",
    definition:
      "O que já resolve sem o modelo escolhido: responder sempre o mais comum, uma regra, a pessoa que faz hoje. O ganho é a diferença para o melhor deles. Fica no placar para sempre, porque os casos mudam com o tempo.",
    topicIds: ["ae-linha-de-base"],
    seeAlso: ["ae-base-bem-instruida", "ae-quadro-do-que-mudou"],
  },
  {
    id: "ae-linhagem",
    term: "Linhagem",
    expansion: "lineage",
    definition:
      "Registro de onde veio cada exemplo ou peça, sob que regra entrou, quem conferiu e em que treino foi usado. É o que permite retirar uma pessoa do conjunto sem recomeçar do zero.",
    topicIds: ["ae-dados-de-ajuste-com-linhagem", "ae-origem-das-pecas"],
    seeAlso: ["ae-cyclonedx", "ae-conjunto-guardado"],
  },
  {
    id: "ae-llmops",
    term: "LLMOps",
    expansion: "large language model operations",
    definition:
      "Nome de mercado para operar sistemas com modelo de linguagem: versão, avaliação, rastro, custo e incidente. Parece com a operação de qualquer serviço, com um acréscimo difícil: a resposta pode estar errada com tudo de pé.",
    topicIds: ["ae-metas-e-alertas", "ae-pacote-de-comportamento"],
    seeAlso: ["ae-pacote-de-comportamento", "ae-incidente-de-qualidade"],
  },
  {
    id: "ae-lote",
    term: "Lote",
    expansion: "batch",
    definition:
      "Conjunto grande de pedidos enviado de uma vez, sem ninguém esperando na tela. O resultado volta fora de ordem e às vezes incompleto, por isso cada item leva um nome seu. Anote o número do lote assim que o fornecedor o devolve, para não pagar de novo se o programa cair.",
    topicIds: ["ae-lotes-de-milhares"],
    seeAlso: ["ae-ponto-de-retomada", "ae-conta-que-fecha"],
  },
  {
    id: "ae-mala-de-saida",
    term: "Mala de saída",
    definition:
      "Tudo que você leva se precisar deixar um fornecedor: o conjunto de casos, os textos e formatos enviados ao modelo, o histórico de uso e outro modelo já testado. O que só existe no painel dele fica para trás.",
    topicIds: ["ae-alugar-ou-hospedar"],
    seeAlso: ["ae-registro-de-decisao", "ae-plano-b"],
  },
  {
    id: "ae-mascaramento",
    term: "Mascaramento",
    definition:
      "Troca do dado pessoal por marcador antes de o texto ser gravado ou enviado. Esconder na tela não conta, porque o dado já está no disco. Meça os dois erros: o que passou e o que foi apagado sem precisar.",
    topicIds: ["ae-registro-sem-vazamento"],
    seeAlso: ["ae-hmac", "ae-cliente-isca"],
  },
  {
    id: "ae-mcp",
    term: "MCP",
    expansion: "Model Context Protocol",
    definition:
      "Protocolo aberto que liga agentes a ferramentas e dados. Na operação, um servidor MCP é uma dependência que também conversa com o modelo: fixe a versão, compare a definição a cada conexão e nunca repasse a ele um token que não foi emitido para ele.",
    topicIds: ["ae-catalogo-de-ferramentas", "ae-em-nome-de-quem"],
    seeAlso: ["ae-catalogo-de-ferramentas", "ae-troca-de-token"],
  },
  {
    id: "ae-memoria-de-contexto",
    term: "Memória de contexto",
    expansion: "cache KV",
    definition:
      "Parte da memória da GPU ocupada pelo texto das conversas abertas. É a sobra depois do peso do modelo que diz quantas cabem ao mesmo tempo. Fila subindo com ela cheia pede menos texto ou outra placa.",
    topicIds: ["ae-gpu-na-conta", "ae-servir-modelo-aberto"],
    seeAlso: ["ae-vazao-dentro-da-meta", "ae-vllm", "ae-quantizacao-dos-pesos"],
  },
  {
    id: "ae-microvm",
    term: "microVM",
    definition:
      "Máquina virtual pequena, que sobe depressa e dá a cada tarefa um núcleo próprio, como as do Firecracker. É o degrau para quando pessoas de empresas diferentes mandam código para a mesma máquina.",
    topicIds: ["ae-caixa-fechada-para-codigo"],
    seeAlso: ["ae-caixa-fechada", "ae-gvisor"],
  },
  {
    id: "ae-modelo-simulado",
    term: "Modelo simulado",
    definition:
      "Função sua que finge ser o fornecedor: responde, demora, corta, recusa e estraga o JSON quando você manda, sempre igual com a mesma semente. Permite testar o dia ruim sem rede, sem chave e sem gasto.",
    topicIds: ["ae-oficina-com-modelo-simulado", "ae-testes-do-que-e-seu"],
    seeAlso: ["ae-duble-de-teste", "ae-semente", "ae-roteiro-de-falhas"],
  },
  {
    id: "ae-modo-reduzido",
    term: "Modo reduzido",
    expansion: "graceful degradation",
    definition:
      "O que o sistema entrega quando não há modelo nenhum: a mensagem fica guardada, a triagem cai na regra simples e a tela diz isso sem enfeite. Decide-se por função, antes do dia da queda.",
    topicIds: ["ae-plano-b-ensaiado", "ae-incidente-com-modelo"],
    seeAlso: ["ae-disjuntor", "ae-plano-b", "ae-linha-de-base"],
  },
  {
    id: "ae-motivo-de-parada",
    term: "Motivo de parada",
    expansion: "stop reason",
    definition:
      "Campo da resposta que diz por que o modelo parou: terminou, bateu no teto, recusou, pediu ferramenta. Lê-se antes do texto. Traduza para uma lista curta sua, em que o desconhecido vira `outro` e nunca passa por sucesso.",
    topicIds: ["ae-uma-porta-para-o-modelo", "ae-saida-que-nao-serve"],
    seeAlso: ["ae-corte", "ae-recusa", "ae-porta-do-modelo"],
  },
  {
    id: "ae-mundo-simulado",
    term: "Mundo simulado",
    definition:
      "Sistema de mentira que guarda estado, para testar um agente sem risco. A nota vem da comparação das tabelas antes e depois, inclusive do que não podia mudar. O texto em que o agente conta o que fez não vale como prova.",
    topicIds: ["ae-mundo-simulado"],
    seeAlso: ["ae-roteiro-de-falhas", "ae-modelo-simulado", "ae-estado-desconhecido"],
  },
  {
    id: "ae-nist-ai-rmf",
    term: "NIST AI RMF",
    expansion: "AI Risk Management Framework",
    definition:
      "Guia voluntário do instituto de padrões dos Estados Unidos para gerir risco de IA. Ajuda a organizar perguntas e responsabilidades. Não obriga ninguém e não substitui conferir a lei do lugar em que o sistema é usado.",
    topicIds: ["ae-norma-virando-tarefa"],
    seeAlso: ["ae-iso-iec-42001", "ae-ai-act"],
  },
  {
    id: "ae-opentelemetry",
    term: "OpenTelemetry",
    definition:
      "Padrão aberto para gerar e enviar rastros, medidas e registros sem prender o código a uma ferramenta. Os nomes de atributo para IA ainda mudam: deixe todos num arquivo só do seu projeto.",
    topicIds: ["ae-rastro-que-explica"],
    seeAlso: ["ae-rastro", "ae-span", "ae-coletor"],
  },
  {
    id: "ae-orcamento-de-latencia",
    term: "Orçamento de latência",
    definition:
      "Divisão da espera prometida entre as etapas, cada uma com número e dono. Mostra qual caminho segura a resposta. Acelerar uma etapa que corre ao lado de outra mais lenta não muda o total.",
    topicIds: ["ae-orcamento-de-latencia", "ae-voz-em-tempo-real"],
    seeAlso: ["ae-cauda-lenta", "ae-percentil-95", "ae-turno"],
  },
  {
    id: "ae-orcamento-de-tentativas",
    term: "Orçamento de tentativas",
    expansion: "retry budget",
    definition:
      "Teto de repetições para o serviço inteiro, por exemplo 10 a cada 100 pedidos. Quando estoura, a falha sobe na hora. Sem ele, a repetição multiplica o tráfego justamente quando o fornecedor está sem fôlego.",
    topicIds: ["ae-repetir-com-juizo"],
    seeAlso: ["ae-disjuntor", "ae-retry-after"],
  },
  {
    id: "ae-origem-marcada",
    term: "Origem marcada",
    definition:
      "Etiqueta posta pelo código em cada pedaço de contexto, dizendo se veio da casa, da pessoa logada ou de fora. A menor confiança presente limita o que a conversa pode fazer dali em diante.",
    topicIds: ["ae-conter-a-injecao"],
    seeAlso: ["ae-injecao-de-prompt", "ae-alcada"],
  },
  {
    id: "ae-pacote-de-comportamento",
    term: "Pacote de comportamento",
    definition:
      "Conjunto fechado de tudo que muda a resposta: instrução, modelo, parâmetros, esquema, ferramentas, índice e limiares, com um número só. Publicado, não se edita. A resposta gravada com ele pode ser refeita meses depois.",
    topicIds: ["ae-pacote-de-comportamento"],
    seeAlso: ["ae-ponteiro-de-versao", "ae-volta", "ae-diario-de-mudancas"],
  },
  {
    id: "ae-partida-fria",
    term: "Partida fria",
    expansion: "cold start",
    definition:
      "Tempo entre pedir uma cópia nova do servidor de modelo e ela atender. Costuma ser de minutos, porque há imagem e peso para baixar. Multiplique pela chegada de pedidos para saber quantos vão esperar.",
    topicIds: ["ae-gpu-na-conta"],
    seeAlso: ["ae-vazao-dentro-da-meta"],
  },
  {
    id: "ae-percentil-95",
    term: "Percentil 95",
    expansion: "p95",
    definition:
      "Demora que 95 em cada 100 chamadas não ultrapassam. Não se tira média de percentis de servidores ou dias diferentes: junte as contagens e calcule de novo. Compare respostas de tamanho parecido.",
    topicIds: ["ae-python-primeiros-registros", "ae-orcamento-de-latencia"],
    seeAlso: ["ae-cauda-lenta", "ae-orcamento-de-latencia"],
  },
  {
    id: "ae-perda-esperada",
    term: "Perda esperada",
    definition:
      "Soma do estrago dos erros, em minutos ou dinheiro: quantos alarmes falsos vezes o custo de cada um, mais quantos casos perdidos vezes o custo deles. Compara sistemas melhor que a taxa de acerto quando um erro dói mais.",
    topicIds: ["ae-metrica-pelo-custo-do-erro"],
    seeAlso: ["ae-limiar", "ae-erro-proibido"],
  },
  {
    id: "ae-pickle",
    term: "pickle",
    definition:
      "Formato do Python que guarda objetos e pode executar código ao ser aberto. Peso de modelo baixado nesse formato é programa de desconhecido. Prefira `safetensors` e desconfie de quem pede para confiar no código remoto.",
    topicIds: ["ae-origem-das-pecas"],
    seeAlso: ["ae-safetensors"],
  },
  {
    id: "ae-piso-por-fatia",
    term: "Piso por fatia",
    definition:
      "Nota mínima que cada parte precisa cumprir, combinada antes de ver o resultado. Impede que uma melhora grande em entrega pague por uma queda em cobrança. Vale só para fatia com casos suficientes.",
    topicIds: ["ae-fatias-e-grupos", "ae-portao-antes-do-merge"],
    seeAlso: ["ae-fatia", "ae-portao"],
  },
  {
    id: "ae-plano-b",
    term: "Plano B",
    definition:
      "Segundo modelo pronto para assumir, com instrução própria, cota conferida e nota nos mesmos casos, com data. Sem ensaio, é só uma frase no documento. A aprovação vence quando a instrução principal muda.",
    topicIds: ["ae-plano-b-ensaiado"],
    seeAlso: ["ae-disjuntor", "ae-modo-reduzido", "ae-mala-de-saida"],
  },
  {
    id: "ae-politica-por-linha",
    term: "Política por linha",
    expansion: "row-level security",
    definition:
      "Regra do PostgreSQL que filtra linhas conforme quem consulta, mesmo quando o programador esquece o `WHERE`. Não vale para superusuário, para o dono da tabela, por padrão, nem através de visão comum, que usa os direitos de quem a criou. Um teste com papel comum confere.",
    topicIds: ["ae-permissao-por-documento", "ae-conversas-no-banco"],
    seeAlso: ["ae-trecho-de-busca", "ae-vigencia"],
  },
  {
    id: "ae-ponteiro-de-versao",
    term: "Ponteiro de versão",
    definition:
      "Linha de configuração que diz qual versão vale agora. Publicar e voltar viram a troca dessa linha, em segundos. Num índice de busca, ele guarda um par: o índice e o modelo que transforma a pergunta em vetor.",
    topicIds: ["ae-pacote-de-comportamento", "ae-trocar-o-indice-sem-parar"],
    seeAlso: ["ae-virada-de-indice", "ae-volta"],
  },
  {
    id: "ae-ponto-de-retomada",
    term: "Ponto de retomada",
    expansion: "checkpoint",
    definition:
      "Marca gravada que permite continuar depois de uma queda sem refazer o que já foi pago. Numa bancada, é a chave de rodada, caso e tentativa. Prova-se encerrando o processo no meio e contando as chamadas.",
    topicIds: ["ae-bancada-de-avaliacao", "ae-lotes-de-milhares"],
    seeAlso: ["ae-lote", "ae-diario-de-passos"],
  },
  {
    id: "ae-porta-do-modelo",
    term: "Porta do modelo",
    expansion: "gateway",
    definition:
      "Único módulo que conhece o fornecedor. Recebe um pedido e devolve uma resposta no vocabulário do seu sistema, com erro traduzido pelo que se pode fazer. Facilita a troca; não garante que o novo modelo se comporte igual.",
    topicIds: ["ae-uma-porta-para-o-modelo", "ae-trocar-de-modelo"],
    seeAlso: ["ae-motivo-de-parada", "ae-duble-de-teste"],
  },
  {
    id: "ae-portao",
    term: "Portão",
    expansion: "gate",
    definition:
      "Avaliação que roda no pedido de revisão e pode impedir a entrada. Barra o que é fato, como caso proibido, e só avisa sobre tendência. Se reprova mudança inocente toda semana, as pessoas aprendem a ignorá-lo.",
    topicIds: ["ae-portao-antes-do-merge"],
    seeAlso: ["ae-caso-instavel", "ae-piso-por-fatia", "ae-erro-proibido"],
  },
  {
    id: "ae-posse",
    term: "Posse",
    expansion: "lease",
    definition:
      "Direito temporário de trabalhar num item, com hora para vencer. Se o processo morre, outro assume. Um número crescente a cada troca impede que o atrasado, que só parecia morto, grave por cima do novo dono.",
    topicIds: ["ae-trabalho-longo-em-fila", "ae-agente-que-sobrevive-a-queda"],
    seeAlso: ["ae-skip-locked", "ae-diario-de-passos"],
  },
  {
    id: "ae-problem-details",
    term: "Problem Details",
    definition:
      "Formato de erro em JSON da RFC 9457. O programa do outro lado decide pelo `type`, um endereço que não muda; o texto é para gente ler. Mensagem crua do fornecedor do modelo não entra nele.",
    topicIds: ["ae-servico-http-em-python"],
    seeAlso: ["ae-retry-after"],
  },
  {
    id: "ae-proposta-congelada",
    term: "Proposta congelada",
    definition:
      "Pedido de aprovação gravado com todos os argumentos, um resumo deles, o estado que foi lido e um prazo. O executor lê daqui, não do que o modelo mandar depois. Mudou qualquer coisa, o sim não vale mais.",
    topicIds: ["ae-aprovacao-que-protege"],
    seeAlso: ["ae-alcada", "ae-ensaio-de-acao"],
  },
  {
    id: "ae-protocol",
    term: "Protocol",
    definition:
      "Recurso do Python que descreve o que uma peça precisa saber fazer, sem exigir herança. É por ele que o fornecedor real, a reserva e o simulado cabem no mesmo lugar do código.",
    topicIds: ["ae-python-tipos-e-modulos", "ae-uma-porta-para-o-modelo"],
    seeAlso: ["ae-porta-do-modelo", "ae-verificador-de-tipos"],
  },
  {
    id: "ae-pydantic",
    term: "Pydantic",
    definition:
      'Biblioteca Python que confere tipo e valor na entrada e na saída e gera o esquema a partir da classe. Por padrão converte `"12"` em 12 sem avisar; o modo estrito recusa, e às vezes é a recusa que interessa.',
    topicIds: ["ae-contrato-de-saida", "ae-servico-http-em-python"],
    seeAlso: ["ae-contrato-de-saida"],
  },
  {
    id: "ae-quadro-do-que-mudou",
    term: "Quadro do que mudou",
    definition:
      "Lista dos casos que trocaram de resultado entre duas versões, com as duas saídas lado a lado. Os que ficaram iguais não dizem qual é melhor. Leia primeiro os que pioraram.",
    topicIds: ["ae-bancada-de-avaliacao", "ae-comparar-versoes"],
    seeAlso: ["ae-bancada-de-avaliacao", "ae-reamostragem"],
  },
  {
    id: "ae-quantizacao-dos-pesos",
    term: "Quantização dos pesos",
    definition:
      "Guardar o modelo com menos bits por número, por exemplo 4 em vez de 16. Libera memória para mais conversas ao mesmo tempo. O que se perde em acerto depende da tarefa, então ela passa pelos seus casos como qualquer versão.",
    topicIds: ["ae-gpu-na-conta", "ae-servir-modelo-aberto"],
    seeAlso: ["ae-memoria-de-contexto"],
  },
  {
    id: "ae-quarentena",
    term: "Quarentena",
    definition:
      "Lugar de espera com dono e data de saída. Vale para o caso instável, que segue rodando sem barrar ninguém, e para o documento estranho, que não entra na busca até alguém olhar. Sem prazo, é esquecimento.",
    topicIds: ["ae-portao-antes-do-merge", "ae-ingestao-todo-dia"],
    seeAlso: ["ae-caso-instavel", "ae-vigencia"],
  },
  {
    id: "ae-rastro",
    term: "Rastro",
    expansion: "trace",
    definition:
      "Árvore com tudo que um pedido fez, da rota ao trabalhador, com tempo e versão de cada peça. Só explica uma resposta se atravessar a fila e guardar qual instrução, índice e modelo estavam valendo.",
    topicIds: ["ae-rastro-que-explica", "ae-depurar-uma-resposta"],
    seeAlso: ["ae-span", "ae-opentelemetry", "ae-coletor"],
  },
  {
    id: "ae-reamostragem",
    term: "Reamostragem",
    expansion: "bootstrap",
    definition:
      "Sortear os próprios casos, com reposição, milhares de vezes e recalcular a diferença em cada sorteio. A faixa dos resultados mostra o quanto a sorte explicaria. Se os casos vêm em grupos, sorteie o grupo inteiro.",
    topicIds: ["ae-comparar-versoes"],
    seeAlso: ["ae-intervalo-de-confianca", "ae-quadro-do-que-mudou"],
  },
  {
    id: "ae-recusa",
    term: "Recusa",
    expansion: "refusal",
    definition:
      "Negativa do modelo ou de um filtro do fornecedor. Chega como sucesso no HTTP e aparece no motivo de parada. Repetir igual costuma dar outra recusa; o caminho é uma alternativa decidida antes ou uma pessoa.",
    topicIds: ["ae-saida-que-nao-serve", "ae-modelo-como-dependencia"],
    seeAlso: ["ae-motivo-de-parada", "ae-corte"],
  },
  {
    id: "ae-registro-de-decisao",
    term: "Registro de decisão",
    expansion: "ADR",
    definition:
      "Uma página com a escolha, as opções descartadas, o número que as descartou e o que faria rever. Aqui leva data de vencimento, porque preço, modelo e volume mudam.",
    topicIds: ["ae-alugar-ou-hospedar", "ae-desenho-de-sistema-no-quadro"],
    seeAlso: ["ae-mala-de-saida", "ae-ficha-do-sistema"],
  },
  {
    id: "ae-reserva-de-tokens",
    term: "Reserva de tokens",
    definition:
      "Retirada antecipada do saldo: entrada contada mais saída estimada. No fim, devolve-se a sobra. Impede que várias chamadas simultâneas olhem o mesmo saldo e todas achem que cabem.",
    topicIds: ["ae-limites-e-filas-justas"],
    seeAlso: ["ae-balde-de-fichas", "ae-fila-justa"],
  },
  {
    id: "ae-retry-after",
    term: "Retry-After",
    definition:
      "Cabeçalho que diz quanto esperar antes de tentar outra vez. Se passa do seu prazo, desista logo. Um 429 que chega sem ele merece desconfiança: talvez o problema seja o limite de gasto da conta, e esperar não adianta.",
    topicIds: ["ae-repetir-com-juizo", "ae-limites-e-filas-justas"],
    seeAlso: ["ae-orcamento-de-tentativas", "ae-balde-de-fichas"],
  },
  {
    id: "ae-revisao-de-decisao-automatizada",
    term: "Revisão de decisão automatizada",
    definition:
      "Direito que a LGPD dá a quem foi afetado por decisão tomada só por máquina. A lei não exige que a revisão seja feita por pessoa. No sistema, pede entrada, versão e critério guardados; levar o caso a alguém com poder de mudar é boa escolha sua.",
    topicIds: ["ae-privacidade-no-desenho"],
    seeAlso: ["ae-lgpd", "ae-ripd"],
  },
  {
    id: "ae-ripd",
    term: "RIPD",
    expansion: "relatório de impacto à proteção de dados pessoais",
    definition:
      "Documento do controlador que descreve o tratamento, o risco e as salvaguardas. Quem constrói fornece a matéria-prima: por onde o dado passa, por quanto tempo fica e o que o protege.",
    topicIds: ["ae-privacidade-no-desenho"],
    seeAlso: ["ae-controlador", "ae-lgpd"],
  },
  {
    id: "ae-ritmo-de-consumo",
    term: "Ritmo de consumo",
    expansion: "burn rate",
    definition:
      "Velocidade com que o estoque de erro está acabando. Ritmo 1 gasta tudo exatamente no fim do período. Os números de quem mede disponibilidade não servem direto para uma meta de qualidade mais frouxa.",
    topicIds: ["ae-metas-e-alertas"],
    seeAlso: ["ae-estoque-de-erro", "ae-alerta-por-ritmo"],
  },
  {
    id: "ae-roteador-de-modelos",
    term: "Roteador de modelos",
    definition:
      "Parte do código que escolhe qual modelo atende cada pedido. Só vale se a economia, já descontado o que a escolha custa, aparecer nos seus casos sem derrubar nenhum assunto. Precisa desligar por configuração.",
    topicIds: ["ae-roteador-que-se-paga"],
    seeAlso: ["ae-custo-por-tarefa-resolvida", "ae-fatia"],
  },
  {
    id: "ae-roteiro-de-falhas",
    term: "Roteiro de falhas",
    definition:
      "Lista, escrita no próprio caso de teste, do que vai dar errado e quando: demora, erro, ação feita sem resposta. Ao contrário do sorteio, repete exatamente a situação que você quer provar.",
    topicIds: ["ae-mundo-simulado", "ae-repetir-com-juizo"],
    seeAlso: ["ae-modelo-simulado", "ae-mundo-simulado"],
  },
  {
    id: "ae-rotulagem-as-cegas",
    term: "Rotulagem às cegas",
    definition:
      "Cada pessoa marca sozinha, sem acesso ao que a colega ou o modelo respondeu. Quem vê a sugestão primeiro tende a aceitá-la, e aí a concordância mede obediência, não clareza.",
    topicIds: ["ae-rotular-em-dupla", "ae-juiz-calibrado"],
    seeAlso: ["ae-guia-de-rotulo", "ae-kappa-de-cohen"],
  },
  {
    id: "ae-safetensors",
    term: "safetensors",
    definition:
      "Formato de arquivo que guarda só os números do modelo, sem código para executar ao abrir. Escolher esse formato fecha uma porta; saber quem publicou o arquivo e fixar a versão continua sendo com você.",
    topicIds: ["ae-origem-das-pecas", "ae-servir-modelo-aberto"],
    seeAlso: ["ae-pickle", "ae-cyclonedx"],
  },
  {
    id: "ae-semaforo",
    term: "Semáforo",
    expansion: "semaphore",
    definition:
      "Contador que limita quantas chamadas ficam abertas ao mesmo tempo. O prazo de cada chamada começa depois de passar por ele. Se começar antes, a espera na fila come o tempo da resposta.",
    topicIds: ["ae-python-espera-simultanea"],
    seeAlso: ["ae-asyncio", "ae-taskgroup"],
  },
  {
    id: "ae-semente",
    term: "Semente",
    expansion: "seed",
    definition:
      "Número que faz um sorteio sair igual toda vez. Põe a falha de ontem de volta na tela hoje. Guarde-a junto do resultado; sem ela, um relatório sorteado não pode ser refeito.",
    topicIds: ["ae-oficina-com-modelo-simulado", "ae-comparar-versoes"],
    seeAlso: ["ae-modelo-simulado", "ae-reamostragem"],
  },
  {
    id: "ae-sinal-antecipado",
    term: "Sinal antecipado",
    definition:
      "Medida que o código conta na hora e que costuma subir antes da reclamação: busca vazia, recusa, corte, cliente repetindo a pergunta. Confira nos seus incidentes passados se ela de fato subiu antes.",
    topicIds: ["ae-metas-e-alertas", "ae-qualidade-com-trafego-real"],
    seeAlso: ["ae-alerta-por-ritmo", "ae-caso-sentinela"],
  },
  {
    id: "ae-skip-locked",
    term: "SKIP LOCKED",
    definition:
      "Opção do PostgreSQL que pula linhas já travadas por outro processo. A trava some no fim da transação: marque a posse no mesmo comando, com `UPDATE ... RETURNING`. Assim uma tabela comum serve de fila e cada trabalhador pega um item diferente.",
    topicIds: ["ae-trabalho-longo-em-fila"],
    seeAlso: ["ae-posse", "ae-trabalho-em-fila"],
  },
  {
    id: "ae-sombra",
    term: "Sombra",
    expansion: "shadow",
    definition:
      "Versão nova que recebe cópia do tráfego e responde sem ninguém ver. Mostra demora, custo, formato e recusa com texto real. Toda ferramenta com efeito precisa estar amarrada, e um teste conta zero ações.",
    topicIds: ["ae-publicar-aos-poucos"],
    seeAlso: ["ae-canario", "ae-pacote-de-comportamento"],
  },
  {
    id: "ae-span",
    term: "Span",
    expansion: "trecho de rastro",
    definition:
      "Um pedaço de trabalho dentro do rastro, com começo, fim, pai e atributos. Cada nova tentativa ganha o seu. O texto da conversa não entra aqui: o span leva o endereço, e o conteúdo fica trancado em outro lugar.",
    topicIds: ["ae-rastro-que-explica"],
    seeAlso: ["ae-rastro", "ae-opentelemetry"],
  },
  {
    id: "ae-sse",
    term: "SSE",
    expansion: "server-sent events",
    definition:
      "Jeito simples de o servidor mandar eventos ao navegador por uma conexão HTTP aberta. Dê nome, número e um evento de fim: conexão que fecha sem ele é queda, não resposta terminada.",
    topicIds: ["ae-streaming-de-ponta-a-ponta"],
    seeAlso: ["ae-last-event-id"],
  },
  {
    id: "ae-taskgroup",
    term: "TaskGroup",
    definition:
      "Bloco do `asyncio` que espera um conjunto de tarefas e cancela as restantes se uma falhar. Bom quando o conjunto só serve inteiro. Para perguntas independentes, trate o erro dentro de cada tarefa.",
    topicIds: ["ae-python-espera-simultanea"],
    seeAlso: ["ae-asyncio", "ae-semaforo"],
  },
  {
    id: "ae-taxa-com-condicao",
    term: "Taxa com condição",
    definition:
      "Promessa em três partes: quanto acerta, em que situação e para onde vai o resto. Protege os dois lados da conversa. “Acerta 94%”, sozinho, será lembrado como garantia em qualquer mensagem.",
    topicIds: ["ae-combinar-com-produto-e-juridico", "ae-requisito-que-reprova"],
    seeAlso: ["ae-ficha-do-sistema", "ae-fatia"],
  },
  {
    id: "ae-teto-de-gasto",
    term: "Teto de gasto",
    definition:
      "Limite que para a conta antes do susto: um no painel do fornecedor, um por resposta e um no seu código, que corta primeiro a função que disparou. O do fornecedor é o último, porque derruba tudo junto.",
    topicIds: ["ae-oficina-com-modelo-simulado", "ae-custo-por-tarefa"],
    seeAlso: ["ae-custo-por-tarefa-resolvida", "ae-orcamento-de-tentativas"],
  },
  {
    id: "ae-trabalho-em-fila",
    term: "Trabalho em fila",
    expansion: "background job",
    definition:
      "Tarefa demorada tirada da requisição, com estado que o cliente acompanha por um endereço. Pode rodar mais de uma vez, então o resultado tem chave única. Vigie a idade do mais velho, não o tamanho da fila.",
    topicIds: ["ae-trabalho-longo-em-fila"],
    seeAlso: ["ae-caixa-dos-que-falharam", "ae-posse", "ae-skip-locked"],
  },
  {
    id: "ae-trecho-de-busca",
    term: "Trecho de busca",
    expansion: "chunk",
    definition:
      "Pedaço de documento que a busca devolve, com identificador, caminho no original, versão, vigência e quem pode ler. Texto colado sem esses campos não permite conferir a citação nem explicar a resposta depois.",
    topicIds: ["ae-busca-minima-que-responde", "ae-permissao-por-documento"],
    seeAlso: ["ae-vigencia", "ae-trecho-de-origem", "ae-politica-por-linha"],
  },
  {
    id: "ae-trecho-de-origem",
    term: "Trecho de origem",
    definition:
      "Passagem literal que o modelo aponta para sustentar um valor. O código confere se ela existe no texto recebido e se não veio vazia. Prova que o valor não foi inventado, não que a conclusão esteja certa.",
    topicIds: ["ae-contrato-de-saida", "ae-busca-minima-que-responde"],
    seeAlso: ["ae-contrato-de-saida", "ae-trecho-de-busca"],
  },
  {
    id: "ae-troca-de-token",
    term: "Troca de token",
    expansion: "token exchange",
    definition:
      "Pedido de uma credencial nova, mais estreita e mais curta, para agir em nome de alguém num destino certo. Descrita na RFC 8693. Substitui o atalho perigoso de encaminhar o token que a pessoa usou para entrar.",
    topicIds: ["ae-em-nome-de-quem"],
    seeAlso: ["ae-identidade-de-carga", "ae-mcp"],
  },
  {
    id: "ae-turno",
    term: "Turno",
    expansion: "turn",
    definition:
      "Em voz, a vez de cada um falar. Decidir que a pessoa terminou é um palpite entre cortar quem pensa e deixar silêncio demais. Se ela interrompe, o histórico guarda só o que foi ouvido.",
    topicIds: ["ae-voz-em-tempo-real"],
    seeAlso: ["ae-orcamento-de-latencia"],
  },
  {
    id: "ae-uv",
    term: "uv",
    definition:
      "Ferramenta que cria o ambiente Python do projeto e instala as bibliotecas. Grava em `uv.lock` a versão exata de cada uma; com esse arquivo no Git, a máquina nova e o contêiner recebem o mesmo conjunto.",
    topicIds: ["ae-oficina-com-modelo-simulado", "ae-empacotar-o-servico"],
    seeAlso: ["ae-verificador-de-tipos"],
  },
  {
    id: "ae-vazao-dentro-da-meta",
    term: "Vazão dentro da meta",
    expansion: "goodput",
    definition:
      "Quantos pedidos por segundo saem cumprindo a demora combinada. É a capacidade que se informa. O recorde do teste, com todo mundo esperando dez segundos, não ajuda a planejar nada.",
    topicIds: ["ae-gpu-na-conta", "ae-carga-e-capacidade"],
    seeAlso: ["ae-partida-fria", "ae-memoria-de-contexto", "ae-carga-aberta"],
  },
  {
    id: "ae-verificador-de-tipos",
    term: "Verificador de tipos",
    expansion: "type checker",
    definition:
      "Programa que lê as anotações do código e aponta campo trocado e ausência esquecida antes de rodar. O Python, sozinho, não confere anotação nenhuma durante a execução. Dado que vem de fora ainda precisa de validação.",
    topicIds: ["ae-python-tipos-e-modulos"],
    seeAlso: ["ae-protocol", "ae-pydantic"],
  },
  {
    id: "ae-vigencia",
    term: "Vigência",
    definition:
      "Datas entre as quais um documento vale. É filtro no código, antes da busca, e não algo que se pede ao modelo. Citar política vencida é promessa errada a alguém, por isso a meta dessa contagem é zero.",
    topicIds: ["ae-busca-vigiada", "ae-ingestao-todo-dia"],
    seeAlso: ["ae-trecho-de-busca", "ae-quarentena"],
  },
  {
    id: "ae-virada-de-indice",
    term: "Virada de índice",
    expansion: "cutover",
    definition:
      "Momento em que a busca passa a ler o índice novo, num passo só, depois de comparar as mesmas perguntas nos dois. Antes dela, reaplique as exclusões feitas durante o preenchimento, senão documento apagado volta.",
    topicIds: ["ae-trocar-o-indice-sem-parar"],
    seeAlso: ["ae-escrita-dupla", "ae-ponteiro-de-versao"],
  },
  {
    id: "ae-vllm",
    term: "vLLM",
    definition:
      "Servidor de inferência para modelos abertos, com rotas parecidas com as das APIs conhecidas. A opção `--api-key` cobre só parte delas, então ele fica atrás de um proxy que libera apenas o que você usa.",
    topicIds: ["ae-servir-modelo-aberto", "ae-gpu-na-conta"],
    seeAlso: ["ae-memoria-de-contexto", "ae-vazao-dentro-da-meta", "ae-adaptador-lora"],
  },
  {
    id: "ae-volta",
    term: "Volta",
    expansion: "rollback",
    definition:
      "Retorno à versão anterior em minutos, sem publicar código. Ensaie com conversa aberta e dado já gravado no formato novo. Volta que depende de uma pessoa específica, de dia, não conta como plano.",
    topicIds: ["ae-publicar-aos-poucos", "ae-pacote-de-comportamento"],
    seeAlso: ["ae-ponteiro-de-versao", "ae-freio-automatico", "ae-canario"],
  },
];
