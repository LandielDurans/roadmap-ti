import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_05: Topic[] = [
  defineTopic("ae-repetir-com-juizo", {
    summary:
      "Decidir quais falhas merecem outra tentativa, quanto esperar entre elas e quando parar, com um prazo que vale para o conjunto e um teto que vale para o serviço inteiro.",
    why: "Tentar de novo é o remédio que mais funciona e o que mais piora a doença. Uma falha solta de rede some na segunda vez. Já quando o fornecedor está sobrecarregado, mil clientes insistindo juntos são o que o mantém no chão, e com modelo cada insistência pode ser cobrada. A biblioteca do fornecedor repete por conta própria, o seu código repete por cima, a fila repete outra vez, e ninguém somou. Uma política de repetição cabe em vinte linhas; o que dá trabalho é escrever quando ela não deve agir.",
    subtopics: [
      {
        id: "ae-repetir-com-juizo--duas-listas",
        text: "Duas listas fechadas. Vale tentar: conexão que caiu, 429 com espera informada, 500, 503, 504 e 529 (o de sobrecarga da Claude). Nunca vale: 400, 401, 403, 413 e recusa. Código fora das listas não se repete até alguém classificar",
      },
      {
        id: "ae-repetir-com-juizo--prazo-que-encolhe",
        text: "O prazo é do pedido, não da tentativa: se a pessoa espera 20 segundos, a segunda chamada recebe só o que sobrou. Três tentativas de 20 deixam o servidor trabalhando um minuto para quem saiu no primeiro terço. Sobrou menos que uma chamada típica? Nem comece",
      },
      {
        id: "ae-repetir-com-juizo--espera-sorteada",
        text: "Espere `uniform(0, min(8, 2 ** n))`, e não o valor redondo: quem falhou junto volta junto. Numa simulação com 200 clientes, a volta sem sorteio juntou os 200 no mesmo décimo de segundo; com sorteio, o pico caiu para 36",
      },
      {
        id: "ae-repetir-com-juizo--obedecer-e-desconfiar",
        text: "Com `retry-after`, espere o que ele pede; se passa do seu prazo, desista já e mande para a fila. Desconfie do 429 sem ele: pode ser teto de gasto do mês, que nenhuma espera resolve e que pede uma pessoa, não outra chamada",
      },
      {
        id: "ae-repetir-com-juizo--quem-e-o-dono",
        text: "Escolha uma camada para repetir e desligue as outras. O kit da Claude já faz até três tentativas sem você pedir, e `max_retries=0` passa a decisão para o seu código. Conte no simulado quantas chamadas um único clique provoca quando tudo falha",
      },
      {
        id: "ae-repetir-com-juizo--orcamento-de-tentativas",
        text: "Ponha um teto no serviço: repetições não passam de 10 em cada 100 pedidos. Com o fornecedor fora do ar, 100 pedidos por segundo viram 110 chamadas, e não 300. Estourou o teto, a falha sobe na hora, sem nova tentativa",
      },
      {
        id: "ae-repetir-com-juizo--pagou-e-perdeu",
        text: "Prazo estourado não prova que nada aconteceu: o modelo pode ter escrito tudo, cobrado, e a resposta se perdeu na volta. Registre como `incerta`, some na conta e use prazo acima da demora comum, senão você paga por respostas que joga fora",
      },
      {
        id: "ae-repetir-com-juizo--relogio-de-mentira",
        text: "A política recebe `agora`, `dormir` e `sortear` por parâmetro. O teste avança um relógio falso e confere a lista de esperas, a parada no prazo e o orçamento, em milissegundos. Repetição que só se vê funcionar em produção nunca foi testada",
      },
    ],
    tools: [
      "Modelo simulado com falha programada: `[429, 503, fim]`",
      "Relógio falso, de cinco linhas, no lugar do de verdade",
      "Tenacity, se preferir uma biblioteca pronta em Python",
      "Contador de chamadas por pedido no registro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AWS Builder Center: prazos, novas tentativas e espera sorteada",
        url: "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: falhas em cascata",
        url: "https://sre.google/sre-book/addressing-cascading-failures/",
        free: true,
        lang: "en",
        note: "Leia a parte sobre novas tentativas e propagação de prazo.",
      },
      {
        kind: "documentacao",
        title: "Claude: erros, códigos e novas tentativas",
        url: "https://platform.claude.com/docs/pt-BR/api/errors",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Microsoft: padrão de repetição",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/retry",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê à IA o papel do fornecedor sobrecarregado: ela recebe a sua política e calcula quantas chamadas chegam a ele no pior minuto. É conta, e ela mostra as parcelas. Quando sugerir uma biblioteca com dez opções, pergunte qual das dez muda o resultado dessa conta.",
      prompt: `Faça o papel do serviço que EU chamo, no pior minuto dele. Só me interessa o que chega à sua porta.

Minha política de repetição, em cada camada (biblioteca do fornecedor, meu código, fila, tela com botão "tentar de novo"): [descreva: quantas vezes, que espera, em quais erros]
Pedidos por segundo que recebo no pico: [número]
Prazo que a pessoa aceita: [segundos]
Demora comum de uma chamada: [segundos]

Conta 1. Você passa a responder 529 para todos por 60 segundos. Monte uma tabela com o segundo, os pedidos novos, as repetições e o total que chega a você. Mostre a multiplicação entre camadas.
Conta 2. Você volta ao normal no segundo 60. Quantas chamadas chegam no primeiro segundo da volta, e por que tantas (ou tão poucas) ao mesmo tempo?
Conta 3. Para um cliente só: linha do tempo do clique até a desistência. Em que segundo ele já foi embora e eu continuo tentando?

Depois proponha no máximo três mudanças, uma por vez, refazendo a conta 1 depois de cada uma. Se faltar um número meu, use uma letra e deixe a fórmula. Não escreva código.`,
    },
    challenge:
      "Escreva a função que repete, com relógio e sorteio recebidos de fora, e um simulado que obedece a um roteiro de falhas. Prove seis comportamentos sem dormir de verdade: 400 não se repete, `retry-after` é respeitado, 429 de teto de gasto vira alarme, o prazo do pedido corta a terceira tentativa, o orçamento do serviço segura a enxurrada e duas camadas juntas não multiplicam. Entregue os testes, o tempo total da suíte, a tabela de chamadas por segundo numa queda de um minuto, com e sem orçamento, e a lista de erros classificados.",
    mastery: [
      "Classifica um código de erro novo e diz o que faria a lista mudar.",
      "Calcula quantas chamadas um clique provoca no pior caso, somando as camadas.",
      "Mostra a política obedecendo ao prazo com um relógio que não espera.",
      "Explica por que mais tentativas podem prolongar a queda de quem você chama.",
    ],
    selfCheck: [
      {
        question: "O fornecedor respondeu 429 sem dizer quanto esperar. Qual é o próximo passo?",
        answer:
          "Ler o corpo antes de esperar. Pode ser ritmo, que passa sozinho, ou gasto do mês, que só passa quando alguém age ou o mês vira. Na Claude, por exemplo, o segundo caso vem com um código próprio dentro do erro e sem o cabeçalho. Se não der para distinguir, trate como ritmo com poucas tentativas e faça o alarme tocar se o 429 continuar por alguns minutos.",
      },
      {
        question: "A chamada estourou o prazo. Posso repetir sem medo, já que ela só lê?",
        answer:
          "Sem medo de duplicar um efeito, sim; de graça, não. A primeira pode ter sido processada até o fim e cobrada, e a segunda custa outra vez. Antes de aceitar isso como normal, compare o prazo com a demora que 99 em cada 100 chamadas cumprem: se ele for menor, você está cancelando respostas boas. E se a chamada dispara uma ação, a repetição precisa de uma chave que impeça a segunda.",
      },
      {
        question:
          "Com orçamento de tentativas, alguns pedidos falham sem segunda chance. Não é pior para o cliente?",
        answer:
          "Para aquele pedido, um pouco; para os outros mil, bem melhor. O orçamento só age quando muita coisa está falhando, justamente a hora em que repetir ajuda menos. Com falhas raras ele nem aparece, porque sobram tentativas para todas. Sem ele, o serviço gasta as próprias conexões insistindo, e até o que não depende do modelo para de responder.",
      },
    ],
  }),

  defineTopic("ae-limites-e-filas-justas", {
    summary:
      "Ficar dentro da cota do fornecedor sem descobrir o limite pelo erro e repartir essa cota entre os seus clientes, para que o maior deles não deixe os outros sem atendimento.",
    why: "Toda conta de API tem teto, e ele é um só para a empresa inteira. Às nove da manhã, uma loja manda cinco mil mensagens antigas para reclassificar, consome os tokens daquele minuto, e as outras duzentas lojas recebem erro sem ter feito nada. O limite do fornecedor protege o fornecedor. Quem protege um cliente do outro é você, com um limite antes do dele. A novidade em relação a uma API comum é que o tamanho do pedido só se conhece no fim, porque ninguém sabe quantos tokens a resposta terá.",
    subtopics: [
      {
        id: "ae-limites-e-filas-justas--quatro-reguas",
        text: "São várias réguas ao mesmo tempo: pedidos por minuto, tokens de entrada, tokens de saída e gasto no mês. Vale a que acabar primeiro. Com 60 pedidos e 30 mil tokens por minuto, mensagens de 1.500 tokens param no vigésimo pedido, não no sexagésimo",
      },
      {
        id: "ae-limites-e-filas-justas--balde-de-fichas",
        text: "O balde de fichas enche aos poucos e aceita uma rajada até o tamanho dele: `n = min(cap, n + segundos * ritmo)`. É assim que a Claude conta, então a cota não volta cheia na virada do minuto, e uma rajada curta pode estourar mesmo com a média baixa",
      },
      {
        id: "ae-limites-e-filas-justas--reservar-e-acertar",
        text: "Reserve antes, acerte depois: retire do balde a entrada contada mais a saída estimada e, no fim, devolva a sobra. Reservou 600, usou 250, voltam 350. Um balde para cada régua; na Claude, o que vem do cache não conta. Sem reserva, vinte chamadas simultâneas olham o mesmo saldo e todas acham que cabem",
      },
      {
        id: "ae-limites-e-filas-justas--uma-fila-por-loja",
        text: "Uma fila por loja e um giro entre elas: atende uma de cada, volta à primeira. Quem mandou cinco mil espera por si mesmo, não pelos outros. Conte por tokens no giro, senão a loja das mensagens longas leva o dobro sem quebrar regra nenhuma",
      },
      {
        id: "ae-limites-e-filas-justas--gente-antes-do-lote",
        text: "Pessoa na tela passa na frente do trabalho da madrugada: o lote só usa o que sobra e é o primeiro a parar. Reserve uma fatia para o interativo mesmo com ele parado, porque o cliente chega sem avisar",
      },
      {
        id: "ae-limites-e-filas-justas--recusar-cedo",
        text: "Se a fila já demora mais que o prazo do pedido, recuse agora, com `Retry-After` e quanto resta da cota. Aceitar para falhar em trinta segundos gasta uma vaga e irrita mais. Os cabeçalhos `RateLimit` ainda são rascunho na IETF; documente os seus",
      },
      {
        id: "ae-limites-e-filas-justas--quem-nao-se-identifica",
        text: "Conta anônima recebe pouco: tamanho máximo menor, poucas perguntas por dia e um teto para todos os anônimos somados. O teto por endereço de rede sozinho não segura quem troca de endereço, e ainda pune o prédio que divide um",
      },
      {
        id: "ae-limites-e-filas-justas--virada-da-hora",
        text: "Tarefas marcadas para as 9h em ponto formam um pico que você mesmo criou. Dê a cada loja um minuto fixo, tirado do próprio código dela. Crescer de repente também pode dar 429 dentro da cota: a Claude limita a velocidade da subida",
      },
    ],
    tools: [
      "Balde de fichas em Python, com o relógio por parâmetro",
      "Uma tabela ou o Redis para o saldo, quando há mais de um processo",
      "Contagem de tokens do fornecedor, para a reserva da entrada",
      "Gráfico de uso por loja a cada minuto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: limites de taxa e de crescimento",
        url: "https://platform.claude.com/docs/pt-BR/api/rate-limits",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "AWS Builder Center: recusar carga para não cair",
        url: "https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: padrão de limitação de taxa",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/rate-limiting-pattern",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google: limites de uso da API do Gemini",
        url: "https://aistudio.google.com/docs/rate-limits",
        free: true,
        lang: "en",
        note: "Compare: aqui a cota diária também conta e volta em horário fixo.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para jogar contra a sua regra: três clientes inventados, um deles esperto, tentando levar mais do que a parte justa. Ela acha brechas de fatiamento e de conta nova que você não imagina sozinho. Quanto cada plano deve receber é decisão comercial; ela só mostra a consequência.",
      prompt: `Quero testar uma regra de divisão de cota antes de programá-la.

Cota total do fornecedor: [pedidos/min, tokens de entrada/min, tokens de saída/min]
Minha regra: [descreva: baldes, filas, prioridades, limites por cliente]

Jogue com três clientes durante dez minutos simulados:
- Loja A, pequena: 4 mensagens por minuto, sempre com alguém esperando;
- Loja B, grande: despeja 5 mil mensagens no minuto 2;
- Pessoa C, sem cadastro, que quer respostas de graça e percebe as regras.

Entregue:
1. tabela por minuto: quanto cada um pediu, recebeu, esperou e teve recusado, e qual das três réguas acabou primeiro;
2. a maior espera da Loja A e o minuto em que aconteceu;
3. três jogadas de C para passar do limite dela, com o custo para ela em cada uma;
4. o que acontece quando a saída real vem três vezes maior que a estimada.

Ao final, uma única mudança na regra que diminua a espera de A sem piorar o tempo total de B em mais de um décimo. Mostre as contas; se fizer arredondamento, diga qual. Não me diga para pedir aumento de cota.`,
    },
    challenge:
      "Escreva o balde com reserva e acerto e uma distribuição por loja. Simule dez minutos com três lojas, uma delas despejando 5 mil mensagens, e um lote de fundo. Rode primeiro sem justiça e depois com ela. Entregue a espera de cada loja nos dois casos, a prova de que o total por minuto nunca passou da cota, um teste em que a saída vem maior que a reserva, as respostas de recusa com o tempo de espera e o gráfico do pico das 9h antes e depois de espalhar os horários.",
    mastery: [
      "Diz qual régua acaba primeiro para um tamanho de mensagem e mostra a conta.",
      "Demonstra que a loja pequena mantém a espera quando a grande despeja trabalho.",
      "Explica o que acontece com o saldo quando a resposta sai maior que a estimativa.",
      "Mostra uma recusa que chega em milissegundos e informa quando voltar.",
    ],
    selfCheck: [
      {
        question: "Por que ter limite próprio, se o fornecedor já devolve 429 quando passa?",
        answer:
          "Porque o limite dele não sabe quem são os seus clientes. Quando a cota acaba, cai para todos, inclusive para quem usou quase nada. O seu fica antes, reparte e escolhe quem espera. E descobrir o teto pelo erro sai caro: o pedido viajou, ocupou conexão e, em alguns fornecedores, a tentativa que falhou também conta no limite por minuto.",
      },
      {
        question: "Reservo sempre o teto de saída, para garantir?",
        answer:
          "É seguro e desperdiça muito. Com teto de 4 mil e média de 300, o balde parece vazio com menos de um décimo do uso real, e você recusa gente à toa. Reserve um valor alto porém realista, como o que 95 em cada 100 respostas não passam, e deixe o acerto corrigir. Veja também como o fornecedor conta: alguns punem um teto alto demais, outros só contam o que foi gerado.",
      },
      {
        question:
          "Uma loja reclama que, com fila justa, o trabalho dela ficou mais lento. O que responder?",
        answer:
          "Que ela terminou mais tarde porque deixou de usar a parte das outras, e mostre o gráfico. Depois ofereça o caminho certo para volume: lote de madrugada, com prazo combinado, em vez de disputar com quem está atendendo. Se a necessidade é real e constante, a parte dela pode crescer, mas como decisão escrita, com a cota total revista, e não porque chegou primeiro.",
      },
    ],
  }),

  defineTopic("ae-cache-em-camadas", {
    summary:
      "Aproveitar trabalho já feito em três camadas de risco crescente, com uma chave que não mistura clientes, um prazo ligado ao dado e uma medida de quantas vezes o cache serviu a resposta errada.",
    why: "Muita pergunta de loja se repete, e pagar duas vezes pela mesma resposta incomoda. Só que cache de resposta de modelo falha de um jeito cruel: rápido, barato e com cara de certo. A política de troca mudou ontem e o cache repete a antiga. A chave esqueceu a loja, e um cliente recebe o prazo do vizinho. Duas frases parecidas pediam coisas opostas. Cada camada economiza uma coisa diferente e erra de um jeito diferente; quem trata as três como uma só descobre isso pela reclamação.",
    subtopics: [
      {
        id: "ae-cache-em-camadas--o-que-cada-uma-poupa",
        text: "Prefixo: o fornecedor não relê o começo igual, e o modelo ainda escreve uma resposta nova. Resposta igual: não há chamada, economia inteira. Resposta parecida: também não há chamada, e aqui entra a chance de servir a errada",
      },
      {
        id: "ae-cache-em-camadas--chave-completa",
        text: "A chave leva tudo que muda a resposta: loja, permissão, versão do pacote, modelo e o texto normalizado. Faltou a permissão, vaza; faltou a versão, o comportamento velho continua no ar depois da publicação",
      },
      {
        id: "ae-cache-em-camadas--prazo-do-dado",
        text: "O prazo segue o dado, não o gosto: situação do pedido, segundos ou nada; política de troca, até ela mudar. Em vez de caçar chaves para apagar, inclua `politica: 7` na chave; quando virar 8, as antigas param de ser achadas e vencem sozinhas",
      },
      {
        id: "ae-cache-em-camadas--todos-ao-mesmo-tempo",
        text: "Cinquenta pessoas perguntam o mesmo no mesmo segundo, o cache está vazio, e são cinquenta chamadas. Um `asyncio.Lock` por chave faz a primeira buscar e as outras esperarem e olharem o cache de novo: uma, por processo. No prefixo é parecido: na Claude, ele só pode ser lido depois que a primeira resposta começa",
      },
      {
        id: "ae-cache-em-camadas--parecida-nao-e-igual",
        text: "`Quero cancelar` e `não quero cancelar` ficam perto quando a frase vira vetor, a lista de números que um modelo próprio gera para comparar sentidos. Resposta parecida só serve para dúvida geral, sem dado de pessoa nem estado, com limite escolhido em pares rotulados por gente",
      },
      {
        id: "ae-cache-em-camadas--acerto-errado",
        text: "Meça duas taxas: quantas vezes o cache respondeu e quantas dessas estavam erradas. Refaça uma amostra das servidas e compare. Com 40% de aproveitamento e 3% de erro nelas, 12 em cada mil pessoas leram a resposta de outra pergunta",
      },
      {
        id: "ae-cache-em-camadas--nada-de-pessoal",
        text: "No cache comum só entra o que qualquer cliente daquela loja poderia ler. Resposta com nome, pedido ou saldo fica de fora. Defina memória máxima e o que sai quando enche: o Redis, na política `noeviction`, passa a recusar gravação",
      },
      {
        id: "ae-cache-em-camadas--prefixo-por-desenho",
        text: "O prefixo se projeta: instrução, política e exemplos no começo, igual byte por byte; data, loja e mensagem no fim. Na Claude, ele precisa de 512 a 4.096 tokens, conforme o modelo, e vive 5 minutos por padrão (1 hora custa mais): com um pedido a cada dez minutos, você só paga a gravação",
      },
    ],
    tools: [
      "Dicionário com prazo, que basta para entender as três camadas",
      "Redis, quando houver mais de um processo",
      "Contagem de tokens lidos do cache, no uso que o fornecedor devolve",
      "Planilha de pares de perguntas: mesma resposta ou não",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: cache de prompt",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/prompt-caching",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenAI: cache de prompt",
        url: "https://developers.openai.com/api/docs/guides/prompt-caching",
        free: true,
        lang: "en",
        note: "Compare o que é automático e o que precisa ser marcado em cada fornecedor.",
      },
      {
        kind: "documentacao",
        title: "Microsoft: padrão cache-aside, com a ressalva sobre cache semântico",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/cache-aside",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Redis: o que sai da memória quando ela enche",
        url: "https://redis.io/docs/latest/develop/reference/eviction/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para fabricar pares traiçoeiros: frases quase iguais que pedem respostas diferentes. Vinte pares desses valem mais que qualquer opinião sobre o limite de semelhança. Depois meça o seu cache neles; se três passam, a camada de resposta parecida ainda não pode ligar.",
      prompt: `Gere material para eu testar um cache que devolve respostas guardadas para perguntas parecidas.

Assunto do atendimento: [ex.: trocas e entregas de uma loja]
Trechos da política que mudam a resposta conforme o caso: [cole]
Dados que diferenciam clientes: [loja, plano, cidade, situação do pedido]

Lote 1, armadilhas: 15 pares de perguntas com palavras quase iguais e respostas DIFERENTES. Varie o truque: negação, número trocado, prazo (dentro ou fora), sujeito trocado, produto parecido, condição escondida no fim da frase. Diga qual é o truque.
Lote 2, gêmeas: 15 pares com palavras bem diferentes e a MESMA resposta, do jeito que gente apressada escreve.
Lote 3, intrusas: 5 perguntas que nunca deveriam usar resposta guardada, com o motivo em meia linha.

Formato: uma linha por par, separada por barras verticais: lote | pergunta 1 | pergunta 2 | mesma resposta? | truque ou motivo.

Em seguida, olhe a minha chave de cache atual, [cole a chave], e diga para quais linhas do lote 3 e do lote 1 ela devolveria a resposta de outra pessoa ou de outra versão. Não sugira valor para o limite de semelhança; eu vou medir.`,
    },
    challenge:
      "Ponha as três camadas na frente do modelo simulado e mande mil perguntas com repetição parecida com a de uma loja. Provoque quatro defeitos de propósito: chave sem a loja, política alterada no meio, cinquenta pedidos simultâneos com o cache vazio e um par de frases opostas. Entregue o aproveitamento e a taxa de acerto errado de cada camada, a economia em tokens e em segundos, a contagem de chamadas na rajada antes e depois da trava e a decisão, com número, sobre ligar ou não a camada de resposta parecida.",
    mastery: [
      "Diz o que cada camada economiza e qual é o erro típico dela.",
      "Aponta o campo que falta numa chave e o estrago que ele causa.",
      "Mede quantas respostas servidas pelo cache estavam erradas.",
      "Mostra a mudança de política valendo sem apagar nada à mão.",
    ],
    selfCheck: [
      {
        question:
          "Guardei a resposta pela pergunta normalizada e a conta caiu pela metade. O que pode dar errado?",
        answer:
          "A pergunta não é tudo que define a resposta. `Qual o prazo de troca?` depende da loja, talvez do plano, e da política em vigor. Sem isso na chave, a primeira loja a perguntar responde por todas. Revise o que entra na montagem da entrada: cada dado que muda o texto precisa estar na chave ou, se for pessoal, tirar a pergunta do cache.",
      },
      {
        question:
          "A leitura do prefixo está quase zerada, embora o texto comece sempre igual. Onde olhar?",
        answer:
          "No tamanho, no ritmo e no começo exato. Abaixo do mínimo do modelo, a API não guarda nem avisa: os dois contadores de cache vêm zerados. Se os pedidos chegam mais espaçados que a vida do cache, ele vence antes do próximo. Se chegam todos juntos, nenhum encontra a gravação do outro pronta. Fora isso, compare duas entradas reais caractere por caractere: uma data no topo, uma lista em outra ordem ou o nome do cliente na segunda linha bastam para nada dali em diante ser aproveitado.",
      },
      {
        question: "Vale guardar em cache a triagem de uma mensagem?",
        answer:
          "Para mensagens idênticas, sim, e é seguro se a chave tiver a versão: a mesma frase merece o mesmo assunto. Só que mensagem de cliente quase nunca se repete inteira, então o aproveitamento será pequeno. O ganho costuma estar no prefixo, já que a instrução e os exemplos são iguais em todas. Meça a repetição real numa semana antes de escrever a camada.",
      },
    ],
  }),

  defineTopic("ae-plano-b-ensaiado", {
    summary:
      "Decidir com calma o que o sistema faz quando o modelo some: parar de insistir, desviar para uma reserva que já foi aprovada ou seguir em modo reduzido, e ensaiar tudo antes do dia ruim.",
    why: "Todo fornecedor cai um dia, e muito sistema tem um plano B que ninguém nunca ligou. Na hora, descobre-se que a reserva usa outro formato de ferramenta, que a cota dela é um décimo da principal e que a instrução, ajustada por meses para um modelo, rende respostas estranhas no outro. O modo reduzido é a parte esquecida: sem modelo nenhum, a loja ainda pode receber a mensagem, aplicar a regra por palavra-chave e pôr uma pessoa para olhar. Plano que não foi ensaiado é um texto otimista.",
    subtopics: [
      {
        id: "ae-plano-b-ensaiado--o-que-resta-sem-modelo",
        text: "Comece pelo que sobra: a mensagem é recebida e guardada, a triagem cai na regra por palavra-chave que serviu de linha de base, a resposta automática vira formulário, o resumo some da tela. Escreva isso por função, com a frase que a pessoa vai ler",
      },
      {
        id: "ae-plano-b-ensaiado--tres-estados",
        text: "Disjuntor à mão: fechado deixa passar e conta até cinco falhas seguidas; aberto recusa na hora por 30 segundos; meio aberto deixa uma de prova. Para falha parcial, conte por janela de tempo. Num teste com um pedido por segundo e 100 segundos de queda, foram 8 chamadas em vez de 100",
      },
      {
        id: "ae-plano-b-ensaiado--o-que-conta-como-falha",
        text: "Conta: prazo estourado, erro 5xx, sobrecarga, chamada lenta demais e teto de gasto, que na Claude vem como 429 com código próprio, ou 400 se o limite foi você que pôs. Não conta: pedido inválido. O 429 de ritmo pede menos ritmo, e a recusa desvia só aquele pedido",
      },
      {
        id: "ae-plano-b-ensaiado--reserva-com-nota",
        text: "A reserva passa nos mesmos casos que a principal e tem nota própria, com data. Pode ser menor, desde que alguém tenha aceitado aquele número por escrito. Refaça a prova a cada mudança de instrução; reserva aprovada há um ano está reprovada até prova em contrário",
      },
      {
        id: "ae-plano-b-ensaiado--pacote-da-reserva",
        text: "Trocar só o nome do modelo não funciona: a reserva tem a própria instrução, formato de ferramenta, regras de esquema e teto. Guarde o pacote pronto e confira a cota, porque o tráfego inteiro vai chegar lá em um minuto",
      },
      {
        id: "ae-plano-b-ensaiado--no-meio-da-conversa",
        text: "No meio da conversa, a troca custa mais: o cache recomeça, o raciocínio guardado de um modelo costuma ser ilegível para o outro e o tom muda. Prefira terminar a volta atual, passar um resumo e marcar na mensagem qual modelo respondeu",
      },
      {
        id: "ae-plano-b-ensaiado--mesmo-modelo-outro-caminho",
        text: "O mesmo modelo por outra nuvem ou região conserva o comportamento e muda o resto: credencial, nome, recursos disponíveis e onde o dado é processado. No Bedrock, um perfil preso a uma geografia fica nela; o global pode ir a qualquer região comercial",
      },
      {
        id: "ae-plano-b-ensaiado--queda-com-data",
        text: "Marque a queda no calendário: num horário calmo, corte o acesso ao principal e cronometre quanto levou para alguém notar, o que a pessoa viu e quantos pedidos se perderam. Ensaie também a volta, que deve ser aos poucos",
      },
    ],
    tools: [
      "Disjuntor em Python, com umas vinte linhas e relógio de fora",
      "Conjunto de casos de sempre, rodado também contra a reserva",
      "Endereço falso do fornecedor na configuração, para provocar a queda",
      "Folha do ensaio: hora, quem notou, o que se viu, o que se perdeu",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: padrão de disjuntor",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/circuit-breaker",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: recusas e resposta por outro modelo",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/refusals-and-fallback",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Amazon Bedrock: inferência entre regiões",
        url: "https://docs.aws.amazon.com/pt_br/bedrock/latest/userguide/cross-region-inference.html",
        free: true,
        lang: "pt-BR",
        note: "Veja a diferença entre perfil geográfico e perfil global.",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: confiabilidade em sistemas de IA",
        url: "https://docs.cloud.google.com/architecture/framework/perspectives/ai-ml/reliability?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que narre a primeira hora da queda pelos olhos de três pessoas: o cliente, o atendente e quem está de plantão. A narração expõe o momento em que ninguém sabe o que fazer. O que ela não sabe é a sua promessa ao cliente e quem atende o telefone às duas da manhã.",
      prompt: `Conte a primeira hora de uma queda, minuto a minuto, do jeito que ela aconteceria no MEU sistema. Nada de heroísmo: use só o que descrevo.

O que o sistema faz com o modelo: [liste as funções]
O que está preparado para a falta dele: [disjuntor, reserva, regra, fila; ou "nada"]
Alarmes que existem e para quem tocam: [liste]
Horário do ensaio imaginado: [ex.: sábado, 14h]

A queda: o fornecedor aceita a conexão e não responde. Não há erro, só silêncio.

Escreva três colunas (cliente, atendente, plantão) nos minutos 0, 1, 5, 15, 30 e 60. Quando alguém depender de uma informação ou decisão que não está na minha descrição, escreva TRAVOU e o que faltou.

Depois da tabela:
- a lista dos TRAVOU, em ordem de aparição;
- o minuto em que o primeiro cliente percebe e o minuto em que nós percebemos;
- o que acontece no minuto 61, quando o fornecedor volta e tudo que esperava é enviado junto;
- três perguntas que o ensaio de verdade precisa responder e esta história não consegue.

Se a reserva estiver na lista, pergunte quando ela foi testada pela última vez antes de usá-la na narrativa.`,
    },
    challenge:
      "Escreva o disjuntor e um pacote de reserva para o segundo fornecedor de mentira, com outra instrução e outro formato. Passe o mesmo conjunto de casos pelos dois e registre as notas. Depois faça o ensaio: o simulado fica mudo por três minutos no meio de um tráfego constante. Entregue a contagem de chamadas durante a queda com e sem o disjuntor, a tabela do que cada função fez sem o modelo, as frases que a pessoa viu, os pedidos perdidos (a meta é zero), o tempo até o alarme e o que você mudou depois do ensaio.",
    mastery: [
      "Desenha os três estados do disjuntor e diz o que faz cada passagem acontecer.",
      "Mostra a nota da reserva nos mesmos casos, com data e quem aceitou.",
      "Mantém a mensagem do cliente registrada mesmo sem modelo nenhum no ar.",
      "Conta o que o ensaio revelou e que o documento não dizia.",
    ],
    selfCheck: [
      {
        question: "Se a reserva é boa, por que não dividir o tráfego entre as duas o tempo todo?",
        answer:
          "É uma opção válida e tem preço: duas instruções para manter, duas notas para vigiar, cache dividido e resposta que muda conforme o sorteio. Em troca, a reserva nunca enferruja. Um meio-termo é mandar uma parte pequena e constante para ela, o suficiente para saber que chave, cota e formato funcionam. Escolha pelo custo de uma queda, não pelo gosto da arquitetura.",
      },
      {
        question: "O disjuntor abriu por causa de um pico de recusas. Está certo?",
        answer:
          "Não. Recusa é uma resposta entregue por um serviço que está de pé. Abrir o circuito tira o modelo de quem fazia perguntas comuns e esconde a causa, que pode ser um assunto novo ou um trecho da instrução. Conte recusas à parte, desvie só aqueles pedidos e investigue. O disjuntor cuida de quem não responde ou demora demais, que é quando insistir prende conexões à toa.",
      },
      {
        question:
          "Durante a queda, a triagem caiu para a regra por palavra-chave. Preciso avisar alguém?",
        answer:
          "Precisa, em dois lugares. A equipe que recebe as mensagens deve saber que a separação está mais grosseira e que urgência pode ter escapado. E cada registro leva a marca de como foi classificado, para refazer depois com o modelo. Modo reduzido em silêncio vira o normal: o fornecedor volta, a configuração fica, e ninguém percebe que o sistema passou uma semana na regra.",
      },
    ],
  }),

  defineTopic("ae-orcamento-de-latencia", {
    summary:
      "Partir a espera prometida entre as etapas, achar o caminho que de fato segura a resposta e cortar onde aparece, em vez de trocar de modelo por palpite.",
    why: "O sistema está lento, e a primeira ideia é um modelo mais rápido. Às vezes ajuda. Muitas vezes o tempo está numa busca que espera outra sem precisar, em trezentas palavras que ninguém lê ou num pedido ao banco repetido três vezes. Um orçamento dá a cada etapa um pedaço da meta e mostra quem estourou. Com ele, a conversa deixa de ser sobre lentidão e passa a ser sobre oitocentos milissegundos num lugar com nome. E há esperas que não se encurtam: nessas, o trabalho é avisar bem e deixar a pessoa seguir a vida.",
    subtopics: [
      {
        id: "ae-orcamento-de-latencia--repartir-a-meta",
        text: "Reparta a meta de 3 segundos: 100 ms na entrada, 350 na busca, 800 até o primeiro pedaço, 1.500 escrevendo, 100 conferindo e 150 de folga. Cada etapa tem dono e número; a soma dos estouros mostra para onde olhar na segunda-feira",
      },
      {
        id: "ae-orcamento-de-latencia--dois-relogios",
        text: "Dois relógios: até o primeiro pedaço e até o fim. Quem lê um texto sente o primeiro; quem espera um assunto para abrir a fila só se importa com o segundo. Transmitir em pedaços melhora um e não mexe no outro",
      },
      {
        id: "ae-orcamento-de-latencia--comparar-por-tamanho",
        text: "Compare percentis por faixa de tamanho da saída, senão uma semana de respostas mais longas parece um servidor mais lento. E não tire média de percentis de servidores diferentes: some os histogramas, a contagem de pedidos por faixa de tempo, e calcule de novo",
      },
      {
        id: "ae-orcamento-de-latencia--o-caminho-que-segura",
        text: "Só o caminho mais longo segura a resposta. Busca de 350 ms e consulta ao pedido de 300, em fila, somam 650; lado a lado, 350. Com 1.540 ms nas outras etapas, o total cai de 2.190 para 1.890, e acelerar ainda mais a consulta não muda nada",
      },
      {
        id: "ae-orcamento-de-latencia--comecar-antes",
        text: "Comece antes de o modelo pedir: se a mensagem traz um número de pedido, consulte já, enquanto o resto é montado. Vale para leitura barata e que se pode jogar fora; ação que muda alguma coisa espera a decisão",
      },
      {
        id: "ae-orcamento-de-latencia--escrever-menos",
        text: "Escrever menos é o corte que mais aparece, porque cada token sai depois do outro. A 60 tokens por segundo, ir de 300 para 100 poupa 3,3 segundos. Tire o campo que ninguém lê e limite a justificativa a dez palavras",
      },
      {
        id: "ae-orcamento-de-latencia--segunda-chamada-de-reforco",
        text: "Para a cauda lenta, dispare uma segunda chamada se a primeira não começou no tempo que 95 em cada 100 cumprem, e cancele a que perder. Custa uns 5 pedidos a mais em cada 100. Desligue quando o fornecedor estiver sobrecarregado",
      },
      {
        id: "ae-orcamento-de-latencia--espera-que-se-explica",
        text: "Há espera aceitável: um relatório de dois minutos não ofende se a tela diz a etapa real, deixa sair e avisa quando acabou. Barra que anda sozinha, sem ligação com o trabalho, engana uma vez e perde a confiança em todas",
      },
    ],
    tools: [
      "Marcação de início e fim por etapa, no registro do pedido",
      "`asyncio.TaskGroup`, para o que pode andar junto",
      "Desenho das etapas em barras, na mesma linha do tempo",
      "Histograma por faixa de tokens de saída",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAI: otimização de latência em sete princípios",
        url: "https://developers.openai.com/api/docs/guides/latency-optimization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: reduzindo a latência",
        url: "https://platform.claude.com/docs/pt-BR/test-and-evaluate/strengthen-guardrails/reduce-latency",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Prometheus: histogramas e resumos",
        url: "https://prometheus.io/docs/practices/histograms/",
        free: true,
        lang: "en",
        note: "Explica por que percentis prontos não podem ser somados.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: objetivos de nível de serviço",
        url: "https://sre.google/sre-book/service-level-objectives/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue à IA os horários de um pedido lento e peça o desenho das dependências: o que precisava esperar pelo quê. Ela costuma apontar esperas que são só costume do código. Confirme cada uma antes de juntar, porque duas etapas independentes no papel às vezes disputam a mesma conexão.",
      prompt: `Este é o registro de um pedido lento, com início e fim de cada etapa em milissegundos desde a chegada:

[cole: etapa | início | fim | o que usa da etapa anterior]

Meta combinada para este tipo de pedido: [ms, e se é até o primeiro pedaço ou até o fim]
Tokens de entrada e de saída: [números]

Passo 1. Redesenhe a linha do tempo em texto, uma barra por etapa, na escala que couber.
Passo 2. Marque o caminho que segura a resposta e some-o. Etapa fora dele recebe a etiqueta "não adianta acelerar".
Passo 3. Para cada espera entre duas etapas, diga se a segunda usa mesmo algo da primeira. Quando a coluna não deixar claro, pergunte em vez de decidir.
Passo 4. Proponha uma ordem nova e recalcule o total, com a soma escrita.
Passo 5. Mostre quanto do tempo é escrita da resposta e quanto cairia com metade dos tokens.
Passo 6. Faça a lista do que piora com cada proposta: chamadas jogadas fora, conexões a mais, custo.

Trocar de modelo só pode aparecer depois do passo 6, e com o ganho estimado ao lado do ganho das outras. Se a meta já é cumprida, diga e pare.`,
    },
    challenge:
      "Monte um pedido com seis etapas de demora simulada, sorteada em volta de um valor típico, e rode mil vezes. Escreva o orçamento antes de medir. Depois faça três mudanças, uma de cada vez: juntar o que é independente, cortar a saída pela metade e disparar o reforço na cauda. Entregue a linha do tempo de um pedido lento antes e depois, a tabela com o p50 e o p95 a cada mudança, o que aumentou de custo e uma mudança que você imaginava boa e que não mexeu no total, com a explicação.",
    mastery: [
      "Aponta numa linha do tempo o caminho que segura a resposta.",
      "Prevê o ganho de rodar duas etapas juntas e confirma com a medida.",
      "Escolhe o relógio certo para cada tela e justifica pelo que a pessoa faz depois.",
      "Mostra quanto custou, em chamadas a mais, a redução da cauda.",
    ],
    selfCheck: [
      {
        question: "A busca ficou duas vezes mais rápida e o total não mudou. Isso é possível?",
        answer:
          "É, se ela andava ao lado de outra etapa mais longa. Enquanto a consulta ao pedido leva 400 ms, tanto faz a busca levar 350 ou 175: a resposta espera a mais demorada das duas. Antes de otimizar, desenhe quem espera quem e trabalhe só no caminho mais longo. Depois de cada corte, redesenhe, porque o caminho mais longo pode ter passado a ser outro.",
      },
      {
        question: "Por que cortar a saída costuma ajudar mais do que cortar a entrada?",
        answer:
          "A entrada é lida em conjunto, e dobrá-la aumenta pouco a espera em textos de tamanho comum. A saída nasce um token depois do outro, então o tempo cresce junto com ela. Uma justificativa de duzentas palavras que ninguém lê pode ser metade da demora. A exceção é a entrada muito grande e sem cache, em que a leitura pesa no tempo até o primeiro pedaço.",
      },
      {
        question:
          "O reforço da cauda baixou o p95. Por que não usar em todos os pedidos desde o início?",
        answer:
          "Porque dobraria o custo e a carga para ajudar poucos. Esperando até o ponto em que 95 em cada 100 já começaram, só os 5 restantes ganham a segunda chamada. Há também o dia ruim: se tudo está lento, todos passam do ponto, e o reforço dobra o tráfego sobre um serviço que já não dá conta. Por isso ele precisa de um limite e de um desligamento automático.",
      },
    ],
  }),

  defineTopic("ae-custo-por-tarefa", {
    summary:
      "Trocar o preço por token pelo custo de um problema resolvido, saber quem gastou e em quê, conferir com a fatura e prever o mês que vem com faixa, não com palpite.",
    why: "Token barato pode sair caro. O modelo que custa um terço e erra três vezes mais manda o erro para uma pessoa, e o tempo dela não aparece na fatura do fornecedor. Enquanto a conta for uma linha só, ninguém sabe se a alta veio de mais clientes, de uma instrução que cresceu ou de um laço que repete chamadas. Medir por tarefa resolvida, com etiqueta de cliente e função, transforma a pergunta do financeiro em consulta de cinco minutos e diz, antes de cortar, o que se perde junto.",
    subtopics: [
      {
        id: "ae-custo-por-tarefa--do-token-a-tarefa",
        text: "Compare pelo resultado. Em unidades de exemplo: A custa 1 por mensagem e resolve 70 em cada 100; B custa 3 e resolve 95. Se cada erro vai para uma pessoa e isso vale 20, A sai por 7 e B por 4",
      },
      {
        id: "ae-custo-por-tarefa--somar-o-que-se-esquece",
        text: "Some o que não está na linha do modelo: tentativa que falhou, ferramenta, busca, chamada do avaliador, revisão humana e o que foi gerado e ninguém leu. Se a estimativa só contou a chamada que deu certo, é aqui que ela se perde",
      },
      {
        id: "ae-custo-por-tarefa--preco-com-data",
        text: "Grave tokens, não dinheiro, e guarde os preços numa tabela com início e fim de validade, por modelo e por tipo de token (entrada, saída, cache). O custo de março usa o preço de março; reajuste vira uma linha nova, nunca uma edição",
      },
      {
        id: "ae-custo-por-tarefa--etiqueta-obrigatoria",
        text: "Toda chamada passa pela porta com quatro etiquetas: conta, funcionalidade, versão e ambiente. Sem elas a porta recusa em teste e marca `sem dono` em produção. O que ninguém assume aparece como linha própria no relatório",
      },
      {
        id: "ae-custo-por-tarefa--bater-com-a-fatura",
        text: "Uma vez por semana, compare a sua soma com a do fornecedor em dias já fechados; na Claude, o dado de uso pode levar até 24 horas e ainda ser revisto. Diferença constante é regra esquecida; diferença que cresce é chamada fora da porta",
      },
      {
        id: "ae-custo-por-tarefa--tres-cenarios",
        text: "Preveja com três cenários, baixo, médio e alto, em que cada um diz as mensagens, as chamadas por mensagem e os tokens por chamada. Depois mexa em uma variável por vez e veja qual manda na conta; é essa que merece vigilância",
      },
      {
        id: "ae-custo-por-tarefa--alarme-de-ritmo",
        text: "Alarme pelo ritmo, não pelo teto: gastar às 10h o que se gasta até as 18h já é notícia. O limite do fornecedor é a última barreira e derruba tudo junto; o seu corta primeiro a funcionalidade que disparou",
      },
      {
        id: "ae-custo-por-tarefa--cortar-com-prova",
        text: "Corte nesta ordem: chamada inútil, texto que ninguém lê, histórico grande, cache, lote e, por último, modelo menor. Cada corte passa pelos casos com a regra escrita antes; economia que derruba o acerto volta como hora de atendente",
      },
    ],
    tools: [
      "Tabela `precos` com `vale_de` e `vale_ate`",
      "Consulta de custo por conta, funcionalidade e versão",
      "Relatório de uso do fornecedor, exportado ou por API",
      "Planilha de cenários com uma célula por suposição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "FinOps Foundation: visão geral de FinOps para IA",
        url: "https://www.finops.org/wg/finops-for-ai-overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Claude: API de análise de uso e custo",
        url: "https://platform.claude.com/docs/pt-BR/manage-claude/usage-cost-analytics-api",
        free: true,
        lang: "pt-BR",
        note: "Leia a parte sobre atualização dos dados antes de comparar.",
      },
      {
        kind: "documentacao",
        title: "OpenAI: otimização de custo",
        url: "https://developers.openai.com/api/docs/guides/cost-optimization",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é boa em achar o que ficou fora da soma; faça-a de auditora. Não aceite preço vindo dela: preço muda, e o que ela lembra pode ser do ano passado. Copie da página oficial, com a data, e deixe com ela só a aritmética, que você refaz numa planilha.",
      prompt: `Audite a minha conta de custo por tarefa. Você procura o que falta, não o que está bonito.

Definição de tarefa resolvida: [ex.: mensagem na fila certa, sem correção de um atendente em 24 h]
Tabela da semana (funcionalidade | tarefas | resolvidas | chamadas | tokens de entrada | tokens de saída | tokens de cache): [cole]
Preços que copiei hoje da página oficial, em unidades: [cole]
Custo de uma revisão humana, na mesma unidade: [valor ou "não sei"]
Total do fornecedor nos mesmos dias: [valor]

A) Recalcule o custo por tarefa e por tarefa RESOLVIDA, com as contas escritas. Divida chamadas por tarefas e estranhe em voz alta qualquer número acima de 2.
B) Diferença entre a minha soma e a do fornecedor: liste causas possíveis em ordem de probabilidade e, para cada uma, a consulta que confirma.
C) Custos que a tabela não tem como mostrar. Pergunte, um a um, se existem no meu caso.
D) Se eu cortasse o custo da funcionalidade mais cara pela metade, quantas tarefas a mais poderiam falhar antes de eu sair perdendo? Mostre a fórmula.

Não cite preço de nenhum modelo de memória. Não converta para moeda.`,
    },
    challenge:
      "Com o registro de chamadas da sua porta e o modelo simulado, crie a tabela de preços em unidades inventadas, com um reajuste no meio do mês. Calcule o custo por tarefa resolvida em três funcionalidades e duas versões, incluindo tentativas e revisão humana. Plante três problemas: um laço que repete chamadas para uma loja, uma funcionalidade sem etiqueta e um dia incompleto no relatório do fornecedor. Entregue as consultas, o relatório de uma página que mostra os três, a previsão com três cenários e um corte de custo com a prova de que o acerto se manteve.",
    mastery: [
      "Calcula o custo por tarefa resolvida e mostra um caso em que o token barato perde.",
      "Atribui cada parte do gasto a uma conta, uma função e uma versão.",
      "Explica a diferença entre a própria soma e a fatura.",
      "Apresenta uma previsão com faixa e diz qual suposição pesa mais.",
    ],
    selfCheck: [
      {
        question: "O gasto do mês dobrou. Qual é a primeira consulta?",
        answer:
          "Separar volume de custo unitário: quantas tarefas houve e quanto custou cada uma, por semana. Se o número de tarefas dobrou e o unitário ficou igual, é crescimento, e a conversa é com o produto. Se o unitário subiu, abra por versão e por chamadas por tarefa. Um salto no dia de uma publicação aponta para instrução maior, repetição ou um modelo diferente do que se pensava.",
      },
      {
        question: "Por que guardar tokens e não o valor já calculado?",
        answer:
          "Porque o valor mistura duas coisas que mudam por motivos diferentes. Com os tokens e a tabela datada, você recalcula um mês inteiro se descobrir um preço errado, simula outro modelo sobre o tráfego que já aconteceu e separa o reajuste do aumento de uso. Guardar também o valor do dia não faz mal, desde que ele seja uma cópia para consulta rápida, e não a única fonte.",
      },
      {
        question: "Uma versão mais barata acertou 2 pontos a menos. Publico?",
        answer:
          "Faça a conta do erro antes. Multiplique os 2 pontos pelo volume e pelo custo de cada falha, seja ele tempo de atendente, estorno ou cliente perdido, e compare com a economia. Veja também se a diferença é real, pelo intervalo que você já sabe calcular, e onde estão os casos perdidos: se forem todos urgentes, nem a conta favorável salva a troca.",
      },
    ],
  }),

  defineTopic("ae-roteador-que-se-paga", {
    summary:
      "Mandar cada pedido para o modelo mais simples que dá conta dele, com a economia provada, o prejuízo escondido procurado de propósito e um botão que desfaz tudo sem publicar nada.",
    why: "Usar o maior modelo para perguntar se uma mensagem é sobre entrega é pagar um especialista para carimbar envelope. O roteador nasce dessa irritação, e muitos nunca se pagam: a decisão custa, a segunda chamada soma espera, e o erro do modelo pequeno passa calado porque a média continua bonita. Um roteador só se justifica com três números lado a lado, custo, acerto e demora, comparados com a solução sem roteador. Quando o modelo pequeno melhora, a resposta certa pode ser jogar o roteador fora.",
    subtopics: [
      {
        id: "ae-roteador-que-se-paga--regra-primeiro",
        text: "Separe por regra o que a regra enxerga: tem anexo, veio do formulário com assunto preenchido, passa de duas mil letras, é de conta com contrato especial. Custa zero, explica-se em uma frase e se testa com `parametrize`",
      },
      {
        id: "ae-roteador-que-se-paga--curva-de-opcoes",
        text: "Ponha cada opção num gráfico de custo por acerto, medida nos mesmos casos. A que custa mais e acerta menos que outra sai da lista. Se sobrar uma só opção boa, não há o que rotear, e você acabou de economizar um componente",
      },
      {
        id: "ae-roteador-que-se-paga--subir-quando-reprova",
        text: "Em escada, o pequeno responde, uma conferência julga, e só o reprovado sobe. Com custos 1, 0,5 e 10, subir 20 em cada 100 dá 3,5 em média; subir 85 empata com usar o grande sempre, e quem sobe ainda esperou por dois",
      },
      {
        id: "ae-roteador-que-se-paga--preco-de-decidir",
        text: "Decidir com um modelo acrescenta custo e espera a todos os pedidos, inclusive aos que iriam ao grande de qualquer jeito. Meça a decisão sozinha: se ela leva 400 ms e a resposta leva 900, quase um terço da espera nova é só escolha",
      },
      {
        id: "ae-roteador-que-se-paga--dificil-disfarcado",
        text: "`Vou procurar meus direitos` tem quatro palavras e é o caso mais caro da fila. Tamanho não mede dificuldade. Toda semana, refaça com o modelo grande uma amostra do que o pequeno resolveu: a diferença é o prejuízo que ninguém estava vendo",
      },
      {
        id: "ae-roteador-que-se-paga--por-tipo-de-pedido",
        text: "Decida por tipo, com piso para cada um. Na média, o pequeno acerta 93; aberto por assunto, 97 em entrega e 81 em cobrança. Entrega vai para o pequeno, cobrança não vai, e a média deixa de esconder a troca",
      },
      {
        id: "ae-roteador-que-se-paga--botao-de-desligar",
        text: "A rota mora na configuração, com porcentagem e destino padrão, e desligar devolve tudo à opção aprovada em segundos. Grave em cada chamada a rota escolhida e o motivo; sem isso, a queixa de amanhã não se liga a decisão nenhuma",
      },
      {
        id: "ae-roteador-que-se-paga--conta-com-validade",
        text: "A conta vence: preço, modelo e mistura de pedidos mudam. Marque a data da próxima e o que a antecipa. O melhor desfecho possível é um modelo pequeno novo que cumpre todos os pisos, e o roteador inteiro ir para o lixo",
      },
    ],
    tools: [
      "Tabela de casos com tipo, custo e acerto por modelo",
      "Função de rota pura: entram os fatos do pedido, sai o destino",
      "Configuração relida sem publicar versão",
      "LiteLLM Router, como referência de estratégias prontas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Artigo: FrugalGPT, economia com escada de modelos",
        url: "https://arxiv.org/abs/2305.05176",
        free: true,
        lang: "en",
        note: "Os ganhos são dos conjuntos deles, com modelos de 2023. Meça os seus.",
      },
      {
        kind: "documentacao",
        title: "Artigo: RouteLLM, aprender a rotear com dados de preferência",
        url: "https://arxiv.org/abs/2406.18665",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LiteLLM: estratégias de roteamento",
        url: "https://docs.litellm.ai/docs/routing",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Um roteador proposto pela IA quase sempre tem um classificador que é outro modelo. Faça-a defender o contrário: pagar o modelo grande em tudo. Se a defesa for convincente com os seus números, você se livrou de uma peça. Ela não sabe quais erros são caros na sua loja; informe isso por tipo.",
      prompt: `Quero decidir se vale ter um roteador entre dois modelos. Discuta comigo como se o dinheiro fosse seu.

Resultados nos mesmos casos (tipo de pedido | quantos por dia | acerto do pequeno | acerto do grande | custo do pequeno | custo do grande | demora de cada um): [cole]
Quanto custa um erro, por tipo, na mesma unidade: [preencha]
Conferência automática que eu conseguiria fazer na resposta do pequeno, e quanto ela erra: [descreva ou "nenhuma"]

Rodada 1. Defenda "grande em tudo". Calcule o total por dia, somando erros.
Rodada 2. Defenda "pequeno em tudo". Mesma conta.
Rodada 3. Defenda uma regra fixa por tipo de pedido, sem modelo para decidir.
Rodada 4. Defenda a escada (pequeno, confere, sobe). Inclua a resposta errada que a conferência deixa passar e a espera dobrada de quem sobe.

Veredito em uma tabela: custo total, erros por dia, p95 de espera estimado, peças novas para manter. Diga qual vence e por quanto. Se a diferença entre as duas primeiras colocadas for menor que a incerteza dos meus números, declare empate e fique com a que tem menos peças.

Última linha: qual número da minha tabela, se estiver 20% errado, inverte o veredito.`,
    },
    challenge:
      "Com dois modelos simulados, um barato que erra mais em cobrança e um caro, passe o seu conjunto de casos por ambos e monte quatro políticas: grande sempre, pequeno sempre, regra por tipo e escada com conferência. Conte custo, erros por tipo e espera de cada uma. Mude o preço do grande para um terço e refaça tudo. Entregue o quadro antes e depois da mudança, a amostra reavaliada que revela o erro escondido, a prova de que desligar o roteador não exige publicação e a recomendação de uma página, que pode ser não ter roteador.",
    mastery: [
      "Calcula a parte de pedidos que pode subir antes de a escada dar prejuízo.",
      "Encontra, por tipo, a perda que a média escondia.",
      "Desliga o roteador em segundos e mostra pelo registro que ele parou.",
      "Recomenda não rotear quando os números pedem isso.",
    ],
    selfCheck: [
      {
        question: "O roteador economizou 60% e a nota média caiu só um ponto. Bom negócio?",
        answer:
          "Ainda não dá para saber. Um ponto na média pode ser um ponto em cada tipo ou quinze pontos no único tipo que envolve dinheiro. Abra por tipo e por gravidade, veja se algum piso foi quebrado e some o custo dos erros novos à conta. Se a perda se concentra num grupo, tire esse grupo da rota barata e refaça: costuma sobrar quase toda a economia.",
      },
      {
        question: "Que conferência serve para decidir se a resposta do modelo pequeno sobe?",
        answer:
          "Uma que erre pouco no lado perigoso, deixar passar resposta ruim. As boas são objetivas: o assunto está na lista, o trecho citado existe na mensagem, a regra por palavra-chave concorda. Perguntar ao próprio modelo pequeno se ele tem certeza rende pouco, porque ele costuma ter. Meça a conferência como qualquer classificador, com casos em que o pequeno errou, antes de confiar nela.",
      },
      {
        question: "Por que não usar um modelo para escolher o modelo?",
        answer:
          "Pode usar, se a escolha for muito mais barata que a diferença entre os dois destinos e acertar mais que uma regra. Com poucos tipos de pedido, a regra costuma ganhar: responde em microssegundos e tem explicação. O classificador começa a valer quando os pedidos são variados, o volume é alto e já existem milhares de exemplos rotulados com o destino certo.",
      },
    ],
  }),

  defineTopic("ae-carga-e-capacidade", {
    summary:
      "Descobrir, com o modelo simulado, quantos pedidos o serviço aguenta antes de a espera disparar, qual peça segura primeiro e quanta folga guardar para o dia de pico.",
    why: "Um serviço com modelo quase não usa processador: ele espera. São quatro segundos por pedido com a conexão aberta, e é essa espera acumulada que o derruba, sem que o gráfico de CPU se mexa. A piora não vem aos poucos. Até uns oitenta por cento da capacidade está tudo calmo; perto do limite, a fila dispara de uma hora para outra. Dá para conhecer esse ponto num fim de tarde, sem gastar um token, e a alternativa é descobri-lo na manhã da promoção, com o cliente olhando.",
    subtopics: [
      {
        id: "ae-carga-e-capacidade--abertos-ao-mesmo-tempo",
        text: "Chegam 5 pedidos por segundo e cada um fica 4 segundos: há 20 abertos o tempo todo. Se o fornecedor passar a levar 8, viram 40 sem que chegue um cliente a mais. Lentidão de fora consome vaga de dentro",
      },
      {
        id: "ae-carga-e-capacidade--onde-a-curva-dobra",
        text: "Simule 20 vagas de 4 segundos, com chegada e demora sorteadas, e veja o joelho: com 70% de uso, a espera no p95 ficou em 0,4 s; com 90%, 3,5 s; com 98%, quase 15 s; acima de 100%, cresce sem parar. Os seus números serão outros; a forma, não",
      },
      {
        id: "ae-carga-e-capacidade--o-que-a-espera-segura",
        text: "Veja o que cada pedido segura enquanto espera: conexão do cliente, conexão ao fornecedor e, por descuido, uma do banco. Com 10 conexões ao banco presas na chamada ao modelo, o décimo primeiro pedido para. Devolva a do banco antes de chamar",
      },
      {
        id: "ae-carga-e-capacidade--chegada-que-nao-espera",
        text: "Gente de verdade chega sem saber que você está lento. Teste em que cada usuário virtual aguarda a resposta para pedir de novo alivia o servidor bem na hora ruim. Use chegada constante por segundo e conte o que não pôde ser iniciado",
      },
      {
        id: "ae-carga-e-capacidade--carga-sem-pagar",
        text: "Carregue contra o modelo simulado, com demora sorteada do seu registro e 429 a partir da cota. O teste sai de graça e se repete igual. Depois, uma rodada curta e com teto de gasto no serviço de verdade diz se o simulado estava honesto",
      },
      {
        id: "ae-carga-e-capacidade--tamanhos-de-verdade",
        text: "Sorteie tamanhos do seu próprio registro: a maioria curta e algumas enormes, que são as que travam. Repetir o mesmo texto mil vezes acerta o cache em todas e aprova um serviço que vai cair",
      },
      {
        id: "ae-carga-e-capacidade--qual-peca-segura",
        text: "Comece pela conta da cota: 300 mil tokens por minuto, a 1.500 por pedido, são 200 por minuto, 3,3 por segundo: os 5 por segundo do começo nem passariam. Depois conexões, banco e, por fim, CPU. Dobre uma peça só; se a curva não andar, não era ela",
      },
      {
        id: "ae-carga-e-capacidade--plano-de-uma-pagina",
        text: "O plano cabe numa página: pico esperado, capacidade medida, folga, o que se desliga primeiro e quem decide. Com três cópias, cada uma precisa aguentar metade do total, porque é isso que sobra para as outras quando uma cai",
      },
    ],
    tools: [
      "k6, com o executor de chegada constante",
      "Locust, para descrever o cenário em Python",
      "Modelo simulado com demora e cota configuráveis",
      "Painel com pedidos abertos, idade da fila e conexões do banco",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "k6: modelo aberto e modelo fechado",
        url: "https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Locust: escrever o arquivo de carga",
        url: "https://docs.locust.io/en/stable/writing-a-locustfile.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: lidar com sobrecarga",
        url: "https://sre.google/sre-book/handling-overload/",
        free: true,
        lang: "en",
        note: "Mostra por que contar pedidos por segundo não mede capacidade.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: gerir a carga",
        url: "https://sre.google/workbook/managing-load/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes do teste, peça que a IA preveja a curva com os seus números e escreva o raciocínio. Depois rode e compare: o ponto em que a previsão erra costuma ser a peça que você esqueceu de citar. Teste de carga só contra o que é seu; mirar no fornecedor pode violar o contrato dele.",
      prompt: `Preveja o resultado de um teste de carga que eu vou rodar daqui a pouco. Depois eu trago a medida e a gente compara.

Meu serviço:
- cópias: [n]; chamadas simultâneas ao modelo por cópia: [n]
- conexões com o banco por cópia: [n]; tempo com a conexão presa por pedido: [ms]
- demora do modelo: típica [s], p95 [s]
- cota do fornecedor: [pedidos/min] e [tokens/min]; tokens por pedido: [n]
- prazo do cliente: [s]

Calcule o limite de cada peça em pedidos por segundo, uma linha por peça, com a divisão escrita. A menor é a sua aposta de gargalo.

Preveja, para 50%, 80%, 95% e 110% desse limite: pedidos abertos, espera antes de ser atendido (nenhuma, pequena, grande, sem fim) e o primeiro sintoma que eu veria no painel.

Diga também:
- o que muda se o modelo ficar duas vezes mais lento sem o tráfego mudar;
- a peça que passaria a segurar se eu dobrasse a primeira;
- duas coisas que os meus dados não contam e que poderiam derrubar a previsão.

Termine com uma tabela vazia, com as mesmas linhas, para eu preencher com o que medir. Não recomende ferramenta.`,
    },
    challenge:
      "Suba o serviço com o modelo simulado (demora típica de 4 segundos, cota limitada) e carregue com chegada constante em seis degraus, até passar do limite. Repita um degrau no modelo em que cada usuário espera a resposta e mostre a diferença. Entregue o gráfico de espera por carga com o joelho marcado, a peça que segurou e a prova (dobrar outra peça não mudou nada), a mesma medida com o modelo duas vezes mais lento, a conta da cota e o plano de capacidade em uma página para um pico de três vezes o normal.",
    mastery: [
      "Calcula quantos pedidos ficam abertos dadas a chegada e a demora.",
      "Mostra no próprio gráfico onde a espera começa a disparar.",
      "Prova qual peça é o gargalo mudando uma de cada vez.",
      "Defende a folga escolhida com o pico esperado e a perda de uma cópia.",
    ],
    selfCheck: [
      {
        question: "CPU em 8% e o serviço não responde. Como pode?",
        answer:
          "Ele está esperando, não calculando. Provavelmente acabaram as vagas: todas as chamadas simultâneas permitidas estão abertas com o fornecedor, ou as conexões do banco estão presas em pedidos parados no modelo. Olhe quantos pedidos estão abertos e quanto tempo cada um espera antes de começar. Pôr mais processador não muda nada; soltar a conexão antes da chamada muitas vezes resolve.",
      },
      {
        question: "Posso planejar para operar a 95% da capacidade e economizar?",
        answer:
          "Só se ninguém estiver esperando. Perto do limite, uma rajada pequena forma uma fila que demora muito a sumir, porque quase não sobra braço para limpá-la. Para trabalho de fundo isso é aceitável. Para gente na tela, escolha o ponto pelo gráfico: a maior carga em que a espera ainda cabe no orçamento, menos a parte que se perde quando uma cópia cai.",
      },
      {
        question: "O teste passou com mil usuários virtuais. Por que a manhã da promoção caiu?",
        answer:
          "Os mil usuários virtuais esperavam a resposta para pedir de novo, então, quando o serviço ficou lento, eles pediram menos, e o teste se protegeu sozinho. Na promoção, as pessoas continuaram chegando. Confira também o texto usado: a mesma pergunta mil vezes sai do cache. Refaça com chegada por segundo, tamanhos variados e a demora do modelo no pior horário, não na média.",
      },
    ],
  }),
];
