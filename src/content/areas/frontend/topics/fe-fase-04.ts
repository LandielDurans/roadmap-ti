import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_04: Topic[] = [
  defineTopic("fe-react-fundamentos", {
    summary:
      "O modelo mental do React: componente como função do estado, dados que descem e eventos que sobem, o que dispara uma nova renderização e por que `key` e pureza importam mais do que decorar hooks.",
    why: "Dá para montar tela em React copiando exemplos até o dia em que o campo perde o texto ao reordenar a lista, o contador soma um em vez de três ou a página inteira redesenha a cada letra. Nesses casos, tentativa e erro não resolve. Quem entende o ciclo de renderizar e aplicar prevê o comportamento, lê o código que a IA gerou e aponta o defeito sem precisar executar.",
    subtopics: [
      {
        id: "fe-react-fundamentos--componente-puro",
        text: "Componente é função pura do que recebe: mesmas props e mesmo estado, mesmo resultado; no desenvolvimento, o `StrictMode` chama o componente duas vezes para expor quem altera variável de fora durante a renderização",
      },
      {
        id: "fe-react-fundamentos--jsx-sem-surpresa",
        text: "JSX sem surpresa: tudo entre chaves é expressão, `null` e `false` não aparecem, mas `0` aparece, e por isso `itens.length && <Lista />` mostra um zero na tela vazia; use `itens.length > 0`",
      },
      {
        id: "fe-react-fundamentos--composicao-antes-de-opcao",
        text: "Composição antes de opção: `children` e partes encaixáveis evitam o componente com vinte props; se a prop se chama `mostrarBotaoNoRodape`, provavelmente ela deveria ser conteúdo passado por quem usa",
      },
      {
        id: "fe-react-fundamentos--estado-e-fotografia",
        text: "Estado é uma fotografia da renderização: depois de `setN(n + 1)`, `n` continua o mesmo até a próxima; para somar em cima do valor mais recente use `setN((atual) => atual + 1)`, e várias atualizações do mesmo evento saem juntas",
      },
      {
        id: "fe-react-fundamentos--renderizar-nao-e-pintar",
        text: "Renderizar não é pintar: algo dispara, o React chama os componentes, compara e aplica no DOM só a diferença; pai que renderiza chama os filhos, o que quase sempre é barato e só vira problema quando a medição mostra",
      },
      {
        id: "fe-react-fundamentos--listas-e-key",
        text: "Listas e `key`: a chave diz quem é cada item entre uma renderização e outra; índice como chave troca o texto digitado de linha quando a lista reordena, e mudar a `key` de propósito é o jeito limpo de zerar um formulário",
      },
      {
        id: "fe-react-fundamentos--onde-o-estado-mora",
        text: "Onde o estado mora: no componente mais baixo que cobre todos os que precisam dele; campo controlado quando a tela reage a cada letra, não controlado quando o valor só interessa no envio",
      },
      {
        id: "fe-react-fundamentos--regras-dos-hooks",
        text: "Regras dos hooks: chamados sempre no topo do componente ou de outro hook, nunca em condição ou laço, porque o React os identifica pela ordem; o plugin oficial de lint cobra isso e a lista de dependências; `use` não é hook e pode ficar em condição",
      },
      {
        id: "fe-react-fundamentos--compilador",
        text: "Compilador do React: durante o build, reescreve os componentes para guardar resultados entre renderizações, e dispensa a maior parte de `useMemo`, `useCallback` e `memo`, desde que o código siga as regras; é uma opção a ligar, então confira se o projeto a usa",
      },
    ],
    tools: [
      "React DevTools: árvore de componentes, props, estado e o Profiler",
      "Vite com o modelo `react-ts` para aprender React sem o servidor no meio",
      "`eslint-plugin-react-hooks` ou as regras equivalentes do Biome",
      "Lápis e papel para dividir a tela em componentes antes de codar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: Pensando em React",
        url: "https://pt-br.react.dev/learn/thinking-in-react",
        free: true,
        lang: "pt-BR",
        note: "Comece por aqui: divide uma tela e acha o estado mínimo.",
      },
      {
        kind: "documentacao",
        title: "React: Renderizar e confirmar",
        url: "https://pt-br.react.dev/learn/render-and-commit",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "React: Renderizando listas",
        url: "https://pt-br.react.dev/learn/rendering-lists",
        free: true,
        lang: "pt-BR",
        note: "Regras da `key`, com exercícios.",
      },
      {
        kind: "documentacao",
        title: "React Compiler: introdução",
        url: "https://react.dev/learn/react-compiler/introduction",
        free: true,
        lang: "en",
        note: "O que ele memoriza e quando `useMemo` ainda cabe.",
      },
    ],
    ai: {
      strategy:
        "Desenhe a árvore de componentes e marque o dono de cada estado antes de pedir código. Compare depois com a árvore que a IA propôs e discuta as diferenças. Ao revisar, procure nesta ordem: estado duplicado, `key` por índice, efeito sem motivo e componente que faz três trabalhos.",
      prompt: `Avalie minha decomposição de tela em React. Não escreva o código final: quero defender as decisões.

<tela>
[descreva ou anexe a imagem da tela, com os dados reais que ela mostra]
Ações da pessoa: [liste]
</tela>

<minha_proposta>
Componentes, do maior ao menor: [liste]
Estado e quem é o dono de cada um: [liste]
</minha_proposta>

<tarefa>
1. Para cada estado que listei, responda: ele pode ser calculado a partir de outro dado durante a renderização? Se pode, não é estado.
2. Para cada estado que sobrou: quem lê, quem altera, e qual é o componente mais baixo que cobre os dois?
3. Aponte até 3 componentes que fazem mais de um trabalho e até 3 que são pequenos demais para existir.
4. Diga quais listas precisam de key e qual campo do dado serve. Se nenhum servir, diga.
5. Faça 3 perguntas sobre o produto cuja resposta mudaria a decomposição.
</tarefa>

<regras>
- Se minha proposta for boa num ponto, diga "mantenha" e siga.
- Não sugira biblioteca de estado. Se achar necessária, mostre primeiro a versão sem ela e onde dói.
- Só cite API que esteja na documentação atual do React (react.dev).
</regras>

Pronto quando: cada estado tem dono e motivo, e cada crítica aponta o trecho da minha proposta que ela muda.`,
    },
    challenge:
      "Escolha uma tela real com lista, filtro e formulário, imprima ou desenhe, e contorne os componentes a lápis. Escreva o estado mínimo e o dono de cada um. Implemente com dados fixos e sem nenhum `useEffect`. Depois provoque três defeitos de propósito: `key` por índice com reordenação, contador que soma três vezes no mesmo clique e `0` aparecendo na lista vazia. Entregue o desenho, o código e um parágrafo por defeito explicando a causa pelo modelo do React, não pelo sintoma.",
    mastery: [
      "Prevê quantas vezes um componente renderiza depois de um clique e confere no Profiler.",
      "Reduz o estado de uma tela ao mínimo e calcula o restante na renderização.",
      "Explica com um exemplo o que se perde quando a `key` é o índice.",
      "Divide uma tela em componentes e justifica cada corte.",
      "Diz se o compilador está ligado no projeto e o que muda na revisão.",
    ],
    selfCheck: [
      {
        question: "Chamei `setN(n + 1)` três vezes no mesmo clique e o valor subiu só um. Por quê?",
        answer:
          "Porque `n` é a fotografia daquela renderização e não muda no meio do evento. As três chamadas pediram o mesmo valor, por exemplo 0 + 1. O React junta as atualizações e renderiza uma vez, com 1. Com a forma de função, `setN((atual) => atual + 1)`, cada chamada recebe o resultado da anterior na fila, e o valor sobe três.",
      },
      {
        question:
          "O pai renderizou de novo e os filhos também, sem mudança nas props. Isso é um problema?",
        answer:
          "Em geral, não. Renderizar é chamar a função e comparar; se nada mudou, o DOM não é tocado. Vira problema quando a renderização é cara ou acontece a cada letra digitada, e quem diz isso é o Profiler, não a intuição. As saídas, em ordem: descer o estado para perto de quem usa, passar a parte pesada como `children`, deixar o compilador do React memorizar e, por fim, `memo` manual com medição antes e depois.",
      },
      {
        question: "Como zerar um formulário quando a pessoa troca de cliente, sem efeito?",
        answer:
          "Dê ao formulário uma `key` com o id do cliente: `<FormularioCliente key={cliente.id} />`. Quando a chave muda, o React entende que é outro componente, descarta o estado antigo e monta um novo. É mais seguro do que um efeito que limpa campo por campo, porque ele rodaria depois de pintar os dados do cliente anterior e esqueceria o campo que alguém acrescentar no futuro.",
      },
    ],
  }),

  defineTopic("fe-estado-e-efeitos", {
    summary:
      "Escolher onde cada informação vive (cálculo, componente, URL, servidor) e usar efeito só para sincronizar com algo fora do React. O resultado é menos código, menos renderização e menos defeito que aparece só às vezes.",
    why: "O excesso de `useEffect` é o vício mais comum em código React, humano ou gerado: um efeito copia a prop para o estado, outro filtra a lista, um terceiro avisa o pai, e a tela pisca com dado velho entre um e outro. Cada efeito a mais é uma ordem de execução que ninguém enxerga. Saber quando não usar corta metade desses defeitos e deixa os efeitos que sobram fáceis de explicar.",
    subtopics: [
      {
        id: "fe-estado-e-efeitos--estado-minimo",
        text: "Estado mínimo: o que se calcula a partir de props ou de outro estado se calcula durante a renderização; nome completo, total do carrinho e lista filtrada não são estado",
      },
      {
        id: "fe-estado-e-efeitos--guardar-o-id",
        text: "Guardar o id, não a cópia: `selecionadoId` com `itens.find(...)` nunca fica velho; guardar o objeto selecionado cria duas versões da verdade quando a lista é atualizada",
      },
      {
        id: "fe-estado-e-efeitos--mapa-dos-lugares",
        text: "Mapa dos lugares: filtro, aba e página vão para a URL (dá para compartilhar e voltar); rascunho fica no componente; dado do servidor fica no cache de dados; tema e idioma podem ir por contexto",
      },
      {
        id: "fe-estado-e-efeitos--reducer-para-transicoes",
        text: "`useReducer` para transições: quando várias ações mudam o mesmo conjunto, uma função pura que recebe estado e ação documenta o fluxo e se testa sem tela; combina com a união discriminada do TypeScript",
      },
      {
        id: "fe-estado-e-efeitos--efeito-sincroniza",
        text: "Efeito sincroniza com o que está fora do React: conexão, temporizador, mapa, API do navegador; todo efeito que liga algo devolve a função que desliga, e o `StrictMode` monta, desmonta e monta de novo para cobrar isso",
      },
      {
        id: "fe-estado-e-efeitos--quando-nao-e-efeito",
        text: "Quando não é efeito: consequência de clique vai no manipulador do clique, aviso ao pai sai na mesma função que muda o estado, cálculo vai na renderização e reinício de estado usa `key`; cadeia de efeitos que se disparam quase sempre é uma função só",
      },
      {
        id: "fe-estado-e-efeitos--dependencias-honestas",
        text: "Dependências honestas: calar o lint esconde um valor velho; se o efeito precisa ler o mais recente sem religar (mostrar aviso respeitando o modo silencioso), `useEffectEvent` separa esse trecho da lista de dependências",
      },
      {
        id: "fe-estado-e-efeitos--buscar-dentro-do-efeito",
        text: "Buscar dentro de efeito é a última opção: cria corrida entre respostas, espera em cascata e tela vazia no primeiro HTML; prefira o servidor (que pode passar a promessa para o cliente ler com `use`, dentro de `<Suspense>`) ou uma biblioteca de dados e, se não der, cancele na limpeza",
      },
      {
        id: "fe-estado-e-efeitos--ref-e-fonte-externa",
        text: "`useRef` guarda o que não muda a tela (id de temporizador, elemento do DOM) e não deve ser lido na renderização; para acompanhar uma fonte externa, como estar online, `useSyncExternalStore` evita inconsistência",
      },
    ],
    tools: [
      "Profiler do React DevTools para contar renderizações antes e depois",
      "Regra `react-hooks/exhaustive-deps` ligada, sem exceção silenciosa",
      "`StrictMode` ativo no desenvolvimento",
      "Testing Library para testar o comportamento, não o estado interno",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: Talvez você não precise de um Effect",
        url: "https://pt-br.react.dev/learn/you-might-not-need-an-effect",
        free: true,
        lang: "pt-BR",
        note: "A página mais útil da fase. Leia caso por caso, com o seu código ao lado.",
      },
      {
        kind: "documentacao",
        title: "React: Escolhendo a estrutura do estado",
        url: "https://pt-br.react.dev/learn/choosing-the-state-structure",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "React: Sincronizando com Effects",
        url: "https://pt-br.react.dev/learn/synchronizing-with-effects",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "React: useEffectEvent",
        url: "https://react.dev/reference/react/useEffectEvent",
        free: true,
        lang: "en",
        note: "Leia as restrições: não serve para esconder dependência.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que justifique cada efeito em uma frase no formato: sincroniza com o quê e desliga como. Efeito sem resposta sai. Cuidado com a correção automática que só acrescenta dependência: ela cala o aviso e pode criar um laço. Meça renderizações antes e depois, porque menos código nem sempre é menos trabalho.",
      prompt: `Revise os efeitos e o estado deste componente React. Objetivo: remover o que não precisa existir sem mudar o que a pessoa vê.

<componente>
[código]
</componente>

<comportamento_que_nao_pode_mudar>
[liste em frases sobre a tela, ex.: "ao trocar de cliente, o rascunho some"]
</comportamento_que_nao_pode_mudar>

<etapa_1>
Monte uma tabela de cada useState e useRef: o que guarda, dá para calcular na renderização (sim ou não), quem é o dono certo (componente, pai, URL, servidor).
Monte outra de cada useEffect: com que sistema externo sincroniza, o que liga, o que desliga, o que acontece se rodar duas vezes seguidas.
Pare e espere meu ok.
</etapa_1>

<etapa_2>
Escreva testes para o comportamento listado e mostre que passam no código atual. Depois refatore, um item da tabela por vez, rodando os testes a cada passo.
</etapa_2>

<regras>
- Todo useEffect que sobrar precisa de um comentário de uma linha dizendo com o que sincroniza.
- Não desligue a regra de dependências e não troque efeito por useMemo sem necessidade.
- Se a remoção mudar algum comportamento, mesmo que pareça melhoria, avise antes.
</regras>

Pronto quando: os testes passam, e você mostrou a contagem de estados, efeitos e renderizações (medida no Profiler por mim) antes e depois.`,
    },
    challenge:
      "Peça a uma IA, sem nenhuma restrição, um catálogo com busca, ordenação, favoritos e detalhe do item. Conte os `useState` e `useEffect`. Refaça com o mínimo: filtros na URL, seleção por id, cálculo na renderização e efeito só para o que é externo. Grave uma sessão no Profiler digitando a mesma palavra nas duas versões. Entregue as duas versões, a tabela que justifica cada estado e cada efeito mantido e a comparação medida de renderizações.",
    mastery: [
      "Diz, para cada informação da tela, onde ela mora e por quê.",
      "Remove efeitos que só calculam, avisam ou repassam, sem mudar o comportamento.",
      "Escreve um efeito com limpeza que aguenta montar, desmontar e montar de novo.",
      "Resolve um aviso de dependência entendendo a causa, sem desligar a regra.",
    ],
    selfCheck: [
      {
        question:
          "Um efeito observa `itens` e `busca` e grava `filtrados` no estado. O que há de errado?",
        answer:
          "`filtrados` é consequência dos outros dois, então não é estado. Do jeito que está, o React renderiza com a lista antiga, aplica na tela, roda o efeito e renderiza outra vez, e a pessoa pode ver a lista errada por um instante. Basta calcular na renderização: `const filtrados = itens.filter(...)`. Se a medição mostrar que o cálculo pesa, o compilador ou `useMemo` guardam o resultado.",
      },
      {
        question: "Por que o efeito roda duas vezes no desenvolvimento, e como se conserta?",
        answer:
          "O `StrictMode` monta, desmonta e monta o componente de propósito, para revelar efeito sem limpeza. Se a segunda execução causa problema, como duas conexões abertas, falta devolver a função que desfaz a primeira. Bloquear a segunda execução com uma variável esconde o defeito, que volta quando a pessoa sai da página e retorna. Em produção, a montagem dupla não acontece, mas a troca de tela sim.",
      },
      {
        question: "Devo colocar o filtro da lista em estado, contexto ou URL?",
        answer:
          "Na URL, quando a pessoa espera voltar, recarregar ou mandar o link e encontrar a mesma lista. Com isso você ganha histórico de navegação e uma única fonte, que o servidor também consegue ler. O texto que ainda está sendo digitado pode ficar em estado local e ir para a URL quando se firma. Contexto resolve distância entre componentes, não persistência, e faz todos os consumidores renderizarem quando o valor muda.",
      },
    ],
  }),

  defineTopic("fe-nextjs", {
    summary:
      "Rotas por pastas, componentes de servidor e de cliente, o que cruza a fronteira entre eles e como o Next.js monta uma casca pronta e envia o resto em fluxo.",
    why: "No Next.js a mesma árvore mistura código que roda no servidor e código que roda no navegador, e o arquivo não avisa em voz alta qual é qual. Um `'use client'` colocado no topo da página leva a tela inteira para o pacote do navegador; um objeto passado por prop leva junto o campo que ninguém deveria ver. Entender a fronteira é o que garante página rápida e dado protegido, e é onde exemplos antigos, inclusive os que a IA aprendeu, mais enganam.",
    subtopics: [
      {
        id: "fe-nextjs--rotas-por-pastas",
        text: "Rotas por pastas: `page.tsx` cria a rota, `layout.tsx` envolve e persiste na navegação, `loading.tsx`, `error.tsx` e `not-found.tsx` desenham espera, falha e ausência; `[id]` é parâmetro e `(grupo)` organiza sem aparecer na URL",
      },
      {
        id: "fe-nextjs--parametros-sao-promessas",
        text: "`params` e `searchParams` são promessas, assim como `cookies()` e `headers()`: leia com `await` o mais fundo possível na árvore, porque esperar no topo do layout segura a página inteira",
      },
      {
        id: "fe-nextjs--servidor-por-padrao",
        text: "Servidor por padrão: páginas e layouts são componentes de servidor, leem banco e segredo sem expor nada e não mandam o próprio código ao navegador; em troca, não têm estado, efeito nem evento",
      },
      {
        id: "fe-nextjs--fronteira-do-cliente",
        text: "Fronteira do cliente: `'use client'` marca uma porta de entrada, e tudo que aquele arquivo importa vai junto para o pacote; ponha a marca na folha interativa e passe conteúdo de servidor por `children`",
      },
      {
        id: "fe-nextjs--o-que-cruza-a-fronteira",
        text: "O que cruza a fronteira: props precisam ser serializáveis e chegam legíveis ao navegador; passe `curtidas={post.curtidas}`, não o `post` inteiro, e marque módulo sensível com `import 'server-only'` para o build recusar o engano",
      },
      {
        id: "fe-nextjs--casca-e-fluxo",
        text: "Casca e fluxo: com `cacheComponents` ligado, o que é previsível ou tem `use cache` entra na casca pronta, e o que depende da requisição fica dentro de `<Suspense>` e chega depois; projeto sem essa opção segue o modelo anterior, então leia o `next.config` antes de opinar",
      },
      {
        id: "fe-nextjs--hidratacao",
        text: "Hidratação: o HTML do servidor chega pronto e o React liga os eventos depois; data local, número aleatório e `localStorage` na renderização geram divergência entre os dois lados e um aviso que não se deve calar",
      },
      {
        id: "fe-nextjs--acoes-rotas-e-proxy",
        text: "Ações, rotas de API e proxy: função com `'use server'` altera dados, `route.ts` atende quem está fora da tela, e `proxy.ts` (o antigo middleware, renomeado no Next.js 16) redireciona cedo, mas não é o lugar da autorização",
      },
      {
        id: "fe-nextjs--documentacao-da-versao",
        text: "Documentação da versão instalada: versões recentes trazem os guias em `node_modules/next/dist/docs/` e orientam agentes pelo `AGENTS.md`; acompanhe também os avisos de segurança do blog oficial, porque o servidor passou a ser parte do front",
      },
    ],
    tools: [
      "`create-next-app` com o App Router e TypeScript",
      "Painel do Next.js no navegador durante `next dev`, que aponta o que bloqueia a rota",
      "Painel Network do DevTools para ver o HTML inicial e o que chega em fluxo",
      "`next build` seguido de `next start` para conferir a versão de produção",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: Server and Client Components",
        url: "https://nextjs.org/docs/app/getting-started/server-and-client-components",
        free: true,
        lang: "en",
        note: "Quando usar cada um e como encaixar um no outro.",
      },
      {
        kind: "documentacao",
        title: "Next.js: Caching",
        url: "https://nextjs.org/docs/app/getting-started/caching",
        free: true,
        lang: "en",
        note: "Casca pronta, `use cache` e `<Suspense>`; a página indica o guia do modelo anterior.",
      },
      {
        kind: "curso",
        title: "Learn Next.js (curso oficial)",
        url: "https://nextjs.org/learn",
        free: true,
        lang: "en",
        note: "Constrói um painel completo, passo a passo.",
      },
      {
        kind: "documentacao",
        title: "Next.js: Data Security",
        url: "https://nextjs.org/docs/app/guides/data-security",
        free: true,
        lang: "en",
        note: "Camada de acesso a dados e o que nunca passar por prop.",
      },
      {
        kind: "documentacao",
        title: "React: Server Components",
        url: "https://react.dev/reference/rsc/server-components",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mande a IA ler a documentação instalada no projeto antes de escrever, e peça que cite o arquivo. O conhecimento dela mistura versões, e as regras de cache mudaram mais de uma vez. Na revisão, siga o dado: de onde sai, por qual prop passa e o que dele chega ao navegador.",
      prompt: `Revise a fronteira entre servidor e cliente desta rota do Next.js. Antes de responder, leia a versão em package.json, o next.config e os guias em node_modules/next/dist/docs/. Se não tiver acesso aos arquivos, peça que eu cole.

<rota>
Caminho: [ex.: app/clientes/[id]/page.tsx]
O que a pessoa precisa ver primeiro: [ex.: nome e situação do cliente]
O que pode chegar depois: [ex.: histórico]
O que muda por pessoa logada: [liste]
</rota>

<tarefa>
1. Desenhe a árvore da rota marcando cada componente como servidor ou cliente, e o motivo.
2. Para cada 'use client': qual interação exige? Dá para descer a marca para um componente menor?
3. Para cada prop que vai do servidor ao cliente: liste os campos enviados e marque os que a tela não usa ou que não deveriam sair do servidor.
4. Diga o que entra na casca pronta e o que chega em fluxo, e onde falta um Suspense com espaço reservado do tamanho certo.
5. Aponte risco de divergência de hidratação.
</tarefa>

<regras>
- Diga em qual modelo de cache este projeto está (cacheComponents ligado ou não) e responda só para ele.
- Para cada afirmação sobre comportamento do framework, cite o arquivo da documentação instalada.
- Não proponha mover autorização para o proxy.
</regras>

Pronto quando: a árvore está completa, cada marca de cliente tem uma interação que a justifica e os campos expostos sem uso estão listados.`,
    },
    challenge:
      "Construa uma rota de detalhe com três partes: cabeçalho que não muda por pessoa, histórico lento (atrase de propósito em dois segundos) e um botão de favorito. Mantenha `'use client'` só no botão. Faça o cabeçalho aparecer sem esperar o histórico e reserve o espaço dele para nada pular. Depois passe o objeto inteiro como prop e encontre, no código da página, o campo que vazou. Entregue a rota, a árvore marcada, uma captura do carregamento em rede lenta e o tamanho do JavaScript antes e depois de descer a fronteira, lido no painel Network da versão de produção ou com `next analyze` (o `next build` deixou de mostrá-lo no Next.js 16).",
    mastery: [
      "Marca numa árvore o que roda no servidor e no navegador e justifica cada fronteira.",
      "Mostra no navegador quais campos chegaram por prop e remove os que sobram.",
      "Faz a parte lenta chegar em fluxo sem deslocar o que já estava na tela.",
      "Explica uma divergência de hidratação e a corrige na causa.",
      "Consulta a documentação da versão instalada antes de aceitar um exemplo.",
    ],
    selfCheck: [
      {
        question:
          "Coloquei `'use client'` na página porque um botão precisa de clique. Qual é o custo?",
        answer:
          "A página e tudo o que ela importa passam a ir para o pacote do navegador, inclusive bibliotecas usadas só para montar texto. Você também perde o acesso direto a dado e segredo naquele arquivo. O caminho é extrair o botão para um componente próprio, com a marca nele, e manter a página no servidor. Se o componente interativo envolve conteúdo, passe o conteúdo por `children`: ele continua sendo renderizado no servidor.",
      },
      {
        question: "Componente de cliente roda só no navegador?",
        answer:
          "Não. Ele também é usado para gerar o HTML inicial no servidor, e depois é hidratado no navegador. Por isso ler `window` ou `localStorage` durante a renderização quebra ou gera divergência. O nome diz respeito ao código que é enviado ao cliente e pode ter estado e evento. Leitura de API do navegador vai para um manipulador, um efeito ou para um recurso próprio do React, com um espaço reservado no HTML.",
      },
      {
        question:
          "Um tutorial diz que o `fetch` do Next.js guarda a resposta em cache por padrão. Posso confiar?",
        answer:
          "Não sem olhar a versão. Isso já foi verdade, mudou, e hoje guardar em cache é uma escolha explícita. Com `cacheComponents`, você marca com `use cache` e define o prazo; no modelo anterior, as opções ficam no próprio `fetch` ou na rota. Leia o `package.json`, o `next.config` e a página de cache da documentação instalada, e confirme fazendo duas requisições e observando se o servidor buscou de novo.",
      },
    ],
  }),

  defineTopic("fe-dados-e-mutacoes", {
    summary:
      "Ler, guardar e alterar dados sem mentir para quem usa: cache com prazo e dono, ação de servidor protegida, resposta imediata que se desfaz quando falha e erro que diz o próximo passo.",
    why: "Interface rápida tenta duas coisas perigosas: mostrar dado guardado e fingir que a gravação já deu certo. Feitas sem critério, elas mostram o saldo de ontem, o cadastro de outra pessoa ou um `salvo` que nunca aconteceu. A decisão de projeto está em dizer, para cada dado, quanto ele pode envelhecer, quem o vê e o que acontece na tela quando o servidor recusa.",
    subtopics: [
      {
        id: "fe-dados-e-mutacoes--tres-perguntas",
        text: "Três perguntas antes de guardar: quem pode ver este resultado, por quanto tempo ele pode ficar velho e qual ação o torna errado; sem resposta para as três, não guarde",
      },
      {
        id: "fe-dados-e-mutacoes--cache-no-servidor",
        text: "Cache no servidor: `use cache` guarda o retorno de uma função ou componente, os argumentos formam a chave, `cacheLife` define o prazo e `cacheTag` dá o nome usado para invalidar; dado pessoal precisa ter a pessoa na chave ou ficar fora",
      },
      {
        id: "fe-dados-e-mutacoes--invalidar-com-intencao",
        text: "Invalidar com intenção: `updateTag` numa ação faz quem alterou ver a mudança na hora; `revalidateTag(tag, 'max')` serve o antigo enquanto atualiza por trás; `refresh` só redesenha a rota atual; `revalidatePath` atinge o caminho inteiro",
      },
      {
        id: "fe-dados-e-mutacoes--acao-de-servidor",
        text: "Ação de servidor é porta pública: qualquer um pode enviar o POST sem passar pela tela, então autentique, confira a permissão sobre aquele registro, valide a entrada dentro da função e devolva só o que a tela usa",
      },
      {
        id: "fe-dados-e-mutacoes--formulario-com-estado",
        text: "Formulário com estado: `useActionState` devolve o resultado, a ação e a indicação de espera; o React limpa os campos depois do envio, por isso devolva os valores digitados junto com o erro para a pessoa não recomeçar",
      },
      {
        id: "fe-dados-e-mutacoes--otimismo-com-volta",
        text: "Otimismo com volta: `useOptimistic` mostra o resultado esperado enquanto a ação corre e retorna sozinho ao valor real no fim; fora de um formulário, chame dentro de `startTransition`, senão a tela desfaz na hora; o Next.js envia as ações da mesma pessoa em fila, uma por vez. Serve para favoritar e reordenar, não para pagamento, envio de documento ou exclusão sem volta",
      },
      {
        id: "fe-dados-e-mutacoes--erro-esperado-e-inesperado",
        text: "Erro esperado e inesperado: cupom vencido volta como dado e aparece ao lado do campo; falha imprevista sobe para o limite de erro (`error.tsx`), com opção de tentar de novo e sem detalhe técnico na tela",
      },
      {
        id: "fe-dados-e-mutacoes--envio-duplo-e-conflito",
        text: "Envio duplo e conflito: botão ocupado ajuda, mas quem garante é a chave de idempotência no servidor; para duas pessoas editando, mande a versão que você leu e trate a recusa mostrando a diferença",
      },
      {
        id: "fe-dados-e-mutacoes--cache-no-navegador",
        text: "Cache no navegador: TanStack Query ou SWR entram quando há atualização periódica, lista infinita ou vários componentes dividindo o dado; copiar a resposta para `useState` recria à mão os problemas que elas resolvem",
      },
    ],
    tools: [
      "Next.js com ações de servidor e etiquetas de cache",
      "TanStack Query ou SWR, só quando o caso pedir cache no navegador",
      "Validador de esquema para a entrada da ação",
      "Painel Network do DevTools em rede lenta e offline",
      "Playwright para simular falha do servidor e clique duplo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: Revalidating",
        url: "https://nextjs.org/docs/app/getting-started/revalidating",
        free: true,
        lang: "en",
        note: "Compara `updateTag`, `revalidateTag` e `revalidatePath`.",
      },
      {
        kind: "documentacao",
        title: "Next.js: Server Actions and Mutations",
        url: "https://nextjs.org/docs/app/guides/server-actions",
        free: true,
        lang: "en",
        note: "Leia a parte de segurança antes de escrever a primeira ação.",
      },
      {
        kind: "documentacao",
        title: "Next.js: Building interactive apps",
        url: "https://nextjs.org/docs/app/guides/interactive-apps",
        free: true,
        lang: "en",
        note: "Otimismo, espera e erro num exemplo que cresce.",
      },
      {
        kind: "documentacao",
        title: "React: useOptimistic",
        url: "https://react.dev/reference/react/useOptimistic",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "React: useActionState",
        url: "https://react.dev/reference/react/useActionState",
        free: true,
        lang: "en",
        note: "Inclui como preservar o que a pessoa digitou quando há erro.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para fazer o papel de atacante e de pessoa azarada: um envia a ação direto, o outro perde a conexão no meio. Entregue a tabela de cache pronta e peça furos, em vez de pedir que ela decida por você. A política de quanto um dado pode envelhecer é decisão de produto.",
      prompt: `Procure falhas neste fluxo de alteração de dados. Leia primeiro a versão do framework no projeto e a documentação dela.

<fluxo>
O que a pessoa altera: [ex.: remarca um atendimento]
Quem pode alterar: [regra de permissão]
O que ela vê durante a espera: [descreva]
O que ela vê se falhar: [descreva]
</fluxo>

<politica_de_dados>
Para cada dado da tela: quem vê | quanto pode ficar velho | o que o invalida
[preencha uma linha por dado]
</politica_de_dados>

<codigo>
[ação de servidor, componente e função de leitura]
</codigo>

<papeis>
Faça a análise em três passadas separadas:
1. Pessoa mal-intencionada: envia a ação direto, com o id de outro cliente, campo a mais e texto enorme.
2. Pessoa azarada: clica duas vezes, perde a rede no meio, volta para a página anterior, edita em duas abas.
3. Dado velho: outra pessoa altera o registro enquanto a tela está aberta. O que fica guardado, para quem e até quando?
</papeis>

<regras>
- Para cada falha: passo a passo para reproduzir, o que a pessoa vê, a linha responsável e o menor conserto.
- Verificação que só existe na tela conta como ausente.
- Se a política de dados estiver incompleta, pergunte antes de analisar.
</regras>

Pronto quando: cada falha pode ser reproduzida por mim seguindo os passos, e as mais graves vêm primeiro.`,
    },
    challenge:
      "Construa uma lista de tarefas em Next.js com criar, renomear, concluir e excluir. Escreva antes a política de cada dado. Concluir deve ser otimista e voltar atrás quando o servidor recusar; excluir deve oferecer desfazer. Simule duas pessoas com um cookie lido no servidor, sem tela de login (é simulação de laboratório, não autenticação). Faça o servidor falhar por contador, a cada quarta gravação, e deixe o teste ligar a falha quando precisar. Prove com testes: clique duplo não cria duas tarefas, uma pessoa não altera a tarefa da outra enviando a ação direto, e o texto digitado sobrevive ao erro. Entregue o código, a tabela de política e a saída dos testes.",
    mastery: [
      "Escreve a política de cache de uma tela e a defende dado por dado.",
      "Escolhe entre atualizar na hora e servir o antigo enquanto renova.",
      "Protege uma ação chamada fora da interface e demonstra a recusa.",
      "Implementa resposta otimista que se desfaz e avisa quando falha.",
      "Mantém o texto digitado quando o envio dá errado.",
    ],
    selfCheck: [
      {
        question:
          "A página só mostra o botão de excluir para administradores. A ação está protegida?",
        answer:
          "Não. Esconder o botão é conveniência de interface. A ação é um endereço que aceita POST, e quem conhece o pedido consegue repeti-lo sem abrir a tela. A verificação de quem é a pessoa e do que ela pode fazer com aquele registro precisa estar dentro da função, a cada chamada, junto com a validação dos dados recebidos. O teste correto chama a ação com um usuário comum e espera a recusa.",
      },
      {
        question: "Quando a resposta otimista é uma má escolha?",
        answer:
          "Quando o erro é provável, caro ou difícil de desfazer. Mostrar `pagamento concluído` e voltar atrás destrói a confiança; mostrar o coração preenchido e desmarcar um segundo depois quase não incomoda. Também evite quando o servidor calcula o resultado, como preço final ou número de protocolo, porque você teria de inventar. Nesses casos, seja rápido em mostrar que recebeu o pedido e claro sobre o que ainda falta.",
      },
      {
        question: "Depois de salvar, a pessoa volta à lista e vê o nome antigo. Onde procurar?",
        answer:
          "Na invalidação. Verifique se a leitura tem etiqueta, se a ação invalida a mesma etiqueta e com qual função. `revalidateTag(tag, 'max')` serve o valor antigo enquanto busca o novo, comportamento certo para um catálogo e errado para quem acabou de salvar; numa ação, `updateTag` expira na hora. Se houver TanStack Query ou SWR, existe um segundo cache no navegador, que também precisa ser invalidado.",
      },
    ],
  }),

  defineTopic("fe-componentes-e-estilo", {
    summary:
      "Construir uma biblioteca pequena e coerente: API de componente que impede uso errado, Tailwind ligado aos seus tokens, primitivos acessíveis e variantes com todos os estados desenhados.",
    why: "Sem um conjunto próprio de componentes, cada tela nasce com um botão ligeiramente diferente, e a IA aumenta a variedade a cada pedido. Com o conjunto pronto por outra empresa e nenhuma mudança, tudo fica igual ao site do lado. O meio-termo exige trabalho de verdade: aproveitar o comportamento difícil que já existe, como foco e teclado, e pôr por cima as suas decisões de forma, cor e densidade.",
    subtopics: [
      {
        id: "fe-componentes-e-estilo--api-que-impede-erro",
        text: "API que impede o uso errado: poucas props, nomes do domínio, tipos que excluem combinações sem sentido (com `?: never` ou um campo `tipo`, provados por `// @ts-expect-error`) e repasse dos atributos nativos; na revisão, pergunte o que acontece se alguém passar tudo ao mesmo tempo",
      },
      {
        id: "fe-componentes-e-estilo--tailwind-com-os-seus-tokens",
        text: "Tailwind com os seus tokens: `@theme` cria a variável CSS e a classe correspondente; `--color-*: initial` apaga a paleta padrão, e `bg-purple-500` deixa de gerar estilo; valor solto como `bg-[#7c3aed]` continua passando, então barre cor entre colchetes no lint ou numa busca no CI",
      },
      {
        id: "fe-componentes-e-estilo--classe-inteira-no-codigo",
        text: "Classe inteira no código: o Tailwind procura nomes completos nos arquivos, então montar a classe juntando pedaços de texto não gera estilo; use um mapa de opção para classe completa",
      },
      {
        id: "fe-componentes-e-estilo--primitivos-sem-estilo",
        text: "Primitivos sem estilo: Base UI, Radix UI e React Aria entregam teclado, foco e papéis de menu e janela; combobox existe em Base UI e React Aria, não no Radix, então confira a lista antes de escolher; continuam com você o nome acessível, o contraste, o foco visível e o teste com leitor de tela",
      },
      {
        id: "fe-componentes-e-estilo--componente-copiado-e-seu",
        text: "Componente copiado para o projeto, como no shadcn/ui, passa a ser seu: você altera à vontade e também mantém; troque raio, sombra, densidade e tipografia, porque o visual de fábrica já é reconhecido de longe",
      },
      {
        id: "fe-componentes-e-estilo--variantes-com-limite",
        text: "Variantes com limite: descreva intenção (`principal`, `discreto`, `perigo`), não aparência (`azul`, `grande2`); variante nova precisa de dois usos reais e de uma linha no guia dizendo quando não usar",
      },
      {
        id: "fe-componentes-e-estilo--todos-os-estados",
        text: "Todos os estados: repouso, ponteiro em cima, foco, pressionado, ocupado, desabilitado, erro, vazio e texto três vezes maior; ligue o estilo ao atributo real (`aria-expanded`, `data-state`) para o visual não mentir sobre o estado",
      },
      {
        id: "fe-componentes-e-estilo--margem-e-de-quem-usa",
        text: "Margem é de quem usa: o componente cuida do espaço interno, e o pai distribui com `gap`; assim a mesma peça serve em duas telas, e container query resolve a mudança de forma quando o espaço aperta",
      },
      {
        id: "fe-componentes-e-estilo--catalogo-vivo",
        text: "Catálogo vivo: uma página ou o Storybook com cada componente em cada estado serve para revisar, testar por imagem e dar à IA uma lista do que já existe antes que ela crie outro botão",
      },
    ],
    tools: [
      "Tailwind CSS com `@theme`, ou CSS Modules com propriedades personalizadas",
      "Base UI, Radix UI ou React Aria para o comportamento",
      "Storybook ou uma rota interna de catálogo",
      "Testing Library com consultas por papel e nome acessível",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Tailwind CSS: Theme variables",
        url: "https://tailwindcss.com/docs/theme",
        free: true,
        lang: "en",
        note: "Como ligar tokens a classes e como apagar o tema padrão.",
      },
      {
        kind: "documentacao",
        title: "Tailwind CSS: Styling with utility classes",
        url: "https://tailwindcss.com/docs/styling-with-utility-classes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C APG: padrões de componentes",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/",
        free: true,
        lang: "en",
        note: "Use para conferir se o primitivo faz o que promete.",
      },
      {
        kind: "documentacao",
        title: "Storybook: documentação",
        url: "https://storybook.js.org/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK Design System",
        url: "https://design-system.service.gov.uk/patterns/",
        free: true,
        lang: "en",
        note: "Exemplo de guia que explica quando usar, quando não usar e o porquê.",
      },
    ],
    ai: {
      strategy:
        "Faça a IA consultar o inventário antes de criar qualquer peça e devolver a resposta como escolha: reutilizar, estender ou criar, com motivo. Deixe com ela a parte repetitiva, como a grade de estados no catálogo e os testes por papel. A decisão sobre intenção, nome e limite de variante fica com você.",
      prompt: `Preciso de um componente novo no nosso sistema. Antes de escrever, descubra se ele deve existir.

<necessidade>
Onde aparece: [tela e trecho]
O que a pessoa faz com ele: [ação]
Conteúdo real, com o caso mais longo e o vazio: [exemplos]
</necessidade>

<sistema>
Pasta de componentes: [caminho]
Tokens: [arquivo de tema]
Primitivo usado para comportamento: [Base UI, Radix UI, React Aria, nenhum]
</sistema>

<etapa_1>
Leia a pasta e responda com uma das três opções: reutilizar (mostre como), estender (diga o que muda e quem mais usa) ou criar (diga por que as duas anteriores falham). Pare e espere meu ok.
</etapa_1>

<etapa_2>
Escreva o contrato antes do código: props com tipos que impeçam combinação inválida (prove com uma linha // @ts-expect-error por combinação proibida), o que é de responsabilidade de quem usa e a tabela de teclado.
</etapa_2>

<etapa_3>
Implemente usando só tokens do tema. Crie a página de catálogo com todos os estados: repouso, ponteiro em cima, foco, pressionado, ocupado, desabilitado, erro, vazio, texto três vezes maior e largura de 280 px.
Escreva testes que encontrem o componente por papel e nome, e que o operem pelo teclado.
</etapa_3>

<regras>
- Nenhum valor solto de cor, espaço, raio ou sombra. Se faltar token, pare e proponha o nome.
- O componente não define margem externa.
- Não crie variante que eu não pedi. Sugestões vão para o fim, sem código.
</regras>

Pronto quando: a página de catálogo mostra todos os estados, os testes passam e a busca nos arquivos novos não encontra cor em hexadecimal nem valor de cor entre colchetes, como bg-[#7c3aed] ou text-[rebeccapurple].`,
    },
    challenge:
      "Monte quatro componentes com os tokens da fase 2: botão, campo com erro, janela de confirmação sobre um primitivo e cartão de item. Apague a paleta padrão do Tailwind e crie a checagem que barra cor entre colchetes, testada com uma classe proibida. Faça uma rota de catálogo com todos os estados, inclusive texto três vezes maior e 280 px de largura. Peça a uma IA uma tela nova usando só o catálogo e conte quantos valores soltos ela tentou criar. Entregue o código, uma captura do catálogo, o resultado do teste por teclado e o guia de uma página com quando não usar cada peça.",
    mastery: [
      "Escreve a API de um componente em que o uso inválido não compila.",
      "Restringe o Tailwind aos próprios tokens e prova que o padrão sumiu e que cor entre colchetes é barrada.",
      "Mostra todos os estados de um componente num catálogo, inclusive os feios.",
      "Recusa uma variante nova com argumento e aponta a alternativa existente.",
    ],
    selfCheck: [
      {
        question: "Usei uma biblioteca de primitivos acessíveis. Meu menu está acessível?",
        answer:
          "Está mais perto. O primitivo cuida de teclado, foco e papéis, que é a parte mais trabalhosa. Ele não sabe se o botão que só tem ícone recebeu um nome, se o contraste do item ativo passa de 4,5 para 1 em texto normal (critério 1.4.3 da WCAG), se o contorno de foco sobreviveu ao seu CSS ou se o rótulo faz sentido fora de contexto. Teste com teclado, com zoom e com um leitor de tela antes de dizer que sim.",
      },
      {
        question:
          "A cor vem de uma variável, e eu montei a classe com texto variável, mas o estilo não aparece. Por quê?",
        answer:
          "O Tailwind lê os seus arquivos como texto e gera CSS para os nomes de classe que encontra inteiros. Um nome montado em execução não está escrito em lugar nenhum, então nada é gerado. Crie um objeto que liga cada intenção à classe completa, como `{ sucesso: 'bg-sucesso text-sobre-sucesso' }`, e escolha pela chave. De quebra, o TypeScript passa a cobrar que toda intenção tenha estilo.",
      },
      {
        question: "Quando repetir o código é melhor do que criar um componente?",
        answer:
          "Quando os dois trechos são parecidos por coincidência e vão mudar por motivos diferentes. Juntar cedo produz um componente cheio de condições para agradar a dois donos. Espere o segundo ou terceiro uso real, observe o que muda e o que é igual, e só então extraia. Separar uma abstração errada custa mais do que apagar uma repetição pequena.",
      },
    ],
  }),
];
