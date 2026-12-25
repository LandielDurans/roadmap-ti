import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- HTML e CSS (4)
  {
    id: "fe-botao-ou-div",
    category: "fe-html-css",
    level: "junior",
    question: "Qual é o problema de fazer um botão com uma `div` e um clique?",
    answer: [
      "A `div` não é nada para o navegador além de uma caixa. O `button` já vem com foco por teclado, acionamento por `Enter` e espaço, papel anunciado pelo leitor de tela, estado desabilitado e envio de formulário. Com a `div`, eu teria que reconstruir tudo isso e manter funcionando.",
      'Exemplo: um menu feito com `div` funciona no mouse e não existe para quem usa só teclado. Alguém tenta corrigir com `role="button"`, e a promessa piora: o leitor anuncia um botão que não responde ao espaço, porque o papel não traz comportamento nenhum.',
      "A armadilha é achar que o motivo da `div` é visual. O `button` aceita qualquer estilo, basta zerar borda, fundo e fonte. Outra confusão é entre botão e link: se leva a outro endereço, é `a` com `href`; se faz algo na página, é `button`. E dentro de formulário eu declaro o `type`, porque o padrão é enviar.",
    ],
    followUps: [
      "O que acontece ao clicar num `button` sem `type` dentro de um formulário?",
      "Quando ARIA é necessária de verdade?",
    ],
    topicIds: ["fe-html-semantico", "fe-acessibilidade"],
  },
  {
    id: "fe-estilo-que-nao-aplica",
    category: "fe-html-css",
    level: "junior",
    question:
      "Você escreveu uma regra de CSS e ela não aparece na tela. Como descobre o que está acontecendo?",
    answer: [
      "Abro o elemento no DevTools e olho a lista de regras. Se a minha não está lá, o seletor não casa ou o arquivo não carregou. Se está riscada, perdeu para outra. Se está aplicada e nada muda, a propriedade não faz efeito naquele contexto, como `width` num elemento em linha.",
      "Quando perdeu, sigo a ordem da cascata: origem e `!important`, estilo em linha, camada, especificidade e, no empate, a última que aparece. Exemplo: `.card p` ganha de `.texto` porque tem mais especificidade, mesmo vindo antes no arquivo. Com `@layer`, uma camada declarada depois vence a anterior sem olhar especificidade, e o que está fora de camada vence as camadas.",
      "A armadilha é resolver com `!important` ou empilhando seletores. Funciona hoje e cria a mesma briga na semana que vem, um nível acima. Prefiro seletor simples de uma classe, camadas para separar base, componentes e ajustes, e entender por que o conflito existe.",
    ],
    followUps: [
      "Em que ordem as camadas valem quando a declaração tem `!important`?",
      "Como `:where()` ajuda numa biblioteca de componentes?",
    ],
    topicIds: ["fe-css-fundamentos", "fe-css-moderno"],
  },
  {
    id: "fe-texto-longo-estoura",
    category: "fe-html-css",
    level: "pleno",
    question:
      "Um nome de arquivo muito longo estoura o cartão feito com Flexbox. Por que e como corrige?",
    answer: [
      "Porque item de Flexbox tem `min-width: auto`: por padrão ele não encolhe abaixo do menor tamanho do conteúdo, e uma palavra sem espaço é indivisível. O item empurra os vizinhos ou sai do cartão. A correção começa com `min-width: 0` no item que pode encolher.",
      "Depois decido o que fazer com o texto: quebrar com `overflow-wrap: anywhere`, ou cortar com reticências e oferecer o nome completo. Em Grid, o parente do problema é a coluna `1fr`, que também respeita o conteúdo mínimo; `minmax(0, 1fr)` resolve.",
      "A armadilha é esconder com `overflow: hidden` no cartão. O estouro some e leva junto a sombra, o contorno de foco e talvez o botão. Por isso testo componente com conteúdo ruim desde o começo: nome gigante, palavra única, texto vazio e tradução mais longa.",
    ],
    followUps: [
      "O que muda se o item tiver `flex-shrink: 0`?",
      "Como oferecer o nome completo para quem não usa mouse?",
      "Quando Grid seria melhor que Flexbox nesse cartão?",
    ],
    topicIds: ["fe-layout-flex-e-grid", "fe-css-fundamentos"],
  },
  {
    id: "fe-media-ou-container",
    category: "fe-html-css",
    level: "pleno",
    question: "Quando você usa container query em vez de media query?",
    answer: [
      "Media query pergunta sobre a janela ou o aparelho; container query pergunta sobre o espaço que o componente recebeu. Um cartão que aparece na coluna larga e na barra lateral precisa da segunda, porque a janela é a mesma nos dois casos e o espaço, não. Estrutura geral da página e preferências da pessoa, como tema e movimento reduzido, continuam com media query.",
      "Na prática, marco o pai com `container-type: inline-size` e escrevo `@container (min-width: 30rem)` para o conteúdo. Exemplo: no cartão de produto, a imagem fica em cima quando o espaço é estreito e ao lado quando passa do limite, sem o cartão saber em que página está.",
      "As armadilhas: o elemento não consulta a si mesmo, então preciso de um pai que seja o contêiner; e `inline-size` faz a largura deixar de depender do conteúdo, o que pode zerar um elemento que se ajustava ao texto. Também não troco tudo por container query, porque muita coisa se resolve com `minmax()`, `auto-fit` e quebra natural, sem consulta nenhuma.",
    ],
    followUps: [
      "O que são as unidades `cqi` e quando ajudam?",
      "Como você testaria o componente em vários tamanhos sem montar várias páginas?",
    ],
    topicIds: ["fe-responsivo-e-container-queries"],
  },

  // ---------------------------------------------------------------- JavaScript e TypeScript (4)
  {
    id: "fe-ordem-do-laco-de-eventos",
    category: "fe-javascript",
    level: "junior",
    question:
      "Um `setTimeout` com zero e uma promessa já resolvida foram agendados. Quem executa primeiro e por quê?",
    answer: [
      "A promessa. O código síncrono roda até o fim; depois o motor esvazia a fila de microtarefas, onde ficam as continuações de promessas; só então pega a próxima tarefa, que é onde o `setTimeout` entrou. Zero não quer dizer agora, quer dizer assim que chegar a vez.",
      "Exemplo: `console.log(1)`, um `setTimeout` que imprime 2, um `Promise.resolve().then` que imprime 3 e `console.log(4)` resultam em 1, 4, 3, 2. O navegador só consegue desenhar entre tarefas, com a pilha vazia.",
      "Isso importa por causa do travamento: um cálculo de 300 ms no clique bloqueia rolagem e digitação, e envolver o cálculo em promessa não ajuda, porque ele continua na mesma linha principal. Preciso dividir em pedaços que devolvem a vez ao navegador ou mandar para um worker. A armadilha é pensar que assíncrono significa paralelo.",
    ],
    followUps: [
      "O que acontece se uma microtarefa sempre agenda outra?",
      "Onde o `requestAnimationFrame` entra nessa ordem?",
    ],
    topicIds: ["fe-javascript-essencial", "fe-assincrono-e-rede"],
  },
  {
    id: "fe-resposta-fora-de-ordem",
    category: "fe-javascript",
    level: "pleno",
    question:
      "Numa busca enquanto digita, às vezes aparecem resultados de um termo antigo. O que está acontecendo?",
    answer: [
      "É uma corrida. Cada tecla dispara um pedido, e nada garante que as respostas voltem na ordem. A busca por `ca` pode chegar depois da busca por `casa` e sobrescrever o resultado certo. A tela mostra uma coisa, o campo diz outra.",
      "Cancelo o pedido anterior com `AbortController` antes de fazer o novo e ignoro o erro de cancelamento, que é esperado. Se não der para cancelar, guardo um identificador do pedido e só aceito a resposta do último. Em React, a limpeza do efeito é o lugar natural disso, ou uma biblioteca de dados que já indexa pelo termo.",
      "A armadilha é achar que esperar a pessoa parar de digitar resolve. O `debounce` diminui a quantidade de pedidos, e a corrida continua possível com rede lenta. Outra é esquecer que `fetch` não rejeita em 404 ou 500: preciso olhar `response.ok`. E a tela deve manter os resultados antigos com sinal de carregando, em vez de piscar vazia.",
    ],
    followUps: [
      "Como você reproduziria esse defeito de propósito num teste?",
      "O que anunciar para quem usa leitor de tela quando os resultados mudam?",
      "O servidor para de trabalhar quando o navegador aborta?",
    ],
    topicIds: ["fe-assincrono-e-rede", "fe-estado-e-efeitos"],
  },
  {
    id: "fe-any-ou-unknown",
    category: "fe-javascript",
    level: "junior",
    question:
      "Qual é a diferença entre `any` e `unknown`, e por que isso importa ao receber dados de uma API?",
    answer: [
      "`any` desliga a verificação: qualquer operação passa, e o erro aparece em produção. `unknown` aceita qualquer valor, mas não deixa usar antes de provar o que ele é, com `typeof`, `in` ou uma validação. Um me dá silêncio, o outro me cobra.",
      "Em dado externo a diferença é prática. Escrever `const pedido = (await r.json()) as Pedido` não confere nada, porque os tipos somem na compilação. Se a API trocar `total` por `valor_total`, o TypeScript continua feliz e a tela mostra `NaN`. O certo é tratar como `unknown` e validar na entrada, com um esquema, uma vez só.",
      "A armadilha é usar `as` para calar o editor. Cada uso desses é uma promessa que eu faço e ninguém verifica. Dentro do sistema, depois da validação, confio no tipo e não repito checagem em todo canto.",
    ],
    followUps: [
      "Para que serve `satisfies` e em que difere de `as`?",
      "O que fazer na tela quando a validação falha?",
    ],
    topicIds: ["fe-typescript", "fe-assincrono-e-rede"],
  },
  {
    id: "fe-estados-impossiveis",
    category: "fe-javascript",
    level: "pleno",
    question: "Um componente tem `isLoading`, `isError`, `data` e `error`. O que você mudaria?",
    answer: [
      "Quatro campos independentes permitem combinações que não existem, como carregando e com erro ao mesmo tempo. Alguém vai esquecer de limpar um deles, e a tela mostra o indicador girando em cima da mensagem de falha. Eu modelaria como união discriminada: um campo `status` e, em cada caso, só os dados que fazem sentido nele.",
      'Exemplo: `{ status: "pronto"; dados: Pedido[] }` ou `{ status: "erro"; motivo: string }`. Dentro do `switch`, o TypeScript sabe que `dados` existe no primeiro e não no segundo. Com um caso final atribuído a `never`, o compilador reclama quando alguém cria um estado novo e esquece a tela dele.',
      'A armadilha é levar ao exagero ou modelar errado. Atualizar em segundo plano mostrando dados antigos é um estado real, e precisa aparecer no tipo em vez de ser espremido em "carregando". Antes de escrever, listo com o design os estados que a pessoa pode ver; o tipo é o registro dessa conversa.',
    ],
    followUps: [
      "Como representar dados antigos na tela enquanto os novos carregam?",
      "Esse modelo muda alguma coisa nos testes do componente?",
    ],
    topicIds: ["fe-typescript", "fe-estado-e-efeitos"],
  },

  // ---------------------------------------------------------------- React e Next.js (4)
  {
    id: "fe-por-que-renderizou",
    category: "fe-react",
    level: "junior",
    question: "O que faz um componente React renderizar de novo? Isso é sempre um problema?",
    answer: [
      "Ele renderiza quando o próprio estado muda, quando um contexto que ele lê muda ou quando o pai renderiza. Renderizar é chamar a função e calcular o que a tela deveria ser; o React compara com o anterior e só mexe no DOM onde há diferença. Então renderizar não é o mesmo que redesenhar.",
      "Na maioria das vezes é barato e não precisa de nada. Vira problema quando o cálculo é pesado ou a árvore é grande: digitar num campo que faz renderizar uma tabela de duas mil linhas. A primeira saída é estrutural, deixar o estado perto de quem usa ou passar a parte pesada como `children`. O React Compiler, quando ligado, faz boa parte da memoização (reaproveitar resultado já calculado) em tempo de build.",
      "A armadilha é espalhar `useMemo` e `useCallback` por precaução. Eles têm custo, escondem o código e quebram com uma função criada na hora de passar a propriedade. Meço com o Profiler antes e depois, e só mantenho o que mudou o número.",
    ],
    followUps: [
      "O que a propriedade `key` tem a ver com perder o que a pessoa digitou?",
      "Por que o componente pode rodar duas vezes em desenvolvimento?",
    ],
    topicIds: ["fe-react-fundamentos", "fe-estado-e-efeitos"],
  },
  {
    id: "fe-quando-nao-usar-efeito",
    category: "fe-react",
    level: "pleno",
    question: "Quando você não usaria `useEffect`?",
    answer: [
      "Quando não há nada fora do React para sincronizar. Os dois casos mais comuns são valor derivado e reação a um evento. Se `total` sai de `itens`, calculo durante a renderização. Se a compra foi confirmada no clique, o pedido sai do próprio manipulador do clique, que sabe o que aconteceu.",
      "Exemplo do primeiro caso: filtrar uma lista com efeito e guardar em estado faz o componente renderizar uma vez com o filtro antigo e outra com o novo. Exemplo do segundo: mostrar o aviso de item adicionado num efeito que observa o carrinho faz o aviso reaparecer quando a página recarrega com o carrinho cheio.",
      "Uso efeito para o que é externo: assinatura de evento do navegador, biblioteca que controla o próprio DOM, conexão. E sempre com limpeza. A armadilha é silenciar o aviso de dependências; quase sempre ele está dizendo que o efeito faz duas coisas, ou que nem deveria ser um efeito. Para reiniciar um formulário quando muda o cliente, uma `key` diferente resolve sem efeito nenhum.",
    ],
    followUps: [
      "Como você buscaria dados sem efeito num projeto Next.js?",
      "Que defeito aparece quando falta a função de limpeza?",
    ],
    topicIds: ["fe-estado-e-efeitos"],
  },
  {
    id: "fe-servidor-ou-cliente",
    category: "fe-react",
    level: "pleno",
    question: 'No App Router do Next.js, onde você coloca o `"use client"` e por quê?',
    answer: [
      'O mais perto possível da interação. Componentes são de servidor por padrão: buscam dados, usam segredos e não mandam o próprio código ao navegador. O `"use client"` marca uma fronteira, e tudo o que aquele módulo importa passa a fazer parte do pacote do cliente. Por isso marco o botão de curtir, não a página inteira.',
      "Se um painel interativo precisa envolver conteúdo do servidor, passo esse conteúdo como `children`: o painel abre e fecha no navegador, e o que está dentro continua sendo montado no servidor. O que cruza a fronteira como propriedade precisa ser serializável, e chega ao navegador, então mando só os campos necessários, nunca o registro inteiro do banco.",
      "Duas armadilhas. Componente de cliente também é renderizado no servidor na primeira carga, então ler `window` direto no corpo quebra. E um módulo com segredo pode ser importado por engano do lado errado; o pacote `server-only` transforma esse engano em erro de build.",
    ],
    followUps: [
      "Como você descobre o que foi parar no pacote do navegador?",
      "O que pode causar diferença entre o HTML do servidor e o do cliente?",
      "Onde entra o `Suspense` nessa divisão?",
    ],
    topicIds: ["fe-nextjs", "fe-seguranca-no-front"],
  },
  {
    id: "fe-atualizacao-otimista",
    category: "fe-react",
    level: "pleno",
    question: "Como você implementa uma atualização otimista, e quando prefere não fazer?",
    answer: [
      "Mostro o resultado esperado na hora, envio a mudança e corrijo se o servidor discordar. No React, `useOptimistic` guarda o valor provisório enquanto a ação está em andamento e volta ao valor real quando ela termina. O que dá trabalho é o caminho de volta: a tela precisa dizer que falhou, devolver o estado anterior e não perder o que a pessoa digitou.",
      "Exemplo bom: marcar tarefa como feita. A chance de falha é baixa, desfazer é simples e a espera incomodaria. Se falhar, o item volta com uma mensagem ao lado e um botão de tentar de novo.",
      "Prefiro não fazer em pagamento, envio a outras pessoas e exclusão definitiva. Dizer que deu certo antes de ter dado, nesses casos, é mentir sobre algo que importa. A armadilha técnica é o clique repetido: duas mudanças em voo podem chegar trocadas, então o servidor precisa aceitar repetição sem duplicar, e a tela precisa saber qual resposta é a última.",
    ],
    followUps: [
      "O que mostrar se a falha chega quando a pessoa já saiu da tela?",
      "Como testar o caminho de volta de forma automática?",
    ],
    topicIds: ["fe-dados-e-mutacoes", "fe-nextjs"],
  },

  // ---------------------------------------------------------------- Design e UX (4)
  {
    id: "fe-o-que-chama-primeiro",
    category: "fe-design",
    level: "junior",
    question: "Como você decide o que deve chamar atenção primeiro numa tela?",
    answer: [
      "Pela tarefa. Pergunto o que a pessoa veio fazer e qual é a decisão seguinte; isso ganha o maior contraste. Uso tamanho, peso, cor e espaço em volta, de preferência um ou dois por vez. Um botão principal por área, e o resto com menos força.",
      "Exemplo: numa tela de fatura, valor e vencimento vêm grandes, pagar é a ação cheia, baixar o PDF é link. Para conferir, desfoco a captura ou me afasto da tela: o que ainda aparece é o que a tela está dizendo que importa. Se aparece o logotipo e o banner, a hierarquia está errada.",
      "A armadilha é destacar por pressão interna. Cada área quer o seu botão em destaque, e com cinco destaques não há nenhum. Outra é usar só cor para diferenciar: some para parte das pessoas e no sol. Quando o time discorda, eu mostro a tela por cinco segundos a alguém de fora e pergunto o que dava para fazer ali.",
    ],
    followUps: [
      "Como você indica a ação secundária sem que ela pareça desabilitada?",
      "O que muda nessa ordem quando a tela é estreita?",
    ],
    topicIds: ["fe-hierarquia-e-composicao", "fe-ux-e-fluxos"],
  },
  {
    id: "fe-estados-que-faltam",
    category: "fe-design",
    level: "junior",
    question:
      "Você recebe um protótipo com a tela cheia e bonita. Que perguntas faz antes de começar a codar?",
    answer: [
      "Pergunto pelos estados que o protótipo não mostra: vazio na primeira vez, vazio depois de um filtro, carregando, erro, sem permissão, dado parcial e excesso. Pergunto também pelo conteúdo ruim, como nome de 60 letras, valor negativo, foto ausente e lista de um item só. É ali que a interface vai ser usada de verdade.",
      'Exemplo: uma lista de clientes. Vazia na primeira vez pede convite para cadastrar; vazia por causa do filtro pede limpar o filtro. Se eu tratar os dois com "nenhum resultado encontrado", a pessoa nova acha que o sistema perdeu os dados.',
      "A armadilha é inventar a resposta sozinho e só descobrir na revisão, ou travar esperando tudo definido. Eu levo uma lista curta com uma proposta para cada caso, o que costuma ser resolvido em quinze minutos de conversa com o design, e registro a decisão junto do componente.",
    ],
    followUps: [
      "Como você mostraria esses estados para o time sem depender do servidor?",
      "Quando um esqueleto de carregamento atrapalha?",
    ],
    topicIds: ["fe-ux-e-fluxos", "fe-texto-de-interface"],
  },
  {
    id: "fe-mensagem-de-erro-util",
    category: "fe-design",
    level: "junior",
    question: 'Reescreva a mensagem "Erro ao processar solicitação" e explique suas escolhas.',
    answer: [
      'Primeiro eu preciso saber o que falhou, porque a mesma frase cobre problemas diferentes. Se foi o cartão recusado: "Pagamento não aprovado pelo banco. Nada foi cobrado. Tente outro cartão ou fale com o seu banco." Se caiu a conexão: "Sem conexão. Seu rascunho está salvo neste aparelho e será enviado quando a internet voltar."',
      'A estrutura é o que aconteceu, o que isso significa para a pessoa e o que ela faz agora. A parte do meio costuma faltar e é a que acalma: "fui cobrado?", "perdi o texto?". O botão diz a ação, como "Tentar outro cartão", em vez de "OK".',
      'A armadilha é escrever sem ter a informação. Se o servidor só devolve 500, nenhuma redação salva, e eu peço códigos de erro distintos. Outra é culpar a pessoa com "campo inválido" sem dizer o formato aceito. E o detalhe técnico vai para o registro, com um código curto que o suporte consiga achar, nunca para a frase principal.',
    ],
    followUps: [
      "Onde essa mensagem deve aparecer e como o leitor de tela fica sabendo dela?",
      "Como você escreveria a de um erro que não sabe explicar?",
    ],
    topicIds: ["fe-texto-de-interface", "fe-formularios"],
  },
  {
    id: "fe-token-de-valor-ou-de-uso",
    category: "fe-design",
    level: "pleno",
    question:
      "Qual é a diferença entre um token chamado `azul-600` e um chamado `acao-fundo`? Você precisa dos dois?",
    answer: [
      "`azul-600` guarda um valor; `acao-fundo` guarda uma decisão. O componente usa o segundo, e o segundo aponta para o primeiro. Assim, quando a marca muda ou entra o tema escuro, eu troco para onde a decisão aponta, sem abrir componente por componente.",
      "Exemplo: no tema claro, `acao-fundo` aponta para um azul escuro com texto branco. No escuro, aponta para um azul claro com texto escuro. Se os botões usassem `azul-600` direto, eu teria que caçar cada uso e descobrir qual era botão, qual era link e qual era gráfico.",
      "A armadilha é criar camadas demais. Trezentos tokens com nomes parecidos ninguém usa certo. Começo com poucos papéis, em pares de fundo e texto com contraste conferido, e só crio um novo quando dois lugares precisam mudar de forma independente. Outra é tratar token como projeto do design: se o nome no Figma e no código divergem, há dois sistemas.",
    ],
    followUps: [
      "Como você impediria que alguém use o valor direto no componente?",
      "Que tokens além de cor você criaria primeiro?",
    ],
    topicIds: ["fe-tokens-e-sistema-de-design", "fe-cor-e-contraste"],
  },

  // ---------------------------------------------------------------- IA na interface (6)
  {
    id: "fe-streaming-do-clique-ao-pixel",
    category: "fe-ia",
    level: "pleno",
    question:
      "Descreva o caminho de uma resposta de IA em fluxo, do clique até o texto na tela. Onde costuma quebrar?",
    answer: [
      "O navegador faz um `POST` para a minha rota. A rota confere sessão e limite, chama o provedor com a chave que só ela conhece e repassa os eventos num corpo em fluxo. No navegador, leio os pedaços, decodifico em UTF-8, remonto os eventos, acumulo o texto e desenho o Markdown, agrupando as atualizações para não travar a digitação.",
      "Quebra em lugares previsíveis. Um proxy guarda a resposta e entrega tudo no fim. Um pedaço corta uma letra acentuada. O erro chega depois do status 200, então o tratamento comum não pega. O motivo de parada diz recusa ou corte por tamanho e a tela mostra como se tivesse terminado bem. E o botão de parar fecha a conexão, mas o servidor não repassa o sinal, e a geração continua.",
      "Para testar sem gastar, gravo os eventos de casos reais e reproduzo com atraso. A armadilha é validar só em rede local rápida, com resposta curta e correta: nenhum desses problemas aparece ali.",
    ],
    followUps: [
      "Por que `EventSource` não costuma servir para enviar a pergunta?",
      "O que você mede para saber se a espera melhorou?",
      "Como retomar a resposta se a pessoa recarrega a página?",
    ],
    topicIds: ["fe-respostas-em-streaming", "fe-assincrono-e-rede"],
  },
  {
    id: "fe-tela-que-pula-no-chat",
    category: "fe-ia",
    level: "junior",
    question:
      "As pessoas reclamam que não conseguem ler a resposta do assistente enquanto ela é escrita. O que você investiga?",
    answer: [
      "Provavelmente a tela rola sozinha para o fim a cada trecho novo. Quem subiu para reler o começo é puxado de volta. A regra que eu aplico é acompanhar o fim só se a pessoa já estava no fim; se ela saiu de lá, a posição não muda e aparece um botão para ir ao trecho mais recente.",
      "Depois olho saltos de layout: bloco de código que muda de altura quando fecha, imagem sem espaço reservado, tabela que se reorganiza a cada linha. Reservo espaço e adio o realce de sintaxe até o bloco estar completo. Se o texto chega em rajadas, agrupo as atualizações num ritmo constante.",
      "A armadilha é testar só olhando, sem tentar ler. Eu peço para alguém responder uma pergunta sobre o primeiro parágrafo enquanto o resto ainda está chegando. Também verifico com leitor de tela, porque região viva em volta da mensagem faz ele repetir pedaços sem parar.",
    ],
    followUps: [
      "Como você detecta que a pessoa está no fim da conversa?",
      "O que muda no celular com o teclado aberto?",
    ],
    topicIds: ["fe-respostas-em-streaming", "fe-chat-e-copilotos"],
  },
  {
    id: "fe-recusa-limite-e-erro",
    category: "fe-ia",
    level: "pleno",
    question:
      "Que diferença a interface deve fazer entre erro, limite de uso, resposta cortada e recusa?",
    answer: [
      "São situações com ações diferentes. Queda de rede ou serviço sobrecarregado: tentar de novo, mantendo a pergunta. Limite de uso: dizer quando volta e não oferecer um botão que vai falhar outra vez. Resposta cortada por tamanho: avisar que está incompleta e oferecer continuar. Recusa: dizer que a IA não respondeu a esse pedido e mostrar um caminho, como reformular ou falar com uma pessoa.",
      "O detalhe técnico que pega muita gente é que recusa e corte chegam com status 200. Na API do Claude, quem informa é o `stop_reason`, com valores como `refusal` e `max_tokens`. Numa recusa no meio do texto, descarto o parcial e tiro essa volta do histórico que reenvio, com a pergunta junto; sem isso, a pessoa reescreve a pergunta e é recusada de novo.",
      'Exemplo de texto: "Não consegui responder a esse pedido. Você pode reescrever a pergunta ou abrir um chamado." A armadilha é tratar tudo com "algo deu errado" e um botão de repetir: a pessoa insiste numa recusa, gasta o limite e conclui que o produto não funciona.',
    ],
    followUps: [
      "Como você testaria a recusa sem depender do modelo?",
      "O que registrar para descobrir se as recusas são justas?",
    ],
    topicIds: ["fe-respostas-em-streaming", "fe-texto-de-interface", "fe-confianca-e-fontes"],
  },
  {
    id: "fe-aprovacao-que-ninguem-le",
    category: "fe-ia",
    level: "pleno",
    question:
      "Um agente pede aprovação para cada ação, e as pessoas aprovam tudo sem ler. Como você redesenha?",
    answer: [
      "Começo separando por consequência. Ler dado não pede nada. Mudança reversível acontece e oferece desfazer. Só o que atinge outras pessoas, dinheiro ou dado sem volta interrompe. Com menos pedidos, cada um volta a ter peso.",
      'Depois refaço o pedido em si. Em vez de executar `send_email`, mostro "Enviar para 214 clientes", com a lista, o texto e o aviso de que não dá para recolher. Esses números saem do sistema, calculados sobre os parâmetros reais, e não do resumo que o modelo escreveu. Ações iguais vão em lote, com as exceções destacadas.',
      "No servidor, a aprovação fica presa à ação exata, com autor, validade e uso único; se os destinatários mudam, pede de novo. A armadilha é tratar aprovação como transferência de culpa. Se a pessoa não consegue entender em dez segundos o que vai acontecer, o defeito é da tela. Eu testo mostrando o pedido a alguém e perguntando o que ela acabou de autorizar.",
    ],
    followUps: [
      "O que a tela mostra se 7 dos 214 envios falharem?",
      "Como saber, meses depois, o que a pessoa viu ao aprovar?",
      "Quando vale deixar a pessoa autorizar uma categoria inteira?",
    ],
    topicIds: ["fe-aprovacao-de-agentes", "fe-confianca-e-fontes"],
  },
  {
    id: "fe-componente-ou-html-gerado",
    category: "fe-ia",
    level: "pleno",
    question:
      "O modelo pode responder com um gráfico ou um formulário. Você deixa ele escrever o HTML?",
    answer: [
      "Não para um produto comum. Defino um catálogo de componentes e exponho cada um como ferramenta, com descrição e esquema de entrada. O modelo escolhe e preenche argumentos; meu código valida, busca o dado e desenha. O visual fica consistente, a acessibilidade vem do componente e nada escrito pelo modelo é executado.",
      "Exemplo: para mostrar um pedido, a ferramenta recebe só o número. Valor e prazo vêm do banco, com a permissão de quem está logado. Se eu pedisse o valor ao modelo, em algum momento ele escreveria um número plausível e errado dentro de um cartão muito bem desenhado.",
      "HTML gerado faz sentido quando a página é a própria entrega, como num construtor de protótipos. Aí ele roda isolado, num `iframe` com `sandbox` e CSP que corta a rede, sem acesso à sessão. A armadilha dos dois caminhos é esquecer os estados do meio: os argumentos chegam aos pedaços, a busca pode falhar e a conversa será reaberta quando o componente já tiver mudado.",
    ],
    followUps: [
      "Como você mede se o modelo escolhe a ferramenta certa?",
      "O que acontece com quem copia a conversa ou usa leitor de tela?",
    ],
    topicIds: ["fe-interface-generativa", "fe-seguranca-no-front"],
  },
  {
    id: "fe-tela-com-cara-de-ia",
    category: "fe-ia",
    level: "junior",
    question:
      "Como você reconhece uma tela gerada por IA sem direção, e o que faz para não entregar uma?",
    answer: [
      "Pelos padrões que aparecem quando ninguém decidiu nada: gradiente roxo, tudo dentro de cartão arredondado, três colunas iguais, ícone que não informa, título que serviria para qualquer empresa. Cada escolha é defensável sozinha. O conjunto denuncia que não havia conteúdo nem restrição.",
      "O conserto é antes do prompt. Escrevo quem usa, em que situação, qual a tarefa e o conteúdo real, com os textos e números verdadeiros. Junto uma referência com o motivo de ela servir e proibições concretas, como sem gradiente e sem cartão dentro de cartão. Peço três direções que discordem entre si e escolho com critério escrito antes.",
      'Exemplo: para uma agenda de clínica vista no balcão, a tela boa parecia uma folha de horários densa, e não um painel com quatro indicadores no topo. A armadilha é tentar corrigir com adjetivo: pedir "mais moderno" só troca um clichê por outro. Funciona apontar na captura o que está errado e dizer qual tarefa aquilo atrapalha.',
    ],
    followUps: [
      "Que restrição você daria para forçar uma solução diferente?",
      "Como mostrar numa revisão que a sua escolha é melhor, e não só diferente?",
    ],
    topicIds: ["fe-direcao-de-arte-com-ia", "fe-briefing-para-ia", "fe-iterar-com-captura"],
  },

  // ---------------------------------------------------------------- Acessibilidade (3)
  {
    id: "fe-dialogo-modal-completo",
    category: "fe-acessibilidade",
    level: "pleno",
    question: "O que um diálogo modal precisa fazer para funcionar com teclado e leitor de tela?",
    answer: [
      "Ao abrir, o foco entra nele. Enquanto está aberto, o resto da página não responde a teclado, mouse nem leitor. `Esc` fecha, e ao fechar o foco volta ao ponto de onde a pessoa saiu. Ele também tem um nome, normalmente o título ligado por `aria-labelledby`, para o leitor anunciar onde ela chegou.",
      'O elemento `dialog` aberto com `showModal()` entrega a maior parte: camada superior, resto inerte e fechamento por `Esc`. Sobra para mim o nome, o foco inicial no lugar certo e o conteúdo. Numa confirmação de exclusão, o foco inicial vai para "Cancelar", não para "Excluir", para que um `Enter` distraído não apague nada. Em HTML, com `autofocus`; em React, chamo `focus()` nesse botão logo depois do `showModal()`, porque `autoFocus` não deixa o atributo no elemento montado no navegador.',
      "A armadilha é imitar com `div` e um fundo escuro: visualmente igual, e o `Tab` passeia pela página de trás. Outra é usar modal para tudo. Se a pessoa precisa consultar a tela de baixo para responder, o modal é a forma errada, e um painel ao lado funciona melhor.",
    ],
    followUps: [
      "Para onde vai o foco se o botão que abriu o diálogo deixou de existir?",
      "Quando usar popover em vez de diálogo?",
    ],
    topicIds: ["fe-acessibilidade", "fe-componentes-e-estilo"],
  },
  {
    id: "fe-anunciar-sem-inundar",
    category: "fe-acessibilidade",
    level: "pleno",
    question:
      "Uma parte da tela muda sozinha. Como você avisa quem usa leitor de tela sem atrapalhar?",
    answer: [
      'Com uma região viva pequena, que existe vazia desde o início e recebe só a mensagem curta. `role="status"` espera uma pausa e serve para "12 resultados" ou "rascunho salvo". `role="alert"` interrompe, então fica para o que exige atenção agora, como sessão expirando. É o que o critério 4.1.3 da WCAG pede: a pessoa fica sabendo sem que o foco se mova.',
      'Exemplo: numa resposta de IA em fluxo, eu não coloco o texto na região viva, senão o leitor recebe dezenas de atualizações e lê pedaços. Anuncio "Respondendo" e depois "Resposta pronta". O texto fica num elemento comum, com título, para ela ler quando quiser.',
      "Armadilhas: criar a região junto com a mensagem, que muitas vezes não é anunciada; repetir a mesma mensagem idêntica, que pode não contar como mudança; e anunciar cada passo de uma barra de progresso. Como o comportamento varia entre leitores e navegadores, testo em pelo menos duas combinações antes de dar por resolvido.",
    ],
    followUps: [
      "Em que caso mover o foco é melhor do que anunciar?",
      "Links dentro de uma região viva são anunciados como links?",
    ],
    topicIds: ["fe-acessibilidade", "fe-respostas-em-streaming"],
  },
  {
    id: "fe-dez-minutos-de-acessibilidade",
    category: "fe-acessibilidade",
    level: "junior",
    question: "Você tem dez minutos para avaliar a acessibilidade de uma página. O que faz?",
    answer: [
      "Largo o mouse e tento concluir a tarefa principal com `Tab`, `Enter`, espaço e setas. Vejo se o foco aparece, se a ordem faz sentido e se fico preso em algum lugar. Depois amplio para 400% e confiro se dá para ler sem rolar para os lados. Rodo o axe ou o Lighthouse para os erros mecânicos e leio a lista de títulos da página.",
      "Se sobra tempo, ligo o leitor de tela e faço o formulário: cada campo diz o nome, cada erro é anunciado e ligado ao campo. Em contraste, uso 4,5:1 para texto comum e 3:1 para texto grande e para a parte visual de controles.",
      'A armadilha é parar na nota da ferramenta. Verificador automático acha parte dos problemas: ele sabe que falta texto alternativo, não que o texto alternativo é inútil. Exemplo: um botão com nome "botão" passa no teste e não ajuda ninguém. Entrego os achados por impacto na tarefa, começando pelo que impede de concluir.',
    ],
    followUps: [
      "O que você colocaria no pipeline e o que continuaria manual?",
      "Como convencer o time a corrigir antes de lançar?",
    ],
    topicIds: ["fe-acessibilidade", "fe-testes-de-interface", "fe-cor-e-contraste"],
  },

  // ---------------------------------------------------------------- Desempenho e navegador (3)
  {
    id: "fe-lcp-lento-com-imagem-leve",
    category: "fe-desempenho",
    level: "pleno",
    question:
      "O LCP da página inicial está ruim, e a imagem principal já foi comprimida. O que mais você olha?",
    answer: [
      "O LCP (maior elemento visível desenhado) tem quatro partes: tempo até o primeiro byte, atraso até a imagem começar a baixar, download e atraso até desenhar. Comprimir só mexe na terceira. Abro o painel de desempenho, vejo qual parte domina e ataco essa.",
      'O caso que mais encontro é o atraso para começar: a imagem está em CSS, é inserida por JavaScript ou recebeu `loading="lazy"` por padrão. Ponho no HTML, sem carregamento tardio, com `fetchpriority="high"`. Se o problema é o primeiro byte, olho cache e servidor. Se é o atraso para desenhar, procuro CSS e script bloqueando ou uma animação que deixa o elemento invisível no início.',
      "A meta é 2,5 segundos ou menos em pelo menos 75% das visitas, medida com pessoas reais. A armadilha é comemorar a nota no meu notebook. O laboratório ajuda a depurar; quem decide se melhorou é o dado de campo, separado por celular e computador.",
    ],
    followUps: [
      "E se o maior elemento for um título, e não uma imagem?",
      "O que pode piorar se você der prioridade alta a várias imagens?",
      "Como uma fonte personalizada interfere aqui?",
    ],
    topicIds: ["fe-desempenho", "fe-como-o-navegador-monta-a-tela"],
  },
  {
    id: "fe-digitacao-travando",
    category: "fe-desempenho",
    level: "pleno",
    question:
      "Digitar num campo de filtro trava em celulares modestos. Como você encontra e resolve a causa?",
    answer: [
      "Gravo a digitação no painel de desempenho com a CPU reduzida. A métrica é o INP, que mede do toque até o próximo quadro desenhado, e considero bom até 200 ms. Ela tem três partes: a espera porque a linha principal estava ocupada, o tempo dos meus manipuladores e o tempo para desenhar o resultado. A gravação mostra qual delas pesa.",
      "Num filtro sobre lista grande, costuma ser a renderização de milhares de linhas a cada tecla. Atualizo o campo na hora e deixo a lista para depois, com `useDeferredValue`; desenho só as linhas visíveis; e tiro do caminho o cálculo que não depende da tecla. Se a espera vem de um script de terceiros, o conserto está nele, não no React.",
      "A armadilha é resolver com `debounce` no próprio campo: a letra demora a aparecer e a sensação piora. Outra é otimizar pela intuição, memoizando componente que nem aparecia na gravação. Meço, mudo uma coisa e meço no mesmo aparelho.",
    ],
    followUps: [
      "Que problema de acessibilidade a lista virtual pode criar?",
      "Quando mandar o cálculo para um worker?",
    ],
    topicIds: ["fe-desempenho", "fe-estado-e-efeitos"],
  },
  {
    id: "fe-animacao-engasgando",
    category: "fe-desempenho",
    level: "junior",
    question: "Por que animar `left` engasga e animar `transform` costuma ser suave?",
    answer: [
      "Para mostrar uma mudança, o navegador pode precisar recalcular o layout, pintar e compor as camadas. Mexer em `left`, `width` ou `margin` exige passar por tudo, a cada quadro, porque outros elementos podem mudar de lugar. `transform` e `opacity` em geral são resolvidos só na composição, sem ocupar a linha principal.",
      "Exemplo: um menu lateral. Animando `left` de -300 a 0, o navegador recalcula posição sessenta vezes por segundo e disputa tempo com o JavaScript. Com `transform: translateX()`, a camada pronta desliza, e o movimento continua mesmo com a página ocupada.",
      "A armadilha é sair pondo `will-change` em tudo: cada camada ocupa memória, e no celular isso pode deixar pior. Outra é esquecer que elemento transformado para fora da tela continua lá, recebendo foco. E antes de otimizar, eu pergunto se a animação explica alguma coisa e ofereço a versão sem deslocamento para quem pediu menos movimento.",
    ],
    followUps: [
      "Como você confirma no DevTools que o layout deixou de ser recalculado?",
      "Como animar a altura de um painel cujo conteúdo varia?",
    ],
    topicIds: ["fe-animacao-com-proposito", "fe-desempenho", "fe-como-o-navegador-monta-a-tela"],
  },

  // ---------------------------------------------------------------- Testes e ferramentas (3)
  {
    id: "fe-o-que-testar-em-cada-nivel",
    category: "fe-testes",
    level: "junior",
    question:
      "Numa tela de cadastro, o que você testa com teste de unidade, de componente e de ponta a ponta?",
    answer: [
      "Unidade para regra pura: validar documento, calcular idade, formatar valor. É rápido e cobre muitos casos de borda. Componente para o comportamento da tela: o erro aparece junto do campo, o botão mostra que está enviando, a falha do servidor mantém o que foi digitado. Ponta a ponta para o caminho que não pode quebrar: cadastrar e entrar, num navegador real.",
      "Escrevo do jeito que a pessoa usa: procuro o campo pelo rótulo e o botão pelo papel e nome. `getByRole` com o nome acessível tem um efeito bom, porque se o botão não tem nome, o teste não acha e eu descubro um problema de acessibilidade junto.",
      "A armadilha é testar a implementação, como conferir que uma função interna foi chamada. O teste quebra em toda refatoração e passa quando a tela está errada. Outra é medir qualidade por cobertura: dá para executar a linha sem verificar nada. Pergunto de cada teste que defeito real ele pegaria.",
    ],
    followUps: [
      "O que você simularia e o que deixaria real no teste de componente?",
      "Quando faz sentido usar `data-testid`?",
    ],
    topicIds: ["fe-testes-de-interface", "fe-formularios"],
  },
  {
    id: "fe-teste-que-falha-as-vezes",
    category: "fe-testes",
    level: "pleno",
    question:
      "Um teste de navegador passa na sua máquina e falha de vez em quando no pipeline. Qual é o seu método?",
    answer: [
      "Não mando rodar de novo e sigo em frente. Abro o registro da execução que falhou, com vídeo, rede e estado da página, e procuro o que o teste presumiu. As causas comuns são espera por tempo fixo, dado compartilhado entre testes, ordem de execução, relógio e fuso, animação e serviço externo.",
      'Exemplo: o teste clica e espera dois segundos por um aviso. No pipeline, mais lento, leva três. Troco a pausa por uma verificação que tenta até acontecer, como `await expect(page.getByRole("status")).toHaveText(...)`. Para reproduzir, rodo o teste dezenas de vezes com CPU limitada, até a falha deixar de ser acaso.',
      "A armadilha é aumentar o tempo limite ou ligar nova tentativa e esquecer. Isso esconde defeitos de verdade, porque às vezes quem é intermitente é o produto: um clique perdido antes de a página estar pronta também acontece com a pessoa. Se preciso isolar o teste por um tempo, registro com dono e prazo.",
    ],
    followUps: [
      "Como garantir que cada teste tenha os próprios dados?",
      "Que diferença entre a sua máquina e o pipeline você verifica primeiro?",
    ],
    topicIds: ["fe-testes-de-interface", "fe-publicar-e-medir"],
  },
  {
    id: "fe-teste-visual-que-vale",
    category: "fe-testes",
    level: "pleno",
    question: "Comparação de capturas de tela vale a pena? Como evitar que vire ruído?",
    answer: [
      "Vale para o que nenhum outro teste vê: o espaçamento que sumiu, a cor que mudou em doze lugares por causa de um token, o texto cortado. O teste funcional continua passando com o botão invisível atrás de uma camada. Uso em componentes do sistema de design, com os estados principais, e em poucas páginas críticas.",
      "O ruído vem de tudo o que varia sem ser defeito. Gero as imagens de referência no mesmo ambiente em que o pipeline compara, porque fonte e suavização mudam entre sistemas. Congelo data e dados, espero as fontes, deixo as animações paradas e mascaro o que é dinâmico. No Playwright, é o `toHaveScreenshot()` com essas opções.",
      "A armadilha é aprovar as diferenças em lote. Quando o time passa a atualizar a referência sem olhar, o teste só custa tempo. Por isso mantenho poucas capturas, cada uma pequena, e a revisão da imagem faz parte da revisão do código. Também não confundo com qualidade: a captura diz que mudou, não que ficou bom.",
    ],
    followUps: [
      "Como tratar uma diferença de um pixel que só aparece no pipeline?",
      "Que estados de um botão você capturaria?",
    ],
    topicIds: ["fe-testes-de-interface", "fe-tokens-e-sistema-de-design"],
  },

  // ---------------------------------------------------------------- Segurança (4)
  {
    id: "fe-chave-no-navegador",
    category: "fe-seguranca",
    level: "junior",
    question:
      "Para ganhar tempo, um colega chama a API da IA direto do navegador com a chave no código. O que você responde?",
    answer: [
      "Que a chave vira pública no instante em que a página carrega. Tudo o que chega ao navegador pode ser lido: no pacote, na aba de rede, no histórico do repositório. Variável de ambiente não salva se o valor é embutido no build, que é o que acontece com o prefixo `NEXT_PUBLIC_` no Next.js. Quem copiar a chave gasta por nossa conta.",
      "O caminho é uma rota nossa. O navegador manda a pergunta com a sessão da pessoa; o servidor confere quem é, limita tamanho e quantidade, escolhe o modelo e chama o provedor. De brinde, a instrução do sistema não fica exposta e dá para registrar o uso por pessoa.",
      "A armadilha é parar aí: uma rota aberta, sem sessão nem limite, é a mesma chave pública com outro endereço. E se a chave já foi para o repositório, apagar o arquivo não resolve, porque ela continua no histórico. Revogo, crio outra, olho o consumo do período e só depois limpo o código.",
    ],
    followUps: [
      "Como você limitaria o uso por pessoa nessa rota?",
      "Como impedir que uma chave volte a entrar no repositório?",
    ],
    topicIds: ["fe-seguranca-no-front", "fe-respostas-em-streaming", "fe-nextjs"],
  },
  {
    id: "fe-xss-com-react",
    category: "fe-seguranca",
    level: "pleno",
    question: "O React protege contra XSS? Onde a proteção acaba?",
    answer: [
      "Protege no caminho normal: texto colocado entre chaves é escapado e aparece como texto. XSS é quando dado de alguém vira código executado na página de outra pessoa, com acesso à sessão dela. O escape cobre a maioria dos casos do dia a dia.",
      "Acaba nas saídas que eu abro. `dangerouslySetInnerHTML` insere HTML cru. Link com endereço do usuário ainda pede conferência: o React 19 bloqueia `javascript:` no `href` do JSX, mas não no HTML inserido, e um `https` válido pode levar a um site falso. Então aceito só `https` e mostro o domínio de destino. SVG enviado por alguém e colado na página pode ter script. Biblioteca que mexe no DOM por fora não passa pelo React. Exemplo comum: o campo de biografia com formatação, salvo como HTML e exibido sem limpeza.",
      "Quando preciso de HTML, limpo com uma biblioteca mantida, com lista do que é permitido, o mais perto possível da exibição. Uma CSP (política que diz ao navegador que scripts aceitar) sem `unsafe-inline` reduz o dano se algo escapar. A armadilha é limpar com expressão regular ou confiar que o dado foi limpo na entrada: ele pode ter chegado por outro caminho.",
    ],
    followUps: [
      "Que diferença faz um cookie de sessão com `HttpOnly` se houver XSS?",
      "Como você ligaria uma CSP num sistema que já está no ar sem quebrá-lo?",
    ],
    topicIds: ["fe-seguranca-no-front", "fe-react-fundamentos"],
  },
  {
    id: "fe-markdown-que-vaza-dado",
    category: "fe-seguranca",
    level: "pleno",
    question:
      "O assistente lê páginas da web e mostra respostas em Markdown. Que risco a imagem na resposta traz?",
    answer: [
      "Vazamento sem clique. Uma página lida pelo assistente pode ter texto escondido mandando incluir uma imagem cujo endereço carrega dados da conversa. O modelo escreve o Markdown, a tela cria a imagem, e o navegador busca aquele endereço sozinho. O dado foi embora no pedido, e a pessoa viu, no máximo, uma imagem quebrada.",
      "Trato a saída do modelo como entrada de um desconhecido. Na exibição, só aceito imagem de origens conhecidas ou não exibo imagem nenhuma; link mostra o destino e aceita só protocolos esperados; HTML é removido. A CSP com `img-src` restrito é a segunda barreira, para o dia em que o renderizador falhar.",
      "Do outro lado, diminuo o que o assistente enxerga e faz quando está lendo conteúdo de fora. A armadilha é tentar resolver com uma instrução para o modelo ignorar ordens de páginas: ajuda, mas não garante. Também confiro o padrão da biblioteca de Markdown, porque há as que aceitam imagem de qualquer lugar se ninguém configurar.",
    ],
    followUps: [
      "Que outros elementos além de imagem fazem o navegador disparar um pedido?",
      "Como escrever um teste automático para esse caso?",
      "O que muda quando o assistente também executa ações?",
    ],
    topicIds: ["fe-seguranca-no-front", "fe-respostas-em-streaming"],
  },
  {
    id: "fe-botao-escondido-nao-protege",
    category: "fe-seguranca",
    level: "junior",
    question: "O botão de excluir só aparece para administradores. A exclusão está protegida?",
    answer: [
      "Não. Esconder o botão é conveniência para a pessoa. Qualquer um consegue repetir o pedido pela aba de rede ou por linha de comando, trocando o identificador. A proteção é o servidor conferir, em cada pedido, quem é a pessoa e se ela pode excluir aquele item específico.",
      "Isso vale para Server Actions do Next.js, que parecem função local e são chamadas por `POST`. Os argumentos chegam do cliente, então valido o formato e verifico a permissão dentro da ação, mesmo que a página já exija login. Exemplo: `excluirPedido(id)` precisa checar se o pedido é da empresa daquela pessoa, não só se ela está logada.",
      "A armadilha é verificar o papel e esquecer o dono do registro: um administrador da empresa A não pode apagar o pedido da empresa B. Na interface, ainda escondo ou explico por que a ação não está disponível, e trato a negativa do servidor com uma mensagem clara, porque a permissão pode ter mudado com a tela aberta.",
    ],
    followUps: [
      "É melhor esconder a ação ou mostrá-la desabilitada com explicação?",
      "Como você testaria essa regra de forma automática?",
    ],
    topicIds: ["fe-seguranca-no-front", "fe-nextjs", "fe-dados-e-mutacoes"],
  },

  // ---------------------------------------------------------------- Pensamento crítico e criativo (4)
  {
    id: "fe-codigo-de-ia-que-funciona",
    category: "fe-critica",
    level: "junior",
    question:
      "A IA entregou um componente que funciona no primeiro teste. Como você decide se aceita?",
    answer: [
      "Funcionar no primeiro teste diz que o caminho feliz existe. Eu leio o código até conseguir explicá-lo, comparo com o pedido e procuro o que não foi dito: teclado, texto longo, lista vazia, erro de rede, tela estreita. Se há uma função que não conheço, abro a documentação, porque nome inventado e API antiga vêm com a mesma segurança do resto.",
      "Exemplo: um campo de sugestões que parecia pronto. Com o teclado, a seta mexia a página; com rede lenta, aparecia resultado do termo anterior; e o estado estava duplicado em três lugares. Nada disso surgia clicando com o mouse em rede rápida.",
      "A armadilha é pedir para a mesma IA confirmar que está certo: ela tende a concordar e a elogiar. Prefiro pedir três jeitos de quebrar o componente e testar cada um. E aceito com tranquilidade o que eu consigo manter sem ela. Se não consigo, o que tenho é uma dívida que funciona.",
    ],
    followUps: [
      "Que sinais no código fazem você desconfiar mais rápido?",
      "Quando é melhor descartar e escrever do zero?",
      "Como você registra o que aprendeu para o próximo pedido?",
    ],
    topicIds: ["fe-pensamento-critico", "fe-claude-code-no-front", "fe-testes-de-interface"],
  },
  {
    id: "fe-sair-da-primeira-ideia",
    category: "fe-critica",
    level: "junior",
    question:
      "Você precisa propor uma tela diferente das dos concorrentes. Como gera ideias que não sejam variação da mesma?",
    answer: [
      "Separo gerar de julgar. Primeiro escrevo a tarefa em uma frase e faço dez esboços rápidos em papel, sem descartar. Os três primeiros costumam ser o que todo mundo faz; por isso não paro neles. Depois uso restrições que obrigam a mudar: e se não houvesse menu, e se fosse só texto, e se a pessoa tivesse três segundos.",
      "Também busco analogia fora do assunto. Para um controle de remédios, a referência que mudou o projeto foi a caixinha com os dias da semana, e não outro aplicativo de saúde: a tela virou uma grade da semana, em vez de uma lista de alarmes. Só então escolho, com critério escrito antes: serve à tarefa, cabe no prazo, funciona no pior caso.",
      "A IA entra depois dos meus esboços, para combinar e contrariar. Se ela fala primeiro, eu fico preso na ideia dela, que é a média do que já existe. A outra armadilha é confundir diferente com melhor: padrão conhecido em formulário e navegação poupa esforço da pessoa, e eu guardo a novidade para onde ela ajuda.",
    ],
    followUps: [
      "Como você apresenta três direções sem parecer indeciso?",
      "O que faz quando a melhor ideia não cabe no prazo?",
    ],
    topicIds: ["fe-processo-criativo", "fe-repertorio-e-referencias", "fe-direcao-de-arte-com-ia"],
  },
  {
    id: "fe-pedido-que-e-solucao",
    category: "fe-critica",
    level: "pleno",
    question: 'Chega o pedido: "coloque um carrossel na página inicial". O que você faz?',
    answer: [
      "Trato como solução de alguém para um problema que ainda não me contaram. Pergunto o que está acontecendo hoje e como saberemos que melhorou. Muitas vezes a resposta é que três áreas querem espaço no topo. Isso é um problema de prioridade entre áreas, e o carrossel só o esconde.",
      "Aí levo opções com consequência: um destaque só, escolhido por critério combinado; dois blocos fixos, menores, ambos visíveis; ou destaque diferente por tipo de visitante. Mostro também o custo do carrossel: conteúdo que a pessoa não vê se não esperar, controle por teclado, botão de pausa se ele anda sozinho, e peso de imagem na parte mais sensível da página.",
      'A armadilha é virar a pessoa que só diz "não". Se depois da conversa o carrossel continuar sendo a decisão, faço bem feito e combino como medir. A outra é fazer calado e reclamar depois. O meu papel é deixar a decisão informada, não ganhar a discussão.',
    ],
    followUps: [
      "E se quem pediu for a diretoria e não houver tempo para conversa?",
      "Que evidência faria você mudar de ideia e defender o carrossel?",
    ],
    topicIds: ["fe-pensamento-critico", "fe-ux-e-fluxos", "fe-critica-de-design"],
  },
  {
    id: "fe-numero-que-subiu",
    category: "fe-critica",
    level: "pleno",
    question: "Depois do redesenho, os cadastros subiram. O redesenho funcionou?",
    answer: [
      "Pode ser, mas o antes e depois não prova. Pergunto o que mais mudou no período: campanha, época do ano, preço, outra versão no ar. Depois, o que exatamente subiu: a quantidade ou a proporção de quem visita? Se entrou o dobro de visitantes, o número de cadastros sobe até com uma tela pior.",
      "Procuro também o que pode ter piorado junto. Esconder um campo do formulário aumenta o cadastro e pode aumentar o abandono na etapa seguinte. Para responder com segurança, comparo as duas versões ao mesmo tempo, com pessoas sorteadas, uma métrica principal e o tamanho da amostra definidos antes de olhar.",
      'Quando não há volume para experimento, digo isso com clareza e junto outras evidências: gravações, teste com cinco pessoas, queda em cada etapa. A armadilha é olhar vinte métricas até achar uma que subiu, ou encerrar o experimento no primeiro dia favorável. Prefiro escrever "compatível com melhora, ainda sem prova" e dizer qual é o próximo passo.',
    ],
    followUps: [
      "Que métrica de proteção você acompanharia junto?",
      "O que faz quando o experimento termina sem diferença?",
    ],
    topicIds: ["fe-pensamento-critico", "fe-publicar-e-medir", "fe-visualizacao-de-dados"],
  },

  // ---------------------------------------------------------------- Comportamental (3)
  {
    id: "fe-discordar-do-design",
    category: "fe-comportamental",
    level: "junior",
    question: "Conte de uma vez em que você discordou de uma decisão de design. Como conduziu?",
    answer: [
      "Conto um caso real em quatro partes: a situação, o que eu via, o que fiz e como terminou. O que quem entrevista quer saber é se eu discuto com base na tarefa da pessoa e se consigo seguir junto depois da decisão, mesmo quando não é a minha.",
      "Exemplo de estrutura: o filtro ficava atrás de um ícone sem texto. Eu achava que ninguém encontraria. Em vez de discutir gosto, montei as duas versões em uma hora e pedimos a quatro colegas de outra área que filtrassem a lista. Três não acharam o ícone. A designer manteve o visual que queria e acrescentou o rótulo.",
      "Também vale contar o contrário, quando o teste mostrou que eu estava errado, porque isso passa mais confiança do que uma história em que sempre tenho razão. A armadilha é falar mal da outra pessoa ou inventar um conflito perfeito: as perguntas seguintes vão ao detalhe, e história montada não aguenta.",
    ],
    followUps: [
      "O que você faria se o teste tivesse empatado?",
      "Quando você para de argumentar e segue a decisão?",
    ],
    topicIds: ["fe-critica-de-design", "fe-entrevistas"],
  },
  {
    id: "fe-defeito-que-voce-publicou",
    category: "fe-comportamental",
    level: "pleno",
    question: "Fale de um defeito que você colocou em produção. O que aconteceu depois?",
    answer: [
      "Escolho um caso com consequência de verdade e conto sem rodeio o que foi meu. A sequência que mostro é: como soubemos, o que fiz primeiro para parar o dano, como achei a causa e o que mudou no processo. Nessa ordem, porque reverter vem antes de entender.",
      "Exemplo de estrutura: publiquei uma mudança no formulário que apagava os campos quando o servidor recusava o envio. O suporte avisou. Voltei à versão anterior em minutos, avisei quem tinha sido afetado e só depois investiguei. A causa era um estado reiniciado no lugar errado. Acrescentei um teste do envio recusado e um alerta para aumento de erro nessa etapa.",
      'A armadilha é escolher um defeito inofensivo para parecer bem ou terminar em "passei a ter mais cuidado". Cuidado não é mecanismo. O que convence é apontar o que hoje impediria o mesmo erro mesmo num dia ruim, e reconhecer o que ainda ficou sem proteção.',
    ],
    followUps: [
      "Como você avisou as pessoas afetadas?",
      "O que teria feito vocês descobrirem antes do suporte?",
    ],
    topicIds: ["fe-publicar-e-medir", "fe-entrevistas", "fe-testes-de-interface"],
  },
  {
    id: "fe-como-voce-usa-ia",
    category: "fe-comportamental",
    level: "junior",
    question: "Como você usa IA no trabalho, e o que não deixa por conta dela?",
    answer: [
      "Respondo com um trabalho concreto, do pedido ao resultado, e não com uma lista de ferramentas. Por exemplo: uso para gerar variações de um componente a partir de um contrato que eu escrevi, para listar casos de teste que esqueci e para explicar código que não conheço. Mostro o que pedi, o que veio errado e como percebi.",
      "O que fica comigo: decidir o problema, escolher entre as opções, conferir na documentação, testar com teclado e em aparelho lento, e responder pelo que foi publicado. Também não colo dado de cliente, segredo ou código restrito sem saber o que o acordo da empresa permite.",
      "A armadilha tem dois lados. Fingir que não uso soa falso; dizer que ela faz tudo levanta a pergunta sobre o que sobra para mim. Num desafio de contratação, pergunto se pode usar e declaro como usei. E me preparo para explicar qualquer linha entregue, porque é isso que vão perguntar.",
    ],
    followUps: [
      "Conte de uma vez em que a IA fez você perder tempo.",
      "O que você faz para continuar aprendendo, e não só aceitando?",
      "Como você revisa um código grande gerado por outra pessoa com IA?",
    ],
    topicIds: ["fe-como-usar-este-roadmap", "fe-entrevistas", "fe-claude-code-no-front"],
  },
];
