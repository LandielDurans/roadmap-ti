import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_08: Topic[] = [
  defineTopic("dv-espaco-para-todos", {
    summary:
      "Dividir as máquinas entre equipes: o que o pedido reserva, o que o limite corta, quantas cópias cabem de verdade, quem sai primeiro quando falta e como ajustar sem recriar.",
    why: "O cluster mostra a maior parte da máquina parada e recusa a cópia nova por falta de espaço. Parece defeito e não é: a conta dele é a do que foi reservado, não a do que é usado. Sem entender isso, uma equipe pede memória demais por medo, outra não pede nada e é a primeira a cair na véspera do feriado. A conta cabe num papel e evita as duas coisas.",
    subtopics: [
      {
        id: "dv-espaco-para-todos--reserva-e-corte",
        text: "O pedido (`requests`) reserva: o agendador soma pedidos e nunca olha o uso. O limite (`limits`) corta: passou da memória, o núcleo do sistema mata o processo com código 137 e `OOMKilled`; passou de CPU, ele espera a próxima fatia de tempo e fica lento, sem morrer",
      },
      {
        id: "dv-espaco-para-todos--quantas-copias-cabem",
        text: "Some o que o nó oferece em `allocatable`, tire o que o próprio cluster usa e divida. Num nó de 8 núcleos, cópias que pedem 3 cabem duas, e sobram 2 que não servem para ninguém. No ensaio com dois nós, de nove cópias, quatro subiram e cinco ficaram em `Pending`, com `Insufficient cpu`",
      },
      {
        id: "dv-espaco-para-todos--medir-antes-de-chutar",
        text: "Meça antes: `kubectl top pod` mostra o agora; o que decide é a semana inteira, com o pico dentro. Peça perto do uso comum alto e limite acima do pico medido. Um número copiado de outro serviço é chute com aparência de regra",
      },
      {
        id: "dv-espaco-para-todos--quem-sai-primeiro",
        text: "Quando falta memória no nó, quem usa acima do que pediu sai antes, e a prioridade desempata. As classes resumem isso: `Guaranteed` (pedido igual ao limite em tudo), `Burstable` e `BestEffort`, que não pediu nada e fica mais exposto. Escolha a classe pela importância do serviço",
      },
      {
        id: "dv-espaco-para-todos--cota-e-padrao-por-equipe",
        text: "A cota (`ResourceQuota`) limita o total do espaço de nomes, e então toda cópia precisa declarar os valores. No ensaio, a cota entrou e a quantidade ficou em 3 de 5, sem erro no `scale`: a recusa estava nos eventos do ReplicaSet. Ponha junto um `LimitRange`, que dá um padrão a quem esqueceu",
      },
      {
        id: "dv-espaco-para-todos--prioridade-e-abuso",
        text: "Prioridade alta expulsa a baixa: uma cópia `venda` tomou o lugar de outra em segundos. Qualquer equipe que cria cópias pode escrever esse nome, então limite por cota quem usa cada prioridade. Reserve a alta para o que não pode esperar; se tudo é urgente, nada é",
      },
      {
        id: "dv-espaco-para-todos--espalhar-copias",
        text: "Três cópias no mesmo nó caem juntas, e o agendador não promete separá-las. `topologySpreadConstraints` pede a distribuição por nó ou por zona. Decida o que fazer quando não der: `DoNotSchedule` deixa cópia de fora, `ScheduleAnyway` aceita o acúmulo",
      },
      {
        id: "dv-espaco-para-todos--limite-de-cpu-em-discussao",
        text: "Memória pede limite sempre: ela não se devolve depressa. Limite de CPU divide opiniões: sem ele, o serviço aproveita a sobra e, na disputa, recebe na proporção do pedido; com ele, o comportamento fica previsível e pode haver lentidão com CPU livre. Escolha, escreva o motivo e meça a espera forçada",
      },
      {
        id: "dv-espaco-para-todos--ajustar-sem-recriar",
        text: "Dá para mudar os valores com a cópia de pé: `kubectl patch pod NOME --subresource resize` subiu um limite de 128 para 600 MB sem reinício. Vale para aquela cópia; ajuste também o Deployment, senão a próxima nasce pequena. Programa que lê o limite só na partida não aproveita o aumento",
      },
    ],
    tools: [
      "`kubectl top` e metrics-server",
      "`kubectl describe node`, na parte `Allocated resources`",
      "ResourceQuota, LimitRange e PriorityClass",
      "Planilha com a soma dos pedidos por nó",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: pedido e limite",
        url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: classes de qualidade",
        url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: cota por espaço de nomes",
        url: "https://kubernetes.io/docs/concepts/policy/resource-quotas/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: mudar CPU e memória sem recriar",
        url: "https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a soma dos pedidos à mão para um nó e peça à IA só a conferência da conta. Depois use-a para simular: um nó a menos, o dobro de cópias, uma equipe nova. Ela não sabe o uso real; se devolver um valor de memória sem que você tenha dado medida, é invenção.",
      prompt:
        "Confira a minha conta de espaço num cluster e ache o que esqueci.\n\nNós: [quantos, CPU e memória em `allocatable`]\nO que o próprio cluster reserva por nó: [cole de `Allocated resources`]\nServiços, um por linha: nome, cópias, pedido e limite de CPU e memória, uso comum, pico medido, período da medida:\n[cole]\nO que não pode cair junto: [liste]\n\n1. Refaça a soma por nó mostrando os números. Quantas cópias a mais do [serviço] cabem, e qual recurso acaba primeiro?\n2. Mostre a sobra que não serve para nenhuma cópia e como mudar isso sem comprar máquina.\n3. Tire um nó. O que fica sem lugar, e na ordem de quê?\n4. Aponte pedido muito acima do uso, pedido abaixo do uso e quem não declarou nada; diga o risco de cada caso para os vizinhos.\n5. Escreva a cota da equipe [nome] com folga de um serviço.\n\nUse só as medidas que dei. Onde faltar medida, escreva o comando que eu rodo e por quantos dias.",
    },
    challenge:
      "Num cluster kind com três nós, meça o uso dos quatro serviços e preencha pedidos e limites com motivo. Preveja no papel quantas cópias do `bilhete` cabem e confira. Atenção: no kind cada nó anuncia a máquina inteira, então exagere nos pedidos para a conta aparecer. Depois provoque quatro situações: memória estourada, cota atingida, prioridade que expulsa e ajuste sem reinício. Desligue antes a entrada e o cert-manager da fase 7. Entregue a planilha, a previsão contra o resultado e, para cada situação, o evento que a explica.",
    mastery: [
      "Calcula quantas cópias cabem e acerta o recurso que acaba primeiro.",
      "Prevê quem sai quando a memória do nó acaba.",
      "Encontra a recusa por cota no evento certo.",
      "Defende por escrito a escolha de pôr, ou não, limite de CPU.",
    ],
    selfCheck: [
      {
        question: "O nó mostra 20% de uso e a cópia não agenda. Por quê?",
        answer:
          "Porque a conta do agendador é a dos pedidos somados. Se os serviços reservaram quase tudo e usam pouco, o espaço está ocupado no papel. Veja `Allocated resources` do nó, compare com o uso medido e reduza os pedidos exagerados. Acrescentar máquina resolve hoje e mantém o desperdício.",
      },
      {
        question: "Um serviço morre com `OOMKilled` toda tarde. Aumento o limite?",
        answer:
          "Primeiro olhe a curva de memória. Se sobe e estabiliza num valor maior no pico, o limite está baixo e deve subir, junto com o pedido. Se sobe sem parar, há vazamento, e um limite maior só adia a hora. Nos dois casos, veja o que acontece com os pedidos no meio quando ele morre.",
      },
      {
        question: "Por que não declarar nada e deixar o cluster se virar?",
        answer:
          "Porque ele se vira contra você: quem não pediu é candidato a sair primeiro, e o agendador empilha cópias que parecem não pesar. Funciona enquanto sobra. No dia em que falta, o serviço sem pedido cai, e a causa está na decisão que ninguém escreveu meses antes.",
      },
    ],
  }),
  defineTopic("dv-cluster-cercado", {
    summary:
      "Fechar o cluster com gente trabalhando: uma conta por serviço, permissão mínima provada, tráfego negado por padrão, contêiner restrito e recusa na entrada, sempre avisando antes de barrar.",
    why: "Cluster recém-instalado deixa toda cópia falar com toda cópia, e cada equipe pega a permissão que fez o erro sumir. Fechar de uma vez derruba quem funciona; não fechar deixa o `aviso` invadido chegar ao banco das passagens. A cerca é posta em etapas, e a parte que vale é a prova: cada barreira ganha um teste que tenta passar por ela.",
    subtopics: [
      {
        id: "dv-cluster-cercado--conta-por-servico",
        text: "Uma conta de serviço para cada programa, e `automountServiceAccountToken: false` em quem não fala com a API. Por padrão, toda cópia recebe em `/var/run/secrets` a chave da conta `default`: sem permissão extra ela vale pouco, mas basta alguém dar poder à `default` para dar a todos",
      },
      {
        id: "dv-cluster-cercado--permissao-em-voz-alta",
        text: "Leia a permissão em voz alta: “a esteira pode alterar Deployments no espaço balsa”. Asterisco, `escalate`, `bind`, `impersonate` e criar RoleBinding pedem conversa. Prefira Role, que vale num espaço, a ClusterRole ligada no cluster todo",
      },
      {
        id: "dv-cluster-cercado--provar-o-que-nao-pode",
        text: "Prove com `kubectl auth can-i get secrets --as=system:serviceaccount:balsa:esteira`. Mas o “não” engana: no ensaio, essa conta não lia Secrets e podia criar Deployment; criou um que montava o Secret e leu o valor no registro. Quem cria cópias num espaço lê todos os segredos dele e age com qualquer conta de serviço que more ali; conta poderosa mora em outro espaço",
      },
      {
        id: "dv-cluster-cercado--negar-por-padrao",
        text: "Rede fechada por padrão: uma regra com `podSelector: {}` e `policyTypes: [Ingress, Egress]` nega entrada e saída do espaço inteiro. Sem `policyTypes`, ela fecha só a entrada, e a saída segue livre sem avisar. O DNS é o primeiro a quebrar: libere a porta 53, em UDP e TCP, só para as cópias dele, no espaço `kube-system`. A peça de rede do cluster pode ignorar a regra, então teste os dois sentidos",
      },
      {
        id: "dv-cluster-cercado--uma-ligacao-por-vez",
        text: "Escreva as ligações antes e aplique tudo de uma vez, com a que nega no mesmo arquivo: negar primeiro e abrir depois parou o `bilhete` no ensaio. Cada ligação tem dois lados, a entrada do `bilhete` e a saída de quem chama; com só um aberto, o pedido expira sem explicação. Faça a lista pelo que o tráfego mostra em uma semana, e fique com o que sobra: DNS aberto ainda deixa vazar dado aos poucos, e a regra comum não filtra por nome de site",
      },
      {
        id: "dv-cluster-cercado--tres-niveis-de-restricao",
        text: "Três níveis para contêiner: `privileged`, `baseline` e `restricted`. O rótulo no espaço de nomes escolhe, e `warn` mostra quem quebraria antes de `enforce`. `baseline` já barra a cópia que usa a rede do nó (`hostNetwork`) e escaparia da regra de rede. A recusa atinge a cópia, não o Deployment: ele aparece criado, com zero cópias, e o motivo está nos eventos",
      },
      {
        id: "dv-cluster-cercado--recusar-na-entrada",
        text: "ValidatingAdmissionPolicy recusa com uma expressão: sem dono, sem limite de memória, imagem de outro registro ou sem resumo. Assinatura ela não confere; para isso há um controlador próprio, como o do Sigstore. Diga o que acontece se ele cair: recusar tudo ou deixar passar",
      },
      {
        id: "dv-cluster-cercado--aviso-antes-e-a-porta-esquecida",
        text: "Ligue em `Warn` e `Audit`, conserte, depois `Deny`, e tente furar. Regra só para Deployments deixa entrar cópia solta, Job e `initContainers`. Olhando `pods` só na criação, `kubectl debug` e `kubectl set image` puseram um programa de fora dentro do `bilhete`. Cubra `pods` e `pods/ephemeralcontainers`, na criação e na alteração que troca ou acrescenta imagem (vigiar toda alteração prende Job antigo), e o volume do tipo `image`",
      },
      {
        id: "dv-cluster-cercado--o-que-ainda-passa",
        text: "Escreva junto da política o que ela ainda deixa passar: o que já existia, versão antiga da casa, comando trocado, rótulo `dono` tirado de uma cópia já criada e memória aumentada depois, que a cota segura",
      },
      {
        id: "dv-cluster-cercado--excecao-e-quem-mudou",
        text: "Exceção tem nome, motivo e data, num objeto ou rótulo que o pipeline cobra. E quem muda rótulo de espaço de nomes desliga a cerca, então essa permissão é da plataforma. Quem mudou o quê sai do registro de auditoria da API, que precisa ser ligado e guardado fora do cluster",
      },
    ],
    tools: [
      "`kubectl auth can-i`, com `--as` e `--list`",
      "NetworkPolicy",
      "Pod Security Admission, por rótulo",
      "ValidatingAdmissionPolicy",
      "policy-controller do Sigstore, para a assinatura",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: permissão por papel",
        url: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: boas práticas e caminhos de escalada",
        url: "https://kubernetes.io/docs/concepts/security/rbac-good-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: regras de rede",
        url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: níveis de segurança de Pod",
        url: "https://kubernetes.io/docs/concepts/security/pod-security-standards/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: política de admissão",
        url: "https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "kind: ligar um registro local",
        url: "https://kind.sigs.k8s.io/docs/user/local-registry/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Para cada barreira, peça à IA três formas de atravessá-la com a permissão que a pessoa já tem, e rode as três. Resposta que diz “está seguro” não serve; a que traz um manifesto para você aplicar, serve. Confira sempre a política contra Pod, Job, `initContainers`, `kubectl debug` e troca de imagem, onde o esquecimento mora.",
      prompt:
        "Tente atravessar a cerca do meu cluster de estudo, no papel, com manifestos que eu vou aplicar.\n\nPermissões da conta [nome]:\n[cole a saída de `kubectl auth can-i --list --as=...`]\nRegras de rede do espaço:\n[cole]\nNível de segurança nos rótulos dos espaços: [cole]\nPolítica de admissão:\n[cole]\n\nA meta do invasor é ler o Secret [nome] ou falar com o banco. Ele controla apenas essa conta.\nPara cada caminho:\n1. o manifesto mínimo e o comando;\n2. qual barreira devia pegar e por que pega, ou não;\n3. o conserto mais estreito;\n4. quem do time legítimo seria atrapalhado por esse conserto.\n\nInclua pelo menos: montar o segredo numa cópia, `initContainers`, contêiner de depuração, outro tipo de objeto que cria cópias, rótulo trocado e saída por DNS.\nSepare o que é documentado do que é suposição sobre a minha peça de rede. Não sugira ferramenta nova antes de esgotar o que o cluster já tem.",
    },
    challenge:
      "Feche o espaço da balsa sem parar ninguém. Deixe uma cópia, dentro do cluster, pedindo passagem a cada segundo e conte as falhas durante todo o trabalho; por `kubectl port-forward`, o pedido escapa das regras de rede e nunca falha. Em ordem: conta por serviço, permissão mínima da esteira, ligações liberadas e rede negada no mesmo `apply`, nível de contêiner em aviso e depois em recusa, e política que exige dono, limite e resumo. Para cada barreira, escreva um teste que deve falhar e tente dois desvios. Entregue os manifestos, a tabela “tentativa, esperado, aconteceu”, a contagem de falhas e uma lista honesta do que ainda passa. Imagem levada com `kind load` não tem resumo no nó; ligue o registro local ao kind para citar pelo resumo.",
    mastery: [
      "Lê uma permissão em voz alta e diz o que ela permite por tabela.",
      "Fecha a rede e abre só o necessário, com a prova dos dois lados.",
      "Mostra um desvio que a primeira versão da política não pegou.",
      "Liga cada barreira em modo de aviso e mede quem quebraria.",
    ],
    selfCheck: [
      {
        question: "`can-i get secrets` respondeu “no”. O segredo está protegido daquela conta?",
        answer:
          "Só da leitura direta. Se ela pode criar ou alterar qualquer objeto que gera cópias naquele espaço, monta o Secret num contêiner e lê por dentro. Por isso o limite de verdade é o espaço de nomes: segredos de sensibilidade diferente moram em espaços diferentes, e a política confere quem pode montar o quê.",
      },
      {
        question: "Apliquei a regra que nega tudo e nada mudou. Por quê?",
        answer:
          "Provavelmente a peça de rede do cluster não aplica NetworkPolicy: a API aceita o objeto do mesmo jeito. Teste com um pedido entre duas cópias, antes e depois. Se só a saída continua aberta, falta `Egress` em `policyTypes`. Outra causa é o espaço de nomes errado, porque a regra só vale onde foi criada. Uma regra nunca testada não conta como barreira.",
      },
      {
        question: "A política exige imagem assinada. Isso impede imagem com falha conhecida?",
        answer:
          "Não. Impede imagem que não veio do pipeline. A falha conhecida é assunto do inventário, e a versão antiga assinada continua entrando. Combine as duas: na entrada, origem e resumo permitido; de hora em hora, a lista do que está rodando contra os avisos novos.",
      },
    ],
  }),
  defineTopic("dv-dado-no-cluster", {
    summary:
      "Entender o disco que acompanha a cópia, o que acontece quando o nó some, o que um operador de banco faz por você e quais perguntas decidem deixar o banco fora do cluster.",
    why: "Serviço sem estado morre e renasce sem história. Banco, não: a cópia nova precisa do disco da antiga, no lugar certo, sem duas escrevendo ao mesmo tempo. O cluster ajuda com nome e disco fixos, e um operador ajuda com o resto. Mesmo assim, uma linha de `delete` pode levar o dado junto, porque apagar o objeto e apagar o disco andam mais ligados do que parece.",
    subtopics: [
      {
        id: "dv-dado-no-cluster--disco-que-acompanha",
        text: "Três objetos: a cópia pede (PersistentVolumeClaim), a classe de armazenamento cria, e o disco (PersistentVolume) existe. O pedido sobrevive à cópia: apaguei a segunda do conjunto, ela voltou com o mesmo nome e o arquivo que eu tinha escrito estava lá",
      },
      {
        id: "dv-dado-no-cluster--nome-e-ordem",
        text: "StatefulSet dá nome e ordem: `banco-0`, `banco-1`, cada um com o seu disco e um endereço próprio, desde que exista um Service sem IP (`clusterIP: None`). Sobem em sequência e descem ao contrário. Ele não sabe nada de líder, cópia de segurança nem réplica",
      },
      {
        id: "dv-dado-no-cluster--quando-o-no-some",
        text: "O disco pode estar preso ao nó. Com armazenamento local, parei o nó e a cópia ficou em `Pending`, com `didn't match PersistentVolume's node affinity`. Com disco de rede, ela muda de lugar depois de o cluster ter certeza de que a antiga parou; esse tempo é de propósito, para não haver duas escrevendo",
      },
      {
        id: "dv-dado-no-cluster--operador-que-cuida",
        text: "Um operador de banco observa e age: cria réplicas, troca o líder, faz cópia e restaura. No ensaio com CloudNativePG 1.31 e duas instâncias, matei o líder e a escrita voltou em cerca de três segundos. Você passa a cuidar do operador também: versão, permissão e o que ele faz quando está parado",
      },
      {
        id: "dv-dado-no-cluster--o-que-a-troca-pode-perder",
        text: "Troca de líder rápida não quer dizer sem perda: com réplica assíncrona, a última venda confirmada pode não ter chegado à outra. O próprio operador avisou isso ao criar o cluster. Réplica síncrona troca essa perda por escrita mais lenta, e por escrita parada quando a réplica some",
      },
      {
        id: "dv-dado-no-cluster--dentro-ou-fora",
        text: "Perguntas para decidir: quem cuida de banco aqui? o disco é local ou de rede? já restaurou uma cópia? quantos bancos são? existe serviço gerenciado aceitável? Um banco importante e ninguém para cuidar aponta para fora. Muitos bancos pequenos e uma equipe que conhece o operador apontam para dentro",
      },
      {
        id: "dv-dado-no-cluster--expandir-disco",
        text: "Expandir só funciona se a classe permite (`allowVolumeExpansion`), e diminuir não existe. A classe padrão do kind não permite. Descubra antes de encher: banco com disco cheio para de escrever, e o conserto às pressas é o pior momento para ler essa página",
      },
      {
        id: "dv-dado-no-cluster--copia-que-sai",
        text: "Cópia que mora no mesmo cluster não é cópia. Mande para fora, com outra credencial, que grava e não apaga. O Velero guarda objetos e discos do cluster; para o banco, a cópia feita pela ferramenta dele é que garante um dado coerente. Só conta a que você já restaurou",
      },
      {
        id: "dv-dado-no-cluster--apagar-sem-querer",
        text: "A regra de recuperação decide: com `Delete`, comum como padrão, apagar o pedido apaga o disco; com `Retain`, ele fica em `Released` e recusa pedido novo. Para reaver, crie um pedido com o nome do disco em `volumeName` e só então apague o `claimRef` dele: solto antes, um pedido vizinho o levou no ensaio. Apagar o StatefulSet mantém os pedidos, mas apagar o objeto do operador levou os discos juntos. Ligue `Retain` no que importa e tire de quase todos a permissão de apagar pedidos de disco",
      },
    ],
    tools: [
      "StatefulSet, PersistentVolumeClaim e StorageClass",
      "CloudNativePG, num cluster de estudo",
      "Velero, para objetos e discos",
      "`kubectl get pv`, para ler a regra de recuperação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: StatefulSet",
        url: "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: discos persistentes",
        url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CloudNativePG: documentação",
        url: "https://cloudnative-pg.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Velero: cópia e volta do cluster",
        url: "https://velero.io/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva à IA quem cuida do banco e o que já deu errado, e peça a defesa de deixar fora. Se você discordar, tem de responder ao argumento, não ao entusiasmo. Em comando que toca disco, peça o que ele apaga e confira na documentação da sua classe de armazenamento; ali a resposta genérica erra.",
      prompt:
        "Preciso decidir se o PostgreSQL dos serviços fica dentro do Kubernetes. Faça o papel de quem já perdeu dado e quer evitar que eu repita.\n\nTamanho do banco e escrita por minuto: [preencha]\nQuanto dado podemos perder e quanto tempo parados: [minutos]\nQuem cuida de banco hoje: [quem, com que experiência]\nClasse de armazenamento: [cole `kubectl get storageclass`]\nÚltima restauração feita de verdade: [data, quanto levou, ou nunca]\nAlternativas possíveis: [servidor próprio, serviço gerenciado, nenhum]\n\n1. Faça até cinco perguntas cujas respostas mudariam a decisão. Espere.\n2. Conte, minuto a minuto, o que acontece se o nó do líder desligar, em cada alternativa.\n3. Liste os comandos comuns que apagariam o disco aqui, e a barreira para cada um.\n4. Dê a recomendação em dez linhas, com o que me faria mudar de ideia.\n5. Escreva o ensaio de restauração que eu faço neste mês, com critério de aprovado.\n\nNão prometa ausência de perda sem dizer que configuração a garante e o que ela custa.",
    },
    challenge:
      "Num cluster kind de três nós, com a entrada e os serviços desligados, crie um StatefulSet de dois, escreva em cada disco e mostre o que volta depois de apagar a cópia e depois de impedir o nó dela. Instale o CloudNativePG, crie um banco com duas instâncias, deixe um programa gravando um número por segundo e mate o líder: conte segundos sem gravar e números que sumiram. Depois mude a regra de um disco para `Retain`, apague o banco e recupere o arquivo. Entregue as medidas, uma tabela “o que eu apaguei, o que sobrou” e uma página com a decisão para a empresa de balsas: dentro ou fora.",
    mastery: [
      "Prevê o que sobra depois de apagar cada objeto, e confere.",
      "Explica por que a cópia não muda de nó com disco local.",
      "Mede a troca de líder em segundos parados e em dado perdido.",
      "Decide dentro ou fora com cinco perguntas respondidas por escrito.",
    ],
    selfCheck: [
      {
        question: "O operador troca o líder em segundos. Ainda preciso de cópia de segurança?",
        answer:
          "Precisa, porque a réplica copia também o erro. Um `DELETE` sem `WHERE` chega à outra instância em instantes, e as duas ficam erradas juntas. A troca protege da máquina que morre; a cópia fora do cluster, com volta a um instante, protege da pessoa, do programa e do cluster inteiro perdido.",
      },
      {
        question:
          "A cópia está em `Pending` desde que o nó caiu. Apago o pedido de disco para destravar?",
        answer:
          "Não. Isso costuma destravar criando um disco vazio, e pode apagar o antigo se a regra for `Delete`. Descubra primeiro onde está o disco e se o nó volta. Se é local e o nó morreu de vez, o caminho é a réplica ou a cópia de segurança. Mude a regra para `Retain` antes de qualquer tentativa.",
      },
      {
        question: "Por que o cluster demora para religar o disco em outro nó?",
        answer:
          "Porque o silêncio de um nó não prova que ele parou; pode ser só a rede. Se duas cópias escreverem no mesmo disco, ele se corrompe. O cluster espera a confirmação, ou alguém que declare o nó fora. Encurtar esse tempo sem garantir que a máquina antiga está desligada troca minutos parados por risco de perder tudo.",
      },
    ],
  }),
  defineTopic("dv-atualizar-o-cluster", {
    summary:
      "Atualizar o cluster no calendário: uma versão por vez, objetos antigos achados antes, nó esvaziado com o mínimo de cópias respeitado e um critério claro para voltar.",
    why: "O Kubernetes solta algumas versões por ano e mantém cada uma por cerca de um ano. Quem adia acumula: três versões depois, a atualização virou projeto, com objetos que deixaram de existir e complementos que ninguém sabe se combinam. Em etapas pequenas, com um serviço respondendo e alguém contando falhas, vira rotina de uma tarde.",
    subtopics: [
      {
        id: "dv-atualizar-o-cluster--calendario-e-suporte",
        text: "Leia o calendário na página oficial de versões: cada uma tem data de fim de suporte. Em 28/12/2026 estavam mantidas 1.36, 1.37 e 1.38, e a 1.35 ia até 28/2/2027. Marque a atualização com folga de dois meses do fim, e nunca na semana do feriado",
      },
      {
        id: "dv-atualizar-o-cluster--uma-por-vez",
        text: "O controle sobe uma versão por vez, sem pular. O kubelet do nó pode ficar até três atrás da API e nunca à frente dela. Isso permite subir o controle hoje e os nós ao longo da semana, com as duas versões convivendo",
      },
      {
        id: "dv-atualizar-o-cluster--objeto-que-vai-sumir",
        text: "Objeto com versão que vai sumir precisa ser achado antes. A API conta quem ainda pede: `kubectl get --raw /metrics`, procurando `apiserver_requested_deprecated_apis`. Procure também nos pacotes do Helm e nos arquivos do repositório, porque o que é aplicado uma vez por ano não aparece na conta",
      },
      {
        id: "dv-atualizar-o-cluster--complementos-na-lista",
        text: "Os complementos têm calendário próprio: rede, DNS, armazenamento, entrada, certificado, operadores. Faça uma tabela com versão instalada, versão que aceita o próximo Kubernetes e link da página que afirma isso. Um só que não combina segura o plano inteiro",
      },
      {
        id: "dv-atualizar-o-cluster--esvaziar-um-no",
        text: "`kubectl cordon` impede novas cópias; `kubectl drain` tira as que estão lá, respeitando o mínimo combinado. Cópia sem dono e dado em disco temporário somem, e o comando pede confirmação por opção. Depois de `uncordon`, as cópias não voltam sozinhas: no ensaio, as três ficaram no mesmo nó",
      },
      {
        id: "dv-atualizar-o-cluster--orcamento-que-trava",
        text: "O orçamento de interrupção (`PodDisruptionBudget`) diz quantas podem faltar. Com duas cópias e mínimo de duas, o esvaziamento esperou até o prazo acabar: `ALLOWED DISRUPTIONS` era 0. Tenha sempre uma cópia a mais que o mínimo. Ele não protege contra máquina que queima",
      },
      {
        id: "dv-atualizar-o-cluster--a-ordem",
        text: "A ordem: ler as notas da versão, ensaiar num cluster parecido, copiar o etcd, subir o controle, conferir, nós um a um, complementos, conferir de novo. Entre um nó e outro, espere os serviços ficarem prontos e olhe a taxa de falha; pressa aqui soma dois problemas",
      },
      {
        id: "dv-atualizar-o-cluster--cluster-novo-ao-lado",
        text: "O outro caminho é criar um cluster novo ao lado e passar o tráfego aos poucos. Custa o dobro por alguns dias e pede que tudo venha do Git. Em troca, pula versões, ensaia a retomada do zero e volta mudando a entrada. O que tem dado dentro não atravessa sozinho",
      },
      {
        id: "dv-atualizar-o-cluster--como-voltar",
        text: "O controle não volta de versão por comando comum: o caminho é restaurar a cópia do etcd, ou o cluster antigo, se ainda existe. O nó volta: troque por um com a versão anterior. Decida antes, por escrito, em que ponto não se volta mais e quem fala “segue”",
      },
    ],
    tools: [
      "`kubectl cordon`, `drain` e `uncordon`",
      "PodDisruptionBudget",
      "Notas de versão e página de distância entre versões",
      "kind com a versão nova, como ensaio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: distância permitida entre versões",
        url: "https://kubernetes.io/releases/version-skew-policy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: versões mantidas e datas",
        url: "https://kubernetes.io/releases/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: esvaziar um nó com segurança",
        url: "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: objetos que mudam ou somem por versão",
        url: "https://kubernetes.io/docs/reference/using-api/deprecation-guide/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não pergunte à IA quais versões combinam: ela responde com datas velhas e tom de certeza. Cole as notas oficiais e a sua tabela de complementos e peça o que nelas afeta os seus objetos. O roteiro de parada e de volta é bom assunto para ela criticar, linha por linha.",
      prompt:
        "Critique o meu plano para subir o cluster da versão [de] para a [para]. Use apenas o texto que eu colar; não complete com o que você lembra sobre versões.\n\nNotas da versão, trechos que marquei:\n[cole]\nTabela de complementos: nome, versão instalada, versão compatível, endereço da página que diz isso:\n[cole]\nObjetos antigos encontrados, e como procurei:\n[cole]\nServiços com cópias, mínimo durante manutenção e tempo para subir:\n[cole]\nMeu roteiro, com horário:\n[cole]\n\nQuero:\n1. O passo em que uma falha deixa o cluster pela metade, e o que funciona nesse estado.\n2. Complemento ou objeto sem fonte colada. Marque “sem prova”, não adivinhe.\n3. Serviços cujo mínimo impede esvaziar um nó, com a conta.\n4. Quanto dura o esvaziamento de todos os nós, no pior caso, pela tabela.\n5. Três critérios de parada que dá para medir, e quem decide.\n6. O ponto depois do qual não existe volta simples.",
    },
    challenge:
      "Crie um cluster kind de três nós com uma versão anterior à mais nova que o seu kind oferece, publique `bilhete` e `fila` com orçamento de interrupção e deixe um programa pedindo a cada segundo, de fora: um contêiner na rede `kind`, contra um Service do tipo `NodePort` (a mesma porta em todos os nós), pelo endereço do nó de controle. `kubectl port-forward` prende numa cópia só e conta falha que ninguém teve; uma cópia solta trava o próprio esvaziamento. Esvazie um nó com o orçamento impossível, leia a mensagem, conserte e repita. Conte as falhas. Depois atualize pelo caminho do cluster ao lado: crie outro com a versão seguinte do Kubernetes na imagem do nó, publique tudo a partir dos arquivos e aponte o programa para ele. Um cluster por vez pede cerca de 1 GB; os dois juntos, o dobro. Entregue a tabela de complementos com as páginas que você leu, as falhas contadas nos dois caminhos e o roteiro final com o ponto sem volta.",
    mastery: [
      "Diz a versão mais antiga que um nó pode ter para o controle atual, e onde conferiu.",
      "Esvazia um nó com os serviços atendendo e mostra a contagem.",
      "Acha um objeto com versão antiga antes de a atualização achar.",
      "Escreve o ponto sem volta e quem decide passar dele.",
    ],
    selfCheck: [
      {
        question: "O esvaziamento está parado há dez minutos. Forço?",
        answer:
          "Veja primeiro quem segura: `kubectl get pdb` mostra quantas interrupções são permitidas. Zero quer dizer que tirar mais uma quebraria o mínimo combinado. Suba uma cópia a mais ou descubra por que uma não está pronta. Forçar apaga a proteção justamente quando ela está trabalhando.",
      },
      {
        question: "Posso subir da 1.36 direto para a 1.38?",
        answer:
          "No lugar, não: o controle passa pela 1.37. Os nós podem esperar e subir depois, porque aceitam ficar até três versões atrás da API. Num cluster novo ao lado, sim, porque nada ali existia antes; o cuidado passa a ser se os seus objetos e complementos valem na 1.38.",
      },
      {
        question: "Por que ensaiar, se o fornecedor faz a atualização por nós?",
        answer:
          "Porque ele cuida da parte dele: o controle e, às vezes, os nós. O objeto antigo no seu repositório, o complemento que você instalou, o orçamento que trava e o serviço que perde pedidos ao ser trocado continuam seus. O ensaio responde a essas quatro coisas, e nenhuma aparece no painel do fornecedor.",
      },
    ],
  }),
  defineTopic("dv-investigar-no-cluster", {
    summary:
      "Ir do sintoma à causa no cluster sem reiniciar para ver se passa: desde quando, o que mudou, situação, eventos, registro da cópia anterior e ferramenta anexada sem mexer na imagem.",
    why: "Reiniciar resolve às vezes e apaga a prova sempre. Os eventos somem em cerca de uma hora, o registro da cópia morta some com ela, e o defeito volta na sexta. Investigar bem no cluster é seguir uma ordem curta e saber em qual objeto cada peça deixa o recado. O mais traiçoeiro é o defeito que esconde outro: você conserta o primeiro e o sintoma continua igual.",
    subtopics: [
      {
        id: "dv-investigar-no-cluster--do-geral-ao-particular",
        text: "Do geral ao particular: quem está ruim, uma cópia ou todas? um nó ou vários? desde que minuto? o que mudou nessa hora? `kubectl get pod -o wide` e `kubectl rollout history` respondem metade. Só então desça para uma cópia",
      },
      {
        id: "dv-investigar-no-cluster--situacao-eventos-registro",
        text: "Três leituras na ordem: a situação do objeto (condição com motivo e hora), os eventos dele e o registro do programa. `kubectl events --for pod/NOME` filtra. Para quem morreu, `kubectl logs --previous` mostra só a última morte, e pode já não estar lá",
      },
      {
        id: "dv-investigar-no-cluster--nao-agendou",
        text: "`Pending` sem nó: o agendador explica no evento, somando os motivos por nó: falta CPU, rótulo que não casa, disco preso a outro. Leia todos, porque um nó pode ter motivo diferente do outro. Se não há evento nenhum, desconfie da cota e olhe o ReplicaSet",
      },
      {
        id: "dv-investigar-no-cluster--nao-baixou-nem-montou",
        text: "`ImagePullBackOff`: nome, etiqueta, permissão no registro ou rede, nesta ordem. `CreateContainerConfigError`: falta um ConfigMap ou Secret citado, e o evento diz qual. Os dois são problema de quem publicou, não do programa, que nem começou",
      },
      {
        id: "dv-investigar-no-cluster--nao-ficou-pronto",
        text: "`Running` com `0/1`: o programa vive e a conferência recusa. Porta errada, caminho errado ou dependência fora. Pergunte você mesmo, de dentro da cópia, o que a conferência pergunta. Se a conferência de vida também recusa, ele entra em círculo de reinício e parece outro defeito",
      },
      {
        id: "dv-investigar-no-cluster--morreu-e-por-que",
        text: "Morreu: o código diz muito. 137 com `OOMKilled` é memória; 137 sem isso é alguém que matou, como a conferência de vida ou o prazo de parada; 1 costuma ser erro do próprio programa, na última linha do registro. `CrashLoopBackOff` não é causa, é a espera entre tentativas",
      },
      {
        id: "dv-investigar-no-cluster--endereco-sem-ninguem",
        text: "Serviço no ar e pedido recusado: veja quem está atrás com `kubectl get endpointslices -l kubernetes.io/service-name=bilhete`. Vazio quer dizer rótulo que não casa ou ninguém pronto. Cheio, com falha, aponta para porta trocada ou regra de rede; tente direto no IP de uma cópia",
      },
      {
        id: "dv-investigar-no-cluster--anexar-ferramenta",
        text: 'Imagem sem shell não se investiga com `exec`. `kubectl debug POD --image=busybox --target=bilhete` anexa um contêiner que enxerga os processos do outro, sem reiniciar nada. No espaço fechado em `restricted`, acrescente `--profile=restricted --custom=usuario.json`, com `{"securityContext":{"runAsUser":10001}}` no arquivo; se há política de imagem, leve a ferramenta ao registro da casa e cite o resumo. Ele fica registrado na cópia até ela morrer; poder criar isso é permissão para poucos',
      },
      {
        id: "dv-investigar-no-cluster--guardar-a-prova",
        text: "Antes de recriar, guarde: o objeto em YAML, os eventos, o registro atual e o anterior, a hora. Melhor ainda, troque o rótulo da cópia doente: ela sai do tráfego, o cluster repõe outra e você examina com calma. Registre cada sintoma novo no seu próprio quadro, com causa e prova",
      },
    ],
    tools: [
      "`kubectl get`, `describe`, `events` e `logs --previous`",
      "`kubectl debug`, com contêiner anexado",
      "`kubectl get endpointslices`",
      "Quadro próprio de sintoma, prova e causa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: solucionar problemas",
        url: "https://kubernetes.io/docs/tasks/debug/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: investigar uma cópia em execução",
        url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: investigar um Service",
        url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: comando de eventos",
        url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_events/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de colar qualquer saída, escreva a sua hipótese e o que a derrubaria. Peça à IA a próxima leitura, e não o conserto: “que comando separa estas duas causas?”. Assistente com acesso ao cluster só com conta de leitura; “reinicie para ver” é a sugestão que apaga o que você precisava.",
      prompt:
        "Estou investigando um serviço no Kubernetes e não quero reiniciar nada ainda.\n\nSintoma, nas palavras de quem reclamou: [cole]\nComeçou às: [hora]. Mudanças nas duas horas anteriores: [liste ou “não sei”]\n`kubectl get pod -o wide`:\n[cole]\nCondições, eventos e registro anterior da cópia que escolhi:\n[cole, sem dado pessoal nem segredo]\nMinha hipótese e o que a derrubaria: [escreva]\n\nConduza assim, um passo por mensagem:\n1. diga se os dados já derrubam a minha hipótese;\n2. proponha as duas causas mais prováveis que restam;\n3. me dê UM comando, só de leitura, que separa uma da outra, e o que cada resultado significa;\n4. espere a saída.\n\nSe em algum momento a explicação não cobrir todos os sintomas, diga “sobra isto” e considere um segundo defeito. Só fale em conserto depois que eu escrever “causa confirmada”, e então liste o que guardar antes de mexer.",
    },
    challenge:
      "Peça a alguém que plante oito defeitos nos quatro serviços, sem dizer quais, ou sorteie-os de um script lacrado: imagem inexistente, pedido de memória impossível, configuração ausente, porta trocada na conferência, rótulo que não casa, memória curta, regra de rede e variável obrigatória vazia. Dois devem se esconder atrás de outro, no mesmo serviço. Para cada um, anote sintoma, primeiro comando, prova, causa e minutos. Reiniciar ou recriar antes da causa vale zero. Entregue o quadro, a saída que provou cada caso e a ordem que você usaria da próxima vez.",
    mastery: [
      "Separa, em dois comandos, defeito de publicação de defeito do programa.",
      "Examina uma imagem sem shell sem reconstruí-la nem reiniciar a cópia.",
      "Percebe que sobrou um segundo defeito depois do primeiro conserto.",
      "Guarda a prova antes de recriar, com hora.",
    ],
    selfCheck: [
      {
        question: "Todas as cópias estão `Running` e `1/1`, e quem usa recebe erro. Onde olhar?",
        answer:
          "No caminho até elas. O Service tem alguém atrás? A porta de destino é a que o programa escuta? A rota da entrada foi aceita? Alguma regra de rede mudou? Pergunte primeiro de dentro da cópia, depois de outra cópia pelo nome, depois de fora: o ponto em que a resposta muda é onde está o defeito.",
      },
      {
        question: "Reiniciei e voltou a funcionar. Terminou?",
        answer:
          "O sintoma terminou, a causa não apareceu, e a prova pode ter ido embora. Se era urgente, foi uma boa decisão; registre a hora e o que você viu antes. Depois procure o que cresce com o tempo: memória, conexões, arquivo aberto, certificado perto do fim. Um defeito que some com reinício costuma marcar hora para voltar.",
      },
      {
        question: "`CrashLoopBackOff` há vinte minutos. O que esse nome diz?",
        answer:
          "Que o contêiner começa, morre, e o kubelet espera cada vez mais entre as tentativas. Ele não diz por que morre. A causa está no código de saída e no registro da tentativa anterior. E cuidado com a espera: depois do conserto, a próxima tentativa pode demorar minutos, e parece que o conserto não funcionou.",
      },
    ],
  }),
];
