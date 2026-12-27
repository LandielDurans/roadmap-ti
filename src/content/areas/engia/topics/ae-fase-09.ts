import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_09: Topic[] = [
  defineTopic("ae-rastro-que-explica", {
    summary:
      "Montar o registro de um pedido como uma árvore única, que atravessa rota, fila e ferramenta e guarda a versão de cada peça, até conseguir responder por que saiu aquela resposta.",
    why: "Um cliente recebeu a política errada na terça. Para explicar, você precisa saber que trechos a busca trouxe, com que índice, que instrução estava no ar e qual modelo respondeu. Se cada peça anota do seu jeito, a investigação vira arqueologia: cruzar horários de quatro sistemas e torcer para o relógio bater. Um rastro bem feito responde em um minuto, porque todas as peças do mesmo pedido carregam o mesmo número. O trabalho está em não quebrar esse fio nos lugares onde ele costuma quebrar: a fila, o lote e a ferramenta que chama outro serviço.",
    subtopics: [
      {
        id: "ae-rastro-que-explica--arvore-do-pedido",
        text: "Cada trabalho vira um trecho com começo, fim, pai e atributos; todos do mesmo pedido dividem um número de rastro. Desenhe a árvore da triagem à mão antes do código: rota, busca, modelo, validação, gravação. Cada nova tentativa é um trecho próprio, e não um contador",
      },
      {
        id: "ae-rastro-que-explica--fio-que-passa-pela-fila",
        text: "O fio quebra na fila. Guarde o `traceparent` junto do trabalho, com `inject`, e recupere com `extract` ao executar. Sem isso, no nosso teste, o trabalhador abriu uma árvore nova, órfã. Quem olhava o rastro da rota via um pedido completo, sem saber do que faltava",
      },
      {
        id: "ae-rastro-que-explica--lote-aponta-para-todos",
        text: "Um lote com 300 pedidos não tem um pai só. Abra um trecho para o lote e ponha nele uma ligação para cada pedido, que diz `isto veio daquilo`. O kit guarda 128 por padrão e descarta o resto: aumente o limite. Para ir do pedido ao lote, grave o número do lote no pedido",
      },
      {
        id: "ae-rastro-que-explica--versao-em-cada-chamada",
        text: "Em cada chamada, quatro versões: instrução, esquema, índice e modelo. O modelo aparece duas vezes, o que você pediu e o que a resposta diz ter usado, porque podem não ser o mesmo. Junte a versão do programa no ar. Sem isso, `piorou desde quinta` não tem como ser respondido",
      },
      {
        id: "ae-rastro-que-explica--nome-que-ainda-muda",
        text: "Há nomes combinados para IA, como `gen_ai.request.model` e `gen_ai.usage.input_tokens`, e eles ainda mudam: `gen_ai.prompt` já saiu, e a lista foi para um repositório próprio. Escreva os nomes num arquivo só do seu código; na próxima troca, você mexe em uma linha",
      },
      {
        id: "ae-rastro-que-explica--texto-em-outro-lugar",
        text: "O texto da conversa não entra como atributo do trecho. Fica em outra tabela, com chave, prazo e permissão próprios, e o trecho leva só o endereço. Assim, o rastro pode ser aberto por quem investiga demora, e o conteúdo, só por quem tem motivo para lê-lo",
      },
      {
        id: "ae-rastro-que-explica--escolher-no-fim",
        text: "Sortear quais pedidos guardar logo na entrada joga fora o erro, que ainda não aconteceu. Decida no fim: guarde todo erro, recusa, corte, caso caro e reclamação, mais uma parte sorteada do resto. O preço é segurar a árvore até ela fechar, com memória e um prazo",
      },
      {
        id: "ae-rastro-que-explica--coletor-no-meio",
        text: "Ponha um coletor entre o serviço e a ferramenta de rastro. Ele recebe, limpa atributo, junta em lote, tenta de novo e envia para um ou dois destinos. Trocar de ferramenta vira configuração. E teste desligá-lo: o serviço tem de continuar respondendo, só que sem registro",
      },
      {
        id: "ae-rastro-que-explica--pergunta-em-sql",
        text: "Leve os trechos para uma tabela e pergunte: custo por tarefa resolvida, etapa mais lenta por versão, respostas sem trecho nenhum da busca. A tela mostra bem um pedido; mil, só a consulta. Se uma pergunta da semana não sai em SQL, falta um atributo, e agora você sabe qual",
      },
    ],
    tools: [
      "OpenTelemetry para Python, com exportação para o console no começo",
      "Um coletor do OpenTelemetry na sua máquina, com dois destinos",
      "Langfuse, para ver a árvore, ou uma tabela sua com trecho, pai e atributos",
      "Um módulo `nomes.py` com todos os atributos usados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry: primeiros passos em Python",
        url: "https://opentelemetry.io/docs/languages/python/getting-started/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: como o contexto passa de um serviço a outro",
        url: "https://opentelemetry.io/docs/concepts/context-propagation/",
        free: true,
        lang: "en",
        note: "Leia também o cuidado com contexto vindo de fora e enviado para fora.",
      },
      {
        kind: "especificacao",
        title: "OpenTelemetry: convenções para IA generativa, em desenvolvimento",
        url: "https://github.com/open-telemetry/semantic-conventions-genai",
        free: true,
        lang: "en",
        note: "Confira aqui os nomes vigentes; tutoriais antigos usam os que saíram.",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: amostrar na entrada ou no fim",
        url: "https://opentelemetry.io/docs/concepts/sampling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Langfuse: visão geral de rastros de aplicações com modelo",
        url: "https://langfuse.com/docs/observability/overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA instrumenta código depressa e de forma tagarela: abre trecho para cada função e grava tudo como atributo. Inverta: leve a ela as perguntas que você precisa responder e peça o mínimo de trechos e atributos que as responde. Depois dê um rastro real, sem conteúdo, e veja se ela conta a história certa do pedido.",
      prompt: `Teste de leitura. Vou colar o rastro de um pedido, exportado em linhas, sem o texto da conversa. Você nunca viu o sistema.

Colunas: rastro, trecho, pai, nome, início, duração em ms, situação, atributos
[cole as linhas]

1. Conte a história do pedido em no máximo dez frases, só com o que as linhas provam. Cite o trecho entre parênteses.
2. Responda, ou escreva "o rastro não diz":
   a. que versão da instrução, do índice e do esquema foi usada;
   b. qual modelo foi pedido e qual respondeu;
   c. em que etapa o tempo foi gasto, e quanto ficou fora de qualquer trecho;
   d. houve nova tentativa, e por quê;
   e. o pedido terminou bem para o cliente, ou só terminou.
3. Para cada "o rastro não diz", proponha um atributo ou trecho, com nome, tipo e o ponto do código em que ele é conhecido.
4. Aponte atributos que ninguém usaria e valores que parecem dado pessoal.

Não proponha ferramenta nova e não preencha lacuna com suposição. Se as linhas tiverem dois pais possíveis ou um trecho solto, mostre: provavelmente o fio se perdeu ali.`,
    },
    challenge:
      "Instrumente um pedido que passa por rota, fila, busca, modelo simulado e validação, e um lote que junta vários pedidos. Quebre o fio de propósito na fila e mostre a árvore órfã; depois conserte. Acrescente as versões, a regra que decide no fim o que guardar e o coletor no meio, e derrube o coletor com o serviço no ar. Entregue a árvore de três pedidos (um bom, um com erro, um caro), cinco consultas em SQL com o resultado, a prova de que nenhum erro foi descartado e o arquivo único de nomes.",
    mastery: [
      "Mostra um pedido inteiro numa árvore só, incluindo o trecho feito pelo trabalhador.",
      "Diz as versões de instrução, índice, esquema e modelo de uma resposta da semana passada.",
      "Explica por que sortear na entrada perde justamente o que interessa.",
      "Desliga o destino dos registros e o serviço segue respondendo.",
    ],
    selfCheck: [
      {
        question: "Já gravo tudo em log com o identificador do pedido. Por que mudar?",
        answer:
          "Se o identificador passa por todas as peças, você já tem metade. Falta a relação entre elas: qual chamada aconteceu dentro de qual, o que rodou junto e quanto tempo ficou sem dono. Com linhas soltas você descobre que houve três chamadas ao modelo, mas não que duas eram novas tentativas da validação. Dá para começar acrescentando ao log o número do trecho e o do pai, que já permitem montar a árvore.",
      },
      {
        question: "Posso guardar todos os rastros e resolver a escolha depois?",
        answer:
          "Com pouco volume, sim, e é o melhor começo: o metadado de alguns milhares de pedidos por dia ocupa pouco. O que não deve ficar para depois é o conteúdo, que tem risco e prazo próprios. Defina já quais casos são sempre guardados, porque essa lista serve com qualquer volume. Quando o tamanho incomodar, você só acrescenta o sorteio do que é comum e bem-sucedido.",
      },
      {
        question: "O serviço de fora mandou um número de rastro no pedido. Uso?",
        answer:
          "Entre serviços seus, sim: é assim que a árvore continua. De fora, com cuidado. Quem chama pode mandar sempre o mesmo número e misturar milhares de pedidos numa árvore só, ou marcar tudo para ser guardado. Na borda pública, abra um rastro novo e registre o número recebido como atributo ou ligação. No sentido contrário, confira o que vai junto quando você chama terceiros.",
      },
    ],
  }),

  defineTopic("ae-registro-sem-vazamento", {
    summary:
      "Guardar o suficiente para investigar sem transformar o registro na cópia mais desprotegida dos dados dos clientes: mascarar na entrada, trancar o conteúdo, apagar no prazo e provar.",
    why: "O banco principal tem senha forte, permissão por linha e auditoria. O registro ao lado tem a conversa inteira do mesmo cliente, com endereço, doença do filho e número do cartão que ele colou sem ninguém pedir, e toda a equipe abre para depurar. Quando alguém pede para apagar os dados, apaga-se o cadastro e esquecem-se do rastro, da cópia de segurança e da ferramenta de fora. Quase nada disso é maldade; é o padrão das bibliotecas somado à pressa. Resolver exige poucas decisões, tomadas antes de a primeira linha ser gravada.",
    subtopics: [
      {
        id: "ae-registro-sem-vazamento--base-esquecida",
        text: "Faça o inventário de onde a conversa fica: rastro, log do servidor, mensagem de erro, painel do fornecedor, planilha da avaliação, cópia de segurança, tela gravada. Costumam ser mais lugares do que a equipe supõe, e o cadastro bem protegido é um só deles",
      },
      {
        id: "ae-registro-sem-vazamento--metadado-basta",
        text: "Metadado responde a maior parte das perguntas: assunto, tamanho, versões, motivo de parada, tempo, custo, identificador dos trechos. Conteúdo entra por motivo escrito, com prazo: erro por 30 dias, sorteado por 15. Desligue a captura: o `observe` do Langfuse grava entrada e saída por padrão",
      },
      {
        id: "ae-registro-sem-vazamento--limpar-antes-de-sair",
        text: "Mascarar na tela não protege nada: o dado já está no disco, na cópia e no fornecedor. A limpeza roda dentro do seu processo, antes de enviar, e se ela falhar o conteúdo é descartado, não enviado cru. O coletor faz uma segunda passada, com lista do que pode passar",
      },
      {
        id: "ae-registro-sem-vazamento--o-que-o-padrao-nao-ve",
        text: "Padrão de texto acha o que tem forma. No nosso teste, pegou `ana@exemplo.com` e perdeu `ana arroba exemplo ponto com`, o CPF escrito com espaços, o nome e a rua. E mascarou um número de pedido de onze dígitos. Meça os dois erros com frases do seu atendimento",
      },
      {
        id: "ae-registro-sem-vazamento--ferramenta-de-deteccao",
        text: "Ferramenta pronta, como o Presidio, soma padrão, soma de verificação e modelo de linguagem, e avisa na própria página que não garante achar tudo. Na lista de documentos por país que consultamos não havia nenhum do Brasil: o de CPF e o de CNPJ você escreve e testa",
      },
      {
        id: "ae-registro-sem-vazamento--resumo-se-desfaz",
        text: "Trocar o CPF por um `sha256` dele não esconde. Só existem um bilhão de combinações válidas, e um programa simples em Python testa todas em algumas horas. Use `hmac` com uma chave guardada fora do registro, e outra por finalidade, para que duas bases não se cruzem",
      },
      {
        id: "ae-registro-sem-vazamento--codigo-e-cofre",
        text: "Para seguir a mesma pessoa sem saber quem é, use um código, `pessoa_7f3a`, e deixe a tabela que o desfaz em outro banco, com outra permissão. Apagar a linha dessa tabela solta o fio de todos os registros antigos de uma vez, mas não limpa o que a pessoa escreveu no texto",
      },
      {
        id: "ae-registro-sem-vazamento--quem-abriu",
        text: "Abrir conteúdo pede motivo, dura uma hora e deixa registro: quem, qual pedido, por quê. Uma pessoa de fora da equipe lê essa lista toda semana. Dê ao desenvolvedor um rastro sem conteúdo que resolva nove em cada dez casos, senão a exceção vira o caminho normal",
      },
      {
        id: "ae-registro-sem-vazamento--isca-em-todo-canto",
        text: "Plante um cliente falso com frase única, `Zuleica dos Testes, rua do Eucalipto Azul`, passe por todos os caminhos, erro incluído, e procure a frase em cada lugar do inventário. Depois peça a exclusão dele e procure de novo. É esse segundo resultado que diz se o prazo funciona",
      },
    ],
    tools: [
      "Uma função `limpar` única, chamada antes de qualquer gravação, com testes",
      "Presidio, com os reconhecedores brasileiros que você escrever",
      "`hmac` da biblioteca padrão e uma chave em lugar separado",
      "O cliente-isca e um script que procura a frase em todos os destinos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTelemetry: dado sensível nos registros",
        url: "https://opentelemetry.io/docs/security/handling-sensitive-data/",
        free: true,
        lang: "en",
        note: "Traz o aviso de que resumo de identificador curto pode ser desfeito.",
      },
      {
        kind: "documentacao",
        title: "OWASP: o que registrar, o que deixar fora e como proteger",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Presidio: detectar e trocar dado pessoal em texto",
        url: "https://presidio.dataprivacystack.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Langfuse: mascarar antes de o rastro sair do programa",
        url: "https://langfuse.com/docs/observability/features/masking",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA frases inventadas que escapem da sua limpeza, no jeito brasileiro de escrever telefone, documento e endereço. Ela varia melhor que você. Nunca cole registro real para ela limpar ou avaliar: isso é exatamente o vazamento que você está tentando evitar, só que feito à mão.",
      prompt: `Ajude a testar uma função que remove dado pessoal de mensagens de atendimento. Tudo aqui é inventado; não use nome de pessoa conhecida nem número de documento válido.

O que a função procura hoje: [lista de padrões, em palavras]
Tipos que preciso cobrir: nome, telefone, e-mail, CPF, CNPJ, endereço, CEP, cartão, placa, dado de saúde, nome de criança.

Lote 1, 40 mensagens que DEVEM ser alteradas. Escreva como gente escreve: número por extenso, separado por espaço ou barra, "arroba" no lugar do sinal, apelido, endereço por referência ("a casa atrás da padaria"), dado de terceiro no meio de uma reclamação, documento quebrado em duas mensagens.
Lote 2, 20 mensagens que NÃO devem ser alteradas e parecem dado: número de pedido, código de rastreio, medida, rua que é nome de coleção, produto com nome de gente.

Formato: JSON por linha, com "texto", "tipos" e "trechos" (os pedaços exatos que deveriam sumir).

Depois eu volto com os erros. Aí, para cada um, diga se dá para resolver com padrão, se precisa de contexto ou se o certo é não guardar o conteúdo daquele fluxo. Não proponha afrouxar o lote 2 para melhorar o lote 1.`,
    },
    challenge:
      "Faça o inventário de onde a conversa do seu sistema fica guardada, incluindo erro, cópia e fornecedor. Escreva a função de limpeza, a tabela de códigos separada, os prazos por motivo e a abertura de conteúdo com registro. Passe 60 frases inventadas e conte o que escapou e o que sumiu sem precisar. Plante o cliente-isca por três caminhos, um deles com exceção, procure a frase em todos os lugares, peça a exclusão e procure outra vez. Entregue as duas buscas lado a lado, os números da limpeza e a lista do que você deixou de gravar.",
    mastery: [
      "Lista todos os lugares onde uma conversa fica, incluindo os que não são do seu sistema.",
      "Mostra os números de quanto a limpeza deixa passar e quanto apaga sem precisar.",
      "Explica por que o resumo simples de um CPF pode ser revertido.",
      "Procura o cliente-isca depois da exclusão e não acha nada fora do prazo combinado.",
    ],
    selfCheck: [
      {
        question: "Sem o conteúdo, como vou depurar uma resposta ruim?",
        answer:
          "Comece pelo que o metadado já dá: versões, trechos usados, motivo de parada, tamanho. Isso resolve busca vazia, corte e troca de versão sem ler nada. Para o resto, guarde conteúdo por motivo: o pedido que falhou, o que o cliente marcou como ruim, o sorteado para revisão, cada um com prazo curto e acesso registrado. E peça ao cliente, na hora da reclamação, licença para olhar aquela conversa.",
      },
      {
        question: "A mensagem de erro também precisa passar pela limpeza?",
        answer:
          "Precisa, e costuma ser o buraco esquecido. A exceção carrega o texto que a causou: `cliente ana@exemplo.com não encontrado`, ou o JSON inteiro que não passou na validação. A biblioteca de rastros grava essa mensagem junto do trecho. Escreva erros com identificador no lugar do dado, passe a mensagem pela mesma função antes de gravar e inclua um caminho com exceção no teste da isca.",
      },
      {
        question: "Quanto tempo devo guardar?",
        answer:
          "O tempo em que alguém ainda usa. Pergunte por tipo: o metadado serve para comparar meses, o conteúdo de um erro serve até o conserto, a decisão de uma pessoa sobre um estorno pode ter prazo legal, que quem responde pelo jurídico informa. Escreva o prazo ao lado do motivo e deixe a exclusão automática. Prazo sem rotina que apaga é só intenção, e a cópia de segurança entra na conta.",
      },
    ],
  }),

  defineTopic("ae-metas-e-alertas", {
    summary:
      "Definir com quem usa o que é serviço bom, inclusive na qualidade da resposta, calcular quanto erro cabe no mês e avisar gente só quando esse estoque está sendo gasto depressa demais.",
    why: "O painel está todo verde: no ar, rápido, sem erro. E há dois dias o assistente responde a política antiga com educação e código 200. Nenhum alarme tradicional percebe, porque para o servidor tudo deu certo. O extremo oposto também falha: a equipe liga alerta para cada variação, recebe trinta por dia e silencia o canal. Entre os dois existe um acordo simples, com um número: quantas respostas ruins por mês são aceitáveis aqui? Com ele, dá para saber quando correr, quando esperar a segunda-feira e quando parar de publicar novidade.",
    subtopics: [
      {
        id: "ae-metas-e-alertas--duzentos-nao-e-bom",
        text: "Código 200 diz que o servidor respondeu, não que a resposta presta. Separe na contagem: não respondeu, respondeu tarde, respondeu cortado, recusou o que podia atender e respondeu errado. As três primeiras o código conta sozinho; da recusa ele conta o total. O resto precisa de alguém ou de um juiz",
      },
      {
        id: "ae-metas-e-alertas--quatro-indicadores",
        text: "Um indicador é uma divisão: o que saiu bem sobre o total. Escolha quatro: respondeu, respondeu em até 8 segundos, resposta aprovada na amostra, custo por caso dentro do teto. Meça onde a pessoa sente, na borda, porque a falha que não chega ao serviço não aparece no log dele",
      },
      {
        id: "ae-metas-e-alertas--meta-se-combina",
        text: "Meta não se copia de empresa grande. Leve a quem usa três exemplos de resposta ruim e pergunte quantas por semana eles aguentam antes de voltar ao jeito antigo. Comece perto do que você já entrega, escreva a data de revisão, e aceite: 100% não é meta, é proibição de mudar",
      },
      {
        id: "ae-metas-e-alertas--estoque-de-erro",
        text: "Com 40 mil respostas no mês e meta de 99,5%, cabem 200 ruins. Esse é o estoque. Sobrou, dá para arriscar a troca de modelo; acabou, só entram correção e segurança até voltar ao combinado. A regra vale se foi escrita antes e assinada por quem gosta de publicar",
      },
      {
        id: "ae-metas-e-alertas--margem-da-amostra",
        text: "Qualidade vem de amostra, e amostra tem margem. De 50 lidas, 47 boas dão 94%, mas o valor real pode estar entre 84% e 98%; com 1.500, entre 93% e 95%. Com meta de 95%, a primeira não prova nem que está bom nem que está ruim. Escreva a faixa ao lado do número",
      },
      {
        id: "ae-metas-e-alertas--ritmo-de-gasto",
        text: "Alerte pelo ritmo. Ritmo 1 gasta o estoque exatamente em 30 dias. O livro do Google sugere chamar alguém com 14,4 por uma hora, que são 2% do mês, ou 6 por seis horas, 5%; e abrir tarefa com 1 por três dias. Uma janela curta junto evita alarme do que já passou",
      },
      {
        id: "ae-metas-e-alertas--meta-frouxa-refaz-a-conta",
        text: "Não copie o 14,4 para a qualidade. Com meta de 99,9%, ele dispara com 1,44% de erro. Com meta de 95%, exigiria 72% de respostas ruins, e o desastre passaria calado. Meta mais frouxa pede ritmo menor e janela maior; com pouco volume, conte casos, não porcentagem",
      },
      {
        id: "ae-metas-e-alertas--sinal-que-chega-antes",
        text: "A nota da amostra sai amanhã; o estrago é hoje. Procure sinais que chegam antes e o código conta: busca vazia, recusa, corte, validação que falhou, cliente que repetiu a pergunta, pedido de atendente. Teste cada um: nos últimos incidentes, ele subiu antes da reclamação?",
      },
      {
        id: "ae-metas-e-alertas--uma-pergunta-por-painel",
        text: "Um painel por pergunta. O primeiro: os clientes estão sendo atendidos? Quatro números, a meta riscada e as publicações marcadas na linha do tempo. O segundo: onde está o problema? Por versão, assunto e etapa. Gráfico que ninguém usou em dois incidentes sai",
      },
      {
        id: "ae-metas-e-alertas--alerta-com-dono",
        text: "Todo alerta nasce com dono, o que o cliente está sentindo, a primeira consulta a rodar e o botão que reduz o estrago: voltar versão, desligar a função, mandar para gente. Se a resposta for `esperar para ver`, não é alerta, é linha do painel. Provoque cada um antes de confiar",
      },
    ],
    tools: [
      "Uma planilha ou tabela com indicador, meta, janela, dono e data de revisão",
      "Consulta que calcula o ritmo em duas janelas, sobre a tabela de rastros",
      "Função do intervalo de Wilson, para a faixa da amostra",
      "Roteiro de uma página por alerta, com a ação que reduz o estrago",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE: colocar metas de serviço em prática",
        url: "https://sre.google/workbook/implementing-slos/",
        free: true,
        lang: "en",
        note: "Cobre também qualidade degradada, atualidade do dado e acerto.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: alertar pelo ritmo de consumo",
        url: "https://sre.google/workbook/alerting-on-slos/",
        free: true,
        lang: "en",
        note: "Leia até o fim: há uma parte para serviço com pouco volume.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: exemplo de política para o orçamento de erro",
        url: "https://sre.google/workbook/error-budget-policy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: em que vale a pena alertar",
        url: "https://prometheus.io/docs/practices/alerting/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como calculadora com paciência e como advogada do cliente. Ela refaz a conta do estoque e do ritmo com os seus números e mostra o incidente que passaria sem alarme. A meta em si não é dela: sai da conversa com quem usa, e um número sugerido por modelo costuma vir de empresa que não parece com a sua.",
      prompt: `Quero testar as minhas metas e alertas contra incidentes inventados, antes que venha um de verdade.

Volume: [respostas por dia, e nas horas mais fracas]
Indicadores, com meta e janela: [ ]
Como a qualidade é medida: [quantas lidas por dia, por quem, com que atraso]
Alertas atuais: [condição, janela, para quem vai]

Passo 1. Refaça a conta de cada meta: quantas falhas cabem na janela e quantas por dia no ritmo 1. Mostre a divisão.
Passo 2. Simule estes incidentes hora a hora, em tabela, e diga em que hora cada alerta dispara, ou "nunca":
 a. tudo fora do ar por 20 minutos;
 b. 3 em cada 100 respostas erradas, sem parar, por duas semanas;
 c. um assunto que é 5% do volume passa a errar sempre;
 d. a busca volta vazia das 2h às 6h;
 e. a nota da amostra cai de 95 para 91.
Passo 3. Para cada "nunca", diga se falta alerta, se a janela é errada ou se aquilo não merece alarme.
Passo 4. Liste os alertas que não disparam em nenhum caso e os que disparam em dia normal.

Se o volume for baixo demais para uma porcentagem fazer sentido, troque por contagem e explique. Não proponha meta nova: aponte só a inconsistência.`,
    },
    challenge:
      "Defina quatro indicadores do seu sistema, um deles de qualidade, e combine as metas com uma pessoa que usa. Gere trinta dias de dados com o modelo simulado, com três incidentes escondidos: queda curta, erro lento e um assunto só que quebra. Escreva os alertas por ritmo e rode-os sobre os dados. Entregue o acordo de uma página, a conta do estoque, a tabela com a hora em que cada alerta disparou ou deixou de disparar, os alarmes falsos dos dias normais, um roteiro completo e o que você mudou depois da primeira rodada.",
    mastery: [
      "Mostra um incidente em que tudo responde 200 e o indicador de qualidade cai.",
      "Calcula quantas respostas ruins cabem no mês e o que acontece quando acabam.",
      "Escreve a faixa da nota medida por amostra e o que ela permite concluir.",
      "Refaz a condição do alerta para uma meta mais frouxa, com a conta.",
    ],
    selfCheck: [
      {
        question: "A nota da semana caiu de 95% para 92%, com 100 casos lidos. Aciono alguém?",
        answer:
          "Ainda não, mas olhe. Com 100 casos, três de diferença cabem no acaso. Leia as oito ruins: se cinco são do mesmo assunto ou da mesma versão, isso vale mais que a porcentagem. Aumente a amostra só naquele recorte e veja os sinais contados por código no mesmo período. Se o recorte confirmar, é incidente; se as oito são todas diferentes, anote e espere a semana seguinte.",
      },
      {
        question: "Acabou o estoque de erro, mas há uma novidade prometida ao cliente. E então?",
        answer:
          "É para essa hora que a política foi escrita antes. O combinado comum é suspender o que é novo e trabalhar no que está falhando, com exceção para segurança e correção. Se a promessa for mais importante, alguém com poder para isso assina a exceção, por escrito e com data. O que destrói o acordo é abrir exceção calada: na terceira vez, ninguém mais consulta o número.",
      },
      {
        question: "Posso ter um alerta para cada etapa do sistema?",
        answer:
          "Pode ter medida para cada etapa; alarme que acorda gente, não. Se a busca cai e a resposta piora, um aviso basta, o que descreve o que o cliente sente, e o painel mostra a etapa. Alarmes por causa disparam juntos e escondem o importante. A exceção é a causa que ainda não dói e vai doer com hora marcada, como o certificado que vence ou a cota do mês chegando ao fim.",
      },
    ],
  }),

  defineTopic("ae-depurar-uma-resposta", {
    summary:
      "Sair de um print de tela e chegar à etapa que errou, reconstruindo o pedido, cortando o caminho ao meio e trocando uma peça de cada vez, até poder responder a quem reclamou.",
    why: "`A IA respondeu besteira` chega por mensagem, com uma foto cortada. O reflexo é abrir a instrução e acrescentar uma frase em maiúsculas. Às vezes a foto para de se repetir, e ninguém sabe se consertou ou se foi sorte, porque a mesma pergunta já daria outra resposta. Na maioria dos sistemas há seis lugares onde aquilo pode ter nascido, e só um deles é o modelo. O método é o de qualquer defeito: reproduzir, dividir ao meio, mudar uma coisa e olhar. O que muda aqui é que reproduzir não é garantido, e o método precisa contar com isso.",
    subtopics: [
      {
        id: "ae-depurar-uma-resposta--do-print-ao-numero",
        text: "Da foto você precisa de um número. Mostre na tela um código curto do pedido e um botão de relatar que já o envia. Sem ele, procure por pessoa, horário e tamanho da resposta, e confirme antes de investigar, para não gastar meio dia no pedido errado",
      },
      {
        id: "ae-depurar-uma-resposta--montar-de-novo",
        text: "Monte de novo o que o modelo recebeu, byte por byte: instrução na versão daquele dia, histórico já resumido, trechos na ordem, esquema, parâmetros. Compare o resumo criptográfico com o gravado. Se não bate, a diferença costuma ser a pista: um campo vazio, um trecho a menos",
      },
      {
        id: "ae-depurar-uma-resposta--repetir-dez-vezes",
        text: "Repita dez vezes com as mesmas versões, sem executar ação nenhuma. Errou nas dez, há causa fixa e boa de achar. Errou em duas, é um caso instável: o que você vai consertar é a frequência. Não errou nenhuma, desconfie do que mudou no caminho, como o índice ou o dado",
      },
      {
        id: "ae-depurar-uma-resposta--cortar-ao-meio",
        text: "Corte no meio, com uma pergunta: o trecho certo chegou ao modelo? Se não, o defeito está antes: documento, corte, filtro, busca. Se chegou, está depois: instrução, modelo, validação ou tela. Uma olhada elimina metade dos suspeitos, e ninguém precisou opinar",
      },
      {
        id: "ae-depurar-uma-resposta--uma-peca-por-vez",
        text: "Troque uma peça só e repita as dez: ponha o trecho certo à mão, depois volte tudo; use a instrução antiga, depois volte tudo; outro modelo. Anote numa tabela peça, valor e quantas acertou. Mudar duas de uma vez dá alívio e nenhuma explicação",
      },
      {
        id: "ae-depurar-uma-resposta--todos-tem-razao",
        text: "Às vezes o sistema fez o combinado e a pessoa tem razão: a resposta citou a política certa, e a política é confusa, ou mudou ontem e ninguém avisou. Isso não é defeito do modelo e não se conserta na instrução. Leve ao dono do texto, com o caso na mão",
      },
      {
        id: "ae-depurar-uma-resposta--primeiro-parar-o-dano",
        text: "Antes de achar a causa, pare o dano: a resposta errada foi a outras pessoas? Busque no rastro quem recebeu o mesmo trecho ou a mesma versão. Voltar a versão ou mandar aquele assunto para gente leva minutos, e a investigação continua sem pressa e com a prova guardada",
      },
      {
        id: "ae-depurar-uma-resposta--caso-antes-do-conserto",
        text: "O caso entra no conjunto de testes antes do conserto, e você o vê falhar. Depois conserta, roda dez vezes nele e uma no conjunto inteiro. Se o seu ajuste salvou este e derrubou outros três, você não consertou: trocou a reclamação de amanhã",
      },
      {
        id: "ae-depurar-uma-resposta--responder-a-quem-reclamou",
        text: "Responda a quem reclamou: o que estava errado, qual é o certo, o que foi feito e se algo dele precisa ser desfeito. Sem `alucinação` e sem culpar a tecnologia. É essa pessoa que vai relatar o próximo erro, ou não, conforme a resposta que receber agora",
      },
    ],
    tools: [
      "Código curto do pedido na tela, ligado ao número do rastro",
      "Comando `reproduzir <pedido> --vezes 10 --sem-acoes`",
      "Tabela de tentativas: peça trocada, valor, acertos em dez",
      "`difflib`, para comparar o pedido remontado com o gravado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Langfuse: rastros para depurar aplicações com modelo",
        url: "https://langfuse.com/docs/observability/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: trechos, situação e eventos de um rastro",
        url: "https://opentelemetry.io/docs/concepts/signals/traces/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: motivos de parada e o que fazer com cada um",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/handling-stop-reasons",
        free: true,
        lang: "pt-BR",
        note: "O motivo de parada elimina o corte e a recusa em segundos.",
      },
      {
        kind: "documentacao",
        title: "Python: comparar textos com difflib",
        url: "https://docs.python.org/pt-br/3/library/difflib.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Não pergunte ao modelo por que ele respondeu aquilo: ele inventa um motivo plausível, porque não tem acesso ao que aconteceu. Use-o como colega que guarda o método e reclama quando você muda duas coisas juntas. Quem roda as repetições e lê os trechos é você, e o registro da tabela vale mais que qualquer explicação.",
      prompt: `Conduza uma investigação comigo. Você faz perguntas e guarda a tabela; eu rodo e trago resultado. Uma etapa por mensagem.

O que a pessoa relatou, com as palavras dela, sem dado pessoal: [ ]
O que seria a resposta certa e de onde ela sai: [ ]
O que tenho do rastro: [versões, trechos por identificador, motivo de parada, tempo]

Regras para você:
- Comece pedindo o que falta para ter certeza de que é o pedido certo.
- Depois peça dez repetições e classifique: fixo, instável ou não reproduz.
- A cada etapa, proponha UM teste que divida os suspeitos em dois grupos, e escreva antes o que cada resultado eliminaria.
- Suspeitos: documento, corte, filtro, busca, ordem dos trechos, instrução, modelo, validação, tela, expectativa da pessoa.
- Se eu mudar duas coisas na mesma rodada, recuse o resultado e diga por quê.
- Se eu pular para o conserto, pergunte se o caso já está no conjunto e se eu o vi falhar.

Mantenha a tabela: rodada, peça trocada, acertos em dez, suspeitos que sobraram.

No fim, escreva três linhas para a pessoa que relatou, em português simples, sem termo técnico e sem prometer que não vai acontecer de novo. Não diga qual é a causa enquanto sobrar mais de um suspeito.`,
    },
    challenge:
      "Peça a um colega que esconda seis defeitos num sistema seu, um em cada lugar: documento velho, filtro errado, trecho cortado, instrução contraditória, validação que troca um campo, tela que corta a resposta. Você recebe só a foto. Ache cada um com o comando de reprodução, dez repetições e troca de uma peça por vez. Entregue a tabela das rodadas de cada defeito, quantas foram necessárias, os seis casos que entraram no conjunto antes do conserto, a rodada do conjunto inteiro depois e duas respostas escritas para quem reclamou.",
    mastery: [
      "Vai de uma foto de tela ao pedido exato e prova que é ele.",
      "Classifica um erro como fixo, instável ou não reproduzido, com dez repetições.",
      "Elimina metade dos suspeitos com um único teste e diz quais saíram.",
      "Mostra o caso falhando no conjunto antes de aplicar o conserto.",
    ],
    selfCheck: [
      {
        question: "Repeti dez vezes e não errou. Fecho o relato?",
        answer:
          "Não ainda. Confira se você repetiu mesmo o que aconteceu: a versão da instrução, o índice daquele dia, o histórico e o dado do pedido, que podem ter mudado desde então. Se tudo bate, aumente para cem, porque um erro de duas em cem passa por dez repetições em oito de cada dez vezes. Se continuar limpo, registre como não reproduzido, guarde o caso no conjunto e responda à pessoa dizendo isso.",
      },
      {
        question: "Acrescentar uma frase na instrução resolveu. O que falta?",
        answer:
          "Falta saber se resolveu este caso ou o problema, e o que ela estragou. Rode dez vezes o caso, os parecidos com ele e o conjunto inteiro. Verifique também se a frase não está tapando uma busca ruim: se o trecho certo não chegava ao modelo, a instrução só o ensinou a disfarçar. Frases assim se acumulam e começam a se contradizer, então escreva ao lado qual caso a justificou.",
      },
      {
        question: "Quem usa insiste que está errado e, pela regra, está certo. Como tratar?",
        answer:
          "Como um relato válido sobre outra coisa. A resposta pode estar certa e incompreensível, incompleta para a situação dela, ou baseada numa regra que ninguém aceita. Mostre o trecho que serviu de base e pergunte o que faltou. Depois separe: texto da resposta é com você, regra é com o dono da política. Marque o caso como `regra confusa`; dez desses no mês valem mais que uma reunião.",
      },
    ],
  }),

  defineTopic("ae-perceber-a-mudanca", {
    summary:
      "Descobrir cedo que algo mudou, seja a pergunta dos clientes, o comportamento do modelo ou o critério de quem avalia, sem transformar cada oscilação da semana em alarme.",
    why: "Nada foi publicado, ninguém mexeu em nada, e a qualidade está pior que a do mês passado. Pode ser que os clientes passaram a perguntar sobre uma promoção que os documentos não citam. Pode ser que o fornecedor alterou alguma coisa por baixo do mesmo nome. Pode ser que quem revisa ficou mais exigente. As três dão o mesmo gráfico descendo, e a providência de cada uma é outra. Sem vigia, a notícia chega pela reclamação, semanas depois. Com vigia demais, a equipe aprende a apagar o aviso sem ler. O ponto de equilíbrio se calcula.",
    subtopics: [
      {
        id: "ae-perceber-a-mudanca--tres-mudancas",
        text: "Três coisas mudam, e cada uma tem um teste. Entrada: rode os casos fixos; se continuam bons, o que mudou foram as perguntas. Comportamento: os casos fixos pioraram sem mudança sua. Critério: dê ao revisor vinte respostas do mês passado, sem avisar, e compare as notas dele",
      },
      {
        id: "ae-perceber-a-mudanca--sentinelas",
        text: "Sentinelas são casos fixos, rodados todo dia, na mesma hora, com tudo igual: instrução, trechos congelados, modelo. Quarenta bastam para começar, com resposta conferida por código. Não os use para melhorar a instrução: caso que você tenta agradar deixa de vigiar",
      },
      {
        id: "ae-perceber-a-mudanca--limite-calculado",
        text: "Calcule o limite. Quarenta casos que acertam 95 em 100: avisar com 35 acertos ou menos dá alarme falso em 5 de cada 100 dias e pega uma queda para 85 em 3 de cada 4. Exigir dois dias seguidos quase zera o falso e atrasa o aviso. Escolha escrevendo os dois números",
      },
      {
        id: "ae-perceber-a-mudanca--forma-da-conversa",
        text: "Compare a semana com a anterior sem ler nada: parte de cada assunto, tamanho da pergunta e da resposta, recusa, corte, busca vazia, ferramenta chamada, idioma. Resposta que encolheu um terço é pista. Olhe também a fatia `outro`: assunto novo aparece primeiro ali",
      },
      {
        id: "ae-perceber-a-mudanca--significativo-nao-e-importante",
        text: "O teste estatístico engana nas pontas. Com 50 mil conversas, ir de 30% para 31% já é diferença `significativa` e talvez não importe; com 500, passa despercebida. E vinte sinais, cada um com 5% de chance de falso, dão ao menos um alarme em 64 de cada 100 dias normais",
      },
      {
        id: "ae-perceber-a-mudanca--mudou-la-fora",
        text: "O mesmo nome de modelo não garante a mesma resposta. Em um relato público, a Anthropic contou três defeitos de infraestrutura que pioraram respostas durante semanas, um deles em 0,8% dos pedidos no começo, e que as avaliações dela não mostraram o que os usuários relatavam",
      },
      {
        id: "ae-perceber-a-mudanca--diario-de-mudancas",
        text: "Metade do trabalho é saber o que mudou aqui. Um diário único, preenchido por máquina quando dá: publicação, instrução, documento reindexado, regra da loja, limite, chave de função. `Não mexemos em nada` costuma cair na terceira pergunta, muitas vezes num documento ou numa configuração",
      },
      {
        id: "ae-perceber-a-mudanca--calendario-explica",
        text: "Volta às aulas, liquidação, greve dos correios e segunda-feira mudam as perguntas sem defeito nenhum. Compare com a mesma semana do ciclo anterior e marque os eventos no gráfico. Mas confira mesmo assim: pergunta sazonal cai justo no trecho do acervo que ninguém atualizou",
      },
      {
        id: "ae-perceber-a-mudanca--aviso-vira-hipotese",
        text: "O aviso chega com três coisas: o que saiu do lugar, desde quando e dez pedidos de exemplo com o rastro. Escreva uma hipótese que possa ser negada e teste nos dez. Todo mês, conte quantos avisos levaram a uma ação; menos da metade, suba o limite ou apague o sinal",
      },
    ],
    tools: [
      "Quarenta casos-sentinela, com trechos congelados e conferência por código",
      "Tarefa diária que grava acertos, tamanho, recusa e tempo de cada um",
      "Diário de mudanças em uma tabela, com data, autor e o que mudou",
      "Evidently, para comparar distribuições entre dois períodos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anthropic: relato de três defeitos que pioraram respostas",
        url: "https://www.anthropic.com/research/a-postmortem-of-three-recent-issues",
        free: true,
        lang: "en",
        note: "Leia a parte sobre por que foi difícil perceber.",
      },
      {
        kind: "documentacao",
        title: "Evidently: como a diferença entre distribuições é medida",
        url: "https://docs.evidentlyai.com/metrics/explainer_drift",
        free: true,
        lang: "en",
        note: "Veja como o método padrão muda conforme o tamanho da amostra.",
      },
      {
        kind: "curso",
        title: "Google: monitorar sistemas de aprendizado de máquina no ar",
        url: "https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Evidently: visão geral da biblioteca e da plataforma",
        url: "https://docs.evidentlyai.com/introduction",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA os números das duas semanas e o diário de mudanças, sem dizer a sua suspeita, e peça hipóteses com o teste que derrubaria cada uma. Ela é boa em lembrar causas que você descartou cedo. Não aceite conclusão a partir de gráfico: quem decide é o teste nos dez pedidos de exemplo.",
      prompt: `Dois períodos, os mesmos sinais. Quero hipóteses que possam ser derrubadas, não uma explicação bonita.

Período A e período B, com total de conversas em cada: [ ]
Sinais, uma linha por item, com contagem e não só porcentagem: assunto, tamanho da pergunta, tamanho da resposta, recusa, corte, busca vazia, repetiu a pergunta, pediu atendente
[cole a tabela]
Casos-sentinela: acertos por dia nos dois períodos: [ ]
Diário de mudanças do período: [cole]
Eventos do calendário: [ ]

1. Diga quais diferenças são grandes demais para o acaso e quais são grandes o bastante para importar. São duas listas; explique quem está só em uma.
2. Classifique o que você vê em ENTRADA, COMPORTAMENTO, CRITÉRIO ou NÃO DÁ PARA SABER, e aponte a linha que sustenta.
3. Escreva de três a cinco hipóteses. Para cada uma: o que mais deveria ter mudado se ela fosse verdade, uma consulta para verificar e o resultado que a derruba.
4. Diga que mudança do diário coincide no tempo e por que coincidir não basta.
5. Liste o que falta na tabela para decidir.

Não comece por "o modelo piorou". Se os sentinelas estão estáveis, explique por que essa hipótese ficou fraca. Não calcule nada a partir de porcentagem sem o total.`,
    },
    challenge:
      "Monte trinta dias de conversas simuladas e quarenta casos-sentinela rodados por dia. Esconda quatro mudanças em datas que um colega sorteia: assunto novo, comportamento pior do modelo simulado, revisor mais rígido e uma liquidação que não é defeito. Ligue os sinais com limites calculados e o diário. Entregue o dia em que cada mudança aconteceu e o dia em que você percebeu, a classificação de cada uma com o teste que a sustentou, os alarmes falsos do mês, a conta do limite escolhido e o sinal que você apagou por não ajudar.",
    mastery: [
      "Separa mudança de entrada, de comportamento e de critério, com um teste para cada.",
      "Mostra a conta de alarme falso e de demora por trás do limite escolhido.",
      "Explica por que uma diferença pode ser significativa e sem importância.",
      "Sai de um aviso para uma hipótese testada em dez pedidos no mesmo dia.",
    ],
    selfCheck: [
      {
        question: "Os sentinelas estão perfeitos e as reclamações aumentaram. O que isso diz?",
        answer:
          "Que o modelo e a instrução continuam iguais para os casos que você escolheu, e que a mudança está fora deles. Veja a distribuição de assuntos e a fatia `outro`: provavelmente chegou uma pergunta nova. Confira também o que os sentinelas não cobrem por estarem congelados, como o índice vivo e o dado do pedido. Leia vinte reclamações, agrupe e acrescente ao conjunto de testes os casos que faltavam.",
      },
      {
        question: "Devo trocar os casos-sentinela de tempos em tempos?",
        answer:
          "Troque pouco e nunca todos juntos. O valor deles está em serem os mesmos: trocar o conjunto apaga a comparação com o passado. Se um assunto novo passou a pesar, acrescente alguns, rode os dois conjuntos lado a lado por um mês e anote no diário. Retire o caso cuja resposta certa mudou, porque a política mudou. Os que só servem para melhorar a instrução moram em outro conjunto.",
      },
      {
        question: "Suspeito que o fornecedor mudou algo. Como mostro isso a ele?",
        answer:
          "Com prova que não dependa do seu sistema: os sentinelas, com trechos e parâmetros iguais, antes e depois, o número de repetições, os identificadores dos pedidos e o horário. Antes, elimine o seu lado com o diário e com uma rodada na versão anterior do seu código. Veja a página de situação do serviço e se o nome do modelo é um apelido que pode apontar para outra versão. E tenha pronto o plano para o assunto afetado, porque a resposta pode demorar.",
      },
    ],
  }),
];
