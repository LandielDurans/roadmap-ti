import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_10: Topic[] = [
  defineTopic("dv-entregar-por-git", {
    summary:
      "Escrever num repositório o que deveria estar no ar e deixar uma ferramenta dentro do cluster buscar, aplicar e desfazer o que alguém mudou por fora, sem confundir igual com saudável.",
    why: "O pipeline tem a chave do cluster, e qualquer um que mexa nele também. O cluster, por sua vez, tem coisas que ninguém lembra de ter posto: na sexta, alguém baixou o `bilhete` para uma cópia com um comando, e na segunda ninguém sabia por quê. Entregar por Git inverte a mão: o cluster busca o que foi aprovado, e o que não está escrito volta atrás. Você ganha histórico, revisão e um jeito de refazer tudo. Ganha também um engano novo, o de achar que igual ao Git quer dizer funcionando.",
    subtopics: [
      {
        id: "dv-entregar-por-git--puxar-em-vez-de-empurrar",
        text: "Empurrar: o pipeline se conecta ao cluster e aplica. Puxar: um programa dentro do cluster lê o repositório e aplica. Puxando, a chave do cluster nunca sai dele, e o pipeline só precisa escrever num repositório. Aqui a ferramenta é o Argo CD; o Flux segue os mesmos princípios. Para um serviço só e três pessoas, empurrar costuma bastar: a troca vale quando os serviços e as mãos se multiplicam",
      },
      {
        id: "dv-entregar-por-git--dois-repositorios",
        text: "Separe o repositório do código do repositório do desejo. No primeiro mora o `bilhete`; no segundo, uma pasta por serviço e ambiente, com a imagem escrita pelo resumo (`@sha256:...`), que não muda de conteúdo. O pipeline constrói, assina e abre uma mudança no segundo. Assim, publicar deixa registro com autor, hora e revisão, e trocar o número de cópias não reconstrói imagem nenhuma",
      },
      {
        id: "dv-entregar-por-git--mudou-por-fora",
        text: "Baixe o `bilhete` para uma cópia à mão e olhe. Com `selfHeal` desligado, o Argo CD 3.6 mostra `OutOfSync` e não mexe. Ligado, devolveu as três cópias em 1 segundo e uma imagem trocada à mão em 3. A mudança feita por commit demorou mais: ele consulta o Git a cada 2 ou 3 minutos, e no laboratório levou 2min46s. Um aviso do repositório (webhook) encurta essa espera",
      },
      {
        id: "dv-entregar-por-git--igual-nao-e-saudavel",
        text: "Publiquei uma versão que responde `/saude` e erra perto de uma compra em cada cinco. O painel mostrou `Synced` e `Healthy`, os dois verdes. O primeiro diz que o cluster está igual ao Git; o segundo, que as cópias passaram na sonda. Nenhum pergunta se alguém conseguiu comprar. Quem decide isso é a sua medida, no canário do próximo tópico, e quem publica olha o painel de vendas, e não o da ferramenta",
      },
      {
        id: "dv-entregar-por-git--promover",
        text: "Promover é uma mudança que copia um resumo de imagem da pasta de `homologacao` para a de `producao`. A revisão mostra uma linha, com a mesma imagem que já foi testada; junte com squash, para cada promoção ser um commit só e o `git revert` funcionar sem opção extra. Na ida, `homologacao` não se pula, nem com pressa. Evite um ramo por ambiente: cada ramo ganha diferenças próprias, e a promoção vira junção com conflito",
      },
      {
        id: "dv-entregar-por-git--ordem-entre-pecas",
        text: "Algumas coisas têm ordem: o espaço antes do que vive nele, a migração antes das cópias novas. O Argo CD tem ganchos (`PreSync`, antes da troca) e ondas (`argocd.argoproj.io/sync-wave`, números menores primeiro, esperando cada grupo ficar saudável). Um `Job` de migração que falha no `PreSync` para tudo, e a versão antiga segue no ar. Use pouco: entre serviços, a ordem certa é não precisar de ordem",
      },
      {
        id: "dv-entregar-por-git--segredo-nesse-arranjo",
        text: "O repositório do desejo é lido por muita gente, então segredo em texto não entra. Duas saídas: guardar cifrado, como nos arquivos da fase 5, e dar a chave de abrir só à ferramenta; ou guardar apenas o nome do segredo, com outro programa buscando o valor num cofre. Na primeira, a chave que abre tudo vive no cluster e precisa de cópia fora dele. Base64, o formato do `Secret`, não esconde nada",
      },
      {
        id: "dv-entregar-por-git--emergencia-e-ferramenta-fora",
        text: "Combine a emergência antes. A volta sai por `git revert`, com uma pessoa revisando na hora, e o conserto novo passa por `homologacao` como qualquer outro. Se for preciso mexer à mão, suspenda a sincronia daquele serviço, com nome e prazo, e escreva no Git em seguida (o último ponto diz quando isso não basta). E ensaie a ferramenta caída: com o Argo CD desligado, uma cópia apagada renasceu em segundos, porque quem cuida disso é o Kubernetes.",
      },
      {
        id: "dv-entregar-por-git--muitos-servicos",
        text: "Com quatro serviços e três ambientes, um arquivo de `Application` para cada par dá doze quase iguais. Um `ApplicationSet` gera todos a partir das pastas. Cuidado: apagada a pasta, a `Application` some e leva serviço e disco, mesmo com `prune` desligado. Antes, ponha `syncPolicy.preserveResourcesOnDeletion: true` no conjunto e, no volume, a anotação `argocd.argoproj.io/sync-options: Prune=false,Delete=false`. Exija duas revisões nessa parte",
      },
      {
        id: "dv-entregar-por-git--suspensao-que-dura",
        text: "O conjunto também desfaz a suspensão da emergência: você desliga a sincronia de um serviço, ele a religa no mesmo instante, e a mudança feita à mão some. Acrescente ao `ApplicationSet` `ignoreApplicationDifferences` com `jsonPointers: [/spec/syncPolicy/automated]` e, ao suspender (`argocd app set NOME --sync-policy none`), confira que ficou suspenso. A partir daí ninguém religa por você: anote quem religa e a que horas",
      },
    ],
    tools: [
      "Argo CD, na instalação sem tela: comandos `argocd` com `--core`, a partir do espaço `argocd`",
      "Repositório do desejo, com uma pasta por serviço e ambiente",
      "SOPS e age, para o segredo cifrado",
      "`git revert`, que passa a ser o jeito normal de voltar",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "OpenGitOps: os quatro princípios",
        url: "https://opengitops.dev/",
        free: true,
        lang: "en",
        note: "Quatro frases; leia antes de qualquer ferramenta.",
      },
      {
        kind: "documentacao",
        title: "Argo CD: documentação",
        url: "https://argo-cd.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Argo CD: fases e ondas",
        url: "https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Flux: conceitos",
        url: "https://fluxcd.io/flux/concepts/",
        free: true,
        lang: "en",
        note: "A alternativa, com o mesmo princípio e outra divisão de peças.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que revise a mudança no repositório do desejo como quem vai sofrer com ela: o que some, o que reinicia, o que apaga dado. Ele lê YAML bem e não vê o seu cluster, então a diferença real vem de `argocd app diff`. Nenhum segredo, nem cifrado, precisa entrar na conversa.",
      prompt:
        "Revise uma mudança no repositório que descreve o que roda no meu cluster. Quando ela for aceita, uma ferramenta aplica sozinha, então esta é a última leitura humana.\n\nDiferença proposta:\n[cole o diff, sem nenhum `Secret`]\nSaída de `argocd app diff`, se houver:\n[cole]\nLigado neste serviço: prune [sim ou não] | selfHeal [sim ou não]\nO que guarda dado neste espaço: [volumes, bancos]\n\nResponda nesta ordem:\n1. Em uma frase, o que uma pessoa comprando passagem perceberia durante a aplicação.\n2. O que será criado, trocado, reiniciado e apagado, uma linha cada, com o arquivo de origem.\n3. O que na diferença não combina com a descrição “[título da mudança]”.\n4. Onde a ordem importa e não está escrita.\n5. Como desfazer: `git revert` basta, ou algo já terá mudado fora do Git?\n\nSe a imagem estiver por nome de versão, e não pelo resumo `sha256`, aponte e explique o que poderia mudar sem commit.\nNão escreva “parece bom”. Se não achar problema, diga quais três coisas você não tem como ver daqui e com que comando eu as veria.",
    },
    challenge:
      "Num cluster local, com painel e registros desligados, ponha o Argo CD sem tela para cuidar do `bilhete` a partir de um repositório seu. Cronometre: do commit até as cópias novas, da mudança à mão até a volta, e do `git revert` até o normal. Publique uma versão que responde `/saude` e falha em parte das compras, e registre o que a ferramenta mostra. Desligue o Argo CD, apague uma cópia e veja o que acontece. Junto com uma versão nova, ponha uma migração em `PreSync` que falha. Entregue os três tempos, as saídas de cada situação, o repositório com duas pastas de ambiente, uma promoção feita por revisão e a regra de emergência em cinco linhas.",
    mastery: [
      "Explica quem tem a chave do cluster ao puxar e ao empurrar.",
      "Mostra uma mudança feita à mão sendo desfeita e diz quanto levou.",
      "Dá um exemplo de `Synced` e `Healthy` com o serviço falhando.",
      "Promove a mesma imagem entre ambientes por uma revisão de uma linha.",
      "Descreve o que para e o que continua com a ferramenta fora do ar.",
    ],
    selfCheck: [
      {
        question: "Usei `argocd app rollback` no aperto e ele recusou. Por quê?",
        answer:
          "Porque a sincronia automática estava ligada, e a ferramenta não aceita as duas coisas: se voltasse para um estado antigo com o Git apontando para o novo, na próxima conferência ela traria o novo de volta. O caminho é `git revert` no repositório do desejo, que no laboratório levou poucos segundos depois de avisar a ferramenta. O comando de volta serve quando a sincronia daquele serviço está suspensa.",
      },
      {
        question:
          "Está tudo `Synced` e `Healthy`, e o atendimento diz que ninguém compra. Quem está errado?",
        answer:
          "Ninguém: são perguntas diferentes. A ferramenta garante que o cluster está igual ao que foi escrito e que as cópias respondem à sonda. Uma configuração errada, aprovada e aplicada com perfeição fica verde. Olhe o indicador de compra e a hora da última mudança aceita, e volte por commit se coincidirem. Depois, ponha a medida de compra no caminho da publicação.",
      },
      {
        question: "Alguém apagou por engano a pasta de um serviço no repositório. O que acontece?",
        answer:
          "Depende de quem criou a aplicação. Numa `Application` escrita à mão, `prune` ligado apaga do cluster o que sumiu do Git; desligado, ela mostra a diferença e espera uma pessoa. Gerada por `ApplicationSet`, ela some inteira e leva tudo, volume incluído, com `prune` ligado ou não; quem segura é `preserveResourcesOnDeletion: true`. O `git revert` recria os objetos, e não o que estava gravado no disco: para isso, só a cópia de segurança.",
      },
    ],
  }),

  defineTopic("dv-trocar-sem-perder-pedido", {
    summary:
      "Trocar todas as cópias do serviço com gente comprando e provar, contando os pedidos, que nenhum caiu: a hora de entrar, a hora de sair e o que fazer com o que estava no meio.",
    why: "“Publicamos sem parar o serviço” costuma querer dizer que ninguém reclamou. Conte. Com cem compras por segundo num cluster de laboratório, uma troca de quatro cópias que parecia perfeita perdeu 332 em 4.000. O comando terminou com sucesso, e as cópias novas estavam saudáveis. Back-end mostra os ajustes que evitam isso; aqui você liga a carga, troca a versão, conta quantos caíram e muda um ajuste por vez, até saber o que cada um compra no seu serviço.",
    subtopics: [
      {
        id: "dv-trocar-sem-perder-pedido--caminho-do-pedido",
        text: "Siga um pedido durante a troca. Ele chega à entrada, que escolhe uma cópia numa lista. A cópia nova quer entrar nessa lista; a velha precisa sair dela. Três momentos perdem pedido: a nova recebe antes de estar pronta; a velha recebe depois de parar de escutar; a velha morre com um pedido no meio. Cada ajuste cuida de um dos três, e por isso um só não resolve",
      },
      {
        id: "dv-trocar-sem-perder-pedido--contar",
        text: "Meça assim: k6 com 100 compras por segundo durante 40 segundos, conexão nova a cada pedido, e a troca começando aos 8. O `bilhete` responde com a versão, então dá para contar quantas vieram de cada uma e quantas falharam. Rode também sem troca nenhuma: se já há falha ali, o defeito é outro. E espere dois minutos entre rodadas; no laboratório, rodadas coladas acusaram falhas que eram sobra da anterior",
      },
      {
        id: "dv-trocar-sem-perder-pedido--entrar-na-hora",
        text: "Entrar: a cópia só recebe quando a sonda de prontidão responde. Sem sonda, o Kubernetes considera pronta a cópia que partiu, e a que leva 3 segundos para escutar recusa quem chega. Resultado: 332 falhas em 4.000 sem sonda, umas 80 com ela. A sonda deve perguntar o que o serviço precisa para atender, e não se o processo existe. Se ela perguntar pelo banco e ele piscar, todas saem da lista juntas",
      },
      {
        id: "dv-trocar-sem-perder-pedido--corrida-na-saida",
        text: "Sair: o aviso para tirar da lista e o sinal de parada partem juntos, por caminhos diferentes. Uma cópia rápida em obedecer para de escutar antes de a lista mudar em todos os nós. Com sonda e saída educada, ainda foram umas 80 falhas em 4.000. Esperar 5 segundos antes de parar (`preStop: {sleep: {seconds: 5}}`, que não precisa do programa `sleep` na imagem) levou a quase nenhuma: de 0 a 4. Os números valem pela ordem de grandeza: repita três vezes",
      },
      {
        id: "dv-trocar-sem-perder-pedido--terminar-o-que-comecou",
        text: "Terminar: ao receber o sinal, o programa para de aceitar, conclui o que tem na mão e sai. O prazo é `terminationGracePeriodSeconds`, 30 segundos se você não disser nada, e a espera do `preStop` sai desse mesmo prazo. Pagamento que pode levar 40 não cabe em 30. Confira se o sinal chega: num contêiner que parte por um roteiro de shell, o programa pode ser filho dele e nunca saber",
      },
      {
        id: "dv-trocar-sem-perder-pedido--conexao-aberta",
        text: "Conexão que fica aberta muda a história. Quem reaproveita a conexão continua falando com a cópia velha até ela fechar: na mesma troca, a versão antiga atendeu bem mais pedidos do que com conexão nova a cada vez. Conexão muito longa, como a da tela da `fila` que recebe avisos, precisa de um limite de vida e de um cliente que volte sozinho, com espera sorteada",
      },
      {
        id: "dv-trocar-sem-perder-pedido--minimo-de-copias",
        text: "Durante a troca há menos braços ou mais conexões. `maxSurge: 1` com `maxUnavailable: 0` mantém todas atendendo e soma ao banco a nova e as que ainda estão saindo. O contrário, `maxSurge: 0` com `maxUnavailable: 1`, quase não soma, mas de 4 cópias restam 3, de 2 resta uma, e de uma não resta nenhuma. Nos dois, `minReadySeconds` maior que o tempo de saída evita que as velhas se acumulem. Para esvaziar um nó, o limite é outro, o `PodDisruptionBudget`",
      },
      {
        id: "dv-trocar-sem-perder-pedido--duas-versoes-ou-duas-frotas",
        text: "Na troca aos poucos, as duas versões atendem juntas: no laboratório, por uns 6 segundos; com vinte cópias lentas, por muitos minutos. A mesma pessoa pode ver uma e outra na mesma compra. A alternativa é subir a frota nova inteira, conferir e virar a entrada de uma vez, com a antiga pronta para a volta. Custa o dobro de máquina por um tempo, e o banco continua sendo um só para as duas",
      },
    ],
    tools: [
      "k6, com chegada constante e contagem por versão",
      "`kubectl rollout status` e `kubectl get endpointslices -w`",
      "Sonda de prontidão, `preStop` e prazo de saída",
      "Planilha com uma linha por ajuste: falhas antes e depois",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: fim de vida do Pod e seus endereços",
        url: "https://kubernetes.io/docs/tutorials/services/pods-and-endpoint-termination-flow/",
        free: true,
        lang: "en",
        note: "Mostra a cópia saindo da lista enquanto ainda termina.",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: Deployment",
        url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: ciclo de vida do Pod",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/",
        free: true,
        lang: "en",
        note: "Leia a parte do encerramento, passo a passo.",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: interrupções",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que classifique as falhas do seu registro pelo tipo de erro, porque recusada, cortada e tempo esgotado apontam para momentos diferentes da troca. Ele tende a sugerir todos os ajustes de uma vez. Não aceite: um por rodada, ou você nunca saberá qual deles resolveu.",
      prompt:
        "Medi uma troca de versão sob carga e perdi pedidos. Quero entender em que momento, antes de mudar qualquer coisa.\n\nServiço: tempo até começar a escutar [s] | pedido mais demorado [s] | o que faz ao receber o sinal de parada [descreva]\nCópias e regra da troca: [ex.: 4, uma a mais, uma a menos]\nSonda de prontidão: [cole ou diga que não há]\n`preStop` e prazo de saída: [cole]\nQuem chama reaproveita conexão? [sim ou não]\nControle sem troca: [falhas em quantos pedidos]\nFalhas com troca, por tipo e segundo:\n[cole, ex.: 08:52:34 recusada 14]\nEventos do cluster no mesmo intervalo:\n[cole]\n\nMonte uma linha do tempo única juntando falhas e eventos. Para cada grupo de falhas diga: foi na entrada da cópia nova, na saída da velha ou no meio de um pedido? Qual evento, segundos antes, sustenta isso? Se os horários não fecharem, diga que não sabe.\nEscolha um único ajuste para a próxima rodada, preveja quantas falhas devem sobrar e diga que resultado provaria que você errou.\nSe o meu controle já tinha falhas, pare e me mande resolver aquilo primeiro.",
    },
    challenge:
      "Num cluster local, sem painel nem registros ligados, suba quatro cópias de um serviço que demora 3 segundos para escutar e responde com a própria versão. Ligue 100 pedidos por segundo e troque a versão. Rode, com dois minutos entre elas: sem troca; sem cuidado nenhum; com sonda; com sonda e saída educada; com tudo isso mais a espera antes de parar. Repita a última com conexão reaproveitada. Entregue a tabela com falhas por tipo em cada rodada, a explicação de qual momento cada ajuste cobriu, a prova de que um pedido de 8 segundos iniciado antes da troca terminou, e o prazo de saída que você escolheu, com a conta.",
    mastery: [
      "Conta pedidos perdidos numa troca e compara com um controle sem troca.",
      "Explica a corrida entre sair da lista e receber o sinal de parada.",
      "Liga cada tipo de falha ao momento da troca em que ela acontece.",
      "Escolhe entre troca aos poucos e duas frotas, com o custo de cada uma.",
    ],
    selfCheck: [
      {
        question:
          "O serviço trata o sinal de parada com perfeição e ainda perde pedidos na troca. Por quê?",
        answer:
          "Porque ele para de escutar assim que recebe o sinal, enquanto a lista de destinos ainda está sendo atualizada em cada nó. Por um instante, a entrada continua mandando gente para uma porta fechada. A espera antes de parar cobre esse intervalo: a cópia sai da lista, segue atendendo quem ainda chega e só então começa a encerrar. No laboratório, isso levou de umas 80 falhas para quase nenhuma.",
      },
      {
        question: "Quanto tempo colocar na espera e no prazo de saída?",
        answer:
          "Meça os dois. A espera precisa ser maior que o tempo até a lista mudar em todos os nós: comece com 5 segundos e aumente se ainda houver conexão recusada. O prazo de saída é essa espera mais o pedido mais demorado que você aceita concluir, com folga. Se a espera é 5 e o pagamento pode levar 40, 30 não serve; 60 serve. Prazo grande demais só alonga a troca.",
      },
      {
        question: "Quando vale a pena subir uma frota inteira nova em vez de trocar aos poucos?",
        answer:
          "Quando as duas versões não podem atender juntas, ou quando você quer conferir tudo antes de alguém usar e voltar num instante. O preço é o dobro de cópias por um período e o dobro de conexões no banco, que não se duplica. Se a versão nova mudou o banco de um jeito que a antiga não entende, as duas frotas também não resolvem: o problema é a migração, e não a troca.",
      },
    ],
  }),

  defineTopic("dv-canario-que-decide", {
    summary:
      "Soltar a versão nova para uma fatia pequena, compará-la com a velha na mesma hora e deixar uma regra escrita decidir se ela sobe, espera ou volta, sem reunião.",
    why: "A versão passou nos testes, respondeu à sonda e, mesmo assim, erra três compras em cada cem. Publicada de uma vez para cem compradores por minuto, são 180 pessoas em uma hora. Numa fatia de um vigésimo, são nove. O canário só ajuda se alguém olhar, e gente cansa de olhar gráfico às 16h de sexta. Por isso a decisão vai para o controlador, com uma regra que você escreveu de manhã. A parte difícil é saber quantos pedidos bastam para a regra não ser palpite.",
    subtopics: [
      {
        id: "dv-canario-que-decide--fatia",
        text: "Há dois jeitos de cortar a fatia. Por cópias: uma nova entre dez recebe perto de 10%, sem peça extra, e a menor fatia é uma cópia. Por peso na entrada: a rota da Gateway API manda 95 para um serviço e 5 para o outro. O Argo Rollouts faz os dois. Comece pelas cópias, com a mesma regra de troca do tópico anterior; no peso, a frota velha fica inteira até o fim, e no laboratório foram 12 cópias vivas onde eram 6: o dobro de conexões no banco",
      },
      {
        id: "dv-canario-que-decide--comparacao-justa",
        text: "Compare a nova com a velha na mesma hora, sob o mesmo movimento. Antes e depois engana, porque às 18h tudo erra mais que às 15h. Há outro viés: a cópia nova acabou de nascer, com cache vazio e conexões por abrir, e parece mais lenta. Dê a ela alguns minutos antes de contar, ou suba junto uma cópia da versão velha, também recém-nascida, e compare as duas",
      },
      {
        id: "dv-canario-que-decide--quantos-pedidos",
        text: "Quantos pedidos bastam? Suponha 0,5% de falha normal e medo de uma versão com 3%. Com 100 pedidos e parada em 3 falhas, você pega a ruim em 58 de cada 100 vezes. Com 300 e parada em 5, em 95, e para à toa em 2. Se o defeito for de 1%, os mesmos 300 só o pegam em 18. São contas de probabilidade, feitas por programa: refaça com os seus números antes de escolher",
      },
      {
        id: "dv-canario-que-decide--degraus-e-tempo",
        text: "O tempo de cada degrau sai dessa conta. Com cem compras por minuto, 300 pedidos na fatia de 5% levam uma hora; na de 25%, doze minutos. Um caminho razoável: 5% por uma hora, 25% por quinze minutos, 50% por dez, tudo. Degrau curto demais aprova sem ter visto. E nem todo defeito aparece cedo: vazamento de memória pede horas, e a tarefa da noite só roda à noite",
      },
      {
        id: "dv-canario-que-decide--medida-do-freio",
        text: "Poucas medidas para o freio: falha de compra e demora, separadas por versão. Escreva os três resultados. No laboratório, a regra era “acima de 2% de falha, volta”, medida seis vezes a cada 10 segundos. Com uma versão que erra uma em cada cinco, numa cópia entre dez, o controlador desistiu sozinho em 31 segundos, com 56 compras perdidas em cerca de 3.100. De uma vez só, seriam umas 600. Processador e memória entram como aviso, porque mudam sem que ninguém sofra",
      },
      {
        id: "dv-canario-que-decide--sem-dado-nao-sobe",
        text: "Decida o que vale a falta de dado. No Argo Rollouts, com condição de sucesso e de falha: contador que existe e está parado dá zero por zero, fica inconclusivo, e a publicação para e espera uma pessoa. Métrica com outro nome, ou que ainda não nasceu, volta vazia, vira erro, e ele desiste sozinho. Versão boa sem falha também volta vazia: ponha `or vector(0)` só na parte de cima da divisão. Em volta da conta toda, ele aprovou uma versão sem medida. Ensaie os três",
      },
      {
        id: "dv-canario-que-decide--quem-ninguem-chama",
        text: "O `aviso` não recebe pedido: ele puxa mensagem da fila. Peso na entrada não o alcança. Rode uma cópia nova entre nove velhas, todas puxando da mesma `mensagens`, e compare entregas e falhas por versão. Serviço chamado só por outro tem o mesmo problema: se o `bilhete` guarda a conexão aberta, ele fala com a mesma cópia o dia todo, e a fatia fica torta. Conte pedidos por versão, em vez de confiar no peso",
      },
      {
        id: "dv-canario-que-decide--pouco-movimento",
        text: "Com três compras por hora na madrugada, 300 pedidos em 5% levariam umas 2.000 horas. Canário ali é teatro. Publique às 10h, ou use uma sequência de compras de teste logo depois da troca, com volta automática, e suba tudo. Também não vale para mudança que não se divide: uma migração atinge as duas versões no mesmo instante, e o canário fica verde enquanto a velha é que quebra",
      },
      {
        id: "dv-canario-que-decide--efeito-e-relatorio",
        text: "A volta por `git revert` percorre os degraus como qualquer versão: com os de cima, 85 minutos. Ponha `rollbackWindow: {revisions: 3}` no Rollout, e as duas anteriores sobem direto: no laboratório, de 48 segundos para 5, ou uns 80 com 6 cópias trocadas uma a uma. Se o canário desistiu sozinho, reverta o Git também, porque ele ainda pede a versão ruim. A volta não desfaz o que foi gravado: marque cada gravação com a versão. Termine com relatório: medidas e decisão",
      },
    ],
    tools: [
      "Argo Rollouts, com `AnalysisTemplate` guardado no repositório",
      "Prometheus, com o indicador separado por versão",
      "Programa curto que calcula quantos pedidos bastam",
      "Gateway API, para fatia por peso",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: publicar em canário",
        url: "https://sre.google/workbook/canarying-releases/",
        free: true,
        lang: "en",
        note: "Explica tamanho, duração e o risco de comparar antes com depois.",
      },
      {
        kind: "documentacao",
        title: "Argo Rollouts: análise",
        url: "https://argoproj.github.io/argo-rollouts/features/analysis/",
        free: true,
        lang: "en",
        note: "Procure por resultado inconclusivo e por consulta vazia.",
      },
      {
        kind: "documentacao",
        title: "Argo Rollouts: visão geral",
        url: "https://argoproj.github.io/argo-rollouts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gateway API: dividir o tráfego",
        url: "https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a sua regra e peça versões ruins que passariam por ela: é o jeito mais rápido de achar o buraco. Peça também o programa da conta de pedidos, e rode você, com os seus números. Na hora da publicação quem decide é a regra; opinião de conversa não entra como medida do freio.",
      prompt:
        "Escrevi a regra que decide sozinha se uma versão nova sobe ou volta. Invente versões ruins que ela aprovaria.\n\nServiço e movimento: [pedidos por minuto no horário da publicação]\nFalha e demora normais: [%, p95]\nDegraus: [fatia e duração de cada um]\nRegra: [medida, limite, quantas leituras, quantas podem falhar]\nO que acontece sem dado: [descreva]\n\nPrimeiro diga quantos pedidos a versão nova recebe em cada degrau, com a conta aberta.\nDepois descreva seis versões defeituosas que passariam até o fim, da mais comum para a mais estranha: falha só num tipo de pessoa, demora sem erro, defeito que aparece com horas de uso, estrago na versão velha, dado gravado errado com resposta 200, métrica que deixou de existir. Para cada uma, indique o degrau em que alguém notaria e quem seria.\nEscolha as duas que mais valem a pena e proponha uma mudança por defeito: medida nova, degrau mais longo ou teste antes do canário. Diga o custo em tempo de publicação e em paradas à toa.\nEscreva um programa curto que, dados falha normal, falha temida e número de pedidos, mostre a chance de parar à toa e a de deixar passar. Quem roda sou eu; não diga resultados de cabeça.",
    },
    challenge:
      "Num cluster local com Argo Rollouts e Prometheus, e o resto desligado, publique três versões do seu serviço em canário, com carga: uma boa, uma que erra uma em cada cinco compras e uma sem ninguém comprando. Escreva antes a regra, com condição de sucesso, de falha e o que fazer sem dado, e o programa que calcula quantos pedidos bastam. Depois peça a alguém uma quarta versão, com defeito que a sua regra não pega. Entregue os arquivos, a conta com os três resultados possíveis, o tempo e as compras perdidas até a volta automática, os relatórios das quatro publicações e a mudança que a quarta provocou na regra.",
    mastery: [
      "Calcula quantos pedidos bastam para enxergar o defeito que teme.",
      "Compara versão nova e velha na mesma hora, sem o viés de quem acabou de nascer.",
      "Mostra a volta acontecendo sozinha e quantas pessoas foram atingidas.",
      "Prova que falta de dado não aprova uma versão.",
      "Diz em que casos o canário não serve e o que usar no lugar.",
    ],
    selfCheck: [
      {
        question:
          "O canário recebeu 100 pedidos, 1 falhou, e a versão subiu. Que segurança isso dá?",
        answer:
          "Pouca. Uma versão que erra 3% teria, em 100 pedidos, 1 falha ou menos em cerca de 19 de cada 100 vezes. Então o resultado exclui um desastre e não exclui o defeito que você temia. Espere chegar a 300 naquele degrau ou alargue a fatia. Se o movimento não permitir, diga por escrito o tamanho do defeito que a publicação não enxerga, em vez de chamar de aprovada.",
      },
      {
        question: "A versão nova parece 40% mais lenta no primeiro minuto. Volto?",
        answer:
          "Ainda não, se não há erro e o estrago é pequeno. Cópia recém-nascida tem cache vazio, conexões por abrir e, em algumas linguagens, código por aquecer. A regra já devia prever isso, começando a contar depois de uns minutos ou comparando com uma cópia da versão velha nascida junto. Se passado esse tempo ela continuar mais lenta que a irmã, é a versão. Defina antes, para não discutir com o gráfico aberto.",
      },
      {
        question:
          "O canário foi aprovado e, mesmo assim, houve pane quando chegou a 100%. O que ele não via?",
        answer:
          "O que depende do todo. Com 5%, a versão nova abria poucas conexões; com 100%, passou do limite do banco. Também escapam defeitos que pedem horas, os que dependem da tarefa da noite e os que atingem a versão velha. Olhe em que degrau a pane começaria a aparecer e ponha ali uma medida de saturação, com tempo. E guarde a versão anterior pronta por um dia depois dos 100%.",
      },
    ],
  }),

  defineTopic("dv-publicar-nao-e-lancar", {
    summary:
      "Pôr o código no ar desligado e ligar depois, com uma chave que quatro serviços leem: mesma pessoa do mesmo lado em todos, valor de reserva, ordem de ligar e data para tirar.",
    why: "A meia-tarifa nova atravessa quatro serviços: a `fila` mostra o preço, o `bilhete` cobra, o `embarque` confere, o `aviso` escreve o comprovante. Você liga a chave para uma em cada dez pessoas. Se cada serviço sortear por conta própria, uma compra em três vê dois preços: a tela diz um, a cobrança diz outro, e o portão discorda dos dois. Num sistema só, a chave é uma pergunta com resposta. Entre serviços, ela é um combinado, e o que dá trabalho é fazer todos responderem igual no meio da mesma compra.",
    subtopics: [
      {
        id: "dv-publicar-nao-e-lancar--separar-os-dois",
        text: "Publicar é o código chegar às máquinas; lançar é alguém passar a usá-lo. Separados, os quatro serviços publicam em dias diferentes, cada um no seu ritmo, com a novidade desligada. O lançamento vira uma mudança de valor, feita às 10h por quem cuida da venda, e desfeita em segundos. A chave não conserta código ruim: o caminho desligado também precisa ser testado",
      },
      {
        id: "dv-publicar-nao-e-lancar--mesmo-lado",
        text: "Sorteie com uma conta que dá sempre o mesmo resultado: `sha256` de `preco-novo:<passageiro>`, resto por 100, menor que a porcentagem. Nada de nome do serviço na conta. Num teste com 100 mil passageiros a 10%, sorteio por serviço deixou 34 em cada 100 com respostas misturadas; a mesma conta em todos, zero. E quem entrou nos 10% continua dentro ao subir para 50%",
      },
      {
        id: "dv-publicar-nao-e-lancar--decidir-uma-vez",
        text: "A conta igual não basta enquanto o valor muda. Se `fila` e `bilhete` já leram 50% e os outros ainda leem 10%, 40 em cada 100 compras ficam partidas até todos atualizarem. Decida uma vez, na entrada da compra, e leve a decisão junto: no pedido, na mensagem e gravada na passagem. O `embarque`, que confere três dias depois, lê o que foi vendido, e não a chave de hoje",
      },
      {
        id: "dv-publicar-nao-e-lancar--ordem-de-ligar",
        text: "Ordem: primeiro, todos os serviços aprendem a aceitar os dois casos, ainda desligados; depois liga quem recebe, por fim quem produz. `embarque` e `aviso` antes, `bilhete` em seguida, `fila` no fim, porque é ela que mostra o preço novo à pessoa. Desligar é o contrário. Se um dos quatro ainda não publicou a versão que entende, a chave não pode ser ligada, e isso se confere por programa",
      },
      {
        id: "dv-publicar-nao-e-lancar--servico-de-chaves-caiu",
        text: "O serviço de chaves também cai. Cada leitura no código traz um valor de reserva, e ele deve ser o caminho antigo, salvo decisão escrita. Guarde a última resposta boa na memória e anote de quando ela é. O OpenFeature dá uma forma comum de perguntar, em várias linguagens, e o flagd responde a partir de um arquivo. Trocar de fornecedor muda a ponta, e as perguntas no código ficam",
      },
      {
        id: "dv-publicar-nao-e-lancar--quatro-tipos",
        text: "Quatro tipos, quatro prazos. De lançamento: vive semanas. De experimento: o tempo de concluir. De operação, como “parar o comprovante para aliviar”: fica, e é testada todo mês. De permissão, como tarifa de morador: é regra do negócio e pode durar anos. Escreva o tipo no nome (`lanc-preco-novo`, `op-sem-comprovante`), porque o prazo e quem pode mexer dependem dele",
      },
      {
        id: "dv-publicar-nao-e-lancar--quem-liga",
        text: "Ligar uma chave em produção é mudança em produção: tem autor, hora, motivo e valor anterior, e aparece no painel como marca vertical ao lado das publicações. Se as chaves moram num arquivo do repositório do desejo, a revisão vem de graça e a demora são minutos. Para o freio de emergência isso é lento: dê a ele um caminho mais curto, com menos gente autorizada e registro automático",
      },
      {
        id: "dv-publicar-nao-e-lancar--combinacoes-e-faxina",
        text: "Dez chaves ligadas ou não dão 1.024 combinações, e ninguém testa isso. Teste três: tudo como está em produção, a chave da vez ligada, e tudo desligado. Ponha limite de chaves de lançamento vivas e data de saída em cada uma; vencida a data, o pipeline avisa, e depois reprova. Tirar é apagar o caminho velho nos quatro serviços e só então a chave, porque a ordem trocada cai no valor de reserva",
      },
    ],
    tools: [
      "OpenFeature, a forma comum de perguntar por uma chave",
      "flagd, que responde a partir de um arquivo",
      "Lista de chaves com tipo, dono e data de saída",
      "Programa que compara a resposta dos quatro serviços para o mesmo passageiro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenFeature: introdução",
        url: "https://openfeature.dev/docs/reference/intro/",
        free: true,
        lang: "en",
        note: "Leia sobre contexto e provedor; o resto fica para quando usar.",
      },
      {
        kind: "documentacao",
        title: "flagd: o serviço de chaves do OpenFeature",
        url: "https://flagd.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: chaves de funcionalidade",
        url: "https://martinfowler.com/articles/feature-toggles.html",
        free: true,
        lang: "en",
        note: "Texto longo; a divisão em quatro tipos está na primeira metade.",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que conte a história de uma compra passando pelos serviços enquanto a chave muda. Ele acha os instantes em que dois discordam. Código de sorteio ele escreve bem, mas costuma pôr o nome do serviço dentro da conta; confira com cem mil passageiros antes de aceitar.",
      prompt:
        "Uma novidade minha atravessa vários serviços e é controlada por uma chave. Faça o papel de um único passageiro e narre a compra dele no pior momento possível.\n\nServiços, na ordem em que participam: [liste]\nOnde cada um lê a chave e por quanto tempo guarda o valor: [liste]\nComo se decide quem está dentro: [a conta ou a regra]\nO que muda para a pessoa: [ex.: preço da meia-tarifa]\nTempo entre o primeiro e o último serviço: [ex.: três dias até o embarque]\n\nNarre três compras, com horário em cada linha: uma em que a chave sobe de 10% para 50% no meio; uma em que o serviço de chaves cai depois do segundo passo; uma em que alguém desliga tudo entre o pagamento e o embarque.\nEm cada linha, diga o que aquele serviço acredita e marque onde dois discordam. No fim, escreva o que a pessoa conta para a família.\n\nDepois proponha onde a decisão deve ser tomada uma vez só, em que campo ela viaja e qual o valor de reserva de cada serviço. Mostre como as três histórias ficam.\nSe eu não disse quanto tempo um valor fica guardado, pergunte antes: a resposta muda tudo.",
    },
    challenge:
      "Sem cluster: pode desligá-lo. Faça quatro programas pequenos que leem a mesma chave de um arquivo: `fila` mostra o preço, `bilhete` cobra, `embarque` confere e `aviso` escreve. Primeiro deixe cada um sortear por conta própria e meça, com 100 mil passageiros a 10%, quantos ficam divididos. Depois use a mesma conta em todos, mude a porcentagem com dois deles atrasados e meça de novo. Por fim, decida na entrada e leve a decisão junto. Entregue as três medidas, a prova de que quem estava dentro continua dentro ao subir, o comportamento com o arquivo de chaves apagado, a ordem de ligar e desligar por escrito e a lista de chaves com um teste que reprova a vencida.",
    mastery: [
      "Mede quantas compras ficam divididas entre dois serviços e leva o número a zero.",
      "Explica por que a decisão deve viajar com a compra.",
      "Escreve a ordem de ligar e de desligar entre serviços e a justifica.",
      "Mostra o que cada serviço faz quando não consegue ler a chave.",
    ],
    selfCheck: [
      {
        question:
          "Todos usam a mesma conta e a mesma porcentagem. Ainda pode haver compra dividida?",
        answer:
          "Pode, em dois momentos. Enquanto a porcentagem muda, cada serviço relê em um instante, e por alguns segundos convivem dois valores. E ao longo da vida da passagem: comprada com a chave ligada e conferida três dias depois, com ela desligada. Nos dois casos a saída é decidir uma vez e gravar a decisão na compra. A conta igual reduz o problema; a decisão levada junto o encerra.",
      },
      {
        question: "O serviço de chaves caiu às 18h da véspera. O que cada serviço deve fazer?",
        answer:
          "Continuar com a última resposta boa que tem na memória e registrar a idade dela. Quem acabou de nascer e não tem nenhuma usa o valor de reserva, que é o caminho antigo. Isso já cria risco de resposta diferente entre cópias, mais um motivo para a decisão viajar com a compra. Ninguém deve parar de vender porque uma chave não respondeu. Ensaie desligando o serviço de chaves.",
      },
      {
        question: "Posso usar chave no lugar de voltar a versão?",
        answer:
          "Quando o defeito está todo atrás dela, sim, e é bem mais rápido. Mas uma versão traz também biblioteca nova, consumo de memória e mudanças fora da chave, e isso só volta com a versão. A chave também não apaga o que já foi gravado enquanto estava ligada. Mantenha os dois caminhos ensaiados e escreva qual tentar primeiro para cada sinal.",
      },
    ],
  }),

  defineTopic("dv-banco-na-publicacao", {
    summary:
      "Decidir quem executa a migração quando dez cópias sobem juntas, com que limite de espera, em que momento da troca, e por quantos dias a versão velha e a nova precisam caber no mesmo banco.",
    why: "O `bilhete` 1.5.0 sobe com dez cópias, e cada uma tenta criar a mesma coluna ao partir. Uma consegue; nove morrem com erro e são reiniciadas. Pior é o caso silencioso: a migração espera um relatório terminar, e todas as vendas param atrás dela. Escrever a mudança é assunto de Back-end, e trocar a coluna em passos, de Full Stack. Aqui a pergunta é de quem publica: quem roda, com que permissão, quando para sozinha, e o que ainda funciona se o código voltar amanhã.",
    subtopics: [
      {
        id: "dv-banco-na-publicacao--uma-so",
        text: "Dez cópias e uma migração. Num teste com PostgreSQL 19, dez executando juntas a mesma mudança deram um sucesso e nove erros de coluna que já existe. Uma trava combinada (`pg_advisory_xact_lock`) faz as nove esperarem, conferirem e seguirem: dez sucessos, uma mudança. Funciona, e ainda deixa a partida do serviço presa à migração, com a permissão de alterar tabela em cada cópia",
      },
      {
        id: "dv-banco-na-publicacao--tarefa-separada",
        text: "Prefira uma tarefa própria, antes da troca: um `Job` com a imagem da versão nova. No Argo CD, com o gancho `PreSync`, a troca só começa se ele terminar bem; falhou, a versão antiga segue no ar. O gancho roda a cada sincronia completa, e a documentação do `Job` avisa que o mesmo programa pode ser iniciado mais de uma vez: escreva a migração de modo que rodar de novo não estrague nada",
      },
      {
        id: "dv-banco-na-publicacao--dois-commits",
        text: "Publique em dois commits: a migração e, depois, o serviço. O primeiro não dispara nada sozinho, porque gancho não conta como diferença: rode `argocd app sync bilhete` e espere terminar. Na volta, reverta só o segundo. Num commit só, o `git revert` traz também a migração velha, que pode não reconhecer o banco adiantado: no ensaio com Alembic, ela falhou, a versão ruim seguiu no ar e nenhuma outra mudança do serviço entrava",
      },
      {
        id: "dv-banco-na-publicacao--espera-que-para-tudo",
        text: "`ALTER TABLE` pede a tabela só para si. Se um relatório está lendo, ele espera, e quem chega depois espera atrás dele. No laboratório, com um relatório de 12 segundos aberto, as 16 vendas seguintes ficaram presas, a pior por quase 11 segundos, e a mudança em si levava milésimos. Com `SET lock_timeout = '3s'`, a migração desistiu, quatro vendas passaram de um segundo e o resto andou. Quem publica exige esse limite e define quantas vezes tentar de novo",
      },
      {
        id: "dv-banco-na-publicacao--quanto-tempo-convivem",
        text: "Faça a linha do tempo de quem lê a tabela, serviço por serviço. As cópias do `bilhete` convivem minutos na troca, mais o tempo em que você ainda aceita voltar: digamos sete dias. O `embarque` lê a mesma tabela e publica toda quinta. O relatório roda no dia 1º. O passo que tira a coluna velha só entra depois do mais lento deles. A conta de publicações é pequena; a de dias é que surpreende",
      },
      {
        id: "dv-banco-na-publicacao--quem-ainda-le",
        text: "Antes de tirar, prove que ninguém lê. Procure o nome no código dos quatro serviços e nos relatórios, e olhe em `pg_stat_statements` as consultas desde a última limpeza que citam a coluna ou fazem `SELECT *` na tabela, que a leem sem dizer o nome. Se outro serviço lê a sua tabela direto, você achou um acoplamento que vai cobrar em toda publicação: combine com o dono uma consulta pela porta da frente e ponha data",
      },
      {
        id: "dv-banco-na-publicacao--preencher-aos-poucos",
        text: "Preencher dado antigo é tarefa à parte, fora da troca. Com um milhão de linhas inventadas, uma atualização só levou 13 segundos segurando todas; em lotes de 10 mil, 18 no total, e nenhum passou de 0,3. O lote guarda onde parou e pode ser interrompido às 17h. No fim, antes de a leitura mudar, procure o que escapou com `IS DISTINCT FROM`: sem o gatilho que o Full Stack ensina, a versão velha corrige uma linha já copiada, e ela fica com o valor antigo",
      },
      {
        id: "dv-banco-na-publicacao--falhou-no-meio",
        text: "Falha no meio: o PostgreSQL desfaz `ALTER TABLE` dentro de uma transação, então dois passos juntos entram inteiros ou não entram. Fora dela, o primeiro fica e o segundo não, e a próxima tentativa tropeça no que sobrou. A criação de índice sem parar a venda (`CREATE INDEX CONCURRENTLY`) não aceita transação: interrompida, deixa um índice inválido. Procure por `indisvalid` falso em `pg_index`, apague e refaça",
      },
      {
        id: "dv-banco-na-publicacao--permissao-e-ensaio",
        text: "Na fase 5, `bilhete_a` e `bilhete_b` assumem o dono, que também altera tabela. Crie `bilhete_uso`, que lê, grava e usa as sequências; dê esse papel aos dois, troque o `SET ROLE` de cada um e só então tire deles o `bilhete_app`. Quem migra entra por um terceiro acesso, `bilhete_migra`, que assume o dono. Sem `ALTER DEFAULT PRIVILEGES FOR ROLE bilhete_app`, a tabela criada amanhã recusa a venda. Sessão aberta guarda o papel antigo: troque as cópias",
      },
      {
        id: "dv-banco-na-publicacao--ensaio-com-volume",
        text: "Ensaie numa cópia com volume parecido e com carga ligada, porque em tabela vazia tudo leva um milésimo. Anote duração, espera e o tamanho que o banco ganhou. E teste a volta do código com o banco já adiante: suba a versão anterior sobre o esquema novo e faça uma compra",
      },
    ],
    tools: [
      "`Job` do Kubernetes, com gancho `PreSync` no Argo CD",
      "`lock_timeout` e tentativas contadas",
      "`pg_stat_statements` e `pg_stat_activity`",
      "Linha do tempo de quem lê cada tabela",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: Job, a tarefa que termina",
        url: "https://kubernetes.io/docs/concepts/workloads/controllers/job/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: travas explícitas",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
        note: "A tabela de conflitos mostra o que cada trava bloqueia; o fim fala das combinadas.",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: mudança paralela",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Argo CD: fases e ondas",
        url: "https://argo-cd.readthedocs.io/en/stable/user-guide/sync-waves/",
        free: true,
        lang: "en",
        note: "Veja a diferença entre gancho antes da troca e onda dentro dela.",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a lista de quem usa a tabela e peça a linha do tempo com datas; é trabalho de calendário, e ele é paciente. Sobre qual trava cada comando pega, exija a página do manual e confira no seu banco, com um relatório aberto de propósito. A migração nunca é executada por ele.",
      prompt:
        "Sou responsável pela publicação, e não pela escrita da migração. Me ajude a montar o calendário e a lista de recusa.\n\nMudança: [cole o SQL]\nTabela: [linhas, tamanho, gravações por minuto no pico]\nQuem lê ou grava nela, com o ritmo de publicação de cada um: [ex.: `bilhete` diário, `embarque` às quintas, relatório no dia 1º]\nPor quantos dias aceito voltar a versão: [n]\nComo a migração é executada hoje: [na partida do serviço | tarefa separada | à mão]\n\nMonte uma tabela por dia: o que entra, quais versões de cada serviço estão no ar e se cada uma funciona com o banco daquele dia. Marque o primeiro dia em que tirar o que é velho é seguro e o dia a partir do qual não há mais volta.\nEscreva cinco motivos para eu recusar esta migração hoje, cada um com a pergunta que devo fazer a quem a escreveu.\nPara cada comando, diga qual trava ele pede e o nome da página do manual onde isso está; se não tiver certeza, escreva “conferir” em vez de afirmar.\n\nPor fim, descreva o ensaio: que carga ligar, o que abrir ao mesmo tempo para provocar espera e quais três números anotar. Não reescreva o SQL sem eu pedir.",
    },
    challenge:
      "Desligue o cluster; basta um contêiner de banco. Use um PostgreSQL de estudo com um milhão de reservas inventadas e um programa que vende o tempo todo. Primeiro, faça dez processos migrarem juntos e registre o que cada um respondeu. Depois passe para uma tarefa única, com trava combinada e `lock_timeout`. Abra um relatório demorado e publique com e sem o limite, medindo a pior venda. Preencha a coluna nova de uma vez e em lotes. Quebre a migração no meio e retome. Entregue as medidas antes e depois, a linha do tempo de três serviços com ritmos diferentes, o dia em que a coluna velha pode sair, e a prova de que a versão anterior vende sobre o banco novo.",
    mastery: [
      "Mostra o que acontece quando várias cópias migram ao mesmo tempo e corrige.",
      "Usa limite de espera e mede o efeito nas vendas.",
      "Calcula em que dia a coluna velha pode sair, contando todos os serviços que a leem.",
      "Prova que a versão anterior do código funciona com o banco já mudado.",
    ],
    selfCheck: [
      {
        question: "A migração leva um milésimo. Por que as vendas pararam por dez segundos?",
        answer:
          "Porque ela ficou esperando. O comando precisa da tabela só para si, e um relatório a estava lendo. Enquanto espera, ele já está na fila, e as vendas que chegam entram atrás. O tempo parado é o do relatório, não o da mudança. Limite a espera com `lock_timeout`, tente de novo depois e evite horário de relatório. O ensaio só mostra isso se houver alguém lendo.",
      },
      {
        question: "Por que não deixar o próprio serviço migrar ao partir, com trava combinada?",
        answer:
          "Dá certo em serviço pequeno. Os custos aparecem depois: toda cópia precisa de permissão para alterar tabela, a partida fica presa a uma tarefa que pode demorar, e a sonda pode matar a cópia no meio. Também some o momento de decidir, porque publicar passa a ser migrar. Com a tarefa separada, a migração falha antes da troca, com registro próprio, e a versão antiga continua vendendo.",
      },
      {
        question: "O `bilhete` já não usa a coluna velha há uma semana. Posso tirá-la?",
        answer:
          "Só depois de olhar os outros. O `embarque` publica às quintas e pode ainda ler; o relatório do dia 1º talvez nem tenha rodado desde a mudança; e se você ainda aceita voltar o `bilhete`, a versão anterior precisa dela. Procure o nome no código, confira as consultas registradas no banco e anote a data do leitor mais lento. Guarde uma cópia antes, porque esse passo não volta com o código.",
      },
    ],
  }),

  defineTopic("dv-servicos-que-combinam", {
    summary:
      "Publicar cada serviço no seu dia: descobrir se são mesmo serviços separados, conferir por programa quais versões combinam e só tirar o que é velho com prova de que ninguém usa.",
    why: "Toda quinta às 20h, quatro pessoas publicam quatro serviços na mesma hora, seguindo uma planilha. Se um falha, os quatro voltam. No papel são serviços; na prática é um sistema só, partido em quatro, com rede no meio. Marcar hora é o remendo para uma pergunta sem resposta: esta versão funciona com as que já estão no ar? Quando uma máquina responde, com prova guardada, cada equipe publica no seu dia. O preço é aceitar o pedido velho por um tempo e registrar o que cada um usa do outro.",
    subtopics: [
      {
        id: "dv-servicos-que-combinam--um-sistema-em-quatro",
        text: "Faça o exame. Nas últimas dez publicações, quantas levaram mais de um serviço no mesmo dia por obrigação? Quando um para, os outros param? Alguém lê a tabela do vizinho? Uma mudança de campo pede reunião? Três respostas ruins indicam um sistema só com quatro nomes. Juntar dois deles pode ser a melhor saída, e custa menos que manter a combinação para sempre",
      },
      {
        id: "dv-servicos-que-combinam--aceitar-o-velho",
        text: "Quem recebe aguenta o pedido de ontem. Campo novo entra opcional, com valor de reserva claro; campo desconhecido é ignorado, e não recusado; o significado de um campo existente nunca muda. No Protocol Buffers, o número do campo é a identidade: apagou, reserve o número (`reserved 4;`) para ninguém reaproveitar. Em JSON não há essa rede, e o cuidado fica por conta dos seus testes",
      },
      {
        id: "dv-servicos-que-combinam--quem-publica-primeiro",
        text: "A ordem sai da direção da mudança. Para acrescentar, publica primeiro quem fornece: `fila` 2.2 passa a mandar `previsao` e mantém `libera_as`. Depois o `bilhete` 1.8.0 passa a ler `previsao`. Só então a `fila` 3.0 deixa de mandar o antigo. Para tirar, quem usa larga antes. Se você não consegue escrever uma ordem em que cada passo funciona sozinho, falta um passo no meio",
      },
      {
        id: "dv-servicos-que-combinam--contrato-do-consumidor",
        text: "Contrato registrado por quem consome diz só o que ele usa: “o `bilhete` pede a posição e lê `posicao` (número) e `libera_as` (texto)”. O fornecedor roda essa lista contra si mesmo, sozinho, sem subir o vizinho. A `fila` pode mudar os outros dez campos sem perguntar. O Pact faz isso com biblioteca para várias linguagens; a ideia cabe também num arquivo JSON e um programa curto",
      },
      {
        id: "dv-servicos-que-combinam--posso-publicar",
        text: "Com os contratos conferidos, uma tabela diz que versão de um passou com que versão do outro, e outra diz o que está no ar. A pergunta “posso publicar?” vira consulta: sai com 0 quando há prova para todos os pares, com 1 quando algum falhou. No Pact, é o `can-i-deploy`. Trate a falta de prova como não: par nunca testado é o que derruba na quinta à noite. Depois de publicar, registre, ou a próxima resposta será sobre o passado",
      },
      {
        id: "dv-servicos-que-combinam--mensagem-guardada",
        text: "Mensagem guardada é um pedido velho que ainda não chegou. O `aviso` 3.0 vai ler em `mensagens` o que o `bilhete` escreveu ontem, e o que uma cópia antiga ainda escreve agora. Ponha a versão do formato dentro dela, leia as duas formas e só abandone a antiga quando a mais velha da fila for mais nova que a troca. E pense na volta: a versão anterior vai achar mensagens escritas pela nova",
      },
      {
        id: "dv-servicos-que-combinam--ambiente-compartilhado",
        text: "O ambiente em que todos testam juntos quebra sempre, porque cada um põe lá a versão pela metade. Tire dele a obrigação: contrato confere os pares, cada serviço sobe sozinho com vizinhos de mentira, e a produção recebe aos poucos. Sobra para o ambiente comum um teste curto do caminho inteiro, com as versões que já estão em produção mais a sua. Se ele cair, conserta-se no mesmo dia ou se apaga",
      },
      {
        id: "dv-servicos-que-combinam--tirar-com-prova",
        text: "Tirar é a parte esquecida. Conte o uso do campo ou da rota antiga por consumidor, por tempo suficiente para pegar quem aparece uma vez por mês. Zerou? Avise a data, desligue por uma hora em dia calmo e veja quem reclama, e só depois apague. Sem identificar quem chama, a contagem diz que alguém usa e não diz com quem falar: peça que cada serviço se apresente no pedido",
      },
    ],
    tools: [
      "Pact, ou contratos em JSON com um programa curto",
      "Consulta “posso publicar?” no pipeline, com código de saída",
      "Contador de uso por consumidor e por campo antigo",
      "Tabela do que está no ar em cada ambiente",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Pact: contrato dirigido por quem consome",
        url: "https://docs.pact.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Pact: can-i-deploy",
        url: "https://docs.pact.io/pact_broker/can_i_deploy",
        free: true,
        lang: "en",
        note: "O exemplo com a tabela de versões explica a ideia sem instalar nada.",
      },
      {
        kind: "documentacao",
        title: "DORA: equipes pouco acopladas",
        url: "https://dora.dev/capabilities/loosely-coupled-teams/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Protocol Buffers: guia do proto3",
        url: "https://protobuf.dev/programming-guides/proto3/",
        free: true,
        lang: "en",
        note: "Leia as partes sobre atualizar uma mensagem e números reservados.",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom em gerar pedidos velhos: dê a ele o formato de ontem e o de hoje e peça os casos de cruzamento. Quem diz se a versão pode ir ao ar é a tabela de provas, com código de saída. Se ele resumir “é compatível”, peça o par exato e a prova que sustenta a frase.",
      prompt:
        "Dois serviços meus conversam e quero publicá-los em dias diferentes. Ajude a achar a ordem.\n\nQuem fornece: [serviço, versão no ar, exemplo da resposta de hoje]\nQuem consome: [serviço, versão no ar, campos que ele lê de verdade]\nComo quero que a resposta fique no fim: [exemplo]\nHá mensagens guardadas entre eles? [sim ou não | por quanto tempo ficam]\nPor quantos dias cada lado pode voltar: [n]\n\nEscreva os passos como uma tabela: que versão entra, o que ela muda, e as quatro combinações possíveis naquele dia (velho com velho, velho com novo, novo com velho, novo com novo). Para cada combinação, escreva um exemplo concreto de resposta e o que o consumidor faz com ela. Uma combinação ruim significa que falta um passo: acrescente-o.\n\nDepois ataque a sua própria tabela: que consumidor eu não citei e que pode existir (relatório, portão antigo, script de alguém)? Como eu o descobriria pelo registro de acessos?\nTermine com o arquivo de contrato do consumidor, só com os campos que ele usa, e três respostas erradas que esse contrato deve reprovar, incluindo uma em que o campo existe e mudou de tipo.",
    },
    challenge:
      "Sem cluster: pode desligá-lo. Monte dois serviços pequenos, `fila` e `bilhete`, com três versões de um e duas do outro, em que uma combinação quebra. Escreva o contrato do `bilhete` em JSON e um programa que confere cada versão da `fila` contra ele, guardando o resultado. Escreva `posso-publicar SERVICO VERSAO AMBIENTE`, com saída 0 para sim, 1 para não e 2 para falta de prova, e ponha-o no pipeline. Publique a troca do campo sem que os dois saiam no mesmo dia. Entregue a tabela de pares, a ordem dos passos, as três saídas demonstradas, uma mensagem de ontem lida pela versão nova e a contagem de uso que autorizou tirar o campo velho.",
    mastery: [
      "Aponta, com o histórico, se dois serviços são mesmo publicáveis em separado.",
      "Escreve a ordem de publicação em que cada passo funciona sozinho.",
      "Responde “posso publicar?” por programa e trata falta de prova como não.",
      "Prova que ninguém usa um campo antes de tirá-lo.",
    ],
    selfCheck: [
      {
        question:
          "A `fila` 3.0 deixa de mandar `libera_as`. No ar está o `bilhete` 1.5.0, que lê esse campo. O que o programa responde?",
        answer:
          "Não, com saída 1: o contrato do `bilhete` 1.5.0 pede `libera_as`, e a 3.0 não o entrega. A ordem que funciona é `fila` 2.2, que manda os dois campos; depois `bilhete` 1.8.0, que lê só o novo; então a 3.0. Se depois disso o `bilhete` precisar voltar para a 1.5.0, a 3.0 quebra de novo, por isso espere passar o prazo da volta antes de publicá-la.",
      },
      {
        question: "Os testes de contrato passam. Ainda preciso do teste do caminho inteiro?",
        answer:
          "De poucos. O contrato garante que os dois lados falam a mesma língua: nomes, tipos e formato. Ele não sabe se a compra faz sentido, se a rede deixa passar, se a senha está certa ou se o preço bate. Um ou dois testes do caminho mais importante cobrem isso. Se você tem quarenta, provavelmente eles conferem formato, que o contrato já confere mais cedo e sem subir quatro serviços.",
      },
      {
        question: "O contador de uso da rota antiga está em zero há dez dias. Posso apagar?",
        answer:
          "Depende do ritmo de quem poderia chamar. O fechamento do dia 1º não aparece em dez dias, e o portão reserva do cais 3 só liga em feriado. Espere passar um ciclo completo, procure o endereço no código e avise a data. Antes de apagar, desligue por uma hora com a volta pronta. O silêncio depois disso, somado à contagem, já é uma prova razoável.",
      },
    ],
  }),

  defineTopic("dv-voltar-em-minutos", {
    summary:
      "Escolher entre voltar, consertar para a frente ou desligar a chave, saber o que não volta junto com o código, e ensaiar em dia calmo até o tempo caber na promessa.",
    why: "O comando de voltar leva segundos. Mesmo assim, a volta costuma levar meia hora, gasta em descobrir qual versão era boa, se pode, quem autoriza e se o banco aceita. Todas essas perguntas têm resposta num dia calmo. O tópico trata das duas partes: o que decidir antes, para a mão não tremer, e a lista do que fica mudado mesmo com o código de volta, como dinheiro cobrado, aviso enviado e dado já convertido. Voltar é um caminho que precisa de uso; sem ensaio, ele existe só no papel.",
    subtopics: [
      {
        id: "dv-voltar-em-minutos--tres-saidas",
        text: "Três saídas. Desligar a chave, quando o defeito está todo atrás dela: a mais rápida. Voltar a versão, quando o defeito chegou com ela e a anterior ainda serve: é a escolha de partida se há gente sofrendo. Consertar para a frente, quando voltar não resolve ou faria mais estrago, como depois de um dado convertido. Na dúvida entre as duas últimas, volte: o conserto feito com calma sai melhor",
      },
      {
        id: "dv-voltar-em-minutos--foi-a-publicacao",
        text: "Antes de voltar, uma pergunta de um minuto: a falha começou depois da publicação? Na véspera, a compra passou a falhar às 17h52 e o `bilhete` só foi publicado às 18h05. A volta da versão, às 18h27, não mudou nada, e a causa era um limite trocado na `fila`. Marque no painel tudo o que muda, inclusive configuração, chave e migração, porque tudo isso também se volta",
      },
      {
        id: "dv-voltar-em-minutos--o-que-nao-volta",
        text: "Faça a lista do que não volta, por serviço. No `bilhete`: cartão cobrado, dado convertido, coluna apagada. No `aviso`: mensagem que já chegou ao celular. No `embarque`: gente que já entrou no barco. Para cada item, a reparação e o dono: estorno, aviso de correção, conferência à mão. Esse trabalho começa depois que o serviço volta, e precisa de alguém com nome",
      },
      {
        id: "dv-voltar-em-minutos--a-anterior-ainda-existe",
        text: "A versão anterior precisa existir e caber. Existir: a faxina do registro guarda as últimas imagens que estiveram em produção, contadas por publicação, e não por data. Caber: ela funciona com o banco de hoje, com as mensagens que a nova já escreveu e com os vizinhos atuais. Teste isso no pipeline, subindo a anterior sobre o esquema novo. E escreva a data em que essa garantia vence",
      },
      {
        id: "dv-voltar-em-minutos--sem-arrastar-os-outros",
        text: "Volte um serviço sem os outros. Se o `bilhete` 1.8.0 precisa da `fila` 2.2, voltar o `bilhete` é livre; voltar a `fila` quebra o `bilhete`. A mesma tabela que responde “posso publicar?” responde “posso voltar?”: pergunte a ela pela versão antiga. Voltar em grupo é sinal de que a ordem de publicação pulou um passo, e vale mais consertar isso que decorar a sequência",
      },
      {
        id: "dv-voltar-em-minutos--quem-aperta",
        text: "Quem está de plantão pode voltar sem pedir licença, e ninguém é cobrado por ter voltado à toa. Escreva isso. Voltar uma versão boa por engano custa uma publicação repetida; esperar por autorização custa minutos de gente parada. O que pede uma segunda pessoa é o que não tem retorno: apagar coluna, restaurar banco, estornar em massa. O botão é um só, com o nome do serviço, e diz o que vai fazer antes de fazer",
      },
      {
        id: "dv-voltar-em-minutos--com-git-no-meio",
        text: "Com a entrega por Git, a volta é `git revert` do commit da última promoção daquele serviço, sem tocar na migração. Um `kubectl rollout undo` dado à mão é desfeito: no laboratório, em 3 segundos. Depois do commit, peça a atualização na hora; a consulta seguinte pode levar 3 minutos. Uma sincronia que falha e tenta de novo segura o commit novo: ponha `retry: {limit: 5, refresh: true}` na `syncPolicy`, ou encerre-a com `argocd app terminate-op NOME`",
      },
      {
        id: "dv-voltar-em-minutos--cronometro-e-ensaio",
        text: "Ponha relógio em quatro trechos: perceber, decidir, voltar, confirmar. Num ensaio inventado deu 4, 5, 1 e 2 minutos: 12 no total, e só 1 era da ferramenta. O maior ganho está em decidir, e ele vem de regra escrita. Marque o ensaio uma vez por mês, com publicação de verdade e carga ligada, e troque quem aperta. O número do mês entra no quadro, ao lado do tempo de recuperação das falhas reais",
      },
      {
        id: "dv-voltar-em-minutos--depois-da-volta",
        text: "Voltou: e agora? A versão retirada fica marcada, para o pipeline não publicá-la de novo na mudança seguinte de outra pessoa. As publicações daquele serviço param até alguém explicar a causa, com prazo de um dia útil; os outros serviços seguem. Congelar tudo por uma semana parece prudente e junta sete dias de mudança numa publicação só, que é a mais arriscada de todas",
      },
    ],
    tools: [
      "`git revert` no repositório do desejo e aviso à ferramenta",
      "Lista do que não volta, por serviço, com reparação e dono",
      "Folha de ensaio com os quatro tempos",
      "Regra de faxina do registro que preserva o que esteve em produção",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Argo CD: voltar uma aplicação",
        url: "https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_rollback/",
        free: true,
        lang: "en",
        note: "Só funciona com a sincronia automática suspensa naquela aplicação.",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: kubectl rollout undo",
        url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_undo/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DORA: as medidas de entrega",
        url: "https://dora.dev/guides/dora-metrics/",
        free: true,
        lang: "en",
        note: "Veja o tempo de recuperação de publicação que falhou.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: publicar em canário",
        url: "https://sre.google/workbook/canarying-releases/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Treine a decisão com casos rápidos, sob tempo, antes de precisar dela. O assistente inventa a situação e cobra a resposta em uma linha; depois mostra o que você esqueceu. No incidente de verdade, a regra escrita decide, e não a conversa. Dê a ele só versões, horários e sintomas.",
      prompt:
        "Treino de decisão. Você narra uma falha em produção; eu tenho uma linha para responder: desligar a chave, voltar a versão, voltar a configuração, consertar para a frente ou não mexer ainda.\n\nMeus serviços e como volto cada um: [liste]\nO que não volta: [liste]\nQuem pode apertar: [regra]\nPor quantos dias a versão anterior é garantida: [n]\n\nFaça oito casos, um por mensagem, em até quatro linhas cada, com horários. Misture: defeito que começou antes da publicação; migração que já apagou uma coluna; dois serviços publicados com dez minutos de diferença; chave ligada ontem que só falha hoje; versão anterior que não existe mais no registro; alarme que já parou sozinho.\nNão diga se acertei na hora. Passe ao próximo.\n\nNo fim, monte uma tabela: caso, minha resposta, a informação da narrativa que pesava mais, e o que a escolha deixaria para reparar. Aponte qual pergunta de um minuto teria mudado cada erro meu.\nTermine com três frases que faltam na minha regra de volta. Se a minha lista do que não volta estiver curta para esses serviços, diga o que você acrescentaria e por quê.",
    },
    challenge:
      "Deixe ligados só o serviço, a entrega e a medida de compra. Marque um ensaio com outra pessoa. Ela publica uma versão com um defeito que só ela conhece, em hora combinada, com carga ligada e a volta liberada para você. Anote os quatro tempos: perceber, decidir, voltar e confirmar. Repita três vezes, com defeitos diferentes, sendo um deles de configuração e um que grava dado errado antes de você voltar. Entre as repetições, mude uma regra ou um comando. Entregue a tabela dos tempos, a regra de volta em uma página, a lista do que não volta com reparação, o conserto dos dados do terceiro caso e a prova de que a versão anterior funciona com o banco atual.",
    mastery: [
      "Escolhe entre chave, volta e conserto e diz que informação decidiu.",
      "Lista o que não volta com o código e quem repara cada item.",
      "Prova que a versão anterior ainda existe e funciona com o banco de hoje.",
      "Mede a volta em quatro trechos e melhora o maior.",
    ],
    selfCheck: [
      {
        question: "Voltei a versão e a falha continua igual. O que isso diz?",
        answer:
          "Que provavelmente a versão não era a causa, ou que a causa deixou algo para trás. Compare a hora da primeira falha com a de todas as mudanças, inclusive configuração, chave, migração e mudança em outro serviço. Se a versão deixou dado convertido ou mensagem estranha na fila, o código antigo pode estar tropeçando neles. Diga ao grupo que essa hipótese caiu, e deixe a versão anterior no ar enquanto procura.",
      },
      {
        question:
          "Dei `kubectl rollout undo`, vi as cópias antigas subindo, e um minuto depois a versão ruim estava de volta. O que houve?",
        answer:
          "A ferramenta que cuida do cluster viu uma diferença em relação ao Git e a desfez, como foi pedida para fazer. O desejo continuava dizendo a versão ruim. Reverta o commit e avise a ferramenta para buscar já. Se o repositório estiver inacessível, suspenda a sincronia daquele serviço, com registro, confira que ela ficou suspensa e só então mexa à mão: um `ApplicationSet` que não ignora `/spec/syncPolicy/automated` a religa na hora. Vale ensaiar as duas situações, porque a segunda acontece no pior dia.",
      },
      {
        question: "O ensaio deu 12 minutos e a ferramenta só usa 1. Onde trabalhar?",
        answer:
          "Nos outros 11. Perceber melhora com alarme no que a pessoa sente e com a publicação marcada no gráfico. Decidir melhora com regra escrita e com autorização para o plantão voltar sem consulta. Confirmar melhora com um painel único que responda se a compra voltou. Trocar a ferramenta por outra mais rápida mexeria no menor pedaço. Mude uma coisa e repita o ensaio, para saber o que ajudou.",
      },
    ],
  }),
];
