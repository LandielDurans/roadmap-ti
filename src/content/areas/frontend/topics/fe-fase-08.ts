import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FE_FASE_08: Topic[] = [
  defineTopic("fe-acessibilidade", {
    summary:
      "Fazer a interface funcionar para quem navega por teclado, leitor de tela, zoom ou voz. Você aprende a usar a WCAG 2.2 como lista de critérios verificáveis, a preferir HTML nativo e a testar com as mesmas ferramentas de quem depende delas.",
    why: "Um botão feito com `div` parece perfeito na captura de tela e não existe para quem usa teclado. Esse tipo de falha passa pela revisão visual, pela IA que gerou o código e pelo mouse de quem testou, e só aparece quando uma pessoa não consegue concluir a tarefa. No Brasil, a Lei Brasileira de Inclusão torna obrigatória a acessibilidade nos sites de empresas e de órgãos públicos. Tratada desde o primeiro componente, ela custa pouco; deixada para o fim, vira reforma.",
    subtopics: [
      {
        id: "fe-acessibilidade--ler-a-wcag",
        text: "Como ler a WCAG 2.2: quatro princípios (perceptível, operável, compreensível, robusto), critérios numerados e níveis A, AA e AAA. Conformidade AA exige cumprir todos os critérios A e AA na página inteira, não na média",
      },
      {
        id: "fe-acessibilidade--html-nativo-antes-de-aria",
        text: 'HTML nativo antes de ARIA: `button`, `a`, `label`, `select` e `dialog` já trazem papel, foco e teclado. `role="button"` em uma `div` só muda o anúncio; foco, Enter e Espaço ficam por sua conta',
      },
      {
        id: "fe-acessibilidade--nome-funcao-e-valor",
        text: "Nome, função e valor (4.1.2): botão só com ícone precisa de nome, e o nome acessível deve conter o texto visível (2.5.3), senão o comando de voz falha. Confira no painel Accessibility do DevTools",
      },
      {
        id: "fe-acessibilidade--teclado-e-ordem",
        text: "Teclado: tudo funciona sem mouse (2.1.1), ninguém fica preso (2.1.2), a ordem do foco faz sentido (2.4.3) e um link permite pular o menu repetido (2.4.1). `tabindex` positivo quase sempre estraga a ordem",
      },
      {
        id: "fe-acessibilidade--foco-visivel",
        text: "Foco visível (2.4.7) e nunca coberto por inteiro por cabeçalho ou rodapé fixo (2.4.11, novo na 2.2): estilize com `:focus-visible`, garanta contraste de 3:1 no indicador (1.4.11) e use `scroll-padding` para compensar a barra fixa",
      },
      {
        id: "fe-acessibilidade--dialogo-e-troca-de-rota",
        text: "Foco em diálogo e troca de rota: `showModal()` deixa o resto da página inerte e fecha com Esc; ao fechar, o foco volta a quem abriu. Na navegação sem recarregar, o Next.js anuncia o título da página, por isso cada rota precisa do seu",
      },
      {
        id: "fe-acessibilidade--mensagens-dinamicas",
        text: 'Mensagens que surgem sem mover o foco (4.1.3): crie a região `role="status"` vazia antes e escreva nela depois. Em resposta de IA em fluxo, anuncie começo, fim e erro, não cada pedaço de texto',
      },
      {
        id: "fe-acessibilidade--toque-arraste-e-login",
        text: "Novidades práticas da 2.2: alvo de 24 por 24 pixels CSS ou espaço equivalente (2.5.8), alternativa ao arrastar (2.5.7), não pedir de novo o que já foi informado no mesmo processo (3.3.7) e login que aceita colar senha e gerenciador (3.3.8)",
      },
      {
        id: "fe-acessibilidade--contraste-zoom-e-preferencias",
        text: "Contraste de 4,5:1 no texto comum e 3:1 no texto grande (1.4.3), conteúdo que se reorganiza em 320 pixels CSS de largura (1.4.10), texto ampliado a 200% sem perda (1.4.4) e respeito a `prefers-reduced-motion` e `forced-colors`",
      },
      {
        id: "fe-acessibilidade--roteiro-de-teste",
        text: "Roteiro de teste em camadas: verificador automático, passagem só com teclado, zoom, leitor de tela (NVDA no Windows, VoiceOver no macOS e no iOS, TalkBack no Android) e, quando possível, pessoas com deficiência",
      },
    ],
    tools: [
      "NVDA (Windows, código aberto), VoiceOver (macOS e iOS) ou TalkBack (Android)",
      "Painel Accessibility e emulação de preferências do Chrome DevTools",
      "axe DevTools ou `@axe-core/playwright` para a parte automática",
      "Medidor de contraste do próprio DevTools",
      "Planilha simples com critério, evidência e correção",
    ],
    resources: [
      {
        kind: "norma",
        title: "WCAG 2.2: tradução autorizada em português do Brasil",
        url: "https://www.w3.org/Translations/WCAG22-pt-BR/",
        free: true,
        lang: "pt-BR",
        note: "Em caso de divergência, vale o original em inglês.",
      },
      {
        kind: "documentacao",
        title: "W3C: guia de padrões ARIA, com teclado esperado por componente",
        url: "https://www.w3.org/WAI/ARIA/apg/patterns/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C WAI: primeira revisão de acessibilidade em poucos passos",
        url: "https://www.w3.org/WAI/test-evaluate/preliminary/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "web.dev: Learn Accessibility",
        url: "https://web.dev/learn/accessibility",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Lei Brasileira de Inclusão, Lei 13.146/2015 (artigo 63)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Teste você primeiro, com teclado e leitor de tela, e leve à IA o que observou junto com o código. Ela é boa em ligar sintoma a critério e em propor marcação; não ouve a tela nem sabe se o fluxo faz sentido. Confira cada número de critério na WCAG e desconfie de correção que só acrescenta `aria-`.",
      prompt:
        "Você revisa acessibilidade de interfaces web pela WCAG 2.2, nível AA. Produto: [descrição]. Tela: [nome]. Tarefa da pessoa: [o que ela veio fazer].\n\nCódigo do componente:\n\n```tsx\n[cole o componente e os estilos ligados a foco e tamanho]\n```\n\nO que observei só com teclado: [ordem do foco, onde travou, o que sumiu].\nO que o leitor de tela anunciou: [transcrição].\n\nTarefa:\n1. Liste os problemas em tabela: trecho do código, quem é afetado e como, critério com número e nome, gravidade (impede, atrapalha, incomoda), correção.\n2. Prefira trocar por elemento HTML nativo. Só use ARIA quando não existir elemento equivalente, e diga qual comportamento de teclado precisa ser escrito junto.\n3. Mostre o componente corrigido e o que mudou.\n4. Escreva o roteiro de reteste: teclas a apertar e o anúncio esperado em cada passo.\n\nRegras: cite só critérios que existem na WCAG 2.2; se não tiver certeza do número, escreva `conferir`. O que não dá para saber pelo código (contraste sobre imagem, sentido da ordem, clareza do texto) vai para a lista `Testar à mão`. Não declare a tela conforme.",
    },
    challenge:
      "Escolha um fluxo completo de um projeto seu, como buscar, filtrar e enviar um formulário. Desconecte o mouse e conclua a tarefa; depois repita com leitor de tela e com zoom de 400%. Registre cada barreira com o critério da WCAG 2.2, a gravidade e a evidência. Corrija pelo menos cinco, começando pelas que impedem a tarefa, e refaça o roteiro. Entregue a tabela com antes e depois e um vídeo curto do fluxo feito só com teclado.",
    mastery: [
      "Conclui o fluxo principal do produto só com teclado e mostra onde o foco está em cada passo.",
      "Troca ARIA desnecessário por elemento nativo e explica o que ganhou.",
      "Liga cada problema ao critério certo da WCAG 2.2 e a uma pessoa afetada.",
      "Demonstra o anúncio do leitor de tela em erro, carregamento e resposta de IA.",
      "Declara o que o verificador automático não consegue avaliar.",
    ],
    selfCheck: [
      {
        question: "O verificador automático não encontrou nenhum erro. A página está acessível?",
        answer:
          "Não dá para afirmar. A ferramenta detecta o que está escrito no código: falta de nome, contraste calculável, atributo inválido. Ela não sabe se o texto alternativo descreve a imagem certa, se a ordem do foco acompanha a tarefa, se o diálogo devolve o foco ou se a mensagem de erro ajuda. Zero erro automático é o ponto de partida; o fluxo ainda precisa ser percorrido com teclado, zoom e leitor de tela.",
      },
      {
        question:
          "Depois de excluir um item da lista, o foco do teclado sumiu. Para onde ele deve ir?",
        answer:
          'Para um lugar previsível perto de onde a pessoa estava: o item seguinte, o anterior se era o último, ou o título da lista se ela ficou vazia. Quando o elemento com foco sai da página, o próximo Tab pode recomeçar longe dali. Mova o foco no código e anuncie a exclusão em uma região `role="status"`. O desfazer, se existir, também precisa ser alcançado por teclado.',
      },
      {
        question:
          "A página passa no contraste e, com as cores forçadas do sistema, os botões somem. O que aconteceu?",
        answer:
          "Nesse modo (`forced-colors`), o navegador troca as cores da página e descarta `box-shadow`. Um botão desenhado só com sombra ou cor de fundo fica sem contorno. Dê a ele uma borda de verdade e teste com a emulação do DevTools, conferindo também foco, item selecionado e ícones, que costumam depender só de cor.",
      },
    ],
  }),

  defineTopic("fe-desempenho", {
    summary:
      "Medir e melhorar a velocidade que a pessoa sente: quando o conteúdo principal aparece, quanto a tela demora a reagir e quanto ela pula. O caminho é sempre dado de campo, causa localizada no laboratório, uma correção e nova medição.",
    why: "Quem desenvolve testa em máquina boa e rede boa; quem usa abre a página no ônibus, com um celular de alguns anos. A diferença não aparece na sua tela e não se resolve com lista de dicas: comprimir a imagem não ajuda se o atraso está na descoberta dela. Os Core Web Vitals dão um vocabulário comum e limites públicos para decidir o que atacar primeiro, e a divisão de cada métrica em partes mostra onde o tempo está indo.",
    subtopics: [
      {
        id: "fe-desempenho--tres-metricas-e-limites",
        text: "Três métricas e seus limites bons: LCP até 2,5 segundos, INP até 200 milissegundos e CLS até 0,1, avaliados no percentil 75 das visitas, separando celular e computador. O INP substituiu o FID em 2024",
      },
      {
        id: "fe-desempenho--campo-e-laboratorio",
        text: "Campo e laboratório: o CrUX resume visitas reais de Chrome em 28 dias; o Lighthouse simula uma carga. Sem ninguém interagindo, o Lighthouse não mede INP e mostra o TBT como aproximação",
      },
      {
        id: "fe-desempenho--partes-do-lcp",
        text: "LCP em quatro partes: tempo até o primeiro byte, atraso para começar a baixar o recurso, duração do download e atraso para renderizar. Encolher só o download pode apenas empurrar a espera para a parte seguinte",
      },
      {
        id: "fe-desempenho--imagem-principal",
        text: 'Imagem principal: endereço visível no HTML, `fetchpriority="high"`, nunca `loading="lazy"`, `srcset` com `sizes` corretos e AVIF ou WebP. No `next/image`, `priority` ficou obsoleto na versão 16; confira `preload`, `loading` e `fetchPriority` na documentação',
      },
      {
        id: "fe-desempenho--partes-do-inp",
        text: "INP em três partes: espera até o código começar, tempo dos manipuladores e atraso até pintar. Tarefa acima de 50 milissegundos é longa: atualize a tela primeiro, adie o resto e devolva a vez à linha principal",
      },
      {
        id: "fe-desempenho--espaco-reservado",
        text: "CLS se evita reservando espaço: `width` e `height` nas mídias, `aspect-ratio`, altura mínima para anúncio, aviso e resposta em fluxo. Animar `transform` não desloca o resto; animar `top` ou `height` desloca",
      },
      {
        id: "fe-desempenho--fontes",
        text: "Fontes: WOFF2, só os pesos e caracteres usados, hospedadas no próprio domínio, `font-display` escolhido de propósito e fonte reserva com métricas ajustadas (`size-adjust`). O `next/font` automatiza boa parte disso",
      },
      {
        id: "fe-desempenho--javascript-que-viaja",
        text: 'JavaScript que viaja: cada `"use client"` leva para o navegador o componente e o que ele importa. Empurre a fronteira para as folhas, carregue o pesado sob interação e cobre o custo de cada script de terceiro',
      },
      {
        id: "fe-desempenho--orcamento-e-regressao",
        text: "Orçamento e regressão: limite por rota para JavaScript, imagem e métricas, verificado a cada pull request; em produção, `web-vitals` com atribuição diz qual elemento ou interação causou o número ruim",
      },
    ],
    tools: [
      "Painel Performance do Chrome DevTools, com CPU e rede reduzidas",
      "PageSpeed Insights para ver campo e laboratório lado a lado",
      "Biblioteca `web-vitals` ou o gancho `useReportWebVitals` do Next.js",
      "Analisador de pacotes para ver o que entra no JavaScript de cada rota",
      "Um celular intermediário de verdade",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "web.dev: Web Vitals, com os limites oficiais",
        url: "https://web.dev/articles/vitals",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: otimizar o LCP pelas quatro partes",
        url: "https://web.dev/articles/optimize-lcp",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: otimizar o INP",
        url: "https://web.dev/articles/optimize-inp",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: por que campo e laboratório discordam",
        url: "https://web.dev/articles/lab-and-field-data-differences",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: lista de verificação para produção",
        url: "https://nextjs.org/docs/app/guides/production-checklist",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não pergunte como deixar o site rápido: a resposta é uma lista genérica. Leve a medição, com as partes da métrica e a cascata de rede, e peça hipóteses ordenadas pelo tempo que cada uma explica. A IA sugere; o número medido antes e depois, na mesma condição, é que decide.",
      prompt:
        "Você é especialista em desempenho web e trabalha por medição. Página: [endereço ou descrição], feita com [Next.js, React ou outro]. Público: [aparelho e rede mais comuns].\n\nDados de campo (percentil 75, celular): LCP [valor], INP [valor], CLS [valor], TTFB [valor].\nPartes do LCP no laboratório: primeiro byte [ms], atraso do recurso [ms], download [ms], atraso de renderização [ms]. Elemento do LCP: [qual].\nInteração mais lenta: [o que a pessoa fez], com espera [ms], processamento [ms], pintura [ms].\nTrecho do código envolvido:\n\n```tsx\n[cole]\n```\n\nTarefa:\n1. Diga qual métrica atacar primeiro e por quê, usando só os números acima.\n2. Levante até 4 hipóteses, cada uma com a parte do tempo que ela explicaria e como confirmar no painel Performance.\n3. Para a mais provável, mostre a menor mudança de código e o efeito colateral possível.\n4. Diga o que medir depois e em que condição, para a comparação ser justa.\n\nRegras: não prometa ganho em milissegundos ou em porcentagem; não sugira biblioteca nova sem comparar com o recurso nativo; se faltar um dado para decidir, peça esse dado em vez de supor.",
    },
    challenge:
      "Pegue uma página publicada, sua ou de um projeto aberto, e meça com CPU e rede reduzidas, três vezes, anotando a mediana. Divida o LCP nas quatro partes e encontre a interação mais lenta. Faça uma correção por vez, em commits separados, e meça de novo na mesma condição. Entregue uma tabela com a hipótese, a mudança, o valor antes e depois e pelo menos uma tentativa que não ajudou, com a explicação do motivo.",
    mastery: [
      "Explica qual parte do LCP ou do INP domina a página com base em uma gravação.",
      "Separa dado de campo de dado de laboratório e diz qual usar em cada decisão.",
      "Mede antes e depois na mesma condição, uma mudança por vez.",
      "Reduz o JavaScript enviado movendo a fronteira de cliente e mostra a diferença.",
      "Mantém um limite por rota que faz o pipeline falhar quando é ultrapassado.",
    ],
    selfCheck: [
      {
        question:
          "Você comprimiu a imagem principal pela metade e o LCP não mudou. O que pode ter acontecido?",
        answer:
          "O download não era a parte dominante. Se a imagem só é descoberta depois que o JavaScript roda, ou se o texto e a imagem esperam um CSS bloqueante, o arquivo menor chega antes e fica parado aguardando a renderização. Divida o LCP em partes: com atraso alto antes do download, exponha a imagem no HTML e suba a prioridade; com atraso alto depois, procure o que segura a pintura.",
      },
      {
        question: "O Lighthouse dá nota alta e os dados de campo estão ruins. Em quem acreditar?",
        answer:
          "Nos dados de campo, porque eles vêm de quem usou a página. O laboratório testa uma carga, em uma condição, sem login, sem rolagem e sem cliques. O campo inclui aparelhos lentos, cache vazio, mudanças de layout durante o uso e interações reais. Use o laboratório para reproduzir e achar a causa, simulando a condição que o campo mostrou.",
      },
      {
        question:
          "Clicar em um filtro trava a tela por meio segundo. Qual é a primeira mudança a tentar?",
        answer:
          "Fazer a tela responder antes do trabalho pesado: marque o filtro como selecionado e só depois calcule a lista. Em React, tratar a atualização cara como transição ajuda, porque ela pode ser interrompida. Em seguida, reduza o custo: menos itens desenhados, cálculo fora do clique, componente menor renderizando. Grave a interação para ver se o tempo está no código ou na pintura.",
      },
    ],
  }),

  defineTopic("fe-testes-de-interface", {
    summary:
      "Escolher o teste pela pergunta que ele responde: regra, componente, fluxo no navegador ou aparência. O objetivo é uma suíte pequena que falha quando a pessoa seria prejudicada e fica quieta quando só a implementação mudou.",
    why: "Interface quebra de um jeito que o compilador não vê: o botão some no celular, o erro não aparece, a tabela ordena errado. Sem teste, cada mudança pede uma volta manual que ninguém faz direito na sexta à tarde. Com teste ruim é pior: a suíte falha por qualquer renomeação, o time aprende a ignorar o vermelho e o defeito real passa junto. Isso pesa ainda mais quando a IA escreve parte do código e também se oferece para escrever os testes.",
    subtopics: [
      {
        id: "fe-testes-de-interface--o-que-cada-camada-responde",
        text: "O que cada camada responde: unidade confere regra pura, componente confere estados e interação, navegador confere o fluxo que não pode parar, visual confere aparência. Escolha a mais barata que pega o defeito",
      },
      {
        id: "fe-testes-de-interface--busca-por-papel",
        text: "Buscar como a pessoa busca: `getByRole` com nome, depois rótulo e texto; `data-testid` é último recurso. Se o teste não acha o botão pelo papel, o leitor de tela provavelmente também não acha",
      },
      {
        id: "fe-testes-de-interface--ambiente-de-execucao",
        text: "Ambiente: jsdom simula o DOM e não calcula layout, então altura, sobreposição e rolagem não são testáveis ali. Para isso, rode em navegador real com Playwright ou com o modo navegador do Vitest",
      },
      {
        id: "fe-testes-de-interface--rede-controlada",
        text: "Rede controlada na fronteira: `page.route` no Playwright ou um servidor simulado no teste de componente permitem provocar vazio, erro, lentidão e resposta malformada. Dublar o próprio componente esconde o defeito",
      },
      {
        id: "fe-testes-de-interface--espera-e-instabilidade",
        text: "Espera certa: `await expect(locator).toBeVisible()` tenta de novo até o limite; pausa fixa é lenta e ainda falha. Teste intermitente se investiga com o rastro da execução, não se cura com repetição automática",
      },
      {
        id: "fe-testes-de-interface--regressao-visual",
        text: "Regressão visual com `toHaveScreenshot`: referência gerada no mesmo ambiente do pipeline, dados e datas fixos, animação desligada e revisão humana de cada imagem atualizada. A captura avisa que mudou, não que está certo",
      },
      {
        id: "fe-testes-de-interface--acessibilidade-no-pipeline",
        text: "Acessibilidade no pipeline: `@axe-core/playwright` depois de abrir o menu e o diálogo, não só na página parada, mais um teste que percorre o fluxo com Tab, Enter e Esc e confere onde o foco terminou",
      },
      {
        id: "fe-testes-de-interface--tela-de-produto-com-ia",
        text: "Tela de produto com IA: troque o modelo por um fluxo gravado e teste pedaços cortados no meio, cancelamento, recusa, limite atingido e queda de conexão. A qualidade da resposta se mede com avaliação própria, fora daqui",
      },
      {
        id: "fe-testes-de-interface--teste-escrito-por-ia",
        text: "Teste escrito por IA costuma copiar a implementação e aprovar o que já existe. Prove que ele serve: quebre o código de propósito e veja falhar; se continuar verde, reescreva a verificação",
      },
    ],
    tools: [
      "Vitest com Testing Library para regra e componente",
      "Playwright para fluxo, captura e rastro da execução",
      "`@axe-core/playwright` para a parte automática de acessibilidade",
      "Storybook para ter cada estado do componente em um endereço",
      "Pipeline que guarda relatório, rastro e imagens da falha",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Playwright: boas práticas",
        url: "https://playwright.dev/docs/best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Testing Library: qual busca usar e em que ordem",
        url: "https://testing-library.com/docs/queries/about/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Vitest: modo navegador",
        url: "https://vitest.dev/guide/browser/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: comparação visual por captura",
        url: "https://playwright.dev/docs/test-snapshots",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Storybook: testar os estados de um componente",
        url: "https://storybook.js.org/docs/writing-tests",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva você a lista de comportamentos que não podem quebrar e peça à IA casos que faltam, antes de qualquer código de teste. Depois ela escreve e você tenta enganar o teste, quebrando o componente. Não entregue a implementação e o pedido de teste juntos sem a regra de negócio: ela vai testar o que o código faz, não o que ele deveria fazer.",
      prompt:
        "Você escreve testes de interface que falham quando a pessoa é prejudicada e ignoram detalhe interno. Projeto com [Vitest, Testing Library, Playwright].\n\nComportamento esperado, na ordem de importância:\n1. [regra que não pode quebrar]\n2. [estado de erro e o que a pessoa vê]\n3. [estado vazio, carregando, sem permissão]\n\nComponente ou rota:\n\n```tsx\n[cole]\n```\n\nEtapa 1, antes do código: monte uma tabela com cada comportamento, a camada mais barata capaz de provar isso (unidade, componente, navegador, visual) e o motivo. Inclua até 5 casos que eu esqueci e marque os que dependem de decisão minha.\n\nEtapa 2, depois do meu ok: escreva os testes.\n- Busque por papel e nome acessível; use `data-testid` só com justificativa.\n- Nada de pausa fixa: use verificações que aguardam.\n- Simule a rede na fronteira, nunca o componente testado.\n- Um motivo de falha por teste, com nome que descreve o comportamento.\n\nEtapa 3: para cada teste, diga qual linha do componente eu devo quebrar para vê-lo falhar.\n\nSe a regra que escrevi contradiz o código, aponte a contradição e pare. Não ajuste o teste para passar.",
    },
    challenge:
      "Em um projeto seu, escolha o fluxo mais importante e escreva: três testes de regra, quatro de componente (sucesso, erro, vazio e carregando), dois no navegador e uma captura visual de um componente estável. Ligue tudo ao pipeline. Depois introduza seis defeitos de propósito, um por vez, incluindo um só visual e um só de teclado. Entregue a tabela com cada defeito, qual teste pegou, qual passou batido e o que você mudou por causa disso.",
    mastery: [
      "Escolhe a camada do teste pela pergunta e explica por que não usou a mais cara.",
      "Busca elementos por papel e nome e corrige o componente quando a busca falha.",
      "Reproduz erro, lentidão e resposta vazia sem depender do servidor real.",
      "Mostra um teste falhando ao quebrar o código de propósito.",
      "Diagnostica um teste intermitente com o rastro, sem aumentar o tempo de espera.",
    ],
    selfCheck: [
      {
        question: "Quando a captura visual é a ferramenta errada?",
        answer:
          "Quando a pergunta é de comportamento. A imagem mostra que a lista mudou de ordem, mas não diz se a ordenação está certa ou errada, nem se o botão responde. Também atrapalha em tela que muda por natureza, com data, anúncio ou texto gerado. Use captura em componentes estáveis e páginas de estados fixos, e prove o comportamento com verificação explícita.",
      },
      {
        question: "Um teste passa na sua máquina e falha às vezes no pipeline. Por onde começar?",
        answer:
          "Pelo rastro da execução que falhou: ele mostra a página, a rede e cada ação no tempo. As causas comuns são clicar antes de a tela estar pronta, depender da ordem dos testes, dividir dados entre eles ou usar relógio e serviço externo reais. Corrija a causa: espere por um estado visível, isole os dados e fixe o relógio. Aumentar o tempo limite só torna a falha mais rara e mais misteriosa.",
      },
      {
        question: "Como testar uma tela cujo texto vem de um modelo e muda a cada resposta?",
        answer:
          "Separando as duas perguntas. A interface é testada com um fluxo gravado e fixo: ela mostra o progresso, permite cancelar, exibe a fonte e lida com recusa e erro? A qualidade do texto é outra medição, feita com um conjunto de casos, critérios e várias rodadas. Misturar as duas produz um teste que falha por acaso e não diz o que consertar.",
      },
    ],
  }),

  defineTopic("fe-seguranca-no-front", {
    summary:
      "O que o front-end precisa garantir e o que nunca pode garantir sozinho: evitar que texto vire código, limitar o estrago com CSP, proteger a sessão, conferir permissão no servidor e tratar resposta de IA como entrada não confiável.",
    why: "Tudo o que chega ao navegador pode ser lido e alterado por quem o usa, e todo texto exibido pode ter sido escrito por um atacante. Um comentário com um script, uma imagem com `onerror` ou uma resposta de IA influenciada por um documento malicioso bastam para agir em nome da vítima. O React ajuda muito ao escapar texto, e exatamente por isso as saídas de emergência, como `dangerouslySetInnerHTML`, viram o ponto cego da revisão.",
    subtopics: [
      {
        id: "fe-seguranca-no-front--onde-nasce-o-xss",
        text: "Onde nasce o XSS (script injetado na página): texto de outra pessoa que chega a `innerHTML`, `dangerouslySetInnerHTML`, atributo de evento ou `href`. O JSX escapa texto e, no React 19, bloqueia `javascript:` em `href`; não limpa o HTML que você manda inserir, e um `https` válido ainda pode levar a um site falso: mostre o domínio de destino",
      },
      {
        id: "fe-seguranca-no-front--sanitizar-html",
        text: "Quando o HTML é inevitável: sanitizar com lista do que é permitido, perto do ponto de uso, com biblioteca mantida como o DOMPurify. O método nativo `setHTML()` caminha para isso; confira o Baseline na MDN antes de depender dele",
      },
      {
        id: "fe-seguranca-no-front--csp-com-nonce",
        text: "CSP (política de segurança de conteúdo) com nonce: valor aleatório novo a cada resposta, `'strict-dynamic'` e nada de `'unsafe-inline'`. No Next.js, nonce exige renderização por requisição; página estática pede hash, que ali ainda é recurso experimental",
      },
      {
        id: "fe-seguranca-no-front--implantar-a-politica",
        text: "Implantar a política sem quebrar o site: começar com `Content-Security-Policy-Report-Only`, ler os relatórios, corrigir e só então bloquear. Inclua `object-src 'none'`, `base-uri` e `frame-ancestors`, que impede a moldura em site alheio",
      },
      {
        id: "fe-seguranca-no-front--sessao-e-csrf",
        text: "Sessão em cookie `HttpOnly`, `Secure`, `SameSite` e, se possível, com prefixo `__Host-`; o que fica em `localStorage` qualquer script da página lê. `SameSite` reduz o CSRF, mas a mudança de dados ainda precisa conferir a origem ou um token",
      },
      {
        id: "fe-seguranca-no-front--permissao-no-servidor",
        text: "Permissão no servidor: esconder o botão é conforto, não proteção. Toda Server Action pode ser chamada direto, por isso autentica, autoriza e valida dentro dela; devolva só os campos da tela e marque módulos com `server-only`",
      },
      {
        id: "fe-seguranca-no-front--saida-de-ia",
        text: "Saída de IA é entrada não confiável (OWASP LLM05): Markdown sem HTML bruto, só links `https` e `mailto`, imagem externa bloqueada ou por proxy, porque o endereço pode carregar dado da conversa para fora, e nunca `eval`",
      },
      {
        id: "fe-seguranca-no-front--codigo-gerado-isolado",
        text: "HTML ou componente gerado por modelo roda em `iframe` com `sandbox`, de outra origem e com CSP própria. Juntar `allow-scripts` e `allow-same-origin` em conteúdo da sua origem anula o isolamento",
      },
      {
        id: "fe-seguranca-no-front--dependencia-e-terceiros",
        text: "Dependências e terceiros: script externo tem o mesmo poder que o seu. Fixe versões, use `integrity` quando vier de CDN e confira no registro se o pacote sugerido pela IA existe, quem mantém e desde quando",
      },
    ],
    tools: [
      "Aba Network e console do navegador, para ver cabeçalhos e violações da CSP",
      "DOMPurify para sanitizar HTML de terceiros",
      "`npm audit` e revisão do arquivo de travas das dependências",
      "OWASP Cheat Sheet Series como referência de bolso",
      "Um ambiente local com dados falsos para testar os ataques",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: folha de consulta para prevenção de XSS",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: guia de Content Security Policy",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: CSP com nonce e o custo na renderização",
        url: "https://nextjs.org/docs/app/guides/content-security-policy",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: segurança de dados com componentes de servidor",
        url: "https://nextjs.org/docs/app/guides/data-security",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP LLM05: tratamento inadequado da saída de modelos",
        url: "https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que siga o caminho do dado, da origem até o ponto em que ele é interpretado, em vez de perguntar se o código é seguro. Ela acha saídas perigosas e gera casos de teste inofensivos; também sugere, com naturalidade, afrouxar a CSP para calar um erro. Toda exceção à política precisa de um motivo que você saiba explicar.",
      prompt:
        "Você revisa a segurança de um front-end que é meu, em ambiente local com dados falsos. Pilha: [Next.js, React, biblioteca de Markdown]. O produto exibe: [texto de usuários, HTML de um CMS, resposta de modelo de linguagem, arquivos].\n\nCódigo que recebe e mostra esse conteúdo:\n\n```tsx\n[cole]\n```\n\nCabeçalhos atuais: [cole a CSP e os atributos do cookie de sessão].\n\nTarefa:\n1. Trace o caminho de cada dado externo: origem, transformações, ponto em que é interpretado (HTML, URL, atributo, script, estilo).\n2. Para cada ponto, diga se o framework já protege e em que condição deixa de proteger.\n3. Liste os riscos por gravidade, com a correção no menor lugar possível e um teste automatizado com carga inofensiva, como `<img src=x onerror=...>` que só altera o título da página. Não use `<script>` como prova: inserido por `innerHTML`, ele não executa, e o teste passa com a falha aberta.\n4. Revise a CSP: o que ela bloqueia hoje, o que deixa passar e o próximo passo em modo de relatório.\n5. Aponte toda verificação de permissão que existe só na tela.\n\nRegras: trate a resposta do modelo de linguagem como texto escrito por desconhecido; não proponha `'unsafe-inline'` nem `'unsafe-eval'` em produção; não invente cabeçalho; separe o que você viu no código do que está supondo.",
    },
    challenge:
      "Monte uma página que mostra comentários de usuários e uma resposta simulada de IA em Markdown. No seu ambiente local, prepare cinco entradas maliciosas inofensivas (`<script>` que muda o título, imagem com `onerror` que muda o título, link `javascript:`, imagem externa com dado na URL, `iframe`) e registre o que cada uma faz na primeira carga e depois de navegar. Corrija, acrescente a CSP com nonce em modo de relatório e depois em bloqueio, e transforme as cinco entradas em testes automatizados. Entregue a tabela de antes e depois e os cabeçalhos finais.",
    mastery: [
      "Traça o caminho de um dado externo até o ponto em que ele poderia virar código.",
      "Explica por que o nonce precisa mudar a cada resposta e o que isso custa em cache.",
      "Demonstra que a ação do servidor recusa quem não tem permissão, mesmo sem a tela.",
      "Exibe Markdown gerado por IA sem HTML bruto, com links e imagens controlados.",
    ],
    selfCheck: [
      {
        question: "Se o React já escapa o texto, por que ainda preciso de CSP?",
        answer:
          "Porque o escape vale para o caminho normal e o projeto sempre tem exceções: um HTML vindo do CMS, um Markdown convertido em HTML, uma biblioteca que mexe no DOM, um script de terceiro comprometido. A CSP é a segunda barreira: mesmo que algo seja injetado, o navegador não executa script sem o nonce certo. Ela reduz o estrago, mas não substitui a correção do ponto de entrada.",
      },
      {
        question: "Posso guardar o token de sessão em `localStorage` se o site não tem XSS?",
        answer:
          "É uma aposta ruim. Você está supondo que nenhum script da página, seu ou de terceiros, terá falha em nenhum momento, e se tiver o token sai inteiro e funciona em outra máquina. Em cookie `HttpOnly` o JavaScript não lê o valor. Um XSS ainda poderia agir enquanto a página estiver aberta, mas não leva a credencial embora.",
      },
      {
        question:
          "Um HTML gerado por IA roda em `iframe` com `sandbox` e não enxerga a sessão. O que ele ainda pode fazer?",
        answer:
          "Falar com a rede e enganar. Com `allow-scripts`, o script de dentro envia para fora tudo o que estiver naquele HTML. Uma CSP no documento gerado, partindo de `default-src 'none'`, fecha requisição e imagem, mas não impede o quadro de navegar para outro endereço levando o dado na URL; isso quem limita é o `frame-src` da sua página. Ele também pode imitar uma tela de login: deixe visível que aquilo é conteúdo gerado e não ponha ali dado que a pessoa não exporia.",
      },
    ],
  }),

  defineTopic("fe-busca-e-metadados", {
    summary:
      "Fazer a página ser encontrada, entendida e bem apresentada fora dela mesma: no buscador, no cartão de um link compartilhado e em outro idioma. São decisões técnicas pequenas que só funcionam sobre conteúdo que responde a uma pergunta.",
    why: "Uma página pode estar perfeita e ninguém chegar a ela: o conteúdo só aparece depois do JavaScript, dez rotas têm o mesmo título, a versão em inglês compete com a em português ou o link colado no grupo mostra um retângulo vazio. Metadado é a primeira impressão da tela em lugares que você não controla. Também é um assunto cheio de receita mágica, e saber o que a documentação diz poupa trabalho inútil.",
    subtopics: [
      {
        id: "fe-busca-e-metadados--rastrear-renderizar-indexar",
        text: "Rastrear, renderizar, indexar: o Google executa JavaScript em uma etapa posterior, e nem todo robô executa. HTML com o conteúdo pronto, links com `a href` e código 404 de verdade evitam páginas invisíveis ou falsas",
      },
      {
        id: "fe-busca-e-metadados--titulo-e-descricao",
        text: "Título único e descritivo por rota, com o que distingue a página primeiro; descrição que resume, sem repetir palavra-chave. No Next.js, `metadata`, `generateMetadata` e `title.template`; o buscador pode reescrever os dois",
      },
      {
        id: "fe-busca-e-metadados--canonica-e-indexacao",
        text: "Endereço canônico e indexação: filtros e parâmetros criam cópias, e a canônica indica a preferida. `robots.txt` controla rastreamento, não esconde página; para tirar do índice, use `noindex` e deixe o robô ler",
      },
      {
        id: "fe-busca-e-metadados--dados-estruturados",
        text: "Dados estruturados em JSON-LD descrevem o que já está visível na página, com o tipo certo. Valide no teste de resultados aprimorados, escape `<` na serialização e lembre que marcação correta não garante destaque",
      },
      {
        id: "fe-busca-e-metadados--cartao-de-compartilhamento",
        text: "Cartão de compartilhamento: Open Graph com título, descrição e imagem de endereço absoluto (`metadataBase`), texto legível em miniatura e margem para corte. Os aplicativos guardam cache: teste antes de divulgar",
      },
      {
        id: "fe-busca-e-metadados--idiomas-e-regioes",
        text: "Idiomas: `lang` correto no `html`, um endereço por idioma, `hreflang` recíproco entre as versões e `x-default`. Ofereça a troca em vez de forçar pelo país; datas, números e moeda saem do `Intl`",
      },
      {
        id: "fe-busca-e-metadados--busca-com-ia",
        text: "Respostas de IA na busca: segundo o guia do Google, valem os mesmos fundamentos de rastreio, índice e conteúdo original, e arquivos como `llms.txt` não são usados pela Busca. Para outros serviços, leia a documentação de cada um",
      },
    ],
    tools: [
      "Google Search Console para cobertura, consultas e inspeção de endereço",
      "Teste de resultados aprimorados do Google para JSON-LD",
      "Metadata API do Next.js, com `sitemap` e `robots` gerados por código",
      "Comando `curl` para ver o HTML que chega sem JavaScript",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: guia de SEO para iniciantes",
        url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google: noções de SEO para JavaScript",
        url: "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: metadados e `generateMetadata`",
        url: "https://nextjs.org/docs/app/api-reference/functions/generate-metadata",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: versões localizadas e hreflang",
        url: "https://developers.google.com/search/docs/specialty/international/localized-versions",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google: otimizar para recursos de IA generativa na Busca",
        url: "https://developers.google.com/search/docs/fundamentals/ai-optimization-guide",
        free: true,
        lang: "en",
        note: "Traz também uma lista do que não é preciso fazer.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para achar repetição e vazio em muitas páginas de uma vez: títulos iguais, descrição que não descreve, canônica apontando para o lugar errado. Não peça para gerar páginas em massa para cada variação de busca: além de inútil para quem lê, isso pode violar a política de spam do Google. Conselho de SEO sem link para documentação é boato até prova em contrário.",
      prompt:
        "Você revisa metadados e indexação de um site pequeno. Público: [quem]. Objetivo de cada seção: [informar, vender, documentar].\n\nInventário das rotas:\n\n```text\n[endereço | título | descrição | canônica | idioma | código HTTP | primeira frase da página]\n```\n\nHTML recebido sem JavaScript, de duas rotas: [cole o resultado do curl].\n\nTarefa:\n1. Aponte títulos e descrições repetidos, vagos ou que prometem o que a página não entrega, com uma versão nova para cada um, usando só o conteúdo informado.\n2. Liste conflitos: canônica errada, página bloqueada no `robots.txt` que também tem `noindex`, `hreflang` sem retorno, erro que responde 200.\n3. Diga que conteúdo essencial não está no HTML inicial.\n4. Sugira o tipo de dado estruturado que descreve cada página, ou `nenhum`.\n5. Ordene as correções por impacto para quem procura, não por facilidade.\n\nRegras: cada recomendação cita a página oficial que a sustenta; se você não souber o endereço, escreva `procurar na documentação`. Não prometa posição. Não sugira criar páginas para variações da mesma pergunta.",
    },
    challenge:
      "Faça o inventário de um site com pelo menos dez rotas, seu ou de um projeto aberto. Baixe o HTML sem JavaScript e registre título, descrição, canônica, idioma e código HTTP de cada uma. Corrija repetições e conflitos, crie um cartão de compartilhamento por tipo de página e publique `sitemap` e `robots` gerados por código. Entregue o inventário antes e depois, com capturas do cartão em dois aplicativos e a validação do JSON-LD.",
    mastery: [
      "Mostra pelo HTML bruto que o conteúdo principal existe sem JavaScript.",
      "Explica a diferença entre impedir o rastreamento e impedir a indexação.",
      "Escreve títulos que distinguem duas páginas parecidas sem abrir nenhuma.",
      "Publica versões em dois idiomas com `lang`, `hreflang` e formatos corretos.",
    ],
    selfCheck: [
      {
        question: "Bloqueei a página no `robots.txt` e ela continua aparecendo na busca. Por quê?",
        answer:
          "Porque o arquivo impede o robô de ler a página, não de saber que ela existe. Se outros sites apontam para o endereço, ele pode ser listado sem descrição. E, como o robô não lê, também não vê um `noindex` colocado nela. Para tirar do índice, libere o rastreamento e use `noindex`; se o conteúdo é privado, exija login.",
      },
      {
        question: "Vale a pena marcar perguntas e respostas em JSON-LD que não aparecem na página?",
        answer:
          "Não. Os dados estruturados precisam representar o conteúdo visível; marcar o que a pessoa não vê contraria as diretrizes e pode tirar a página dos resultados aprimorados. Além disso, o Google deixou de exibir o resultado aprimorado de perguntas frequentes em maio de 2026, então a marcação nem renderia destaque. Se a pergunta é útil, coloque a resposta na página. Se não é útil para quem lê, a marcação não vai torná-la.",
      },
    ],
  }),

  defineTopic("fe-publicar-e-medir", {
    summary:
      "Colocar no ar com um caminho de volta, descobrir erros antes que virem reclamação e medir se a mudança ajudou alguém. Publicar passa a ser rotina pequena e reversível, e a decisão seguinte nasce de dado, não de impressão.",
    why: "A tela que funciona no seu computador ainda não foi testada pelo mundo: navegador antigo, extensão que mexe na página, conexão que cai no meio do pagamento. Sem registro de erro, você descobre pelo print de alguém irritado. Sem forma de reverter, cada publicação vira um evento tenso. E sem pergunta definida antes, qualquer número que subiu parece vitória. Publicar pequeno, observar e decidir é o que transforma um projeto em produto.",
    subtopics: [
      {
        id: "fe-publicar-e-medir--do-commit-ao-ar",
        text: "Do commit ao ar: lint, tipos, testes e build no pipeline, endereço de prévia por pull request para design e produto olharem, e o mesmo artefato aprovado seguindo para produção",
      },
      {
        id: "fe-publicar-e-medir--onde-hospedar",
        text: "Onde hospedar uma aplicação Next.js: servidor Node, contêiner, exportação estática (sem os recursos que dependem de servidor) ou plataforma com adaptador. Liste os recursos que você usa antes de escolher",
      },
      {
        id: "fe-publicar-e-medir--configuracao-e-segredos",
        text: "Configuração e segredo: o que tem prefixo `NEXT_PUBLIC_` entra no JavaScript do navegador durante o build e é público. Valide as variáveis na partida e use credenciais diferentes por ambiente",
      },
      {
        id: "fe-publicar-e-medir--voltar-atras",
        text: "Voltar atrás: reversão ensaiada, chave de funcionalidade para separar publicar de liberar e atenção a quem está com a versão antiga aberta. No Next.js, o `deploymentId` ajuda a detectar essa diferença",
      },
      {
        id: "fe-publicar-e-medir--erro-em-producao",
        text: "Erro em produção: `error.tsx` e `global-error.tsx` mostram uma saída à pessoa; `onRequestError`, em `instrumentation.ts`, registra o lado do servidor. O `digest` liga a tela ao registro, sem expor detalhe nem dado pessoal",
      },
      {
        id: "fe-publicar-e-medir--pergunta-antes-do-evento",
        text: "Pergunta antes do evento: decida o que você faria com a resposta e só então registre. Poucos eventos com nome claro, propriedade documentada, dado mínimo e base legal conforme a LGPD valem mais que gravar tudo",
      },
      {
        id: "fe-publicar-e-medir--experimento-honesto",
        text: "Experimento honesto: hipótese, métrica principal, métrica de proteção, tamanho e duração definidos antes. Parar no primeiro dia bom produz falso positivo; com pouco tráfego, prefira teste com pessoas",
      },
      {
        id: "fe-publicar-e-medir--sinais-de-produto-com-ia",
        text: "Sinais de produto com IA: tempo até o primeiro trecho, taxa de cancelamento, quanto a pessoa edita antes de usar, desfazer e recusa. Clique em gostei costuma ser raro; olhe o que aconteceu com o resultado",
      },
    ],
    tools: [
      "GitHub Actions ou outro pipeline, com ambiente de prévia",
      "Coletor de erros com mapas de código enviados em particular",
      "`web-vitals` para medir a experiência real por rota",
      "Chave de funcionalidade, mesmo que seja uma variável simples",
      "Registro de decisões do experimento, escrito antes do resultado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: opções de implantação",
        url: "https://nextjs.org/docs/app/getting-started/deploying",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: `instrumentation` e registro de erros do servidor",
        url: "https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: depurar desempenho com dados de campo",
        url: "https://web.dev/articles/debug-performance-in-the-field",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT 6.831: notas de aula sobre teste com usuários e experimentos controlados",
        url: "https://ocw.mit.edu/courses/6-831-user-interface-design-and-implementation-spring-2011/pages/lecture-notes/",
        free: true,
        lang: "en",
        note: "Aulas 13 a 16.",
      },
      {
        kind: "norma",
        title: "Lei Geral de Proteção de Dados, Lei 13.709/2018",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda antes e depois do número: revisa o plano de publicação procurando o passo sem volta e critica a sua conclusão procurando explicações rivais. Não peça para ela dizer se o teste deu certo colando duas porcentagens; sem tamanho, período e hipótese escrita antes, a resposta será uma história convincente.",
      prompt:
        "Você é uma pessoa cética que revisa lançamentos. Vou publicar: [mudança]. Quem é afetado: [público e rota]. Tráfego aproximado da rota por semana: [número].\n\nPlano atual: [passos de publicação e reversão].\nHipótese: acreditamos que [mudança] fará [pessoa] conseguir [resultado], porque [evidência que já temos].\nMétrica principal: [qual]. Métrica de proteção: [o que não pode piorar].\n\nTarefa:\n1. Aponte o passo do plano que não tem volta ou que depende de alguém lembrar, e proponha a versão reversível.\n2. Liste as cinco falhas mais prováveis na primeira hora, o sinal que revelaria cada uma e o limite que dispara a reversão.\n3. Diga se a métrica principal responde à hipótese. Se ela pode subir sem a pessoa ser ajudada, dê um exemplo.\n4. Avalie se um teste A/B faz sentido com esse tráfego. Se não fizer, proponha outra forma de aprender, com roteiro.\n5. Escreva o critério de decisão com três saídas: manter, reverter, investigar.\n\nRegras: não estime ganho; não invente referência de mercado; deixe claro o que depende de dado que eu ainda não tenho.",
    },
    challenge:
      "Publique um projeto com pipeline completo e endereço de prévia. Provoque um erro de propósito em um componente do navegador e outro no servidor, e prove que os dois chegaram ao registro com rota e versão. Depois publique uma versão ruim e reverta, cronometrando. Por fim, escreva um experimento de uma página, com hipótese, métricas, duração e critério de decisão. Entregue o diagrama do pipeline, os registros dos erros, o tempo de reversão e o plano.",
    mastery: [
      "Reverte uma publicação em minutos seguindo um passo escrito e já ensaiado.",
      "Encontra, a partir do código mostrado na tela de erro, o registro correspondente no servidor.",
      "Escreve a hipótese e o critério de decisão antes de olhar o resultado.",
      "Explica o que cada evento coletado responde e apaga o que não responde nada.",
    ],
    selfCheck: [
      {
        question:
          "Logo após publicar, algumas pessoas recebem erro ao clicar, e recarregar resolve. O que pode ser?",
        answer:
          "Diferença de versão: a aba delas ainda usa o JavaScript antigo e pede arquivos ou ações que a nova publicação não tem mais. Não se reproduz em quem abre a página agora. Mantenha os arquivos anteriores por um tempo, configure o identificador de publicação para o framework perceber a diferença e, ao falhar, ofereça recarregar sem perder o que a pessoa digitou.",
      },
      {
        question:
          "Depois de dois dias, a variante nova está à frente. Por que não encerrar o teste?",
        answer:
          "Porque a diferença oscila muito no começo, e parar no momento favorável é escolher o acaso. Dois dias também não cobrem o ciclo da semana, e novidade chama atenção por si só. O combinado antes, com tamanho e duração, existe para tirar essa decisão do calor do momento. Só interrompa cedo se a métrica de proteção piorar além do limite.",
      },
      {
        question: "O tráfego é pequeno demais para um teste A/B. Como decidir?",
        answer:
          "Mudando a pergunta. Um teste de tarefa com poucas pessoas mostra onde elas travam e por quê, algo que o teste A/B nem diria. Some a isso os erros registrados, as dúvidas que chegam ao suporte e uma comparação de antes e depois, assumindo que outras coisas também mudaram. Escreva o nível de confiança da decisão e o que faria você voltar atrás.",
      },
    ],
  }),
];
