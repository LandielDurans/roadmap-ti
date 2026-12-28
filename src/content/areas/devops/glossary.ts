import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "dv-g-alerta-por-ritmo",
    term: "Alerta por ritmo de consumo",
    expansion: "burn rate",
    definition:
      "Alarme que olha a velocidade com que o orçamento de erro acaba, e não um limite fixo. Ritmo 1 gasta tudo exatamente no fim do período; ritmo 14,4 leva 2% de um orçamento de 30 dias em uma hora e merece acordar alguém.",
    topicIds: ["dv-alerta-que-acorda"],
    seeAlso: ["dv-g-orcamento-de-erro"],
  },
  {
    id: "dv-g-analise-sem-culpa",
    term: "Análise sem culpa",
    expansion: "postmortem",
    definition:
      "Documento escrito depois da pane que procura as condições que a permitiram, e não quem errou. Fecha com poucas ações, cada uma com dono, data e um jeito de provar que foi feita.",
    topicIds: ["dv-analise-sem-culpa"],
    seeAlso: ["dv-g-incidente", "dv-g-linha-do-tempo"],
  },
  {
    id: "dv-g-argo-cd",
    term: "Argo CD",
    definition:
      "Controlador que compara o cluster com um repositório Git e corrige a diferença. Nele, `Synced` quer dizer igual ao arquivo e `Healthy`, objetos de pé; nenhum dos dois garante que a venda funciona.",
    topicIds: ["dv-entregar-por-git"],
    seeAlso: ["dv-g-entrega-por-git", "dv-g-reconciliacao"],
  },
  {
    id: "dv-g-assinatura-de-imagem",
    term: "Assinatura de imagem",
    definition:
      "Prova de quem publicou um conteúdo e de que ele não mudou depois. Não diz que o código é bom nem que a versão é recente, e só protege se a entrega exigir a identidade certa.",
    topicIds: ["dv-origem-provada"],
    seeAlso: ["dv-g-resumo", "dv-g-proveniencia"],
  },
  {
    id: "dv-g-bisect",
    term: "Bisect",
    expansion: "git bisect",
    definition:
      "Busca da mudança culpada cortando o histórico ao meio a cada prova. Sessenta mudanças pedem perto de seis testes; a saída 125 do roteiro avisa que aquela não dá para testar.",
    topicIds: ["dv-achar-o-que-mudou"],
    seeAlso: ["dv-g-git-revert"],
  },
  {
    id: "dv-g-cache-de-pipeline",
    term: "Cache de pipeline",
    definition:
      "Dependências guardadas entre execuções para não baixar tudo de novo. A chave nasce do arquivo de trava; chave larga demais devolve dependência velha e aprova o que não devia.",
    topicIds: ["dv-pipeline-rapido"],
    seeAlso: ["dv-g-caminho-mais-comprido"],
  },
  {
    id: "dv-g-camada",
    term: "Camada",
    definition:
      "Cada parte empilhada de uma imagem, criada por uma instrução. Apagar um arquivo na camada de cima só o esconde: ele continua na de baixo e em quem baixou.",
    topicIds: ["dv-imagem-enxuta"],
    seeAlso: ["dv-g-imagem", "dv-g-construcao-em-etapas"],
  },
  {
    id: "dv-g-caminho-mais-comprido",
    term: "Caminho mais comprido",
    definition:
      "Sequência de etapas que define o tempo total do pipeline. Só mexer nela reduz a espera; acelerar o que roda ao lado e termina antes não muda nada.",
    topicIds: ["dv-pipeline-rapido"],
    seeAlso: ["dv-g-pipeline"],
  },
  {
    id: "dv-g-caminho-pronto",
    term: "Caminho pronto",
    expansion: "golden path",
    definition:
      "Modelo mantido por uma equipe para criar serviço já com pipeline, painel, meta e dono. Funciona quando economiza dias de quem usa e quando sair dele é permitido e explicado.",
    topicIds: ["dv-caminho-pronto", "dv-plataforma-como-produto"],
    seeAlso: ["dv-g-catalogo"],
  },
  {
    id: "dv-g-canario",
    term: "Canário",
    expansion: "canary",
    definition:
      "Versão nova que recebe uma fatia pequena do tráfego enquanto os números dela são comparados com os da antiga, no mesmo horário. Sem pedidos suficientes, não prova nada.",
    topicIds: ["dv-canario-que-decide"],
    seeAlso: ["dv-g-inconclusivo", "dv-g-publicacao-gradual"],
  },
  {
    id: "dv-g-catalogo",
    term: "Catálogo de serviços",
    definition:
      "Lista do que existe, com dono, dependências, meta e roteiro de cada serviço, montada a partir de uma ficha guardada no próprio repositório. Desatualizada, engana na hora da pane.",
    topicIds: ["dv-caminho-pronto"],
    seeAlso: ["dv-g-caminho-pronto"],
  },
  {
    id: "dv-g-chave-de-liberacao",
    term: "Chave de liberação",
    expansion: "feature flag",
    definition:
      "Condição no código que liga uma novidade sem publicar de novo. Precisa de valor padrão para quando não puder ser lida, de dono e de data para sair.",
    topicIds: ["dv-publicar-nao-e-lancar", "dv-tronco-publicavel"],
    seeAlso: ["dv-g-canario"],
  },
  {
    id: "dv-g-cluster",
    term: "Cluster",
    definition:
      "Conjunto de máquinas tratado como uma só pelo Kubernetes. Você declara quantas cópias quer, e ele escolhe onde pôr; se o controle cair, o que já roda continua atendendo.",
    topicIds: ["dv-quando-usar-cluster", "dv-cluster-por-dentro"],
    seeAlso: ["dv-g-plano-de-controle", "dv-g-kubernetes"],
  },
  {
    id: "dv-g-codigo-de-saida",
    term: "Código de saída",
    definition:
      "Número que o comando deixa ao terminar, lido em `$?`. Zero é sucesso; os outros dizem ao próximo passo o que fazer, por exemplo separar “não publiquei” de “preciso de gente”.",
    topicIds: ["dv-terminal-para-operar", "dv-script-de-publicacao"],
    seeAlso: ["dv-g-ensaio"],
  },
  {
    id: "dv-g-cofre",
    term: "Cofre de segredos",
    expansion: "vault",
    definition:
      "Serviço que entrega segredo a quem prova identidade, por prazo curto, e anota cada leitura. Depois de reiniciar fica fechado até que as partes da chave sejam apresentadas.",
    topicIds: ["dv-cofre-de-segredos"],
    seeAlso: ["dv-g-segredo", "dv-g-identidade-de-carga"],
  },
  {
    id: "dv-g-coletor",
    term: "Coletor",
    expansion: "OpenTelemetry Collector",
    definition:
      "Programa no meio do caminho dos sinais: recebe dos serviços, tira dado pessoal, agrupa e envia ao destino. Com a fila só em memória, reiniciá-lo perde o que ainda não saiu.",
    topicIds: ["dv-coletor-no-meio"],
    seeAlso: ["dv-g-opentelemetry"],
  },
  {
    id: "dv-g-condutor",
    term: "Condutor do incidente",
    expansion: "incident commander",
    definition:
      "Pessoa que decide, distribui papéis e mantém o relógio durante a pane. Não digita comando: quem está com a mão no teclado perde a visão do conjunto.",
    topicIds: ["dv-conduzir-o-incidente"],
    seeAlso: ["dv-g-incidente"],
  },
  {
    id: "dv-g-construcao-em-etapas",
    term: "Construção em etapas",
    expansion: "multi-stage build",
    definition:
      "Receita de imagem que compila numa etapa cheia de ferramentas e copia só o resultado para outra, limpa. Reduz tamanho e o que alguém encontraria lá dentro.",
    topicIds: ["dv-imagem-enxuta"],
    seeAlso: ["dv-g-camada", "dv-g-imagem"],
  },
  {
    id: "dv-g-construcao-repetivel",
    term: "Construção repetível",
    expansion: "reproducible build",
    definition:
      "Quando o mesmo código, construído em máquinas e dias diferentes, dá o mesmo resumo. Data gravada, ordem de arquivos e versão solta de dependência são o que costuma impedir.",
    topicIds: ["dv-construir-igual"],
    seeAlso: ["dv-g-resumo", "dv-g-fixar-por-resumo"],
  },
  {
    id: "dv-g-conteiner",
    term: "Contêiner",
    definition:
      "Processo comum do sistema com visão limitada de arquivos, rede e outros processos, e com teto de recursos. O que ele grava fora de um volume some quando é recriado.",
    topicIds: ["dv-conteiner-sem-misterio"],
    seeAlso: ["dv-g-imagem", "dv-g-volume", "dv-g-sigterm"],
  },
  {
    id: "dv-g-contrato",
    term: "Contrato entre serviços",
    definition:
      "O que um serviço promete aceitar e devolver, escrito e conferido no pipeline dos dois lados. É o que deixa cada equipe publicar sem marcar hora com a outra.",
    topicIds: ["dv-servicos-que-combinam"],
    seeAlso: ["dv-g-expandir-e-encolher", "dv-g-mudanca-que-quebra"],
  },
  {
    id: "dv-g-cota",
    term: "Cota de espaço",
    expansion: "ResourceQuota",
    definition:
      "Teto de recursos ou de objetos para um espaço do cluster. Quando ela recusa uma cópia, a mensagem aparece no ReplicaSet, e o Deployment só parece parado.",
    topicIds: ["dv-espaco-para-todos"],
    seeAlso: ["dv-g-espaco", "dv-g-pedido-e-limite"],
  },
  {
    id: "dv-g-crashloopbackoff",
    term: "CrashLoopBackOff",
    definition:
      "Aviso de que o contêiner sai logo depois de subir e o cluster espera cada vez mais para tentar de novo. É sintoma: a causa está no registro da execução anterior.",
    topicIds: ["dv-investigar-no-cluster"],
    seeAlso: ["dv-g-pod", "dv-g-oomkilled"],
  },
  {
    id: "dv-g-custo-unitario",
    term: "Custo unitário",
    definition:
      "Gasto dividido pelo que a empresa entrega, como mil passagens vendidas. Separa conta que cresceu com a venda de conta que cresceu à toa.",
    topicIds: ["dv-conta-com-dono", "dv-gastar-menos"],
    seeAlso: ["dv-g-pedido-e-limite"],
  },
  {
    id: "dv-g-deployment",
    term: "Deployment",
    definition:
      "Objeto do Kubernetes que mantém o número pedido de cópias e troca a versão aos poucos. Cada versão vira um ReplicaSet, e é nele que se vê por que uma cópia não nasceu.",
    topicIds: ["dv-servico-no-cluster"],
    seeAlso: ["dv-g-pod", "dv-g-sonda-de-prontidao"],
  },
  {
    id: "dv-g-desvio",
    term: "Desvio",
    expansion: "drift",
    definition:
      "Diferença entre o que o arquivo descreve e o que existe, em geral por mudança feita à mão. Antes de desfazer, descubra o motivo: ela pode estar segurando o serviço.",
    topicIds: ["dv-desvio-e-conserto"],
    seeAlso: ["dv-g-estado-da-infra", "dv-g-plano", "dv-g-reconciliacao"],
  },
  {
    id: "dv-g-dora",
    term: "DORA",
    definition:
      "Programa de pesquisa sobre entrega de software que mantém as cinco medidas usadas aqui: tempo até o ar, frequência, recuperação, taxa de falha e retrabalho. Servem para comparar a equipe com ela mesma.",
    topicIds: ["dv-medir-a-entrega"],
    seeAlso: ["dv-g-tempo-ate-o-ar", "dv-g-taxa-de-falha"],
  },
  {
    id: "dv-g-ensaio",
    term: "Ensaio",
    expansion: "dry run",
    definition:
      "Execução que mostra o que seria feito sem fazer. Só vale se usar o mesmo cálculo da execução de verdade; dois caminhos separados acabam discordando.",
    topicIds: ["dv-rodar-duas-vezes", "dv-ferramenta-da-equipe"],
    seeAlso: ["dv-g-idempotencia", "dv-g-plano"],
  },
  {
    id: "dv-g-entrega-por-git",
    term: "Entrega por Git",
    expansion: "GitOps",
    definition:
      "Jeito de publicar em que o repositório guarda o estado desejado e um controlador o aplica. Publicar vira juntar uma mudança; voltar vira `git revert`.",
    topicIds: ["dv-entregar-por-git"],
    seeAlso: ["dv-g-argo-cd", "dv-g-reconciliacao", "dv-g-promocao"],
  },
  {
    id: "dv-g-escala-de-plantao",
    term: "Escala de plantão",
    expansion: "on-call",
    definition:
      "Quem atende em cada semana, com folga, substituto e passagem escrita. Se duas pessoas são as únicas que conhecem um serviço, a escala tem um furo mesmo cheia.",
    topicIds: ["dv-plantao-que-se-sustenta"],
    seeAlso: ["dv-g-condutor", "dv-g-trabalho-repetido"],
  },
  {
    id: "dv-g-espaco",
    term: "Espaço do cluster",
    expansion: "namespace",
    definition:
      "Divisão com nome dentro do cluster, onde se aplicam cota, permissão e regra de rede. Sozinho não isola nada: sem regra de rede, um espaço fala com o outro.",
    topicIds: ["dv-espaco-para-todos", "dv-cluster-cercado"],
    seeAlso: ["dv-g-cota", "dv-g-rbac", "dv-g-regra-de-rede"],
  },
  {
    id: "dv-g-estado-da-infra",
    term: "Estado da infraestrutura",
    expansion: "state",
    definition:
      "Arquivo em que o OpenTofu liga cada bloco do código ao recurso real. Guarda valor secreto em claro, a não ser que você o cifre, e perdê-lo não apaga a infraestrutura.",
    topicIds: ["dv-estado-e-trava"],
    seeAlso: ["dv-g-trava-de-estado", "dv-g-plano", "dv-g-opentofu"],
  },
  {
    id: "dv-g-etiqueta",
    term: "Etiqueta de imagem",
    expansion: "tag",
    definition:
      "Nome legível de uma imagem, que pode ser movido para outro conteúdo. `latest` é só mais uma, e não promete ser a mais nova.",
    topicIds: ["dv-um-pacote-para-todos", "dv-registro-de-imagens"],
    seeAlso: ["dv-g-resumo", "dv-g-registro-de-imagens"],
  },
  {
    id: "dv-g-executor",
    term: "Executor",
    expansion: "runner",
    definition:
      "Máquina que roda os trabalhos do pipeline. Um próprio, ligado a repositório público, executa código de qualquer pessoa dentro da sua rede.",
    topicIds: ["dv-onde-o-pipeline-roda"],
    seeAlso: ["dv-g-pipeline"],
  },
  {
    id: "dv-g-expandir-e-encolher",
    term: "Expandir e encolher",
    expansion: "expand and contract",
    definition:
      "Mudança de banco ou contrato em passos: acrescentar o novo, usar os dois, migrar e só no fim tirar o velho. Em cada passo, a versão anterior continua funcionando.",
    topicIds: ["dv-banco-na-publicacao", "dv-servicos-que-combinam"],
    seeAlso: ["dv-g-migracao", "dv-g-contrato"],
  },
  {
    id: "dv-g-experimento-de-falha",
    term: "Experimento de falha",
    expansion: "chaos engineering",
    definition:
      "Falha provocada com hipótese em número, alcance limitado e parada automática. Se o resultado não puder contrariar ninguém, é demonstração, não experimento.",
    topicIds: ["dv-quebrar-de-proposito"],
    seeAlso: ["dv-g-joelho"],
  },
  {
    id: "dv-g-fila-de-juncao",
    term: "Fila de junção",
    expansion: "merge queue",
    definition:
      "Testa cada mudança já combinada com as que entram antes dela. Pega o caso de duas aprovadas em separado que quebram juntas, sem conflito visível.",
    topicIds: ["dv-tronco-publicavel"],
    seeAlso: ["dv-g-tronco", "dv-g-revisao"],
  },
  {
    id: "dv-g-fixar-por-resumo",
    term: "Fixar por resumo",
    expansion: "pinning",
    definition:
      "Citar imagem ou ação de terceiro pelo hash completo, para o conteúdo não mudar por baixo. Exige um robô que proponha a atualização, ou o que ficou parado envelhece com falha conhecida.",
    topicIds: ["dv-pipeline-com-pouco-poder", "dv-construir-igual"],
    seeAlso: ["dv-g-resumo", "dv-g-etiqueta"],
  },
  {
    id: "dv-g-gateway-api",
    term: "Gateway API",
    definition:
      "Objetos do Kubernetes para a entrada de tráfego, que separam quem cuida da porta de quem cuida das rotas. É o caminho indicado para o que antes se fazia com Ingress.",
    topicIds: ["dv-entrada-do-trafego"],
    seeAlso: ["dv-g-service", "dv-g-espaco"],
  },
  {
    id: "dv-g-git-revert",
    term: "git revert",
    definition:
      "Cria uma mudança nova que desfaz outra, sem apagar o histórico. É a volta segura em ramo compartilhado e, com entrega por Git, também a do ambiente.",
    topicIds: ["dv-historico-da-mudanca", "dv-voltar-em-minutos"],
    seeAlso: ["dv-g-volta", "dv-g-entrega-por-git"],
  },
  {
    id: "dv-g-helm",
    term: "Helm",
    definition:
      "Empacotador de manifestos com valores de entrada e histórico de instalações. Um esquema dos valores recusa o campo digitado errado, que de outro modo passaria calado.",
    topicIds: ["dv-manifestos-sem-copia"],
    seeAlso: ["dv-g-kustomize"],
  },
  {
    id: "dv-g-histograma",
    term: "Histograma",
    definition:
      "Contagem de pedidos por faixa de duração. Permite somar cópias antes de calcular o percentil, e a resposta só é boa se houver uma divisão perto do limite que interessa.",
    topicIds: ["dv-metricas-de-muitos"],
    seeAlso: ["dv-g-percentil", "dv-g-serie-temporal"],
  },
  {
    id: "dv-g-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade do comando que, repetido, deixa tudo como na primeira vez. É o que permite ao agendador e à pessoa cansada rodarem de novo sem medo.",
    topicIds: ["dv-rodar-duas-vezes"],
    seeAlso: ["dv-g-ensaio", "dv-g-codigo-de-saida"],
  },
  {
    id: "dv-g-identidade-de-carga",
    term: "Identidade de carga",
    expansion: "workload identity",
    definition:
      "Credencial que o serviço ou o pipeline recebe por ser quem é, com prazo curto, no lugar de uma senha guardada. Tira do caminho a chave que alguém copiaria.",
    topicIds: ["dv-cofre-de-segredos", "dv-pipeline-com-pouco-poder"],
    seeAlso: ["dv-g-oidc", "dv-g-cofre"],
  },
  {
    id: "dv-g-imagem",
    term: "Imagem",
    definition:
      "Pacote com programa, dependências e comando de partida, pronto para virar contêiner. Constrói-se uma vez e leva-se a mesma, pelo resumo, até a produção.",
    topicIds: ["dv-um-pacote-para-todos", "dv-imagem-enxuta"],
    seeAlso: ["dv-g-camada", "dv-g-resumo", "dv-g-registro-de-imagens"],
  },
  {
    id: "dv-g-incidente",
    term: "Incidente",
    definition:
      "Situação em que quem usa é afetado e a rotina não resolve. Declarar abre papéis, registro e avisos; declarar à toa custa pouco, e tarde custa caro.",
    topicIds: ["dv-conduzir-o-incidente"],
    seeAlso: ["dv-g-mitigacao", "dv-g-analise-sem-culpa"],
  },
  {
    id: "dv-g-inconclusivo",
    term: "Inconclusivo",
    definition:
      "Terceiro resultado de uma análise de canário, quando faltam pedidos ou sinal para decidir. Tratar como aprovado libera versão que ninguém testou.",
    topicIds: ["dv-canario-que-decide"],
    seeAlso: ["dv-g-canario"],
  },
  {
    id: "dv-g-indicador",
    term: "Indicador de serviço",
    expansion: "SLI",
    definition:
      "Parte dos eventos que foi boa para quem usa, entre os que contam. Escolher o que é válido é metade do trabalho: cartão recusado do jeito certo não é falha.",
    topicIds: ["dv-indicador-do-usuario"],
    seeAlso: ["dv-g-meta-de-servico", "dv-g-orcamento-de-erro"],
  },
  {
    id: "dv-g-inventario",
    term: "Inventário de componentes",
    expansion: "SBOM",
    definition:
      "Lista das bibliotecas e versões dentro de um pacote, presa ao resumo dele. No dia da falha nova, responde em minutos quais imagens a contêm e em que ambiente estão.",
    topicIds: ["dv-inventario-do-pacote"],
    seeAlso: ["dv-g-resumo"],
  },
  {
    id: "dv-g-joelho",
    term: "Joelho da curva",
    definition:
      "Ponto do ensaio de carga em que um pouco mais de pedidos faz a demora disparar. A capacidade útil fica abaixo dele, com folga escolhida de propósito.",
    topicIds: ["dv-carga-antes-do-feriado"],
    seeAlso: ["dv-g-recusa-cedo", "dv-g-experimento-de-falha"],
  },
  {
    id: "dv-g-kubernetes",
    term: "Kubernetes",
    definition:
      "Sistema que mantém contêineres rodando em várias máquinas conforme o que você declarou. Cobra em troca atualização frequente e gente que saiba investigá-lo.",
    topicIds: ["dv-quando-usar-cluster", "dv-cluster-por-dentro"],
    seeAlso: ["dv-g-cluster"],
  },
  {
    id: "dv-g-kustomize",
    term: "Kustomize",
    definition:
      "Monta manifestos a partir de uma base e de remendos por ambiente, sem linguagem de modelo. Confira a saída: um remendo que não acha o alvo pode não reclamar.",
    topicIds: ["dv-manifestos-sem-copia"],
    seeAlso: ["dv-g-helm"],
  },
  {
    id: "dv-g-linha-do-tempo",
    term: "Linha do tempo",
    definition:
      "Sequência com hora de tudo o que mudou e do que se observou, inclusive o que foi descartado. Começa na primeira falha, não no alarme.",
    topicIds: ["dv-achar-o-que-mudou", "dv-conduzir-o-incidente"],
    seeAlso: ["dv-g-analise-sem-culpa"],
  },
  {
    id: "dv-g-menor-poder",
    term: "Menor poder",
    definition:
      "Dar a cada conta só o que a tarefa pede, pelo tempo que pede. No pipeline começa com `contents: read`, e cada trabalho acrescenta o que usa.",
    topicIds: ["dv-pipeline-com-pouco-poder", "dv-cluster-cercado"],
    seeAlso: ["dv-g-rbac", "dv-g-identidade-de-carga"],
  },
  {
    id: "dv-g-meta-de-servico",
    term: "Meta de serviço",
    expansion: "SLO",
    definition:
      "Quanto do indicador precisa ser bom num período, como 99,5% em 30 dias. É combinada entre quem opera e quem decide, junto do que acontece quando não é cumprida.",
    topicIds: ["dv-meta-e-orcamento"],
    seeAlso: ["dv-g-indicador", "dv-g-orcamento-de-erro"],
  },
  {
    id: "dv-g-migracao",
    term: "Migração de banco",
    definition:
      "Mudança de estrutura ou de dado aplicada em ordem e registrada. Em cluster, roda numa tarefa única antes da troca; na partida de cada cópia, dez disputam a mesma trava.",
    topicIds: ["dv-banco-na-publicacao"],
    seeAlso: ["dv-g-expandir-e-encolher"],
  },
  {
    id: "dv-g-mitigacao",
    term: "Mitigação",
    definition:
      "Ação que reduz o dano antes de se conhecer a causa, como voltar a versão ou recusar parte do tráfego. A causa espera; quem está na fila, não.",
    topicIds: ["dv-conduzir-o-incidente"],
    seeAlso: ["dv-g-incidente", "dv-g-volta"],
  },
  {
    id: "dv-g-modulo",
    term: "Módulo",
    definition:
      "Conjunto de recursos com entradas, saídas e versão, usado por mais de um ambiente. Vale a pena no terceiro uso; antes, a abstração adivinha o que vai variar.",
    topicIds: ["dv-modulo-com-contrato"],
    seeAlso: ["dv-g-opentofu", "dv-g-contrato"],
  },
  {
    id: "dv-g-mudanca-que-quebra",
    term: "Mudança que quebra",
    expansion: "breaking change",
    definition:
      "A que obriga quem usa a mudar também. Sobe o primeiro número da versão e pede prazo, aviso e contagem de quem ainda depende do jeito antigo.",
    topicIds: ["dv-versao-e-notas", "dv-servicos-que-combinam"],
    seeAlso: ["dv-g-versao-semantica", "dv-g-contrato"],
  },
  {
    id: "dv-g-oidc",
    term: "OIDC no pipeline",
    expansion: "OpenID Connect",
    definition:
      "O pipeline apresenta uma prova assinada de quem é e recebe credencial curta. Amarre a confiança a repositório e ramo ou ambiente; só ao dono é porta aberta.",
    topicIds: ["dv-pipeline-com-pouco-poder", "dv-origem-provada"],
    seeAlso: ["dv-g-identidade-de-carga"],
  },
  {
    id: "dv-g-oomkilled",
    term: "OOMKilled",
    definition:
      "Marca de contêiner morto por passar do limite de memória, com saída 137. O mesmo 137 aparece em qualquer morte à força, então confira a marca antes de aumentar o limite.",
    topicIds: ["dv-conteiner-sem-misterio", "dv-espaco-para-todos"],
    seeAlso: ["dv-g-pedido-e-limite", "dv-g-crashloopbackoff"],
  },
  {
    id: "dv-g-opentelemetry",
    term: "OpenTelemetry",
    definition:
      "Padrão aberto para produzir e transportar métrica, registro e rastro. Combinar nome do serviço, versão e ambiente em todos é o que permite cruzá-los depois.",
    topicIds: ["dv-coletor-no-meio", "dv-rastro-entre-servicos"],
    seeAlso: ["dv-g-coletor", "dv-g-rastro"],
  },
  {
    id: "dv-g-opentofu",
    term: "OpenTofu",
    definition:
      "Ferramenta livre que cria infraestrutura a partir de arquivos, nascida do Terraform. Compara o desejo com o que existe, mostra o plano e aplica só a diferença.",
    topicIds: ["dv-infra-em-arquivo"],
    seeAlso: ["dv-g-plano", "dv-g-estado-da-infra"],
  },
  {
    id: "dv-g-orcamento-de-erro",
    term: "Orçamento de erro",
    definition:
      "Quantidade de falha que a meta permite no período. Com 99,5% e 50 mil compras, são 250; enquanto sobra, a equipe arrisca, e quando acaba, o combinado manda parar.",
    topicIds: ["dv-meta-e-orcamento"],
    seeAlso: ["dv-g-meta-de-servico", "dv-g-alerta-por-ritmo"],
  },
  {
    id: "dv-g-orcamento-de-interrupcao",
    term: "Orçamento de interrupção",
    expansion: "PodDisruptionBudget",
    definition:
      "Mínimo de cópias que uma manutenção precisa deixar de pé. Mínimo igual ao total trava o esvaziamento do nó; tenha uma cópia a mais.",
    topicIds: ["dv-atualizar-o-cluster"],
    seeAlso: ["dv-g-pod", "dv-g-publicacao-gradual"],
  },
  {
    id: "dv-g-pedido-e-limite",
    term: "Pedido e limite",
    expansion: "requests e limits",
    definition:
      "O pedido reserva espaço no nó e decide onde a cópia cabe; o limite corta o uso. Passar do de memória mata o contêiner, e passar do de processador só o atrasa.",
    topicIds: ["dv-espaco-para-todos"],
    seeAlso: ["dv-g-oomkilled", "dv-g-cota"],
  },
  {
    id: "dv-g-percentil",
    term: "Percentil",
    definition:
      "Valor abaixo do qual fica uma parte dos pedidos: p95 de 2 s diz que 5 em 100 esperaram mais que isso. Não se soma nem se tira média entre cópias.",
    topicIds: ["dv-registro-vira-numero", "dv-metricas-de-muitos"],
    seeAlso: ["dv-g-histograma"],
  },
  {
    id: "dv-g-pipeline",
    term: "Pipeline",
    definition:
      "Sequência automática que confere, empacota e entrega cada mudança. Vale pelo que barra: um que nunca reprovou mudança ruim de propósito ainda não foi testado.",
    topicIds: ["dv-primeiro-pipeline", "dv-ordem-das-conferencias"],
    seeAlso: ["dv-g-executor"],
  },
  {
    id: "dv-g-plano",
    term: "Plano",
    expansion: "plan",
    definition:
      "Lista do que a ferramenta vai criar, mudar e destruir antes de fazer. Procure `-/+`, que recria o recurso, e aplique o arquivo guardado, não um cálculo novo.",
    topicIds: ["dv-infra-em-arquivo", "dv-infra-no-pipeline"],
    seeAlso: ["dv-g-estado-da-infra", "dv-g-ensaio"],
  },
  {
    id: "dv-g-plano-de-controle",
    term: "Plano de controle",
    expansion: "control plane",
    definition:
      "Peças que guardam o estado do cluster e decidem o que fazer: API, etcd, agendador e controladores. Fora do ar, nada muda, mas os serviços seguem atendendo.",
    topicIds: ["dv-cluster-por-dentro"],
    seeAlso: ["dv-g-cluster", "dv-g-reconciliacao"],
  },
  {
    id: "dv-g-pod",
    term: "Pod",
    definition:
      "Menor unidade do Kubernetes: um ou mais contêineres que dividem endereço e destino. É descartável, por isso ninguém o corrige à mão; corrige-se o que o cria.",
    topicIds: ["dv-servico-no-cluster", "dv-cluster-por-dentro"],
    seeAlso: ["dv-g-deployment", "dv-g-sonda-de-prontidao"],
  },
  {
    id: "dv-g-prometheus",
    term: "Prometheus",
    definition:
      "Banco de séries que busca as métricas nos serviços e avalia regras de alerta. Série que parou de chegar não vale zero: ela some, e a regra precisa prever isso.",
    topicIds: ["dv-metricas-de-muitos", "dv-alerta-que-acorda"],
    seeAlso: ["dv-g-serie-temporal", "dv-g-histograma"],
  },
  {
    id: "dv-g-promocao",
    term: "Promoção",
    definition:
      "Levar a mesma imagem ao ambiente seguinte mudando uma linha, por revisão. Nada é construído de novo, e o histórico diz quem autorizou.",
    topicIds: ["dv-um-pacote-para-todos", "dv-entregar-por-git"],
    seeAlso: ["dv-g-resumo", "dv-g-volta"],
  },
  {
    id: "dv-g-proveniencia",
    term: "Proveniência",
    expansion: "provenance",
    definition:
      "Declaração assinada de como um pacote nasceu: repositório, mudança e pipeline. Assinatura diz quem carimbou; proveniência diz de onde veio.",
    topicIds: ["dv-origem-provada"],
    seeAlso: ["dv-g-assinatura-de-imagem", "dv-g-inventario"],
  },
  {
    id: "dv-g-publicacao-gradual",
    term: "Publicação gradual",
    expansion: "rolling update",
    definition:
      "Troca das cópias aos poucos, com a velha saindo só quando a nova está pronta. As duas versões convivem por alguns minutos, sobre o mesmo banco.",
    topicIds: ["dv-trocar-sem-perder-pedido"],
    seeAlso: ["dv-g-canario", "dv-g-sonda-de-prontidao", "dv-g-sigterm"],
  },
  {
    id: "dv-g-rastro",
    term: "Rastro",
    expansion: "trace",
    definition:
      "Caminho de um pedido pelos serviços, dividido em trechos com início e fim. Depende de cada um repassar o `traceparent`, inclusive pela fila de mensagens.",
    topicIds: ["dv-rastro-entre-servicos"],
    seeAlso: ["dv-g-opentelemetry", "dv-g-registro"],
  },
  {
    id: "dv-g-rbac",
    term: "RBAC",
    expansion: "Role-Based Access Control",
    definition:
      "Permissões do Kubernetes por papel. Negar a leitura de segredos não basta: quem pode criar cópias num espaço consegue montar nelas os segredos dali.",
    topicIds: ["dv-cluster-cercado"],
    seeAlso: ["dv-g-menor-poder", "dv-g-secret-do-kubernetes", "dv-g-espaco"],
  },
  {
    id: "dv-g-reconciliacao",
    term: "Reconciliação",
    definition:
      "Laço em que um controlador compara o desejado com o real e age na diferença, sem parar. Explica por que a mudança feita à mão some sozinha.",
    topicIds: ["dv-cluster-por-dentro", "dv-entregar-por-git"],
    seeAlso: ["dv-g-argo-cd", "dv-g-desvio"],
  },
  {
    id: "dv-g-recusa-cedo",
    term: "Recusa cedo",
    expansion: "load shedding",
    definition:
      "Responder “agora não” assim que se sabe que não vai dar tempo. Protege quem já foi aceito e impede que o serviço gaste força com quem desistiu.",
    topicIds: ["dv-disponibilidade-em-cadeia"],
    seeAlso: ["dv-g-tempestade-de-tentativas"],
  },
  {
    id: "dv-g-registro",
    term: "Registro",
    expansion: "log",
    definition:
      "Linha que o programa escreve sobre um acontecimento, de preferência com campos fixos e o identificador do pedido. Documento e chave não entram, porque muita gente lê.",
    topicIds: ["dv-registros-num-lugar", "dv-registro-vira-numero"],
    seeAlso: ["dv-g-rastro"],
  },
  {
    id: "dv-g-registro-de-imagens",
    term: "Registro de imagens",
    expansion: "registry",
    definition:
      "Servidor que guarda imagens por nome e resumo. A faxina dele parte da lista do que está em uso, ou apaga justamente a versão da volta.",
    topicIds: ["dv-registro-de-imagens"],
    seeAlso: ["dv-g-imagem", "dv-g-etiqueta"],
  },
  {
    id: "dv-g-regra-de-rede",
    term: "Regra de rede",
    expansion: "NetworkPolicy",
    definition:
      "Diz quais cópias podem falar entre si. Para negar tudo, liste `Ingress` e `Egress` em `policyTypes`, e confira se o cluster tem quem a aplique: sem isso ela é aceita e ignorada.",
    topicIds: ["dv-cluster-cercado"],
    seeAlso: ["dv-g-espaco", "dv-g-menor-poder"],
  },
  {
    id: "dv-g-resumo",
    term: "Resumo",
    expansion: "digest",
    definition:
      "Impressão digital do conteúdo, como `sha256:` seguido de 64 caracteres. Mudou um byte, mudou o resumo; por isso é ele, e não a etiqueta, que se promove e se assina.",
    topicIds: ["dv-um-pacote-para-todos", "dv-construir-igual"],
    seeAlso: ["dv-g-etiqueta", "dv-g-promocao"],
  },
  {
    id: "dv-g-revisao",
    term: "Revisão de mudança",
    expansion: "pull request",
    definition:
      "Leitura por outra pessoa antes de juntar. Anda quando a mudança é pequena e o comentário diz se bloqueia, pergunta ou sugere.",
    topicIds: ["dv-revisao-que-anda"],
    seeAlso: ["dv-g-tronco", "dv-g-fila-de-juncao"],
  },
  {
    id: "dv-g-roteiro-de-operacao",
    term: "Roteiro de operação",
    expansion: "runbook",
    definition:
      "Passos escritos para uma situação, com o que se deve ver em cada um e o ponto de parar e chamar alguém. Só vale depois que outra pessoa o seguiu sem ajuda.",
    topicIds: ["dv-do-roteiro-ao-botao", "dv-plantao-que-se-sustenta"],
    seeAlso: ["dv-g-trabalho-repetido", "dv-g-escala-de-plantao"],
  },
  {
    id: "dv-g-rpo",
    term: "RPO",
    expansion: "Recovery Point Objective",
    definition:
      "Quanto dado se aceita perder, em tempo. Cinco minutos de RPO com uma cópia por noite é promessa que não fecha.",
    topicIds: ["dv-perder-tudo-e-voltar"],
    seeAlso: ["dv-g-rto", "dv-g-volume"],
  },
  {
    id: "dv-g-rto",
    term: "RTO",
    expansion: "Recovery Time Objective",
    definition:
      "Em quanto tempo o serviço precisa voltar depois de perdido. Só é conhecido com ensaio e relógio, porque ambiente, segredo e dado voltam em ordem.",
    topicIds: ["dv-perder-tudo-e-voltar"],
    seeAlso: ["dv-g-rpo"],
  },
  {
    id: "dv-g-secret-do-kubernetes",
    term: "Secret do Kubernetes",
    definition:
      "Objeto que guarda valor sensível em base64, que não é cifra. A proteção vem de quem pode ler, de quem pode criar cópias no espaço e da cifra no armazenamento do cluster.",
    topicIds: ["dv-cluster-cercado", "dv-segredo-cifrado"],
    seeAlso: ["dv-g-rbac"],
  },
  {
    id: "dv-g-segredo",
    term: "Segredo",
    definition:
      "Valor que dá acesso a algo: senha, chave, token. Chegou ao histórico do Git, conta como vazado; o conserto é trocá-lo na origem, não apagar a linha.",
    topicIds: ["dv-segredo-cifrado", "dv-trocar-segredo-no-ar"],
    seeAlso: ["dv-g-cofre", "dv-g-sops"],
  },
  {
    id: "dv-g-serie-temporal",
    term: "Série temporal",
    definition:
      "Valores de uma métrica para uma combinação exata de rótulos. Rótulo com valor livre, como o número do pedido, multiplica as séries e esgota a memória.",
    topicIds: ["dv-metricas-de-muitos"],
    seeAlso: ["dv-g-prometheus", "dv-g-histograma"],
  },
  {
    id: "dv-g-service",
    term: "Service",
    definition:
      "Nome e endereço fixos no cluster para um grupo de cópias escolhido por rótulo. Se nenhuma estiver pronta ou o rótulo não casar, o nome existe e ninguém atende.",
    topicIds: ["dv-servico-no-cluster", "dv-investigar-no-cluster"],
    seeAlso: ["dv-g-pod", "dv-g-gateway-api"],
  },
  {
    id: "dv-g-sigterm",
    term: "SIGTERM",
    definition:
      "Aviso de que o processo deve terminar. O programa que o trata para de aceitar, acaba o que começou e sai; o que ignora é morto à força no fim do prazo.",
    topicIds: ["dv-conteiner-sem-misterio", "dv-trocar-sem-perder-pedido"],
    seeAlso: ["dv-g-conteiner", "dv-g-publicacao-gradual"],
  },
  {
    id: "dv-g-sonda-de-fora",
    term: "Sonda de fora",
    expansion: "blackbox probe",
    definition:
      "Pedido feito de tempos em tempos por uma máquina fora do sistema, como faria quem usa. Confere texto e prazo, porque um 200 pode trazer página de erro.",
    topicIds: ["dv-painel-e-sonda"],
    seeAlso: ["dv-g-indicador"],
  },
  {
    id: "dv-g-sonda-de-prontidao",
    term: "Sonda de prontidão",
    expansion: "readinessProbe",
    definition:
      "Pergunta se a cópia pode receber pedidos agora; em caso negativo, ela sai da lista sem morrer. A de vida mata, e por isso não deve consultar vizinho nenhum.",
    topicIds: ["dv-servico-no-cluster", "dv-trocar-sem-perder-pedido"],
    seeAlso: ["dv-g-pod"],
  },
  {
    id: "dv-g-sops",
    term: "SOPS",
    definition:
      "Cifra só os valores de um arquivo e deixa os nomes legíveis, para a revisão funcionar. Quem saiu da lista ainda conhece os valores antigos: troque-os.",
    topicIds: ["dv-segredo-cifrado"],
    seeAlso: ["dv-g-segredo"],
  },
  {
    id: "dv-g-taxa-de-falha",
    term: "Taxa de falha de mudança",
    expansion: "change fail rate",
    definition:
      "Parte das publicações que exigiu conserto imediato ou volta. Precisa de definição escrita antes da conta e da quantidade ao lado: 1 em 2 e 50 em 100 não dizem o mesmo.",
    topicIds: ["dv-medir-a-entrega"],
    seeAlso: ["dv-g-dora"],
  },
  {
    id: "dv-g-tempestade-de-tentativas",
    term: "Tempestade de tentativas",
    expansion: "retry storm",
    definition:
      "Insistência simultânea de quem falhou, que mantém o sistema caído depois de a causa ir embora. Cura-se com limite, espera sorteada e recusa cedo.",
    topicIds: ["dv-disponibilidade-em-cadeia"],
    seeAlso: ["dv-g-recusa-cedo"],
  },
  {
    id: "dv-g-tempo-ate-o-ar",
    term: "Tempo até o ar",
    expansion: "lead time",
    definition:
      "Horas entre a mudança ser registrada e estar em uso. Costuma ser espera, não trabalho, e melhora mais com fila curta do que com máquina rápida.",
    topicIds: ["dv-caminho-da-mudanca", "dv-medir-a-entrega"],
    seeAlso: ["dv-g-dora", "dv-g-revisao"],
  },
  {
    id: "dv-g-trabalho-repetido",
    term: "Trabalho repetido",
    expansion: "toil",
    definition:
      "Tarefa manual que volta sempre, cresce com o serviço e não deixa nada melhor. Antes de automatizar, conte as vezes e pergunte se ela deveria existir.",
    topicIds: ["dv-do-roteiro-ao-botao"],
    seeAlso: ["dv-g-roteiro-de-operacao", "dv-g-escala-de-plantao"],
  },
  {
    id: "dv-g-trava-de-estado",
    term: "Trava de estado",
    definition:
      "Impede duas aplicações de infraestrutura ao mesmo tempo e mostra quem a segura. Soltar à força a de quem ainda trabalha estraga o estado.",
    topicIds: ["dv-estado-e-trava"],
    seeAlso: ["dv-g-estado-da-infra"],
  },
  {
    id: "dv-g-troca-de-segredo",
    term: "Troca de segredo",
    expansion: "rotação",
    definition:
      "Criar o novo, distribuir, conferir o uso e só então revogar o velho. Com dois válidos por um tempo, ninguém para; encerre depois as sessões abertas com o antigo.",
    topicIds: ["dv-trocar-segredo-no-ar"],
    seeAlso: ["dv-g-segredo"],
  },
  {
    id: "dv-g-tronco",
    term: "Tronco",
    expansion: "trunk",
    definition:
      "Ramo principal, mantido sempre em condição de ir ao ar. Trabalho incompleto entra desligado, em fatias, e ramo ao lado dura horas ou poucos dias.",
    topicIds: ["dv-tronco-publicavel"],
    seeAlso: ["dv-g-fila-de-juncao", "dv-g-chave-de-liberacao"],
  },
  {
    id: "dv-g-versao-semantica",
    term: "Versão semântica",
    expansion: "SemVer",
    definition:
      "Três números com sentido: quebra, novidade e correção. Depois de publicada, uma versão não muda de conteúdo; o conserto ganha número novo.",
    topicIds: ["dv-versao-e-notas"],
    seeAlso: ["dv-g-mudanca-que-quebra", "dv-g-etiqueta"],
  },
  {
    id: "dv-g-volta",
    term: "Volta",
    expansion: "rollback",
    definition:
      "Retorno à versão anterior, ensaiado antes de precisar. Não desfaz dado gravado nem mensagem enviada, e não resolve se o que mudou foi a configuração.",
    topicIds: ["dv-voltar-em-minutos", "dv-publicar-a-mao"],
    seeAlso: ["dv-g-git-revert", "dv-g-mitigacao"],
  },
  {
    id: "dv-g-volume",
    term: "Volume",
    definition:
      "Disco que sobrevive ao contêiner. No cluster, a regra `Delete` apaga o dado junto com o pedido de disco, e réplica do banco não substitui cópia guardada fora.",
    topicIds: ["dv-dado-no-cluster", "dv-conjunto-na-sua-maquina"],
    seeAlso: ["dv-g-conteiner", "dv-g-rpo"],
  },
  {
    id: "dv-g-yaml",
    term: "YAML",
    definition:
      "Formato de configuração em que o recuo tem significado. Sem aspas, `1.10` pode virar 1,1, e `no` pode ser lido como falso, conforme o leitor.",
    topicIds: ["dv-yaml-e-json"],
    seeAlso: ["dv-g-kustomize"],
  },
];
