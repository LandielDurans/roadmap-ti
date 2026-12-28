import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_00: Topic[] = [
  defineTopic("ae-o-trabalho-de-engenharia-de-ia", {
    summary:
      "O caminho entre uma demonstração que impressiona e um sistema que outras pessoas usam: definir, construir, medir, publicar, vigiar e corrigir, com entrega e dono em cada etapa.",
    why: "Quem roda a demonstração é quem a fez, com a pergunta que ela acerta. O uso real traz mensagem cortada, gíria, pressa e alguém que confia na resposta. O projeto costuma parar nessa passagem, e muitas vezes não é por falta de um modelo melhor: ninguém escreveu o que é acertar, quem percebe o erro e como se volta atrás. Engenharia de IA é esse trabalho em volta do modelo. Vê-lo inteiro logo no começo evita estudar ferramenta sem saber que problema ela resolve.",
    subtopics: [
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--demonstracao-e-uso",
        text: "Demonstração e uso são coisas diferentes: na primeira você escolhe a pergunta, no segundo as pessoas escolhem. Acertar 5 de 5 diz pouco, porque um sistema que acerta 8 em cada 10 também consegue isso em cerca de um terço das vezes",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--ciclo-de-seis-verbos",
        text: "O ciclo em seis verbos: definir o que é bom, construir, medir, publicar aos poucos, vigiar e corrigir. A volta importa mais que a ida, porque cada falha vista em uso vira caso de teste na rodada seguinte",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--entrega-por-etapa",
        text: "Cada etapa termina em algo que se abre e confere: critério com número, código com teste, placar por versão, plano de volta, painel com alerta e lista de falhas consertadas. Etapa que só tem reunião ainda não acabou",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--o-que-fica-em-volta",
        text: "O modelo é uma peça entre muitas: em volta ficam entrada, dado, permissão, conferência, registro, custo e tela. Um artigo de 2015 sobre dívida técnica em aprendizado de máquina já avisava que é na manutenção desse entorno que o custo se acumula",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--papeis-vizinhos",
        text: "Quem faz o quê: dados cuida da origem e do rótulo, back-end do serviço que chama o seu, plataforma de onde ele roda, produto do problema a resolver, jurídico do que pode ser guardado e prometido. Em equipe pequena uma pessoa acumula papéis, mas a pergunta de cada um continua de pé",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--o-caso-da-area",
        text: "O caso que atravessa a área: uma loja recebe mensagens e quer saber, de cada uma, o assunto, a urgência e para qual equipe vai. Parece simples, e vai pedir critério, contrato, fila, permissão, rastro e plano para o dia ruim",
      },
      {
        id: "ae-o-trabalho-de-engenharia-de-ia--por-onde-entrar",
        text: "Por onde entrar: se nunca programou, siga a ordem e não pule o ato de Python e SQL. Se já programa, faça os desafios dele e leia só o que travar. Se já fez a área IA, comece pelos dois atos seguintes, critério e contrato",
      },
    ],
    tools: [
      "Uma folha para o plano e um editor de texto",
      "Planilha com três colunas: mensagem, resposta e o seu veredito",
      "Um assistente de chat qualquer, para produzir a demonstração",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: regras do machine learning",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml?hl=pt-br",
        free: true,
        lang: "pt-BR",
        note: "Leia as regras 1, 2, 4 e 16: começar sem modelo, medir cedo, encanamento primeiro e plano de repetição.",
      },
      {
        kind: "documentacao",
        title: "NeurIPS 2015: dívida técnica escondida em sistemas de aprendizado de máquina",
        url: "https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: lente de IA generativa",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/generative-ai-lens.html",
        free: true,
        lang: "en",
        note: "Serve como lista de perguntas, mesmo para quem não usa a AWS.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como crítica do plano, não como autora. Ela lista riscos com facilidade e exagera: devolve vinte itens que servem para qualquer projeto. Obrigue cada risco a citar uma mensagem concreta que o provoque e corte o que ninguém da equipe consegue conferir.",
      prompt: `Tenho uma demonstração com modelo de linguagem e quero saber o que falta para outras pessoas usarem.

O que ela faz: [uma frase]
Quem vai usar e para decidir o quê: [pessoa e decisão]
Onde ela acertou: [2 ou 3 exemplos]
O que acontece se ela errar e ninguém notar: [consequência]
Quem cuida disso hoje, sem IA: [pessoa e tempo gasto]

Monte um plano de uma página com seis linhas, nesta ordem: definir, construir, medir, publicar, vigiar, corrigir. Em cada linha:
- a entrega que dá para abrir e conferir;
- quem responde por ela;
- a pergunta que precisa estar respondida antes;
- uma mensagem inventada que faria essa etapa falhar.

Restrições:
1. Não sugira ferramenta, fornecedor nem arquitetura.
2. Se faltar informação para uma célula, escreva a pergunta que devo fazer e a quem. Não suponha.
3. No fim, diga qual das seis linhas está mais fraca e por quê.

O plano está pronto quando alguém de fora consegue abrir cada entrega e responder sim ou não.`,
    },
    challenge:
      "Peça a um assistente de chat que classifique mensagens de uma loja em troca, cobrança, entrega ou outro. Comece com cinco mensagens que você inventou para dar certo. Depois escreva 40 mais parecidas com a vida: sem pontuação, dois assuntos juntos, ironia, áudio mal transcrito. Antes de ver as respostas, anote a sua classificação numa planilha. Entregue as duas taxas de acerto lado a lado, os três tipos de erro mais comuns e um plano de uma página com dono e prova para cada um dos seis verbos.",
    mastery: [
      "Aponta, numa demonstração alheia, o que ainda não foi provado sobre o uso real.",
      "Descreve a entrega conferível de cada um dos seis verbos num projeto que conhece.",
      "Diz a quem perguntar quando a dúvida é de dado, de plataforma, de produto ou de lei.",
      "Escolhe por onde começar a área e explica o que decidiu pular.",
    ],
    selfCheck: [
      {
        question: "A demonstração acertou 5 de 5 na reunião. O que dá para concluir?",
        answer:
          "Que o sistema consegue acertar, não com que frequência. Se a taxa verdadeira fosse de 80%, cinco acertos seguidos ainda aconteceriam em uma reunião a cada três: 0,8 multiplicado por si cinco vezes dá 0,33. Além disso, quem demonstra escolhe pergunta limpa. Para falar de frequência é preciso uma amostra que você não escolheu a dedo e um critério escrito antes de olhar as respostas.",
      },
      {
        question: "Medir e vigiar olham para a qualidade. Por que são etapas separadas?",
        answer:
          "Medir acontece antes de publicar, com casos conhecidos e resposta esperada. Vigiar acontece depois, com pergunta nova, sem gabarito e com o mundo mudando: produto lançado, política alterada, modelo trocado. A primeira barra uma versão ruim. A segunda avisa que uma versão boa deixou de servir. Sistema que só tem a primeira envelhece em silêncio.",
      },
      {
        question:
          "A equipe diz que um modelo maior resolve os erros. Como testar essa ideia em uma tarde?",
        answer:
          "Separe 20 respostas ruins e escreva o que faltou em cada uma: dado que não chegou, instrução ambígua, regra que ninguém escreveu, saída que o programa leu errado ou raciocínio fraco. Só o último grupo tem chance clara de melhorar com outro modelo. Rode os 20 no maior e conte. Se a maioria estava nos outros grupos, a troca encarece sem consertar.",
      },
    ],
  }),

  defineTopic("ae-modelo-como-dependencia", {
    summary:
      "Tratar o modelo como uma peça alugada de outra empresa: responde diferente a cada vez, cobra por uso, demora o quanto quiser, pode recusar e tem data marcada para sair do ar.",
    why: "Um programa comum trata a biblioteca que usa como algo parado: mesma entrada, mesma saída, para sempre. Com um modelo, essa suposição quebra de várias formas ao mesmo tempo, e nenhuma aparece no dia da demonstração. O pedido volta marcado como sucesso e o conteúdo está errado. A conta cresce sem que o texto tenha mudado. Meses depois, o modelo é desligado numa data que estava publicada e ninguém leu. Quem conhece essas propriedades projeta para elas; quem não conhece as descobre com o usuário na linha.",
    subtopics: [
      {
        id: "ae-modelo-como-dependencia--token-como-medidor",
        text: "Token é a unidade da conta e do limite: um pedaço de texto, às vezes a palavra inteira, às vezes parte dela. Entrada e saída são contadas em separado, e a mesma frase rende contagens diferentes em modelos diferentes, então reconte quando trocar",
      },
      {
        id: "ae-modelo-como-dependencia--mesma-entrada-varias-saidas",
        text: "Mesma entrada, saídas diferentes: perguntar duas vezes pode mudar a redação, a ordem e, em caso duvidoso, a própria decisão. Projeto que espera texto idêntico quebra; projeto que confere uma propriedade (é um dos quatro assuntos?) aguenta",
      },
      {
        id: "ae-modelo-como-dependencia--sucesso-que-nao-e-acerto",
        text: "O código do HTTP, a língua dos pedidos na web, diz que a chamada foi atendida, não que a resposta presta. Um 200, o código de sucesso, pode trazer assunto errado, valor inventado ou nada, e nenhum alarme comum de servidor toca",
      },
      {
        id: "ae-modelo-como-dependencia--recusa-e-corte",
        text: "Dois finais que parecem sucesso: recusa, quando o modelo ou um filtro do fornecedor se nega a responder, e corte, quando a saída bate no teto de tokens no meio da frase. Os dois vêm marcados num campo de motivo de parada, que se lê antes do texto",
      },
      {
        id: "ae-modelo-como-dependencia--o-que-ele-nao-sabe",
        text: "O conhecimento dele tem data: o que mudou depois do treino, e tudo que é interno da loja, só existe para o modelo se você enviar junto. Sem o dado, ele tende a completar com algo plausível em vez de parar",
      },
      {
        id: "ae-modelo-como-dependencia--demora-que-varia",
        text: "A demora varia com o tamanho da saída, a hora e a fila do fornecedor. Olhe o tempo que 95 em cada 100 chamadas não ultrapassam, além do tempo típico: é da espera longa que a pessoa se lembra",
      },
      {
        id: "ae-modelo-como-dependencia--aposentadoria-com-data",
        text: "Modelo tem fim anunciado: o fornecedor publica uma data e, depois dela, o pedido falha. A Anthropic, por exemplo, promete pelo menos 60 dias de aviso para modelos públicos; guarde o nome do modelo na configuração, com a data ao lado",
      },
      {
        id: "ae-modelo-como-dependencia--para-onde-vai-o-dado",
        text: "O texto enviado sai da sua máquina: por quanto tempo fica guardado, se serve para treino e quem pode ler depende do contrato. O aplicativo de chat e a API (a porta por onde um programa chama o modelo) têm regras próprias, mesmo sendo do mesmo fornecedor; leia as da porta que você usa",
      },
    ],
    tools: [
      "Página de modelos e página de aposentadorias do fornecedor, salvas nos favoritos",
      "Contador de tokens do fornecedor ou um tokenizador no navegador",
      "Planilha para anotar repetição, demora e motivo de parada",
      "Agenda da equipe, com a data de saída do modelo em uso",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Claude: visão geral dos modelos",
        url: "https://platform.claude.com/docs/pt-BR/models/overview",
        free: true,
        lang: "pt-BR",
        note: "Compare limite de entrada, teto de saída, data do conhecimento e data de desativação.",
      },
      {
        kind: "documentacao",
        title: "Claude: descontinuações de modelos",
        url: "https://platform.claude.com/docs/pt-BR/about-claude/model-deprecations",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: contagem de tokens",
        url: "https://platform.claude.com/docs/pt-BR/build-with-claude/token-counting",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "OpenAI: o que a plataforma faz com os seus dados",
        url: "https://developers.openai.com/api/docs/guides/your-data",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não pergunte a um modelo sobre ele mesmo: nome, limite e data de saída costumam vir de um treino velho. Abra a página oficial, cole o trecho e peça que a IA extraia os campos copiando a frase que sustenta cada um. O que não tiver frase fica em branco.",
      prompt: `Vou montar a ficha de uma dependência: um modelo de linguagem que o meu sistema vai chamar. Use apenas o texto que colei das páginas oficiais.

Uso previsto: [tarefa, mensagens por dia, tamanho típico da entrada e da saída]

=== PÁGINA DE MODELOS ===
[cole]
=== PÁGINA DE DESCONTINUAÇÕES ===
[cole]
=== PÁGINA DE RETENÇÃO DE DADOS ===
[cole]

Preencha oito linhas, cada uma com valor, frase copiada da página e data da consulta:
1. unidade de cobrança
2. maior entrada aceita e maior saída
3. como a API avisa corte e recusa
4. até quando vai o conhecimento
5. data de desativação, ou a mais próxima possível
6. por quanto tempo os dados ficam guardados e se entram em treino
7. o que muda se eu usar por meio de uma nuvem parceira
8. o que a página não diz e eu preciso perguntar ao fornecedor

Regras: não complete de memória. Linha sem frase copiada recebe "não encontrei". Não recomende modelo.

No final, liste as três linhas que mais mudariam o meu projeto se estivessem erradas.`,
    },
    challenge:
      "Escolha um assistente gratuito e uma pergunta de resposta curta, como o assunto de uma mensagem ambígua. Repita dez vezes, sempre em conversa nova, e anote resposta e tempo. Depois provoque três limites: um fato da semana passada, um dado que só a sua casa conhece e uma pergunta com premissa falsa. Por fim, preencha a ficha da dependência com as páginas oficiais do modelo: cobrança, limites, aviso de corte e recusa, data do conhecimento, data de saída, guarda de dados e o que você faria se ele sumisse amanhã. Entregue a tabela, os três diálogos e a ficha com as datas de consulta.",
    mastery: [
      "Lista cinco modos de uma chamada bem-sucedida trazer algo inútil.",
      "Separa variação de redação, que se tolera, de variação de decisão, que se trata.",
      "Encontra na página oficial a data de saída do modelo e mostra onde a registrou.",
      "Explica o que acontece com um dado depois de enviado, citando a regra da porta usada.",
    ],
    selfCheck: [
      {
        question:
          "O painel mostra todas as respostas com código 200 e os clientes reclamam. Como isso é possível?",
        answer:
          "O 200 só fala do transporte: o servidor recebeu, processou e devolveu algo. Dentro dele pode vir uma recusa, uma resposta cortada no meio ou um assunto errado escrito com toda a segurança. Para enxergar isso, registre o motivo de parada de cada resposta, conte recusas e cortes à parte e confira por amostra se o conteúdo está certo.",
      },
      {
        question:
          "Fixar o nome exato do modelo na configuração garante a mesma resposta no mês que vem?",
        answer:
          "Não. Fixar impede que a versão mude sem aviso, e isso já vale muito. A geração continua variando de uma chamada para outra, e o modelo fixado também sai do ar um dia. A fixação serve para saber o que está rodando: grave o nome em cada resposta, repita os casos importantes a cada mudança e ponha a data de desativação na agenda de alguém.",
      },
      {
        question: "O total de tokens subiu sem que o seu texto mudasse. O que investigar primeiro?",
        answer:
          "Se o modelo foi trocado. O programa que corta o texto em tokens pode mudar de uma geração para outra, e a mesma frase passa a render outra contagem. Depois veja o que cresceu em volta: histórico da conversa, documento anexado, instrução maior, novas tentativas. Compare entrada e saída em separado, porque têm causas e pesos diferentes na conta.",
      },
    ],
  }),

  defineTopic("ae-caminho-de-um-pedido", {
    summary:
      "As oito etapas entre a pergunta na tela e a resposta conferida, o que cada uma promete à seguinte e como descobrir em qual delas nasceu uma resposta errada.",
    why: "Quando a resposta sai errada, a primeira reação é reescrever a instrução enviada ao modelo. Muitas vezes o modelo respondeu direito ao que recebeu: o que chegou a ele é que estava errado, com o pedido de outro cliente, a política do ano passado ou um histórico vazio. Sem saber por onde a pergunta passou, todo conserto vira palpite, e o palpite que funciona num caso estraga outro. Um mapa das etapas, com uma conferência em cada uma, troca a discussão por uma olhada no registro.",
    subtopics: [
      {
        id: "ae-caminho-de-um-pedido--oito-etapas",
        text: "Oito etapas em volta de uma resposta: receber, identificar quem pede, buscar o dado, montar a entrada, chamar o modelo, validar, agir e registrar. Só uma é o modelo; nas outras sete o programa é seu, e o defeito também",
      },
      {
        id: "ae-caminho-de-um-pedido--contrato-entre-etapas",
        text: "Contrato entre duas etapas é o que a primeira promete e a segunda pode supor. `cliente: 8841, pedido: ausente` é um contrato; um texto solto em que o número do pedido às vezes aparece empurra o problema para a frente",
      },
      {
        id: "ae-caminho-de-um-pedido--tempo-e-custo-por-etapa",
        text: "Anote início, fim e tokens de cada etapa. A reclamação de lentidão aponta para o modelo, e às vezes o registro mostra uma busca no banco feita três vezes seguidas para o mesmo pedido",
      },
      {
        id: "ae-caminho-de-um-pedido--o-que-fica-fora-do-modelo",
        text: "Saldo, prazo, permissão, soma e data de hoje ficam fora do modelo. Ele recebe o resultado pronto e escreve com ele; pedir que faça a conta troca um número certo por um número provável",
      },
      {
        id: "ae-caminho-de-um-pedido--conferencia-por-etapa",
        text: "Cada etapa com a sua conferência: a busca trouxe pelo menos um registro? o histórico é desta pessoa? a saída é um assunto da lista? a gravação aconteceu? Conferir só no fim diz que deu errado, mas não diz onde",
      },
      {
        id: "ae-caminho-de-um-pedido--nome-antes-do-conserto",
        text: "Dê nome à etapa culpada antes de mexer na instrução: abra a entrada que o modelo recebeu de verdade e leia como se fosse ele. Se uma pessoa atenta também erraria com aquilo, o defeito nasceu antes da chamada",
      },
      {
        id: "ae-caminho-de-um-pedido--codigo-que-aponta-o-lado",
        text: "O código de resposta já aponta um lado: na faixa 400 o pedido estava errado, sem permissão ou acima do limite; na faixa 500 foi o servidor do outro lado que falhou; com 200, ainda falta ler o conteúdo",
      },
      {
        id: "ae-caminho-de-um-pedido--desenho-numa-folha",
        text: "Desenho de contexto em uma folha: no centro o seu sistema, em volta as pessoas e os sistemas que falam com ele, e em cada seta o que passa. É o primeiro nível do modelo C4 e serve para conversar com quem não programa",
      },
    ],
    tools: [
      "Papel, caneta e uma cor para cada sistema de fora",
      "Planilha que faz o papel do banco de dados",
      "Aba Rede do navegador, para ver pedido, código e tempo de um site real",
      "Um assistente de chat, no papel de modelo e de nada mais",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "C4: os níveis de diagrama e quando cada um basta",
        url: "https://c4model.com/diagrams",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: códigos de status de respostas HTTP",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Status",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Claude: erros da API e o que cada código quer dizer",
        url: "https://platform.claude.com/docs/pt-BR/api/errors",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Anthropic: construir agentes eficazes",
        url: "https://www.anthropic.com/research/building-effective-agents",
        free: true,
        lang: "en",
        note: "Leia a primeira parte: começar pela solução mais simples e só somar etapa quando ela se paga.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que levante hipóteses por etapa e diga que registro confirmaria cada uma, em vez de pedir a causa. Ela não viu o seu sistema e vai escolher a explicação mais comum. Quem decide é a linha do registro que você abrir.",
      prompt: `Uma resposta do meu sistema saiu errada e quero achar a etapa antes de mudar qualquer coisa.

Pergunta da pessoa: [cole]
Resposta que ela recebeu: [cole]
Resposta que seria certa, e como sei disso: [cole]
O que tenho registrado: [entrada enviada ao modelo, resultado da busca, código de resposta, tempos; escreva "não tenho" quando for o caso]

Percorra as oito etapas: receber, identificar, buscar o dado, montar a entrada, chamar o modelo, validar, agir, registrar.
Para cada uma, responda em uma linha: o defeito que produziria exatamente este erro | o registro que confirmaria | o registro que descartaria.

Depois:
1. Ordene as três etapas mais suspeitas usando só o que colei, e diga qual frase do meu material pesou.
2. Escreva a primeira coisa que devo abrir e o que espero ver lá se a suspeita estiver certa.
3. Diga que conferência automática, naquela etapa, teria barrado a resposta.

Não proponha mudança na instrução do modelo enquanto a etapa "montar a entrada" não estiver descartada. Se os meus registros não bastam, diga qual está faltando e pare aí.`,
    },
    challenge:
      "Faça você mesmo as sete etapas que não são o modelo. Crie numa planilha dez clientes e quinze pedidos inventados, e escreva a política de troca em cinco linhas. Para cinco mensagens, identifique o cliente, busque o pedido, monte o bilhete com tudo que é preciso, cole numa conversa nova do assistente, confira a resposta e anote o que faria. Depois repita estragando uma etapa por vez: pedido de outra pessoa, linha vazia, política antiga, data de ontem. Entregue o desenho de contexto numa folha e a tabela com etapa estragada, o que apareceu na resposta e a conferência que teria pegado.",
    mastery: [
      "Desenha o caminho de uma função com IA que usa no dia a dia e nomeia o que passa em cada seta.",
      "Localiza a etapa culpada de uma resposta errada citando o registro, sem palpite.",
      "Escreve, para cada etapa, uma conferência que um programa consegue fazer.",
      "Explica por que uma resposta com código 200 ainda precisa ser lida e validada.",
    ],
    selfCheck: [
      {
        question:
          "O assistente informou o prazo de troca antigo. Você corrige a instrução para `use sempre a política atual`?",
        answer:
          "Isso não resolve se o texto antigo foi o único que ele recebeu. Abra a entrada enviada naquela chamada. Se a política velha está lá, o defeito é da busca ou do acervo, e o conserto é retirar o documento vencido e conferir a data antes de montar a entrada. Só se a política nova estava lá e foi ignorada faz sentido mexer na instrução.",
      },
      {
        question: "Por que registrar é uma etapa do caminho, e não um detalhe para depois?",
        answer:
          "Porque a resposta de ontem não se repete para você olhar. Sem a entrada enviada, a versão da instrução, o motivo de parada e o tempo de cada parte, sobra o print de quem reclamou. O registro precisa nascer junto do primeiro pedido, com dado pessoal mascarado e prazo para apagar, já que ele vira também um lugar onde informação vaza.",
      },
      {
        question: "O sistema está lento. Por que medir por etapa antes de trocar de modelo?",
        answer:
          "Porque o tempo total soma coisas diferentes. Se a chamada ao modelo leva 1 segundo de um total de 6, o modelo mais rápido do mundo economiza no máximo 1. Os outros 5 podem estar numa busca repetida ou em duas etapas que esperam uma pela outra sem necessidade. Meça início e fim de cada uma e ataque a maior.",
      },
    ],
  }),

  defineTopic("ae-oficina-com-modelo-simulado", {
    summary:
      "Preparar o lugar de trabalho: um projeto Python que roda em outra máquina, Git para voltar atrás, chave de acesso fora do código e um modelo simulado que falha quando você manda.",
    why: "O começo de um projeto decide quanto custa errar nele. Sem ambiente próprio, a biblioteca de um estudo quebra o outro. Sem ponto salvo, uma tarde de mudança não tem volta. Com a chave de acesso escrita no código, basta publicar a pasta para outra pessoa gastar no seu nome. E, dependendo do serviço real para testar, você paga para aprender e nunca vê a falha que importa, porque ela não vem na hora em que você quer. Uma oficina bem montada resolve os quatro problemas de uma vez.",
    subtopics: [
      {
        id: "ae-oficina-com-modelo-simulado--ambiente-do-projeto",
        text: "Instale o `uv` e o Git pela página oficial de cada um e abra o terminal do editor; o `uv` baixa o Python se a máquina não tiver. `uv init triagem` cria a pasta do projeto, e o primeiro `uv run` dentro dela cria um ambiente só seu, sem mexer nas bibliotecas do computador",
      },
      {
        id: "ae-oficina-com-modelo-simulado--dependencia-travada",
        text: "Dependência se declara e se trava: `pyproject.toml` diz o que você quer, e `uv.lock` guarda a versão exata que foi instalada. Os dois vão para o Git; sem a trava, o que funciona hoje pode não funcionar numa máquina nova",
      },
      {
        id: "ae-oficina-com-modelo-simulado--pastas-que-se-explicam",
        text: "Pastas que se explicam: `src` para o programa, `tests` para os testes, `dados` para amostras inventadas, `instrucoes` para os textos enviados ao modelo e um `README.md` com o comando único que roda tudo",
      },
      {
        id: "ae-oficina-com-modelo-simulado--git-para-voltar",
        text: "O Git mínimo para trabalhar sozinho: `git add` escolhe, `git commit` salva um ponto, `git log` lista os pontos, `git diff` mostra o que mudou e `git restore arquivo` joga fora a mudança que deu errado. Salve a cada ideia que funcionou",
      },
      {
        id: "ae-oficina-com-modelo-simulado--chave-no-ambiente",
        text: "A chave da API é uma senha que gasta dinheiro: ela mora numa variável de ambiente ou num arquivo `.env` que só você lê (no Linux e no macOS, `chmod 600 .env`), listado no `.gitignore` antes do primeiro commit (o que o `uv init` cria não traz essa linha). Se apareceu em repositório público, considere perdida e troque",
      },
      {
        id: "ae-oficina-com-modelo-simulado--modelo-simulado",
        text: "O modelo simulado é uma função, um trecho de programa com nome: recebe a pergunta e uma semente e devolve `texto`, `motivo`, `entrada`, `saida` e `ms`. Semente é o número que faz o sorteio sair igual toda vez, então a falha de ontem volta hoje quando você pedir",
      },
      {
        id: "ae-oficina-com-modelo-simulado--falha-sob-comando",
        text: "Mande o simulado falhar: cortar a resposta, recusar, demorar demais ou devolver JSON torto (JSON é o formato de campos e valores que os programas trocam entre si). No serviço real esses finais aparecem de vez em quando, sem aviso",
      },
      {
        id: "ae-oficina-com-modelo-simulado--teto-antes-da-chamada",
        text: "Teto de gasto antes da primeira chamada real: limite no painel do fornecedor, limite de tokens por resposta e um contador no seu código que para o lote. A chamada real é opcional; o simulado basta para os primeiros atos",
      },
    ],
    tools: [
      "`uv`, ou o `venv` que já vem no Python",
      "Git instalado na máquina, sem precisar de conta em site nenhum",
      "VS Code ou outro editor com terminal embutido",
      "Painel de limites do fornecedor, só para quem for fazer a chamada real",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python: ambientes virtuais e pacotes",
        url: "https://docs.python.org/pt-br/3/tutorial/venv.html",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "uv: trabalhar com projetos",
        url: "https://docs.astral.sh/uv/guides/projects/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Pro Git em português, capítulos 1 e 2",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: escaneamento de segredos",
        url: "https://docs.github.com/pt/code-security/concepts/secret-security/secret-scanning",
        free: true,
        lang: "pt-BR",
        note: "Explica por que trocar a chave vem antes de limpar o histórico.",
      },
    ],
    ai: {
      strategy:
        "Comece com o modelo simulado pronto da aula: rode, troque a semente e veja o que muda. Quando já souber escrever funções, volte e faça o seu, porque é nele que você decide como o mundo falha. Use a IA depois, como vistoria, para procurar o que você deixou passar no projeto. Nunca cole a chave na conversa, nem para perguntar se ela está certa.",
      prompt: `Faça uma vistoria no meu projeto antes do primeiro commit. Não reescreva nada: aponte e me deixe consertar.

Árvore de arquivos:
[cole a lista, sem o conteúdo do .env]
.gitignore:
[cole]
pyproject.toml:
[cole]
Função que simula o modelo:
[cole]

Verifique, nesta ordem, e responda com arquivo, linha e motivo:
1. Segredo: algum arquivo que será salvo pode conter chave, senha ou dado de pessoa real?
2. Reprodução: o que uma pessoa com o computador recém-formatado não conseguiria rodar? Escreva a sequência de comandos que ela tentaria e onde pararia.
3. Simulado honesto: com a mesma semente a saída é idêntica? Existe algum sorteio, relógio ou ordem de conjunto fora do controle da semente?
4. Falhas que faltam: das quatro (corte, recusa, demora, JSON torto), quais eu não consigo provocar de propósito?
5. Mentira do simulado: em que ponto ele é mais bem-comportado que um serviço real?

Se um item estiver certo, escreva apenas "ok". Termine com o comando que eu devo rodar para provar que o .env não será salvo.`,
    },
    challenge:
      "Monte o projeto `triagem` do zero: ambiente, pastas, `.gitignore`, `.env` com uma chave claramente falsa e o primeiro ponto salvo no Git. Copie para `src` a função `modelo_simulado` da aula e rode uma vez cada modo de falha; quem já programa escreve a própria. Prove três coisas e guarde a saída do terminal: `git check-ignore -v .env` mostra a regra que o exclui; duas execuções com a mesma semente dão o mesmo resultado; uma cópia feita com `git clone` para outra pasta roda com um único comando. Entregue o projeto e um `README.md` que outra pessoa consiga seguir sem perguntar nada.",
    mastery: [
      "Recria o ambiente numa pasta nova usando só o que está no Git.",
      "Desfaz uma mudança ruim com o Git e mostra o ponto a que voltou.",
      "Prova que a chave não está em nenhum arquivo salvo nem no histórico.",
      "Provoca corte, recusa, demora e JSON torto no simulado, com resultado repetível.",
    ],
    selfCheck: [
      {
        question:
          "Você salvou o `.env` no Git ontem e hoje o colocou no `.gitignore`. Ele está protegido?",
        answer:
          "Não. O `.gitignore` só vale para arquivo que o Git ainda não acompanha, então as mudanças no `.env` continuam aparecendo para serem salvas. `git rm --cached .env` faz o Git esquecê-lo sem apagar da pasta, mas a versão de ontem segue no histórico. Se esse histórico já saiu da sua máquina, troque a chave no fornecedor: é a única ação que tira o valor da cópia que alguém fez.",
      },
      {
        question: "Se o modelo real varia, por que o simulado precisa ser repetível?",
        answer:
          "Porque você quer variação sob controle. Com semente diferente ele responde diferente, e o seu programa aprende a lidar com isso. Com a mesma semente ele repete, e você consegue corrigir um defeito e conferir que foi a correção que funcionou, não a sorte. No serviço real só existe a primeira metade, e por isso a investigação lá depende de registro.",
      },
      {
        question: "O simulado não entende nada do que recebe. O que dá para aprender com ele?",
        answer:
          "Tudo o que fica em volta: ler o motivo de parada, tratar saída cortada, respeitar prazo, somar custo, limitar chamadas simultâneas, guardar registro. Essas partes não dependem de a resposta ser inteligente. O que ele não ensina é se a instrução está boa e quantas vezes o sistema acerta. Para isso será preciso um modelo de verdade e um conjunto de casos.",
      },
    ],
  }),
];
