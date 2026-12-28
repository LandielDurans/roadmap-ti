import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_10: Topic[] = [
  defineTopic("fs-um-numero-do-clique-ao-sql", {
    summary:
      "Dar um número a cada pedido e levá-lo da tela de erro ao registro, à consulta no banco e à tarefa da fila, para contar a história de uma pessoa em menos de dois minutos.",
    why: "“Ontem à noite reservei e não apareceu.” Você abre o registro do servidor e encontra oito mil linhas dizendo “erro ao gravar”, “ok”, “ok”, “usuário nulo”. Nada diz quem, nem qual linha pertence a qual clique. No banco, a reserva não existe, e não dá para saber se o pedido chegou, se foi recusado ou se foi desfeito no fim. Se cada pedido tivesse um número, e a moradora tivesse lido esse número na tela, a resposta levaria o tempo de uma busca.",
    subtopics: [
      {
        id: "fs-um-numero-do-clique-ao-sql--onde-o-numero-nasce",
        text: "O número nasce na entrada do servidor, um por pedido, com `crypto.randomUUID()`, e volta no cabeçalho da resposta. Se já veio um de fora, aceite só se tiver a forma esperada e tamanho curto: texto livre vindo do cliente e copiado para o registro é um jeito de escrever mentira no seu arquivo",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--levar-sem-passar",
        text: "Para não acrescentar um parâmetro em toda função, guarde o número num contexto que acompanha a execução: `AsyncLocalStorage`, do Node, com `run({ pedido }, tratar)` na entrada e `getStore()` em qualquer ponto depois, inclusive após `await`; dois pedidos ao mesmo tempo não se misturam",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--registro-como-evento",
        text: "Registro é evento com campos, e não frase: uma linha de JSON com hora em UTC, `pedido`, nome fixo do evento (`reserva.recusada`), prédio, id da pessoa, duração e motivo. O nome fixo deixa contar e filtrar; e o JSON escapa a quebra de linha, o que impede alguém de forjar uma linha nova pelo campo de texto",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--numero-no-banco",
        text: "Dentro da transação, `SELECT set_config('application_name', $1, true)` põe o número no próprio PostgreSQL; com `%a` em `log_line_prefix`, a consulta lenta e o erro do banco saem com o mesmo número que a tela mostrou. O `true` faz valer só até o fim da transação, e a conexão volta limpa ao grupo. Antes de ligar, ponha `log_parameter_max_length = 0` e `log_error_verbosity = terse`: no padrão, a consulta lenta sai com os valores enviados, e o e-mail repetido aparece inteiro no erro",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--numero-na-fila",
        text: "A tarefa guarda o número do pedido que a criou e ganha o próprio número a cada tentativa: assim dá para ir do clique ao lembrete que não chegou, e distinguir a primeira tentativa da terceira. O aviso que chega de fora entra na mesma história, pelo id que o fornecedor mandou",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--numero-na-tela",
        text: "A tela de erro mostra algo que cabe num bilhete, “anote: 335b0b0a”, os oito primeiros caracteres, com botão de copiar. No Next.js, o erro de componente do servidor chega à tela sem a mensagem, apenas com um `digest`; registre os dois juntos, e a busca funciona por qualquer um deles",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--o-que-nao-registrar",
        text: "Fora do registro: senha, cookie de sessão, endereço de recuperação, texto livre da pessoa, cartão e o corpo inteiro do pedido. Prefira o id ao nome e ao telefone. Faça a lista do que pode entrar, em vez da lista do que não pode, porque campo novo nasce proibido, e dê prazo para o registro sumir",
      },
      {
        id: "fs-um-numero-do-clique-ao-sql--primeiro-rastro",
        text: "`traceparent` é o cabeçalho padrão que leva o número entre serviços: versão, 32 dígitos do rastro, 16 do trecho e uma marca. Com ele você desenha um pedido como barras no tempo: servidor, três consultas, e-mail. Comece com um processo e o OpenTelemetry que o Next.js já entende; para achar uma história, o registro com número costuma bastar",
      },
    ],
    tools: [
      "`AsyncLocalStorage`, do módulo `node:async_hooks`",
      "`log_line_prefix`, `log_min_duration_statement`, `log_parameter_max_length` e `log_error_verbosity`, no PostgreSQL",
      "`docker compose logs` com um filtro pelo número",
      "OpenTelemetry, para o primeiro rastro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Node.js: contexto assíncrono",
        url: "https://nodejs.org/docs/latest/api/async_context.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "W3C: contexto de rastro (traceparent)",
        url: "https://www.w3.org/TR/trace-context/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: OpenTelemetry",
        url: "https://nextjs.org/docs/app/guides/open-telemetry",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: o que registrar e o que deixar fora",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: arquivo de erro e digest",
        url: "https://nextjs.org/docs/app/api-reference/file-conventions/error",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente ajuda a dar nome aos eventos e a caçar dado pessoal nas linhas que você já grava. Antes de colar um registro na conversa, troque pessoas por ids inventados. O teste que vale é o do relógio: entregue um número a um colega e veja se ele conta a história sem lhe perguntar nada.",
      prompt:
        "Aqui estão vinte linhas do registro do meu produto, já sem nome, e-mail nem sessão:\n[cole]\n\nTente contar a história de um único pedido só com elas. Escreva o que aconteceu, na ordem, e pare no primeiro ponto em que você precisou adivinhar.\n\nEm seguida, desenhe os eventos que faltam para não precisar adivinhar. Para cada evento:\nnome no formato assunto.acontecimento | quando sai | campos | qual pergunta de atendimento ele responde.\nMáximo de oito eventos para o caminho inteiro de uma reserva, contando a tarefa que manda o lembrete.\n\nDepois faça o papel de quem protege a moradora e aponte, nas linhas e nos campos novos:\n- o que identifica uma pessoa sem necessidade;\n- o que permitiria entrar no lugar dela;\n- o que veio digitado e poderia fingir ser outra linha.\n\nNão sugira produto de monitoramento. Tenho um processo de página, um de tarefas e um PostgreSQL. Se um evento seu não responde a nenhuma pergunta de atendimento, tire-o.",
    },
    challenge:
      "Ponha o número no seu produto inteiro: cabeçalho, contexto, registro, transação e tarefa. Provoque três histórias: uma reserva que dá certo, uma recusada pelo banco e uma que grava, mas cujo lembrete falha duas vezes. Peça a outra pessoa para reconstruir cada uma a partir dos oito caracteres da tela, com o relógio ligado, usando só os comandos que você deixou escritos. Entregue as três linhas do tempo que ela montou, os segundos gastos e a lista de campos permitidos no registro. Passou de dois minutos em alguma? Conserte o evento que faltou e repita com outra pessoa.",
    mastery: [
      "Acha a história de um pedido pelo número da tela em menos de dois minutos.",
      "Mostra o mesmo número na linha do servidor e na linha do PostgreSQL.",
      "Prova que dois pedidos simultâneos não trocam de número.",
      "Justifica cada campo pessoal que ficou no registro.",
    ],
    selfCheck: [
      {
        question:
          "Por que não guardar o número numa variável do módulo, já que cada pedido a preenche ao entrar?",
        answer:
          "Porque o servidor atende vários pedidos no mesmo processo. O primeiro grava seu número, chega a um `await`, o segundo entra e troca o valor; quando o primeiro continua, registra com o número do outro. O contexto do `AsyncLocalStorage` segue a execução de cada um, e o valor certo está lá depois da espera.",
      },
      {
        question: "Pôr o número num comentário dentro da consulta não seria mais simples?",
        answer:
          "Funciona para ler no registro, com um custo: cada consulta vira um texto diferente, e isso atrapalha quem guarda consulta preparada pelo texto. Usar `application_name` na transação deixa a consulta igual e ainda aparece na lista de conexões ativas. O nome aceita até 63 caracteres, e um número de 36 com um prefixo curto cabe.",
      },
      {
        question: "A moradora só mandou a hora, “umas nove e pouco”. O registro ainda ajuda?",
        answer:
          "Ajuda se os eventos têm prédio, pessoa e motivo. Filtre pelo id dela e por uma janela de vinte minutos, lembrando que o registro está em UTC e ela falou no horário local. Achou o pedido, pegue o número e siga por ele. A conversa também ensina: se ninguém anota o número, talvez ele esteja escondido demais na tela.",
      },
    ],
  }),

  defineTopic("fs-erro-antes-da-reclamacao", {
    summary:
      "Reunir num lugar só os erros do navegador, do servidor e do trabalhador, com contexto que não expõe ninguém, um dono para cada um e um aviso que só acorda quando alguém está sendo prejudicado.",
    why: "Há onze dias, em aparelhos antigos, a tela de confirmação fica branca. O servidor não sabe: para ele, a página foi entregue com sucesso. Quem descobriu foi a zeladora, que passou a anotar as reservas num papel para três moradores. O erro aconteceu quarenta vezes e só chegou a você quando alguém teve a boa vontade de contar. Quem mantém sozinho não tem uma pessoa olhando telas o dia todo, então o erro precisa vir andando até você, já com endereço.",
    subtopics: [
      {
        id: "fs-erro-antes-da-reclamacao--tres-origens",
        text: "Três origens, três ouvidos: no navegador, a tela de erro do framework mais os eventos `error` e `unhandledrejection`; no servidor, `onRequestError` em `instrumentation.ts`, no Next.js; no trabalhador, o ponto que captura a falha da tarefa. Todos mandam para o mesmo lugar, com origem, versão e número do pedido",
      },
      {
        id: "fs-erro-antes-da-reclamacao--receber-em-casa",
        text: "O lugar pode ser uma tabela `erro` sua, um serviço com plano gratuito (confira o limite no dia) ou o GlitchTip na sua máquina, que recebe dos mesmos pacotes que o Sentry usa. A rota que recebe erro do navegador é pública: limite tamanho e quantidade, e não confie em nada do que chega",
      },
      {
        id: "fs-erro-antes-da-reclamacao--mapa-de-fonte",
        text: "Código do navegador chega espremido, e `t is undefined na linha 1` não ajuda. O mapa de fonte traduz de volta para o seu arquivo; envie-o ao lugar que guarda os erros durante a construção e não o publique junto com a página. Guarde um por versão, porque o mapa de hoje não lê o erro de ontem",
      },
      {
        id: "fs-erro-antes-da-reclamacao--agrupar-e-dar-dono",
        text: "Quarenta ocorrências são um problema: agrupe pelo tipo do erro e pelo primeiro ponto do seu código, não pela mensagem com o id dentro. Cada grupo tem dono, primeira e última versão e uma situação: novo, em conserto, resolvido na versão tal. Se voltar depois dela, reabre sozinho",
      },
      {
        id: "fs-erro-antes-da-reclamacao--erro-ou-recusa",
        text: "Recusa esperada não é erro: horário ocupado, senha errada e sessão vencida são respostas do produto, e misturá-las afoga o que importa. Conte-as à parte, porque um salto nelas também conta uma história, como uma tela que passou a mandar a data torta",
      },
      {
        id: "fs-erro-antes-da-reclamacao--o-que-acorda",
        text: "Acordar alguém pede três sins: uma pessoa está sendo prejudicada agora, eu consigo agir agora, e esperar até de manhã piora. Ninguém consegue reservar há dez minutos: sim. Uma tarefa falhou e vai tentar de novo: não, isso vai para a lista da manhã. Aviso que toca sem precisar ensina a ignorar os outros",
      },
      {
        id: "fs-erro-antes-da-reclamacao--olhar-de-fora",
        text: "Uma checagem de fora, em outra máquina, faz a cada poucos minutos o que um morador faria: entra com uma conta de teste, reserva numa máquina de mentira e cancela. Ela pega o que o servidor não vê, como certificado vencido, DNS errado e página sem estilo. Marque essa conta, para ela não entrar nos números do prédio",
      },
      {
        id: "fs-erro-antes-da-reclamacao--silencio-e-dado-pessoal",
        text: "Silêncio também é sinal: a tarefa das seis avisa que terminou, e a falta do aviso até as seis e quinze dispara o alarme; zero erro num sábado cheio pode ser o coletor parado. E limpe o que o erro carrega: endereço com ficha, corpo do formulário, e-mail e cabeçalhos saem antes do envio, na sua máquina, e não no painel do fornecedor. O `onRequestError` recebe o pedido com o `cookie` da sessão e o endereço completo, e o erro do banco traz o e-mail repetido em `detail`: monte o evento com os campos que você escolheu, como `routePath` e `code`, nunca com o pedido ou o erro inteiros",
      },
    ],
    tools: [
      "`onRequestError`, no `instrumentation.ts` do Next.js",
      "GlitchTip na própria máquina, ou serviço equivalente",
      "Monitor de fora, do tipo que visita e do tipo que espera sinal",
      "Um botão escondido que provoca erro em cada origem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: instrumentation e onRequestError",
        url: "https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GlitchTip: documentação",
        url: "https://glitchtip.com/documentation",
        free: true,
        lang: "en",
        note: "Em código aberto; a parte de monitoramento explica o sinal que se espera receber.",
      },
      {
        kind: "documentacao",
        title: "Sentry: guia para Next.js",
        url: "https://docs.sentry.io/platforms/javascript/guides/nextjs/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: monitorar sistemas distribuídos",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
        note: "Fique com a parte que separa sintoma de causa e com as perguntas sobre o que merece acordar alguém.",
      },
    ],
    ai: {
      strategy:
        "Leve ao assistente a lista de grupos da semana, já limpa, e peça para separar defeito de recusa esperada e de ruído de extensão do navegador. Não aceite o conserto que embrulha tudo num `try` com `catch` vazio: isso cala o aviso e mantém a tela branca. Para cada conserto, pergunte como o erro reapareceria se ele estiver errado.",
      prompt:
        "Faça a triagem dos erros da semana comigo. Sou uma pessoa só e tenho uma hora.\n\nGrupos (sem e-mail, sem endereço com ficha, sem texto digitado):\n[para cada um: origem, tipo, primeiro ponto do meu código, ocorrências, pessoas atingidas, primeira e última versão]\nO que mudou nas últimas versões: [cole os títulos dos pull requests]\n\nClassifique cada grupo em: alguém está impedido agora | alguém é incomodado | recusa esperada registrada como erro | barulho que não é nosso.\nAo lado, diga qual dado te levou à classificação. Sem dado suficiente, escreva qual campo falta no evento.\n\nEscolha dois para a minha hora. Para cada um:\n- a hipótese em uma frase e o que a derrubaria;\n- como reproduzir com aparelho, papel e estado da tela;\n- o teste que ficaria no repositório.\n\nPara os grupos de recusa esperada, sugira a contagem que vale guardar no lugar do erro.\nRegras: não proponha capturar e ignorar; não sugira aumentar o volume de registro para tudo; e se dois grupos parecem o mesmo defeito visto de lados diferentes (tela e servidor), junte-os e explique pelo número do pedido.",
    },
    challenge:
      "Provoque um erro em cada origem: um componente que lê campo ausente, uma ação que quebra e uma tarefa que falha até desistir. Os três precisam chegar ao mesmo lugar em um minuto, com versão, número do pedido e o nome do seu arquivo, sem e-mail nem ficha de recuperação no conteúdo. Depois crie uma checagem de fora que reserva e cancela, e um sinal esperado da tarefa das seis; desligue o trabalhador e meça quanto demora até você saber. Entregue os três registros recebidos, os dois tempos e a sua lista do que acorda e do que espera a manhã.",
    mastery: [
      "Recebe no mesmo lugar erros de tela, servidor e fila.",
      "Localiza a linha do próprio código a partir de um erro do navegador.",
      "Separa recusa esperada de defeito e explica o critério.",
      "Descobre que uma tarefa deixou de rodar sem ninguém reclamar.",
    ],
    selfCheck: [
      {
        question:
          "O servidor não registrou nenhum erro hoje. Isso prova que ninguém teve problema?",
        answer:
          "Não. O erro pode ter acontecido no navegador, onde o servidor já tinha feito a parte dele, ou antes de o pedido chegar, como num nome de domínio que deixou de resolver. Também pode ser o coletor que parou. Olhe o número de reservas concluídas comparado com o mesmo dia da semana passada, e veja se a checagem de fora passou.",
      },
      {
        question: "Por que não deixar o mapa de fonte público? Ele facilitaria a vida.",
        answer:
          "Porque ele reconstrói o seu código do navegador com nomes e comentários, e qualquer visitante pode baixá-lo. Aquele código já não deveria ter segredo, mas não há motivo para entregar o desenho. Envie o mapa para o lugar que guarda os erros na hora de construir e retire-o do que vai ao ar.",
      },
      {
        question:
          "Você recebe quinze avisos por noite e dorme com o telefone no silencioso. O que mudar?",
        answer:
          "A lista do que acorda. Passe os quinze pelas três perguntas: alguém prejudicado agora, ação possível agora, piora se esperar. O que não passar vai para o resumo da manhã. Se sobrar um por mês, o silencioso sai. Se nenhum passar, confira o contrário: a checagem de fora pode estar faltando, e é ela que representa quem não consegue reservar.",
      },
    ],
  }),

  defineTopic("fs-tela-lenta", {
    summary:
      "Dividir a espera de uma tela em rede, servidor, banco e navegador, achar o andar que gasta mais, mexer só nele e mostrar o número de antes e o de depois nas mesmas condições.",
    why: "O painel da portaria demora quatro segundos no tablet velho. A primeira ideia da equipe é um cache; a segunda, um servidor maior. Uma semana depois, há mais uma peça para manter, e o painel leva três segundos e meio. O tempo estava em outro lugar: quarenta consultas pequenas, uma por máquina, e um gráfico pesado que o tablet montava com sofrimento. Lentidão se parece com dor: aponta uma região, não a causa. Medir por andar custa meia hora e evita consertar o andar errado.",
    subtopics: [
      {
        id: "fs-tela-lenta--dividir-a-espera",
        text: "Antes de mexer, parta o tempo em quatro: rede (ir e voltar), servidor (seu código), banco (consultas) e navegador (baixar, montar, responder ao toque). A aba de rede separa a espera pelo primeiro byte do restante; o painel de desempenho mostra o que o aparelho fez depois. Escreva os quatro números e circule o maior",
      },
      {
        id: "fs-tela-lenta--server-timing",
        text: "O cabeçalho `Server-Timing` leva a conta do servidor até o DevTools: `sessao;dur=12, banco;dur=180, montar;dur=40`. Meça em volta de cada espera e junte no fim. Ele também conta coisas a curiosos, então ligue só para você, por papel ou por ambiente, e use nomes sem detalhe",
      },
      {
        id: "fs-tela-lenta--espera-em-fila",
        text: "Uma espera atrás da outra: buscas que não dependem entre si, com `await` em sequência, somam seus tempos; juntas em `Promise.all`, custam a mais longa. Numa medida nossa com esperas simuladas (sessão de 40 milissegundos, depois buscas de 120 e 150), o servidor foi de 311 para 191, porque só a sessão precisava vir antes. Procure também a fila entre tela e servidor, com um pedido que só começa quando o outro acaba",
      },
      {
        id: "fs-tela-lenta--consulta-repetida",
        text: "Consulta repetida não aparece como lenta: cada uma leva um milissegundo, e são quarenta. No PostgreSQL, a extensão `pg_stat_statements` conta por formato de consulta; zere, abra a tela uma vez e ordene por `calls`. Quarenta chamadas para uma tela com quarenta linhas é o sinal de busca dentro do laço",
      },
      {
        id: "fs-tela-lenta--resposta-gorda",
        text: "Resposta gorda: a tela mostra quatro campos e recebe trinta, com o histórico junto. Veja o tamanho na aba de rede, já comprimido e depois de aberto; o segundo é o que o aparelho precisa ler e guardar. Escolha colunas na consulta, corte a lista em páginas e confira que o componente do servidor não passa o objeto inteiro à tela",
      },
      {
        id: "fs-tela-lenta--javascript-demais",
        text: "Muito JavaScript pesa duas vezes, para baixar e para executar, e a segunda dói no aparelho fraco. Veja a cobertura no DevTools, ache a biblioteca usada para uma função só, mantenha no servidor o que não reage a toque e carregue o gráfico quando ele entrar na tela",
      },
      {
        id: "fs-tela-lenta--aparelho-de-verdade",
        text: "Meça onde a dor está: aparelho barato, rede do subsolo, banco com o volume de um ano. O DevTools simula processador e rede lentos, o que serve para comparar; o tablet da portaria serve para acreditar. Limpe o cache para a primeira visita e repita com ele cheio, porque são duas telas diferentes",
      },
      {
        id: "fs-tela-lenta--antes-e-depois",
        text: "Número antes e depois, na mesma condição: dez medidas, e olhe a do meio e a pior, não a média. Mude uma coisa por vez e anote o ganho; se ficou dentro da variação, desfaça. Escreva a meta antes de começar: “a lista em um segundo e meio no tablet”, para saber a hora de parar",
      },
    ],
    tools: [
      "Abas Network e Performance do DevTools, com processador e rede reduzidos",
      "Cabeçalho `Server-Timing`",
      "`pg_stat_statements` e `EXPLAIN (ANALYZE, BUFFERS)`",
      "O aparelho mais fraco que alguém do prédio usa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: Server-Timing",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Server-Timing",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_stat_statements",
        url: "https://www.postgresql.org/docs/current/pgstatstatements.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: tempo até o primeiro byte",
        url: "https://web.dev/articles/ttfb",
        free: true,
        lang: "en",
        note: "A página sugere 0,8 segundo como bom, medido no 75º percentil das visitas.",
      },
      {
        kind: "documentacao",
        title: "web.dev: Web Vitals",
        url: "https://web.dev/articles/vitals",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Só chame o assistente depois de ter os quatro números. Sem eles, a resposta será uma lista de vinte conselhos corretos e inúteis para o seu caso. Com eles, peça hipóteses para um andar só, cada uma com a medida que a confirma. Guarde a tabela de tentativas, inclusive as que não ajudaram: ela impede a equipe de repetir o cache da semana passada.",
      prompt:
        "Uma tela está lenta e eu já medi. Me ajude a pensar em UM andar, o maior.\n\nTela e aparelho: [ex.: painel da portaria, tablet antigo, rede sem fio]\nMeta: [ex.: lista visível em 1,5 s]\nMedidas, dez vezes, com o valor do meio e o pior:\n- até o primeiro byte: [ms]\n- `Server-Timing`: [cole]\n- consultas por abertura, com calls e tempo total: [cole do pg_stat_statements]\n- tamanho da resposta, comprimida e aberta: [KB]\n- trabalho do aparelho até a tela responder ao toque: [ms]\n\nPrimeiro, confira se as partes somam o total. Se não somam, diga quanto está sem explicação e como medir esse pedaço; não siga adiante sem isso.\n\nDepois, para o maior andar, liste no máximo quatro hipóteses:\nhipótese | o que eu veria se fosse verdade | medida de cinco minutos que decide | mudança mínima | ganho máximo possível, dado o tempo que esse andar gasta hoje.\n\nDescarte por escrito toda ideia cujo ganho máximo não alcance a meta.\nNão recomende cache, réplica nem máquina maior antes de as hipóteses acima serem testadas, e diga o que cada uma dessas três traria de trabalho novo.",
    },
    challenge:
      "Construa uma versão ruim do painel: uma consulta por máquina, três buscas em sequência, objeto inteiro na resposta e uma biblioteca de gráfico carregada na abertura. Encha o banco com um ano de reservas. Meça os quatro andares com o processador reduzido, conserte um problema por vez e repita dez medidas a cada passo. Entregue a tabela com o valor do meio e o pior de cada etapa, o número de consultas antes e depois e uma frase por conserto dizendo quanto ele rendeu. Inclua pelo menos uma tentativa que não ajudou e foi desfeita.",
    mastery: [
      "Divide a espera de uma tela em quatro partes que somam o total.",
      "Encontra uma consulta repetida pela contagem, e não pela demora.",
      "Mostra ganho com dez medidas na mesma condição.",
      "Desiste de uma otimização cujo ganho máximo não chega à meta.",
    ],
    selfCheck: [
      {
        question:
          "A tela leva 4 segundos e o `Server-Timing` soma 300 milissegundos. O que isso já descarta?",
        answer:
          "Que o banco ou o seu código do servidor sejam o gargalo. Sobram 3,7 segundos entre rede e aparelho. Veja o tamanho do que é baixado e o que o tablet executa depois. Melhorar a consulta para metade do tempo renderia no máximo 150 milissegundos, e ninguém na portaria notaria.",
      },
      {
        question:
          "A consulta mais lenta leva 900 milissegundos, e a mais chamada leva 1. Por qual começar?",
        answer:
          "Pelo total nesta tela. Se a de 900 é um relatório que roda de madrugada, ela não importa aqui. A de 1 milissegundo chamada quarenta vezes gasta o tempo dela mais quarenta idas ao banco, e a distância conta em cada uma. Zere a contagem, abra a tela uma vez e ordene o que apareceu.",
      },
      {
        question: "Você pôs um cache e a tela ficou rápida. Onde pode estar o arrependimento?",
        answer:
          "No primeiro acesso, que continua lento, e no dado velho, que agora alguém precisa invalidar. Se a causa eram quarenta consultas, uma só resolveria sem peça nova. Cache serve quando a conta já está enxuta e ainda é cara, e muita gente vê o mesmo resultado. O painel de cada prédio talvez não se encaixe nisso.",
      },
    ],
  }),

  defineTopic("fs-abuso-e-limite", {
    summary:
      "Pôr limite no que custa caro ou incomoda alguém, contado pela coisa certa e no lugar certo, com uma recusa que explica e um jeito de desfazer o bloqueio de quem foi pego por engano.",
    why: "Numa terça, o produto mandou dois mil convites para endereços que ninguém do prédio conhece. Uma conta nova usou o campo de mensagem do convite para espalhar propaganda, com o seu domínio como remetente. Os lembretes de verdade começaram a cair no lixo eletrônico, e a conta do envio veio alta. Ninguém invadiu nada: a pessoa só usou, muitas vezes, uma função que existia. Limite é parte do desenho da funcionalidade, como a permissão, e chega antes do primeiro convite.",
    subtopics: [
      {
        id: "fs-abuso-e-limite--lista-do-que-abusar",
        text: "Olhe cada ação pública e pergunte: o que acontece se alguém fizer isto dez mil vezes? Marque as que mandam mensagem a terceiros, custam dinheiro, ocupam vaga, gastam processador ou revelam se algo existe. São poucas, e cada uma merece um número próprio, escrito ao lado da regra",
      },
      {
        id: "fs-abuso-e-limite--contar-pelo-que",
        text: "Escolha por quem contar: conta, organização, endereço de rede ou destinatário. O prédio inteiro sai pela mesma rede, então limite apertado por endereço pune os vizinhos. Some dois: por conta, baixo; por endereço, alto (em IPv6, conte pelo bloco `/64`, porque um aparelho pode trocar de endereço dentro dele). No convite, conte também por destinatário, para ninguém receber dez",
      },
      {
        id: "fs-abuso-e-limite--endereco-que-mente",
        text: "O endereço da pessoa chega por um cabeçalho que ela mesma pode escrever: em `X-Forwarded-For`, só merece confiança a parte acrescentada pelo seu próprio proxy. Pegue o valor que ele pôs, não o primeiro da lista, e não deixe a aplicação acessível sem passar por ele",
      },
      {
        id: "fs-abuso-e-limite--contar-sem-corrida",
        text: "Contar no próprio PostgreSQL basta para começar: uma linha por pessoa e janela, com `INSERT INTO limite ... ON CONFLICT (quem, janela) DO UPDATE SET n = limite.n + 1 RETURNING n` (sem o nome da tabela, o banco recusa com `42702`); em cinquenta pedidos juntos com teto de dez, passaram dez. Ler, comparar e depois somar deixaria passar mais. Confirme a contagem antes de abrir a transação da ação: dentro dela, a tentativa que falha desfaz também a conta, e no nosso teste as cinquenta senhas erradas foram conferidas. O que é volume bruto fica na borda, no proxy, antes de acordar o banco",
      },
      {
        id: "fs-abuso-e-limite--resposta-que-explica",
        text: "Recusa por excesso é 429, com `Retry-After` em segundos ou data. A tela traduz: “você já mandou 20 convites hoje; dá para mandar mais amanhã às 8h”, guarda o que foi digitado e não repete sozinha antes da hora. Programa que chama a sua rota lê o cabeçalho; gente lê a frase",
      },
      {
        id: "fs-abuso-e-limite--robo-no-cadastro",
        text: "Robô no cadastro: comece pelo que não incomoda, que é confirmar o e-mail antes de qualquer poder, impor limite por endereço e pôr um campo invisível que gente não preenche. Se não bastar, use um desafio discreto, como o Turnstile, e confira a resposta dele no servidor: a ficha vale uma vez, por cinco minutos, e sem essa conferência o desenho na tela não protege nada",
      },
      {
        id: "fs-abuso-e-limite--teto-de-gasto",
        text: "Ação que custa dinheiro tem dois tetos: por pessoa e do produto inteiro no dia. O segundo é o que salva a conta quando o abuso vem de mil contas novas. Ao bater nele, desligue só aquela função, com uma frase honesta na tela, e avise você; conta nova começa com pouco e ganha mais com o tempo de casa",
      },
      {
        id: "fs-abuso-e-limite--bloquear-com-volta",
        text: "Bloqueio tem motivo, prazo, autor e volta: grave quem foi, por qual regra e até quando, e dê à pessoa um caminho para contestar que não dependa da conta bloqueada. Conte quantos bloqueios foram desfeitos; se passam de poucos, o limite está pegando morador, e não robô",
      },
    ],
    tools: [
      "Tabela de contagem por janela no PostgreSQL",
      "Limite de pedidos no proxy, para o volume bruto",
      "Cloudflare Turnstile, com as chaves de teste da documentação",
      "Roteiro em Node com cinquenta pedidos ao mesmo tempo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: código 429",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: X-Forwarded-For e o que dele se confia",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: autenticação e limite de tentativas",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cloudflare: conferir o Turnstile no servidor",
        url: "https://developers.cloudflare.com/turnstile/get-started/server-side-validation/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: INSERT com ON CONFLICT",
        url: "https://www.postgresql.org/docs/current/sql-insert.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para fazer contas de quem abusa: quanto ele conseguiria em uma hora com cada limite, e com cem contas. É aritmética chata, e ele não se cansa. O número final é seu, porque só você sabe que o síndico do bloco grande manda oitenta convites na primeira tarde, e que travar essa pessoa é pior que deixar passar um robô.",
      prompt:
        "Vamos calibrar limites sem punir quem usa direito.\n\nAções públicas e o que cada uma custa ou provoca:\n[ex.: enviar convite: um e-mail para terceiro; pedir recuperação de senha: um e-mail; reservar: ocupa vaga por 10 minutos]\nUso legítimo mais intenso que já vi em cada uma: [ex.: síndico novo, 80 convites numa tarde]\nO que sei de quem pede: [conta, idade da conta, prédio, endereço de rede]\n\nPara cada ação, faça a conta de dois atacantes: uma conta sozinha e cem contas criadas hoje. Mostre quantas vezes cada um consegue por hora e por dia com o limite que você propõe, e o que isso custa em e-mails ou vagas presas.\n\nDepois preencha: ação | conta por quê | janela | teto normal | teto de conta nova | teto do produto inteiro | texto que a pessoa lê ao bater.\n\nRegras:\n- mostre a multiplicação, para eu trocar os números;\n- se o uso legítimo mais intenso bate no limite, a proposta está errada: ajuste;\n- escreva a frase de recusa com o quanto falta e quando volta;\n- aponte o limite que alguém poderia usar para bloquear OUTRA pessoa de propósito.",
    },
    challenge:
      "Implemente três limites: convite por conta e por destinatário, pedido de recuperação de senha por endereço de e-mail, e um teto diário de mensagens do produto inteiro. Dispare cinquenta pedidos juntos contra cada um e prove que passam exatamente os permitidos. Tente contornar: outro valor em `X-Forwarded-For`, conta nova, letras maiúsculas no e-mail, virada da janela. Entregue a tabela de tentativas com o resultado, a tela que a pessoa vê ao bater no limite, e o caminho completo de um bloqueio por engano, da reclamação ao desbloqueio com registro.",
    mastery: [
      "Escolhe por quem contar em cada ação e defende a escolha com o prédio em mente.",
      "Prova o teto com pedidos simultâneos, sem passar nem um a mais.",
      "Escreve uma recusa que diz quanto falta e quando volta.",
      "Desbloqueia alguém sem abrir o banco à mão.",
    ],
    selfCheck: [
      {
        question:
          "O limite de senha errada trava a conta por uma hora após cinco erros. Que problema novo apareceu?",
        answer:
          "Qualquer um que saiba o e-mail do síndico pode trancá-lo para fora na hora da assembleia. Prefira atrasos que crescem a cada erro, em vez de porta trancada, e deixe a recuperação por e-mail funcionar mesmo com a conta travada, como sugere a OWASP. Contar por conta continua certo, porque quem ataca troca de endereço com facilidade.",
      },
      {
        question: "A janela é de um minuto com teto dez. Alguém consegue vinte em poucos segundos?",
        answer:
          "Consegue: dez no fim de um minuto e dez no começo do seguinte. Para convite, não faz diferença. Se fizer, olhe a janela anterior com peso, somando a parte dela que ainda está nos últimos sessenta segundos, ou use uma cota que se recompõe aos poucos. Escolha a conta mais simples que ainda protege aquela ação.",
      },
      {
        question:
          "O desafio contra robô aparece na tela e o cadastro falso continua. Por onde ele entra?",
        answer:
          "Pela ação, direto. O desafio na tela só produz uma ficha; se o servidor não a confere com o fornecedor, basta não mandar ficha nenhuma. Confira no servidor antes de gravar, recuse ficha ausente, vencida ou repetida e mantenha o limite por endereço, porque existe quem resolva desafios por encomenda.",
      },
    ],
  }),

  defineTopic("fs-area-de-atendimento", {
    summary:
      "Construir a tela interna que acha uma pessoa com pouca informação, mostra o que aconteceu com ela e corrige com motivo e registro, para ninguém precisar abrir o banco de produção.",
    why: "Uma moradora escreve: “minhas reservas sumiram depois que entrei com outro e-mail”. Você abre o banco de produção, procura pelo nome, acha três pessoas, conserta com um `UPDATE` e avisa que resolveu. Na semana seguinte, outra moradora perdeu as reservas: era o `UPDATE`, que pegou duas linhas. Ninguém anotou o comando. A tela de atendimento parece luxo num produto pequeno, mas são duas ou três ações que se repetem, e cada uma feita à mão é um acidente marcado.",
    subtopics: [
      {
        id: "fs-area-de-atendimento--comecar-pelas-repetidas",
        text: "Não construa um painel geral: liste as últimas dez vezes em que alguém mexeu no banco à mão e faça tela para as três que se repetem, como passar reservas da conta antiga para a nova da mesma pessoa, reenviar convite e desfazer um cancelamento. O que aconteceu uma vez continua sendo um roteiro escrito e revisado por outra pessoa",
      },
      {
        id: "fs-area-de-atendimento--achar-com-pouco",
        text: "A pessoa chega com pouco: um pedaço do nome, o apartamento, os oito caracteres do erro. Uma busca só aceita todos e mostra o suficiente para distinguir homônimos (prédio, apartamento, data de entrada), sem telefone nem e-mail inteiros. Registre a busca também, porque curiosidade é uma forma de abuso",
      },
      {
        id: "fs-area-de-atendimento--linha-do-tempo",
        text: "A ficha é uma linha do tempo: entrou, reservou, lembrete enviado, cancelamento, convite, erro, tudo com hora local e número do pedido. Ela sai das tabelas que já existem mais o registro de correções, e responde à pergunta que a pessoa não sabe fazer: o que mudou antes de o problema começar?",
      },
      {
        id: "fs-area-de-atendimento--corrigir-pela-regra",
        text: "A ação corretiva chama a mesma regra do produto, com as mesmas restrições, e acrescenta quatro coisas: prova de que as duas contas são da mesma pessoa, porque quem escreve pode não ser a dona; motivo escrito; prévia do que vai mudar (“2 reservas passam da conta antiga da Ana para a nova”); e conferência da quantidade. A prova é cada conta confirmar com a sessão aberta, numa tela que mostra o que vai mudar; sem acesso à antiga, o síndico confirma pessoalmente, e o e-mail antigo recebe um aviso. Se a prévia dizia duas e o comando alcançou três, desfaça a transação inteira",
      },
      {
        id: "fs-area-de-atendimento--registro-que-nao-se-apaga",
        text: "Cada correção grava, na mesma transação, quem fez, quando, por quê, o valor de antes e o de depois, numa tabela em que o usuário da aplicação só pode inserir e ler. A pessoa atendida vê na própria ficha que houve uma correção; isso desestimula o jeitinho melhor do que qualquer aviso interno",
      },
      {
        id: "fs-area-de-atendimento--ver-sem-agir",
        text: "Ver como a pessoa vê é útil e perigoso: faça uma visualização em que nada grava, com uma faixa que não some, e abra a transação como somente leitura, para o banco recusar escrita com `25006` se uma ação escapar. Entrar de verdade no lugar dela (há biblioteca que faz isso) mistura os atos dos dois; se for inevitável, com prazo curto, consentimento e marca em cada registro",
      },
      {
        id: "fs-area-de-atendimento--acesso-mais-forte",
        text: "Porta interna, tranca maior: segundo fator, sessão curta, nova prova de identidade antes de corrigir, e papel próprio de atendimento, que não é o de síndico nem um “administrador” que pode tudo. Endereço escondido não conta como proteção. A cada mês, confira quem tem o papel e tire quem não usou",
      },
      {
        id: "fs-area-de-atendimento--o-que-nao-mostrar",
        text: "O atendimento não precisa ver tudo: senha e ficha de recuperação nunca aparecem, documento e telefone ficam mascarados com um botão de revelar que pede motivo, e mensagem entre moradores fica fora. A pergunta para cada campo é qual atendimento ficaria impossível sem ele",
      },
    ],
    tools: [
      "Uma rota interna no mesmo projeto, com papel próprio",
      "Tabela `correcao` em que só se insere",
      "Transação somente leitura do PostgreSQL, para a visualização",
      "Lista das intervenções manuais dos últimos meses",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: registro de eventos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: características da transação",
        url: "https://www.postgresql.org/docs/current/sql-set-transaction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Better Auth: módulo de administração",
        url: "https://better-auth.com/docs/plugins/admin",
        free: true,
        lang: "en",
        note: "Veja como a sessão de quem entra no lugar de outra pessoa fica marcada e por quanto tempo vale.",
      },
    ],
    ai: {
      strategy:
        "O assistente produz telas de administração em série, com editar e apagar em todas as tabelas, e isso é o contrário do que você quer. Dê a ele o caso real, sem dado pessoal, e peça a ação com nome de verbo: “transferir reservas”, e não “editar reserva”. Depois use-o como atendente mal-intencionado e veja o que a tela deixaria passar.",
      prompt:
        'Vou descrever três consertos que já fiz direto no banco. Quero virar cada um numa ação de atendimento segura, e só esses três.\n\nConserto 1: [o que a pessoa pediu | comando que rodei, com ids inventados | o que quase deu errado]\nConserto 2: [...]\nConserto 3: [...]\nRegras do produto que valem para todos: [cole]\nQuem atende: [ex.: eu e uma síndica]\n\nPara cada conserto, escreva a ficha da ação:\n- nome com verbo e objeto, do jeito que quem atende falaria;\n- o que a pessoa que atende informa, e o que a tela já sabe;\n- a prévia, em uma frase com contagem;\n- as recusas: em que situação a ação não deve existir;\n- o que fica gravado no registro de correções;\n- o que a pessoa atendida vê depois.\n\nAgora troque de lado. Você é alguém com acesso de atendimento e má intenção: diga o que conseguiria descobrir ou alterar com essas três ações e a busca, em ordem de estrago, e qual detalhe da ficha te impediria.\n\nNão crie tela genérica de editar tabela, não crie quarta ação e não sugira "acesso total temporário".',
    },
    challenge:
      "Faça a área com uma busca, uma ficha em linha do tempo e uma ação corretiva: transferir reservas entre duas contas da mesma pessoa, com prova de posse das duas, prévia, motivo e registro na mesma transação. Prove cinco coisas: sem a confirmação dos dois lados, a ação recusa; ela desfaz tudo se alcançar mais linhas que a prévia; a visualização “como a pessoa” recebe recusa do banco ao tentar gravar; um síndico comum recebe 404 na área interna; e o registro de correção não pode ser alterado pelo usuário da aplicação. Atenda um caso inventado do começo ao fim, com relógio, e entregue a linha do tempo da correção.",
    mastery: [
      "Resolve um pedido repetido sem abrir o banco de produção.",
      "Mostra quem corrigiu, por quê e o valor de antes.",
      "Prova que a visualização não consegue gravar.",
      "Justifica cada dado pessoal visível na área interna.",
    ],
    selfCheck: [
      {
        question: "Só você atende. Para que registrar motivo e autor das próprias correções?",
        answer:
          "Para o você de daqui a três meses, que não vai lembrar por que a reserva mudou de conta, e para a pessoa atendida, que tem direito a uma explicação. O registro também ensina o produto: se o mesmo motivo aparece dez vezes, há uma tela faltando para o morador resolver sozinho. E, quando entrar uma segunda pessoa, o hábito já existe.",
      },
      {
        question: "A visualização usa a sessão da moradora copiada. Onde está o perigo?",
        answer:
          "Em tudo o que você fizer ali ficar no nome dela, inclusive um toque sem querer em cancelar. O registro dirá que ela cancelou. Use a sua sessão, peça ao servidor os dados dela para leitura e abra a transação somente para ler. Se o banco recusar a gravação, nenhum botão esquecido muda uma linha. E-mail e chamada a outro serviço o banco não segura: desligue-os na visualização.",
      },
      {
        question:
          "Por que não dar ao atendimento o papel de administrador, que já existe e funciona?",
        answer:
          "Porque ele carrega poderes que o atendimento não usa: mudar cobrança, apagar prédio, convidar. Uma conta perdida entrega tudo. Um papel com três ações limita o estrago e deixa a tabela de permissões honesta, com linha e teste próprios. Quando faltar um poder, a conversa sobre acrescentá-lo é justamente o que você quer que aconteça.",
      },
    ],
  }),

  defineTopic("fs-medir-uso-com-respeito", {
    summary:
      "Medir só o que responde a uma decisão já escrita, contar no servidor o que a tabela já sabe, evitar perfil de pessoa e saber quando cinco conversas dizem mais que um gráfico.",
    why: "A fila de espera ficou pronta há um mês. Deu certo? Alguém sugere instalar uma ferramenta que grava cada clique, “depois a gente vê”. Um mês mais tarde há quarenta eventos, um aviso de cookies que todos fecham, e a pergunta continua sem resposta, porque ninguém a escreveu. Enquanto isso, a própria tabela da fila sabia quantos entraram, quantos conseguiram a vaga e quantos desistiram. Medir pouco, com pergunta, respeita o morador e ainda informa melhor.",
    subtopics: [
      {
        id: "fs-medir-uso-com-respeito--decisao-antes",
        text: "Escreva a frase inteira antes do evento: “se menos de um terço de quem entra na fila conseguir horário em dois dias, trocamos o aviso por e-mail por aviso no celular”. Se nenhum resultado mudaria o que você vai fazer, não meça; é curiosidade, e ela custa dado dos outros",
      },
      {
        id: "fs-medir-uso-com-respeito--a-tabela-ja-sabe",
        text: "Antes de criar evento, consulte o que já existe: reservas por semana, convites aceitos, tempo entre entrar na fila e conseguir a vaga. É uma consulta agregada, sem código novo na tela, sem bloqueador atrapalhando e com história desde o primeiro dia. Evento só para o que não deixa linha, como abrir a tela e desistir",
      },
      {
        id: "fs-medir-uso-com-respeito--poucos-com-dono",
        text: "Poucos eventos, e cada um com ficha: nome, pergunta que responde, campos, dono e data para sair. `fila.desistiu` com motivo e prédio basta; se a data chegou e ninguém olhou, apague o evento e o que ele guardou. Evento sem dono vira ruído que ninguém tem coragem de remover",
      },
      {
        id: "fs-medir-uso-com-respeito--sem-perfil",
        text: "Meça sem perfil: conte acontecimentos, e não a pessoa. Não mande nome, e-mail, id nem texto digitado; troque por faixas (“bloco grande”, “primeira semana de uso”) e não mostre grupo com menos de cinco pessoas diferentes, porque num prédio pequeno “uma pessoa do bloco B às 5h” tem nome. Conte com `count(DISTINCT pessoa_id)` na tabela do produto, já que nove usos podem ser de uma pessoa só; evento sem id não permite essa conta, então dele mostre só o total. Se um grupo só ficou escondido, esconda outro ou o total, senão a diferença o revela",
      },
      {
        id: "fs-medir-uso-com-respeito--base-legal",
        text: "Pela lei brasileira de proteção de dados, a LGPD, todo uso de dado pessoal precisa de uma das hipóteses do artigo 7º; consentimento é uma delas, não a única. O guia de cookies da ANPD, a autoridade do assunto, admite legítimo interesse para medir audiência em certos contextos, com dado agregado e sem formar perfil (consulta em 28/12/2026). Isso é orientação de estudo: confirme com quem entende antes de decidir pelo produto",
      },
      {
        id: "fs-medir-uso-com-respeito--quando-ha-consentimento",
        text: "Se a base for consentimento, ele tem de valer: nada é medido antes do sim, recusar é tão fácil quanto aceitar, a tela funciona igual sem ele, e a pessoa muda de ideia num lugar que ela acha. Guarde a escolha com data e versão do texto. Aviso que só tem “aceitar” é enfeite",
      },
      {
        id: "fs-medir-uso-com-respeito--funil-da-fatia",
        text: "O funil da fatia nova é uma conta de três ou quatro passos: abriu a fila, entrou, recebeu aviso, reservou. Compare dentro do mesmo grupo de pessoas e do mesmo período, e diga o tamanho: “3 de 9” é mais honesto que 33 por cento. Com tão pouca gente, uma família viajando muda o gráfico",
      },
      {
        id: "fs-medir-uso-com-respeito--cinco-conversas",
        text: "Número diz onde param, conversa diz por quê. Com sessenta apartamentos, sente ao lado de cinco pessoas enquanto usam a fila, sem ajudar, e anote onde param e o que falam. Combine antes o que será anotado e apague depois. Se o gráfico e as conversas discordam, a pergunta do gráfico é que costuma estar torta",
      },
    ],
    tools: [
      "Consulta agregada no próprio PostgreSQL",
      "Umami na própria máquina, se precisar medir visita sem cookie",
      "Ficha de evento, num arquivo do repositório",
      "Caderno e meia hora ao lado de quem usa",
    ],
    resources: [
      {
        kind: "norma",
        title: "Câmara dos Deputados: LGPD atualizada",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Comece pelos artigos 6º, 7º, 8º e 10.",
      },
      {
        kind: "documentacao",
        title: "ANPD: guia sobre cookies e proteção de dados",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Umami: documentação",
        url: "https://docs.umami.is/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: proteção da privacidade de quem usa",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a pergunta e o esquema das tabelas, nunca as linhas, e peça a consulta agregada; confira o resultado contando à mão um dia. Ele também é bom em achar o defeito da pergunta: quem ficou fora da conta, o que mais mudou naquela semana. Para a parte jurídica, use-o para entender um artigo que você já abriu, e não para receber autorização.",
      prompt:
        "Quero responder a uma pergunta sobre o uso do meu produto gastando o mínimo de dado das pessoas.\n\nPergunta: [ex.: a fila de espera ajuda alguém a conseguir horário?]\nDecisão que depende dela: [se der X faço A; se der Y faço B]\nTabelas e colunas que já existem (só a estrutura): [cole]\nQuantas pessoas usam: [ex.: 60 apartamentos]\n\nFaça assim:\n1. Critique a pergunta. Existe resultado que não mudaria a minha decisão? Se existir, reescreva a pergunta comigo antes de seguir.\n2. Escreva a consulta agregada que responde com o que já está gravado, sem trazer nome nem id no resultado e escondendo grupos com menos de cinco pessoas diferentes, contadas por pessoa e não por linha.\n3. Diga o que a consulta não consegue ver. Só para isso, proponha no máximo dois eventos, com campos, dono e data de saída.\n4. Liste três explicações para o número que não têm a ver com a funcionalidade, como feriado ou máquina quebrada, e como eu verificaria cada uma.\n5. Escreva cinco perguntas abertas para eu fazer a quem usou, sem sugerir a resposta.\n\nSe o grupo é pequeno demais para concluir, diga isso em vez de calcular porcentagem.",
    },
    challenge:
      "Escolha uma funcionalidade sua e escreva a pergunta, a decisão e a data de olhar. Responda primeiro só com consultas agregadas no banco, escondendo grupos com menos de cinco pessoas. Se faltar algo, acrescente no máximo dois eventos com ficha e data de saída. Em paralelo, observe três pessoas usando, com autorização delas. Entregue uma página: a pergunta, o número com o tamanho do grupo, o que as pessoas disseram, a decisão tomada e o que foi apagado no fim. Se o número e a conversa discordarem, explique em qual você acreditou.",
    mastery: [
      "Escreve a decisão antes de escrever o evento.",
      "Responde a uma pergunta de uso só com dados que o produto já guardava.",
      "Mostra um resultado do qual não dá para voltar à pessoa.",
      "Apaga um evento que venceu e o que ele guardou.",
    ],
    selfCheck: [
      {
        question: "Trocar o e-mail por um código embaralhado deixa a medição anônima?",
        answer:
          "Se o código é sempre o mesmo, ele continua apontando para a mesma pessoa e permite juntar tudo o que ela fez. Quem tem a lista de e-mails pode embaralhar cada um e descobrir o dono. A LGPD só deixa de fora o dado que não pode voltar à pessoa com meios razoáveis. Conte acontecimentos por grupo, sem identificador nenhum, e o problema desaparece.",
      },
      {
        question: "O número de entradas na fila dobrou. Foi sucesso?",
        answer:
          "Depende do que a frase dizia. Fila maior pode significar funcionalidade útil, ou máquina quebrada e gente desesperada. Olhe quantos conseguiram horário e em quanto tempo, e o que mais aconteceu na semana. Se a decisão escrita fala em conseguir vaga, a entrada na fila é só o primeiro passo da conta.",
      },
      {
        question: "Com sessenta apartamentos, faz sentido instalar uma ferramenta de medição?",
        answer:
          "Para saber se uma tela é aberta, talvez, e existem opções abertas que não usam cookie. Mas muito do que você precisa decidir com esse tamanho já está nas tabelas, ou a uma escada de distância. A ferramenta traz manutenção, texto de privacidade e mais um lugar com dado. Instale quando houver uma pergunta que as duas outras fontes não respondem.",
      },
    ],
  }),
];
