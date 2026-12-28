import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_07: Topic[] = [
  defineTopic("dv-quando-usar-cluster", {
    summary:
      "Decidir por escrito se quatro serviços pedem um cluster: o que ele resolve sozinho, o que passa a ser trabalho seu, quais alternativas bastam e que sinal faria mudar de ideia.",
    why: "Cluster entra em muita empresa como resposta para uma pergunta que ninguém fez. Meses depois, duas pessoas cuidam de atualização, rede e permissão para servir quatro programas que cabiam num servidor. O contrário também dói: um servidor só, publicado à mão, com oito equipes na fila. A escolha certa sai de uma conta de horas e de meia dúzia de perguntas, feitas antes de instalar.",
    subtopics: [
      {
        id: "dv-quando-usar-cluster--o-que-ele-resolve",
        text: "O que ele resolve: manter muitas cópias espalhadas por várias máquinas, repor a que morreu, dar um endereço fixo a quem muda de lugar e oferecer às equipes uma forma única de publicar. Se você tem uma máquina e publica uma vez por semana, nenhum desses problemas é seu ainda",
      },
      {
        id: "dv-quando-usar-cluster--o-que-passa-a-ser-seu",
        text: "O que passa a ser seu: uma versão nova a cada poucos meses e prazo de suporte de cerca de um ano, rede entre cópias, permissão, certificado, armazenamento, e gente que entenda tudo isso às três da manhã. Cluster alugado tira o controle da sua mão, não o resto da lista",
      },
      {
        id: "dv-quando-usar-cluster--alternativas-honestas",
        text: "Três alternativas honestas: um servidor com Compose e volta ensaiada; uma plataforma pronta, que recebe o código ou a imagem e cuida da máquina; contêiner gerenciado, em que você entrega a imagem e diz quantas cópias quer. As três atendem a venda de passagens até o dia em que o motivo contrário tiver nome",
      },
      {
        id: "dv-quando-usar-cluster--conta-de-horas",
        text: "Faça a conta em horas por mês, com números seus: atualizar o cluster e os complementos, estudar, atender alarme da própria plataforma, ajudar as equipes. Compare com as horas que a publicação de hoje consome. Se ninguém consegue dizer quem faria esse trabalho, a resposta por enquanto é não",
      },
      {
        id: "dv-quando-usar-cluster--perguntas-que-decidem",
        text: "Cinco perguntas decidem: quantas equipes publicam sem se falar? quantas máquinas o pico exige? quanto dura a parada quando uma máquina morre, e isso é aceitável? há duas pessoas para cuidar? o que não roda bem em contêiner? Um banco sozinho não justifica cluster, e a pergunta “dentro ou fora?” volta na fase 8",
      },
      {
        id: "dv-quando-usar-cluster--decisao-com-gatilho",
        text: "Escreva a decisão numa página: o que escolhemos, o que descartamos, quanto custa em horas, e o gatilho que reabre o assunto, com número e data. “Se passarmos de três equipes publicando” é gatilho; “quando crescermos” não é",
      },
      {
        id: "dv-quando-usar-cluster--laboratorio-e-memoria",
        text: "O kind cria o cluster dentro de contêineres. Em dezembro de 2026, com kind 0.33 e Kubernetes 1.37, um nó vazio usou perto de 750 MB e três nós, 1 GB; com entrada, certificado e os serviços, passou de 2 GB. Pare antes o conjunto do Compose e o banco de estudo, e apague com `kind delete cluster`",
      },
      {
        id: "dv-quando-usar-cluster--o-que-o-laboratorio-nao-mostra",
        text: "O laboratório esconde coisas: os três nós são a mesma máquina, e cada um anuncia ao cluster a memória inteira dela; não há balanceador de fora; o disco é uma pasta. Serve para aprender objeto e comportamento, não para medir desempenho nem provar que uma máquina pode cair",
      },
    ],
    tools: [
      "kind, com Docker Engine",
      "`kubectl`",
      "Docker Compose, como ponto de comparação",
      "Registro de decisão, em uma página no repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: visão geral",
        url: "https://kubernetes.io/pt-br/docs/concepts/overview/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "kind: começo rápido",
        url: "https://kind.sigs.k8s.io/docs/user/quick-start/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "k3s: distribuição pequena, para comparar",
        url: "https://docs.k3s.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: versões e prazo de suporte",
        url: "https://kubernetes.io/releases/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para defender os dois lados com os seus números, em mensagens separadas, e marque qual argumento usa um fato seu e qual serviria para qualquer empresa. Jogue fora os do segundo tipo. Ela tende a recomendar o cluster porque há muito texto sobre ele, então comece pela defesa do servidor único.",
      prompt:
        "Quero decidir se estes serviços devem ir para Kubernetes. Não me convença de nada: ajude a comparar.\n\nServiços e linguagens: [liste]\nEquipes que publicam e quantas vezes por semana: [preencha]\nPico: [pedidos por minuto, quando acontece, quanto dura]\nParada que o negócio tolera: [minutos por mês]\nQuem cuidaria: [quantas pessoas, com que experiência]\nOnde roda hoje e o que dói: [descreva um episódio real]\n\n1. Diga qual dor do episódio cada opção resolveria: um servidor com Compose, plataforma pronta, contêiner gerenciado, cluster. Uma opção pode não resolver nenhuma.\n2. Para cada opção, liste as tarefas mensais que nascem, com uma estimativa em horas e a palavra “chute” ao lado.\n3. Qual informação que eu não dei mudaria a resposta?\n4. Escreva a decisão em até quinze linhas, com o que foi descartado e um gatilho mensurável para rever.\n\nNão cite preço, participação de mercado nem o que “todo mundo usa”.",
    },
    challenge:
      "Escreva a decisão para a empresa de balsas em uma página, com quatro opções, conta de horas e gatilho. Depois teste as próprias premissas: crie um cluster de três nós com o kind, meça a memória vazio com `docker stats`, publique um serviço com três cópias, apague uma e cronometre a volta; faça o mesmo com Compose e reinício automático. Entregue a página, as duas medidas com versão e data, e uma frase dizendo o que o experimento mudou na decisão. Se não mudou nada, diga por quê.",
    mastery: [
      "Defende não usar cluster com argumentos que não são preguiça.",
      "Lista o que continua sendo seu mesmo num cluster alugado.",
      "Escreve um gatilho com número e data para rever a decisão.",
      "Mede a memória do laboratório e diz o que ele não prova.",
    ],
    selfCheck: [
      {
        question: "O serviço cai se a máquina morrer. Isso já pede cluster?",
        answer:
          "Pede uma segunda máquina, o que é diferente. Duas máquinas com o mesmo contêiner e um balanceador na frente resolvem para um ou dois serviços. O cluster compensa quando são muitos serviços e o trabalho de decidir onde cada cópia roda, repor e dar endereço ficou grande demais para fazer à mão.",
      },
      {
        question: "Já que é gratuito, por que não começar com ele e aprender no caminho?",
        answer:
          "O programa é gratuito; o tempo de quem cuida, não. Aprender é ótimo motivo para um laboratório, em que quebrar não custa nada. Em produção, a curva de aprendizado aparece como parada: atualização adiada, permissão larga por pressa, rede aberta. Comece no kind e leve para produção quando o motivo existir.",
      },
      {
        question: "Um cluster gerenciado por fornecedor muda a conta?",
        answer:
          "Muda uma parte: guardar o estado do cluster e manter o controle de pé passa a ser do fornecedor. Continuam suas as versões dos nós e dos complementos, a permissão, a rede, os limites, a imagem e o plantão dos serviços. Tire da tabela só o que o contrato diz que sai, linha por linha.",
      },
    ],
  }),
  defineTopic("dv-cluster-por-dentro", {
    summary:
      "Descobrir quem age quando algo muda: onde fica guardado o desejo, quem compara, quem escolhe o nó, quem inicia o contêiner e o que continua de pé quando a parte que decide cai.",
    why: "`kubectl apply` responde “criado” e nada aparece. Sem saber quem faz o quê, resta repetir o comando. Quem conhece as peças pergunta na ordem certa: o pedido foi guardado? alguém criou a cópia? ela ganhou um nó? o nó conseguiu iniciar? É a mesma ideia de estado desejado que você construiu à mão na fase 1, dividida entre programas que nem se falam diretamente.",
    subtopics: [
      {
        id: "dv-cluster-por-dentro--laco-que-nao-para",
        text: "Quatro verbos em laço: guardar o desejo, observar o real, comparar, agir. Cada controlador cuida de uma relação só e repete para sempre. Por isso apagar uma cópia não a elimina: alguém nota que são duas, o desejo é três, e pede outra",
      },
      {
        id: "dv-cluster-por-dentro--porta-unica",
        text: "O servidor da API é a porta única. Todos, de você ao programa de cada nó, leem e escrevem ali; só ele fala com o etcd, a base que guarda os objetos. Quem alcança a porta com permissão larga manda no cluster, e quem lê o etcd ou uma cópia dele lê os segredos, a não ser que a cifra em repouso esteja ligada",
      },
      {
        id: "dv-cluster-por-dentro--quem-faz-o-que",
        text: "Quem faz o quê: os controladores criam e corrigem objetos; o agendador escolhe o nó e escreve o nome dele no objeto; o kubelet, em cada nó, vê que há algo para ele e manda iniciar o contêiner; o kube-proxy, ou a peça de rede no lugar dele, faz o endereço do serviço chegar às cópias",
      },
      {
        id: "dv-cluster-por-dentro--narrar-uma-morte",
        text: "Apague uma cópia e narre pelos eventos: o kubelet encerra o contêiner; o controlador do ReplicaSet cria outra; o agendador a põe num nó; o kubelet inicia; a conferência de prontidão recusa por dois segundos e depois aceita. Cada evento traz em `source` quem falou",
      },
      {
        id: "dv-cluster-por-dentro--dono-e-filho",
        text: "Dono e filho: o Deployment cria um ReplicaSet por versão, que cria as cópias, chamadas de Pod. A ligação está em `ownerReferences`. Apagar o filho faz o dono criar outro; apagar o dono leva os filhos. Conserte sempre no objeto mais alto, senão a correção some",
      },
      {
        id: "dv-cluster-por-dentro--rotulo-como-ligacao",
        text: "Quem é de quem se decide por rótulo, não por nome. Troque `app=bilhete` de uma cópia por outro valor: ela sai da contagem, para de receber pedidos e continua viva para você examinar, enquanto outra nasce no lugar. O avesso é o defeito clássico: rótulo com uma letra errada e serviço sem ninguém atrás",
      },
      {
        id: "dv-cluster-por-dentro--pedido-e-situacao",
        text: "Todo objeto tem dois lados: `spec`, o que se pediu, e `status`, o que se observou. Leia `status.conditions` com motivo e hora antes de qualquer outra coisa. `observedGeneration` menor que `generation` quer dizer que o controlador ainda nem leu o seu último pedido",
      },
      {
        id: "dv-cluster-por-dentro--controle-caido",
        text: "Derrubei no ensaio a API, o agendador e os controladores. O `bilhete` continuou respondendo e o kubelet até reiniciou um contêiner morto, no mesmo nó. O que parou: publicar, mudar quantidade, repor cópia em outro nó e tirar da lista quem morreu",
      },
      {
        id: "dv-cluster-por-dentro--tipo-proprio",
        text: "O cluster aceita tipos novos: uma definição (CRD) ensina o nome e o formato, e um controlador próprio, o operador, faz acontecer. Sem o operador rodando, o objeto fica guardado e nada acontece. Apagar a definição apaga todos os objetos daquele tipo, então ela merece mais cuidado que o programa",
      },
    ],
    tools: [
      "`kubectl get events`, com ordenação por hora",
      "`kubectl explain`, para ler o significado de cada campo",
      "kind com três nós",
      "`crictl`, dentro do nó, para ver o que o kubelet iniciou",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: componentes e arquitetura",
        url: "https://kubernetes.io/docs/concepts/architecture/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: o que é um controlador",
        url: "https://kubernetes.io/docs/concepts/architecture/controller/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: como ler um objeto",
        url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: tipos próprios",
        url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva primeiro a sua narrativa de quem agiu, com hora e peça, e só então peça à IA para apontar buracos. Ela costuma narrar a versão de livro, sem o que o seu cluster fez de fato. Exija que cada frase cite um evento, um campo ou uma linha de registro que você colou.",
      prompt:
        "Apaguei um Pod e quero conferir a minha explicação do que aconteceu depois.\n\nMinha narrativa, na ordem:\n[escreva: peça, o que fez, como eu sei]\nEventos, do mais antigo ao mais novo:\n[cole a saída de `kubectl get events --sort-by=.lastTimestamp`]\nDonos dos objetos:\n[cole nome, tipo e `ownerReferences`]\n\nCorrija assim:\n- para cada frase minha: certa, errada ou sem prova nos dados colados;\n- mostre o passo que pulei e em que objeto ele deixou marca;\n- diga qual peça NÃO participou, embora eu possa achar que sim;\n- proponha uma falha simples por peça (API, agendador, controladores, kubelet) e pergunte o que eu espero ver, sem dar a resposta.\n\nSó no fim, se eu pedir, compare com o comportamento documentado, citando a página. Não preencha lacuna com suposição sobre a versão do meu cluster.",
    },
    challenge:
      "Num cluster kind de três nós, publique um serviço com três cópias e escreva quatro narrativas com horário e autor de cada passo: apagar uma cópia, trocar o rótulo de outra, trocar a imagem do Deployment e pedir mais cópias do que cabem. Depois tire a API do ar movendo o arquivo dela da pasta `/etc/kubernetes/manifests` do nó de controle, prove de dentro de um nó que o serviço ainda responde, mate um contêiner e veja quem o repõe. Devolva o arquivo. Entregue as narrativas, a tabela “peça caiu, o que para, o que continua” e um evento como prova de cada linha.",
    mastery: [
      "Narra a morte de uma cópia citando a peça de cada passo e a prova.",
      "Diz o que continua funcionando com o controle fora do ar, por ter testado.",
      "Acha, pelos dois lados do objeto, se o pedido já foi lido.",
      "Conserta no objeto dono em vez de mexer na cópia.",
    ],
    selfCheck: [
      {
        question: "Editei um Pod à mão, funcionou, e no dia seguinte a mudança sumiu. Quem desfez?",
        answer:
          "Ninguém desfez: a cópia foi trocada. O Pod é criado a partir do modelo que está no Deployment, e qualquer reposição, por nó esvaziado ou publicação nova, nasce do modelo sem a sua edição. Para durar, a mudança precisa estar no Deployment e, antes dele, no arquivo do repositório.",
      },
      {
        question: "O `apply` respondeu que criou, mas não há cópia nenhuma. Onde olhar?",
        answer:
          "No caminho, de cima para baixo. O Deployment existe e tem condição com motivo? O ReplicaSet foi criado, e quais eventos ele tem? Recusa por cota ou por regra de segurança aparece ali, não na sua tela. Se há Pod sem nó, a pergunta é do agendador; com nó e sem contêiner, do kubelet daquele nó.",
      },
      {
        question: "Se o controle caiu e o serviço responde, posso deixar para amanhã?",
        answer:
          "Só se nada mais der errado até lá. Uma máquina que cair agora não terá as cópias repostas em outro lugar, ninguém publica uma correção e quem morreu continua na lista de destino. O serviço está vivo e sem rede de proteção. Trate como urgente, mesmo sem reclamação de quem usa.",
      },
    ],
  }),
  defineTopic("dv-servico-no-cluster", {
    summary:
      "Levar os quatro serviços da balsa do Compose para o cluster: cópias, endereço, configuração, três sinais de saúde, tarefa com horário e contêiner auxiliar, sabendo o que cada campo faz quando algo falha.",
    why: "Copiar um manifesto da internet põe o serviço no ar em dez minutos. Os defeitos aparecem depois: a configuração mudou e metade das cópias continua com a antiga; a `fila` parou e o cluster começou a reiniciar o `bilhete`, que estava bem; a tarefa de hora em hora rodou duas vezes ao mesmo tempo. Cada um desses casos é um campo mal entendido, e dá para provocar todos em casa.",
    subtopics: [
      {
        id: "dv-servico-no-cluster--do-compose-ao-manifesto",
        text: "Traduza campo por campo: `image` continua; `ports` vira porta do contêiner mais um Service; `environment` vira ConfigMap ou Secret; `depends_on` não existe, e o serviço precisa aguentar o vizinho ainda fora; `restart` já é o comportamento normal. Confira nomes de campo com `kubectl explain`",
      },
      {
        id: "dv-servico-no-cluster--copias-e-quem-mantem",
        text: "O Deployment mantém o `bilhete` com três cópias iguais, sem nome próprio nem disco. Uma cópia só some por alguns segundos a cada troca de nó. Ponha `app` e `versao` como rótulos do modelo: o seletor não pode mudar depois, então `versao` fica fora dele",
      },
      {
        id: "dv-servico-no-cluster--endereco-que-nao-muda",
        text: "Cada cópia ganha um IP que morre com ela; o Service dá um nome fixo, `http://fila` no mesmo espaço e `http://fila.balsa` de outro, e reparte entre as prontas. Service sem cópia pronta recusa a conexão. O `aviso`, que só consome mensagens, não precisa de Service nenhum",
      },
      {
        id: "dv-servico-no-cluster--configuracao-que-muda",
        text: "ConfigMap como variável só é lido na partida; como arquivo montado, muda sozinho pouco depois. Atenção à mistura: no ensaio, mudei o valor, uma cópia reiniciou por outro motivo e ficou com a configuração nova enquanto as outras seguiam com a antiga. Mude o nome do ConfigMap a cada versão, e a troca vira publicação",
      },
      {
        id: "dv-servico-no-cluster--tres-sinais-tres-perguntas",
        text: "Três perguntas: já terminou de subir (`startupProbe`)? pode receber pedidos agora (`readinessProbe`)? travou e só reiniciando resolve (`livenessProbe`)? A primeira dá tempo a quem demora; a segunda tira da lista sem matar; a terceira mata. Na dúvida, comece sem a terceira",
      },
      {
        id: "dv-servico-no-cluster--vizinho-fora-do-sinal",
        text: "Nenhum sinal de vida consulta banco ou vizinho. No ensaio, o sinal do `bilhete` perguntava à `fila`; parei a `fila`, e as três cópias boas do `bilhete` passaram a ser reiniciadas em círculo. No de prontidão, só inclua a dependência sem a qual a cópia não serve para nada, porque ela tira todas da lista de uma vez",
      },
      {
        id: "dv-servico-no-cluster--tarefa-unica-e-com-horario",
        text: "Job roda até terminar; CronJob cria um Job por horário. Decida quatro campos: `concurrencyPolicy: Forbid`, para não sobrepor; `activeDeadlineSeconds`, para não ficar preso; `backoffLimit`, para não insistir sem fim; `timeZone`. O padrão permite duas ao mesmo tempo, e a tarefa precisa aguentar rodar de novo",
      },
      {
        id: "dv-servico-no-cluster--conteiner-auxiliar",
        text: "O contêiner auxiliar divide rede e volume com o principal na mesma cópia: serve para enviar registro ou renovar certificado. Declarado em `initContainers` com `restartPolicy: Always`, sobe antes e fica. Se ele precisa de escala ou dono próprios, é outro serviço",
      },
      {
        id: "dv-servico-no-cluster--espaco-aplicar-comparar",
        text: "O espaço de nomes separa equipes e regras, mas sozinho não fecha a rede (fase 8). Rode `kubectl diff -f` antes de `kubectl apply -f`, e fixe o espaço no arquivo. `kubectl delete namespace` leva tudo o que há dentro, inclusive disco; confira o contexto antes de cada comando que apaga",
      },
    ],
    tools: [
      "`kubectl apply`, `diff`, `explain` e `rollout status`",
      "kind, com `kind load docker-image` para levar a imagem local",
      "ConfigMap, Service, Deployment, Job e CronJob",
      "Um contêiner de teste com `wget`, para perguntar de dentro do cluster",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: Deployment",
        url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: Service",
        url: "https://kubernetes.io/docs/concepts/services-networking/service/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: sinais de saúde",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/probes/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: ConfigMap e quando ele é relido",
        url: "https://kubernetes.io/docs/concepts/configuration/configmap/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: tarefa com horário",
        url: "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Traduza você o primeiro serviço do Compose, linha por linha, e peça à IA a tradução do segundo. Compare o que ela acrescentou sem você pedir: sinal de vida que consulta dependência e etiqueta `latest` são os enxertos mais caros. Cada campo que ela incluir precisa responder que defeito evita.",
      prompt:
        "Revise estes manifestos como quem vai atender a primeira falha deles.\n\nO serviço: [o que faz, de quem depende, quanto demora para subir, o que acontece com um pedido no meio de uma parada]\nTrecho do Compose de onde ele veio:\n[cole]\nManifestos:\n[cole, sem segredo]\n\nSimule no papel, um por vez, e diga o que quem usa percebe:\n1. a dependência [nome] fica cinco minutos fora;\n2. alguém muda um valor do ConfigMap;\n3. o programa trava sem morrer;\n4. uma máquina é desligada;\n5. a tarefa com horário demora mais que o intervalo.\n\nPara cada situação: qual campo decide o comportamento, se ele está presente e o que eu veria em `kubectl get pod`. Depois proponha a menor mudança que melhora a pior das cinco.\nNão acrescente recurso que eu não citei. Se faltar informação, faça a pergunta em vez de supor. Memória, permissão e rede ficam para outra conversa.",
    },
    challenge:
      "Leve `bilhete`, `fila`, `embarque` e `aviso` para um cluster kind, com um deles sem Service e uma tarefa que roda a cada poucos minutos. Prove de dentro do cluster que cada um acha o vizinho pelo nome. Depois provoque e registre quatro falhas: mude a configuração e mostre cópias com valores diferentes; pare a `fila` e mostre que ninguém reinicia por causa dela; troque a imagem por uma que não existe e mostre que as antigas seguem atendendo; faça a tarefa durar mais que o intervalo. Entregue os manifestos, um comando que cria tudo do zero e a tabela das quatro falhas com o campo que decidiu cada uma.",
    mastery: [
      "Explica a função de cada campo que escreveu, sem sobrar nenhum.",
      "Mostra uma dependência fora do ar sem reinício em cadeia.",
      "Faz a mudança de configuração virar uma publicação que dá para voltar.",
      "Decide o que acontece quando a tarefa com horário atrasa.",
    ],
    selfCheck: [
      {
        question: "A `fila` caiu por dez minutos. O `bilhete` deve aparecer como não pronto?",
        answer:
          "Depende do que ele ainda faz sem ela. Se vende passagem e só não mostra o lugar na espera, continue pronto e responda com a parte que funciona. Se nada serve, sair da lista troca um erro lento por uma recusa rápida, em todas as cópias ao mesmo tempo. O que não pode é reiniciar: isso não conserta a `fila` e ainda soma o tempo de subir.",
      },
      {
        question: "Mudei o ConfigMap e apliquei. Por que o serviço não mudou?",
        answer:
          "Porque a variável de ambiente é lida quando o contêiner nasce, e nada mandou nascer outro. Reiniciar resolve hoje, mas deixa cópias diferentes durante a troca e nenhuma versão anterior para voltar. Um ConfigMap com nome novo por versão muda o modelo da cópia, o Deployment troca aos poucos e a volta passa a funcionar.",
      },
      {
        question: "Três cópias garantem que o serviço não cai?",
        answer:
          "Garantem contra a morte de uma. As três podem estar no mesmo nó, usar a mesma configuração errada e depender do mesmo banco. Espalhar, reservar espaço e definir o mínimo durante manutenção são assunto da fase 8. Escreva contra o que as suas cópias protegem; a frase costuma sair mais curta do que se esperava.",
      },
    ],
  }),
  defineTopic("dv-entrada-do-trafego", {
    summary:
      "Receber o pedido de fora com a Gateway API: três papéis separados, rota por nome e caminho, certificado renovado sozinho e a prova de que uma equipe não toma a rota da outra.",
    why: "Todo mundo quer uma rota, e a entrada é uma só. Se qualquer equipe a edita, um erro de digitação derruba as quatro. Se só uma pessoa edita, vira fila. A Gateway API divide a permissão: a plataforma abre a porta, a equipe dona do serviço pendura a rota. Mal configurada, a divisão some sem aviso: no ensaio, outro espaço de nomes tomou parte do endereço da venda com dez linhas de arquivo.",
    subtopics: [
      {
        id: "dv-entrada-do-trafego--caminho-do-pedido",
        text: "O caminho: nome no DNS, balanceador de fora, programa da entrada dentro do cluster, cópia pronta. A entrada lê os objetos, escolhe pelo nome e pelo caminho e manda direto à cópia. Quando falha, pergunte em qual das quatro paradas o pedido morreu: 404 costuma ser rota que não casou; 503, ninguém pronto atrás",
      },
      {
        id: "dv-entrada-do-trafego--tres-papeis",
        text: "Três objetos, três donos. GatewayClass: quem fornece o programa da entrada, como o Envoy Gateway. Gateway: a plataforma abre porta, nome e certificado. HTTPRoute: a equipe liga nome e caminho ao próprio serviço. Dê a cada equipe permissão só sobre as rotas do espaço dela",
      },
      {
        id: "dv-entrada-do-trafego--rota-por-nome-e-caminho",
        text: "A rota casa por nome e caminho, e vence o caminho mais específico, não o mais antigo. O peso reparte pedidos entre dois serviços: 9 e 1 deram exatamente 180 e 20 em duzentos pedidos do ensaio. É a base da publicação aos poucos da fase 10",
      },
      {
        id: "dv-entrada-do-trafego--quem-pode-pendurar",
        text: "Com `allowedRoutes` em `All`, criei em outro espaço uma rota para o mesmo nome e um caminho mais longo: ela levou os pedidos. Troque por `Selector` com `kubernetes.io/metadata.name`, rótulo que o cluster põe em cada espaço de nomes e ninguém troca, e fixe `hostname` na porta. A rota estranha passou a mostrar `NotAllowedByListeners`",
      },
      {
        id: "dv-entrada-do-trafego--o-que-fica-aberto",
        text: "O que fica aberto: com um rótulo inventado, quem edita espaço de nomes entra de novo; e duas equipes no mesmo espaço ainda disputam caminhos. Dê uma porta com nome próprio a cada equipe que não divide endereço. Para apontar a serviço de outro espaço, o dono dele precisa conceder um ReferenceGrant",
      },
      {
        id: "dv-entrada-do-trafego--certificado-que-se-renova",
        text: "O cert-manager lê a anotação do Gateway, pede o certificado, guarda num Secret e renova antes de vencer. Em casa, use um emissor autoassinado, que o navegador recusa com razão. Vigie a data de fora mesmo assim: renovação automática que parou só avisa quando vence",
      },
      {
        id: "dv-entrada-do-trafego--prazo-e-tamanho",
        text: "Dê prazo a todo pedido, com `timeouts.request` na rota, menor que a paciência de quem chama e maior que a do serviço atrás. Tamanho de envio e limite por pessoa dependem do programa da entrada, em objeto próprio dele; anote quais regras não são portáveis",
      },
      {
        id: "dv-entrada-do-trafego--ingress-congelada",
        text: "A API Ingress continua funcionando, mas está congelada: nada novo entra, e o projeto recomenda a Gateway API. O controlador Ingress NGINX foi aposentado em março de 2026 e não recebe mais correção, nem de segurança. Se você o tem no ar, a troca é prazo, não gosto. A API e o programa que a implementa têm vidas diferentes",
      },
      {
        id: "dv-entrada-do-trafego--migrar-e-testar-sem-dns",
        text: "Migre uma rota por vez, com as duas entradas no ar. Teste a nova sem mexer no DNS: `curl --resolve balsa.example:443:ENDERECO https://balsa.example/versao` usa o nome certo no endereço que você escolher. Só mude o DNS depois, com validade curta, e deixe a antiga de pé até o último pedido sumir",
      },
    ],
    tools: [
      "Gateway API com Envoy Gateway",
      "cert-manager",
      "`curl --resolve`",
      "`kubectl port-forward`, no lugar do balanceador que o kind não tem",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Gateway API: introdução",
        url: "https://gateway-api.sigs.k8s.io/docs/introduction/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: Gateway API",
        url: "https://kubernetes.io/docs/concepts/services-networking/gateway/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: aposentadoria do Ingress NGINX",
        url: "https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "cert-manager: certificado para Gateway",
        url: "https://cert-manager.io/docs/usage/gateway/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que ocupe o lugar de uma equipe vizinha mal-intencionada, com permissão só no espaço dela, e tente receber os seus pedidos. Em paralelo, cole o `status` das rotas, não só o `spec`: é ali que o controlador diz se aceitou. Exemplo antigo com Ingress vem fácil na resposta; peça a versão da API usada.",
      prompt:
        "Reveja a entrada deste cluster pensando em quem divide o mesmo endereço.\n\nGateways e portas:\n[cole]\nRotas de cada equipe, com o espaço de nomes:\n[cole]\nQuem pode criar rota, editar Gateway e mudar rótulo de espaço de nomes: [liste]\nNomes públicos e de quem é cada um: [liste]\n\nResponda em três partes.\nParte 1, disputa: existe pedido que casa com duas rotas? Quem vence e por qual regra? Mostre o pedido exato.\nParte 2, invasão: com permissão só no espaço [nome], que objeto eu criaria para receber pedidos de [caminho da venda]? O que hoje impede? Se nada impede, escreva a mudança mínima.\nParte 3, falha: para 404, 500 e 503, diga qual objeto e qual condição do `status` eu leio primeiro.\n\nNo fim, dê o teste com `curl --resolve` que prova cada afirmação sem tocar no DNS. Indique a versão da Gateway API em que cada campo existe e separe o que é do padrão do que é só do meu controlador.",
    },
    challenge:
      "Num cluster kind, instale o Envoy Gateway pela página oficial e abra uma porta com nome próprio para a balsa; sem balanceador no kind, chegue a ela com `kubectl port-forward`. Pendure `bilhete` e `embarque` em caminhos diferentes. Crie um segundo espaço de nomes, com permissão só nele, e tente roubar o caminho da venda; guarde a resposta antes e depois de fechar a porta por rótulo. Emita um certificado com o cert-manager, reparta 10% dos pedidos para uma segunda versão e conte duzentos. Reserve memória: com três nós, entrada e certificado, o conjunto passou de 2 GB aqui. Entregue os arquivos, a contagem, os dois testes do roubo e a lista do que ainda ficaria possível.",
    mastery: [
      "Diz quem é o dono de cada objeto da entrada e o que ele não consegue fazer.",
      "Prova que uma rota de outro espaço é recusada, com a condição do `status`.",
      "Testa rota e certificado antes de mudar o DNS.",
      "Planeja a saída do Ingress NGINX uma rota por vez, com volta.",
    ],
    selfCheck: [
      {
        question: "A rota foi criada, mas o endereço responde 404. Por onde começar?",
        answer:
          "Pelo `status` da rota. `Accepted` falso diz que o Gateway não a quis: espaço não permitido, nome que não casa com a porta. Aceita e com `ResolvedRefs` falso, o serviço atrás não existe ou é de outro espaço sem licença. Se ambos estão certos, compare nome e caminho do pedido com os da rota, inclusive a barra do final.",
      },
      {
        question: "Por que não deixar cada equipe com a própria entrada?",
        answer:
          "Dá, e às vezes é o certo: separa falha e permissão. O preço é um endereço, um certificado e um programa a mais para cuidar por equipe. Quando todas dividem o mesmo nome público, uma entrada com portas e rótulos bem fechados resolve. Decida pelo que não pode cair junto.",
      },
      {
        question: "O certificado renova sozinho. Ainda preciso de alarme?",
        answer:
          "Precisa. A renovação depende de emissor, DNS, permissão e do próprio cert-manager; qualquer um pode falhar calado por semanas. A sonda que olha de fora e lê a data do certificado apresentado não depende de nenhum deles. Avise com folga suficiente para resolver num dia útil.",
      },
    ],
  }),
  defineTopic("dv-manifestos-sem-copia", {
    summary:
      "Variar manifesto por ambiente sem copiar arquivo: base e diferença com Kustomize, pacote com valores e esquema no Helm, sempre lendo o resultado final antes de aplicar.",
    why: "Quatro serviços em três ambientes dão doze pastas de YAML quase iguais. Corrige-se um limite de memória em onze delas, e a décima segunda é a de produção. As ferramentas resolvem a cópia e trazem um risco próprio: o arquivo que você lê deixa de ser o que chega ao cluster. Uma letra trocada num nome pode não alterar nada, não avisar nada e terminar com sucesso.",
    subtopics: [
      {
        id: "dv-manifestos-sem-copia--o-que-varia",
        text: "Liste o que varia de verdade: quantidade de cópias, imagem, nome público, limites, configuração. O resto fica na base. Se a lista passa de dez itens, ou os ambientes são diferentes demais, ou falta decidir o padrão da casa",
      },
      {
        id: "dv-manifestos-sem-copia--base-e-diferenca",
        text: "Kustomize não usa modelo com marcações: a base é YAML comum, e cada ambiente diz o que troca (`replicas`, `images`, `patches`). `kubectl diff -k producao` mostra a mudança contra o cluster, e `kubectl apply -k producao` aplica",
      },
      {
        id: "dv-manifestos-sem-copia--nome-que-muda-com-o-conteudo",
        text: "O `configMapGenerator` cria um ConfigMap com um pedaço do resumo no nome. Mudou o valor, mudou o nome, mudou o modelo da cópia: o Deployment troca sozinho, e a volta encontra a configuração antiga guardada. É o conserto para as cópias com valores diferentes do tópico anterior",
      },
      {
        id: "dv-manifestos-sem-copia--remendo-que-nao-pega",
        text: "Remendo com alvo errado passa calado: escrevi `fiIa` com i maiúsculo no lugar do ele, e o Kustomize terminou com saída 0 sem aplicar nada. Confira no resultado o que você queria mudar, com uma regra no pipeline que lê o arquivo final",
      },
      {
        id: "dv-manifestos-sem-copia--pacote-com-valores",
        text: "O Helm junta modelo e valores num pacote com versão, instala com nome e guarda o histórico no cluster. Serve para o que muitos usam com poucas variações. Escreva pouco modelo: laço e condição dentro de YAML viram um programa difícil de ler e sem teste",
      },
      {
        id: "dv-manifestos-sem-copia--valor-sem-esquema",
        text: "Valor sem esquema quebra calado: `--set copia=5` não fez nada, porque o nome certo era `copias`. Com `values.schema.json` e `additionalProperties` em `false`, a instalação parou e disse qual nome não existia. É a mesma lição da configuração, na fase 5",
      },
      {
        id: "dv-manifestos-sem-copia--ver-antes-de-aplicar",
        text: "`helm template` e `kubectl kustomize` escrevem o resultado sem tocar no cluster. Guarde a diferença do resultado na revisão. O pacote de terceiro merece a leitura inteira antes: procure permissão no cluster todo, contêiner privilegiado, tarefa que roda na instalação e tipo próprio que ficará para trás",
      },
      {
        id: "dv-manifestos-sem-copia--quando-cada-um",
        text: "Kustomize para o que é seu e varia pouco; Helm para instalar o que é dos outros e para distribuir. Dá para juntar: gere o pacote, confira e aplique uma diferença por cima. Dois donos do mesmo campo é o que não dá certo",
      },
      {
        id: "dv-manifestos-sem-copia--helm-4-e-a-volta",
        text: "O Helm 3 recebe só correção de segurança, até fevereiro de 2027; na versão 4, `--rollback-on-failure` volta sozinho se a atualização falhar. A volta repõe manifesto, não dado nem tipo próprio. Os valores de cada instalação ficam num Secret, comprimidos e sem cifra: segredo passado por valor pode ser lido por quem lê Secrets ali",
      },
    ],
    tools: [
      "Kustomize, embutido no `kubectl`",
      "Helm 4, com `values.schema.json`",
      "`kubectl diff`",
      "Uma regra no pipeline que lê o resultado final",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: Kustomize",
        url: "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Helm: visão geral da versão 4",
        url: "https://helm.sh/docs/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Helm: pacotes, valores e esquema",
        url: "https://helm.sh/docs/topics/charts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Helm: boas práticas para quem escreve pacotes",
        url: "https://helm.sh/docs/chart_best_practices/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue à IA as doze pastas, ou três delas, e peça só a tabela do que difere. O desenho vem depois, com você decidindo o que é padrão. Quando ela devolver um remendo ou modelo, gere o resultado final e compare com o arquivo que estava no ar: a diferença precisa ser vazia antes de qualquer melhoria.",
      prompt:
        "Quero parar de copiar manifestos entre ambientes sem mudar nada do que está no ar.\n\nArquivos atuais de dois ambientes:\n[cole, sem segredo]\nQuem mais instala isto: [só nós, outras equipes, outras empresas]\nFerramenta em uso, se houver: [nenhuma, Kustomize, Helm e versão]\n\nEtapa 1: tabela com cada campo diferente, valor em cada ambiente e um palpite: escolha ou esquecimento. Espere minha resposta.\nEtapa 2: proponha base e diferenças em Kustomize, ou explique em três linhas por que Helm serve melhor aqui.\nEtapa 3: diga o comando que gera o resultado e a comparação que prova que ele é igual ao que já roda. Aponte campos que mudariam de nome ou obrigariam a recriar cópias.\nEtapa 4: três erros de digitação que esta estrutura deixaria passar com saída 0, e a conferência que pegaria cada um.\n\nNão use laço nem função auxiliar no modelo sem mostrar que a versão simples não resolve.",
    },
    challenge:
      "Pegue os manifestos dos quatro serviços e faça a base e três ambientes com Kustomize. Prove com `diff` que o resultado de produção é igual ao que existia antes da arrumação. Mude um valor de configuração e mostre a troca das cópias e a volta. Depois empacote um dos serviços com Helm, escreva o esquema dos valores e tente instalar com três nomes errados. Por último, baixe um pacote de terceiro, leia o resultado sem instalar e escreva o que ele pede de permissão. Entregue as pastas, as três recusas, a leitura do pacote e um erro de digitação que passou, com a conferência que você criou para ele.",
    mastery: [
      "Mostra o arquivo final de cada ambiente e aponta de onde veio cada diferença.",
      "Prova que a arrumação não mudou nada no cluster.",
      "Faz um valor com nome errado ser recusado antes de instalar.",
      "Lê um pacote de terceiro e diz que permissões ele pede.",
    ],
    selfCheck: [
      {
        question: "O pipeline ficou verde e a quantidade de cópias não mudou. O que aconteceu?",
        answer:
          "O mais provável é a diferença não ter encontrado o alvo: nome, tipo ou caminho com uma letra errada. O Kustomize aceita o remendo que não casa com nada, e o Helm aceita valor que nenhum modelo usa, se não houver esquema. Gere o resultado e procure o número. Depois transforme essa procura em conferência automática.",
      },
      {
        question: "Posso instalar um pacote conhecido direto, já que muita gente usa?",
        answer:
          "Leia antes o que ele cria. Um pacote honesto pode pedir permissão no cluster inteiro ou abrir um serviço para fora, porque foi feito para outro caso. Trave a versão, guarde os seus valores no repositório, gere o resultado e revise a diferença a cada atualização, igual a qualquer dependência.",
      },
      {
        question: "`helm rollback` desfaz tudo?",
        answer:
          "Desfaz os manifestos da versão anterior. Não desfaz o que os programas fizeram enquanto rodaram: coluna criada no banco, mensagem enviada, arquivo apagado. Tipos próprios do cluster também não voltam. Escreva ao lado do comando o que fica de fora, e ensaie com a versão que mexe no dado, que é a que dá trabalho.",
      },
    ],
  }),
];
