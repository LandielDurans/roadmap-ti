import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Cada projeto termina com uma prova que outra pessoa consegue repetir. O caso das balsas é inventado.
export const PROJECTS: Project[] = [
  defineProject("dv-p01-publicar-e-voltar", {
    summary:
      "Um comando que troca a versão de um serviço e volta sozinho quando a nova não responde. Ele recebe três pacotes, um deles estragado, e precisa dizer a verdade nos dois casos: publicou, ou não publicou e a antiga continua no ar.",
    extraTopicIds: ["dv-terminal-para-operar"],
    components: [
      "Linux com systemd: máquina virtual, WSL ou computador antigo",
      "Um serviço HTTP pequeno com `/saude` e `/versao`",
      "Três pacotes com soma: um bom, um doente e um com o conteúdo alterado",
      "Repositório Git com o script e as transcrições",
    ],
    withoutHardware:
      "Uma máquina virtual com 1 GB de memória basta. O serviço cabe em trinta linhas de Python, sem biblioteca de fora.",
    architecture: [
      "Cada versão fica na própria pasta, e uma linha de configuração diz qual está valendo.",
      "O script confere a soma, troca o ponteiro, reinicia e pergunta ao serviço qual versão respondeu.",
      "Se a resposta não vier no prazo, o ponteiro volta e a versão antiga é conferida do mesmo jeito.",
      "Uma trava impede duas publicações ao mesmo tempo.",
    ],
    deliverables: [
      {
        id: "script",
        text: "`publicar.sh` com quatro saídas documentadas: publicou, não publicou e a antiga está no ar, chamada errada, precisa de gente.",
      },
      {
        id: "cinco-execucoes",
        text: "Transcrição de cinco execuções com `echo $?` depois de cada uma: versão boa, doente, pacote adulterado, chamada sem argumento e duas publicações ao mesmo tempo.",
      },
      {
        id: "volta-medida",
        text: "Quantos segundos a versão doente ficou no ar até a volta, contados por um programa que pede `/versao` sem parar.",
      },
      {
        id: "versao-surpresa",
        text: "Prova com um pacote que outra pessoa fez e você nunca viu: ela roda o seu script e `curl` na porta do serviço mostra a versão que o script disse.",
      },
    ],
    proves:
      "Que você sabe a diferença entre o comando terminar e o serviço funcionar, e que a volta foi ensaiada antes de fazer falta.",
    stretchGoals: [
      "Interromper o script com Ctrl+C no pior momento e provar que nada ficou pela metade.",
      "Encher o disco antes de publicar e mostrar que a versão antiga segue respondendo.",
    ],
    safety:
      "O script roda com `sudo`. Use uma máquina de estudo e confira todo caminho que ele apaga ou troca.",
  }),

  defineProject("dv-p02-caixa-de-operacao", {
    summary:
      "Três ferramentas em Python que uma equipe usaria sem ligar para você: uma resume o registro de acesso, outra consulta uma API que falha de propósito e a terceira apaga versões velhas sem nunca tocar na que está no ar.",
    extraTopicIds: ["dv-python-para-operar", "dv-yaml-e-json"],
    components: [
      "Python 3 com biblioteca padrão e testes automáticos",
      "Registro de acesso inventado, com linhas estragadas no meio",
      "API falsa com páginas, limite de pedidos e erro sorteado",
      "Pasta com vinte versões de mentira e uma marcada como ativa",
    ],
    withoutHardware: "Roda em qualquer computador com Python 3, sem servidor e sem conta.",
    architecture: [
      "Cada ferramenta separa o cálculo da ação: o ensaio e a execução usam a mesma lista.",
      "Dado sai na saída padrão, aviso sai na saída de erro, e o código de saída diz se há problema.",
      "A consulta respeita `Retry-After`, tem prazo total e segue as páginas até a API dizer que acabou.",
      "A faxina descobre a versão ativa perguntando ao serviço; sem resposta, não apaga nada.",
    ],
    deliverables: [
      {
        id: "resumo-do-registro",
        text: "Resumo com taxa de erro, quantidade e p95, e a contagem de linhas que não deu para ler.",
      },
      {
        id: "consulta-que-aguenta",
        text: "Busca de todas as publicações na API falsa, com o total conferido, e a prova de que `401` para na hora e `429` espera.",
      },
      {
        id: "faxina-com-ensaio",
        text: "Faxina com `--ensaio`; a segunda execução seguida não muda nada, e a versão `1.10.0` é tratada como mais nova que a `1.9.0`.",
      },
      {
        id: "testes",
        text: "Testes que rodam com um comando e reprovam quando alguém troca a comparação de versões por comparação de texto.",
      },
      {
        id: "uso-por-outra-pessoa",
        text: "Relato de alguém que usou as três só com o `--help`, com o que travou e o que você mudou.",
      },
    ],
    proves:
      "Que você transforma tarefa repetida em ferramenta que avisa quando não sabe, em vez de adivinhar.",
    stretchGoals: [
      "Empacotar as três num comando só, com subcomandos.",
      "Fazer a faxina receber um limite de quantas versões apagar por vez e parar com aviso acima dele.",
    ],
    safety:
      "Teste a faxina numa pasta criada para isso. Um caminho vazio numa variável já basta para apagar o que não devia.",
  }),

  defineProject("dv-p03-placar-da-entrega", {
    summary:
      "Um programa que lê o histórico público de um projeto aberto e calcula as medidas de entrega dele. A parte difícil é honesta: escrever o que conta como falha antes de olhar o resultado e dizer o que os números não mostram.",
    extraTopicIds: ["dv-tronco-publicavel"],
    components: [
      "Projeto aberto com etiquetas de versão e publicações frequentes",
      "Clone local e API pública do repositório",
      "Programa em Python que gera a tabela",
      "Página de método e limites",
    ],
    withoutHardware:
      "Roda no seu computador. Guarde em arquivo a resposta da API, para refazer a conta sem consultar de novo.",
    architecture: [
      "Uma etapa baixa e guarda; outra lê o que foi guardado e calcula. A conta pode ser refeita sem rede.",
      "A definição de falha fica num arquivo com data anterior à primeira execução.",
      "Cada medida sai com mediana e com a quantidade de casos usada.",
    ],
    deliverables: [
      {
        id: "definicoes",
        text: "Página com a definição de mudança, publicação e falha, com commit anterior ao do primeiro resultado.",
      },
      {
        id: "programa",
        text: "Programa que, com os dados guardados, dá a mesma tabela na sua máquina e na de outra pessoa.",
      },
      {
        id: "cinco-medidas",
        text: "As cinco medidas em dois períodos, com a quantidade ao lado; onde o dado público não permite calcular, a linha diz isso em vez de estimar.",
      },
      {
        id: "conferencia-manual",
        text: "Três mudanças seguidas à mão, do commit à versão publicada, com a diferença entre a sua conta e a do programa explicada.",
      },
      {
        id: "limites",
        text: "Lista do que os números não dizem sobre aquela equipe e uma comparação que você decidiu não fazer.",
      },
    ],
    proves:
      "Que você mede um processo sem transformar o número em cobrança e sabe defender como ele foi feito.",
    stretchGoals: [
      "Trocar a definição de falha por outra razoável e mostrar quanto a taxa muda.",
      "Rodar o placar no seu próprio repositório e contar o que ele revelou.",
    ],
    safety: "Use só dado público, respeite o limite da API e não publique medida por pessoa.",
  }),

  defineProject("dv-p04-pipeline-que-barra", {
    summary:
      "Um pipeline para dois serviços em linguagens diferentes, atacado por dez mudanças ruins que você mesmo prepara. Ele precisa barrar cada uma, dizer por que, e ainda responder depressa a uma mudança boa.",
    extraTopicIds: ["dv-pipeline-para-muitos"],
    components: [
      "Repositório público com um serviço em Python e outro em Go ou Node.js",
      "GitHub Actions ou ferramenta equivalente",
      "Um comando único de conferência, igual no computador e no pipeline",
      "Dez ramos, cada um com um defeito",
    ],
    withoutHardware:
      "O executor hospedado atende repositório público de estudo. Para rodar na sua máquina, o comando de conferência é o mesmo.",
    architecture: [
      "O que falha mais rápido vem antes: forma, tipos, testes curtos, construção, testes demorados.",
      "Um trabalho final reúne os resultados e é o único exigido para juntar a mudança.",
      "O pipeline começa sem poder de escrita, e cada trabalho pede só o que usa.",
      "O cache tem chave feita do arquivo de trava das dependências.",
    ],
    deliverables: [
      {
        id: "dez-mudancas",
        text: "Dez mudanças ruins, entre elas teste quebrado, YAML torto, permissão larga, título que vira comando, cache velho e trabalho pulado que parece aprovado.",
      },
      {
        id: "quadro-de-barreiras",
        text: "Tabela com o defeito, quem barrou, em quantos segundos e a mensagem lida por quem errou. As dez execuções ficam abertas para conferir.",
      },
      {
        id: "tempo",
        text: "Tempo de uma mudança boa antes e depois, com o desenho do caminho mais comprido e a mediana de dez execuções.",
      },
      {
        id: "peca-externa",
        text: "Ações de terceiros presas ao hash completo e o caminho para atualizá-las por revisão.",
      },
      {
        id: "passou-e-nao-devia",
        text: "O que passou na primeira rodada, a regra que você acrescentou e a mudança boa que ela não pode barrar.",
      },
    ],
    proves:
      "Que o seu pipeline reprova pelo motivo certo e que você sabe onde o tempo dele vai embora.",
    stretchGoals: [
      "Transformar o pipeline num modelo chamado pelos dois repositórios, com versão.",
      "Pedir a outra pessoa uma décima primeira mudança ruim e publicar o resultado, qualquer que seja.",
    ],
    safety:
      "Nunca ligue um executor na sua máquina a repositório público: qualquer pessoa manda código para ele.",
  }),

  defineProject("dv-p05-pacote-com-origem", {
    summary:
      "Uma imagem pequena, construída uma vez, com inventário e assinatura, que passa por três ambientes sem ser refeita. Para fechar, você adultera uma cópia e mostra a recusa acontecendo.",
    extraTopicIds: ["dv-construir-igual", "dv-registro-de-imagens"],
    components: [
      "Um serviço seu com construção em mais de uma etapa",
      "Registro de imagens local, em contêiner",
      "Ferramenta de inventário, de busca de falhas e de assinatura",
      "SOPS com age para um valor cifrado no repositório",
    ],
    withoutHardware:
      "Docker ou Podman num computador comum, com o registro local. A assinatura pode usar um par de chaves de estudo, sem conta em lugar nenhum.",
    architecture: [
      "A imagem é citada pelo resumo; a etiqueta serve para gente ler.",
      "Promover é mudar uma linha em `ambientes/`, por revisão, sem construir de novo.",
      "O inventário fica preso ao resumo, ao lado da imagem.",
      "A entrega confere quem assinou antes de aceitar.",
    ],
    deliverables: [
      {
        id: "imagem",
        text: "Tamanho antes e depois, com a explicação de cada corte, e a imagem rodando sem usuário root.",
      },
      {
        id: "mesmo-resumo",
        text: "Prova de que `teste`, `homologacao` e `producao` rodaram exatamente o mesmo resumo.",
      },
      {
        id: "inventario",
        text: "Inventário guardado junto e resposta, em um comando, à pergunta “esta biblioteca está em qual imagem?”.",
      },
      {
        id: "segredo-cifrado",
        text: "Um valor inventado cifrado no repositório, a troca de quem pode ler e a busca no histórico e nas camadas da imagem sem achar o valor.",
      },
      {
        id: "adulterada",
        text: "Duas recusas gravadas: a imagem alterada depois da assinatura e a imagem assinada por outra identidade.",
      },
    ],
    proves:
      "Que você sabe dizer o que está no ar, de onde veio e por que uma cópia parecida não entra.",
    stretchGoals: [
      "Construir duas vezes em máquinas diferentes e explicar cada diferença de resumo.",
      "Assinar pela identidade do pipeline, sem chave guardada, e conferir a identidade inteira.",
    ],
    safety:
      "Use só segredo inventado. Um valor que entrou no histórico conta como vazado, mesmo depois de apagado.",
  }),

  defineProject("dv-p06-dois-ambientes", {
    summary:
      "Homologação e produção saem do mesmo módulo, na sua própria máquina, com estados separados. Alguém muda algo por fora, e o seu trabalho é achar, decidir e deixar o plano vazio outra vez.",
    extraTopicIds: ["dv-estado-e-trava", "dv-mudar-sem-destruir"],
    components: [
      "OpenTofu com o provedor `docker`",
      "PostgreSQL local para guardar o estado",
      "Um módulo próprio, com versão",
      "Regras em código que leem o plano",
    ],
    withoutHardware:
      "Tudo são redes, volumes e contêineres no seu computador. Não precisa de conta em nuvem, e os comandos são os mesmos.",
    architecture: [
      "Uma pasta fina por ambiente, cada uma com o próprio estado e a mesma versão do módulo.",
      "O pipeline guarda o plano, a revisão lê, e a aplicação usa aquele arquivo guardado.",
      "As regras leem o plano em JSON e recusam porta aberta à rede, recurso sem dono e volume recriado.",
      "Uma conferência agendada avisa só quando há diferença, pela saída 2.",
    ],
    deliverables: [
      {
        id: "modulo",
        text: "Módulo com validação de entradas, um teste que cria e destrói e outro que prova a recusa.",
      },
      {
        id: "desvio",
        text: "Desvio plantado por outra pessoa: o que o plano mostrou, o que ele não mostrou, a decisão sobre cada item e o plano vazio no fim.",
      },
      {
        id: "plano-comentado",
        text: "Revisão de um plano com `-/+`, com a linha que força a recriação apontada e a alternativa sem perda de dado.",
      },
      {
        id: "regra",
        text: "Três mudanças ruins recusadas por regra em código, e uma boa que passa.",
      },
      {
        id: "refazer",
        text: "Um ambiente destruído e refeito só pelos arquivos, com o tempo e a prova de que o outro não foi tocado.",
      },
    ],
    proves:
      "Que você lê um plano antes de aplicar e trata mudança feita por fora como informação, não como bagunça.",
    stretchGoals: [
      "Mover um recurso para dentro do módulo sem destruir nada, com a linha `Plan:` prevista antes.",
      "Cifrar o estado e listar quem ainda consegue ler o conteúdo.",
    ],
    safety:
      "O estado e o plano guardado têm valores secretos. Deixe os dois fora do repositório e não rode plano de gente desconhecida com credencial.",
  }),

  defineProject("dv-p07-balsa-no-cluster", {
    summary:
      "A venda de passagens inteira num cluster local: quatro serviços, uma porta de entrada e regras que dizem quem fala com quem. A entrega principal é a lista do que você tentou e o cluster recusou, com a venda funcionando o tempo todo.",
    extraTopicIds: ["dv-quando-usar-cluster", "dv-investigar-no-cluster"],
    components: [
      "Cluster kind com três nós e um controlador de rede que aplica regra",
      "Quatro serviços pequenos, um banco e um serviço de mensagens",
      "Entrada pela Gateway API",
      "Kustomize ou Helm, com uma pasta por ambiente",
    ],
    withoutHardware:
      "Reserve de 2 a 3 GB de memória livre e desligue o que não estiver usando. Com menos, use um nó só e duas cópias apenas do `bilhete`.",
    architecture: [
      "Só a entrada recebe conexão de fora; os serviços se falam pelo nome.",
      "Cada serviço tem conta própria, pedido, limite e as duas sondas, e a de vida não consulta vizinho.",
      "A rede começa negando entrada e saída, e cada ligação necessária tem uma regra.",
      "Uma política recusa imagem sem resumo, contêiner como root e carga sem dono.",
    ],
    deliverables: [
      {
        id: "compra-completa",
        text: "Uma compra atravessando os quatro serviços pela entrada, com o comando que outra pessoa roda para repetir.",
      },
      {
        id: "o-que-nao-passa",
        text: "Tabela “tentativa, esperado, aconteceu” com pelo menos dez recusas: rede, permissão, cota, imagem e contêiner anexado.",
      },
      {
        id: "sem-parar",
        text: "Contagem de falhas de um programa que compra a cada segundo enquanto a cerca é fechada.",
      },
      {
        id: "conta-de-espaco",
        text: "Quantas cópias cabem, prevista no papel antes, e o que o cluster respondeu quando a cota acabou.",
      },
      {
        id: "tres-defeitos",
        text: "Três defeitos plantados por outra pessoa, com o primeiro comando, a prova e o tempo até a causa.",
      },
      {
        id: "vale-a-pena",
        text: "Página com a decisão: para este caso, cluster ou um servidor com contêineres, e o que faria você mudar de ideia.",
      },
    ],
    proves:
      "Que você sabe pôr serviços num cluster, limitar o estrago de um deles e dizer quando não precisava de cluster.",
    stretchGoals: [
      "Trocar a versão do Kubernetes com os serviços no ar e contar as falhas.",
      "Escrever os desvios que a sua cerca ainda não impede, com o que faltaria para impedir.",
    ],
    safety:
      "Prenda as portas do cluster em `127.0.0.1` e confira o contexto do `kubectl` antes de apagar qualquer coisa.",
  }),

  defineProject("dv-p08-da-queixa-ao-culpado", {
    summary:
      "Cinco defeitos sorteados, quatro serviços e uma frase de reclamação para cada um. Você parte da frase, escolhe a pergunta, usa métrica, registro ou rastro e chega ao serviço culpado com o relógio contando.",
    extraTopicIds: ["dv-pergunta-antes-do-painel"],
    components: [
      "Os quatro serviços com nome, versão e ambiente em todo sinal",
      "OpenTelemetry Collector, Prometheus, Loki, Tempo e Grafana",
      "Sonda de fora que confere texto, tempo e certificado",
      "Script lacrado que sorteia e aplica o defeito",
    ],
    withoutHardware:
      "A pilha ocupa perto de 1 GB. Rode os serviços com Compose, sem cluster. Se apertar, ligue Loki ou Tempo só na hora de usar.",
    architecture: [
      "Os serviços mandam tudo ao coletor, que tira dado pessoal antes de guardar.",
      "Do gráfico se chega ao registro, e do registro ao rastro, pelo identificador do pedido.",
      "O painel principal responde “dá para comprar agora?” e é carregado de arquivo.",
      "A sonda fica fora da rede dos serviços e tem aviso próprio.",
    ],
    deliverables: [
      {
        id: "cinco-casos",
        text: "Para cada defeito: a queixa, a pergunta, o sinal que respondeu, o culpado e os minutos até achar. Um deles precisa ser demora sem erro.",
      },
      {
        id: "lacre",
        text: "O sorteio aberto só no fim, com a conferência feita por outra pessoa e os erros de diagnóstico mantidos no relato.",
      },
      {
        id: "painel",
        text: "Painel de até seis gráficos, com marca de publicação, testado com alguém que nunca o viu.",
      },
      {
        id: "sem-dado-pessoal",
        text: "Busca por um documento inventado nos três lugares onde o sinal é guardado, sem achar nada.",
      },
      {
        id: "o-que-faltou",
        text: "Dois sinais que você acrescentou por causa dos casos e um que desligou, com o motivo.",
      },
    ],
    proves:
      "Que você investiga por pergunta e prova, e que os seus sinais servem a quem não escreveu o serviço.",
    stretchGoals: [
      "Repetir os cinco casos um mês depois, com novo sorteio, e comparar os tempos.",
      "Desligar a medição de um serviço e mostrar como o buraco aparece no rastro.",
    ],
    safety:
      "Use só dado inventado: registro e rastro guardam o que passa por eles, inclusive documento e chave.",
  }),

  defineProject("dv-p09-canario-com-freio", {
    summary:
      "Uma versão nova recebe uma fatia pequena das compras, um controlador compara os números e decide sozinho. A versão ruim volta sem ninguém apertar nada, e você sabe contar quantos pedidos sofreram.",
    extraTopicIds: ["dv-trocar-sem-perder-pedido", "dv-servicos-que-combinam"],
    components: [
      "Cluster local com Argo CD, Argo Rollouts e Prometheus",
      "Repositório com uma pasta por ambiente",
      "Gerador de carga com volume suficiente para decidir",
      "PostgreSQL com uma tabela de reservas inventadas",
    ],
    withoutHardware:
      "Cabe num cluster de um nó, com painel e registros desligados. A parte do banco roda com um contêiner só.",
    architecture: [
      "O cluster puxa do repositório; ninguém publica com `kubectl`.",
      "A regra do canário tem condição de sucesso, de falha e o que fazer quando não há dado.",
      "A mudança de coluna anda em etapas: acrescentar, escrever nas duas, preencher em lotes, trocar a leitura e só então tirar.",
      "A volta é um `git revert` só do serviço, sem a migração.",
    ],
    deliverables: [
      {
        id: "tres-versoes",
        text: "Três publicações: a boa chega ao fim, a que erra em parte das compras volta sozinha e a sem tráfego para como inconclusiva.",
      },
      {
        id: "pedidos-perdidos",
        text: "Quantas compras falharam até a volta, contadas do lado de quem compra, contra a sua previsão escrita antes.",
      },
      {
        id: "conta-do-volume",
        text: "Programa que diz quantos pedidos a análise precisa para separar uma versão ruim de um dia de azar.",
      },
      {
        id: "coluna-em-etapas",
        text: "Mudança de coluna com venda ligada, mostrando a versão anterior funcionando sobre o banco novo em cada etapa.",
      },
      {
        id: "volta-cronometrada",
        text: "Tempo separado em perceber, decidir, voltar e confirmar, em três ensaios, e o que você mudou entre eles.",
      },
    ],
    proves:
      "Que você publica com um freio que funciona sem gente olhando e conhece o caso em que ele não basta.",
    stretchGoals: [
      "Pedir um defeito que a sua regra não pega e melhorar a regra sem barrar a versão boa.",
      "Ligar uma chave de liberação que desliga a novidade sem publicar de novo.",
    ],
    safety:
      "Dado errado gravado antes da volta continua gravado. Ensaie a reparação numa cópia do banco.",
  }),

  defineProject("dv-p10-vespera-de-feriado", {
    summary:
      "A empresa de balsas tem um feriado na sexta. Você combina a meta, testa o alarme, descobre onde o sistema engasga, provoca uma falha com hora para parar e refaz o ambiente do zero com o cronômetro ligado.",
    extraTopicIds: ["dv-indicador-do-usuario", "dv-disponibilidade-em-cadeia"],
    components: [
      "Dois ou mais serviços seus com banco",
      "Prometheus com regras de alerta testadas pelo `promtool`",
      "k6 ou gerador equivalente",
      "Toxiproxy ou outro jeito de estragar a rede de propósito",
    ],
    withoutHardware:
      "Rode uma parte por vez: carga, falha e retomada não precisam dividir a memória. O gerador na mesma máquina rouba processador; anote isso no resultado.",
    architecture: [
      "O indicador mede compra concluída, no ponto mais perto de quem usa.",
      "O alerta olha o ritmo de consumo do orçamento de erro em duas janelas.",
      "O experimento tem hipótese com número, alcance limitado e parada automática.",
      "O ambiente nasce de repositório, segredo e cópia do banco, nesta ordem escrita.",
    ],
    deliverables: [
      {
        id: "meta-assinada",
        text: "Meta com a frase de quem usa, o orçamento em compras e o combinado do que para quando ele acaba, aceito por outra pessoa.",
      },
      {
        id: "alerta-testado",
        text: "Arquivo do `promtool` que passa com a regra certa e reprova com a regra estragada.",
      },
      {
        id: "joelho",
        text: "Tabela de degraus de carga com o ponto em que a demora dispara, o que encheu primeiro e a folga escolhida.",
      },
      {
        id: "falha-provocada",
        text: "Ficha de uma falha com hipótese, resultado, hora da parada automática e a mesma falha repetida depois do conserto.",
      },
      {
        id: "do-zero",
        text: "Ambiente refeito do zero por outra pessoa, só com o roteiro, comparado com o prazo e a perda que você prometeu.",
      },
      {
        id: "folha-da-vespera",
        text: "Uma página com o que está pronto, quem decide e o que será desligado primeiro se apertar.",
      },
    ],
    proves:
      "Que você transforma “precisa aguentar” em conta, ensaio e decisão combinada antes do dia difícil.",
    stretchGoals: [
      "Esconder um limite no serviço de um colega, trocar os papéis e comparar os joelhos.",
      "Repetir a retomada com uma peça faltando no repositório e medir quanto ela custou.",
    ],
    safety:
      "Carga e falha só contra sistema seu. Mandar tráfego de teste a serviço dos outros é ataque.",
  }),

  defineProject("dv-p11-incidente-de-ensaio", {
    summary:
      "Alguém planta um defeito que você não conhece. Três pessoas atendem com papéis definidos, registram a hora de tudo e, dias depois, publicam uma análise que muda o sistema em vez de apontar culpado.",
    extraTopicIds: ["dv-plantao-que-se-sustenta"],
    components: [
      "Um laboratório seu com sinais e carga ligada",
      "Lista de defeitos em envelope ou arquivo lacrado",
      "Documento de incidente aberto a todos os papéis",
      "Relógio único e canal de avisos",
    ],
    withoutHardware:
      "Sozinho, sorteie o defeito de um script que você não relê, conduza e opere, e escreva os avisos como se houvesse gente esperando.",
    architecture: [
      "Uma pessoa conduz e não digita comando; outra opera, uma mudança por vez; a terceira comunica.",
      "Cada linha do documento tem hora, quem disse e o efeito observado.",
      "O incidente fecha por critério escrito antes, não por alívio.",
      "O trabalho repetido vira botão com limite de uso e saída própria quando ele se recusa a agir.",
    ],
    deliverables: [
      {
        id: "registro-da-hora",
        text: "Documento com início real, alarme, declaração, mitigação, causa e encerramento, separando o que se sabia do que se supunha.",
      },
      {
        id: "avisos",
        text: "Avisos enviados na ordem, cada um com impacto, o que está sendo feito e a hora do próximo.",
      },
      {
        id: "analise",
        text: "Análise de até duas páginas com condições, não culpados, e três ações com dono, data e prova de conclusão.",
      },
      {
        id: "botao-com-freio",
        text: "Roteiro que virou comando: três usos por hora, a quarta chamada se recusa e chama gente, provado com chamadas simultâneas.",
      },
      {
        id: "reteste",
        text: "O mesmo defeito plantado de novo depois das ações, com os tempos comparados.",
      },
    ],
    proves:
      "Que você trabalha com calma sob pressão, registra o que fez e tira do incidente um conserto que dá para conferir.",
    stretchGoals: [
      "Trocar os papéis e repetir com outro defeito.",
      "Juntar dois defeitos ao mesmo tempo e mostrar quando a equipe percebeu.",
    ],
    safety:
      "Combine a hora, o alcance e a palavra que encerra o ensaio. Quem não participa precisa saber que não é de verdade.",
  }),

  defineProject("dv-p12-plataforma-de-bolso", {
    summary:
      "Uma pessoa preenche nome, dono e tipo, abre um pedido e recebe um serviço no ar, com pipeline, painel, meta e conta. É o projeto de entrevista: reúne o que veio antes num repositório que qualquer avaliador liga, quebra e recupera.",
    extraTopicIds: ["dv-pipeline-para-muitos", "dv-agente-na-operacao"],
    components: [
      "Repositório com modelo de serviço e gerador",
      "Cluster local que puxa a configuração do Git",
      "Pipeline comum, painel e meta criados pelo modelo",
      "Ficha de catálogo com dono e centro de conta",
      "Quatro comandos: subir, conferir, quebrar e apagar",
    ],
    withoutHardware:
      "Escreva a memória medida na primeira linha do README. Ofereça um modo menor, sem cluster, para quem tem computador modesto.",
    architecture: [
      "O pedido é uma mudança em arquivo; a revisão confere nome, dono e limite, e o resto é automático.",
      "O modelo tem versão, e a melhoria chega aos serviços existentes por pedido de revisão.",
      "Todo recurso leva o dono, e o gasto sai repartido por ele com a regra escrita.",
      "Sair do caminho pronto é permitido, e a página diz o que a pessoa passa a cuidar sozinha.",
    ],
    deliverables: [
      {
        id: "servico-novo",
        text: "Tempo do pedido ao primeiro acesso, medido com alguém que nunca viu o projeto, e o que travou essa pessoa.",
      },
      {
        id: "pedido-recusado",
        text: "Nome repetido, dono inexistente e limite absurdo recusados, com mensagem que diz como consertar.",
      },
      {
        id: "liga-quebra-recupera",
        text: "Numa máquina limpa: `./subir.sh`, `./quebrar.sh versao-ruim`, a volta sozinha com pedidos perdidos contados e `./apagar.sh` sem deixar resto.",
      },
      {
        id: "atualizacao-do-modelo",
        text: "Versão 2 do modelo levada a dois serviços por revisão, sem apagar o que cada um mudou.",
      },
      {
        id: "conta",
        text: "Relatório do gasto por dono com valores inventados, soma conferida e a parte ociosa à vista.",
      },
      {
        id: "decisoes",
        text: "Três decisões escritas com o que foi descartado, a meta do projeto e a lista do que ficou de fora.",
      },
      {
        id: "apresentacao",
        text: "Dez minutos gravados: o desenho, uma quebra ao vivo e a pergunta mais difícil que você recebeu.",
      },
    ],
    proves:
      "Que você constrói para outras equipes, mede se ajudou e explica as escolhas a quem vai contratar.",
    stretchGoals: [
      "Dar a um assistente uma conta só de leitura e medir se ele acerta a causa em cinco casos guardados, sem dado pessoal.",
      "Pedir a uma segunda pessoa que crie e apague um serviço sem falar com você.",
    ],
    safety:
      "Rode um verificador de segredos no histórico inteiro antes de abrir o repositório ao público.",
  }),
];
