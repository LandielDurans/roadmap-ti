import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_06: Topic[] = [
  defineTopic("fe-respostas-em-streaming", {
    summary:
      "Mostrar a resposta da IA enquanto ela chega, com botão de parar que funciona, Markdown sem HTML perigoso, rolagem que respeita quem está lendo e um estado de tela para cada forma de terminar.",
    why: "Um modelo pode levar muitos segundos para terminar de escrever. Sem fluxo, a pessoa olha para um indicador girando e não sabe se travou. Com fluxo mal feito, a tela pula, o leitor de tela repete pedaços sem parar, o botão de parar só esconde o texto e uma recusa aparece como resposta pela metade. Quase todo o trabalho está nesses detalhes, e nenhum deles aparece na demonstração de cinco linhas.",
    subtopics: [
      {
        id: "fe-respostas-em-streaming--quando-vale-o-fluxo",
        text: "Quando vale o fluxo: o tempo até o primeiro trecho é a espera que a pessoa sente, e se mede separado do tempo total; resposta curta, classificação ou dado que vai para um formulário pode chegar inteira",
      },
      {
        id: "fe-respostas-em-streaming--sse-e-fetch",
        text: "SSE (eventos enviados pelo servidor): texto em UTF-8 com linhas `event:` e `data:`, e linha em branco fechando cada evento. `EventSource` só faz `GET` e reconecta sozinho; chat costuma usar `fetch` com `POST` e ler `response.body`",
      },
      {
        id: "fe-respostas-em-streaming--leitura-em-pedacos",
        text: "Leitura em pedaços: um pedaço da rede pode cortar uma letra acentuada ou um evento no meio. Decodifique com `TextDecoderStream` ou com `TextDecoder` e `stream: true`, e guarde a sobra até chegar a linha em branco",
      },
      {
        id: "fe-respostas-em-streaming--rota-no-servidor",
        text: "Rota própria no servidor: é ela que guarda a chave da API, confere a sessão e limita o uso por pessoa. No Next.js, variável com prefixo `NEXT_PUBLIC_` vai para o navegador, então a chave nunca leva esse prefixo",
      },
      {
        id: "fe-respostas-em-streaming--eventos-da-api",
        text: "Eventos da API do Claude: `message_start`, blocos com `content_block_delta`, `message_delta` (é nele que vem o `stop_reason`) e `message_stop`. Podem aparecer `ping` e `error` no meio, com status 200 já enviado, e tipos novos: ignore o que não conhece sem quebrar",
      },
      {
        id: "fe-respostas-em-streaming--cancelamento-de-ponta-a-ponta",
        text: "Cancelamento de ponta a ponta: `AbortController` encerra a leitura no navegador, e a rota precisa repassar `request.signal` para a chamada do modelo; sem isso, a geração pode continuar e consumir uso. O texto parcial fica na tela marcado como interrompido",
      },
      {
        id: "fe-respostas-em-streaming--markdown-seguro",
        text: "Markdown seguro: converta para elementos do React, sem `dangerouslySetInnerHTML`, com limpeza de HTML e lista de protocolos. Restrinja a origem das imagens: o navegador busca a imagem sozinho, e uma URL escrita sob injeção de prompt pode levar dado da conversa",
      },
      {
        id: "fe-respostas-em-streaming--markdown-incompleto",
        text: "Markdown incompleto: bloco de código aberto, tabela pela metade e link cortado são normais durante o fluxo. Use renderizador que tolera isso e reaproveita os blocos prontos, e agrupe as atualizações para não redesenhar a mensagem inteira a cada token",
      },
      {
        id: "fe-respostas-em-streaming--rolagem",
        text: "Rolagem: acompanhe o fim só enquanto a pessoa está no fim. Se ela subiu para reler, a posição não muda e aparece um botão que leva ao trecho mais recente. Reserve a altura de imagens e componentes para nada saltar",
      },
      {
        id: "fe-respostas-em-streaming--anuncio-sem-inundar",
        text: 'Anúncio para leitor de tela: uma região curta com `role="status"`, já presente no HTML inicial, diz "Respondendo" e "Resposta pronta". A mensagem em si fica fora da região viva, com título ou rótulo, para ser lida no ritmo da pessoa',
      },
      {
        id: "fe-respostas-em-streaming--estados-finais",
        text: "Estados finais diferentes: pronta, interrompida pela pessoa, cortada por tamanho (`max_tokens`), recusada (`refusal`), limite de uso (429), serviço sobrecarregado (529) e queda de rede. Cada um tem texto e próxima ação próprios, e a volta recusada, com a pergunta junto, sai do histórico reenviado",
      },
    ],
    tools: [
      "Next.js com rota no servidor, ou qualquer servidor que devolva um corpo em fluxo",
      "AI SDK (`useChat`, com `status` e `stop`) ou o SDK oficial do seu provedor",
      "Gravação de eventos em arquivo, para reproduzir o fluxo sem gastar chamada paga",
      "Painel de rede do navegador com limitação de velocidade",
      "Leitor de tela: NVDA no Windows, VoiceOver no macOS ou Orca no Linux",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude Platform: respostas em fluxo e tipos de evento",
        url: "https://platform.claude.com/docs/en/build-with-claude/streaming",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: como usar eventos enviados pelo servidor",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/Server-sent_events/Using_server-sent_events",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "AI SDK: como interromper um fluxo no navegador e no servidor",
        url: "https://ai-sdk.dev/docs/advanced/stopping-streams",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Streamdown: segurança ao exibir Markdown gerado por IA",
        url: "https://streamdown.ai/docs/security",
        free: true,
        lang: "en",
        note: "O padrão da biblioteca aceita imagem de qualquer origem; a própria página manda restringir.",
      },
      {
        kind: "norma",
        title: "WCAG 2.2, critério 4.1.3: mensagens de status",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para atacar o seu componente, não para escrevê-lo do zero: ela é boa em listar o que acontece quando o fluxo quebra em cada ponto. Você confere cada caso com uma gravação de eventos reproduzida em velocidade lenta. Nome de evento e de opção se confere na documentação do provedor, porque muda entre versões.",
      prompt:
        "Você revisa a interface de uma resposta de IA em fluxo.\n\nContexto:\n- Pilha: [React, Next.js, AI SDK ou `fetch` direto]\n- Provedor e formato dos eventos: [cole um trecho real gravado]\n- Código da rota e do componente:\n```\n[cole os dois arquivos, sem chaves nem dados pessoais]\n```\n\nTarefa: percorra o caminho do clique até o último caractere e diga o que a pessoa vê e o que o servidor faz em cada situação:\n1. o primeiro trecho demora 8 segundos;\n2. um pedaço da rede corta um evento no meio;\n3. chega um evento de erro depois de 200 palavras;\n4. a resposta termina por recusa ou por limite de tamanho, e a pessoa manda outra pergunta em seguida;\n5. a pessoa clica em parar, troca de conversa ou fecha a aba;\n6. o texto traz um link com protocolo estranho, HTML ou imagem de outro domínio;\n7. a pessoa está lendo um trecho antigo quando chega texto novo;\n8. alguém usa leitor de tela.\n\nRegras:\n- Para cada situação: comportamento atual com arquivo e linha, problema, correção mínima.\n- Se depender de versão da biblioteca, escreva `CONFERIR` e o nome exato do que pesquisar.\n- Não reescreva o componente inteiro e não acrescente dependência sem justificar.\n\nPronto quando: as oito situações estão respondidas e cada correção vem com um teste que eu consigo rodar.",
    },
    challenge:
      "Construa uma tela de pergunta e resposta que funcione sem chamada paga: grave (ou escreva) um arquivo com os eventos de três respostas, uma normal, uma recusada e uma com erro no meio, e crie uma rota que os reproduz com atraso. Implemente parar, rolagem que respeita a leitura, Markdown sem HTML e anúncio de estado. Entregue o código, um vídeo curto da resposta com a pessoa relendo o começo e uma tabela com os sete estados finais, o texto e a ação de cada um.",
    mastery: [
      "Explica o caminho do evento, do modelo até o pixel, e onde cada falha aparece.",
      "Prova no registro do servidor que parar na tela encerra a chamada ao modelo.",
      "Mostra que HTML, link estranho e imagem externa na resposta não executam nem disparam pedido.",
      "Mantém a posição de leitura enquanto texto novo chega, sem salto de layout.",
      "Demonstra com leitor de tela que início e fim são anunciados e os tokens, não.",
    ],
    selfCheck: [
      {
        question: "O status da resposta HTTP foi 200. A resposta da IA deu certo?",
        answer:
          "Não dá para saber ainda. Em fluxo, o 200 é enviado antes do primeiro trecho, e o que vem depois pode ser um evento de erro, uma recusa ou um corte por tamanho. A tela precisa ler o motivo de parada, que na API do Claude chega no `message_delta`, e tratar também o fluxo que simplesmente para sem evento final. Em caso de recusa, a orientação do provedor é descartar o texto parcial, mostrar uma mensagem própria e retirar a volta recusada do histórico, inclusive a pergunta; se ela ficar, os próximos pedidos ao mesmo modelo continuam recusados.",
      },
      {
        question: "Por que não colocar a mensagem inteira dentro de uma região viva?",
        answer:
          "Porque a região viva anuncia mudanças, e uma resposta em fluxo muda dezenas de vezes. O leitor de tela passa a ler pedaços sem sentido, em fila, e a pessoa não consegue fazer mais nada. Anuncie estados curtos, como início, fim e erro, e deixe a mensagem num elemento comum com rótulo, que ela lê quando quiser e na velocidade dela. Depois teste com leitor de verdade, porque o comportamento varia entre combinações de navegador e leitor.",
      },
      {
        question:
          "A pessoa clicou em parar e o texto sumiu da tela. O que ainda pode estar errado?",
        answer:
          "Duas coisas. A chamada ao modelo pode seguir no servidor, porque abortar o pedido no navegador só fecha a conexão: a rota precisa receber esse sinal e repassá-lo, e a hospedagem precisa suportar isso. E sumir com o texto é ruim por si só, porque a pessoa muitas vezes para justamente por já ter o que queria. Guarde o parcial, marque como interrompido e ofereça continuar ou refazer.",
      },
    ],
  }),

  defineTopic("fe-chat-e-copilotos", {
    summary:
      "Escolher a forma certa para a ajuda da IA: conversa, comando, sugestão em linha ou botão na própria tela. O foco é levar a IA até a tarefa, com contexto visível e os mesmos caminhos de ação que a pessoa já usa.",
    why: "A caixa de conversa virou a resposta padrão para qualquer ideia com IA, e muitas vezes é a pior: obriga a pessoa a descrever em palavras algo que está selecionado na tela, e devolve um texto que ela precisa copiar de volta. Quem sabe escolher entre conversa, comando e ação no lugar entrega um produto que encurta o trabalho. O resto é interação bem feita: foco, atalho, contexto, histórico e desfazer.",
    subtopics: [
      {
        id: "fe-chat-e-copilotos--escolher-a-forma",
        text: "Escolher a forma pela tarefa: pergunta aberta e em várias voltas pede conversa; ação repetida pede botão; dado conhecido pede filtro ou busca; transformar um texto pede comando sobre a seleção",
      },
      {
        id: "fe-chat-e-copilotos--acao-na-selecao",
        text: "Ação na seleção: a pessoa marca um trecho, escolhe reescrever ou resumir e vê a proposta ao lado do original, com aceitar, recusar e tentar de novo. O resultado aparece onde ela já está olhando",
      },
      {
        id: "fe-chat-e-copilotos--sugestao-em-linha",
        text: "Sugestão em linha (texto fantasma): aparece depois de uma pausa, com contraste legível, some quando a pessoa continua digitando, e a tecla de aceitar fica escrita na tela. `Tab` só aceita se existir outro jeito claro de sair do campo",
      },
      {
        id: "fe-chat-e-copilotos--paleta-de-comandos",
        text: "Paleta de comandos: diálogo com campo e lista no padrão combobox da WAI-ARIA, setas para percorrer, `Esc` para fechar e foco de volta ao ponto de origem. Comando também existe em menu visível: atalho escondido não é interface",
      },
      {
        id: "fe-chat-e-copilotos--contexto-visivel",
        text: "Contexto visível: mostre o que vai junto do pedido (documento aberto, seleção, período do filtro) como itens removíveis. A pessoa entende respostas estranhas quando vê o que a IA viu, e evita enviar o que não queria",
      },
      {
        id: "fe-chat-e-copilotos--mesmo-caminho-de-acao",
        text: "Mesmo caminho de ação: quando a IA muda algo, chama a mesma função que o botão da tela chama, com a mesma validação, a mesma permissão no servidor e a mesma entrada no desfazer. Caminho paralelo vira regra esquecida",
      },
      {
        id: "fe-chat-e-copilotos--campo-de-pergunta",
        text: "Campo de pergunta: `textarea` com rótulo que cresce até um limite, `Enter` envia e `Shift+Enter` quebra linha, sem enviar durante a composição de caracteres (`isComposing` tem suporte desigual: teste em mais de um navegador). O rascunho sobrevive a erro e a troca de tela",
      },
      {
        id: "fe-chat-e-copilotos--comeco-sem-tela-vazia",
        text: "Começo sem tela vazia: três exemplos tirados do trabalho daquela tela, uma frase sobre o que a IA não faz e nada de saudação genérica. O exemplo clicado preenche o campo e pode ser editado antes do envio",
      },
      {
        id: "fe-chat-e-copilotos--historico-e-retomada",
        text: "Histórico e retomada: conversa com título, busca e exclusão; assunto novo começa conversa nova. Retomar um fluxo depois de recarregar exige guardar o andamento no servidor e muda o botão de parar, que passa a precisar de rota própria",
      },
    ],
    tools: [
      "AI SDK UI (`useChat` para conversa, `useCompletion` para texto único)",
      "Elemento `dialog` e padrões combobox e toolbar da WAI-ARIA",
      "Papel e caneta para desenhar as quatro formas antes de escolher uma",
      "Playwright para percorrer a tela só com teclado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google PAIR Guidebook: projetar com IA para pessoas",
        url: "https://pair.withgoogle.com/guidebook/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "WAI-ARIA APG: padrão combobox",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AI SDK: referência do `useChat`",
        url: "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-chat",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AI SDK: retomar um fluxo depois de recarregar a página",
        url: "https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams",
        free: true,
        lang: "en",
        note: "Leia a parte que explica por que parar e retomar precisam ser projetados juntos.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para abrir alternativas antes de escolher, e proíba a primeira que ela vai sugerir, que é um painel de conversa. Dê uma tarefa real, com quem faz, quantas vezes por dia e o que está na tela. A escolha é sua, com um critério escrito antes de ver as opções. Depois peça que ela defenda a opção que você descartou.",
      prompt:
        "Você é designer de interação e vai me ajudar a decidir como a IA entra numa tela que já existe.\n\nTela: [o que ela mostra e para quem]\nTarefa: [verbo e objeto, por exemplo: responder reclamação de atraso]\nFrequência: [quantas vezes por dia, em que aparelho]\nO que a pessoa já tem selecionado ou aberto nesse momento: [dados]\nO que a IA faria: [resultado esperado e risco de errar]\n\nTarefa:\n1. Proponha cinco formas diferentes de oferecer essa ajuda. No máximo uma pode ser conversa.\n2. Para cada uma, descreva em até quatro linhas: o gatilho, o que aparece, quantos passos até terminar, como recusar e como desfazer.\n3. Aponte em cada uma o pior momento de uso, com teclado, em celular ou com pressa.\n4. Compare as cinco por passos até concluir, carga de leitura e dano se a IA errar.\n\nRegras:\n- Nada de adjetivo de venda. Descreva o que acontece na tela.\n- Se faltar informação, faça até três perguntas antes de propor.\n- Não escolha por mim. Termine com a pergunta cuja resposta decidiria entre as duas melhores.\n\nPronto quando: as cinco formas são realmente diferentes entre si e cada uma tem recusa e desfazer descritos.",
    },
    challenge:
      "Pegue uma tela de texto ou de lista que você já fez e acrescente a mesma ajuda de IA em duas formas: painel de conversa e ação na seleção. Use respostas gravadas se não quiser gastar chamada. Peça a três pessoas que façam a mesma tarefa nas duas, na ordem trocada, e anote passos, tempo e onde travaram. Entregue as duas versões no ar, a tabela com as anotações e um parágrafo com a decisão, incluindo o que faria você mudar de ideia.",
    mastery: [
      "Justifica conversa, comando, sugestão ou botão a partir da tarefa, com um contraexemplo.",
      "Implementa uma ação sobre a seleção com comparação, aceite, recusa e desfazer.",
      "Percorre abrir, usar e fechar o copiloto só com teclado, com o foco voltando ao lugar.",
      "Mostra na tela exatamente que contexto segue junto do pedido.",
    ],
    selfCheck: [
      {
        question:
          'O time quer "um chat com IA" na tela de pedidos. Qual é a sua primeira pergunta?',
        answer:
          "Que tarefa a pessoa não consegue fazer hoje, ou faz devagar, nessa tela. Se a resposta for achar pedidos atrasados, talvez baste um filtro. Se for responder ao cliente, uma ação no pedido que propõe a mensagem já com os dados é mais curta do que conversar. A conversa passa a valer quando a pergunta é aberta e muda a cada volta, como investigar por que um grupo de pedidos atrasou.",
      },
      {
        question: "Por que a IA deve usar a mesma função que o botão da tela usa?",
        answer:
          "Porque a regra de negócio mora ali: validação, permissão, registro e desfazer. Se a IA grava por outro caminho, alguém corrige uma regra no botão e esquece a outra porta, e a IA passa a fazer o que a pessoa não pode. Com um caminho só, a proposta da IA é apenas mais uma forma de chamar a ação, e o servidor confere tudo do mesmo jeito.",
      },
    ],
  }),

  defineTopic("fe-interface-generativa", {
    summary:
      "Interface generativa é o modelo escolher uma ferramenta e o seu código transformar o resultado num componente: cartão, tabela, formulário. Aqui você monta um catálogo fechado, valida os dados e desenha cada estado do caminho.",
    why: "Texto é ruim para comparar cinco voos, escolher um horário ou ajustar um filtro. Um componente resolve, desde que os dados estejam certos e que a escolha caiba num conjunto que você projetou. Deixar o modelo escrever a interface livremente traz risco de segurança, visual inconsistente e tela que ninguém testou. O equilíbrio está em dar ao modelo a escolha, e não a caneta.",
    subtopics: [
      {
        id: "fe-interface-generativa--quem-decide-o-que",
        text: "Quem decide o quê: o modelo escolhe a ferramenta e preenche os argumentos; o código busca o dado, escolhe o componente e desenha. Nenhuma marcação escrita pelo modelo chega à página",
      },
      {
        id: "fe-interface-generativa--catalogo-fechado",
        text: "Catálogo fechado: poucos componentes, cada um com nome, descrição de quando usar e quando não usar, e esquema de entrada. O que não couber no catálogo vira texto, e isso é um resultado aceitável",
      },
      {
        id: "fe-interface-generativa--esquema-e-limites",
        text: "Esquema com limites: valide a entrada com um esquema (Zod, por exemplo) no servidor, com máximo de itens, tamanho de texto e valores permitidos. Prefira identificador a URL livre e enumeração a texto solto",
      },
      {
        id: "fe-interface-generativa--dado-vem-do-sistema",
        text: "O dado vem do sistema: o modelo passa o código do pedido, e o servidor busca valor e prazo com a permissão de quem está logado. Preço, saldo e data nunca saem do texto que o modelo escreveu",
      },
      {
        id: "fe-interface-generativa--estados-da-ferramenta",
        text: "Estados da ferramenta: no AI SDK, a parte da mensagem passa por `input-streaming`, `input-available` e `output-available` ou `output-error`, além dos estados de aprovação. Cada um precisa de uma tela, inclusive o erro",
      },
      {
        id: "fe-interface-generativa--dados-pela-metade",
        text: "Dados pela metade: os argumentos chegam como JSON em pedaços. Mostre um esqueleto do tamanho do componente final e só exiba número ou botão quando o valor estiver completo e validado. Ferramenta que muda algo só roda depois do motivo de parada: a recusa pode chegar com a chamada já transmitida",
      },
      {
        id: "fe-interface-generativa--interacao-que-volta",
        text: "Interação que volta para a conversa: o clique no horário vira resultado estruturado da ferramenta (`addToolOutput`), não uma frase inventada. Depois de respondido, o componente fica travado, mostrando o que foi escolhido",
      },
      {
        id: "fe-interface-generativa--conversa-relida",
        text: "Conversa relida amanhã: o cartão mostra o dado daquele momento com a data, ou busca de novo e avisa. Guarde nome da ferramenta e versão do esquema, porque o componente vai mudar e a mensagem antiga precisa abrir",
      },
      {
        id: "fe-interface-generativa--equivalente-em-texto",
        text: "Equivalente em texto: todo componente tem um resumo que serve para copiar, exportar e ler com leitor de tela. Se o resumo não faz sentido sozinho, o componente está escondendo informação",
      },
    ],
    tools: [
      "AI SDK (`streamText` com `tools` e as partes tipadas da mensagem)",
      "Zod ou outro validador de esquema",
      "Storybook para ver cada estado do componente sem chamar o modelo",
      "Conjunto de perguntas com a ferramenta esperada, para medir a escolha",
      "`iframe` com `sandbox` quando for inevitável exibir HTML gerado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AI SDK: interfaces generativas",
        url: "https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AI SDK: ferramentas na conversa e seus estados",
        url: "https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: como o modelo usa ferramentas",
        url: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: elemento `iframe` e o atributo `sandbox`",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o contrato antes do componente: nome, descrição, esquema e estados. Com o contrato revisado, ela escreve bem o componente e as variações para o Storybook. A escolha da ferramenta se avalia com perguntas reais e resultado esperado, não com a impressão de uma conversa que deu certo.",
      prompt:
        "Ajude-me a definir o contrato de um componente que um modelo vai poder acionar numa conversa.\n\nProduto e pessoa: [quem usa e para quê]\nPergunta típica que deveria acionar o componente: [exemplo real]\nPergunta parecida que não deveria acionar: [exemplo real]\nDados disponíveis no servidor: [campos, com tipo e quem pode ver]\nComponentes que já existem no meu sistema de design: [lista]\n\nEntregue, nesta ordem:\n1. Nome e descrição da ferramenta em até quatro frases, dizendo quando usar e quando não usar.\n2. Esquema de entrada em Zod, só com o que o modelo precisa decidir. Dado que o servidor sabe buscar fica fora. Inclua limites de tamanho e de quantidade.\n3. Formato da saída do servidor, com o que acontece se não houver resultado, se faltar permissão ou se a busca falhar.\n4. Tabela dos estados de tela: recebendo argumentos, buscando, pronto, vazio, erro, já respondido.\n5. O resumo em texto equivalente ao componente.\n6. Oito perguntas de teste: quatro que devem acionar, quatro que não devem.\n\nRegras: não escreva o componente ainda; não invente campo que não listei; marque com `DECISÃO` cada ponto que depende de mim.\n\nPronto quando: eu consigo escrever o componente e os testes sem fazer outra pergunta.",
    },
    challenge:
      "Crie um assistente de um assunto seu (biblioteca, treinos, receitas) com três ferramentas que viram componentes: uma lista comparável, um cartão de detalhe e um seletor que devolve a escolha. Monte no Storybook todos os estados de cada um, inclusive erro e vazio. Escreva 15 perguntas com a ferramenta esperada, rode, e entregue a tabela de acertos, os erros classificados e o ajuste de descrição que melhorou o resultado.",
    mastery: [
      "Explica o que o modelo decide e o que o código decide, apontando no próprio projeto.",
      "Mostra que argumento fora do esquema não chega ao componente.",
      "Exibe todos os estados de cada componente sem precisar chamar o modelo.",
      "Reabre uma conversa antiga e o componente continua correto e datado.",
      "Mede a escolha da ferramenta com perguntas que devem e que não devem acioná-la.",
    ],
    selfCheck: [
      {
        question:
          "O modelo respondeu com o cartão certo e o valor do pedido errado. Onde está a falha de projeto?",
        answer:
          "O valor veio do modelo, e não devia. Ele só precisava dizer qual pedido mostrar; o servidor buscaria o valor no banco, com a permissão da pessoa logada. Quando o modelo preenche dado que o sistema já conhece, cada campo vira uma chance de erro com aparência de verdade. A correção é tirar o campo do esquema de entrada, não pedir no prompt para ele prestar mais atenção.",
      },
      {
        question: "Quando aceitar HTML escrito pelo modelo, e com que proteção?",
        answer:
          "Quando a própria entrega é um protótipo ou uma página, como numa ferramenta de criação. Aí o HTML roda isolado num `iframe` com `sandbox`, de preferência em outra origem, sem acesso à sessão, aos cookies nem ao DOM do produto. O `sandbox` não corta a rede: ponha no documento gerado uma CSP que comece em `default-src 'none'` e libere só o necessário, e na sua página um `frame-src` que impeça o quadro de navegar para fora. Dar `allow-scripts` e `allow-same-origin` juntos a conteúdo da mesma origem anula o isolamento. Para tarefa de produto comum, o catálogo fechado continua melhor.",
      },
    ],
  }),

  defineTopic("fe-confianca-e-fontes", {
    summary:
      "Desenhar para que a pessoa confie na medida certa: fonte que abre no trecho exato, incerteza dita em palavras, resposta que se edita sem perder o original e ação que se desfaz.",
    why: "O texto de uma IA tem a mesma segurança no tom quando acerta e quando erra, e a interface costuma reforçar essa ilusão com tipografia caprichada e marcador de fonte que ninguém consegue abrir. O trabalho aqui é o contrário: tornar barato conferir o que importa e barato corrigir o que saiu errado. Quem confere em dois segundos confere sempre; quem precisa abrir um PDF de noventa páginas não confere nunca.",
    subtopics: [
      {
        id: "fe-confianca-e-fontes--confianca-na-medida",
        text: "Confiança na medida: o objetivo não é que a pessoa confie mais, e sim que ela saiba quando conferir. Ligue o esforço de conferência ao dano: sugestão de título passa direto, prazo legal pede fonte aberta",
      },
      {
        id: "fe-confianca-e-fontes--fonte-no-trecho",
        text: "Fonte no trecho: marcador logo depois da afirmação, que abre o documento na passagem citada, com destaque, título e data. Lista de links no fim obriga a adivinhar qual sustenta o quê",
      },
      {
        id: "fe-confianca-e-fontes--marcador-acessivel",
        text: 'Marcador acessível: link ou botão de verdade, com área de toque folgada e nome que diz a fonte, como "Fonte 2: Política de férias, seção 3", em vez de só "2". Dentro de uma frase a WCAG 2.5.8 dispensa o mínimo de 24 por 24 pixels CSS; fora dela, ele vale. O conforto no celular pede folga nos dois casos',
      },
      {
        id: "fe-confianca-e-fontes--citacoes-da-api",
        text: "Citações da API do Claude: devolvem o texto citado e a posição (caractere, página ou bloco), com ponteiro válido para o documento enviado. Isso garante que o trecho existe, não que a conclusão tirada dele está certa. No fluxo, chegam como `citations_delta`",
      },
      {
        id: "fe-confianca-e-fontes--fonte-com-problema",
        text: "Fonte com problema: documento apagado, sem permissão, vencido ou em conflito com outro. Desenhe os quatro casos; esconder o conflito é decidir pela pessoa sem avisar",
      },
      {
        id: "fe-confianca-e-fontes--incerteza-em-palavras",
        text: 'Incerteza em palavras: diga o que falta ("não encontrei a data de entrega no contrato") e o que fazer. Porcentagem de confiança escrita pelo próprio modelo não é medida; só mostre número que você calibrou com casos conferidos',
      },
      {
        id: "fe-confianca-e-fontes--separar-as-vozes",
        text: "Separar as vozes: o que está no documento, o que foi deduzido e o que é sugestão têm marcação diferente em texto, não só em cor. A pessoa não deveria copiar uma dedução achando que é cláusula",
      },
      {
        id: "fe-confianca-e-fontes--editar-sem-perder",
        text: "Editar sem perder: a resposta é rascunho editável, com o original guardado e a diferença visível. Gerar de novo cria outra versão e nunca apaga o que a pessoa escreveu",
      },
      {
        id: "fe-confianca-e-fontes--desfazer-de-verdade",
        text: "Desfazer de verdade: ação reversível acontece e oferece desfazer por tempo suficiente; ação sem volta mostra o efeito e pede confirmação antes. É o que o critério 3.3.4 da WCAG pede para operação legal, financeira ou sobre dados da pessoa",
      },
    ],
    tools: [
      "API com citações, ou identificadores de trecho conferidos pelo seu código",
      "Visualizador de documento que abre na página e destaca a passagem",
      "Histórico de versões do texto, com comparação",
      "Roteiro de teste com perguntas cuja resposta não está no acervo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google PAIR: explicação e confiança",
        url: "https://pair.withgoogle.com/chapter/explainability-trust/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: citações",
        url: "https://platform.claude.com/docs/en/build-with-claude/citations",
        free: true,
        lang: "en",
        note: "Não funciona junto com saída estruturada; planeje as duas em chamadas separadas.",
      },
      {
        kind: "documentacao",
        title: "Google PAIR: retorno e controle",
        url: "https://pair.withgoogle.com/chapter/feedback-controls/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "WCAG 2.2, critério 3.3.4: prevenção de erros",
        url: "https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Ponha a IA no papel de leitora apressada e de leitora desconfiada. A apressada mostra onde a tela induz a aceitar sem ler; a desconfiada mostra onde conferir custa caro demais. Dê capturas reais com respostas certas, erradas e sem base, porque a tela bonita com resposta certa não revela problema nenhum.",
      prompt:
        "Avalie se esta tela ajuda a pessoa a confiar na medida certa.\n\nPessoa e decisão que ela toma com a resposta: [quem é e o que faz depois de ler]\nDano se a resposta estiver errada: [descreva]\nAnexos: três capturas da mesma tela, com [A: resposta correta], [B: resposta com erro que eu conheço: descreva], [C: pergunta sem resposta no acervo]\n\nFaça duas leituras separadas.\n1. Leitora apressada, dez segundos por captura: o que ela conclui, o que copia e que sinal de alerta deixa passar em B e em C.\n2. Leitora desconfiada: quantos passos até ver a passagem que sustenta cada afirmação. Conte os cliques e diga onde ela desiste.\n\nDepois:\n3. Aponte palavras, ícones ou cores que transmitem mais certeza do que a resposta tem.\n4. Proponha até cinco mudanças, da mais barata para a mais cara, cada uma ligada a um problema visto numa captura.\n\nRegras:\n- Descreva só o que aparece nas capturas. O que não der para ver, pergunte.\n- Não proponha porcentagem de confiança nem aviso genérico no rodapé.\n- Separe o que é observação do que é opinião sua.\n\nPronto quando: cada mudança cita a captura e o trecho da tela que a motivou.",
    },
    challenge:
      "Monte uma tela de resposta com fontes sobre três documentos públicos (uma lei, um manual e um edital, por exemplo). Cada afirmação abre o trecho destacado; a tela trata pergunta sem resposta, duas fontes em conflito e documento vencido; o texto pode ser editado e a versão original recuperada. Plante dois erros numa resposta gravada, peça a três pessoas que a revisem e entregue quantas acharam cada erro, em quanto tempo e o que você mudou depois.",
    mastery: [
      "Leva da afirmação ao trecho original em um passo, por mouse e por teclado.",
      "Diferencia citação que existe de conclusão correta, com um exemplo próprio.",
      "Desenha os casos de fonte ausente, vencida, proibida e conflitante.",
      "Recupera o texto original depois de editar e de gerar de novo.",
    ],
    selfCheck: [
      {
        question: "A resposta tem quatro citações válidas. Ela está certa?",
        answer:
          'Não necessariamente. Citação válida quer dizer que o trecho existe no documento. A conclusão pode juntar dois trechos que não se aplicam juntos, ignorar uma exceção três linhas abaixo ou usar um documento vencido. Por isso a tela mostra o entorno do trecho e a data da fonte, e não só a frase recortada. Quem projeta precisa tratar "tem fonte" como convite para conferir, nunca como selo de verdade.',
      },
      {
        question: "Vale mostrar uma nota de confiança ao lado de cada resposta?",
        answer:
          "Só se o número tiver sido medido: entre as respostas que receberam aquela nota, quantas estavam certas quando alguém conferiu. Uma nota que o próprio modelo escreve não passou por isso e tende a virar enfeite que as pessoas aprendem a ignorar ou, pior, a seguir. Costuma ajudar mais dizer o que falta, mostrar o trecho usado e indicar o que conferir antes de agir.",
      },
      {
        question: "Quando usar confirmação e quando usar desfazer?",
        answer:
          "Desfazer serve para o que tem volta: arquivar, renomear, aplicar uma sugestão. A pessoa segue trabalhando e corrige se precisar. Confirmação serve para o que não tem volta ou atinge outras pessoas: enviar, pagar, excluir em definitivo. Confirmar tudo ensina a clicar sem ler, e aí a única confirmação que importava também é ignorada.",
      },
    ],
  }),

  defineTopic("fe-aprovacao-de-agentes", {
    summary:
      "Quando a IA age em vários passos, a tela precisa mostrar o que está sendo feito, parar antes do que tem consequência, mostrar o efeito antes de executar e guardar o registro do que aconteceu.",
    why: "Um agente que lê, decide e executa pode mandar a mensagem errada para muita gente antes que alguém perceba. A tela de aprovação é onde uma pessoa ainda consegue impedir, mas só se ela entender o pedido. Se cada leitura de arquivo pede autorização, a pessoa aprende a aprovar tudo; se o pedido mostra só o nome técnico da ferramenta, ela aprova sem saber o quê. Projetar isso bem é decidir onde interromper e o que mostrar em poucos segundos.",
    subtopics: [
      {
        id: "fe-aprovacao-de-agentes--linha-do-tempo",
        text: 'Linha do tempo da tarefa: passos em linguagem do trabalho ("conferindo 12 notas de março"), com situação, duração e resultado. Nome de ferramenta, argumentos e saída bruta ficam recolhidos para quem precisa investigar',
      },
      {
        id: "fe-aprovacao-de-agentes--classes-de-risco",
        text: "Classes de risco: leitura segue sem pedir; escrita reversível acontece e oferece desfazer; efeito externo, irreversível, financeiro ou em dado de terceiros para e pede. A classe é decidida pelo sistema, não pelo agente",
      },
      {
        id: "fe-aprovacao-de-agentes--previa-do-efeito",
        text: "Prévia do efeito antes de executar: comparação do antes e depois, destinatários, quantidade de registros, valor e o que não tem volta. A prévia é calculada pelo sistema a partir dos parâmetros reais; o resumo escrito pelo modelo é só apoio",
      },
      {
        id: "fe-aprovacao-de-agentes--pedido-legivel",
        text: 'Pedido legível: botão com verbo e objeto ("Enviar para 214 clientes"), recusa com motivo opcional e edição antes de aprovar. O foco não cai no botão destrutivo e nenhum contador aprova sozinho',
      },
      {
        id: "fe-aprovacao-de-agentes--aprovacao-presa-a-acao",
        text: "Aprovação presa à ação: o servidor guarda quem aprovou, a ferramenta, os parâmetros exatos e a validade, usa uma vez só e espera o motivo de parada da resposta antes de executar. Um campo `confirmado: true` vindo do navegador não prova nada, e parâmetro alterado pede nova aprovação",
      },
      {
        id: "fe-aprovacao-de-agentes--fadiga",
        text: "Fadiga de aprovação: pedidos demais viram clique automático. Agrupe ações iguais num lote com exceções visíveis, reduza o que o agente pode fazer e revise de tempos em tempos quais pedidos nunca foram recusados",
      },
      {
        id: "fe-aprovacao-de-agentes--parar-e-retomar",
        text: "Parar e retomar: tarefa longa vive no servidor e sobrevive à aba fechada. Parar informa o que já foi feito e o que ficou pela metade, porque parar não é desfazer. Pedido pendente avisa por fora da tela e expira sem executar",
      },
      {
        id: "fe-aprovacao-de-agentes--falha-parcial",
        text: "Falha parcial: 7 de 10 enviados é um resultado, não um erro genérico. Liste cada item com sua situação, repita só os que falharam e use chave de idempotência (identificador que impede executar duas vezes) no servidor",
      },
      {
        id: "fe-aprovacao-de-agentes--auditoria",
        text: "Auditoria: registre pedido, proposta, prévia mostrada, decisão, execução e resultado, com horário e autor. A pergunta que o registro precisa responder é o que a pessoa viu quando aprovou",
      },
    ],
    tools: [
      "AI SDK com `toolApproval` no servidor e `addToolApprovalResponse` na tela",
      "Claude Agent SDK, com função que recebe cada pedido de permissão",
      "Banco com tabela de aprovações e de eventos da tarefa",
      "Protótipo em papel do pedido de aprovação, testado em dez segundos de leitura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AI SDK: ferramentas e aprovação de execução",
        url: "https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Agent SDK: aprovações e perguntas à pessoa",
        url: "https://code.claude.com/docs/en/agent-sdk/user-input",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança de agentes de IA",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "Leia a parte de controles com pessoa no circuito e a de testes de aprovação.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que tente enganar a sua tela de aprovação: pedidos com texto tranquilizador, parâmetros trocados depois do clique, item perigoso no meio de um lote inofensivo. Ela é boa em imaginar abuso. A classificação de risco e a regra do que exige aprovação são decisão sua e do dono do processo, e ficam em código, fora do alcance do agente.",
      prompt:
        "Você testa a tela de aprovação de um agente. Seu trabalho é achar como uma pessoa distraída aprovaria algo errado.\n\nO que o agente faz: [tarefa e sistemas que ele toca]\nFerramentas disponíveis e efeito de cada uma: [lista]\nRegra atual de quando pedir aprovação: [descreva]\nTela atual do pedido: [captura ou texto exato, com os botões]\nO que o servidor confere ao receber a aprovação: [descreva]\n\nTarefa:\n1. Classifique cada ferramenta em leitura, escrita reversível ou efeito sem volta, e aponte onde a regra atual discorda dessa classe.\n2. Escreva seis pedidos de aprovação que parecem normais e não são. Para cada um, diga que informação da tela denunciaria o problema. Se nenhuma denuncia, a tela falhou.\n3. Diga o que acontece se a pessoa aprovar duas vezes, aprovar depois de os dados mudarem ou aprovar em duas abas.\n4. Reescreva o pedido de aprovação mais fraco: título, efeito em números, parte sem volta, botões.\n\nRegras:\n- O resumo do agente pode estar errado ou manipulado: não conte com ele como prova.\n- Não sugira pedir aprovação para tudo.\n- Marque com `SERVIDOR` a proteção que não pode depender da tela.\n\nPronto quando: cada um dos seis pedidos tem um sinal visível que o denuncia ou uma correção proposta.",
    },
    challenge:
      "Simule um agente que organiza uma caixa de mensagens fictícia: ele lê, etiqueta, rascunha e envia. Pode ser um roteiro fixo, sem modelo. Construa a linha do tempo, a aprovação só para o envio com prévia de destinatários e texto, a execução em lote com três falhas plantadas e o registro. Mostre cada pedido por dez segundos a três pessoas e pergunte o que vai acontecer se aprovarem. Entregue o código, as respostas delas e a versão corrigida da tela.",
    mastery: [
      "Classifica ações por consequência e justifica quais param para pedir aprovação.",
      "Mostra o efeito calculado pelo sistema antes da execução, com a parte sem volta em destaque.",
      "Prova que uma aprovação não serve para outros parâmetros nem pode ser usada duas vezes.",
      "Recupera uma tarefa com falha parcial sem repetir o que já foi feito.",
      "Reconstrói pelo registro o que a pessoa viu quando decidiu.",
    ],
    selfCheck: [
      {
        question: "Por que a prévia não pode ser só o resumo escrito pelo agente?",
        answer:
          "Porque o resumo é mais uma saída do modelo e pode estar errado ou ter sido manipulado por um texto que o agente leu no caminho. A pessoa aprovaria uma descrição, e o sistema executaria outra coisa. A prévia precisa ser montada pelo código a partir dos parâmetros que serão executados: quantos destinatários, quais, que valor, que arquivo. O resumo pode acompanhar, identificado como explicação do agente.",
      },
      {
        question: "Pedir aprovação para tudo é o caminho mais seguro?",
        answer:
          "Parece, e costuma dar no contrário. Com dezenas de pedidos por hora, a pessoa passa a aprovar no automático, e o pedido perigoso entra no mesmo ritmo dos inofensivos. É mais seguro reduzir o que o agente consegue fazer, deixar a leitura passar, oferecer desfazer no que tem volta e reservar a interrupção para o que atinge outras pessoas, dinheiro ou dado que não volta.",
      },
      {
        question: "A pessoa aprovou e, antes da execução, a lista de destinatários mudou. E agora?",
        answer:
          "A aprovação deixa de valer. Ela foi dada para uma ação com parâmetros exatos, e o servidor deve comparar o que vai executar com o que foi aprovado. Se for diferente, volta a pedir, mostrando o que mudou. Se o sistema só guarda que houve um sim, qualquer alteração posterior passa carregada por uma autorização que ninguém deu.",
      },
    ],
  }),

  defineTopic("fe-voz-imagem-e-arquivos", {
    summary:
      "Aceitar fala, foto e documento na interface com pedido de permissão no momento certo, envio que mostra andamento, revisão antes de enviar e um caminho equivalente em texto para tudo.",
    why: "Falar, fotografar ou soltar um arquivo é mais rápido do que digitar, e modelos atuais entendem esses formatos. Só que cada um traz problemas próprios: permissão negada, gravação longa perdida, foto tremida, arquivo pesado em rede ruim, dado pessoal que a pessoa não percebeu que enviou. A interface boa deixa revisar antes, explica para onde o conteúdo vai e continua funcionando para quem não fala, não vê ou não pode usar o microfone.",
    subtopics: [
      {
        id: "fe-voz-imagem-e-arquivos--permissao-no-momento",
        text: "Permissão no momento: peça o microfone no clique, depois de dizer para quê. `getUserMedia()` exige contexto seguro (HTTPS), rejeita com `NotAllowedError` ou `NotFoundError` e pode nem responder, se a pessoa ignorar o aviso do navegador",
      },
      {
        id: "fe-voz-imagem-e-arquivos--gravar-com-controle",
        text: "Gravar com controle: `MediaRecorder` com `isTypeSupported()` para escolher o formato, tempo visível, pausar, ouvir e descartar. Ao terminar, pare as trilhas com `stop()` para o indicador do microfone apagar",
      },
      {
        id: "fe-voz-imagem-e-arquivos--transcricao-editavel",
        text: "Transcrição editável: a fala vira texto que a pessoa corrige antes de enviar. `SpeechRecognition` tem suporte limitado (confira na MDN) e, em alguns navegadores, manda o áudio para um servidor; avise isso ou use o seu próprio serviço",
      },
      {
        id: "fe-voz-imagem-e-arquivos--resposta-falada",
        text: "Resposta falada: não começa sozinha, tem pausar e parar, e o texto fica sempre na tela. Áudio que toca sozinho por mais de 3 segundos precisa de controle para parar ou baixar o volume (WCAG 1.4.2)",
      },
      {
        id: "fe-voz-imagem-e-arquivos--envio-de-arquivos",
        text: 'Envio de arquivos: `input` com `type="file"` funciona com teclado, e arrastar e soltar é um extra. `accept` só filtra a janela de escolha: tipo, tamanho e conteúdo se conferem no servidor. Cada arquivo tem andamento, cancelar, tentar de novo e remover',
      },
      {
        id: "fe-voz-imagem-e-arquivos--imagem-antes-de-enviar",
        text: "Imagem antes de enviar: mostre a prévia, deixe recortar e reduza no navegador, já que modelos diminuem imagem grande de qualquer jeito. Remova metadados como a localização da foto e avise quando a imagem está pequena ou escura demais para ler",
      },
      {
        id: "fe-voz-imagem-e-arquivos--documento-com-retorno",
        text: "Documento com retorno: enviado, processando, pronto e falhou são estados diferentes por arquivo. A resposta aponta a página de onde saiu, e página digitalizada ilegível é avisada antes da pergunta, não depois",
      },
      {
        id: "fe-voz-imagem-e-arquivos--privacidade-e-conteudo-hostil",
        text: "Privacidade e conteúdo hostil: diga para onde o arquivo vai, por quanto tempo fica e como apagar. Texto escondido em imagem ou PDF é dado para analisar, nunca ordem para a IA seguir, e a tela não executa ação sugerida por ele sem aprovação",
      },
    ],
    tools: [
      "APIs do navegador: `getUserMedia`, `MediaRecorder`, `URL.createObjectURL`",
      "Celular de verdade, em rede lenta e com a permissão negada",
      "Serviço de transcrição ou modelo local, escolhido com áudio em português",
      "Arquivos de teste ruins: foto tremida, PDF digitalizado, planilha renomeada para `.pdf`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: `getUserMedia()`, permissões e erros",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: arrastar e soltar arquivos",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: `SpeechRecognition` e suporte dos navegadores",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude Platform: imagens, formatos e limitações",
        url: "https://platform.claude.com/docs/en/build-with-claude/vision",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: envio de arquivos com segurança",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar a lista de falhas de captura e envio, que é longa e fácil de esquecer, e para escrever as mensagens de cada uma. Depois teste no aparelho, porque comportamento de permissão e formato de gravação variam por navegador e ela costuma generalizar. Avalie transcrição com áudios seus, com sotaque e ruído, não com exemplo de estúdio.",
      prompt:
        "Ajude-me a projetar a captura de [voz | foto | documento] numa interface.\n\nTarefa da pessoa: [o que ela quer resolver]\nOnde ela está: [rua, balcão, casa, uma mão ocupada, rede ruim]\nPara onde o conteúdo vai e por quanto tempo fica: [descreva o que é verdade hoje]\nLimites do servidor: [tipos, tamanho, duração]\nNavegadores e aparelhos que preciso atender: [lista]\n\nEntregue:\n1. O fluxo em passos, do toque inicial até o conteúdo enviado, com o ponto exato em que a permissão é pedida.\n2. Uma tabela de falhas: permissão negada, permissão ignorada, sem aparelho, formato não aceito, arquivo grande, rede caiu no meio, conteúdo ilegível, sessão expirada. Colunas: como detectar, texto na tela, próxima ação.\n3. O caminho equivalente em texto para quem não pode usar esse meio.\n4. O aviso de privacidade em até duas frases, sem prometer nada que eu não informei.\n5. Cinco testes para fazer no celular, com o resultado esperado.\n\nRegras:\n- Texto de erro diz o que aconteceu e o que fazer, sem código técnico e sem culpar a pessoa.\n- API de navegador: cite o nome e escreva `CONFERIR NA MDN` ao lado do suporte.\n- Validação no navegador é conforto; diga o que o servidor precisa repetir.\n\nPronto quando: toda falha da tabela tem próxima ação e o caminho em texto resolve a mesma tarefa.",
    },
    challenge:
      "Construa uma tela de relato de problema (buraco na rua, defeito num equipamento) que aceite voz com transcrição editável, até três fotos e um campo de texto equivalente. Trate permissão negada, arquivo grande demais e queda de rede com retomada. Teste no celular em rede lenta com cinco arquivos ruins. Entregue a página, a tabela de falhas com captura de cada mensagem e a comparação do tamanho das fotos antes e depois da redução.",
    mastery: [
      "Pede permissão no contexto e trata negação, ausência de aparelho e silêncio.",
      "Mostra andamento, cancelamento e nova tentativa por arquivo.",
      "Conclui a mesma tarefa sem voz, sem câmera e só com teclado.",
      "Prova que o servidor recusa arquivo inválido mesmo quando a tela o aceitou.",
    ],
    selfCheck: [
      {
        question:
          'O campo tem `accept="application/pdf"`. Por que o servidor ainda precisa conferir o arquivo?',
        answer:
          "Porque `accept` só orienta a janela de escolha. A pessoa pode trocar o filtro, arrastar outro arquivo ou renomear a extensão, e um atacante nem usa a sua tela: manda o pedido direto. O servidor confere tamanho, assinatura do conteúdo e permissão, gera um nome próprio e guarda fora da pasta pública. A checagem no navegador existe para avisar cedo, não para proteger.",
      },
      {
        question: "Por que não abrir a tela já pedindo acesso ao microfone?",
        answer:
          "Porque a pessoa ainda não sabe para que serve, e a resposta mais provável é negar. Depois de negada, muitos navegadores não perguntam de novo, e ela precisa mexer nas configurações para voltar atrás. Peça no clique em gravar, com uma frase antes dizendo o que será gravado, para onde vai e que há a opção de digitar.",
      },
    ],
  }),
];
