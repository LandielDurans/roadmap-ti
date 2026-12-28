import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_09: Topic[] = [
  defineTopic("dv-pergunta-antes-do-painel", {
    summary:
      "Partir das perguntas de quem atende às três da manhã e escolher o sinal que responde cada uma: métrica, registro ou rastro, com nome combinado, sem dado pessoal e com data para apagar.",
    why: "O painel da empresa tem quarenta gráficos e ninguém sabe dizer se as pessoas estão conseguindo comprar passagem. Guardou-se o que a ferramenta oferecia, não o que alguém perguntaria. O resultado custa disco, tempo de leitura e atenção no pior minuto da noite. Começar pelas perguntas muda o que cada serviço precisa contar, e dá um motivo para jogar o resto fora.",
    subtopics: [
      {
        id: "dv-pergunta-antes-do-painel--dez-perguntas",
        text: "Escreva dez perguntas com quem atende, na língua dela: dá para comprar agora? desde quando não dá? é todo mundo ou uma rota? qual serviço falhou primeiro? o que mudou naquela hora? Pergunta que ninguém consegue transformar em ação sai da lista",
      },
      {
        id: "dv-pergunta-antes-do-painel--tres-sinais",
        text: "Métrica conta (“14 de 400 compras falharam”), registro narra um caso (“o pedido 318 foi recusado pela `fila`”), rastro liga os passos de um pedido por vários serviços. Pergunta de quantidade pede métrica; de caso, registro; de “onde ficou parado”, rastro",
      },
      {
        id: "dv-pergunta-antes-do-painel--o-que-se-perde-ao-resumir",
        text: "Resumir perde de propósito: a métrica diz quantos, nunca quem. Se a pergunta é “quem foi afetado?”, ela exige registro com o número do pedido. Anote ao lado de cada pergunta o que o sinal escolhido não consegue responder",
      },
      {
        id: "dv-pergunta-antes-do-painel--identidade-igual-em-todos",
        text: "Três campos iguais em tudo: `service.name`, `service.version` e o ambiente (`deployment.environment.name`). São eles que permitem ir da métrica ao registro do mesmo serviço. Um que se chama `Bilhete` num sinal e `bilhete-api` no outro obriga a adivinhar na hora ruim",
      },
      {
        id: "dv-pergunta-antes-do-painel--minimo-por-servico",
        text: "O mínimo de todo serviço, combinado uma vez: quantos pedidos, quantos falharam, quanto demoraram e quão cheio está o recurso que acaba primeiro. O `aviso` não recebe pedido de ninguém: conta mensagens lidas, falhas e a idade da mais antiga",
      },
      {
        id: "dv-pergunta-antes-do-painel--preco-em-volume",
        text: "Meça o preço em volume. No ensaio, uma compra gerou nove trechos de rastro, e a contagem dela somou um a números que já existiam. Métrica cresce com a variedade de rótulos; registro e rastro, com o movimento. Faça a conta para o feriado, não para terça-feira",
      },
      {
        id: "dv-pergunta-antes-do-painel--dado-pessoal-nao-entra",
        text: "Nome, CPF, e-mail e conteúdo de formulário não entram em nenhum dos três. Use um número interno do pedido. Uma vez guardado, o dado aparece em cópia, painel e busca de gente que não precisava dele. O conserto é no serviço; limpar no caminho é a segunda barreira",
      },
      {
        id: "dv-pergunta-antes-do-painel--apagar-com-criterio",
        text: "Dê prazo a cada sinal antes de começar a guardar, e dono a cada gráfico. A cada seis meses, liste o que ninguém consultou e apague. Na dúvida, reveja o último incidente: qual resposta faltou, e qual número enganou?",
      },
      {
        id: "dv-pergunta-antes-do-painel--comecar-por-um-caminho",
        text: "Comece por um caminho completo, o da compra, nos quatro serviços, antes de cobrir tudo de um só. Um caminho inteiro responde “onde parou”; um serviço todo medido, com os vizinhos mudos, só prova que a culpa não é dele",
      },
    ],
    tools: [
      "Tabela de perguntas no repositório, com sinal, dono e prazo",
      "OpenTelemetry, para o nome comum dos três sinais",
      "Registros da véspera, para testar se as perguntas têm resposta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry: os sinais",
        url: "https://opentelemetry.io/docs/concepts/signals/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: introdução à observabilidade",
        url: "https://opentelemetry.io/docs/concepts/observability-primer/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: vigiar sistemas distribuídos",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: quem produziu o sinal",
        url: "https://opentelemetry.io/docs/concepts/resources/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Conte à IA um incidente que você viveu, sem dado pessoal, e peça as perguntas que as pessoas fizeram, na ordem em que apareceram. Depois você escolhe o sinal. Se ela começar por nome de ferramenta ou gráfico, volte: a lista de perguntas tem de fazer sentido num quadro branco.",
      prompt:
        "Ajude a descobrir o que os meus serviços precisam contar. Nesta conversa é proibido citar produto ou desenhar painel.\n\nO negócio, em duas frases: [descreva]\nCaminho principal, com os serviços: [liste na ordem]\nÚltimo incidente, minuto a minuto, com o que cada pessoa quis saber: [cole, sem nome de gente]\nO que já guardamos hoje: [liste]\n\nPrimeiro, extraia do incidente as perguntas reais. Junte as repetidas e ordene pela pressa.\nDepois, para cada uma: que ação a resposta provoca? Sem ação, mande para o fim e diga por quê.\nEntão me pergunte, uma de cada vez, qual sinal eu usaria. Só comente depois da minha resposta, apontando o que aquele sinal não consegue dizer.\nAo final, produza duas listas: o que falta contar, em qual serviço; e o que guardamos hoje que não responde pergunta nenhuma.\n\nAvise se alguma pergunta só puder ser respondida com dado pessoal e sugira a troca.",
    },
    challenge:
      "Escreva dez perguntas para a empresa de balsas e, ao lado, o sinal, os campos necessários, a ação que a resposta provoca, o prazo de guarda e o que o sinal não diz. Pegue os registros de uma falha que você mesmo provocou numa fase anterior e tente responder às dez só com eles; marque as que ficaram sem resposta. Por fim, estime o volume de um dia comum e do feriado, com a conta visível. Entregue a tabela, a lista do que falta contar em cada um dos quatro serviços e três coisas que você decidiu não guardar, com o motivo.",
    mastery: [
      "Escolhe o sinal pela pergunta e diz o que ele não responde.",
      "Liga cada pergunta a uma ação possível.",
      "Calcula o volume de um pico e define o prazo de guarda.",
      "Recusa um campo pessoal e propõe outro que sirva à investigação.",
    ],
    selfCheck: [
      {
        question: "Por que não guardar tudo e decidir depois?",
        answer:
          "Porque o depois chega com pressa. Tudo guardado custa disco, deixa a busca lenta e espalha dado que ninguém deveria ter. E tudo nunca é tudo: o campo que faltou no registro não aparece por ter mais registros. Comece pelas perguntas, guarde com folga curta e aumente quando uma investigação real sentir falta.",
      },
      {
        question: "Temos registro de cada pedido. Para que métrica?",
        answer:
          "Dá para contar a partir dos registros, e em sistema pequeno isso basta. Com volume, contar milhões de linhas a cada minuto fica lento e caro, e o prazo de guarda curto apaga a comparação com o ano passado. A métrica já nasce contada e pequena. O registro fica para o que ela não sabe: qual pedido, por qual motivo.",
      },
      {
        question: "O serviço de outra equipe não quer participar. O que faço?",
        answer:
          "Meça na borda, do seu lado: quantas chamadas você fez, quantas falharam e quanto esperou. Isso já separa “fui eu” de “foi o vizinho”. Mostre esses números a eles com um caso concreto. Costuma convencer mais que a norma, e o nome combinado entra na próxima mudança que eles fizerem.",
      },
    ],
  }),
  defineTopic("dv-coletor-no-meio", {
    summary:
      "Pôr um coletor entre os serviços e as ferramentas: receber, limpar e enviar, sabendo o que ele perde quando o destino cai, quando ele próprio reinicia e quando o dado proibido muda de nome.",
    why: "Se cada serviço fala direto com a ferramenta de métricas, trocar de ferramenta é mexer em vinte serviços, e tirar um CPF do registro é esperar vinte equipes. O coletor junta isso num lugar. Ele também vira um ponto por onde tudo passa: se cair calado, o painel congela com cara de normal, e o dado perdido não volta. Por isso o primeiro serviço que ele precisa vigiar é ele mesmo.",
    subtopics: [
      {
        id: "dv-coletor-no-meio--receber-tratar-enviar",
        text: "Três partes: receber (`receivers`), tratar (`processors`) e enviar (`exporters`), ligadas em `pipelines`, um por sinal. Declarar não liga: o que não aparece no `pipeline` não roda, e a ordem dos tratamentos é a ordem escrita. Rode `otelcol-contrib validate` antes de publicar",
      },
      {
        id: "dv-coletor-no-meio--os-servicos-nao-sabem",
        text: "Os serviços só conhecem o endereço do coletor, por `OTEL_EXPORTER_OTLP_ENDPOINT`. Mudar de destino vira uma linha no coletor, com os dois ligados por uma semana. Envio em segundo plano: derrubei o coletor e a compra continuou no mesmo tempo; só a medição se perdeu",
      },
      {
        id: "dv-coletor-no-meio--memoria-e-lote",
        text: "`memory_limiter` vem primeiro e recusa antes de estourar a memória. O lote junta itens por envio e hoje se configura no próprio envio, em `sending_queue.batch`: o tratamento `batch`, que aparece em muito exemplo, foi marcado como obsoleto em novembro de 2026",
      },
      {
        id: "dv-coletor-no-meio--destino-fora-do-ar",
        text: "Destino fora do ar: os itens esperam numa fila, e há limite de tamanho e de tempo (cinco minutos, por padrão). Parei o Loki, fiz cem compras e o religuei: as cem chegaram. Repeti reiniciando o coletor no meio: as cem sumiram, porque a fila mora na memória",
      },
      {
        id: "dv-coletor-no-meio--fila-em-disco",
        text: "Com `file_storage`, a fila vai para o disco, e no mesmo teste as cem voltaram depois do reinício. O preço é cuidar de disco, permissão e espaço. Ainda se perde o que os serviços tinham para enviar enquanto o coletor esteve fora, e o que passar do limite",
      },
      {
        id: "dv-coletor-no-meio--limpar-no-caminho",
        text: "Apagar `cpf` pelo nome tirou o campo `cpf` e deixou passar três: o campo `CPF`, um `cpf` dentro de outro objeto e o número no meio do texto. Com `redaction` e uma expressão, o texto e o `CPF` foram mascarados; o de dentro do objeto continuou legível. Melhor que proibir é listar os campos que podem passar (`allowed_keys`), com `service.name` entre eles, senão a linha perde o dono: todo o resto sumiu. Segue aberto o texto da mensagem, em que um nome próprio passa por qualquer expressão; por isso ela é fixa e o que varia vai em campo",
      },
      {
        id: "dv-coletor-no-meio--agente-ou-central",
        text: "Um agente em cada nó recolhe o que é local e entrega rápido; um grupo central aplica limpeza, amostra e credencial. Comece só com o central. Quando passar de um, a decisão que precisa ver o rastro inteiro exige que todos os trechos dele cheguem à mesma cópia",
      },
      {
        id: "dv-coletor-no-meio--porta-aberta",
        text: "A porta de entrada não pede senha: enviei um registro com nome de serviço inventado e ele foi aceito. Deixe-a acessível só a quem envia, com regra de rede, e exija credencial entre redes. Um intruso ali falsifica o seu painel ou enche o disco",
      },
      {
        id: "dv-coletor-no-meio--vigiar-o-coletor",
        text: "Vigie o próprio coletor por outra via: quanto entrou, quanto saiu, tamanho da fila e recusas (`otelcol_exporter_queue_size`, `otelcol_receiver_refused_spans`). Entrada maior que saída por minutos é perda chegando. No ensaio ele usou perto de 75 MB",
      },
    ],
    tools: [
      "OpenTelemetry Collector, distribuição contrib",
      "`otelcol-contrib validate`",
      "Prometheus, Loki e Tempo como destinos de estudo",
      "Um programa que gera compras de mentira",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry Collector: visão geral",
        url: "https://opentelemetry.io/docs/collector/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry Collector: configuração",
        url: "https://opentelemetry.io/docs/collector/configuration/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry Collector: agente e central",
        url: "https://opentelemetry.io/docs/collector/deploy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry Collector: aguentar falha",
        url: "https://opentelemetry.io/docs/collector/resiliency/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA a configuração mínima com um sinal só e aumente depois de ver o dado chegar. Exemplos dela envelhecem depressa: valide com o programa da sua versão e leia os avisos da partida. Para a limpeza, peça dez formas de o mesmo dado proibido passar disfarçado e envie as dez você mesmo.",
      prompt:
        "Ataque a limpeza de dados do meu coletor e depois a resistência dele.\n\nVersão e distribuição: [preencha]\nConfiguração:\n[cole, sem credencial]\nDados que nunca podem ser guardados: [liste os tipos, sem exemplo verdadeiro]\nCampos que os serviços enviam hoje: [liste]\n\nRodada 1, vazamento. Gere dez registros falsos no formato OTLP em JSON, cada um escondendo um dado proibido de um jeito: outro nome de campo, dentro de objeto, dentro do texto, sem pontuação, em nome de trecho de rastro, em endereço com parâmetro. Diga quais a minha configuração deixaria passar. Eu envio e colo o que foi guardado.\n\nRodada 2, perda. Para destino lento, destino fora por dez minutos, reinício do coletor e disco cheio: o que espera, onde, até quando, e o que some.\n\nRodada 3, silêncio. Quais três medidas do próprio coletor avisariam cada caso, e por onde elas chegam se é ele que está quebrado?\n\nCite a página da documentação para cada campo novo. Se não tiver certeza do nome na minha versão, diga.",
    },
    challenge:
      "Antes de subir, pare o cluster kind: a pilha com coletor, Prometheus, Loki, Tempo e Grafana ficou perto de 900 MB no ensaio. Ligue `bilhete`, `fila`, `embarque` e `aviso` a um coletor. Conte cem compras e prove, com número: quantas chegam com tudo no ar; com o destino parado e religado; com o coletor reiniciado no meio, com fila em memória e em disco. Depois tente guardar um CPF de mentira por cinco caminhos e feche os que passarem. Entregue a configuração, a tabela das contagens, os cinco testes e o que continua aberto.",
    mastery: [
      "Desenha o caminho de um registro, do serviço ao destino, e diz onde ele espera.",
      "Mostra com contagem o que se perde em cada falha.",
      "Acha um dado proibido que passou pela primeira limpeza.",
      "Sabe que o coletor parou sem depender dele para ser avisado.",
    ],
    selfCheck: [
      {
        question: "O coletor não é mais um ponto que pode cair?",
        answer:
          "É. A diferença é o que cai junto: bem configurado, só a medição, porque os serviços enviam em segundo plano e seguem atendendo. Você troca vinte ligações difíceis de mudar por um componente que precisa de limite, cópia extra e alarme próprio. Com um ou dois serviços, a troca pode não valer; escreva o porquê.",
      },
      {
        question: "Se o coletor limpa o CPF, os serviços podem mandar?",
        answer:
          "Não. A limpeza por nome ou por forma pega o que você imaginou, e o ensaio mostrou um que passou. O dado também já saiu do serviço e atravessou a rede. Corrija na origem e deixe a limpeza como segunda barreira. O alarme útil conta quantas vezes ela precisou agir: cada uma é um serviço para consertar.",
      },
      {
        question: "Posso usar a coleta automática e não mexer no código?",
        answer:
          "É um bom começo: ela enxerga chamadas HTTP, banco e bibliotecas conhecidas. Não enxerga o que é do negócio, como passagem vendida ou motivo da recusa, nem a biblioteca que não conhece. Comece por ela, veja quais das dez perguntas ficaram sem resposta e escreva à mão só o que falta.",
      },
    ],
  }),
  defineTopic("dv-metricas-de-muitos", {
    summary:
      "Fazer a mesma consulta valer para todos os serviços: tipo certo de métrica, nome com unidade, rótulos contados, percentil calculado sobre o conjunto e série ausente que não passa por zero.",
    why: "Cada equipe mediu do seu jeito: uma conta em segundos, outra em milissegundos, e a terceira pôs o número do pedido no rótulo. Agora ninguém consegue perguntar “qual serviço está pior?”, e o Prometheus morre de memória no feriado. Métrica de muitos serviços é acordo antes de ferramenta. O acordo cabe numa página e evita os dois problemas.",
    subtopics: [
      {
        id: "dv-metricas-de-muitos--tipo-pela-pergunta",
        text: "O tipo sai da pergunta. Contador só sobe: compras, falhas. Medidor sobe e desce: gente na `fila`, conexões abertas. Histograma guarda quantos caíram em cada faixa: demora. Se quer saber “quantos por minuto”, é contador, mesmo que alguém peça o valor atual",
      },
      {
        id: "dv-metricas-de-muitos--taxa-e-reinicio",
        text: "Contador volta a zero quando o serviço reinicia, então nunca leia o valor puro. Reiniciei o `embarque`: o número caiu de 578 para 29, e `increase(...[3m])` seguiu contando certo. Calcule `rate` por série e só depois some; somar antes esconde a queda e inventa salto",
      },
      {
        id: "dv-metricas-de-muitos--nome-e-unidade",
        text: "Nome diz o que e em que unidade: `http_server_request_duration_seconds`, `compras_total`. Segundos e bytes, sem abreviação. Escreva o acordo numa página, com os rótulos permitidos, e uma conferência no pipeline que reprove nome novo fora dele",
      },
      {
        id: "dv-metricas-de-muitos--conta-do-rotulo",
        text: "Rótulo multiplica: 4 serviços × 12 rotas × 5 respostas × 15 faixas dão 3.600 séries. Com número do pedido, cada venda cria outra. No ensaio, 200 mil séries levaram o Prometheus de 80 para 460 MB; `sample_limit` recusou aquele alvo, derrubando todas as métricas dele. É freio, não solução",
      },
      {
        id: "dv-metricas-de-muitos--percentil-nao-se-soma",
        text: "Percentil não se soma nem se tira média. Uma cópia atendeu mil pedidos, todos perto de 70 ms, e outra, cem, todos perto de 2 s: a média dos dois p95 diz 1.035 ms, e o certo, com todos juntos, é 2 s. Se só dez dos cem fossem lentos, o certo cairia para 70 ms, com os mesmos dois p95. Some as faixas entre as cópias e calcule depois, com `histogram_quantile`",
      },
      {
        id: "dv-metricas-de-muitos--faixa-larga-engana",
        text: "O percentil do histograma é estimativa. A compra levava 107 ms, e a mediana calculada deu 173 ms, porque tudo caía numa faixa que vai de 100 a 250. Ponha um limite de faixa exatamente no valor que importa para a promessa do serviço, ou use o histograma nativo",
      },
      {
        id: "dv-metricas-de-muitos--ausente-nao-e-zero",
        text: "Série que não existe não é zero. O `embarque` nunca falhou, então a consulta de erro voltou vazia, e um alarme sobre ela ficaria calado também se o serviço sumisse. Inicie os contadores em zero, vigie `up` e use `absent` no que não pode faltar",
      },
      {
        id: "dv-metricas-de-muitos--regra-gravada",
        text: "Consulta pesada que o painel repete vira regra gravada: o Prometheus calcula a cada intervalo e guarda o resultado com nome próprio. Ela só vale dali em diante, e congela a decisão de quais rótulos sobraram. Teste a regra com `promtool test rules`",
      },
      {
        id: "dv-metricas-de-muitos--prazo-e-alvos",
        text: "O prazo padrão é de quinze dias; para comparar feriados, guarde o resumo por mais tempo em outro lugar. No cluster, os alvos são achados por rótulo, e a cópia nova entra sozinha. Confira a lista de alvos: serviço que não aparece ali não reclama",
      },
    ],
    tools: [
      "Prometheus e PromQL",
      "`promtool check rules` e `promtool test rules`",
      "Página de nomes e rótulos combinados, no repositório",
      "`topk` sobre a contagem de séries, para achar o rótulo caro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Prometheus: nomes e unidades",
        url: "https://prometheus.io/docs/practices/naming/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: histograma e percentil",
        url: "https://prometheus.io/docs/practices/histograms/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: funções de consulta",
        url: "https://prometheus.io/docs/prometheus/latest/querying/functions/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: regras gravadas",
        url: "https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a conta de séries à mão antes de perguntar. Use a IA para ler consulta que você não entende, de dentro para fora, e para criar dados pequenos em que a consulta erra. Toda consulta que ela sugerir passa por um caso com reinício, um com série ausente e um com duas cópias desiguais.",
      prompt:
        "Vou colar consultas PromQL que a minha equipe usa. Quero saber em que situação cada uma mente.\n\nMétricas, com tipo, unidade e rótulos:\n[cole a parte `# TYPE` e uma amostra de cada]\nConsultas, com a pergunta que cada uma deveria responder:\n[cole]\nIntervalo de coleta: [segundos]. Cópias por serviço: [número]\n\nPara cada consulta:\na) leia de dentro para fora, uma frase por função;\nb) monte uma tabela de até oito valores em que o resultado sai errado ou vazio;\nc) diga se o erro vem de reinício, série ausente, cópia desigual, janela curta ou faixa larga;\nd) reescreva só se necessário e refaça a tabela.\n\nDepois calcule quantas séries as minhas métricas criam, mostrando a multiplicação, e o que acontece se eu acrescentar o rótulo [nome].\nFormato final: um arquivo para `promtool test rules` com os seus casos, para eu rodar. Não confie na sua conta de cabeça; se a saída do teste discordar, o teste ganha.",
    },
    challenge:
      "Escreva a página de nomes e rótulos da empresa e faça os quatro serviços obedecerem. Responda com uma consulta só, válida para todos: pedidos por minuto, parte que falhou e p95. Depois provoque e documente cinco enganos: reinício do contador, média de percentis entre duas cópias desiguais, faixa larga, série ausente e rótulo com número do pedido, este com a memória antes e depois. Pare a prova do rótulo em 200 mil séries. Entregue a página, as consultas, um arquivo do `promtool` com pelo menos três dos enganos e o número de séries de cada serviço.",
    mastery: [
      "Calcula quantas séries um rótulo cria antes de publicá-lo.",
      "Mostra com dois serviços por que a média de percentis erra.",
      "Distingue nenhum erro de nenhum dado, e tem alarme para o segundo.",
      "Faz a mesma consulta servir a todos os serviços.",
    ],
    selfCheck: [
      {
        question: "Posso pôr o número do pedido como rótulo, só nas falhas?",
        answer:
          "Funciona até o dia em que tudo falha, que é quando você mais precisa do Prometheus de pé. Rótulo é para valores poucos e conhecidos: serviço, rota no formato `/viagem/{id}`, código de resposta. O número do pedido vai no registro ou no rastro, e a métrica diz em que minuto procurar.",
      },
      {
        question: "O painel mostra zero falhas há uma hora, e as pessoas reclamam. Como pode?",
        answer:
          "Zero ou vazio? O painel costuma desenhar os dois parecidos. Veja se o alvo ainda responde em `up`, se a métrica mudou de nome na última publicação e se a falha acontece antes de chegar ao serviço, na entrada. Quem nunca chegou não é contado. Uma sonda de fora desfaz a dúvida.",
      },
      {
        question: "Média de demora não serve para nada?",
        answer:
          "Serve para capacidade: média vezes pedidos por segundo diz quantos estão em andamento. Para experiência de quem usa, esconde: muitos rápidos encobrem poucos muito lentos. Mostre p50 e p95 juntos, com a quantidade de pedidos ao lado; com dez pedidos por minuto, p95 é um pedido só.",
      },
    ],
  }),
  defineTopic("dv-registros-num-lugar", {
    summary:
      "Juntar os registros de todos os serviços com os mesmos campos, poucos rótulos, prazo por tipo e dono do volume, para ir do gráfico às linhas daquele minuto.",
    why: "Às 17h52 a compra falha. Os registros estão em quatro lugares, com quatro formatos de hora, e um deles já foi apagado porque a cópia morreu. Juntar resolve metade. A outra metade é acordo: os mesmos campos em todos, o que vira índice, por quanto tempo fica e quem responde pelo serviço que sozinho gera mais linhas que os outros somados.",
    subtopics: [
      {
        id: "dv-registros-num-lugar--campos-obrigatorios",
        text: "Todo serviço escreve JSON na saída padrão, com os mesmos campos: hora em UTC com fuso, nível, serviço, versão, ambiente, `trace_id`, mensagem fixa e o que varia em campos à parte. “passagem vendida” com `pedido=318` dá para contar; o número colado no meio da frase, não",
      },
      {
        id: "dv-registros-num-lugar--indexar-pouco",
        text: 'O Loki indexa só os rótulos e procura no texto do resto. Rótulo é para escolher a gaveta: serviço, ambiente. Dentro dela, filtre: `{service_name="bilhete"} | pedido="744959"`. Outras ferramentas indexam tudo: busca mais flexível, com mais disco e memória',
      },
      {
        id: "dv-registros-num-lugar--rotulo-que-vira-problema",
        text: "Rótulo com valor sem fim quebra: mandei seis mil linhas, cada uma com o próprio número de pedido no rótulo, e veio `429`, porque o limite padrão é de 5 mil fluxos ativos. O que passou ficou em milhares de pedaços minúsculos. Número de pedido vai como metadado, não como rótulo",
      },
      {
        id: "dv-registros-num-lugar--nivel-com-regra",
        text: "Nível precisa de regra escrita. `ERROR`: alguém deveria olhar, e quem pediu saiu sem resposta. `WARN`: deu certo por outro caminho. `INFO`: um fato do negócio. Recusa por falta de vaga é `INFO`. Se há `ERROR` todo minuto num dia bom, a palavra perdeu o valor",
      },
      {
        id: "dv-registros-num-lugar--prazo-por-tipo",
        text: "O Loki não apaga nada por padrão: `retention_enabled` vem desligado, e o disco enche. Ligue no `compactor` e dê prazo por tipo: depuração por dias, compra por semanas, auditoria pelo que a lei pedir, em lugar próprio. O mínimo por tipo é de 24 horas, e o pedaço vencido ainda espera o `retention_delete_delay`, de duas horas por padrão. Prazo que ninguém testou é só intenção: confira no disco, porque a consulta pode mostrar a linha por mais um tempo",
      },
      {
        id: "dv-registros-num-lugar--volume-e-dono",
        text: "Meça linhas e bytes por serviço a cada semana e leve ao dono, com exemplos. Procure primeiro três causas: conferência de saúde registrada, depuração esquecida e a mesma falha escrita em cada camada. Cortar isso na origem rende mais que comprimir",
      },
      {
        id: "dv-registros-num-lugar--do-grafico-a-linha",
        text: "Do gráfico à linha: mesmo nome de serviço nos dois sinais e a hora certa. Clique no pico, abra os registros daquele minuto, ache um `trace_id` e vá ao rastro. Se em algum passo você precisa copiar e traduzir nome, conserte o nome",
      },
      {
        id: "dv-registros-num-lugar--mascarar-e-quem-le",
        text: "Mascare antes de guardar, e pense em quem lê. Com o Grafana aberto sem senha, no papel de só ver, consultei qualquer registro pela API, sem painel nenhum. Quem alcança a fonte lê tudo o que ela tem, e a edição gratuita do Grafana não tem permissão por fonte: qualquer conta da organização consulta todas. Para separar equipes, use organizações ou instalações diferentes, e feche também a porta do Loki, que não pede senha",
      },
      {
        id: "dv-registros-num-lugar--coletor-atual",
        text: "O Promtail, comum em exemplos, saiu de linha em março de 2026: use o coletor do OpenTelemetry ou o Alloy. No cluster, um agente por nó lê os arquivos dos contêineres; o que a cópia escreveu e ninguém leu antes de o nó sumir está perdido",
      },
    ],
    tools: [
      "Loki e LogQL",
      "OpenTelemetry Collector, no lugar do Promtail",
      "Consultas salvas no repositório, com a pergunta no título",
      "`jq`, para conferir se a linha é JSON",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Loki: primeiros passos",
        url: "https://grafana.com/docs/loki/latest/get-started/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Loki: como escolher rótulos",
        url: "https://grafana.com/docs/loki/latest/get-started/labels/bp-labels/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Loki: prazo de guarda",
        url: "https://grafana.com/docs/loki/latest/operations/storage/retention/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: registros",
        url: "https://opentelemetry.io/docs/concepts/signals/logs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA vinte linhas reais, já sem dado pessoal, e peça o que impede contá-las. Ela é boa em achar mensagem variável e campo com dois nomes. Não cole registro bruto de produção: ali mora o que você ainda não sabe que vazou. Consulta sugerida se testa contra uma contagem feita com `jq`.",
      prompt:
        "Compare os registros dos meus serviços e proponha o menor acordo comum.\n\nDez linhas de cada serviço, com valores trocados por fictícios:\n[cole, separadas por serviço]\nPerguntas que o plantão faz: [liste até seis]\nRótulos usados hoje: [liste]\nLinhas por dia e prazo, por serviço: [preencha]\n\nEntregue nesta ordem:\n1. Uma matriz campo × serviço: mesmo nome, outro nome, ausente. Inclua hora e fuso.\n2. Perguntas que estas linhas não respondem e o campo que falta em cada serviço.\n3. Rótulos que devem deixar de ser rótulo, com a conta de fluxos.\n4. Linhas que eu poderia parar de escrever, com o que se perderia.\n5. Uma consulta LogQL por pergunta, e um jeito de conferir o total sem o Loki.\n\nMarque com “PARE” qualquer valor que pareça dado de pessoa ou credencial, sem repetir o valor na resposta. Se duas opções de campo forem equivalentes, escolha a que muda menos serviços.",
    },
    challenge:
      "Faça os quatro serviços escreverem os mesmos campos e mande tudo para o Loki pelo coletor. Rode uma falha às cegas: peça a alguém que mude uma configuração num horário secreto e ache, só pelos registros, o primeiro minuto e o serviço. Confira a contagem com `jq`. Depois ligue um prazo geral curto (`retention_period` de cinco minutos), com `retention_delete_delay`, `compaction_interval` e `chunk_idle_period` de um minuto, espere uns vinte e prove, na pasta `chunks`, que o pedaço velho foi apagado. Meça o volume por serviço antes e depois de cortar o que não serve, e tente ler registros com uma conta que só deveria ver painéis. Entregue o acordo, três consultas salvas, o volume antes e depois e o resultado do teste de leitura.",
    mastery: [
      "Conta falhas pela mensagem fixa, sem recortar texto.",
      "Justifica cada rótulo pela quantidade de valores que ele tem.",
      "Prova que uma linha vencida foi apagada.",
      "Diz quem consegue ler os registros, por ter tentado.",
    ],
    selfCheck: [
      {
        question: "Não acho o registro do pedido. Ele não aconteceu?",
        answer:
          "A falta da linha não prova isso. Ela pode ter sido cortada pelo nível, descartada pela fila do coletor, perdida com a cópia ou estar em outro horário por causa do fuso. Veja se há qualquer linha daquele serviço naquele minuto. Se não há nenhuma, o problema é do caminho dos registros, e vale outro sinal para o pedido.",
      },
      {
        question: "Por que não indexar todos os campos, se facilita a busca?",
        answer:
          "Em algumas ferramentas é o caminho normal, e você paga em disco, memória e cuidado com o índice. No Loki, cada combinação de valores abre um fluxo, e valores demais deixam tudo lento, inclusive a busca que você queria acelerar. Rótulo para poucos valores; o resto no texto ou como metadado da linha.",
      },
      {
        question: "Registro guardado aqui serve como prova de quem fez o quê?",
        answer:
          "Só em parte. Quem administra o serviço pode apagar, e a fila pode perder. Auditoria pede lugar separado, escrita que não se altera, prazo definido e acesso restrito a poucos. Mantenha os dois: este para operar, o outro para provar, e não prometa com um o que só o outro cumpre.",
      },
    ],
  }),
  defineTopic("dv-rastro-entre-servicos", {
    summary:
      "Seguir um pedido por quatro serviços e uma fila de mensagens, ler a árvore para achar quem atrasou, emendar o fio que se quebra e guardar só os rastros que valem.",
    why: "A compra levou dois segundos. O `bilhete` diz que esperou a `fila`, a `fila` diz que respondeu rápido, e a conversa trava ali. O rastro encerra a discussão, porque mostra o mesmo pedido visto dos dois lados. Ele só funciona se todos passarem o fio adiante. Basta um serviço que não passa, e o que chega depois dele parece outra história.",
    subtopics: [
      {
        id: "dv-rastro-entre-servicos--um-pedido-uma-arvore",
        text: "Um pedido vira uma árvore. Cada trecho (`span`) tem começo, duração, serviço e pai. No ensaio, uma compra de 107 ms deu nove trechos: três consultas de 8 ms, a chamada à `fila` de 61, a do `embarque` de 20 e o aviso, que rodou depois",
      },
      {
        id: "dv-rastro-entre-servicos--passar-o-fio-por-http",
        text: "Entre serviços, o fio viaja no cabeçalho `traceparent`: versão, número do rastro, número do trecho pai e se foi escolhido para guardar. A biblioteca põe e lê, se a chamada levar o contexto adiante. Um cabeçalho desses vindo de fora pode ser forjado: na borda, comece um rastro novo",
      },
      {
        id: "dv-rastro-entre-servicos--passar-o-fio-por-mensagem",
        text: "Mensagem não tem cabeçalho HTTP: grave o `traceparent` junto do conteúdo ao publicar e leia ao consumir. O `aviso` então aparece na mesma árvore, depois que a compra já respondeu. Se um consumo junta cem mensagens, use ligação entre rastros, não um pai só",
      },
      {
        id: "dv-rastro-entre-servicos--ler-a-arvore",
        text: "Leia procurando quatro formas: um trecho longo; muitos iguais em sequência, que cabiam em uma consulta; vazio entre trechos, que é espera por conexão ou trabalho sem medida; e diferença entre a chamada e o atendimento do mesmo pedido, que é rede ou espera na porta",
      },
      {
        id: "dv-rastro-entre-servicos--caminho-que-define-a-demora",
        text: "Só o caminho mais longo define a demora. Reduzir o `embarque` de 20 para 5 ms não muda nada se ele roda ao lado da `fila`, que leva 61. Em sequência, muda. Antes de otimizar, marque os trechos que, encurtados, encurtam o total",
      },
      {
        id: "dv-rastro-entre-servicos--fio-quebrado",
        text: "Quem não participa abre um buraco. Desliguei a medição na `fila`: o rastro mostrou a chamada saindo e nada do outro lado, mas a demora continuou visível. Se um intermediário não repassa o cabeçalho, é pior: os de trás criam rastros soltos. Procure rastros que começam num serviço que nunca é o primeiro",
      },
      {
        id: "dv-rastro-entre-servicos--o-que-guardar",
        text: "Guardar tudo custa caro no pico. Sortear na entrada é barato e perde justo a falha rara. Decidir no fim, no coletor, vê a árvore pronta: guardei as com erro, as lentas e uma parte das outras, e de 103 compras ficaram 19. Exige memória e espera, e o rastro que termina depois da espera sai cortado",
      },
      {
        id: "dv-rastro-entre-servicos--do-rastro-ao-registro",
        text: "O `trace_id` em cada linha de registro liga os dois lados. Vá do rastro ao motivo escrito, e do registro ao pedido inteiro. Mostre esse número na tela de erro: quem reclama passa um código, e você abre o pedido dela. Lembre que o rastro pode não ter sido guardado",
      },
      {
        id: "dv-rastro-entre-servicos--mapa-e-limites",
        text: "Do conjunto de rastros sai o mapa de quem chama quem, feito do que aconteceu, não do desenho antigo. Ele não mostra o que não foi chamado no período. E um rastro é um caso, não a regra: quantos foram assim, quem responde é a métrica",
      },
    ],
    tools: [
      "Tempo e TraceQL",
      "OpenTelemetry nas quatro linguagens",
      "OpenTelemetry Collector, com `tail_sampling`",
      "`curl` com `traceparent` escrito à mão, para testar o fio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry: rastros",
        url: "https://opentelemetry.io/docs/concepts/signals/traces/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: passar o contexto adiante",
        url: "https://opentelemetry.io/docs/concepts/context-propagation/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: o que guardar",
        url: "https://opentelemetry.io/docs/concepts/sampling/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: Trace Context",
        url: "https://www.w3.org/TR/trace-context/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a árvore em texto, com serviço, início, duração e pai, e dê o seu palpite antes de pedir a leitura da IA. Ela acerta trecho longo e esquece o vazio entre trechos, então pergunte por ele. Para achar onde o fio se quebra, peça um teste por ligação, não uma reforma geral.",
      prompt:
        "Leia este rastro comigo. Eu dou o palpite, você tenta derrubá-lo.\n\nTrechos: serviço, nome, tipo, início em ms, duração em ms, número e pai:\n[cole a tabela]\nO que corre em paralelo, pelo código: [descreva]\nDemora normal deste caminho: [ms]\nMeu palpite sobre quem atrasou, e por quê: [escreva]\n\nPassos:\n1. Refaça a linha do tempo em texto e marque o caminho que define a demora total. Mostre a soma.\n2. Procure tempo sem trecho nenhum. Quanto é, entre quais trechos, e o que poderia estar ali?\n3. Compare chamada e atendimento do mesmo pedido. A diferença é de quem?\n4. Diga se o palpite resiste. Se cair, qual dado colado o derruba?\n5. Que medida eu buscaria para saber se este caso é comum ou raro?\n\nSe houver trecho sem pai conhecido ou serviço que falta, diga que o fio quebrou e em qual ligação testar primeiro, com um `curl` que leva um `traceparent` de exemplo. Não proponha otimização de trecho fora do caminho principal.",
    },
    challenge:
      "Ligue os quatro serviços e a passagem pela fila de mensagens num rastro só. Peça a alguém que esconda uma demora em um deles e ache o culpado com três rastros. Depois desligue a medição de um serviço, descreva o que ainda dá para saber e mostre como você acharia o buraco sem conhecer o sistema. Por fim, configure a escolha no fim do pedido para guardar falha, lentidão e uma amostra; faça duzentas compras e conte quantas ficaram. Entregue as árvores, a análise com o caminho que define a demora, a contagem e um caso em que o rastro necessário não foi guardado.",
    mastery: [
      "Aponta quem atrasou e prova com a diferença entre os dois lados da chamada.",
      "Mantém o fio através de uma mensagem.",
      "Acha o serviço que quebra o fio olhando os rastros, não o código.",
      "Explica o que a forma de escolher rastros faz perder.",
    ],
    selfCheck: [
      {
        question: "O rastro mostra 400 ms sem trecho nenhum. O que é isso?",
        answer:
          "Tempo que ninguém mediu. Pode ser espera por uma conexão livre, trabalho do próprio programa, pausa de memória ou uma chamada por biblioteca que a coleta não conhece. Ponha um trecho à mão em volta da parte suspeita e repita. Não atribua ao vizinho só porque ele vem logo depois.",
      },
      {
        question: "Uma equipe não vai participar tão cedo. O rastro perde o valor?",
        answer:
          "Não. A sua chamada a ela continua medida, com começo, fim e resposta. O que falta é o lado de dentro e o que ela chama em seguida. Peça uma coisa pequena: que repasse o cabeçalho sem mexer nele. Mesmo que não meça nada, o fio volta a aparecer nos serviços de trás.",
      },
      {
        question: "Quem reclamou passou o código, e o rastro não existe. E agora?",
        answer:
          "Provavelmente não foi escolhido para guardar, ou já venceu. Procure o mesmo código nos registros, que têm outro prazo. Se isso se repete, ajuste a escolha: falha e lentidão sempre, e uma forma de forçar a guarda num teste. Avise na tela que o código ajuda, sem prometer que tudo estará lá.",
      },
    ],
  }),
  defineTopic("dv-painel-e-sonda", {
    summary:
      "Montar uma tela que responde em um minuto se as pessoas conseguem comprar, guardá-la como arquivo e pôr do lado de fora uma sonda que confere a resposta certa, não só a resposta.",
    why: "O painel estava verde às 17h55 e ninguém conseguia comprar. Os serviços respondiam `200` com uma página de erro dentro, e o painel morava na mesma máquina que eles. Tela boa começa por quem usa e desce até a máquina. Sonda boa finge ser uma pessoa e desconfia. As duas juntas dizem mais que quarenta gráficos, e dizem antes do telefone tocar.",
    subtopics: [
      {
        id: "dv-painel-e-sonda--uma-tela-uma-pergunta",
        text: "Uma tela, uma pergunta, escrita no título: “dá para comprar passagem agora?”. Quem abre pela primeira vez responde em um minuto? Faça esse teste com alguém de fora da equipe, com relógio. Gráfico que não ajuda na resposta vai para outra tela",
      },
      {
        id: "dv-painel-e-sonda--de-quem-usa-para-baixo",
        text: "De cima para baixo: quem usa (compras por minuto, parte que falhou, p95), os serviços do caminho, e só então máquina e banco. O olho desce até a linha que mudou. Começar por CPU leva a consertar o que não doía",
      },
      {
        id: "dv-painel-e-sonda--marca-de-publicacao",
        text: "Marque no gráfico cada publicação e cada mudança de configuração, enviadas pelo pipeline. Quando a linha sobe em cima da marca, você já sabe por onde começar. Mas marca próxima é suspeita, não culpa: confira o minuto da primeira falha contra o da mudança",
      },
      {
        id: "dv-painel-e-sonda--eixo-que-nao-engana",
        text: "Eixo sem unidade, escala que se ajusta sozinha e média de um dia inteiro mentem sem querer. Fixe o zero em taxa de falha, escreva a unidade, mostre a quantidade ao lado da porcentagem, e faça “sem dado” aparecer diferente de zero, com cor e texto",
      },
      {
        id: "dv-painel-e-sonda--painel-como-arquivo",
        text: "Guarde o painel como arquivo no repositório, carregado na partida do Grafana, com revisão. Senão a mudança feita às pressas some na próxima instalação, ou fica e ninguém sabe por quê. Tire do arquivo o que é da sua instalação, como o número interno da fonte",
      },
      {
        id: "dv-painel-e-sonda--quem-ve-o-que",
        text: "Quem abre o painel pode consultar a fonte. Sem senha e no papel de só ver, li registros pela API do Grafana. Troque a senha de fábrica, não ligue o acesso anônimo com dado real e publique, para fora, uma página simples de situação em vez do painel",
      },
      {
        id: "dv-painel-e-sonda--sonda-que-desconfia",
        text: "A sonda pede de fora e confere: código, texto esperado, tempo e certificado. No ensaio, uma página “erro interno” com `200` passou na conferência simples e foi reprovada quando exigi `^ok\\s*$` (`fail_if_body_not_matches_regexp`); sem o `^` e o `$`, “token expirado” também passaria. `/saude` verde só prova que o processo responde",
      },
      {
        id: "dv-painel-e-sonda--caminho-inteiro",
        text: "Uma vez a cada poucos minutos, faça o caminho principal inteiro com uma passagem de teste: consultar, reservar, cancelar. Marque esses pedidos para não entrarem na conta nem no cais, e limpe o que a sonda cria. Se ela falha no cancelamento, enche a balsa de passageiro que não existe",
      },
      {
        id: "dv-painel-e-sonda--de-onde-olhar",
        text: "Sonda no mesmo lugar cai junto. Ponha uma em outra rede, passando por DNS e certificado como todo mundo, e alarme se ela própria se calar. A data do certificado vem em `probe_ssl_earliest_cert_expiry`. Uma sonda só confunde a rede dela com a sua: use duas antes de acordar alguém",
      },
    ],
    tools: [
      "Grafana, com painel e fonte em arquivo",
      "blackbox_exporter",
      "Prometheus, para guardar o resultado da sonda",
      "Relógio e uma pessoa que nunca viu o painel",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Grafana: boas práticas de painel",
        url: "https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/best-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Grafana: painel e fonte como arquivo",
        url: "https://grafana.com/docs/grafana/latest/administration/provisioning/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "blackbox_exporter: sonda de fora",
        url: "https://github.com/prometheus/blackbox_exporter",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: sintoma e causa na vigilância",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA só os títulos e as consultas dos gráficos, na ordem da tela, e peça que ela diga qual pergunta o painel responde. Se ela não acertar, a tela não está clara. Para a sonda, peça respostas `200` que seriam falha; é uma lista que ela faz bem e que você transforma em teste.",
      prompt:
        "Avalie este painel como alguém acordado por um alarme, que nunca o viu.\n\nPergunta que a tela deveria responder: [uma frase]\nGráficos na ordem, com título, consulta, unidade e faixa do eixo:\n[cole]\nSondas: endereço, o que conferem, de onde partem, intervalo:\n[cole]\nUm incidente que ele deveria ter mostrado: [resuma com horários]\n\nParte A. Percorra a tela de cima para baixo e diga, a cada gráfico, o que você concluiria com ele. Pare quando a pergunta estiver respondida e me diga em que posição isso aconteceu.\nParte B. Reveja o incidente: qual gráfico teria mudado primeiro? Algum teria ficado verde por engano? Mostre qual consulta voltaria vazia.\nParte C. Liste cinco respostas com código 200 que seriam falha no meu caminho principal, e a conferência que pega cada uma.\nParte D. Corte. Fique com no máximo seis gráficos e justifique cada saída em uma linha.\n\nNão sugira cor nem estilo antes da parte D, e não acrescente gráfico sem tirar outro.",
    },
    challenge:
      "Pare o cluster antes; com a pilha de sinais no ar, o Grafana sozinho ocupou cerca de 350 MB. Monte a tela “dá para comprar agora?” com até seis gráficos e a marca de cada publicação, tudo carregado de arquivo. Ponha uma sonda fora da rede dos serviços que confira texto, tempo e certificado. Provoque quatro falhas: serviço parado, `200` com página de erro, demora de três segundos e métrica que mudou de nome. Peça a alguém que nunca viu a tela que diga o que houve, e cronometre. Entregue os arquivos, a tabela “falha, painel, sonda, segundos até a resposta” e o que nenhum dos dois pegou.",
    mastery: [
      "Alguém de fora responde à pergunta da tela em um minuto.",
      "Reprova uma resposta `200` que está errada.",
      "Recria o painel do zero a partir do repositório.",
      "Diz quais falhas nem a tela nem a sonda pegariam.",
    ],
    selfCheck: [
      {
        question: "Se a sonda já diz que está no ar, para que o painel?",
        answer:
          "A sonda responde se um pedido dela, daquele lugar, funcionou. Não diz que uma rota falha só para quem compra ida e volta, nem que um pedido em cada trinta se perde. O painel conta todos, mas depende de os serviços falarem. Um cobre o ponto cego do outro: a sonda pega o silêncio, e o painel, a falha parcial.",
      },
      {
        question: "Quantos painéis a empresa precisa ter?",
        answer:
          "Poucos que alguém abra. Um por caminho importante de quem usa e um por serviço, gerado do mesmo modelo, já cobre muito. Os outros nascem numa investigação e podem morrer com ela. O Grafana mostra o uso de painéis só em algumas edições; sem isso, avise e retire: se ninguém pedir de volta em um mês, apague.",
      },
      {
        question: "A sonda falhou uma vez às quatro da manhã. Acordo alguém?",
        answer:
          "Por uma falha só, não. Exija repetição por alguns minutos ou duas sondas de lugares diferentes. Guarde o caso, porque uma falha por noite no mesmo horário é pista de tarefa agendada ou renovação. O ponto exato de acordar gente sai da promessa feita a quem usa, que é o assunto da fase 11.",
      },
    ],
  }),
];
