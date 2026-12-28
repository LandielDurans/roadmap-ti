import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_04: Topic[] = [
  defineTopic("ae-servico-http-em-python", {
    summary:
      "Pôr a triagem atrás de um endereço que outros programas chamam, com entrada conferida antes de gastar, resposta com campos fixos e um erro que diz ao cliente o que fazer.",
    why: "Um script serve a quem o escreveu. Assim que a tela de atendimento e o aplicativo da loja precisam da mesma triagem, ela vira serviço, e quem chama não vê o seu código: só vê o que volta. Se tudo que dá errado volta como 500, a equipe do outro lado repete o que nunca vai passar e desiste do que passaria em dez segundos. Separar a culpa do cliente, a sua e a do fornecedor é o que transforma uma falha em instrução. E recusar um corpo vazio na porta sai de graça, enquanto mandá-lo ao modelo custa.",
    subtopics: [
      {
        id: "ae-servico-http-em-python--corpo-conferido-antes",
        text: 'Descreva o corpo com um tipo: `texto: str = Field(min_length=1, max_length=2000)`. O FastAPI recusa o que não cabe antes de entrar na sua função, e `extra="forbid"` acusa o campo escrito errado, que sem isso some calado',
      },
      {
        id: "ae-servico-http-em-python--resposta-com-tipo",
        text: "Declare também a saída, `-> Triagem`: a resposta é filtrada por esse tipo. Se o adaptador devolver um campo interno a mais, ele não vai junto; devolver um dicionário qualquer publica o que você nem sabia que estava lá",
      },
      {
        id: "ae-servico-http-em-python--pecas-injetadas",
        text: "Rota é a função que atende um endereço, e ela pede o que usa com `Depends`: a porta do modelo, a sessão do banco, a conta. No teste, `app.dependency_overrides[modelo] = duble` troca a peça sem mexer na rota, e nenhuma chamada paga acontece",
      },
      {
        id: "ae-servico-http-em-python--recurso-da-partida",
        text: 'Cliente HTTP e conexões com o banco nascem na partida e fecham no fim, com `Depends(..., scope="lifespan")`. Criar um por pedido refaz a conexão toda vez. São por processo: 4 processos com 10 conexões ocupam 40 no banco',
      },
      {
        id: "ae-servico-http-em-python--prazo-que-engana",
        text: "O prazo padrão do HTTPX é de 5 segundos de silêncio, não de duração. Modelo que pensa 20 segundos sem mandar nada estoura; resposta que pinga um pedaço por segundo nunca estoura. Ajuste o de leitura e ponha `asyncio.timeout` no total",
      },
      {
        id: "ae-servico-http-em-python--problema-com-nome",
        text: "Erro sai como `application/problem+json`, o formato da RFC 9457: `type` é o endereço fixo do problema, e é por ele que o programa decide; `title` e `detail` são para gente ler. O 422 do FastAPI não vem assim: troque o tratador de `RequestValidationError`. Pilha de erro e texto do fornecedor ficam no registro",
      },
      {
        id: "ae-servico-http-em-python--de-quem-e-a-culpa",
        text: "Código pela culpa: 422 corpo inválido, 429 passou do seu limite, 502 o fornecedor devolveu algo inútil, 503 sem capacidade agora (com `Retry-After`), 504 ele não respondeu a tempo. O 401 que ele deu à sua chave é problema seu, nunca do cliente",
      },
      {
        id: "ae-servico-http-em-python--identidade-na-borda",
        text: "Quem chama é identificado na borda, num só lugar, e a rota já recebe a conta pronta. Um teste lê os caminhos do `/openapi.json`, chama cada um sem credencial e espera 401: é assim que se acha a rota nova que esqueceram aberta",
      },
      {
        id: "ae-servico-http-em-python--contrato-no-repositorio",
        text: "O `openapi.json` sai do código; guarde uma cópia no Git e compare a cada mudança. Campo que sumiu ou ficou obrigatório aparece na revisão, antes de o aplicativo de outra equipe parar numa sexta à noite",
      },
    ],
    tools: [
      "FastAPI, com a página `/docs` que ele mesmo gera",
      "`TestClient` dentro de `with`, para a partida e o fim rodarem no teste",
      "HTTPX, ou a continuação HTTPX2 da equipe do Pydantic, com um cliente só por processo",
      "`curl -i`, para ver o código e o corpo do erro como o cliente vê",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FastAPI: tutorial em português",
        url: "https://fastapi.tiangolo.com/pt/tutorial/",
        free: true,
        lang: "pt-BR",
        note: "Tradução feita por IA com orientação humana, segundo a própria página.",
      },
      {
        kind: "documentacao",
        title: "FastAPI: dependências que duram do ligar ao desligar",
        url: "https://fastapi.tiangolo.com/pt/advanced/lifespan/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "RFC 9457: detalhes de problema em APIs HTTP",
        url: "https://www.rfc-editor.org/rfc/rfc9457.html",
        free: true,
        lang: "en",
        note: "Leia a seção 3 inteira; são poucas páginas.",
      },
      {
        kind: "documentacao",
        title: "HTTPX: os quatro prazos e o que cada um mede",
        url: "https://www.python-httpx.org/advanced/timeouts/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a IA de cliente impaciente: ela só recebe o `openapi.json` e as respostas de erro, sem o código, e tenta escrever a integração. O que ela tiver de adivinhar é buraco no contrato. Pedir o serviço pronto rende uma rota que funciona e erros que ninguém entende.",
      prompt: `Você vai integrar um aplicativo com uma API que não conhece. Só pode usar o que está abaixo; não peça o código do servidor.

openapi.json: [cole]
Seis respostas de erro reais, com código, cabeçalhos e corpo: [cole]

Primeiro, monte a tabela de decisão do seu cliente, uma linha por erro:
problema | o que mostro à pessoa | tento de novo? depois de quanto tempo? | quem precisa agir (pessoa, nós, dono da API)

Depois liste, com a linha do contrato que faltou:
- o que você teve de adivinhar;
- dois erros que chegam iguais e pediriam reações diferentes;
- texto interno que vazou para você (nome de biblioteca, de fornecedor, de tabela);
- limite que existe e não está escrito (tamanho, ritmo, espera máxima).

Por último, escreva os três testes que o dono da API deveria ter para nenhuma dessas dúvidas voltar. Só a descrição, sem código.

Se alguma resposta de erro não bater com o que o openapi.json promete, comece por ela.`,
    },
    challenge:
      "Publique na sua máquina o serviço da triagem com o modelo simulado: uma rota que recebe a mensagem e outra que devolve uma triagem já feita. Provoque sete situações: corpo vazio, texto de 50 mil letras, campo desconhecido, sem credencial, fornecedor lento, fornecedor que devolve lixo e chave do fornecedor recusada. Entregue a tabela com o código e o `type` de cada uma, os testes com o dublê, a contagem de chamadas ao modelo (as quatro primeiras têm de gastar zero) e o teste que percorre as rotas sem credencial.",
    mastery: [
      "Explica por que o corpo inválido não chega ao modelo e mostra o contador parado em zero.",
      "Escolhe o código de resposta dizendo de quem é a culpa e o que o cliente faz depois.",
      "Troca o modelo real pelo dublê num teste sem tocar na rota.",
      "Acha, comparando dois `openapi.json`, a mudança que quebraria um cliente.",
    ],
    selfCheck: [
      {
        question:
          "O fornecedor devolveu 401 porque a sua chave venceu. O que o seu serviço responde?",
        answer:
          "Um erro da faixa 500, com o alarme tocando do seu lado. Repassar o 401 faria o cliente achar que a credencial dele está errada; ele pediria outra, sairia da conta, abriria chamado. O contrato dele é com você, e do ponto de vista dele quem falhou foi o serviço. No registro interno, sim, guarde o código original e o identificador do pedido no fornecedor.",
      },
      {
        question:
          "O prazo está em 30 segundos, mas um pedido ficou aberto por quatro minutos. Como?",
        answer:
          "Prazo de leitura conta o silêncio entre dois pedaços, não a duração inteira. Se o fornecedor mandou um pedacinho a cada dez segundos, o relógio voltou a zero todas as vezes. Para limitar o conjunto, envolva a chamada num prazo total, menor que a espera aceita por quem chamou. Os dois convivem: um descobre a conexão morta cedo, o outro garante o fim.",
      },
      {
        question: "Vale a pena escrever `type` nos erros se já existe o código HTTP?",
        answer:
          "Vale quando dois problemas usam o mesmo código e pedem reações diferentes. Com 429, `limite por minuto` se resolve esperando, e `cota do mês esgotada` não. O programa do cliente compara o `type`, que é estável, em vez de procurar palavras dentro da mensagem, que alguém vai reescrever um dia. Para um problema comum, como página inexistente, o código sozinho já diz tudo.",
      },
    ],
  }),

  defineTopic("ae-streaming-de-ponta-a-ponta", {
    summary:
      "Levar a resposta em pedaços do fornecedor ao navegador sem que nada no caminho a segure, com fim explícito, erro que aparece no meio e um cancelamento que chega até quem está cobrando.",
    why: "Mostrar o texto nascendo parece detalhe de tela, e muito do que dá errado está no servidor. O proxy junta os pedaços e entrega tudo no final. A conexão cai e o cliente não sabe se acabou. A pessoa fecha a aba, e a geração segue até o último token, cobrada, para ninguém. Como o código 200 já foi enviado no primeiro pedaço, nenhum desses casos aparece na taxa de erro. O fluxo só está pronto quando você sabe dizer, de cada resposta, se ela terminou, foi interrompida ou quebrou, e quem pagou por ela.",
    subtopics: [
      {
        id: "ae-streaming-de-ponta-a-ponta--custo-de-ficar-aberto",
        text: "Cada fluxo ocupa uma conexão pelo tempo inteiro da geração. A resposta escrita ao cliente compensa; a triagem, que devolve dois campos, não: ninguém age com meio assunto, então entregue de uma vez e poupe a complicação",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--evento-com-nome",
        text: 'Dê nome, número e fim aos eventos: `ServerSentEvent(data=pedaco, event="texto", id="41")` e, no último, `event="fim"` com o motivo e o uso. Conexão que fecha sem o `fim` é queda, e quem lê precisa tratar assim',
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--repassar-sem-juntar",
        text: "Repasse cada pedaço com `yield` dentro do `async for`. Basta um `await resposta.aread()` no meio para o fluxo virar entrega única. A prova é medir dois relógios: quando o primeiro pedaço chegou a você e quando saiu",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--proxy-que-segura",
        text: "O proxy pode segurar tudo: o nginx vem com `proxy_buffering` ligado, e o cabeçalho `X-Accel-Buffering: no` desliga para aquela resposta. Ele também desiste depois de 60 segundos calado, por padrão; um comentário a cada 15 mantém viva",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--erro-depois-do-200",
        text: 'Erro no meio não tem mais código para mudar: mande `event="erro"` dizendo se vale tentar de novo e feche. E conte sucesso pelo evento final, não pelo status, senão o painel mostra tudo verde enquanto as respostas morrem',
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--retomar-pelo-id",
        text: "Ao reconectar, o `EventSource` manda `Last-Event-ID` sozinho; com `fetch`, mande você. Isso só ajuda se a geração existir fora da conexão: um trabalho grava os pedaços, e a conexão lê dali. Sem essa separação, reconectar é gerar tudo de novo e pagar duas vezes",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--quem-foi-embora",
        text: "Quando a pessoa sai, a função recebe `CancelledError` no ponto em que esperava. Abra a chamada ao fornecedor com `async with`, para que ela feche junto. Se você promete retomada, espere alguns segundos antes de cortar",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--o-que-ainda-esta-chegando",
        text: "O que apareceu não volta atrás: segure os últimos caracteres para um número de documento partido em dois pedaços não passar pelo filtro. Dado estruturado se valida inteiro; campo pela metade não aciona nada",
      },
      {
        id: "ae-streaming-de-ponta-a-ponta--gravar-o-terminado",
        text: "Grave a mensagem como pronta só depois do `fim`. A que parou no meio fica guardada com estado `interrompida` e tokens gastos, e não entra como resposta completa na próxima volta da conversa",
      },
    ],
    tools: [
      "`EventSourceResponse` do FastAPI, que já manda o comentário a cada 15 segundos",
      "`curl -N`, que mostra os pedaços na hora em que chegam",
      "Um nginx local na frente do serviço, com e sem `proxy_ignore_headers X-Accel-Buffering`: o FastAPI já manda o cabeçalho que desliga a retenção",
      "Modelo simulado que entrega aos poucos e sabe cair no meio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FastAPI: eventos enviados pelo servidor",
        url: "https://fastapi.tiangolo.com/pt/tutorial/server-sent-events/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "WHATWG: Server-sent events",
        url: "https://html.spec.whatwg.org/multipage/server-sent-events.html",
        free: true,
        lang: "en",
        note: "Veja o cabeçalho Last-Event-ID e as notas para quem escreve o servidor.",
      },
      {
        kind: "documentacao",
        title: "Claude: fluxo de mensagens, erro e recuperação",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/streaming",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "nginx: módulo de proxy (buffer, prazo de leitura, cliente que saiu)",
        url: "https://nginx.org/en/docs/http/ngx_http_proxy_module.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole a linha do tempo que você mediu, não o código, e peça que a IA aponte em que trecho os pedaços se juntaram. Ela raciocina bem sobre horários. Desconfie quando a solução dela para queda for reconectar e pedir de novo: pergunte quem paga a segunda geração.",
      prompt: `Tenho um fluxo de texto que passa por quatro pontos: fornecedor, meu serviço, proxy, navegador. Medi o horário de cada pedaço em cada ponto.

Tabela (pedaço | saiu do fornecedor | saiu do meu serviço | saiu do proxy | apareceu na tela): [cole umas 15 linhas]
Eventos que eu envio, com nome e campos: [cole]
O que acontece hoje quando a pessoa fecha a aba: [descreva, ou "não sei"]

1. Em que trecho os pedaços deixam de chegar um a um? Mostre com os horários e diga o que, naquele ponto, costuma causar isso.
2. Refaça a história de três finais: terminou, a rede caiu, a pessoa saiu. Para cada um: qual foi o último evento visto pelo navegador, o que ele conclui e se conclui certo.
3. Quem continua trabalhando depois que a pessoa sai? Siga a cadeia até o fornecedor e aponte o elo em que o aviso de parada se perde.
4. Dê uma linha de registro que, sozinha, permita separar os três finais amanhã.

Se a tabela não basta para afirmar algo, diga qual medição falta em vez de supor. Não escreva código de tela.`,
    },
    challenge:
      "Faça uma rota que transmite 60 pedaços do modelo simulado e monte quatro provas: a pessoa sai no sexto pedaço, o fornecedor cai no trigésimo, um nginx fica na frente e a conexão cai e volta com o último número. Conte quantos pedaços o simulado produziu em cada caso, com o cancelamento ligado e desligado. Entregue a contagem, as linhas de registro que diferenciam os finais, a medição do primeiro pedaço com e sem o proxy segurando e um parágrafo dizendo quanto custou, em pedaços, quem foi embora.",
    mastery: [
      "Prova com contagem que a geração parou quando a pessoa saiu.",
      "Diferencia, só pelo registro, resposta terminada, interrompida e quebrada.",
      "Encontra o ponto do caminho que está juntando os pedaços.",
      "Explica o que precisa existir no servidor para a retomada não gerar tudo de novo.",
    ],
    selfCheck: [
      {
        question:
          "Na sua máquina o texto aparece aos poucos; publicado, vem tudo de uma vez. O que mudou?",
        answer:
          "Entrou alguém no meio. O mais comum é o proxy guardando a resposta até enchê-la, ou uma compressão que espera bloco maior. Teste em ordem: chame o serviço direto com `curl -N`, depois pelo proxy, e compare os horários. Se o primeiro trecho está certo e o segundo não, a correção é de configuração ou de cabeçalho, e mexer no seu código não muda nada.",
      },
      {
        question: "Cancelar assim que a conexão cai é sempre o certo?",
        answer:
          "Depende do que você prometeu. Se a pessoa fechou a tela de uma resposta curta, pare já. Se ela está no celular, entrando num túnel, a queda dura segundos, e cortar joga fora o que já foi pago. Aí vale separar geração de conexão, guardar os pedaços e dar um prazo curto para ela voltar. Só cancele quando o prazo vencer, e registre qual dos dois aconteceu.",
      },
      {
        question:
          "O painel tem 99 em cada 100 respostas com 200, e chegam queixas de texto cortado. Por quê?",
        answer:
          "O 200 sai junto com o primeiro pedaço, antes de qualquer coisa dar errado. Queda, sobrecarga do fornecedor e limite de tamanho acontecem depois e não mudam mais o código. A medida certa é a parte dos fluxos que chegou ao evento final com motivo `fim`. Conte também os que terminaram sem evento nenhum: são os que o servidor nem percebeu que perdeu.",
      },
    ],
  }),

  defineTopic("ae-trabalho-longo-em-fila", {
    summary:
      "Tirar da requisição o que demora, devolver um endereço de acompanhamento e usar uma tabela como fila, com posse que vence, repetição que não grava dois resultados e uma caixa com dono para o que falhou.",
    why: "Resumir uma conversa de trezentas mensagens leva um minuto. Dentro de uma requisição, esse minuto depende de o navegador, o proxy e o servidor ficarem de pé juntos, e basta publicar uma versão nova para perder o trabalho de quem estava no meio. Na fila, o pedido sobrevive a tudo isso, e a pessoa vê em que pé está. O preço é outro tipo de problema: o trabalhador que cai depois de chamar o modelo e antes de anotar, o item que falha para sempre e trava os outros, a fila que cresce de madrugada. Todos têm solução curta, desde que pensada antes.",
    subtopics: [
      {
        id: "ae-trabalho-longo-em-fila--aceito-com-endereco",
        text: "Se pode passar do menor prazo do caminho, vira trabalho: responda `202` com `Location: /trabalhos/7f3` e `Retry-After: 5`. O endereço devolve o estado e, no fim, `303` para o resultado. Chave enviada pelo cliente evita criar o mesmo duas vezes",
      },
      {
        id: "ae-trabalho-longo-em-fila--estados-e-passagens",
        text: "Poucos estados e passagens escritas: `na_fila`, `rodando`, `pronto`, `falhou`, `cancelado`. Mude com `UPDATE ... WHERE id = %s AND estado = 'rodando'` e conte as linhas afetadas; zero quer dizer que alguém chegou antes",
      },
      {
        id: "ae-trabalho-longo-em-fila--tabela-como-fila",
        text: "Uma tabela já é fila: `UPDATE trabalhos SET estado = 'rodando' WHERE id = (SELECT id ... WHERE estado = 'na_fila' ORDER BY criado_em FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING id` pega e marca num passo só. Com o `SELECT` sozinho, a trava acaba logo, e dois trabalhadores levam o mesmo item",
      },
      {
        id: "ae-trabalho-longo-em-fila--entrega-repetida",
        text: "Conte com entrega repetida: o trabalhador chama o modelo, cai antes de anotar, e outro pega o mesmo item. Essa chamada se paga de novo. O que se evita é o segundo resultado e a terceira chamada: grave com o id do trabalho como chave única e, antes de chamar, veja se ele já existe",
      },
      {
        id: "ae-trabalho-longo-em-fila--posse-que-vence",
        text: "Quem pega um item ganha posse com hora para acabar, `posse_ate = now() + interval '2 min'`, e renova enquanto trabalha. Uma varredura devolve os vencidos. Posse mais curta que a tarefa põe dois trabalhadores no mesmo item, os dois pagando",
      },
      {
        id: "ae-trabalho-longo-em-fila--caixa-dos-que-falharam",
        text: "Depois de três tentativas, o item vai para a caixa dos que falharam, com o último erro, a versão que rodou e um dono. O primeiro que cair ali já avisa alguém, e um botão devolve à fila depois do conserto. Sem isso, um item torto roda para sempre",
      },
      {
        id: "ae-trabalho-longo-em-fila--prioridade-que-envelhece",
        text: "Prioridade pura abandona o fim da fila num dia cheio. Some a espera à ordem, por exemplo um ponto a cada dez minutos: o pedido comum que aguarda há uma hora chega a 6 e passa na frente do urgente de peso 5 que acabou de entrar",
      },
      {
        id: "ae-trabalho-longo-em-fila--fila-que-so-cresce",
        text: "Chegam 10 por segundo e saem 8: em uma hora sobram 7.200, e com 6 chegando leva mais uma hora para limpar. Vigie a idade do item mais velho, não o tamanho, e combine antes se vai recusar, separar os antigos ou atender os novos primeiro",
      },
    ],
    tools: [
      "PostgreSQL só na sua máquina, com uma tabela `trabalhos`: `docker run --rm -p 127.0.0.1:5432:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres`. Assim ele abre sem senha: serve porque só a sua máquina alcança a porta, e nunca em servidor. Contêiner se explica mais adiante neste ato; aqui basta instalar o Docker e copiar",
      "Dois ou três terminais rodando o mesmo trabalhador",
      "`kill -9` no meio da tarefa, para provocar o órfão",
      "Celery, quando a fila própria deixar de bastar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: padrão de solicitação e resposta assíncronas",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/asynchronous-request-reply",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: SELECT, com FOR UPDATE e SKIP LOCKED",
        url: "https://www.postgresql.org/docs/current/sql-select.html",
        free: true,
        lang: "en",
        note: "A própria página diz que a opção serve a tabelas usadas como fila.",
      },
      {
        kind: "documentacao",
        title: "AWS Builder Center: filas que acumulam mais do que esvaziam",
        url: "https://builder.aws.com/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Celery: tarefas, confirmação tardia e repetição",
        url: "https://docs.celeryq.dev/en/stable/userguide/tasks.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para achar o instante ruim: dê a sequência de passos do trabalhador e peça que ela o derrube entre cada par. É um exercício mecânico, em que a pessoa pula etapas. O que perder e o que refazer em cada caso é decisão sua, porque envolve dinheiro e promessa ao cliente.",
      prompt: `Vou descrever passo a passo o que o meu trabalhador de fila faz com um item. Você vai matar o processo entre cada dois passos.

Passos, na ordem exata, com o que é gravado em cada um: [ex.: 1 pega o item e marca rodando; 2 chama o modelo; 3 grava o resumo; 4 marca pronto]
Prazo da posse e como ela é renovada: [preencha]
Efeitos fora do banco: [chamada paga, e-mail, nenhum]

Tabela, uma linha por intervalo entre passos:
morreu entre | o que ficou gravado | quem percebe e quando | o que acontece ao rodar de novo | pago duas vezes? | visível para o cliente?

Em seguida:
- o mesmo exercício com DOIS trabalhadores vivos no mesmo item, porque a posse venceu cedo demais;
- a linha mais grave da tabela e a menor mudança de ordem ou de chave que a resolve;
- um item que falha todas as vezes: quantas chamadas ele gasta até parar?

Não proponha trocar a fila por outro produto. Se um passo da minha lista esconde duas gravações, separe-o e avise.`,
    },
    challenge:
      "Monte a fila em uma tabela e ponha três trabalhadores para resumir 40 conversas inventadas com o modelo simulado. Mate um deles à força no meio, plante dois itens que sempre falham e uma tarefa mais demorada que a posse. Entregue: a prova de que cada conversa tem exatamente um resumo, o número de chamadas ao modelo (e quantas foram repetidas), a caixa dos que falharam com motivo legível, as respostas do endereço de consulta do começo ao fim e um gráfico simples da idade do item mais velho enquanto entram mais do que saem.",
    mastery: [
      "Mostra dois trabalhadores pegando itens diferentes da mesma tabela, sem esperar um pelo outro.",
      "Recupera um item órfão sem intervenção e sem segundo resultado gravado.",
      "Calcula em quanto tempo uma fila acumulada esvazia, dadas a chegada e a saída.",
      "Explica o que o cliente vê em cada estado, inclusive quando falha.",
    ],
    selfCheck: [
      {
        question:
          "Por que não marcar o item como pronto antes de fazer o trabalho e evitar a repetição?",
        answer:
          "Porque troca um problema visível por um invisível. Se o processo cair depois da marca, ninguém refaz, e o cliente fica esperando um resumo que o sistema jura ter entregue. Repetir é tolerável quando o resultado tem chave única: se ele já foi gravado, a segunda vez o encontra e não paga; se a queda veio antes, custa uma chamada a mais e nada sai em dobro. Marcar antes só cabe no que pode se perder sem que ninguém sinta falta.",
      },
      {
        question: "A fila tem 20 mil itens. Isso é ruim?",
        answer:
          "O número sozinho não responde. Se saem 200 por segundo, são menos de dois minutos; se sai um por segundo, passa de cinco horas. Olhe a idade do item mais antigo e se ela está subindo. Idade estável com fila grande é volume; idade subindo é falta de braço ou gente travada num item ruim. O alarme vai na idade, com o limite que você prometeu ao cliente.",
      },
      {
        question: "Quando a tabela como fila deixa de servir?",
        answer:
          "Quando atrapalha ou limita. Atrapalha se a busca por itens e a limpeza dos prontos disputam o banco com o atendimento. Limita se três sistemas precisam receber o mesmo acontecimento, ou se alguém quer reler o que passou na semana. Antes disso, ela tem uma vantagem difícil de igualar: o trabalho e o dado mudam juntos, na mesma transação, e tudo se investiga com `SELECT`.",
      },
    ],
  }),

  defineTopic("ae-conversas-no-banco", {
    summary:
      "Guardar a conversa de um jeito que responda, meses depois, o que foi perguntado, o que o modelo recebeu e que versão respondeu, e que saiba apagar tudo quando chega o prazo.",
    why: "A primeira versão guarda a conversa numa coluna só, um texto grande que cresce. Funciona até alguém perguntar três coisas: quanto custou esta conversa, por que ele respondeu isto na terça e onde estão os dados desta pessoa, que pediu exclusão. Nenhuma tem resposta. Separar conversa, mensagem, chamada e ação em tabelas próprias custa uma tarde e responde às três. O modelo não lembra de nada entre um pedido e outro: a memória do sistema é o seu banco, e o que ele guarda errado vira contexto errado na volta seguinte.",
    subtopics: [
      {
        id: "ae-conversas-no-banco--quatro-tabelas",
        text: "Quatro tabelas: `conversas`, `mensagens`, `chamadas` e `acoes`. Uma única resposta pode ter custado três chamadas ao modelo e duas consultas ao pedido; se tudo mora na linha da mensagem, o custo e a causa somem",
      },
      {
        id: "ae-conversas-no-banco--ordem-que-nao-disputa",
        text: "Ordem não vem do relógio, e `max(posicao) + 1` lido por dois envios dá o mesmo número. `UPDATE conversas SET proxima = proxima + 1 WHERE id = %s RETURNING proxima - 1` entrega um por vez; uma chave única em conversa e posição pega o resto",
      },
      {
        id: "ae-conversas-no-banco--mensagem-durante-a-resposta",
        text: "Decida o que fazer com a segunda mensagem enquanto a primeira ainda é respondida: esperar a vez ou cancelar e juntar as duas. Sem decisão, saem duas respostas cruzadas, e a segunda não sabe da primeira",
      },
      {
        id: "ae-conversas-no-banco--o-que-foi-enviado",
        text: "Guarde o que o modelo recebeu, não só o que a tela mostrou: versão da instrução, posições das mensagens incluídas, resumo usado, dados do pedido naquele instante. O histórico da tela não explica uma resposta que se apoiou num trecho cortado",
      },
      {
        id: "ae-conversas-no-banco--conversa-que-cresce",
        text: "Reenviar tudo cresce ao quadrado: 20 voltas de 500 tokens somam 105 mil tokens enviados. Mande as últimas voltas inteiras e um resumo do começo, gravado à parte com o intervalo que cobre. O original fica: resumo ruim se refaz",
      },
      {
        id: "ae-conversas-no-banco--coluna-ou-json",
        text: "O que se filtra, soma ou ordena vira coluna; a resposta crua do fornecedor vai em `jsonb`. Ele reordena as chaves e descarta a repetida, então, se precisar do texto idêntico para conferir assinatura, guarde como `json` ou texto",
      },
      {
        id: "ae-conversas-no-banco--uma-loja-nao-ve-a-outra",
        text: "`loja_id` em toda tabela e em todo `WHERE`. Política por linha no PostgreSQL segura a consulta em que alguém esqueceu o filtro, desde que o serviço não entre como dono da tabela nem como superusuário, que passam por cima dela",
      },
      {
        id: "ae-conversas-no-banco--vencer-e-apagar",
        text: "Com partição por mês, vencer é um `DROP TABLE`, não milhões de `DELETE`; a chave primária passa a incluir a data. Exclusão pedida por alguém alcança as cópias: resumo, cache, índice de busca, registro, conjunto de casos e backup",
      },
    ],
    tools: [
      "PostgreSQL num contêiner só na sua máquina, como no tópico da fila, com duas lojas inventadas",
      "Psycopg, sempre com `%s` e os valores à parte",
      "Dois terminais enviando para a mesma conversa ao mesmo tempo",
      "Lista escrita de todo lugar em que a conversa é copiada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: json e jsonb, diferenças e índices",
        url: "https://www.postgresql.org/docs/current/datatype-json.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: particionamento de tabelas",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: políticas de segurança por linha",
        url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
        free: true,
        lang: "en",
        note: "Repare em quem fica de fora da política.",
      },
      {
        kind: "documentacao",
        title: "Claude: compactação de conversas longas",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/compaction",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Psycopg: passar valores para a consulta",
        url: "https://www.psycopg.org/psycopg3/docs/basic/params.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve perguntas, não tabelas: escreva dez perguntas que alguém vai fazer ao banco daqui a seis meses e peça à IA que tente responder com o seu esquema. A que ela não consegue mostra a coluna que falta. Prazo de guarda e motivo de guardar vêm de quem responde pelos dados, não dela.",
      prompt: `Este é o esquema em que guardo conversas entre clientes e um assistente: [cole os CREATE TABLE]

Tente responder às perguntas abaixo com uma consulta cada. Quando o esquema não permitir, não improvise: diga qual informação nunca foi gravada.

P1. Quanto custou a conversa 812, somando tudo, inclusive tentativas que falharam?
P2. A resposta da mensagem 9 disse um prazo errado. O que exatamente o modelo leu para escrevê-la?
P3. Quais conversas atravessaram a troca da versão 3 para a 4 da instrução?
P4. Duas mensagens chegaram juntas. Qual foi respondida primeiro, e a segunda resposta levou a primeira em conta?
P5. Liste tudo que existe sobre a cliente C, em todas as tabelas.
P6. [uma pergunta da sua equipe]

Depois:
- para cada pergunta sem resposta, a menor mudança no esquema que a resolveria e se dá para preencher o passado;
- uma consulta minha que devolveria dado de outra loja se alguém esquecesse um filtro;
- em P5, o que continua existindo fora dessas tabelas, para eu completar a lista.

Não sugira trocar de banco.`,
    },
    challenge:
      "Modele e crie as quatro tabelas, com duas lojas e doze conversas inventadas, uma delas com 60 voltas. Dispare 20 envios simultâneos para a mesma conversa e prove que as posições saem de 1 a 20 sem falta nem repetição; repita com `max + 1` e mostre a diferença. Escreva a função que escolhe o que reenviar dentro de um teto de tokens. Por fim, exclua uma cliente e rode a sua própria busca por ela em todos os lugares. Entregue o esquema, as duas provas, a busca vazia e as cinco consultas que o esquema precisa responder.",
    mastery: [
      "Reconstrói, só com o banco, o que o modelo recebeu numa resposta antiga.",
      "Demonstra a corrida de ordem e o jeito de evitá-la.",
      "Justifica cada campo em coluna ou em JSON pela consulta que o usa.",
      "Lista onde a conversa foi copiada e prova que a exclusão chegou lá.",
    ],
    selfCheck: [
      {
        question: "Por que não ordenar as mensagens pela hora em que chegaram?",
        answer:
          "Duas podem ter a mesma hora, e servidores diferentes têm relógios que discordam por alguns milissegundos. Basta isso para a resposta aparecer antes da pergunta no texto que você manda ao modelo. Um número dado pelo banco, um por vez dentro da conversa, não tem esse defeito. A hora continua na tabela, para gente ler e para calcular demora.",
      },
      {
        question:
          "Ativei a política por linha e, no meu teste, ela não filtrou nada. O que pode ser?",
        answer:
          "O mais provável é que o teste esteja entrando como dono da tabela ou como superusuário, e os dois ignoram a política por padrão. O serviço deve usar uma conta própria, sem posse das tabelas. Teste também o caso em que a loja não foi informada na conexão: o resultado certo é nenhuma linha ou um erro, nunca tudo. E mantenha o filtro na consulta; a política é a segunda barreira.",
      },
      {
        question: "Se eu guardo um resumo da conversa, posso apagar as mensagens antigas?",
        answer:
          "Não por causa do resumo. Ele é uma leitura do modelo e pode ter deixado de fora justamente o pedido do cliente; com o original, você refaz. As mensagens saem pelo prazo de guarda que a empresa definiu, e nesse dia o resumo sai também, porque conta a mesma história. Resumo que sobrevive ao original é dado pessoal que ninguém lembra que existe.",
      },
    ],
  }),

  defineTopic("ae-lotes-de-milhares", {
    summary:
      "Processar dezenas de milhares de registros que ninguém está esperando na tela, sabendo o custo antes, retomando do ponto certo depois e só trocando o dado antigo quando uma pessoa conferiu o novo.",
    why: "A loja tem cinquenta mil mensagens antigas sem assunto e quer todas classificadas. Um laço com cinquenta mil chamadas parece resolver, até cair no registro 31.207 às três da manhã sem que se saiba quais foram gravados. Trabalho em massa erra em massa: um engano na instrução se repete cinquenta mil vezes e já está no banco quando alguém percebe. Lote bem feito é menos sobre velocidade e mais sobre poder parar, continuar, desfazer e provar que a conta fecha. A espera também tem recompensa: os fornecedores cobram menos por quem aceita aguardar.",
    subtopics: [
      {
        id: "ae-lotes-de-milhares--tres-ritmos",
        text: "Três ritmos: agora (há alguém na tela), daqui a pouco (fila própria, com estado visível) e até amanhã (lote do fornecedor). Pergunte quem espera e até quando; na Claude, por exemplo, a maioria sai em uma hora e o limite é de 24",
      },
      {
        id: "ae-lotes-de-milhares--amostra-que-orca",
        text: "Antes de rodar tudo, rode 200 sorteados e multiplique: se a média é de 640 tokens de entrada, cinquenta mil registros são 32 milhões. Olhe também o maior deles, porque uma mensagem com um contrato colado muda a conta e o teto",
      },
      {
        id: "ae-lotes-de-milhares--nome-de-cada-item",
        text: "Cada item leva um nome seu, `msg-8841-v3`: o registro e a versão da instrução. É por ele que o resultado volta ao lugar. Nada de e-mail ou telefone ali; a Claude aceita só letras, números, hífen e sublinhado, até 64",
      },
      {
        id: "ae-lotes-de-milhares--fora-de-ordem",
        text: "O resultado chega fora de ordem e pela metade: junte pelo nome, nunca pela posição da linha. A conta final tem quatro parcelas, prontos, com erro, vencidos e cancelados, e a soma tem de dar o que foi enviado",
      },
      {
        id: "ae-lotes-de-milhares--ponto-de-retomada",
        text: "Grave o número do lote no instante em que ele é criado. Se o programa cair entre criar e gravar, rodar de novo paga o lote inteiro outra vez; antes de criar, liste os que já existem. Blocos de mil dão um ponto de volta a cada mil",
      },
      {
        id: "ae-lotes-de-milhares--so-os-que-falharam",
        text: "Reprocesse só o que falhou, separado por causa: pedido inválido precisa de conserto antes, vencido basta reenviar, cortado precisa de mais espaço. Confira o motivo de parada também nos que vieram como sucesso",
      },
      {
        id: "ae-lotes-de-milhares--gente-antes-de-gravar",
        text: "Uma pessoa confere cem sorteados, mais todos os de categoria rara, antes de qualquer gravação. Zero erro em cem ainda deixa espaço para uns três em cada cem no total; em cinquenta mil, são 1.500, e é com esse número que se decide",
      },
      {
        id: "ae-lotes-de-milhares--trocar-de-uma-vez",
        text: "Grave numa tabela de espera, compare as contagens e troque os nomes numa transação só, guardando a antiga para voltar atrás. E baixe logo o resultado: ele some do fornecedor, na Claude depois de 29 dias",
      },
    ],
    tools: [
      "Arquivo JSONL com um pedido por linha e nome próprio",
      "Tabela de controle com lote, item, estado e tentativa",
      "Tabela de espera com o mesmo formato da definitiva",
      "Planilha sorteada para a conferência de quem conhece o assunto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: processamento em lote, limites e resultados",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/batch-processing",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenAI: API de lotes",
        url: "https://developers.openai.com/api/docs/guides/batch",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: linhas de processamento de dados",
        url: "https://sre.google/workbook/data-processing/",
        free: true,
        lang: "en",
        note: "Procure a mudança em duas fases e os pontos de retomada.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA um roteiro de interrupção: onde o seu programa pode cair e o que você rodaria em seguida. Se em algum ponto a resposta for `comece do zero`, falta gravar alguma coisa. A leitura da amostra de cem é sua e de quem conhece o assunto: pedir ao mesmo tipo de modelo que confira o próprio trabalho repete o engano.",
      prompt: `Vou rodar um processamento em massa e quero o plano escrito antes de gastar.

Quantos registros: [número]
Resultado de uma amostra de 200: média e maior valor de tokens de entrada e de saída: [preencha]
O que acontece com cada resultado: [ex.: preenche a coluna "assunto"]
Quem usa essa coluna hoje: [relatório, tela, outra equipe]
Prazo: [até quando precisa estar pronto]

Escreva o plano em sete blocos, cada um com no máximo cinco linhas:
(a) conta de tokens, com o cenário médio e o pior, deixando a multiplicação à vista;
(b) tamanho dos blocos e por quê;
(c) o que é gravado antes, durante e depois de cada bloco;
(d) quatro pontos em que o programa pode cair e o comando que eu rodo em cada um;
(e) quais registros vão para a conferência humana e quantos erros me fariam parar tudo;
(f) a troca do dado antigo pelo novo e como voltar;
(g) a conta que tem de fechar no fim, com as parcelas nomeadas.

Marque com [CONFIRMAR] todo limite de fornecedor que você citar. Se com esses números o melhor caminho for uma fila comum ou uma regra por palavra-chave, diga isso primeiro.`,
    },
    challenge:
      "Gere 5 mil mensagens inventadas e classifique todas com um fornecedor de lotes simulado por você: ele demora, devolve fora de ordem, erra 2 em cada 100, vence 1 em cada 100 e corta algumas. Derrube o seu programa duas vezes, uma logo depois de criar um bloco. Entregue a estimativa feita com a amostra e o gasto real, a prova de que nenhum bloco foi criado em dobro, a conta final com as quatro parcelas, a planilha de cem conferidos com o veredito e a troca de tabelas com o comando que a desfaz.",
    mastery: [
      "Estima o total a partir da amostra e explica a diferença para o gasto real.",
      "Retoma depois da queda sem pagar de novo pelo que já foi feito.",
      "Decide, com o resultado da amostra conferida, se grava ou se volta à instrução.",
      "Desfaz a gravação com um comando e prova que o dado antigo voltou.",
    ],
    selfCheck: [
      {
        question:
          "Se é tudo a mesma tarefa, por que não abrir quinhentas chamadas ao mesmo tempo e acabar logo?",
        answer:
          "Você bateria no limite do fornecedor e, pior, tomaria a cota de quem está atendendo cliente naquele momento. Quem não tem pressa deve usar o caminho feito para isso, que tem limites próprios e costuma custar menos. Se precisar ficar na API comum, reserve uma fatia pequena da cota para o lote e deixe que ele encolha quando o atendimento apertar.",
      },
      {
        question: "Na amostra de cem, uma pessoa achou quatro erros. Gravo os cinquenta mil?",
        answer:
          "Abra os quatro antes de responder. Se têm a mesma causa, como toda menção a boleto virando `outro`, conserte a instrução e refaça: em massa, um defeito desses são centenas de registros iguais. Se são casos em que duas pessoas também discordariam, compare com a taxa de hoje e com o uso da coluna. Para um relatório pode bastar; para mandar mensagem ao cliente, talvez não.",
      },
      {
        question:
          "O lote terminou com sucesso, mas trezentos registros ficaram vazios. Onde procurar?",
        answer:
          "Na conta das parcelas. `Terminou` quer dizer que o fornecedor acabou de processar, não que todos deram certo: itens com erro ou vencidos ficam de fora dos prontos. Depois olhe os prontos com motivo de corte ou recusa, que trazem pouco ou nada. Por fim, compare os nomes enviados com os recebidos; dois itens com o mesmo nome, e um apaga o outro na gravação.",
      },
    ],
  }),

  defineTopic("ae-empacotar-o-servico", {
    summary:
      "Fechar o serviço numa imagem que roda igual na sua máquina e no servidor, recebe a configuração de fora, responde se está viva ou pronta e termina o que começou antes de sair.",
    why: "Na sua máquina funciona porque ela tem a versão certa do Python, um arquivo `.env` esquecido e um banco que você ligou ontem. A imagem de contêiner obriga a declarar tudo isso. O que ela não resolve sozinha é o comportamento: um serviço que diz estar pronto antes de alcançar o banco recebe pedidos que vai perder, e um que consulta o modelo pago para provar que está vivo transforma uma falha do fornecedor em reinício geral. Com chamadas que duram meio minuto, até desligar exige cuidado, porque o prazo comum de parada é menor que a resposta em andamento.",
    subtopics: [
      {
        id: "ae-empacotar-o-servico--imagem-enxuta",
        text: "Dois estágios: um instala, o outro recebe só o que roda, com `USER app` em vez de administrador. O `.dockerignore` deixa fora `.env`, `.git` e a pasta de dados, que de outro jeito viajam dentro da imagem para quem a baixar",
      },
      {
        id: "ae-empacotar-o-servico--camadas-na-ordem",
        text: "O que muda pouco vem antes: copie `pyproject.toml` e `uv.lock`, rode `uv sync --frozen --no-install-project` e só então copie o código. Trocar uma linha do programa deixa de reinstalar todas as bibliotecas",
      },
      {
        id: "ae-empacotar-o-servico--mesma-imagem-outro-ambiente",
        text: "A imagem testada é a imagem publicada; o que muda entre os dois lugares entra por variável de ambiente. Um `.env.exemplo` no Git lista todas, com valor falso. Se foi preciso reconstruir para trocar de modelo, algo ficou preso dentro",
      },
      {
        id: "ae-empacotar-o-servico--segredo-montado",
        text: "`ARG` e `ENV` com chave ficam gravados na imagem final, mesmo que uma linha depois apague. Na construção, use `RUN --mount=type=secret`; na execução, arquivo montado ou cofre. Confira com `docker history --no-trunc`",
      },
      {
        id: "ae-empacotar-o-servico--tres-perguntas-de-saude",
        text: "Três perguntas diferentes: já terminou de iniciar? está travado? pode receber pedido agora? Errar a segunda reinicia o processo; errar a terceira só o tira da fila de atendimento. Banco fora do ar é assunto da terceira",
      },
      {
        id: "ae-empacotar-o-servico--saude-sem-modelo",
        text: "A checagem não chama o modelo: uma a cada dez segundos são 8.640 por dia em cada cópia. E, se o fornecedor cair, todas as cópias se declaram mortas juntas. O estado dele sai do resultado das últimas chamadas de verdade",
      },
      {
        id: "ae-empacotar-o-servico--sair-sem-largar",
        text: 'Ao receber o aviso de parada, pare de aceitar, termine o que está aberto e devolva à fila o resto. O Docker espera 10 segundos e o Kubernetes, 30, por padrão; ajuste à sua resposta mais longa. Use `CMD ["fastapi", "run", ...]` em lista, para o aviso chegar ao programa',
      },
      {
        id: "ae-empacotar-o-servico--tudo-com-um-comando",
        text: "`docker compose up` sobe serviço, trabalhador (a mesma imagem, outro comando) e banco, sem chave nenhuma. `condition: service_healthy` espera o banco responder, não só ligar. Publique só a porta do serviço, como `127.0.0.1:8000:8000`: sem o endereço ela abre para a rede. A do banco, nunca",
      },
    ],
    tools: [
      "Docker ou Podman, com Compose",
      "uv, para instalar pela trava dentro da imagem",
      "`docker history` e `docker stop`, para conferir segredo e parada",
      "Um clone limpo do repositório em outra pasta, como prova",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FastAPI em contêineres",
        url: "https://fastapi.tiangolo.com/pt/deployment/docker/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "uv: usar em imagens Docker",
        url: "https://docs.astral.sh/uv/guides/integration/docker/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: segredos durante a construção",
        url: "https://docs.docker.com/build/building/secrets/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Os doze fatores: configurações",
        url: "https://12factor.net/pt_br/config",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: sondas de início, vida e prontidão",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/probes/",
        free: true,
        lang: "en",
        note: "A advertência sobre a sonda de vida vale mesmo sem Kubernetes.",
      },
    ],
    ai: {
      strategy:
        "Um `Dockerfile` escrito pela IA costuma funcionar e trazer defeitos discretos: roda como administrador, copia a pasta inteira, põe a chave numa variável da imagem. Peça a revisão por prova, com o comando que mostra cada defeito, e rode o comando. Não cole o seu `.env` para ela analisar.",
      prompt: `Revise o empacotamento deste serviço como quem vai recebê-lo para operar de madrugada.

Dockerfile: [cole]
compose.yaml: [cole]
.dockerignore: [cole ou diga que não existe]
Rotas de saúde e o que cada uma verifica: [descreva]
Duração da chamada mais longa que o serviço faz: [segundos]

Para cada suspeita, entregue três coisas: a linha, o comando que prova o problema na minha máquina e o resultado que eu veria se você estiver certo. Suspeita sem comando vai para uma lista separada, chamada "não sei provar".

Cubra, nesta ordem:
1. algo secreto ou inútil dentro da imagem;
2. o que é refeito à toa quando mudo uma linha de código;
3. quem o processo é lá dentro e o que ele pode apagar;
4. o que cada checagem de saúde faria se o banco caísse e se o fornecedor do modelo caísse;
5. o que acontece com uma resposta em andamento quando chega o aviso de parada, com os tempos somados.

Não reescreva os arquivos. No fim, diga qual desses itens você consertaria antes de dormir.`,
    },
    challenge:
      "Empacote serviço e trabalhador numa imagem só e suba tudo com o banco por um comando. Prove cinco coisas: um clone limpo sobe sem instalar nada além do Docker; nenhuma chave aparece no histórico da imagem; desligar o banco tira o serviço de pronto sem reiniciá-lo; o fornecedor simulado fora do ar não muda a saúde; e parar durante uma resposta de 20 segundos não a perde. Entregue os arquivos, a saída de cada prova e o tempo de reconstrução antes e depois de arrumar a ordem das camadas.",
    mastery: [
      "Sobe o sistema inteiro num clone limpo com um comando e nenhuma chave.",
      "Explica o que reinicia e o que só sai da fila quando uma dependência cai.",
      "Mostra uma resposta longa terminando depois do pedido de parada.",
      "Aponta, na própria imagem, a prova de que não há segredo dentro.",
    ],
    selfCheck: [
      {
        question:
          "O fornecedor do modelo caiu e as suas oito cópias reiniciaram juntas, sem parar. Por quê?",
        answer:
          "Alguém pôs a chamada ao modelo na checagem de vida. Cada cópia concluiu que ela mesma estava doente, e reiniciar não conserta o fornecedor, então o ciclo se repete e derruba até o que funcionava sem modelo. A checagem de vida só deve falhar pelo que um reinício resolve, como um processo travado. O fornecedor fora do ar pede desvio e aviso, com o serviço de pé.",
      },
      {
        question: "Apaguei a chave numa linha seguinte do Dockerfile. Está segura?",
        answer:
          "Não. Cada instrução grava uma camada, e a que continha a chave segue lá, legível por quem baixar a imagem. Considere a chave vazada: revogue, gere outra e só depois refaça a imagem com segredo montado, que não deixa rastro. Se a imagem foi para um registro compartilhado, apagá-la não garante que ninguém tenha copiado.",
      },
      {
        question: "Por que a mesma imagem para testar e para publicar, se a configuração muda?",
        answer:
          "Para que o que foi testado seja o que vai ao ar, byte por byte. Reconstruir para produção puxa outra versão de biblioteca do sistema, outro horário, outro erro, e o teste passa a falar de algo que ninguém publicou. A configuração muda por fora, em variáveis conferidas na partida. Se a imagem precisa saber em que ambiente está, procure o que ficou preso dentro dela.",
      },
    ],
  }),

  defineTopic("ae-voz-em-tempo-real", {
    summary:
      "Atender por voz sem conversa truncada: saber quando a pessoa terminou, calar quando ela interrompe, caber num orçamento de espera curto e tratar o áudio como o dado delicado que é.",
    why: "No texto, dois segundos de espera passam. Na fala, dois segundos de silêncio podem fazer a pessoa repetir a pergunta por cima da resposta, e a conversa desanda. A dificuldade da voz não está em transcrever; está no revezamento. O sistema precisa adivinhar se a pausa é fim de frase ou respiração, parar no meio da palavra quando é interrompido e lembrar só do que foi ouvido. Somam-se o barulho da rua, o telefone que corta os agudos e uma gravação que identifica quem fala. Este é o tópico avançado do ato: nenhum outro depende dele.",
    subtopics: [
      {
        id: "ae-voz-em-tempo-real--cadeia-ou-modelo-unico",
        text: "Dois desenhos: a cadeia (transcrever, responder em texto, falar) deixa ver e barrar o texto entre as etapas; o modelo que ouve e fala direto responde com mais naturalidade e mostra menos por dentro. Regra dura e auditoria puxam para a cadeia",
      },
      {
        id: "ae-voz-em-tempo-real--fim-do-turno",
        text: "Saber que a pessoa terminou é palpite: silêncio curto corta quem procura o número do pedido, silêncio longo parece linha muda. Detector de voz mede som; modelo de turno olha também o sentido de `meu pedido é o...`",
      },
      {
        id: "ae-voz-em-tempo-real--interromper-de-verdade",
        text: "Interrompido, pare o som, jogue fora o que estava na fila e corrija o histórico: só vale o que foi ouvido. Se a frase morreu em 1,5 segundo, o modelo não pode agir como se já tivesse informado o prazo",
      },
      {
        id: "ae-voz-em-tempo-real--orcamento-da-pausa",
        text: "Some a pausa inteira: 500 ms para decidir que acabou, 150 de transcrição, 400 até o primeiro pedaço, 200 para começar a falar e 100 de rede dão 1.350 ms. Corte na maior parcela, que muitas vezes é a espera pelo fim do turno",
      },
      {
        id: "ae-voz-em-tempo-real--por-onde-o-som-passa",
        text: "No navegador e no celular, WebRTC, feito para rede ruim; entre servidores, WebSocket, e aí controlar o que já tocou é com você; por telefone, o som chega estreito, a 8 mil amostras por segundo, e a transcrição costuma piorar. Teste no canal real",
      },
      {
        id: "ae-voz-em-tempo-real--ferramenta-lenta",
        text: "Consulta de quatro segundos precisa de aviso falado antes (`vou olhar o seu pedido`) e de ouvidos abertos durante. Se a pessoa mudou de assunto enquanto isso, o resultado que chega vai para o lixo, não para a conversa",
      },
      {
        id: "ae-voz-em-tempo-real--gravar-com-licenca",
        text: "Avise que grava e para quê, antes da primeira pergunta, e tenha caminho para quem recusa. Pare de gravar quando ditarem cartão ou senha. Voz usada para reconhecer a pessoa entra no dado biométrico, que a LGPD trata como sensível",
      },
      {
        id: "ae-voz-em-tempo-real--medir-a-conversa",
        text: "A transcrição esconde o que incomoda: meça o silêncio entre o fim da fala e o começo da resposta, quantas vezes os dois falaram juntos, quantas a pessoa foi cortada e se o assunto se resolveu. Ouça vinte ligações, com ruído e sotaque",
      },
    ],
    tools: [
      "LiveKit Agents ou o kit do fornecedor, para não escrever o transporte",
      "Gravador e dois celulares, para testar na rua",
      "Linha do tempo por turno, com o horário de cada etapa",
      "Roteiro de conversas inventadas, com pausas e interrupções marcadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: agentes de voz e a escolha do desenho",
        url: "https://developers.openai.com/api/docs/guides/voice-agents",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenAI: conversas em tempo real, interrupção e truncamento",
        url: "https://developers.openai.com/api/docs/guides/realtime-conversations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LiveKit: turnos e interrupções",
        url: "https://docs.livekit.io/agents/logic/turns/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: visão geral da API ao vivo do Gemini",
        url: "https://aistudio.google.com/docs/live-api",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "W3C: WebRTC, comunicação em tempo real no navegador",
        url: "https://w3c.github.io/webrtc-pc/",
        free: true,
        lang: "en",
        note: "Para consulta; a introdução já situa.",
      },
    ],
    ai: {
      strategy:
        "Um modelo de texto não escuta a pausa. Dê a ele a linha do tempo da ligação, com milissegundos, e peça a leitura dos horários. Use-o também para escrever o roteiro de quem vai testar, com hesitação e mudança de ideia no lugar certo; a encenação precisa ser em voz alta, por gente.",
      prompt: `Escreva o roteiro de um teste de voz para um atendimento por telefone. Duas pessoas vão encenar: uma faz o cliente, a outra só marca o tempo.

Tarefa que o sistema resolve: [ex.: dizer a situação de um pedido]
Canal: [telefone comum | navegador | aplicativo]
Orçamento de pausa que prometemos: [ms]

Monte seis cenas, cada uma com no máximo oito falas do cliente. Use estas situações, uma por cena: pausa no meio de um número; interrupção na segunda palavra da resposta; mudança de assunto durante uma consulta demorada; alguém falando ao fundo; "aham" que não é interrupção; recusa de ser gravado.

Para cada fala, marque entre colchetes o que fazer com a voz: [pausa de 2 s], [por cima], [baixo], [hesitando].
Para cada cena, escreva:
- o comportamento certo, em uma frase observável;
- o que a pessoa do relógio deve anotar;
- o sinal de reprovação.

Feche com uma folha de marcação em tabela, pronta para imprimir, e com as duas cenas que você repetiria com outro sotaque e outro aparelho. Nada de dado pessoal real nas falas: use nomes e números claramente inventados.`,
    },
    challenge:
      "Se tiver acesso a um serviço de voz, monte o atendimento de situação do pedido; se não, simule a cadeia com três funções que esperam o tempo de cada etapa e um cliente de mentira que fala, pausa e interrompe segundo um roteiro. Rode seis cenas e registre cada turno em milissegundos. Entregue a linha do tempo com a parcela de cada etapa, a prova de que uma interrupção limpou a fila e ajustou o histórico, uma consulta que chegou tarde e foi descartada, o aviso de gravação que a pessoa ouve e a mudança que mais encurtou a pausa.",
    mastery: [
      "Divide a pausa entre as etapas e diz qual atacar primeiro.",
      "Mostra o histórico contendo só o que a pessoa ouviu depois de interromper.",
      "Escolhe entre cadeia e modelo único pelo que precisa ser conferido no caminho.",
      "Descreve o que é gravado, por quanto tempo e o que acontece com quem recusa.",
    ],
    selfCheck: [
      {
        question:
          "Baixei a espera do fim de turno para 200 ms e as reclamações aumentaram. O que houve?",
        answer:
          "O sistema passou a cortar quem respira no meio da frase. A média de espera melhorou e a conversa piorou, porque a pessoa precisa repetir e fala por cima. Meça os cortes junto com a pausa. Uma saída é variar a espera conforme o que foi dito: curta depois de uma pergunta completa, mais longa quando a frase parou num artigo ou no meio de um número.",
      },
      {
        question: "A pessoa interrompeu a resposta. Por que mexer no histórico?",
        answer:
          "Porque o texto gerado e o texto ouvido são diferentes. Se o histórico guarda a resposta inteira, o modelo acha que já explicou a taxa de devolução, e a pessoa nunca ouviu. Na volta seguinte, ele se refere a algo que não aconteceu. Quando o transporte controla o que foi tocado, o corte pode ser automático; quando é você quem toca, informe ao serviço quantos milissegundos saíram.",
      },
      {
        question:
          "Voz por telefone atende pior que no aplicativo, com o mesmo modelo. Por onde começo?",
        answer:
          "Pelo som que chega. A linha comum transporta uma faixa estreita e perde parte do que diferencia consoantes, e ainda acrescenta eco e ruído. Grave a entrada dos dois canais com a mesma pessoa e o mesmo texto, transcreva e compare o erro. Se a diferença nasce ali, trocar o modelo de resposta não ajuda; ajuste a transcrição para telefone, confirme números em voz alta e refaça a medida.",
      },
    ],
  }),
];
