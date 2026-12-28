import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_06: Topic[] = [
  defineTopic("fs-onde-mora-cada-copia", {
    summary:
      "Desenhar o mapa das cópias de um mesmo dado, da tabela à tela, e decidir em cada parada três coisas: quem pode ver, por quanto tempo vale e quem avisa que mudou.",
    why: "A secadora 2 voltou do conserto, a tabela diz “livre” e metade do prédio continua vendo “parada”. Ninguém errou a consulta: existe uma cópia no servidor, outra no intermediário da rede e outra no navegador, cada uma com a sua pressa. Pior é a cópia certa entregue à pessoa errada, quando a página de cobranças da Ana fica guardada e abre para o Leo. Cache é isso, uma cópia fora do lugar de origem, e o perigo mora em não saber quantas existem.",
    subtopics: [
      {
        id: "fs-onde-mora-cada-copia--mapa",
        text: "O mapa antes do ajuste: tabela, memória do servidor, cache do framework, intermediário da rede (CDN ou proxy), cache HTTP do navegador, cache da biblioteca de busca e o que já está pintado na tela; escreva ao lado de cada parada quem a preenche e quem a esvazia",
      },
      {
        id: "fs-onde-mora-cada-copia--tres-perguntas",
        text: "Três colunas para cada cópia: de quem é (todos, um prédio, uma pessoa), qual atraso alguém aceitaria e que gravação a torna falsa; a situação das máquinas aceita alguns segundos para quem olha, e o saldo de fichas não aceita nenhum na hora de gastar",
      },
      {
        id: "fs-onde-mora-cada-copia--cache-control",
        text: "`Cache-Control` em quatro palavras: `max-age` dá validade, `no-cache` guarda mas pergunta antes de usar, `no-store` não guarda, `private` deixa só o navegador guardar; sem o cabeçalho, o navegador pode guardar por conta própria, então toda resposta diz o que quer",
      },
      {
        id: "fs-onde-mora-cada-copia--etag",
        text: "`ETag` é a impressão digital da resposta: o navegador devolve o valor em `If-None-Match` e o servidor responde 304 sem corpo se nada mudou; isso poupa rede, não poupa a consulta, a menos que a etiqueta saia de algo barato, como o número da versão",
      },
      {
        id: "fs-onde-mora-cada-copia--o-que-e-de-uma-pessoa",
        text: "Resposta de uma pessoa leva `private` ou `no-store`, inclusive a de erro; a presença do cookie não avisa o intermediário de que aquilo é pessoal, e o botão voltar depois de sair, no computador do salão, é o teste que mostra se ficou algo guardado",
      },
      {
        id: "fs-onde-mora-cada-copia--resumo-no-nome",
        text: "Arquivo com resumo no nome, como `app.8f3c1d.js`, pode valer um ano, porque conteúdo novo ganha nome novo; o HTML que aponta para ele não pode, senão a página antiga continua pedindo arquivos que a publicação nova já removeu",
      },
      {
        id: "fs-onde-mora-cada-copia--cache-do-framework",
        text: "No Next.js com `cacheComponents` ligado, nada é guardado sem pedido: `use cache` guarda o retorno da função e os argumentos formam a chave; se a função depende do prédio ou da pessoa, isso entra como argumento, depois de conferida a permissão, e nunca sai de uma variável global do módulo, que não faz parte da chave",
      },
      {
        id: "fs-onde-mora-cada-copia--mais-de-um-servidor",
        text: "Com dois servidores existem duas memórias: por padrão, a invalidação do Next.js atinge só a instância que a recebeu, e a outra segue mostrando a cópia velha; ou o cache mora num lugar comum, ou o prazo curto define o atraso máximo que você aceita",
      },
      {
        id: "fs-onde-mora-cada-copia--provar-a-separacao",
        text: "Prove a separação: entre como Ana, abra as telas, entre como Leo em outro navegador e procure o nome dela no HTML, na aba de rede e no cache; automatize com dois usuários e o mesmo endereço, porque é esse o caso em que uma chave sem a pessoa entrega a cópia errada",
      },
    ],
    tools: [
      "Aba Network do DevTools: coluna Size e cabeçalhos da resposta",
      "Aba Application, para ver o que o navegador guardou",
      "Dois perfis de navegador com contas diferentes",
      "Folha com o mapa das cópias, guardada no repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: cache HTTP",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: ETag",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: cache",
        url: "https://nextjs.org/docs/app/getting-started/caching",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: como a renovação funciona, com várias instâncias",
        url: "https://nextjs.org/docs/app/guides/how-revalidation-works",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9111: cache no HTTP",
        url: "https://www.rfc-editor.org/rfc/rfc9111.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça o mapa à mão e use o assistente para achar a cópia que faltou. Ele tende a responder dúvida de cache com mais cache; proíba isso no pedido. Ao receber um trecho de configuração, pergunte de qual versão do framework é, porque as regras de cache do Next.js mudaram mais de uma vez, e confira na documentação da sua.",
      prompt:
        "Este é o caminho de um dado no meu produto, da tabela até a tela. Ache a cópia que eu não desenhei.\n\nDado: [ex.: situação das máquinas do prédio]\nCaminho que eu conheço: [tabela > função > página > navegador]\nHospedagem: [quantas instâncias, há CDN ou proxy na frente?]\nFramework e versão: [ex.: Next.js 16, com cacheComponents ligado]\nCabeçalhos reais de duas respostas, sem cookie nem dado pessoal:\n[cole]\n\n1. Liste as paradas possíveis entre a tabela e o olho da pessoa e marque: EXISTE (com a prova no que eu colei), PODE EXISTIR (com o teste para descobrir) ou NÃO EXISTE.\n2. Para as que existem: de quem é a cópia, prazo e quem a esvazia. Se não houver quem esvazie, escreva SÓ VENCE.\n3. Some os prazos no pior caso: quantos segundos entre a gravação e a última pessoa ver?\n4. Aponte a parada em que a resposta de uma pessoa poderia chegar a outra e descreva o teste com duas contas.\n\nNão recomende acrescentar cache. Se algum puder sair sem ninguém notar, diga qual.",
    },
    challenge:
      "Desenhe o mapa de três dados da lavanderia: situação das máquinas, minhas reservas e regras do prédio. Ajuste os cabeçalhos e o cache do framework de acordo com o mapa. Prove com a aba de rede: um 304, uma resposta que não foi guardada e um arquivo com resumo no nome vindo do disco. Depois tente ver o dado da Ana como Leo por quatro caminhos, inclusive o botão voltar depois de sair. Entregue o mapa, as provas e o atraso máximo calculado para cada dado.",
    mastery: [
      "Nomeia todas as cópias de um dado e quem esvazia cada uma.",
      "Lê os cabeçalhos de uma resposta e prevê se o próximo pedido vai à rede.",
      "Separa o que pode ser de todos do que é de uma pessoa, e prova com duas contas.",
      "Calcula o atraso máximo entre a gravação e a última tela.",
    ],
    selfCheck: [
      {
        question:
          "Qual é a diferença prática entre `no-cache` e `no-store` na página de cobranças?",
        answer:
          "Com `no-cache`, o navegador guarda a página e pergunta ao servidor antes de reutilizar. A cópia existe no aparelho, e o botão voltar pode mostrá-la sem perguntar. Com `no-store`, ele é instruído a não guardar. Para um computador dividido e um dado de uma pessoa, a segunda é a escolha. Para a lista de máquinas, `no-cache` com `ETag` poupa rede sem risco.",
      },
      {
        question:
          "A função `minhasReservas()` usa cache e lê a pessoa de uma variável global do módulo. O que pode acontecer?",
        answer:
          "A primeira pessoa a chamar preenche a cópia, e as seguintes recebem a lista dela. A chave é formada pelos argumentos, e aqui não há nenhum: para o cache, todas as chamadas são iguais. A pessoa precisa entrar como argumento, vinda da sessão conferida. Neste caso, também vale perguntar se guardar compensa, já que cada cópia serve a uma pessoa só.",
      },
    ],
  }),

  defineTopic("fs-invalidar-ao-gravar", {
    summary:
      "Ligar cada gravação às cópias que ela torna falsas: quem gravou vê na hora, quem só olha pode esperar um pouco, e a ordem entre confirmar e avisar não pode ser trocada.",
    why: "O zelador marca a máquina 3 como consertada, a tela volta para a lista e lá está ela, parada. Ele marca de novo. A gravação funcionou; a lista é que veio da cópia. Quem gravou é a única pessoa que sabe exatamente o que deveria estar vendo, e é a que mais desconfia quando não vê. Já o vizinho que só passou os olhos aceita dez segundos de atraso. Tratar os dois do mesmo jeito custa caro ou engana alguém.",
    subtopics: [
      {
        id: "fs-invalidar-ao-gravar--lista-do-que-envelhece",
        text: "Para cada gravação, a lista do que ela envelhece: consertar a máquina 3 afeta a lista do prédio, a página da máquina, a contagem de livres no topo e o resumo do síndico; escreva essa lista ao lado da ação, porque quem cria a quinta tela precisa encontrá-la",
      },
      {
        id: "fs-invalidar-ao-gravar--duas-plateias",
        text: "Duas plateias, dois tratamentos: no Next.js, `updateTag` numa ação faz a próxima leitura esperar o dado novo, para quem gravou; `revalidateTag(marca, 'max')` serve o antigo enquanto busca o novo por trás, para quem só olha; escolher o segundo por engano devolve ao zelador a máquina parada",
      },
      {
        id: "fs-invalidar-ao-gravar--depois-de-confirmar",
        text: "Só depois do `COMMIT`: invalidar dentro da transação abre um instante em que outra pessoa lê o valor antigo e o guarda de novo, agora sem ninguém para avisar; reproduzimos isso, e a tela ficou dizendo “livre” com o banco em “ocupada” até o cache vencer",
      },
      {
        id: "fs-invalidar-ao-gravar--leitor-lento",
        text: "O leitor lento: alguém leu antes da gravação e só terminou de guardar depois da invalidação, e a cópia velha volta; acontece mesmo com a ordem certa, por isso todo dado guardado também tem prazo, que vira o pior caso, ou leva a versão para que a mais velha perca",
      },
      {
        id: "fs-invalidar-ao-gravar--nome-da-marca",
        text: "O nome da marca vem de uma função só, como `marcaMaquinas(predioId)`, importada pela leitura e pela gravação: escrita à mão em dois lugares, um espaço ou uma maiúscula a mais e a invalidação não acha nada, sem erro nenhum; a comparação diferencia maiúsculas",
      },
      {
        id: "fs-invalidar-ao-gravar--tamanho-da-marca",
        text: "Tamanho da marca: `maquinas` derruba a cópia de todos os prédios a cada clique, e uma marca por linha obriga a lembrar de dez; por prédio e assunto costuma equilibrar, com uma marca extra para a página de um item, se ela existir",
      },
      {
        id: "fs-invalidar-ao-gravar--mudanca-sem-tela",
        text: "Mudança que não passou pela tela: tarefa noturna, aviso de pagamento, correção feita direto no banco; `updateTag` só funciona dentro de ação, então rota e tarefa usam `revalidateTag` com `{ expire: 0 }`, e o conserto manual precisa de um botão ou comando que faça o mesmo",
      },
      {
        id: "fs-invalidar-ao-gravar--medir-o-atraso",
        text: "Meça o atraso em vez de supor: grave a hora da mudança no próprio dado, mostre-a no rodapé da lista em ambiente de teste e compare com o relógio do servidor em duas janelas; o número serve para decidir se é preciso o aviso ao vivo do próximo tópico",
      },
    ],
    tools: [
      "`cacheTag`, `updateTag` e `revalidateTag`, do Next.js 16",
      "Módulo único com as funções que montam as marcas",
      "Duas janelas: a de quem grava e a de quem olha",
      "Roteiro que grava e lê em paralelo, para provocar a corrida",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: renovar dados guardados",
        url: "https://nextjs.org/docs/app/getting-started/revalidating",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: updateTag",
        url: "https://nextjs.org/docs/app/api-reference/functions/updateTag",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: revalidateTag",
        url: "https://nextjs.org/docs/app/api-reference/functions/revalidateTag",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TanStack Query: invalidar buscas",
        url: "https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente enxerga bem uma ação e mal o conjunto. Dê a ele a matriz de gravações e leituras e peça que preencha os cruzamentos, em vez de perguntar por uma tela. Exija a versão do Next.js em toda resposta: a forma de um argumento só de `revalidateTag` está em desuso, e ainda aparece muito em exemplos.",
      prompt:
        "Monte comigo a matriz de quem envelhece quem.\n\nLeituras guardadas em cache (nome da função, marca, prazo):\n[ex.: listarMaquinas(predio) | maquinas:{predio} | 1 min]\nGravações (nome, o que muda no banco, de onde é chamada: ação, rota, tarefa, à mão):\n[ex.: marcarConsertada | maquina.situacao | ação]\nVersão do framework: [ex.: Next.js 16]\n\n1. Desenhe a tabela com as gravações nas linhas e as leituras nas colunas. Em cada célula: NA HORA, LOGO DEPOIS ou NÃO AFETA.\n2. Marque com FALTA cada célula em que a minha gravação de hoje não faz o que a tabela pede. Cite a linha do código que eu colar.\n3. Confira a ordem dentro de cada gravação: confirmar a transação, invalidar, redirecionar. Aponte as trocadas e descreva o que a pessoa vê.\n4. Para as gravações que não são ação, diga qual função do framework é permitida ali e com qual argumento, com o endereço da página oficial.\n5. Escolha a célula mais perigosa e escreva o roteiro com duas janelas que prova a falha.\n\nCódigo das gravações:\n[cole]",
    },
    challenge:
      "Coloque cache nas três leituras mais usadas da lavanderia, com marcas vindas de um módulo só. Escreva a matriz de gravações e leituras. Depois quebre de propósito: invalide antes do `COMMIT` e capture a tela presa no valor antigo; use `revalidateTag` onde cabia `updateTag` e grave a reação de quem marcou; mude a máquina direto no banco e veja quanto tempo leva. Conserte os três. Entregue a matriz, as capturas e o atraso medido para quem grava e para quem olha.",
    mastery: [
      "Lista de memória o que cada gravação torna falso e confere com o código.",
      "Escolhe entre mostrar na hora e logo depois pensando em quem está olhando.",
      "Reproduz a cópia velha que volta por invalidar cedo demais.",
      "Cobre a mudança que veio de tarefa, webhook ou correção manual.",
    ],
    selfCheck: [
      {
        question:
          "Você invalida depois do `COMMIT` e, uma vez por semana, alguém vê dado velho por um minuto. É defeito?",
        answer:
          "Provavelmente é o leitor lento: uma leitura começou antes da gravação e guardou o resultado depois da sua invalidação. A janela é pequena, mas existe. O prazo de um minuto está fazendo o trabalho dele, que é limitar o estrago. Se um minuto for demais para este dado, guarde a versão junto e recuse sobrescrever uma mais nova, ou não guarde esse dado.",
      },
      {
        question: "Por que não chamar `revalidatePath('/')` em toda gravação e encerrar o assunto?",
        answer:
          "Porque o caminho é o da tela onde você pensou, e o dado aparece em outras. A página do síndico em outro endereço continua velha, e a inicial é refeita sem necessidade. A marca acompanha o dado onde quer que ele seja mostrado. O caminho serve quando uma página só depende da mudança e não vale criar uma marca.",
      },
    ],
  }),

  defineTopic("fs-dado-vivo-na-tela", {
    summary:
      "Quando a própria tela precisa buscar de novo: chave que diz tudo de que o dado depende, prazo de validade, renovação ao voltar para a aba e o cuidado de não pedir o que ninguém está vendo.",
    why: "O painel da lavanderia fica aberto o dia inteiro na portaria. O servidor desenhou a página às 8h, e às 15h ela continua mostrando as 8h. Para uma tela que se abre e se fecha, buscar no servidor basta. Para a que fica aberta, alguém precisa renovar. Um `setInterval` resolve na segunda-feira; na sexta há doze abas esquecidas pedindo a lista a cada dois segundos, e uma delas ainda mostra o prédio de onde a pessoa já saiu.",
    subtopics: [
      {
        id: "fs-dado-vivo-na-tela--precisa-mesmo",
        text: "Decida se precisa: a tela fica aberta, o dado muda pelas mãos de outros e ver velho causa um erro? Se faltar uma dessas três, deixe a página do servidor cuidar; cada busca pela tela cria mais uma cópia, com prazo e chave próprios",
      },
      {
        id: "fs-dado-vivo-na-tela--chave",
        text: "A chave descreve tudo de que a resposta depende: `['reservas', predio, { dia, maquina }]`; esqueceu o prédio, e a troca de prédio mostra por um instante, ou por minutos, a lista do outro; do geral para o particular, a chave também permite invalidar por começo",
      },
      {
        id: "fs-dado-vivo-na-tela--validade",
        text: "Validade: no TanStack Query, `staleTime` é zero por padrão, então todo componente que aparece dispara uma busca por trás; defina por dado (regras do prédio, uma hora; máquinas, dez segundos) e não confunda com `gcTime`, que diz quando jogar fora a cópia sem uso",
      },
      {
        id: "fs-dado-vivo-na-tela--gatilhos",
        text: "Os gatilhos de renovação: voltar para a aba, recuperar a rede e intervalo; o primeiro resolve a maior parte do incômodo sem custo parado; no intervalo, espalhe as abas com um atraso sorteado, para que as doze não batam no servidor no mesmo segundo",
      },
      {
        id: "fs-dado-vivo-na-tela--comecar-cheio",
        text: "Comece cheio: o servidor manda o primeiro resultado junto da página e a biblioteca assume dali, com a mesma chave e o mesmo formato; sem isso a pessoa vê a lista pronta sumir e virar “carregando” quando o JavaScript chega",
      },
      {
        id: "fs-dado-vivo-na-tela--nao-copiar",
        text: "Não copie para outro estado: `useState(dados)` congela a primeira versão, e a renovação passa a acontecer num lugar que ninguém mostra; calcule o que precisar durante o desenho e guarde em estado só o que é da pessoa, como o filtro ou o texto que ela digita",
      },
      {
        id: "fs-dado-vivo-na-tela--duas-invalidacoes",
        text: "Duas invalidações por gravação: a ação renova a cópia do servidor e a tela invalida a chave no navegador, nesta ordem; ao contrário, a nova busca volta com a cópia velha do servidor e parece que nada funcionou",
      },
      {
        id: "fs-dado-vivo-na-tela--parar",
        text: "Saber parar e dizer a idade: o intervalo do TanStack Query descansa com a aba em segundo plano por padrão, um 401 interrompe as buscas e leva ao login, e um 429 ou 503 pede espera maior; quando a renovação falhar, mantenha o último resultado com “atualizado às 15h02”, em vez de trocá-lo por uma tela de erro",
      },
    ],
    tools: [
      "TanStack Query com o painel de desenvolvimento",
      "`HydrationBoundary`, para o primeiro resultado vindo do servidor",
      "Aba Network filtrada pela rota, com o tempo entre pedidos",
      "Contador de pedidos por minuto no registro do servidor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TanStack Query: padrões importantes",
        url: "https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults",
        free: true,
        lang: "en",
        note: "Leia antes da primeira linha: os padrões surpreendem.",
      },
      {
        kind: "documentacao",
        title: "TanStack Query: visão geral",
        url: "https://tanstack.com/query/latest/docs/framework/react/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TanStack Query: perguntar de tempo em tempo",
        url: "https://tanstack.com/query/latest/docs/framework/react/guides/polling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: buscar dados no navegador",
        url: "https://nextjs.org/docs/app/guides/client-side-data-fetching",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça primeiro o custo: quantos pedidos por minuto a sua escolha produz com o número de abas que você imagina. Essa conta muda mais decisões que qualquer exemplo de código. Depois use o assistente para revisar as chaves, dando a ele os parâmetros da função de busca, e procure o que está num lugar e falta no outro.",
      prompt:
        "Tenho uma tela que fica aberta e quero que ela se mantenha em dia sem castigar o servidor.\n\nTela: [ex.: painel da portaria com as máquinas e a fila]\nQuantas abas ao mesmo tempo no pior dia: [n]\nDados mostrados, com a rota de cada um e de quanto em quanto tempo mudam de verdade: [liste]\nChaves e opções atuais:\n[cole os useQuery, sem token nem dado pessoal]\n\nFaça nesta ordem:\na) Para cada dado, diga se a tela precisa mesmo buscar sozinha ou se a página do servidor basta. Defenda em uma frase.\nb) Compare a chave com os argumentos da função de busca. Liste o que a função usa e a chave não tem, e conte o que a pessoa veria por causa disso.\nc) Calcule os pedidos por minuto no pior dia, com a conta escrita. Refaça com a aba escondida e com renovação só ao voltar para a aba.\nd) Diga o que acontece hoje em três situações: sessão vencida com a aba aberta, servidor respondendo 503, troca de prédio.\ne) Proponha validade e intervalo por dado e o que você sacrificou em cada escolha.\n\nNão ofereça tempo real por conexão aberta agora: quero esgotar o simples primeiro.",
    },
    challenge:
      "Monte o painel da portaria com máquinas e fila, começando com o dado que veio do servidor. Abra dez abas e meça os pedidos por minuto em três versões: tudo no padrão, validade ajustada e intervalo só com a aba visível. Troque de prédio com a rede lenta e prove que nenhum nome do prédio anterior aparece. Deixe a sessão vencer e derrube o servidor por um minuto. Entregue a tabela das medidas e o que a tela mostrou em cada falha.",
    mastery: [
      "Justifica por que um dado precisa, ou não precisa, ser renovado pela tela.",
      "Escreve chaves que mudam quando muda qualquer coisa que altera a resposta.",
      "Calcula a carga de uma escolha de intervalo antes de publicar.",
      "Mantém o último resultado visível, com a hora, quando a renovação falha.",
    ],
    selfCheck: [
      {
        question:
          "Você troca o filtro de dia e a lista continua a mesma até recarregar. Onde procurar primeiro?",
        answer:
          "Na chave. Se o dia entra na função de busca mas não na chave, a biblioteca entende que é a mesma pergunta e devolve a resposta guardada. O segundo suspeito é um `useState` que recebeu os dados na primeira vez e nunca mais mudou. Nos dois casos a rede está inocente, e a aba Network mostra isso: não houve pedido novo.",
      },
      {
        question:
          "Dez segundos de intervalo com doze abas abertas: quantos pedidos por minuto, e o que reduz sem piorar a tela?",
        answer:
          "Cada aba faz seis por minuto, e doze fazem 72 por dado mostrado. Parar nas abas escondidas derruba boa parte disso, porque cada pessoa olha uma aba de cada vez. Depois vem juntar dois dados que mudam juntos numa rota só, e responder 304 quando nada mudou. Só então vale pensar em o servidor avisar.",
      },
    ],
  }),

  defineTopic("fs-servidor-que-avisa", {
    summary:
      "Inverter a conversa: em vez de a tela perguntar toda hora, o servidor avisa que algo mudou, por uma conexão de mão única que começa na transação do banco e termina na aba aberta.",
    why: "A máquina terminou e há três pessoas na fila. Perguntando a cada dez segundos, quem está na frente pode saber por último. O servidor já sabe do fim no instante em que gravou; falta um caminho para contar. Os eventos em mão única (SSE) fazem isso com uma resposta HTTP comum que não termina. O trabalho está em volta dela: quem pode ouvir o quê, o que acontece com o aviso dado enquanto o celular estava no elevador e o proxy que guarda tudo e entrega de uma vez.",
    subtopics: [
      {
        id: "fs-servidor-que-avisa--perguntar-ainda-serve",
        text: "Perguntar de tempo em tempo ainda serve quando dez segundos de atraso não mudam a decisão de ninguém: não segura conexão, atravessa qualquer rede e se recupera sozinho; troque quando o atraso causa briga na fila ou quando a maioria das respostas é “nada mudou”",
      },
      {
        id: "fs-servidor-que-avisa--formato",
        text: "O formato cabe na mão: resposta com `Content-Type: text/event-stream`, linhas `id:`, `event:` e `data:` e uma linha vazia no fim de cada evento; sem essa linha vazia, nada chega ao código da tela, e é aí que a primeira tentativa costuma emperrar",
      },
      {
        id: "fs-servidor-que-avisa--do-banco-ao-servidor",
        text: "Do banco ao servidor: `NOTIFY` (ou `pg_notify`) dentro da transação só é entregue se ela confirmar, e avisos iguais na mesma transação viram um; quem ouve com `LISTEN` precisa de uma conexão só sua, fora do grupo, e perde o que foi dito enquanto estava caído",
      },
      {
        id: "fs-servidor-que-avisa--aviso-nao-dado",
        text: "Mande o aviso, não o dado: “mudou: máquinas do bloco A” cabe com folga no limite do `NOTIFY` (menos de 8000 bytes na configuração padrão), não vaza conteúdo e faz a tela buscar pela rota de sempre, que já confere a permissão e já tem a chave certa",
      },
      {
        id: "fs-servidor-que-avisa--permissao-por-canal",
        text: "Permissão por canal: a conexão abre com o cookie, e o servidor decide quais prédios aquela pessoa ouve, sem aceitar a lista que veio no endereço; confira de novo de tempos em tempos e feche quando a sessão cair, porque a conexão pode durar mais que o direito",
      },
      {
        id: "fs-servidor-que-avisa--numero-e-retomada",
        text: "Número e retomada: com `id:`, o navegador reconecta sozinho e manda `Last-Event-ID`; só que o número pode enganar, já que a transação 6 pode confirmar depois da 7, e quem já leu a 7 nunca verá a 6; ao reconectar, o caminho seguro é buscar o estado inteiro",
      },
      {
        id: "fs-servidor-que-avisa--proxy-que-segura",
        text: "O proxy que segura: compressão e acúmulo entregam os eventos em bloco, minutos depois; desligue o acúmulo nessa rota (no nginx, o cabeçalho `X-Accel-Buffering: no`), mande um comentário `:` a cada 15 segundos, como sugere a especificação, e teste no caminho real, não só no localhost",
      },
      {
        id: "fs-servidor-que-avisa--limite-de-abas",
        text: "O limite de abas: em HTTP/1.1 o navegador abre no máximo 6 conexões por domínio, somando as abas, e a sétima trava até as páginas comuns; em HTTP/2 o limite é negociado e bem maior; feche a conexão com a aba escondida e reabra na volta",
      },
      {
        id: "fs-servidor-que-avisa--mais-de-um-servidor",
        text: "Mais de um servidor: a gravação cai no primeiro e a aba está ligada ao segundo; com `NOTIFY`, todos ouvem o mesmo banco e cada um repassa às suas abas; ao publicar versão nova, as conexões caem juntas, e o `retry:` com valor diferente por conexão espalha a volta",
      },
    ],
    tools: [
      "`EventSource`, no navegador",
      "`LISTEN` e `pg_notify`, com um cliente `pg` dedicado",
      "`curl.exe -N` no Windows, ou `curl -N` nos outros sistemas, para ver os eventos crus",
      "Coluna EventStream da aba Network do Chrome",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: usar eventos do servidor",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "HTML: eventos enviados pelo servidor",
        url: "https://html.spec.whatwg.org/multipage/server-sent-events.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: NOTIFY",
        url: "https://www.postgresql.org/docs/current/sql-notify.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: LISTEN",
        url: "https://www.postgresql.org/docs/current/sql-listen.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O exemplo pronto costuma funcionar na primeira aba e no localhost. Leve ao assistente os casos que o exemplo não mostra: queda, segunda instância, proxy, sessão revogada. Peça que ele descreva o que cada peça sabe em cada instante; quando a resposta depender de “o evento sempre chega”, você achou a falha.",
      prompt:
        "Revise o caminho de um aviso, da transação até a aba, supondo que qualquer trecho pode cair.\n\nPeças: PostgreSQL, [n] instâncias do servidor, proxy [qual], navegador.\nO que o aviso diz: [ex.: mudou: maquinas, predio 1]\nCódigo da gravação, do ouvinte e da rota de eventos:\n[cole]\n\nSimule cinco quedas, cada uma em linha do tempo com o que cada peça sabe:\n1. o celular perde a rede por 40 segundos e duas gravações acontecem nesse meio;\n2. a conexão que faz LISTEN cai e volta;\n3. duas transações confirmam em ordem diferente da ordem dos números;\n4. publico uma versão nova e todas as abas reconectam;\n5. a sessão é revogada com a conexão aberta.\n\nPara cada uma: a tela termina certa? Se sim, por qual mecanismo; se não, qual a menor mudança. Trate como errada qualquer solução que suponha entrega garantida.\n\nNo fim, liste o que o aviso revela a quem não deveria ouvir e o que eu devo medir para saber quantas conexões estão abertas.",
    },
    challenge:
      "Ligue a gravação da situação da máquina à tela da portaria por eventos em mão única. Mostre os eventos crus no terminal. Depois quebre: desfaça a transação e prove que nada foi avisado; corte a rede por um minuto com duas gravações no meio; suba uma segunda instância em outra porta e grave por uma com a tela ligada à outra; revogue a sessão com a aba aberta; e abra sete abas em HTTP/1.1. Entregue o que a tela mostrou em cada caso e a regra que garante o estado certo no fim.",
    mastery: [
      "Mostra um aviso que nasce na transação e morre se ela for desfeita.",
      "Recupera a tela depois de uma queda sem confiar na entrega de cada evento.",
      "Impede que alguém ouça o canal de outro prédio.",
      "Faz duas instâncias avisarem as abas uma da outra.",
    ],
    selfCheck: [
      {
        question:
          "Por que mandar só “mudou” e obrigar a tela a fazer outro pedido, se o dado já está na mão?",
        answer:
          "Porque o aviso vai para muita gente e o dado tem dono. Montar uma versão por ouvinte repetiria a regra de permissão num lugar novo. Além disso, o aviso repetido, atrasado ou fora de ordem não causa dano: a tela busca o estado atual e fica certa. O custo é um pedido a mais, que pode ser juntado quando chegam vários avisos no mesmo segundo.",
      },
      {
        question:
          "Você guarda os avisos numa tabela e retoma pelo último id. Ainda assim, um aviso some de vez em quando. Como?",
        answer:
          "O id é distribuído na ordem em que as transações pedem, e a confirmação acontece em outra ordem. A 7 confirma, a tela lê até 7, e então a 6 aparece no banco, abaixo da marca. Reproduzimos isso com duas conexões. Como o aviso só diz que algo mudou, resolva buscando o estado inteiro na volta, e não a lista de avisos perdidos.",
      },
      {
        question:
          "Funciona na sua máquina e, no servidor, os eventos chegam todos juntos depois de um minuto. O que houve?",
        answer:
          "Alguém no caminho está acumulando a resposta para entregar em blocos ou comprimir melhor. O código está certo; o meio do caminho supõe que toda resposta termina. Desligue o acúmulo e a compressão para essa rota no proxy e repita o teste com `curl -N` por fora e por dentro da rede, para achar qual peça segura.",
      },
    ],
  }),

  defineTopic("fs-sala-nos-dois-sentidos", {
    summary:
      "Conversa de mão dupla com WebSocket: quando ela compensa, como abrir com sessão e origem conferidas, saber quem está presente e não perder mensagem na reconexão.",
    why: "O zelador quer combinar pela tela da lavanderia quem desce primeiro, e os moradores querem ver quem está ali agora. Aviso em mão única não basta: os dois lados falam, várias vezes por minuto. O WebSocket mantém um canal aberto e, junto com ele, um punhado de coisas que o HTTP resolvia sem você notar: identidade a cada pedido, limite de tamanho, código de resposta, nova tentativa. A partir daqui, tudo isso é seu.",
    subtopics: [
      {
        id: "fs-sala-nos-dois-sentidos--quando-compensa",
        text: "Quando a mão dupla compensa: conversa, digitação ao vivo, posição que muda várias vezes por segundo; para “alguém entrou na fila”, evento em mão única com `POST` comum resolve e mantém permissão, registro e cache no lugar de sempre",
      },
      {
        id: "fs-sala-nos-dois-sentidos--abrir-conferindo",
        text: "Abrir conferindo, antes de aceitar: uma página de outro endereço pode pedir a conexão, as regras de CORS não valem aqui e `SameSite` não cobre um subdomínio seu tomado por alguém; no evento `upgrade`, compare `Origin` com a lista, troque o cookie pela pessoa e confira o vínculo com a sala, recusando com 403, 401 ou 404",
      },
      {
        id: "fs-sala-nos-dois-sentidos--sessao-que-termina",
        text: "A conexão sobrevive à sessão: quem saiu, perdeu o papel ou foi tirado do prédio continua ligado até alguém fechar; guarde de cada conexão a sessão, a pessoa e o prédio; feche ao revogar a sessão e ao apagar o vínculo, avisando o processo dos canais pelo banco, já que a revogação acontece em outro; e confira tudo de novo a cada poucos minutos, porque prazo vencido não avisa e quem só lê não manda mensagem",
      },
      {
        id: "fs-sala-nos-dois-sentidos--mensagem-e-entrada",
        text: "Cada mensagem é uma entrada de servidor: passe pelo esquema, limite o tamanho (`maxPayload`, na biblioteca `ws`; acima dele a conexão fecha com o código 1009, mas só se cada conexão tiver um ouvinte de `error`: sem ele, uma mensagem grande encerra o processo e derruba todo mundo), limite quantas por segundo e nunca confie no nome de quem fala escrito dentro dela",
      },
      {
        id: "fs-sala-nos-dois-sentidos--gravar-antes-de-repassar",
        text: "Grave antes de repassar: se a sala recebe e o banco recusa, metade leu uma frase que não existe; a ordem é conferir, numerar, gravar, repassar e confirmar a quem mandou, e a tela mostra “enviando” até a confirmação chegar",
      },
      {
        id: "fs-sala-nos-dois-sentidos--numero-e-confirmacao",
        text: "Número da sala e chave de quem envia: o cliente guarda a mensagem até ouvir a confirmação e a reenvia com a mesma chave depois da queda, para não duplicar; ao voltar, pede o que veio depois do último número recebido, lido da tabela e não da memória do processo; para nenhum ficar para trás, o número sai de um contador da própria sala, na transação que grava (`UPDATE sala SET ultimo = ultimo + 1 ... RETURNING ultimo`), que faz uma mensagem esperar a outra; com sequência comum, a 6 pode confirmar depois da 7",
      },
      {
        id: "fs-sala-nos-dois-sentidos--presenca-com-prazo",
        text: "Presença com prazo: quem entra no elevador não avisa que saiu; o servidor manda um ping, espera a resposta e, sem ela, marca a ausência; a pessoa com duas abas só sai da lista quando a última fecha, e o texto certo é “visto às 15h02”, não “online”",
      },
      {
        id: "fs-sala-nos-dois-sentidos--voltar-e-escalar",
        text: "Reconexão com espera sorteada, que dobra até um teto (1, 2, 4, 8 até 30 segundos), para o prédio inteiro não voltar no mesmo instante; o processo dos canais fica separado do que serve páginas, e com dois deles a mensagem passa pelo banco ou por um intermediário até chegar às outras conexões",
      },
    ],
    tools: [
      "Biblioteca `ws`, do lado do servidor, com `noServer` e `maxPayload`",
      "`WebSocket`, no navegador",
      "Coluna Messages da aba Network do DevTools",
      "Esquema Zod para cada tipo de mensagem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: WebSockets API",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança com WebSocket",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 6455: o protocolo WebSocket",
        url: "https://www.rfc-editor.org/rfc/rfc6455.html",
        free: true,
        lang: "en",
        note: "Seções 5.5 (ping e pong), 7.4 (códigos de fechamento) e 10.2 (origem).",
      },
    ],
    ai: {
      strategy:
        "Antes do código, faça o assistente defender que você não precisa disto. Se ele não conseguir resolver o seu caso com eventos em mão única, você tem um bom motivo escrito. Depois use-o para gerar sequências de mensagens fora do comum: repetidas, enormes, de uma sala alheia, enviadas no meio da queda.",
      prompt:
        "Desafie a minha escolha de WebSocket e, se ela sobreviver, desafie o meu protocolo.\n\nO que os dois lados dizem e com que frequência: [descreva]\nPessoas por sala e salas ao mesmo tempo: [n e n]\n\nFase 1. Tente resolver com POST comum e eventos em mão única. Mostre exatamente o que ficaria pior para a pessoa. Se nada ficar visivelmente pior, diga isso e pare.\n\nFase 2, só se eu confirmar. Este é o meu protocolo, com os tipos de mensagem e o que o servidor faz com cada um:\n[cole os esquemas e a ordem dos passos]\nPercorra:\n- a mesma mensagem chega duas vezes, com a queda antes da confirmação;\n- o servidor reinicia com três mensagens gravadas e não repassadas;\n- uma pessoa abre duas abas e fecha uma;\n- alguém é tirado do prédio enquanto digita;\n- uma página de outro site tenta abrir o canal com o cookie da vítima.\nEm cada caso, escreva o que cada tela mostra segundo o meu protocolo atual e se isso é verdade.\n\nNão escreva código. Quero as contradições, em ordem de gravidade.",
    },
    challenge:
      "Construa a sala da lavanderia do prédio com conversa e presença. Prove as recusas na abertura: outra origem, sem sessão e sala do prédio vizinho. Mande uma mensagem acima do limite e uma com o nome de outra pessoa. Derrube o servidor no meio de um envio e mostre a mensagem aparecendo uma vez só. Tire uma pessoa do prédio e vença a sessão de outra, com a sala aberta, e prove que as duas param de receber. Tire a rede de um celular e meça em quantos segundos ele some da lista. Entregue as provas, a tabela de tipos de mensagem e um parágrafo dizendo o que você faria sem WebSocket.",
    mastery: [
      "Argumenta contra o WebSocket no próprio caso e só o usa se perder.",
      "Recusa a abertura vinda de outra origem com um teste.",
      "Entrega a mensagem uma vez só depois de queda e reenvio.",
      "Mostra presença que se corrige sozinha quando alguém some.",
    ],
    selfCheck: [
      {
        question:
          "O endereço do canal só aparece na página de quem entrou no sistema. Por que conferir a origem?",
        answer:
          "Porque o endereço não é segredo, e o navegador colabora com o atacante. Uma página qualquer, aberta pela Ana, pode pedir a conexão com o seu servidor, e o cookie dela pode ir junto, conforme o `SameSite` e o endereço de onde a página veio. Sem a conferência, aquela página lê e escreve na sala como se fosse a Ana. Diferente do `fetch`, aqui o navegador não bloqueia a leitura por você.",
      },
      {
        question:
          "A lista mostra o Leo presente meia hora depois de ele descer. Qual é a causa provável?",
        answer:
          "A conexão caiu sem despedida, por falta de rede ou bateria, e o servidor continua achando que ela vive, porque ninguém falou nada. Só o silêncio com prazo resolve: mande ping, marque quem não respondeu e feche. O prazo é escolha sua entre mostrar gente que já foi e tirar da lista quem passou por um túnel.",
      },
    ],
  }),

  defineTopic("fs-rede-que-cai", {
    summary:
      "O que a tela faz sem rede: página que abre, ação guardada para enviar depois com a mesma chave, conflito tratado na volta e honestidade sobre o que ainda não chegou ao servidor.",
    why: "A lavanderia fica no subsolo, e no subsolo não há sinal. O zelador fotografa o painel com defeito, marca a máquina como parada, vê a tela confirmar e sobe. Se o pedido se perdeu, o próximo morador desce com o cesto à toa. Guardar a ação e enviar na volta parece simples até a pergunta seguinte: o que acontece se, nesses vinte minutos, outra pessoa mexeu na mesma máquina? Trabalhar sem rede é adiar a conversa com o banco, e não dispensá-la.",
    subtopics: [
      {
        id: "fs-rede-que-cai--o-que-faz-sentido",
        text: "Separe por ação: ver as regras e a última lista funciona sem rede, marcar defeito pode esperar na fila, e reservar horário precisa ser recusado com uma frase clara, porque sem o banco ninguém sabe se a vaga existe; prometer uma reserva pendente é criar duas pessoas na mesma máquina",
      },
      {
        id: "fs-rede-que-cai--casca-guardada",
        text: "A casca da página: um service worker, código que fica entre a página e a rede, guarda o HTML básico, o estilo e os scripts, e responde quando a rede não vem; ele só funciona em HTTPS ou localhost e intercepta todos os pedidos do seu alcance, então comece por poucas rotas",
      },
      {
        id: "fs-rede-que-cai--fila-local",
        text: "Fila no IndexedDB, com a chave da intenção criada junto da ação: guarde primeiro, envie depois e só apague da fila quando a resposta chegar; se a resposta se perder, o reenvio leva a mesma chave e o servidor devolve o que já fez, em vez de abrir dois chamados",
      },
      {
        id: "fs-rede-que-cai--ordem-e-reenvio",
        text: "Ordem, reenvio e conflito: esvazie um por vez, na ordem em que foi feito; falha de rede ou 5xx para e tenta depois, 401 para a fila até a pessoa entrar de novo, 429 espera o prazo pedido e as outras recusas 4xx saem da frente e esperam a decisão da pessoa, senão prendem todas as outras; envie a versão que a tela tinha, para o aviso velho não derrubar o conserto feito nesse meio",
      },
      {
        id: "fs-rede-que-cai--mostrar-pendente",
        text: "Mostre o pendente onde a pessoa olha: “1 aviso esperando sinal”, com a lista e a opção de desistir; `navigator.onLine` só diz que existe uma rede, não que ela leva a algum lugar, então a verdade é o último pedido que deu certo",
      },
      {
        id: "fs-rede-que-cai--aparelho-dividido",
        text: "O que não guardar: no tablet da portaria, lista de moradores e cobranças ficariam legíveis para o próximo turno; ligue o que foi guardado à conta, apague ao sair, avise se houver algo na fila antes de apagar e deixe fora do cache toda resposta marcada como `no-store`",
      },
      {
        id: "fs-rede-que-cai--versao-nova",
        text: "Versão nova da casca: o service worker novo é instalado e espera até que nenhuma aba use o antigo, então há gente com tela de ontem falando com o servidor de hoje; avise “há uma versão nova”, deixe a pessoa escolher a hora e mantenha pronto um que se desregistra, para o dia em que o cache prender todos",
      },
      {
        id: "fs-rede-que-cai--testar-cortando",
        text: "Teste cortando de verdade: modo offline do DevTools, modo avião no celular, rede que conecta e não responde, aba fechada com a fila cheia e volta no meio do envio; o armazenamento do navegador é, por padrão, no melhor esforço, então nada que só exista ali pode ser chamado de salvo",
      },
    ],
    tools: [
      "Aba Application do DevTools: Service Workers, Cache Storage e IndexedDB",
      "Modo offline e perfis lentos da aba Network",
      "Tabela de chaves de intenção no servidor",
      "Celular de verdade em modo avião",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: usar service workers",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: usar IndexedDB",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: suporte sem conexão",
        url: "https://nextjs.org/docs/app/guides/offline-support",
        free: true,
        lang: "en",
        note: "Recurso experimental: cobre navegação e ações com a página já aberta, não o recarregamento sem rede.",
      },
      {
        kind: "documentacao",
        title: "MDN: navigator.onLine e os seus limites",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: limites e descarte do armazenamento",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Este tópico tem mais decisão que código. Use o assistente como mestre de jogo: ele inventa o que aconteceu no prédio enquanto o celular estava sem rede, e você responde o que a tela deve dizer. Service worker copiado sem entender prende gente numa versão antiga; peça sempre o jeito de desligar antes do jeito de ligar.",
      prompt:
        "Vamos simular vinte minutos sem sinal no subsolo de um prédio. Você narra, eu decido.\n\nAções do meu produto que a pessoa pode tentar sem rede: [liste]\nO que eu guardo no aparelho: [liste]\nQuem mais pode mexer nos mesmos registros: [ex.: síndica, outros moradores]\n\nRegras do jogo:\n1. Faça oito rodadas. Em cada uma, diga a hora, a ação que a pessoa fez sem rede e o que aconteceu no servidor nesse meio.\n2. Pergunte: a tela aceita, guarda para depois ou recusa? E o que ela mostra quando a rede volta?\n3. Avalie a minha resposta pelo que o próximo morador vai sofrer, não pela elegância.\n4. Inclua obrigatoriamente: resposta perdida depois de gravada, registro alterado por outra pessoa, sessão vencida na volta, troca de turno no mesmo tablet e versão nova publicada durante a queda.\n5. No fim, monte a tabela: ação | sem rede | na volta | texto da tela, usando só o que eu decidi, e marque as linhas em que eu me contradisse.\n\nNão escreva service worker. Se eu pedir, comece pelo código que o desregistra e limpa os caches.",
    },
    challenge:
      "Faça a tela de aviso de defeito funcionar no subsolo: abre sem rede, aceita três avisos, mostra a fila e envia na volta. Prove quatro casos: resposta perdida não duplica o chamado; aviso recusado pelo servidor não prende os seguintes; aviso velho não derruba o conserto feito nesse meio; e sair da conta com a fila cheia pergunta antes de apagar. Publique uma versão nova com a aba antiga aberta. Entregue a tabela de decisões por ação e as provas feitas num celular em modo avião.",
    mastery: [
      "Recusa sem rede as ações que dependem de disputa e explica o motivo na tela.",
      "Esvazia a fila sem duplicar nem travar no item recusado.",
      "Resolve o conflito pela versão, e não por quem chegou por último.",
      "Desliga o próprio service worker sem pedir nada à pessoa.",
    ],
    selfCheck: [
      {
        question: "O navegador diz que está online e o envio falha. Quem está mentindo?",
        answer:
          "Ninguém. `navigator.onLine` informa que o aparelho está ligado a alguma rede, e o Wi-Fi do subsolo pode existir sem levar à internet. Trate o indicador como uma dica para tentar agora, e o resultado do pedido como a verdade. Um pedido leve ao seu servidor, com prazo curto, responde melhor que qualquer indicador do navegador.",
      },
      {
        question:
          "Por que não aceitar a reserva sem rede e resolver depois, já que a fila cuida do envio?",
        answer:
          "Porque a fila garante que o pedido chegue, não que o horário esteja livre. A pessoa vai agir como quem reservou, e a recusa pode vir uma hora depois, com ela já no subsolo com a roupa. Marcar defeito é diferente: se chegar tarde ou repetido, ninguém fica pior. A pergunta é sempre quanto custa ouvir “não” atrasado.",
      },
    ],
  }),
];
