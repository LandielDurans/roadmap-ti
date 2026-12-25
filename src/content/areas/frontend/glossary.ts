import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos/maiúsculas).
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "fe-abortcontroller",
    term: "AbortController",
    definition:
      "Objeto do navegador que cancela trabalho em andamento, como um `fetch` ou um fluxo de resposta de IA, por meio de um sinal compartilhado. Sem ele, a busca antiga pode chegar depois da nova e trocar o resultado certo pelo errado.",
    topicIds: ["fe-assincrono-e-rede", "fe-respostas-em-streaming"],
    seeAlso: ["fe-promessa", "fe-streaming"],
  },
  {
    id: "fe-aprovacao-humana",
    term: "Aprovação humana",
    expansion: "Human in the loop",
    definition:
      "Ponto em que o agente para e espera uma pessoa autorizar antes de uma ação que custa, publica, apaga ou envia. Só funciona se a tela mostrar o que vai mudar, com que dado e como desfazer; confirmação repetida e vaga vira clique automático.",
    topicIds: ["fe-aprovacao-de-agentes", "fe-confianca-e-fontes"],
    seeAlso: ["fe-copiloto", "fe-interface-generativa"],
  },
  {
    id: "fe-aria",
    term: "ARIA",
    expansion: "Accessible Rich Internet Applications",
    definition:
      "Atributos que informam papel, estado e nome de um componente à tecnologia assistiva. Mudam o anúncio, não o comportamento: um `role` errado ou sem o teclado correspondente atrapalha mais do que a falta dele, e por isso o elemento HTML nativo vem primeiro.",
    topicIds: ["fe-acessibilidade", "fe-html-semantico"],
    seeAlso: ["fe-arvore-de-acessibilidade", "fe-nome-acessivel", "fe-html-semantico"],
  },
  {
    id: "fe-arvore-de-acessibilidade",
    term: "Árvore de acessibilidade",
    definition:
      "Versão da página que o navegador monta a partir do DOM para entregar a leitores de tela e outros recursos, com papel, nome e estado de cada elemento. Dá para inspecionar no DevTools e ver se um botão chega ali como botão.",
    topicIds: ["fe-acessibilidade", "fe-como-o-navegador-monta-a-tela"],
    seeAlso: ["fe-dom", "fe-nome-acessivel", "fe-leitor-de-tela"],
  },
  {
    id: "fe-atualizacao-otimista",
    term: "Atualização otimista",
    definition:
      "Mostrar o resultado da ação antes da confirmação do servidor e desfazer se ela falhar. Deixa a interface ágil em ações leves e reversíveis; é má ideia em pagamento ou exclusão, em que mostrar sucesso falso custa caro.",
    topicIds: ["fe-dados-e-mutacoes"],
    seeAlso: ["fe-server-action", "fe-revalidacao"],
  },
  {
    id: "fe-baseline",
    term: "Baseline",
    definition:
      "Classificação, exibida na MDN, que resume se um recurso da web já funciona nos principais navegadores: recém-disponível quando chega a todos, amplamente disponível depois de 30 meses. Consulte antes de adotar um recurso novo e planeje a alternativa para quem não tem.",
    topicIds: ["fe-css-moderno", "fe-responsivo-e-container-queries"],
    seeAlso: ["fe-melhoria-progressiva"],
  },
  {
    id: "fe-briefing",
    term: "Briefing",
    definition:
      "Descrição curta do que precisa ser criado: pessoa, momento, tarefa, conteúdo real, restrições e critério de pronto. Vale para gente e para IA; adjetivo solto, como moderno ou limpo, não é briefing, porque qualquer tela cabe nele.",
    topicIds: ["fe-briefing-para-ia", "fe-direcao-de-arte-com-ia"],
    seeAlso: ["fe-direcao-de-arte", "fe-tela-generica"],
  },
  {
    id: "fe-camada-de-cascata",
    term: "Camada de cascata",
    expansion: "@layer",
    definition:
      "Forma de agrupar estilos e declarar qual grupo vence, independentemente da especificidade dos seletores dentro dele. Permite que os estilos do produto ganhem dos da biblioteca sem guerra de seletor nem `!important`.",
    topicIds: ["fe-css-moderno", "fe-componentes-e-estilo"],
    seeAlso: ["fe-cascata", "fe-especificidade"],
  },
  {
    id: "fe-cascata",
    term: "Cascata",
    definition:
      "Regra que decide qual declaração de CSS vale quando várias disputam o mesmo elemento: compara origem e importância, estilo em linha, camada, especificidade e, por fim, a ordem no código. Entender essa ordem resolve a maioria dos casos em que o estilo parece não pegar.",
    topicIds: ["fe-css-fundamentos", "fe-css-moderno"],
    seeAlso: ["fe-especificidade", "fe-camada-de-cascata"],
  },
  {
    id: "fe-cls",
    term: "CLS",
    expansion: "Cumulative Layout Shift",
    definition:
      "Core Web Vital que mede quanto o conteúdo visível muda de lugar sem a pessoa ter pedido. O bom é até 0,1. Imagem sem dimensão, aviso inserido no topo e troca de fonte são as causas mais comuns.",
    topicIds: ["fe-desempenho"],
    seeAlso: ["fe-core-web-vitals", "fe-lcp", "fe-inp"],
  },
  {
    id: "fe-componente-de-cliente",
    term: "Componente de cliente",
    expansion: "Client Component",
    definition:
      'Componente React cujo código vai para o navegador e por isso pode ter estado, evento e API do navegador. É marcado com `"use client"`, também participa do HTML inicial e leva junto tudo o que importa; mantenha a marca o mais perto possível da interação.',
    topicIds: ["fe-nextjs", "fe-desempenho"],
    seeAlso: ["fe-componente-de-servidor", "fe-hidratacao", "fe-divisao-de-codigo"],
  },
  {
    id: "fe-componente-de-servidor",
    term: "Componente de servidor",
    expansion: "Server Component",
    definition:
      "Componente React que roda só no servidor, ou no build, e não envia seu código ao navegador. Pode ler banco e segredo, mas não tem estado nem evento; o que ele passa a um componente de cliente atravessa a rede e fica visível.",
    topicIds: ["fe-nextjs", "fe-seguranca-no-front"],
    seeAlso: ["fe-componente-de-cliente", "fe-suspense", "fe-pre-renderizacao"],
  },
  {
    id: "fe-container-query",
    term: "Container query",
    definition:
      "Regra de CSS que adapta o componente ao espaço do recipiente em que ele está, e não à largura da janela. O recipiente precisa declarar `container-type`; o mesmo cartão pode então ser compacto na lateral e largo no centro.",
    topicIds: ["fe-responsivo-e-container-queries"],
    seeAlso: ["fe-tipografia-fluida", "fe-grid"],
  },
  {
    id: "fe-content-credentials",
    term: "Content Credentials",
    definition:
      "Registro assinado de origem e edições embutido em imagem, vídeo ou áudio, definido pelo padrão aberto C2PA. Mostra de onde a mídia diz ter vindo e se o registro foi adulterado; não prova que a cena é verdadeira, e a ausência dele não prova que é falsa.",
    topicIds: ["fe-conteudo-com-ia"],
    seeAlso: ["fe-voz", "fe-pauta"],
  },
  {
    id: "fe-contexto-de-empilhamento",
    term: "Contexto de empilhamento",
    expansion: "Stacking context",
    definition:
      "Grupo em que os valores de `z-index` são comparados entre si. `position` com `z-index`, `opacity` abaixo de 1, `transform` e `isolation: isolate` criam um grupo novo, o que explica por que um menu com `z-index` enorme ainda aparece atrás de outro elemento.",
    topicIds: ["fe-css-fundamentos", "fe-layout-flex-e-grid"],
    seeAlso: ["fe-modelo-de-caixa"],
  },
  {
    id: "fe-contraste",
    term: "Contraste",
    definition:
      "Razão de luminância entre duas cores, de 1:1 a 21:1. A WCAG 2.2 pede 4,5:1 no texto comum e 3:1 no texto grande (1.4.3) e nos componentes e ícones necessários (1.4.11); confira também sobre imagem, em foco e no tema escuro.",
    topicIds: ["fe-cor-e-contraste", "fe-acessibilidade"],
    seeAlso: ["fe-wcag", "fe-oklch", "fe-foco-visivel"],
  },
  {
    id: "fe-copiloto",
    term: "Copiloto",
    definition:
      "Assistente que trabalha dentro da tela em que a pessoa já está, com acesso ao contexto dela, e propõe em vez de assumir. Difere do chat isolado porque age sobre o objeto aberto, com prévia, edição e desfazer.",
    topicIds: ["fe-chat-e-copilotos", "fe-confianca-e-fontes"],
    seeAlso: ["fe-aprovacao-humana", "fe-interface-generativa", "fe-streaming"],
  },
  {
    id: "fe-core-web-vitals",
    term: "Core Web Vitals",
    definition:
      "Três métricas do Google para a experiência real: LCP (carregamento), INP (resposta) e CLS (estabilidade). A página passa quando as três estão no limite bom no percentil 75 das visitas; o INP substituiu o FID em 2024.",
    topicIds: ["fe-desempenho", "fe-publicar-e-medir"],
    seeAlso: ["fe-lcp", "fe-inp", "fe-cls", "fe-dados-de-campo"],
  },
  {
    id: "fe-critica-de-design",
    term: "Crítica de design",
    expansion: "Design critique",
    definition:
      "Conversa estruturada para melhorar um trabalho comparando o que ele faz com o objetivo dele. Tem escopo, papéis e registro; é diferente de aprovação, em que alguém diz sim ou não, e de disputa de gosto.",
    topicIds: ["fe-critica-de-design"],
    seeAlso: ["fe-heuristica", "fe-hierarquia-visual", "fe-teste-de-usabilidade"],
  },
  {
    id: "fe-csp",
    term: "CSP",
    expansion: "Content Security Policy",
    definition:
      "Cabeçalho HTTP que diz ao navegador de onde a página pode carregar e o que pode executar. Uma política estrita, com nonce ou hash, impede que um script injetado rode; comece em modo de relatório para não quebrar o site.",
    topicIds: ["fe-seguranca-no-front"],
    seeAlso: ["fe-nonce", "fe-xss", "fe-sanitizacao"],
  },
  {
    id: "fe-csrf",
    term: "CSRF",
    expansion: "Cross-Site Request Forgery",
    definition:
      "Ataque em que outro site faz o navegador da vítima enviar uma requisição com o cookie dela. Defende-se conferindo a origem da requisição ou um token e usando `SameSite` no cookie como camada extra, nunca como única proteção.",
    topicIds: ["fe-seguranca-no-front"],
    seeAlso: ["fe-xss", "fe-server-action"],
  },
  {
    id: "fe-curva-de-animacao",
    term: "Curva de animação",
    expansion: "Easing",
    definition:
      "Função que define como a velocidade varia ao longo do movimento. Entrada costuma desacelerar no fim, saída costuma acelerar; velocidade constante parece mecânica. Em CSS se escreve com `cubic-bezier()`, com `linear()` ou com palavras prontas como `ease-out`.",
    topicIds: ["fe-animacao-com-proposito"],
    seeAlso: ["fe-view-transition", "fe-movimento-reduzido"],
  },
  {
    id: "fe-dados-de-campo",
    term: "Dados de campo",
    expansion: "Field data ou RUM",
    definition:
      "Medições vindas de visitas reais, com aparelho, rede e comportamento de cada pessoa. Mostram a experiência que existe; o laboratório, com condição controlada, serve para reproduzir o problema e achar a causa.",
    topicIds: ["fe-desempenho", "fe-publicar-e-medir"],
    seeAlso: ["fe-core-web-vitals"],
  },
  {
    id: "fe-direcao-de-arte",
    term: "Direção de arte",
    definition:
      "Decisão sobre o que a peça deve transmitir e por quais meios: tipografia, cor, imagem, ritmo, tom. Com IA, é o papel que sobra para você: escolher uma direção com motivo, recusar o que foge dela e manter a coerência entre telas.",
    topicIds: ["fe-direcao-de-arte-com-ia", "fe-iterar-com-captura"],
    seeAlso: ["fe-briefing", "fe-repertorio", "fe-tela-generica"],
  },
  {
    id: "fe-divisao-de-codigo",
    term: "Divisão de código",
    expansion: "Code splitting",
    definition:
      "Separar o JavaScript em partes carregadas conforme a rota ou a interação, em vez de um arquivo único. Vale para o que é grande e pouco usado, como editor e gráfico; dividir demais troca tamanho por muitas requisições.",
    topicIds: ["fe-desempenho", "fe-ferramentas-e-build"],
    seeAlso: ["fe-componente-de-cliente", "fe-tarefa-longa"],
  },
  {
    id: "fe-dom",
    term: "DOM",
    expansion: "Document Object Model",
    definition:
      "Representação da página como árvore de objetos que o JavaScript lê e altera. É criada a partir do HTML, mas não é o HTML: depois dos scripts, os dois podem ser bem diferentes, e é o DOM que o navegador desenha.",
    topicIds: ["fe-dom-e-eventos", "fe-como-o-navegador-monta-a-tela"],
    seeAlso: ["fe-arvore-de-acessibilidade", "fe-hidratacao"],
  },
  {
    id: "fe-efeito",
    term: "Efeito",
    definition:
      "No React, código que sincroniza o componente com algo de fora dele, como assinatura, temporizador ou biblioteca sem React. Cálculo a partir de props e reação a clique não precisam de `useEffect`; usá-lo ali cria renderização extra e estado fora de sincronia.",
    topicIds: ["fe-estado-e-efeitos"],
    seeAlso: ["fe-estado-derivado", "fe-react-compiler"],
  },
  {
    id: "fe-escala-tipografica",
    term: "Escala tipográfica",
    definition:
      "Conjunto pequeno de tamanhos de texto com relação entre si, usado no lugar de valores soltos. Dá hierarquia previsível; entrelinha e largura de linha precisam acompanhar cada tamanho, porque título grande pede menos espaço proporcional.",
    topicIds: ["fe-tipografia", "fe-tokens-e-sistema-de-design"],
    seeAlso: ["fe-tipografia-fluida", "fe-token-de-design", "fe-hierarquia-visual"],
  },
  {
    id: "fe-espaco-negativo",
    term: "Espaço negativo",
    definition:
      "Área vazia entre e ao redor dos elementos. Não é sobra: agrupa o que está perto, separa assuntos e dá destaque ao que fica isolado. Quando tudo tem o mesmo espaço em volta, nada parece relacionado.",
    topicIds: ["fe-hierarquia-e-composicao"],
    seeAlso: ["fe-gestalt", "fe-hierarquia-visual"],
  },
  {
    id: "fe-especificidade",
    term: "Especificidade",
    definition:
      "Peso de um seletor CSS, contado em três colunas: ids, depois classes, atributos e pseudoclasses, depois elementos. Coluna maior vence qualquer quantidade da menor; `:where()` pesa zero e ajuda a escrever base fácil de sobrescrever.",
    topicIds: ["fe-css-fundamentos", "fe-css-moderno"],
    seeAlso: ["fe-cascata", "fe-camada-de-cascata"],
  },
  {
    id: "fe-estado-derivado",
    term: "Estado derivado",
    definition:
      "Valor que pode ser calculado a partir de props ou de outro estado, como total de uma lista ou itens filtrados. Calcule na renderização em vez de guardar uma cópia: duas versões do mesmo dado acabam discordando.",
    topicIds: ["fe-estado-e-efeitos", "fe-react-fundamentos"],
    seeAlso: ["fe-efeito", "fe-uniao-discriminada"],
  },
  {
    id: "fe-estado-vazio",
    term: "Estado vazio",
    definition:
      "O que a tela mostra quando ainda não há dado, quando a busca não achou nada ou quando tudo foi concluído. São três situações diferentes, com textos diferentes; a melhor versão explica o motivo e oferece o próximo passo.",
    topicIds: ["fe-ux-e-fluxos", "fe-texto-de-interface"],
    seeAlso: ["fe-texto-de-interface", "fe-limite-de-erro"],
  },
  {
    id: "fe-estudo-de-caso",
    term: "Estudo de caso",
    definition:
      "Relato de um projeto que mostra problema, restrição, opções descartadas, decisão e resultado. No portfólio, é o que prova raciocínio; inclua a sua parte, a da equipe e a da IA, e todo número com método e período.",
    topicIds: ["fe-portfolio", "fe-entrevistas"],
    seeAlso: ["fe-critica-de-design", "fe-teste-de-usabilidade"],
  },
  {
    id: "fe-feature-flag",
    term: "Feature flag",
    expansion: "Chave de funcionalidade",
    definition:
      "Condição que liga ou desliga um recurso já publicado, para um grupo ou para todos, sem nova publicação. Separa pôr no ar de liberar e permite recuar rápido; chave esquecida vira código morto, então registre dono e data de remoção.",
    topicIds: ["fe-publicar-e-medir"],
    seeAlso: ["fe-teste-a-b"],
  },
  {
    id: "fe-flexbox",
    term: "Flexbox",
    definition:
      "Layout de CSS em uma direção por vez, linha ou coluna, que distribui espaço conforme o conteúdo. Ideal para barra, grupo de botões e alinhamento; quando linhas e colunas precisam combinar entre si, use Grid.",
    topicIds: ["fe-layout-flex-e-grid"],
    seeAlso: ["fe-grid", "fe-modelo-de-caixa"],
  },
  {
    id: "fe-foco-visivel",
    term: "Foco visível",
    definition:
      "Indicação de qual elemento recebe o teclado agora (critério 2.4.7 da WCAG). `:focus-visible` mostra o indicador quando ele é útil, sem marcar todo clique do mouse; remover o contorno sem colocar outro deixa a pessoa perdida.",
    topicIds: ["fe-acessibilidade", "fe-formularios"],
    seeAlso: ["fe-wcag", "fe-link-de-pular", "fe-contraste"],
  },
  {
    id: "fe-gestalt",
    term: "Gestalt",
    definition:
      "Conjunto de princípios da psicologia da percepção sobre como agrupamos o que vemos: proximidade, semelhança, continuidade, fechamento. Explica por que aproximar rótulo e campo resolve mais do que colocar uma caixa em volta.",
    topicIds: ["fe-hierarquia-e-composicao"],
    seeAlso: ["fe-espaco-negativo", "fe-hierarquia-visual"],
  },
  {
    id: "fe-grid",
    term: "Grid",
    definition:
      "Layout de CSS em duas dimensões, com linhas e colunas declaradas no recipiente. Com `minmax()` e `auto-fit` a grade se adapta sem media query, e com `subgrid` os itens internos seguem as linhas do pai.",
    topicIds: ["fe-layout-flex-e-grid", "fe-responsivo-e-container-queries"],
    seeAlso: ["fe-flexbox", "fe-container-query"],
  },
  {
    id: "fe-heuristica",
    term: "Heurística de usabilidade",
    definition:
      "Regra prática ampla para avaliar interface sem teste, como mostrar o estado do sistema e permitir desfazer. As dez de Jakob Nielsen são as mais usadas; apontam suspeitas rápidas, mas não substituem ver alguém tentando a tarefa.",
    topicIds: ["fe-ux-e-fluxos", "fe-critica-de-design"],
    seeAlso: ["fe-teste-de-usabilidade", "fe-critica-de-design"],
  },
  {
    id: "fe-hidratacao",
    term: "Hidratação",
    expansion: "Hydration",
    definition:
      "Etapa em que o React liga estado e eventos ao HTML que já veio pronto do servidor. Até ela terminar, a página aparece e pode não responder; se o HTML do servidor e o do navegador diferem, por data ou número aleatório, surge o erro de divergência.",
    topicIds: ["fe-nextjs", "fe-desempenho"],
    seeAlso: ["fe-componente-de-cliente", "fe-pre-renderizacao", "fe-dom"],
  },
  {
    id: "fe-hierarquia-visual",
    term: "Hierarquia visual",
    definition:
      "Ordem de importância que a tela comunica por tamanho, peso, cor, posição e espaço. Teste borrando a captura: o que sobra em destaque deveria ser o que a pessoa precisa primeiro. Se tudo chama atenção, nada chama.",
    topicIds: ["fe-hierarquia-e-composicao", "fe-critica-de-design"],
    seeAlso: ["fe-espaco-negativo", "fe-escala-tipografica", "fe-gestalt"],
  },
  {
    id: "fe-html-semantico",
    term: "HTML semântico",
    definition:
      "Uso do elemento que diz o que o conteúdo é: `nav`, `button`, `h2`, `table`. O navegador entrega de graça teclado, papel e estrutura, que uma pilha de `div` obriga a reconstruir à mão.",
    topicIds: ["fe-html-semantico", "fe-acessibilidade"],
    seeAlso: ["fe-landmark", "fe-aria", "fe-melhoria-progressiva"],
  },
  {
    id: "fe-injecao-de-prompt",
    term: "Injeção de prompt",
    definition:
      "Instrução escondida em conteúdo que o modelo lê, como página, e-mail ou arquivo, para desviar o comportamento dele. A interface deve supor que isso vai acontecer: resposta tratada como não confiável, ação sensível com aprovação e imagem externa bloqueada.",
    topicIds: ["fe-seguranca-no-front", "fe-aprovacao-de-agentes"],
    seeAlso: ["fe-sanitizacao", "fe-aprovacao-humana", "fe-xss"],
  },
  {
    id: "fe-inp",
    term: "INP",
    expansion: "Interaction to Next Paint",
    definition:
      "Core Web Vital que mede o tempo entre a interação e a próxima pintura da tela, considerando quase a pior da visita. O bom é até 200 milissegundos. Divide-se em espera, processamento e apresentação, e cada parte tem um conserto diferente.",
    topicIds: ["fe-desempenho"],
    seeAlso: ["fe-core-web-vitals", "fe-tarefa-longa", "fe-laco-de-eventos"],
  },
  {
    id: "fe-interface-generativa",
    term: "Interface generativa",
    expansion: "Generative UI",
    definition:
      "Tela montada em resposta ao pedido, em geral quando a chamada de uma ferramenta pelo modelo é exibida como componente pronto do seu sistema. O modelo escolhe e preenche; o componente, a validação e a permissão continuam sendo código seu.",
    topicIds: ["fe-interface-generativa"],
    seeAlso: ["fe-mcp", "fe-copiloto", "fe-sistema-de-design"],
  },
  {
    id: "fe-laco-de-eventos",
    term: "Laço de eventos",
    expansion: "Event loop",
    definition:
      "Mecanismo que executa uma tarefa por vez na linha principal e, entre elas, esvazia a fila de microtarefas e dá chance de pintar a tela. Por isso um cálculo pesado congela tudo, e `setTimeout` com zero não é imediato.",
    topicIds: ["fe-javascript-essencial", "fe-assincrono-e-rede"],
    seeAlso: ["fe-promessa", "fe-tarefa-longa", "fe-inp"],
  },
  {
    id: "fe-landmark",
    term: "Landmark",
    definition:
      "Região da página com papel conhecido, como `main`, `nav` e `header`, que o leitor de tela lista para a pessoa saltar direto. Use poucas e dê nome quando houver duas do mesmo tipo, como dois menus.",
    topicIds: ["fe-html-semantico", "fe-acessibilidade"],
    seeAlso: ["fe-html-semantico", "fe-link-de-pular", "fe-leitor-de-tela"],
  },
  {
    id: "fe-lcp",
    term: "LCP",
    expansion: "Largest Contentful Paint",
    definition:
      "Core Web Vital que marca quando o maior texto ou imagem visível é desenhado. O bom é até 2,5 segundos. Divida em primeiro byte, atraso do recurso, download e atraso de renderização antes de escolher o conserto.",
    topicIds: ["fe-desempenho"],
    seeAlso: ["fe-core-web-vitals", "fe-cls", "fe-inp"],
  },
  {
    id: "fe-leitor-de-tela",
    term: "Leitor de tela",
    definition:
      "Programa que transforma a interface em voz ou braile e permite navegar por títulos, regiões, links e campos. NVDA, VoiceOver e TalkBack são exemplos; cada um se comporta de um jeito, então teste com pelo menos um de verdade.",
    topicIds: ["fe-acessibilidade"],
    seeAlso: ["fe-arvore-de-acessibilidade", "fe-regiao-viva", "fe-landmark"],
  },
  {
    id: "fe-limite-de-erro",
    term: "Limite de erro",
    expansion: "Error boundary",
    definition:
      "Componente React que captura falhas de renderização dos filhos e mostra uma alternativa em vez de derrubar a página. No Next.js, o arquivo `error.tsx` cria um por segmento de rota. Não captura erro dentro de manipulador de evento, que você trata no próprio código.",
    topicIds: ["fe-dados-e-mutacoes", "fe-publicar-e-medir"],
    seeAlso: ["fe-suspense", "fe-estado-vazio"],
  },
  {
    id: "fe-linguagem-simples",
    term: "Linguagem simples",
    definition:
      "Conjunto de técnicas para que a pessoa ache, entenda e use a informação: o mais importante primeiro, frase curta e direta, palavra comum, sigla explicada. No Brasil é política para a comunicação do poder público (Lei 15.263/2025) e serve a qualquer interface.",
    topicIds: ["fe-texto-de-interface", "fe-conteudo-com-ia"],
    seeAlso: ["fe-texto-de-interface", "fe-voz"],
  },
  {
    id: "fe-link-de-pular",
    term: "Link de pular",
    expansion: "Skip link",
    definition:
      "Primeiro link da página, visível ao receber foco, que leva direto ao conteúdo principal. Poupa quem usa teclado de atravessar o menu inteiro a cada página e atende ao critério 2.4.1 da WCAG.",
    topicIds: ["fe-acessibilidade", "fe-html-semantico"],
    seeAlso: ["fe-landmark", "fe-foco-visivel"],
  },
  {
    id: "fe-mcp",
    term: "MCP",
    expansion: "Model Context Protocol",
    definition:
      "Protocolo aberto que conecta modelos a ferramentas e dados por servidores padronizados. No front-end, permite ao assistente ler componentes e variáveis de um arquivo de design; a extensão MCP Apps permite que a ferramenta devolva uma interface interativa dentro da conversa.",
    topicIds: ["fe-design-para-codigo", "fe-interface-generativa"],
    seeAlso: ["fe-skill", "fe-interface-generativa", "fe-token-de-design"],
  },
  {
    id: "fe-melhoria-progressiva",
    term: "Melhoria progressiva",
    expansion: "Progressive enhancement",
    definition:
      "Construir primeiro o que funciona no básico, com HTML e envio de formulário, e acrescentar estilo e interação para quem tem suporte. Reduz o que quebra quando o JavaScript demora ou falha, e facilita adotar recurso novo com `@supports`.",
    topicIds: ["fe-html-semantico", "fe-formularios"],
    seeAlso: ["fe-baseline", "fe-html-semantico"],
  },
  {
    id: "fe-modelo-de-caixa",
    term: "Modelo de caixa",
    expansion: "Box model",
    definition:
      "Conta que define o tamanho de um elemento: conteúdo, `padding`, borda e margem. Com `box-sizing: border-box`, a largura declarada já inclui `padding` e borda, o que evita estouro quando se soma espaço interno.",
    topicIds: ["fe-css-fundamentos"],
    seeAlso: ["fe-flexbox", "fe-contexto-de-empilhamento"],
  },
  {
    id: "fe-movimento-reduzido",
    term: "Movimento reduzido",
    expansion: "prefers-reduced-motion",
    definition:
      "Preferência do sistema de quem passa mal ou se distrai com animação. Respeitar não é desligar tudo: troque deslocamento e zoom por uma transição curta de opacidade e mantenha a informação que o movimento transmitia.",
    topicIds: ["fe-animacao-com-proposito", "fe-acessibilidade"],
    seeAlso: ["fe-curva-de-animacao", "fe-view-transition", "fe-wcag"],
  },
  {
    id: "fe-narrativa-com-rolagem",
    term: "Narrativa com rolagem",
    expansion: "Scrollytelling",
    definition:
      "Página em que texto, gráfico ou ilustração avançam conforme a pessoa rola. Funciona quando cada passo acrescenta uma ideia; sequestrar a rolagem irrita, e a história precisa continuar legível sem animação e com teclado.",
    topicIds: ["fe-narrativa-visual", "fe-visualizacao-de-dados"],
    seeAlso: ["fe-movimento-reduzido", "fe-svg"],
  },
  {
    id: "fe-nome-acessivel",
    term: "Nome acessível",
    definition:
      "Texto pelo qual a tecnologia assistiva identifica um controle, obtido do conteúdo, do `label`, do `alt` ou de `aria-label`. Deve incluir o texto visível, senão quem comanda por voz diz o que lê e nada acontece (critério 2.5.3 da WCAG).",
    topicIds: ["fe-acessibilidade", "fe-formularios"],
    seeAlso: ["fe-aria", "fe-arvore-de-acessibilidade"],
  },
  {
    id: "fe-nonce",
    term: "Nonce",
    definition:
      "Valor aleatório usado uma única vez. Na CSP, o servidor o coloca no cabeçalho e nos scripts legítimos de cada resposta; o que foi injetado não tem o valor e não roda. Se a página fica em cache com o mesmo nonce, a proteção se perde.",
    topicIds: ["fe-seguranca-no-front"],
    seeAlso: ["fe-csp", "fe-xss"],
  },
  {
    id: "fe-oklch",
    term: "OKLCH",
    definition:
      "Forma de escrever cor em CSS por luminosidade, intensidade e matiz, pensada para acompanhar a percepção humana. Facilita criar tons com passos regulares e ajustar o tema escuro; ainda assim, o contraste precisa ser medido.",
    topicIds: ["fe-cor-e-contraste", "fe-css-moderno"],
    seeAlso: ["fe-contraste", "fe-token-de-design"],
  },
  {
    id: "fe-padrao-enganoso",
    term: "Padrão enganoso",
    expansion: "Dark pattern",
    definition:
      "Desenho que leva a pessoa a fazer o que não queria: opção pré-marcada, recusa escondida, urgência falsa, cancelamento em labirinto. Pode subir uma métrica por um tempo, custa confiança e pode violar regras de consumo e de proteção de dados.",
    topicIds: ["fe-ux-e-fluxos", "fe-pensamento-critico"],
    seeAlso: ["fe-heuristica", "fe-texto-de-interface"],
  },
  {
    id: "fe-pauta",
    term: "Pauta",
    definition:
      "Decisão do que produzir, para quem e por quê, antes de escrever. A boa pauta parte de uma pergunta feita por alguém e já traz a tese, a prova disponível e o formato; tema solto ainda não é pauta.",
    topicIds: ["fe-conteudo-com-ia"],
    seeAlso: ["fe-voz", "fe-linguagem-simples", "fe-briefing"],
  },
  {
    id: "fe-pensamento-divergente",
    term: "Pensamento divergente",
    definition:
      "Fase do processo criativo em que se geram muitas opções diferentes sem julgar, seguida da convergente, em que se escolhe com critério. Misturar as duas mata ideia cedo; com IA, peça variedade de princípio, não dez versões da mesma tela.",
    topicIds: ["fe-processo-criativo"],
    seeAlso: ["fe-repertorio", "fe-direcao-de-arte"],
  },
  {
    id: "fe-pre-renderizacao",
    term: "Pré-renderização",
    expansion: "Prerendering",
    definition:
      "Gerar o HTML da rota antes do pedido, no build ou em segundo plano, para servir pronto. No Next.js, a parte fixa pode sair na hora enquanto a que depende da pessoa chega depois, dentro de um limite de Suspense.",
    topicIds: ["fe-nextjs", "fe-desempenho"],
    seeAlso: ["fe-revalidacao", "fe-suspense", "fe-hidratacao"],
  },
  {
    id: "fe-primitivo-acessivel",
    term: "Primitivo acessível",
    expansion: "Componente headless",
    definition:
      "Componente de comportamento pronto (foco, teclado, ARIA) e sem aparência, que você estiliza com o seu sistema. Economiza a parte difícil de menu, diálogo e combobox; ainda exige nome, contraste e teste no contexto real.",
    topicIds: ["fe-componentes-e-estilo", "fe-acessibilidade"],
    seeAlso: ["fe-sistema-de-design", "fe-aria"],
  },
  {
    id: "fe-promessa",
    term: "Promessa",
    expansion: "Promise",
    definition:
      "Objeto que representa um resultado futuro: pendente, cumprido ou rejeitado. `await` pausa a função, não a página; duas buscas independentes em sequência somam esperas, e `Promise.all` as faz andar juntas.",
    topicIds: ["fe-assincrono-e-rede", "fe-javascript-essencial"],
    seeAlso: ["fe-laco-de-eventos", "fe-abortcontroller"],
  },
  {
    id: "fe-propriedade-personalizada",
    term: "Propriedade personalizada",
    expansion: "Variável CSS",
    definition:
      "Valor nomeado com `--` que segue a cascata e pode mudar por tema, componente ou estado enquanto a página roda. É a base dos tokens na web; diferente da variável de pré-processador, continua existindo no navegador.",
    topicIds: ["fe-css-moderno", "fe-tokens-e-sistema-de-design"],
    seeAlso: ["fe-token-de-design", "fe-cascata"],
  },
  {
    id: "fe-react-compiler",
    term: "React Compiler",
    definition:
      "Ferramenta de build que memoriza componentes e valores automaticamente, reduzindo a necessidade de `useMemo`, `useCallback` e `memo` escritos à mão. Depende de o código seguir as regras do React, como não alterar props ou estado diretamente nem causar efeito durante a renderização.",
    topicIds: ["fe-react-fundamentos", "fe-estado-e-efeitos"],
    seeAlso: ["fe-efeito", "fe-estado-derivado"],
  },
  {
    id: "fe-regiao-viva",
    term: "Região viva",
    expansion: "Live region",
    definition:
      'Elemento cujas mudanças o leitor de tela anuncia sem mover o foco, como `role="status"`. Deve existir vazio antes da mensagem; se receber cada pedaço de uma resposta em fluxo, vira uma enxurrada de interrupções.',
    topicIds: ["fe-acessibilidade", "fe-respostas-em-streaming"],
    seeAlso: ["fe-leitor-de-tela", "fe-aria", "fe-streaming"],
  },
  {
    id: "fe-regressao-visual",
    term: "Regressão visual",
    definition:
      "Mudança de aparência que ninguém pediu, achada pela comparação automática entre a captura atual e uma referência aprovada. Só é confiável com ambiente, dados e fontes fixos, e alguém precisa olhar cada referência nova antes de aceitar.",
    topicIds: ["fe-testes-de-interface", "fe-iterar-com-captura"],
    seeAlso: ["fe-teste-de-ponta-a-ponta"],
  },
  {
    id: "fe-repertorio",
    term: "Repertório",
    definition:
      "Coleção pessoal de referências com anotação do que funciona em cada uma e por quê, de sites a cartazes, embalagens e filmes. Sem a anotação é só uma pasta de imagens; com ela, vira matéria-prima para combinar e briefar.",
    topicIds: ["fe-repertorio-e-referencias", "fe-processo-criativo"],
    seeAlso: ["fe-pensamento-divergente", "fe-direcao-de-arte"],
  },
  {
    id: "fe-revalidacao",
    term: "Revalidação",
    definition:
      "Atualizar um dado guardado em cache, por tempo ou por evento, como depois de salvar um formulário. Decida para cada dado quanto atraso é aceitável; preço e saldo pedem resposta diferente de um texto institucional.",
    topicIds: ["fe-dados-e-mutacoes", "fe-nextjs"],
    seeAlso: ["fe-pre-renderizacao", "fe-server-action", "fe-atualizacao-otimista"],
  },
  {
    id: "fe-sanitizacao",
    term: "Sanitização",
    definition:
      "Remover de um HTML não confiável tudo o que não está em uma lista permitida, antes de inserir na página. Faça com biblioteca mantida e perto do ponto de uso; se basta texto, melhor ainda é exibir como texto.",
    topicIds: ["fe-seguranca-no-front", "fe-respostas-em-streaming"],
    seeAlso: ["fe-xss", "fe-csp", "fe-injecao-de-prompt"],
  },
  {
    id: "fe-server-action",
    term: "Server Action",
    definition:
      'Função assíncrona do servidor, marcada com `"use server"`, que um formulário ou evento do React pode chamar. Na prática é um endereço que recebe POST de qualquer um: autentique, autorize e valide dentro dela, sempre.',
    topicIds: ["fe-dados-e-mutacoes", "fe-seguranca-no-front"],
    seeAlso: ["fe-componente-de-servidor", "fe-csrf", "fe-revalidacao"],
  },
  {
    id: "fe-sistema-de-design",
    term: "Sistema de design",
    expansion: "Design system",
    definition:
      "Conjunto vivo de tokens, componentes, padrões e regras de uso que mantém um produto coerente. O que o sustenta é a manutenção: dono, documentação e critério para aceitar novidade. Também é o melhor contexto para uma IA gerar telas que combinam.",
    topicIds: ["fe-tokens-e-sistema-de-design", "fe-componentes-e-estilo"],
    seeAlso: ["fe-token-de-design", "fe-primitivo-acessivel"],
  },
  {
    id: "fe-skill",
    term: "Skill",
    definition:
      "Pasta com instruções, exemplos e scripts que o agente carrega quando a tarefa combina com a descrição dela. Em front-end, guarda seu jeito de criar e revisar tela; boa skill faz um trabalho só e é testada comparando o resultado com e sem ela.",
    topicIds: ["fe-skills-de-front", "fe-claude-code-no-front"],
    seeAlso: ["fe-mcp", "fe-briefing"],
  },
  {
    id: "fe-streaming",
    term: "Streaming",
    definition:
      "Enviar e mostrar a resposta aos poucos, conforme fica pronta. Diminui a espera percebida em texto de IA e em páginas com partes lentas; pede cancelamento, espaço reservado, rolagem que não brigue com a pessoa e cuidado com Markdown pela metade.",
    topicIds: ["fe-respostas-em-streaming", "fe-nextjs"],
    seeAlso: ["fe-suspense", "fe-abortcontroller", "fe-regiao-viva"],
  },
  {
    id: "fe-suspense",
    term: "Suspense",
    definition:
      "Componente do React que mostra uma alternativa enquanto o conteúdo de dentro não está pronto. Cada limite é uma decisão de design: o que aparece junto, o que pode chegar depois e que espaço reservar para a tela não pular.",
    topicIds: ["fe-nextjs", "fe-dados-e-mutacoes"],
    seeAlso: ["fe-streaming", "fe-limite-de-erro", "fe-cls"],
  },
  {
    id: "fe-svg",
    term: "SVG",
    expansion: "Scalable Vector Graphics",
    definition:
      "Formato de imagem vetorial escrito em marcação, que não perde nitidez e aceita CSS, animação e texto alternativo. Bom para ícone, ilustração e gráfico; com milhares de elementos, Canvas costuma sair mais barato. SVG de terceiros pode conter script.",
    topicIds: ["fe-svg-e-canvas", "fe-visualizacao-de-dados"],
    seeAlso: ["fe-webgl", "fe-sanitizacao"],
  },
  {
    id: "fe-tarefa-longa",
    term: "Tarefa longa",
    expansion: "Long task",
    definition:
      "Trabalho que ocupa a linha principal por mais de 50 milissegundos e, nesse intervalo, impede a página de reagir. Quebre em partes, adie o que não muda a tela agora ou mande para um Web Worker.",
    topicIds: ["fe-desempenho", "fe-assincrono-e-rede"],
    seeAlso: ["fe-inp", "fe-laco-de-eventos"],
  },
  {
    id: "fe-tela-generica",
    term: "Tela genérica de IA",
    expansion: "AI slop",
    definition:
      "Resultado médio que surge quando o pedido não traz direção: gradiente roxo, três cartões iguais, ícone decorativo, texto que serve a qualquer empresa. Corrige-se com conteúdo real, referência explicada, restrição e crítica, não com mais adjetivos.",
    topicIds: ["fe-direcao-de-arte-com-ia", "fe-iterar-com-captura"],
    seeAlso: ["fe-direcao-de-arte", "fe-briefing", "fe-repertorio"],
  },
  {
    id: "fe-teste-a-b",
    term: "Teste A/B",
    definition:
      "Comparação entre versões sorteadas para grupos de pessoas, com hipótese, métrica, tamanho e duração definidos antes. Diz qual versão foi melhor naquele número, não o motivo; com pouco tráfego, um teste de usabilidade ensina mais.",
    topicIds: ["fe-publicar-e-medir"],
    seeAlso: ["fe-feature-flag", "fe-teste-de-usabilidade"],
  },
  {
    id: "fe-teste-de-ponta-a-ponta",
    term: "Teste de ponta a ponta",
    expansion: "End-to-end",
    definition:
      "Teste que usa a aplicação em um navegador real, como a pessoa usaria, do clique ao resultado. É caro e mais lento, por isso cobre poucos fluxos essenciais, com busca por papel e nome e sem pausa fixa.",
    topicIds: ["fe-testes-de-interface"],
    seeAlso: ["fe-regressao-visual"],
  },
  {
    id: "fe-teste-de-usabilidade",
    term: "Teste de usabilidade",
    definition:
      "Observar alguém do público tentando uma tarefa, sem ajudar, para ver onde trava e o que entendeu. O que a pessoa faz vale mais do que o que ela diz que faria. Poucas sessões por rodada já mostram os problemas que se repetem, mas não garantem achar todos os graves: corrija e teste de novo com outras pessoas.",
    topicIds: ["fe-ux-e-fluxos", "fe-critica-de-design"],
    seeAlso: ["fe-heuristica", "fe-teste-a-b"],
  },
  {
    id: "fe-texto-alternativo",
    term: "Texto alternativo",
    expansion: "Atributo alt",
    definition:
      "Descrição que substitui a imagem para quem não a vê, escrita pela função dela naquele lugar. Imagem decorativa leva `alt` vazio. A IA faz um bom rascunho do que aparece na foto, mas não sabe por que você a colocou ali: revise.",
    topicIds: ["fe-html-semantico", "fe-acessibilidade", "fe-voz-imagem-e-arquivos"],
    seeAlso: ["fe-leitor-de-tela", "fe-nome-acessivel"],
  },
  {
    id: "fe-texto-de-interface",
    term: "Texto de interface",
    expansion: "Microcopy",
    definition:
      "Palavras que fazem a tela funcionar: rótulo, botão, erro, confirmação, dica. O bom erro diz o que houve e como resolver; o bom botão diz o que acontece ao clicar. É parte do design, não preenchimento do fim.",
    topicIds: ["fe-texto-de-interface", "fe-formularios"],
    seeAlso: ["fe-linguagem-simples", "fe-estado-vazio"],
  },
  {
    id: "fe-tipografia-fluida",
    term: "Tipografia fluida",
    definition:
      "Tamanho de texto que varia com o espaço disponível entre um mínimo e um máximo, em geral com `clamp()`. Inclua `rem` na conta, e não só `vw`, para que o zoom e a preferência de tamanho da pessoa continuem funcionando.",
    topicIds: ["fe-tipografia", "fe-responsivo-e-container-queries"],
    seeAlso: ["fe-escala-tipografica", "fe-container-query"],
  },
  {
    id: "fe-token-de-design",
    term: "Token de design",
    expansion: "Design token",
    definition:
      "Decisão visual com nome, como cor de ação ou espaço entre blocos, usada igual no design e no código. Nomes por função, e não por valor, permitem trocar o tema sem caçar cores soltas pelo projeto.",
    topicIds: ["fe-tokens-e-sistema-de-design", "fe-design-para-codigo"],
    seeAlso: ["fe-sistema-de-design", "fe-propriedade-personalizada"],
  },
  {
    id: "fe-uniao-discriminada",
    term: "União discriminada",
    expansion: "Discriminated union",
    definition:
      "Tipo do TypeScript que lista os estados possíveis com um campo comum para distinguir cada um, como `status`. Impede combinações absurdas, por exemplo erro e dado ao mesmo tempo, e o compilador avisa quando falta tratar um caso.",
    topicIds: ["fe-typescript", "fe-estado-e-efeitos"],
    seeAlso: ["fe-estado-derivado"],
  },
  {
    id: "fe-url-canonica",
    term: "URL canônica",
    definition:
      "Endereço indicado como o principal quando o mesmo conteúdo aparece em vários, por filtro, parâmetro ou cópia. É um sinal forte para o buscador, não uma ordem; redirecionamento e links internos coerentes devem apontar para o mesmo lugar.",
    topicIds: ["fe-busca-e-metadados"],
    seeAlso: ["fe-pre-renderizacao"],
  },
  {
    id: "fe-view-transition",
    term: "View Transition",
    definition:
      "API do navegador que captura o antes e o depois de uma mudança de tela e anima a passagem entre eles. Serve para mostrar que o item da lista virou a página de detalhe; confira o Baseline e respeite quem prefere menos movimento.",
    topicIds: ["fe-animacao-com-proposito"],
    seeAlso: ["fe-curva-de-animacao", "fe-movimento-reduzido", "fe-baseline"],
  },
  {
    id: "fe-voz",
    term: "Voz",
    definition:
      "Traços constantes do jeito de escrever de uma pessoa ou marca: ritmo, vocabulário, humor, o que nunca diz. O tom muda com a situação, a voz não. Para ensinar à IA, use amostras e regras observáveis em vez de adjetivos.",
    topicIds: ["fe-conteudo-com-ia", "fe-texto-de-interface"],
    seeAlso: ["fe-pauta", "fe-linguagem-simples"],
  },
  {
    id: "fe-wcag",
    term: "WCAG",
    expansion: "Web Content Accessibility Guidelines",
    definition:
      "Diretrizes de acessibilidade da W3C, com critérios testáveis nos níveis A, AA e AAA. A versão 2.2, de 2023, acrescentou nove critérios, como foco não encoberto e tamanho mínimo de alvo, e retirou o 4.1.1. Há tradução autorizada em português.",
    topicIds: ["fe-acessibilidade"],
    seeAlso: ["fe-contraste", "fe-foco-visivel", "fe-aria"],
  },
  {
    id: "fe-webgl",
    term: "WebGL",
    definition:
      "API que desenha com a placa de vídeo dentro de um `canvas`, base de bibliotecas como Three.js, cujo `WebGPURenderer` é a alternativa mais nova e volta para WebGL 2 quando falta WebGPU. O que está desenhado ali não existe para o leitor de tela: ofereça alternativa em HTML, controle o custo no celular e pause fora da vista.",
    topicIds: ["fe-3d-na-web", "fe-svg-e-canvas"],
    seeAlso: ["fe-svg"],
  },
  {
    id: "fe-xss",
    term: "XSS",
    expansion: "Cross-Site Scripting",
    definition:
      "Falha em que texto de um atacante é executado como código na página de outra pessoa, com os poderes da sessão dela. O JSX escapa texto, mas `dangerouslySetInnerHTML`, link `javascript:` em HTML inserido e resposta de IA em HTML reabrem a porta.",
    topicIds: ["fe-seguranca-no-front"],
    seeAlso: ["fe-sanitizacao", "fe-csp", "fe-csrf"],
  },
];
