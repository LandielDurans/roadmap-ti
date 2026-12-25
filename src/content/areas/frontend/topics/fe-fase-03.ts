import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_03: Topic[] = [
  defineTopic("fe-javascript-essencial", {
    summary:
      "A parte do JavaScript que aparece em toda tela: valores e igualdade, funções e closures, coleções sem mutação escondida, erros e módulos. Com ela você lê um trecho gerado por IA e diz o que ele faz antes de rodar.",
    why: "A IA escreve JavaScript com fluência, e quem aprova é você. Sem a base, passam na revisão um `||` que troca zero por `não informado`, um `sort` que põe 100 antes de 20 e um array alterado por uma função que só deveria ler. Nada disso quebra a compilação: aparece na tela de alguém, com o valor errado. Dominar poucos conceitos a fundo rende mais do que decorar métodos.",
    subtopics: [
      {
        id: "fe-javascript-essencial--valor-e-referencia",
        text: "Valor e referência: `string`, `number`, `bigint`, `boolean`, `symbol`, `undefined` e `null` são copiados; com objeto, array e função a variável guarda uma referência, e duas variáveis podem mexer no mesmo array",
      },
      {
        id: "fe-javascript-essencial--igualdade-e-ausencia",
        text: "Igualdade e ausência: `===` por padrão, `Number.isNaN` para o valor que não é igual a si mesmo, e a diferença entre `||`, que troca `0` e texto vazio pelo padrão, e `??`, que só troca `null` e `undefined`; `?.` interrompe a leitura quando falta um pedaço do caminho",
      },
      {
        id: "fe-javascript-essencial--numero-data-e-moeda",
        text: "Número, data e moeda na tela: `0.1 + 0.2` não dá exatamente `0.3`, dinheiro se guarda em centavos inteiros e quem formata é a família `Intl` (`NumberFormat`, `DateTimeFormat`, `PluralRules`, `RelativeTimeFormat`), com o idioma `pt-BR` declarado",
      },
      {
        id: "fe-javascript-essencial--escopo-e-closure",
        text: "Escopo e closure: `const` por padrão, `let` quando há reatribuição, `var` fora; a função carrega as variáveis de onde nasceu, o que explica tanto o contador que funciona quanto o manipulador de clique que mostra um valor velho",
      },
      {
        id: "fe-javascript-essencial--funcoes-e-pureza",
        text: "Funções como valores: parâmetro padrão, desestruturação, função que recebe função, arrow function que usa o `this` de fora, e função pura, que só depende do que recebe e não altera nada; separar cálculo puro de efeito deixa o teste trivial",
      },
      {
        id: "fe-javascript-essencial--percorrer-colecoes",
        text: "Percorrer coleções pelo verbo certo: `map` transforma, `filter` escolhe, `find` localiza, `some` e `every` respondem sim ou não, `reduce` acumula; se a leitura do `reduce` pede esforço, um `for...of` com nomes bons vence",
      },
      {
        id: "fe-javascript-essencial--mutacao-e-copia",
        text: "Mutação e cópia: `sort`, `reverse` e `splice` alteram o original, `toSorted`, `toReversed`, `toSpliced` e `with` devolvem outro; `{ ...pedido }` copia só o primeiro nível, `structuredClone` copia em profundidade, mas recusa funções, e `Object.freeze` também só trava o primeiro nível",
      },
      {
        id: "fe-javascript-essencial--map-e-set",
        text: "`Map` e `Set`: servem quando a chave muda durante o uso, não é texto ou você só quer saber se já viu aquele id; para um registro de campos conhecidos, objeto literal continua melhor, e `JSON.stringify` não preserva o conteúdo de nenhum dos dois",
      },
      {
        id: "fe-javascript-essencial--erros-com-contexto",
        text: "Erros com contexto: `throw new Error(mensagem, { cause })` guarda a origem, `try/catch` só entra onde você sabe o que fazer com a falha, `finally` limpa, e falha esperada (cupom vencido) volta como valor em vez de exceção",
      },
      {
        id: "fe-javascript-essencial--modulos",
        text: "Módulos ES: `export` nomeado, `import()` para carregar sob demanda, código do topo executado uma única vez, e módulo com efeito colateral no topo como armadilha, porque importar o arquivo já faz alguma coisa",
      },
    ],
    tools: [
      "Console do navegador e ponto de parada no painel Sources do DevTools",
      "Node.js para rodar arquivos soltos e testar com `node --test`",
      "MDN Web Docs como dicionário, incluindo a tabela de compatibilidade de cada recurso",
      "Editor com `// @ts-check` no topo do arquivo para receber avisos de tipo em JavaScript comum",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: guia de JavaScript",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide",
        free: true,
        lang: "pt-BR",
        note: "Leia de gramática e tipos até módulos; o resto vira consulta.",
      },
      {
        kind: "curso",
        title: "MDN: aprendendo a programar com JavaScript",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting",
        free: true,
        lang: "pt-BR",
        note: "Trilha com exercícios para quem nunca programou.",
      },
      {
        kind: "curso",
        title: "web.dev: Learn JavaScript",
        url: "https://web.dev/learn/javascript",
        free: true,
        lang: "en",
        note: "Boa segunda leitura: tipos, funções, coleções e escopo com perguntas no fim.",
      },
      {
        kind: "curso",
        title: "freeCodeCamp: currículo aberto",
        url: "https://www.freecodecamp.org/learn",
        free: true,
        lang: "en",
        note: "Prática em volume; use para fixar o que você já leu.",
      },
    ],
    ai: {
      strategy:
        "Preveja antes de executar. Peça trechos curtos com um defeito escondido, escreva no papel o que cada linha imprime e só então rode. Quando errar a previsão, peça a regra da linguagem que explica o resultado e confira na MDN. Resposta pronta sem previsão sua não ensina a revisar.",
      prompt: `Você é meu treinador de leitura de JavaScript. Quero aprender a prever o que um código faz, não receber solução.

<nivel>
Já domino: [ex.: variáveis, if, for]
Estou estudando: [ex.: closures, mutação de arrays, ?? e ||]
Contexto das telas que eu faço: [ex.: carrinho, agenda, lista de tarefas]
</nivel>

<como_funciona>
1. Mostre um trecho de 8 a 15 linhas, com cara de código de produto, usando só o que estou estudando.
2. Pergunte o que ele imprime ou devolve. Pare e espere minha resposta.
3. Compare minha previsão com o resultado. Se eu errei, diga qual regra da linguagem eu não considerei e me dê o termo exato para buscar na MDN.
4. Depois, peça que eu corrija o trecho. Avalie a minha correção antes de mostrar a sua.
</como_funciona>

<regras>
- Um trecho por vez, com dificuldade crescente. Em 1 de cada 3, não coloque defeito nenhum: quero aprender a dizer que está certo.
- Se o resultado depender do ambiente ou da versão, avise em vez de afirmar.
- Não elogie. Diga o que faltou.
</regras>

Pronto quando: fizemos [8] rodadas e você listou as duas regras em que mais errei, com um exercício para cada uma.`,
    },
    challenge:
      "Escreva `carrinho.js`, um módulo só com funções puras: adicionar item, mudar quantidade, aplicar cupom (percentual ou valor fixo), calcular total em centavos e formatar em `pt-BR`. Nos testes, congele a entrada inteira, inclusive cada item (`Object.freeze` só trava o primeiro nível), e compare com uma cópia feita antes por `structuredClone`, para provar que nada é alterado. Escreva ao menos 12 casos com `node --test`, incluindo quantidade zero, cupom vencido, desconto maior que o total e arredondamento. Depois peça a mesma coisa a uma IA e rode os seus testes na versão dela. Entregue o módulo, os testes e a lista do que cada versão errou.",
    mastery: [
      "Prevê a saída de um trecho com closure, cópia rasa e ordenação antes de executar.",
      "Escolhe entre `||` e `??` e explica o que acontece com zero e texto vazio.",
      "Atualiza um item dentro de um array de objetos sem alterar o original.",
      "Separa cálculo puro de efeito e testa o cálculo sem navegador.",
    ],
    selfCheck: [
      {
        question:
          "Por que `[100, 20, 3].sort()` devolve 100, 20, 3 e como corrigir sem efeito colateral?",
        answer:
          "Sem comparador, `sort` converte cada item em texto e compara caractere por caractere: `100` vem antes de `20` porque `1` vem antes de `2`. A correção numérica é `(a, b) => a - b`. Além disso, `sort` altera o array original, o que surpreende quem ainda usa aquela lista em outro lugar. `toSorted((a, b) => a - b)` devolve um array novo; confira o Baseline na MDN se você precisa atender navegadores antigos.",
      },
      {
        question: "Um colega escreveu `const desconto = cupom.valor || 10`. Quando isso dá errado?",
        answer:
          "Quando o cupom vale zero de propósito. Zero é um valor falso, então `||` ignora o dado correto e aplica 10. `cupom.valor ?? 10` só usa o padrão se o valor for `null` ou `undefined`. O mesmo problema aparece com texto vazio e com `false`. Antes de trocar um operador pelo outro, pergunte o que significa ausência naquele campo.",
      },
      {
        question:
          "Você copiou o pedido com `{ ...pedido }`, mudou `copia.endereco.cidade` e o original mudou junto. Por quê?",
        answer:
          "Porque o espalhamento copia apenas o primeiro nível. `endereco` é um objeto, então a cópia recebeu a mesma referência, e as duas variáveis apontam para o mesmo endereço. Para mudar só a cidade, copie os níveis do caminho: `{ ...pedido, endereco: { ...pedido.endereco, cidade } }`. `structuredClone` também resolve, copiando tudo, mas custa mais e falha se houver função no objeto.",
      },
    ],
  }),

  defineTopic("fe-dom-e-eventos", {
    summary:
      "Como o JavaScript lê e altera a página: DOM, eventos, foco e teclado, elementos nativos que já trazem comportamento e um jeito organizado de escrever um componente sem framework.",
    why: "Framework nenhum dispensa o DOM: o foco que se perde ao fechar um painel, o clique que não chega ao botão e a lista que pula durante a rolagem se resolvem aqui. A IA costuma montar menu e janela com `div` e clique, o que funciona com mouse e falha para quem usa teclado ou leitor de tela. Quem já escreveu um componente à mão enxerga esse defeito em segundos e sabe quando um elemento nativo resolve tudo de graça.",
    subtopics: [
      {
        id: "fe-dom-e-eventos--ler-e-alterar",
        text: "Ler e alterar a árvore: `querySelector`, `closest`, `dataset` e `classList`; texto entra por `textContent`, e `innerHTML` com dado vindo de fora abre caminho para XSS (cross-site scripting, a injeção de script na página)",
      },
      {
        id: "fe-dom-e-eventos--criar-em-lote",
        text: "Criar em lote: `<template>` com `cloneNode(true)`, `append` e `replaceChildren`; intercalar leitura de medida (`offsetHeight`) com escrita de estilo força o navegador a refazer o layout várias vezes na mesma tarefa",
      },
      {
        id: "fe-dom-e-eventos--fluxo-do-evento",
        text: "Fluxo do evento: captura, alvo e borbulhamento; `target` é onde nasceu, `currentTarget` é quem está ouvindo; com delegação, um ouvinte no pai atende itens que ainda nem existem",
      },
      {
        id: "fe-dom-e-eventos--controle-dos-ouvintes",
        text: "Controle dos ouvintes: `preventDefault` cancela a ação padrão, `stopPropagation` esconde o evento de quem está acima (use raramente), e a opção `signal` de `addEventListener` remove todos os ouvintes de um componente com um único `abort()`",
      },
      {
        id: "fe-dom-e-eventos--teclado-e-foco",
        text: "Teclado e foco: `keydown` com `event.key`, `tabindex` de valor `0` e `-1`, foco devolvido a quem abriu o painel, contorno visível com `:focus-visible` e atenção a `event.isComposing` quando a pessoa digita com editor de método de entrada",
      },
      {
        id: "fe-dom-e-eventos--nativo-primeiro",
        text: "Nativo primeiro: `<dialog>` com `showModal()`, atributo `popover`, `<details>` e `<select>` já trazem parte do foco, da tecla `Esc` e da camada superior; confira o Baseline na MDN e descubra o que ainda fica por sua conta",
      },
      {
        id: "fe-dom-e-eventos--aria-e-promessa",
        text: "ARIA é promessa de comportamento: `role`, `aria-expanded`, `aria-controls` e `aria-selected` contam o estado, mas não criam teclado nem foco; siga o padrão do guia APG (ARIA Authoring Practices, do W3C) inteiro ou não use o papel",
      },
      {
        id: "fe-dom-e-eventos--observadores",
        text: "Observadores no lugar de ouvintes de rolagem: `IntersectionObserver` avisa quando algo entra na tela, `ResizeObserver` quando muda de tamanho e `MutationObserver` quando a árvore muda; todos se desligam com `disconnect()`",
      },
      {
        id: "fe-dom-e-eventos--componente-sem-framework",
        text: "Componente sem framework: uma função recebe o elemento raiz, guarda o estado num lugar só, desenha a partir dele, avisa o mundo com `CustomEvent` e devolve `destroy()`; elemento personalizado é a versão padronizada dessa ideia",
      },
    ],
    tools: [
      "Painel Elements do DevTools, com a árvore de acessibilidade e a lista de ouvintes do elemento",
      "Leitor de tela do seu sistema: NVDA no Windows, VoiceOver no macOS ou Orca no Linux",
      "Guia de padrões ARIA do W3C (APG), com exemplos que dá para testar no teclado",
      "Vite com o modelo `vanilla-ts` para um projeto sem framework",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: Event bubbling (borbulhamento e delegação)",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C APG: padrões de componentes acessíveis",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/",
        free: true,
        lang: "en",
        note: "Teclado, papéis e estados de cada padrão. Leia o do componente que você vai construir.",
      },
      {
        kind: "documentacao",
        title: "MDN: Popover API",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API",
        free: true,
        lang: "en",
        note: "Camada superior e fechamento por clique fora, sem biblioteca.",
      },
      {
        kind: "documentacao",
        title: "MDN: Using custom elements",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro a tabela de teclado do componente e só depois peça código. Quando a resposta chegar, teste sem mouse antes de ler. Use a IA para comparar a implementação com o padrão do W3C, item por item, exigindo a linha de código que comprova cada um.",
      prompt: `Revise um componente de interface escrito sem framework. Você é revisor: aponte e justifique, não reescreva tudo.

<componente>
O que é: [ex.: abas, menu de ações, janela de confirmação]
Padrão que ele diz seguir: [link do padrão no APG do W3C, ou "nenhum"]
Navegadores que preciso atender: [ex.: os do Baseline amplamente disponível]
</componente>

<codigo>
[HTML, CSS e JavaScript]
</codigo>

<tarefa>
1. Existe elemento HTML nativo que faz isso? Se sim, diga o que ele já entrega e o que eu ainda teria de escrever. Se a troca compensar, pare aqui e recomende.
2. Monte uma tabela com: comportamento esperado de teclado e foco, linha do código que atende, situação (atende, falta, errado).
3. Confira nome acessível, papel e estado de cada parte interativa.
4. Procure vazamento: ouvintes, observadores e temporizadores que continuam vivos depois de remover o componente.
5. Procure texto de fora entrando por innerHTML.
</tarefa>

<regras>
- Só marque "atende" se puder citar a linha. Na dúvida, escreva "não verificado" e diga como testar à mão.
- Não acrescente atributo ARIA sem dizer qual comportamento ele promete.
- Ordene os problemas por quem fica impedido de usar, não por facilidade de conserto.
</regras>

Pronto quando: toda linha da tabela tem evidência ou um teste manual descrito, e eu sei qual é o primeiro conserto.`,
    },
    challenge:
      "Construa abas (tabs) sem biblioteca seguindo o padrão do W3C: setas trocam de aba, `Home` e `End` vão às pontas, `Tab` entra no painel. Use uma função que recebe o elemento raiz e devolve `destroy()`. Coloque duas instâncias na mesma página e prove que uma não interfere na outra. Sem JavaScript, o conteúdo de todas as abas precisa continuar legível. Entregue o código, a tabela de teclado com o resultado de cada tecla e uma gravação ou relato do teste com leitor de tela.",
    mastery: [
      "Explica o caminho do evento e usa delegação numa lista que cresce.",
      "Opera o componente inteiro sem mouse e devolve o foco ao lugar certo.",
      "Troca um componente feito com `div` por elemento nativo e diz o que ganhou.",
      "Remove o componente sem deixar ouvinte, observador ou temporizador vivo.",
    ],
    selfCheck: [
      {
        question:
          "Você ligou o clique em cada item da lista, mas os itens adicionados depois não respondem. Por quê?",
        answer:
          "Porque `querySelectorAll` encontrou só os itens que existiam naquele momento, e os ouvintes ficaram neles. Em vez de repetir a ligação a cada inclusão, coloque um ouvinte na lista e use `event.target.closest('[data-acao]')` para descobrir em qual item o clique nasceu. O evento borbulha até o pai, então itens futuros já são atendidos, e há um só ouvinte para remover.",
      },
      {
        question: "O que falta em um `div` com clique para ele ser um botão?",
        answer:
          'Entrar na ordem do teclado, reagir a `Enter` e a espaço, anunciar o papel de botão, ter estado desabilitado de verdade e participar do envio de formulário. Dá para recriar quase tudo com `tabindex`, `role` e ouvintes, e cada pedaço é uma chance de erro. `<button type="button">` traz o conjunto pronto; o estilo padrão se remove com poucas linhas de CSS.',
      },
      {
        question: "O que `showModal()` resolve e o que continua sendo trabalho seu?",
        answer:
          "Ele põe o `<dialog>` na camada superior, deixa o restante da página inerte, permite estilizar `::backdrop`, fecha com `Esc` e devolve o foco ao elemento anterior. Continuam com você o nome acessível (em geral com `aria-labelledby`), a escolha de quem recebe o primeiro foco, a confirmação quando há texto não salvo e a ação de fechar visível para quem usa toque.",
      },
    ],
  }),

  defineTopic("fe-assincrono-e-rede", {
    summary:
      "O que acontece entre o clique e o dado na tela: laço de eventos, promessas, `fetch`, cancelamento, respostas fora de ordem e leitura de resposta em pedaços, com cada espera e cada erro desenhados.",
    why: "Na sua máquina a resposta chega em poucos milissegundos; no celular de quem usa, ela atrasa, chega fora de ordem ou não chega. É aí que a busca mostra o resultado da palavra anterior, o botão envia duas vezes e o carregamento gira para sempre. Esses defeitos raramente aparecem num teste rápido, e código gerado por IA costuma tratar só o caminho feliz. Aprender a provocar a falha de propósito é o que separa demonstração de produto.",
    subtopics: [
      {
        id: "fe-assincrono-e-rede--laco-de-eventos",
        text: "Laço de eventos: cada tarefa roda até o fim, depois se esvaziam as microtarefas (as continuações de promessas) e só então o navegador tem chance de pintar; um cálculo longo segura clique, digitação e rolagem",
      },
      {
        id: "fe-assincrono-e-rede--promessas-e-concorrencia",
        text: "Promessas e concorrência: `await` em sequência soma as esperas; `Promise.all` corre junto e falha na primeira rejeição, `allSettled` espera todas e conta o resultado de cada uma, `any` fica com o primeiro sucesso",
      },
      {
        id: "fe-assincrono-e-rede--fetch-sem-ilusao",
        text: "`fetch` sem ilusão: a promessa só é rejeitada em falha de rede, bloqueio ou cancelamento; resposta 404 ou 500 chega como sucesso, então verifique `response.ok`, prepare-se para corpo que não é JSON e valide o formato do dado",
      },
      {
        id: "fe-assincrono-e-rede--cancelamento-e-prazo",
        text: "Cancelamento e prazo: `AbortController` interrompe, `AbortSignal.timeout(ms)` limita a espera e `AbortSignal.any([...])` junta os dois; no `catch`, `error.name` vale `TimeoutError` no prazo e `AbortError` no cancelamento, e só o prazo pede mensagem na tela, porque cancelar foi escolha da pessoa",
      },
      {
        id: "fe-assincrono-e-rede--respostas-fora-de-ordem",
        text: "Respostas fora de ordem: numa busca com digitação, a resposta antiga pode chegar por último e sobrescrever a certa; cancele o pedido anterior ou descarte o que não corresponde à consulta atual (esperar a pessoa parar de digitar só diminui o volume)",
      },
      {
        id: "fe-assincrono-e-rede--repetir-com-criterio",
        text: "Repetir com critério: só o que pode ser repetido sem dano, com espera crescente e um pouco de acaso, respeitando `Retry-After`; para criar pedido ou pagamento, use uma chave de idempotência que o servidor reconheça",
      },
      {
        id: "fe-assincrono-e-rede--estados-da-espera",
        text: 'Estados da espera: carregando, vazio, erro, parcial, desatualizado e sem conexão são telas a desenhar; a mudança precisa chegar também ao leitor de tela, com `role="status"` (critério 4.1.3 da WCAG, mensagens de status)',
      },
      {
        id: "fe-assincrono-e-rede--resposta-em-pedacos",
        text: "Resposta em pedaços: `response.body` é um fluxo que se lê com `getReader()`; o pedaço corta onde quiser, até no meio de uma letra acentuada ou de uma linha, então decodifique com `TextDecoderStream` e guarde a sobra até completar",
      },
      {
        id: "fe-assincrono-e-rede--origem-e-credencial",
        text: "Origem e credencial: CORS (compartilhamento entre origens) é uma trava do navegador que só o servidor libera; chave de API no código do front é pública, por isso a chamada passa por um servidor seu",
      },
    ],
    tools: [
      "Painel Network do DevTools, com limitação de velocidade e modo offline",
      "Um servidor falso em Node.js que atrasa e falha de propósito",
      "Painel Performance do DevTools para ver tarefas longas",
      "Vitest com temporizadores simulados para testar prazo e repetição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: usando promises",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: usando Fetch",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: AbortSignal (prazo e cancelamento)",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: Using readable streams",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams",
        free: true,
        lang: "en",
        note: "Base para a resposta em fluxo das telas com IA, na fase 6.",
      },
      {
        kind: "documentacao",
        title: "MDN: JavaScript execution model",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model",
        free: true,
        lang: "en",
        note: "Pilha, fila de tarefas e a garantia de rodar até o fim.",
      },
    ],
    ai: {
      strategy:
        "Peça primeiro a lista de falhas possíveis e só depois o código. Exija um teste que reproduza cada falha, com atraso controlado. Quando a IA disser que tratou o erro, provoque: desligue a rede, devolva HTML no lugar de JSON e troque de página no meio do pedido.",
      prompt: `Atue como engenheiro de confiabilidade de front-end. Quero descobrir como esta chamada de rede falha antes que uma pessoa descubra.

<contexto>
O que a pessoa está fazendo: [ex.: digitando para buscar um cliente]
Rota e formato esperado: [método, URL de exemplo, JSON de exemplo]
Pode ser repetida sem dano? [sim, não, não sei]
Limite de espera aceitável: [ex.: depois de 1 s a pessoa precisa ver que algo acontece]
</contexto>

<codigo>
[função ou componente atual]
</codigo>

<etapa_1>
Liste as falhas possíveis nesta ordem: resposta lenta, fora de ordem, repetida, vazia, com status de erro, com corpo em formato inesperado, cancelada, sem conexão. Para cada uma diga: o que o código atual faz (cite a linha), o que a pessoa vê e o que deveria ver. Pare e espere meu ok.
</etapa_1>

<etapa_2>
Escreva um teste que reproduza cada falha que eu aprovar, com temporizador simulado ou servidor falso. Mostre os testes falhando. Depois corrija, uma falha por vez.
</etapa_2>

<regras>
- Cancelamento pedido pela pessoa não vira mensagem de erro.
- Não esconda erro com catch vazio nem com valor padrão silencioso.
- Não acrescente biblioteca. Se achar que uma resolve melhor, explique em 3 linhas e deixe a decisão comigo.
</regras>

Pronto quando: cada falha aprovada tem um teste que falhava e agora passa, com a saída do comando colada.`,
    },
    challenge:
      "Crie em Node.js um servidor de busca que atrasa cada resposta em tempo aleatório, falha uma vez a cada cinco e às vezes devolve HTML. Faça uma busca com digitação sem framework que cancele o pedido anterior, tenha prazo, repita uma única vez o que pode ser repetido e mostre os estados carregando, vazio, erro e resultado. Antes de corrigir, grave a versão ingênua mostrando a resposta velha. Entregue o servidor, as duas versões e uma tabela com cada falha provocada, o que a pessoa via antes e o que vê agora.",
    mastery: [
      "Explica com um exemplo por que a promessa resolve antes do `setTimeout` de zero.",
      "Reproduz de propósito uma resposta fora de ordem e a corrige.",
      "Trata 404, corpo inválido, prazo e cancelamento como casos diferentes.",
      "Lê uma resposta em fluxo sem quebrar acento nem linha.",
      "Decide se uma operação pode ser repetida e justifica.",
    ],
    selfCheck: [
      {
        question:
          "Em que ordem saem as mensagens de um `setTimeout` de zero, de uma promessa já resolvida e de um `console.log` comum?",
        answer:
          "Primeiro o `console.log`, porque faz parte da tarefa em execução. Depois a continuação da promessa, que é microtarefa e roda assim que a tarefa atual termina. Por último o `setTimeout`, que agenda uma nova tarefa. Zero não significa agora, e sim assim que houver vez na fila. Entre uma tarefa e outra o navegador pode pintar; entre microtarefas, não.",
      },
      {
        question: "A tela diz que salvou, mas o servidor respondeu 500. O que o código esqueceu?",
        answer:
          "Verificar `response.ok` ou `response.status`. Para o `fetch`, receber qualquer resposta HTTP é sucesso: a promessa só é rejeitada quando a rede falha, o navegador bloqueia ou alguém cancela. O correto é testar o status, ler o corpo do erro com cuidado, porque ele pode não ser JSON, e só mostrar a confirmação quando o servidor confirmou.",
      },
      {
        question:
          "A busca espera 300 ms depois da última tecla antes de chamar a API. Isso evita resultado trocado?",
        answer:
          "Não. A espera reduz a quantidade de pedidos, mas dois deles ainda podem estar em andamento quando a pessoa digita devagar, e o mais antigo pode chegar por último. Quem resolve a corrida é o cancelamento do pedido anterior com `AbortController`, ou a comparação da resposta com a consulta atual antes de mostrar. As duas técnicas se somam: uma poupa rede, a outra garante o resultado certo.",
      },
    ],
  }),

  defineTopic("fe-typescript", {
    summary:
      "TypeScript para modelar o que a tela pode e não pode ser: uniões que descrevem estados, estreitamento de tipo, tipos derivados de uma fonte só e validação do que vem de fora.",
    why: "Um componente com `carregando`, `erro` e `dados` soltos aceita estar carregando com erro e com dados ao mesmo tempo, e em algum momento alguém vê isso. Um tipo bem desenhado torna a combinação impossível de escrever, e o compilador aponta cada lugar que esqueceu um caso. O mesmo vale para a IA: com tipos precisos ela erra menos, e o erro aparece no editor em vez de aparecer na tela do cliente.",
    subtopics: [
      {
        id: "fe-typescript--o-que-some-na-execucao",
        text: "O que some na execução: os tipos são apagados e o navegador roda JavaScript comum; por isso `JSON.parse` e `response.json()` não garantem nada, e escrever `as Pedido` em cima do resultado é promessa sem prova",
      },
      {
        id: "fe-typescript--rigor-da-configuracao",
        text: "Rigor da configuração: `strict` ligado (passou a ser o padrão no TypeScript 6.0, mas deixe escrito), `noUncheckedIndexedAccess` para lembrar que `lista[0]` pode não existir e `tsc --noEmit` como checagem no CI",
      },
      {
        id: "fe-typescript--uniao-discriminada",
        text: "União discriminada para o estado da tela: `{ tipo: 'carregando' } | { tipo: 'erro'; mensagem: string } | { tipo: 'pronto'; itens: Item[] }`; o campo em comum diz o caso, e cada caso só tem os dados que fazem sentido nele",
      },
      {
        id: "fe-typescript--caso-esquecido-vira-erro",
        text: "Caso esquecido vira erro de compilação: no `default` do `switch`, `const nunca: never = estado` deixa de compilar assim que alguém cria um estado novo e não o trata; é a rede de segurança para mudar o modelo sem caçar arquivos",
      },
      {
        id: "fe-typescript--estreitamento",
        text: "Estreitamento: `typeof`, `in`, `Array.isArray`, comparação com literal e função com retorno `valor is Tipo`; `unknown` obriga a verificar antes de usar, `any` desliga a checagem e se espalha por quem consome",
      },
      {
        id: "fe-typescript--fonte-unica",
        text: "Fonte única: `as const` congela a lista de opções, `(typeof OPCOES)[number]` tira o tipo dela, `satisfies` confere o formato sem trocar o tipo inferido (junte `as const` quando quiser o valor exato), e `Pick`, `Omit` e `Record` derivam o resto em vez de repetir",
      },
      {
        id: "fe-typescript--opcoes-que-se-excluem",
        text: "Opções que se excluem: um botão que é link ou ação se descreve com duas formas, `{ href: string; onClick?: never }` e `{ onClick: () => void; href?: never }`; sem o `?: never`, ou um campo `tipo` que as separe, o TypeScript aceita os dois juntos; cinco booleanos soltos são trinta e duas combinações que ninguém testou",
      },
      {
        id: "fe-typescript--genericos-com-motivo",
        text: "Genéricos com motivo: servem para ligar a entrada à saída, como numa tabela que recebe `Linha[]` e devolve `Linha` no clique; parâmetro de tipo que aparece uma vez só costuma ser enfeite",
      },
      {
        id: "fe-typescript--validar-na-fronteira",
        text: "Validar na fronteira: dado de rede, URL, formulário e armazenamento entra como `unknown` e passa por um validador (escrito à mão ou com biblioteca de esquema, como Zod); de um esquema só saem a checagem em execução e o tipo",
      },
    ],
    tools: [
      "Playground oficial do TypeScript, para testar uma ideia sem projeto",
      "`tsc --noEmit` no terminal e no CI",
      "Biblioteca de esquema (Zod ou Valibot) para validar dados de fora",
      "Editor com informação de tipo ao passar o cursor e renomeação segura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "TypeScript Handbook: Narrowing",
        url: "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
        free: true,
        lang: "en",
        note: "Estreitamento, uniões discriminadas e checagem de caso esquecido.",
      },
      {
        kind: "documentacao",
        title: "TypeScript for JavaScript Programmers",
        url: "https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html",
        free: true,
        lang: "en",
        note: "Primeira leitura para quem já escreve JavaScript.",
      },
      {
        kind: "documentacao",
        title: "Referência do tsconfig",
        url: "https://www.typescriptlang.org/tsconfig/",
        free: true,
        lang: "en",
        note: "Confira aqui o padrão de cada opção na versão que você usa.",
      },
      {
        kind: "ferramenta",
        title: "TypeScript Playground",
        url: "https://www.typescriptlang.org/play/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe o tipo antes de pedir a implementação e entregue o tipo como contrato. Quando a IA travar num erro, ela tende a resolver com `as` ou `any`: trate cada um deles como pergunta de revisão. Peça contraexemplos, ou seja, estados absurdos que o seu tipo ainda aceita.",
      prompt: `Ajude a modelar em TypeScript os estados de uma tela, para que combinação absurda não compile.

<tela>
O que ela faz: [ex.: envio de documento com análise]
Passos da pessoa: [liste em ordem]
O que pode dar errado: [liste]
Dados que vêm do servidor: [cole um JSON de exemplo, com campos que podem faltar]
</tela>

<tipo_atual>
[cole o tipo, ou "não existe"]
</tipo_atual>

<etapa_1>
Liste até 8 estados absurdos que o tipo atual permite, em frases sobre a tela (ex.: "mostra erro e sucesso juntos"). Se não houver tipo atual, liste os que uma versão com booleanos soltos permitiria.
</etapa_1>

<etapa_2>
Proponha uma união discriminada. Para cada caso, diga de quais casos se chega nele e o que a pessoa vê.
</etapa_2>

<etapa_3>
Escreva a função que recebe unknown do servidor e devolve o dado validado ou uma falha descrita. Sem any e sem as.
</etapa_3>

<regras>
- Configuração: strict e noUncheckedIndexedAccess ligados.
- Não use tipo condicional ou mapeado se uma união simples resolver.
- Inclua testes de tipo: linhas com // @ts-expect-error que provem que o absurdo não compila.
</regras>

Pronto quando: cada estado absurdo da etapa 1 tem uma linha @ts-expect-error correspondente, e a troca de estado sem tratamento quebra a compilação num switch de exemplo.`,
    },
    challenge:
      "Pegue um componente real, seu ou de um repositório aberto, que use três ou mais booleanos para o estado. Conte as combinações possíveis e quantas fazem sentido. Remodele com união discriminada, use `never` para cobrar todos os casos e valide a resposta da rede a partir de `unknown`. Prove com pelo menos seis linhas `// @ts-expect-error` que os absurdos não compilam mais. Entregue o antes e depois, a contagem, a saída limpa de `tsc --noEmit` e uma nota sobre um caso em que o tipo ficou complexo demais e você recuou.",
    mastery: [
      "Troca booleanos soltos por uma união em que cada caso só tem seus dados.",
      "Faz o compilador apontar todos os lugares que esqueceram um estado novo.",
      "Explica por que `as` não valida nada e valida dado externo a partir de `unknown`.",
      "Deriva tipos de uma lista ou esquema em vez de manter duas verdades.",
    ],
    selfCheck: [
      {
        question:
          "A API passou a devolver `null` num campo, o TypeScript não reclamou e a tela quebrou. O que houve?",
        answer:
          "O tipo descrevia o que você esperava, não o que chegou. Tipos são apagados na compilação, então ninguém conferiu a resposta de verdade, e `response.json()` devolve `any`, que aceita qualquer anotação. A defesa é validar na fronteira: tratar a resposta como `unknown`, checar o formato com um validador e só então chamá-la de `Pedido`. A partir daí, para dentro do sistema, o tipo passa a ser confiável.",
      },
      {
        question:
          "Qual é a diferença entre anotar `const tema: Tema = {...}` e escrever `const tema = {...} satisfies Tema`?",
        answer:
          "A anotação confere o formato e passa a enxergar a constante como `Tema`: uma chave opcional que você preencheu volta a ser talvez ausente para quem lê. `satisfies` confere o mesmo formato e mantém o tipo inferido, com as chaves que você escreveu; o literal só sobra quando o tipo pede literais ou com `as const satisfies Tema`, porque `cor: string` continua sendo `string`. Ele é útil em mapas de configuração, em que você quer o aviso de chave errada e também o autocompletar preciso.",
      },
      {
        question: "Quando um tipo mais esperto deixa de valer a pena?",
        answer:
          "Quando a mensagem de erro fica mais difícil que o defeito que ele evita, ou quando só quem escreveu consegue alterar. Tipo é parte da interface com a equipe. Prefira união simples, nomes claros e validação em execução na fronteira. Um bom teste é pedir a um colega para acrescentar um caso: se ele precisar entender tipos condicionais aninhados para isso, simplifique.",
      },
    ],
  }),

  defineTopic("fe-ferramentas-e-build", {
    summary:
      "O caminho do código até o navegador e as ferramentas que avisam cedo: pacotes e arquivo de trava, servidor de desenvolvimento e build, lint e formatador, Git em passos pequenos e DevTools para investigar.",
    why: "Boa parte do tempo perdido em front-end não está na tela: está na dependência que mudou sozinha, no build que só falha no servidor e na mudança enorme que ninguém consegue revisar. Com um agente escrevendo código, isso se multiplica, porque ele instala pacote, mexe em configuração e altera vinte arquivos em um minuto. Ferramenta bem configurada é a que recusa o erro antes de você precisar encontrá-lo.",
    subtopics: [
      {
        id: "fe-ferramentas-e-build--pacotes-e-trava",
        text: "Pacotes e trava: `package.json` declara faixas de versão, o arquivo de trava (`package-lock.json`) fixa o que foi instalado, e `npm ci` no servidor instala exatamente aquilo ou falha; o arquivo de trava vai para o Git",
      },
      {
        id: "fe-ferramentas-e-build--antes-de-instalar",
        text: "Antes de instalar: o navegador já faz isso? Quem mantém, qual a licença, quanto pesa, roda script na instalação? IA às vezes sugere pacote que não existe, e alguém pode registrar esse nome com código malicioso: confira no registro",
      },
      {
        id: "fe-ferramentas-e-build--desenvolvimento-e-build",
        text: "Desenvolvimento e build são mundos diferentes: o servidor local entrega módulos na hora, o build junta, divide, elimina código não usado e põe um resumo do conteúdo no nome do arquivo; sempre abra a versão de produção antes de publicar",
      },
      {
        id: "fe-ferramentas-e-build--tipo-nao-e-build",
        text: "Remover tipos não é checar tipos: o Vite só transforma o TypeScript, sem verificar; por isso `tsc --noEmit` precisa ser um passo próprio, no editor e no CI",
      },
      {
        id: "fe-ferramentas-e-build--lint-e-formatador",
        text: "Lint e formatador: o formatador acaba com discussão de espaço; o lint pega defeito (dependência de efeito, promessa solta, imagem sem texto alternativo); regra desligada pede comentário com o motivo",
      },
      {
        id: "fe-ferramentas-e-build--git-em-passos-pequenos",
        text: "Git em passos pequenos: um commit por ideia, `git diff --staged` antes de registrar, `git bisect` para achar a mudança que quebrou e `git worktree` para comparar duas direções lado a lado",
      },
      {
        id: "fe-ferramentas-e-build--segredo-no-pacote",
        text: "Segredo no pacote: variável com prefixo `VITE_` ou `NEXT_PUBLIC_` vai parar no JavaScript do navegador e qualquer pessoa a lê; chave secreta só existe no servidor, e a que vazou se troca, não se apaga do histórico",
      },
      {
        id: "fe-ferramentas-e-build--devtools-por-pergunta",
        text: "DevTools por pergunta: por que está assim (Elements), o que chegou e quando (Network), o que travou (Performance), por onde passou (ponto de parada em Sources), como fica com menos movimento ou outro esquema de cor (aba Rendering)",
      },
    ],
    tools: [
      "Node.js com npm e o arquivo de trava versionado",
      "Vite para projeto sem framework ou com React puro",
      "Biome, ou ESLint com Prettier, configurado no editor e no CI",
      "Git com ramos curtos e revisão do diff antes do commit",
      "Chrome DevTools ou as ferramentas equivalentes do Firefox",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Vite: guia inicial",
        url: "https://vite.dev/guide/",
        free: true,
        lang: "en",
        note: "Criação do projeto, comandos e navegadores atendidos.",
      },
      {
        kind: "documentacao",
        title: "Vite: recursos e TypeScript",
        url: "https://vite.dev/guide/features",
        free: true,
        lang: "en",
        note: "Explica por que a checagem de tipos roda à parte.",
      },
      {
        kind: "documentacao",
        title: "Chrome DevTools",
        url: "https://developer.chrome.com/docs/devtools",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "Capítulos 2 e 3 bastam para começar.",
      },
    ],
    ai: {
      strategy:
        "Dê à IA os comandos de verificação e exija a saída deles. Para configuração, informe a versão exata que está no seu `package.json`, porque exemplo antigo de ferramenta de build é a alucinação mais comum aqui. Dependência nova só entra depois de você abrir a página do pacote.",
      prompt: `Audite as ferramentas deste projeto de front-end. Não altere nada antes do meu ok.

<projeto>
package.json: [cole]
Arquivos de configuração: [tsconfig, vite.config ou next.config, lint]
Fluxo do CI: [cole o arquivo ou descreva]
O que mais me atrapalha hoje: [ex.: o build passa local e falha no servidor]
</projeto>

<perguntas>
1. Quais checagens existem (tipo, lint, teste, build) e quais rodam no CI? Aponte a que falta.
2. Alguma dependência está sem uso, duplicada, abandonada ou substituível por recurso do navegador? Diga como verificou.
3. Alguma variável de ambiente exposta ao navegador parece segredo?
4. Alguma regra de lint foi desligada sem motivo escrito?
5. O que faz o build local e o do CI serem diferentes?
</perguntas>

<regras>
- Baseie-se na versão instalada, não na mais nova que você conhece. Se uma opção de configuração não estiver na documentação dessa versão, não sugira.
- Para cada achado: evidência (arquivo e linha), risco em uma frase, conserto e como provar que funcionou.
- No máximo 7 achados, do maior risco ao menor. Se estiver bom, diga que está bom.
- Não sugira trocar de ferramenta, a menos que a atual impeça um conserto.
</regras>

Pronto quando: cada achado tem evidência e comando de verificação, e eu consigo escolher o primeiro em um minuto.`,
    },
    challenge:
      "Crie um projeto com `npm create vite@latest` em TypeScript e configure formatador, lint, `tsc --noEmit` e um CI que rode tudo. Depois quebre o projeto de seis jeitos, um por ramo: erro de tipo, variável sem uso, imagem sem texto alternativo, dependência fora do arquivo de trava, segredo em variável pública e teste vermelho. Registre qual ferramenta pegou cada um e qual passou despercebido. Por fim, acrescente uma biblioteca pesada e compare o tamanho do build antes e depois. Entregue a tabela e o repositório.",
    mastery: [
      "Explica a diferença entre `npm install` e `npm ci` e o papel do arquivo de trava.",
      "Mostra qual checagem barra cada tipo de defeito e o que ainda passa.",
      "Avalia uma dependência nova por necessidade, peso, licença e manutenção.",
      "Encontra com `git bisect` ou com o DevTools a origem de um defeito, sem chute.",
    ],
    selfCheck: [
      {
        question:
          "O projeto roda no seu computador, o build passa e há erro de tipo no código. Como isso é possível?",
        answer:
          "Porque ferramentas como o Vite retiram as anotações de tipo e seguem adiante, sem conferir se estão corretas. É uma escolha de velocidade: a transformação olha arquivo por arquivo, enquanto a checagem precisa do projeto inteiro. A verificação fica com `tsc --noEmit`, que deve rodar no editor e no CI como passo separado e obrigatório.",
      },
      {
        question:
          "Coloquei a chave da API de IA em `NEXT_PUBLIC_API_KEY` e tirei do repositório. Está protegida?",
        answer:
          "Não. O prefixo existe justamente para incluir o valor no JavaScript entregue ao navegador, onde qualquer pessoa o encontra no painel Network ou no próprio arquivo. A chamada precisa passar por uma rota do seu servidor, que guarda a chave, identifica quem pede e limita o uso. Como a chave já foi publicada, revogue e gere outra: apagar do código não desfaz a exposição.",
      },
      {
        question: "O agente sugeriu instalar um pacote que você nunca viu. O que conferir antes?",
        answer:
          "Primeiro, se ele existe e é o que diz ser: abra a página no registro, veja o repositório ligado, quem publica e há quanto tempo. Nome parecido com o de um pacote famoso é sinal de alerta. Depois, se você precisa dele: talvez o navegador ou vinte linhas resolvam. Por fim, licença, peso no pacote final e scripts que rodam na instalação. Se passar, instale num commit só dele, para ser fácil de reverter.",
      },
    ],
  }),
];
