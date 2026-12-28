import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_06: Topic[] = [
  defineTopic("dv-infra-em-arquivo", {
    summary:
      "Sair da tela e descrever rede, volume e contêiner em arquivo com OpenTofu: planejar, ler o plano atrás do que será recriado, aplicar e destruir, tudo com contêineres na própria máquina.",
    why: "Ninguém lembra por que a porta 8082 está aberta nem que memória o `embarque` tem em produção. Quem montou pela tela saiu, e refazer o ambiente depende de fotos de tela antigas. Escrita em arquivo, a infraestrutura ganha revisão, histórico e volta. Ganha também um comando capaz de apagar tudo em segundos, e por isso a habilidade central deste tópico é ler o plano, não escrever o arquivo.",
    subtopics: [
      {
        id: "dv-infra-em-arquivo--o-que-a-tela-perde",
        text: "O que a tela não guarda: o motivo, quem fez, a ordem, o valor anterior. Refazer vira memória de alguém. No arquivo, cada escolha tem autor e data no histórico, e a revisão acontece antes de existir algo para consertar",
      },
      {
        id: "dv-infra-em-arquivo--descrever-planejar-aplicar-destruir",
        text: "Quatro momentos: descrever o desejo, `tofu plan` para comparar com o que existe, `tofu apply` para fazer a diferença, `tofu destroy` para desfazer. É a ideia de rodar duas vezes e dar no mesmo, agora para rede, volume e contêiner",
      },
      {
        id: "dv-infra-em-arquivo--ler-o-plano",
        text: "Leia o plano de baixo para cima: primeiro a linha `Plan:`, com quantos nascem, mudam e somem. `~` altera no lugar, `-/+` destrói e cria de novo, e `# forces replacement` aponta a linha culpada. Mudar uma variável de ambiente de um contêiner recria o contêiner; num banco, a mesma marca pode levar o dado",
      },
      {
        id: "dv-infra-em-arquivo--plano-guardado",
        text: "`tofu plan -out=plano.bin` e depois `tofu apply plano.bin` executam exatamente o que foi lido. Se o ambiente mudou no intervalo pela própria ferramenta, a aplicação para com `Saved plan is stale`. Esse arquivo carrega valores secretos em claro, a menos que você o cifre (próximo tópico)",
      },
      {
        id: "dv-infra-em-arquivo--provedor-e-trava-de-versao",
        text: "O provedor é o programa que fala com o Docker, a nuvem ou o DNS. Declare a faixa de versão e guarde no Git o `.terraform.lock.hcl`, que fixa a versão exata e as somas; sem ele, dois colegas aplicam com provedores diferentes. A pasta `.terraform` fica fora do histórico",
      },
      {
        id: "dv-infra-em-arquivo--variavel-e-saida",
        text: "Variável é a entrada, com tipo e texto de ajuda; saída é o que outra peça precisa saber, como um endereço. `sensitive = true` esconde da tela, e só dela: `tofu output -raw` mostra o valor, e ele está inteiro no arquivo de estado",
      },
      {
        id: "dv-infra-em-arquivo--dependencia-descoberta",
        text: "Quando o contêiner cita `docker_network.balsa.name`, a ferramenta entende que a rede vem antes e, na destruição, sai depois. Escrever o nome da rede como texto quebra esse laço. `depends_on` fica para a ligação que não aparece em valor nenhum",
      },
      {
        id: "dv-infra-em-arquivo--comecar-sem-nuvem",
        text: 'Comece com o provedor `docker`: rede, volume e contêiner nascem na sua máquina, sem conta e sem cobrança, e todo comando é o mesmo que serviria para nuvem. Publique portas com `ip = "127.0.0.1"`; sem essa linha, o padrão abre para a rede inteira',
      },
      {
        id: "dv-infra-em-arquivo--quando-nao-usar-e-licenca",
        text: "Quando não usar: uma máquina só, que muda uma vez por ano, ou o que vive por dentro do sistema (pacote, arquivo, serviço), que é assunto do Ansible. OpenTofu nasceu do Terraform depois da mudança de licença de 2023; a linguagem é quase a mesma, e recursos como a cifra do estado já os separam. Escolha um e trave",
      },
    ],
    tools: [
      "OpenTofu",
      "Docker Engine e o provedor `kreuzwerker/docker`",
      "`tofu fmt`, `tofu validate` e `tofu show`",
      "Git, com `.terraform/` e `*.tfstate*` no `.gitignore`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: introdução",
        url: "https://opentofu.org/docs/intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: o ciclo de escrever, planejar e aplicar",
        url: "https://opentofu.org/docs/intro/core-workflow/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: comando de plano",
        url: "https://opentofu.org/docs/cli/commands/plan/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: arquivo de trava dos provedores",
        url: "https://opentofu.org/docs/language/files/dependency-lock/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Provedor Docker no registro do OpenTofu",
        url: "https://search.opentofu.org/provider/kreuzwerker/docker/latest",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que explique um plano que você já leu e marcou, e compare as marcas. Ela é boa em traduzir a saída e fraca em saber o que há dentro de cada recurso: se o volume guarda venda de passagem, só você sabe. Nunca deixe um assistente rodar `apply` ou `destroy` sozinho.",
      prompt:
        "Vou colar um plano do OpenTofu. Quero aprender a ler, então primeiro responda só às perguntas; a explicação vem depois.\n\nO que eu queria fazer: [uma frase]\nRecursos que guardam dado: [liste]\nPlano, sem valores secretos:\n[cole]\n\n1. Quantos recursos nascem, mudam no lugar, são recriados e somem? Cite o endereço de cada um.\n2. Para cada recriação, qual linha obriga? Existe jeito de obter o mesmo efeito sem recriar, neste provedor? Se não souber, diga.\n3. Que mudança do plano não tem relação com o que eu queria fazer? Isso costuma ser desvio, versão de provedor ou valor calculado; separe os três.\n4. Se eu aplicar agora, o que fica fora do ar e em que ordem?\n5. O que eu perco e não volta com um novo `apply`?\n\nTermine com uma frase começando por “Eu não aplicaria se…”.",
    },
    challenge:
      "Descreva em arquivo uma rede e dois serviços da balsa em contêiner, com porta só em `127.0.0.1`. Aplique, confira pelo próprio serviço e rode o plano de novo até ele dizer que não há mudança. Depois faça quatro alterações, uma por vez (memória, variável de ambiente, nome da rede, imagem) e, antes de rodar o plano, escreva se vai alterar no lugar ou recriar. Entregue o código, a tabela de palpites com o acerto, o plano comentado da pior mudança e a prova de que `destroy` seguido de `apply` refaz tudo sem nenhum passo manual.",
    mastery: [
      "Lê um plano e aponta a linha que obriga a recriação.",
      "Aplica exatamente o plano que foi lido e explica quando ele é recusado.",
      "Refaz o ambiente inteiro do zero, sem passo à mão.",
      "Diz em uma frase quando descrever em arquivo não compensa.",
    ],
    selfCheck: [
      {
        question:
          "O plano diz `1 to add, 0 to change, 1 to destroy`, e eu só mudei uma linha. É erro?",
        answer:
          "Provavelmente não. Alguns campos não podem ser alterados com o recurso de pé, então a ferramenta apaga e cria. Procure `# forces replacement` no plano. A pergunta que importa vem depois: esse recurso guarda dado ou recebe tráfego? Um contêiner sem estado volta em segundos; um volume recriado volta vazio.",
      },
      {
        question: "Marquei a senha com `sensitive`. Ela está protegida?",
        answer:
          "Ela some da tela e do comentário da revisão, o que já ajuda. Continua em texto puro no estado e no plano guardado, e quem roda `tofu output -raw` a vê. Proteção de verdade é não passar pelo OpenTofu quando der, usar valor que não é gravado quando o provedor aceita, e cifrar o estado.",
      },
      {
        question: "Apliquei, e o plano seguinte ainda quer mudar a memória. O que houve?",
        answer:
          "Alguém preencheu um valor que você não declarou. No ensaio, o Docker definiu sozinho o limite de troca junto com o de memória, e o plano queria apagá-lo para sempre. Declare o campo com o valor certo e rode de novo. Plano que nunca fica vazio treina a equipe a ignorar diferença, e a próxima pode ser séria.",
      },
    ],
  }),
  defineTopic("dv-estado-e-trava", {
    summary:
      "Abrir o arquivo de estado, ver o que ele lembra e expõe, guardá-lo num lugar comum com trava, cifrar, dividir por risco e ensaiar a volta de uma versão.",
    why: "O estado é a memória da ferramenta: liga o nome no arquivo ao objeto real. Perdido, ela tenta criar tudo de novo; editado por duas pessoas ao mesmo tempo, passa a mentir; copiado, entrega as senhas. E ele nasce, por padrão, como um arquivo comum na pasta do projeto, em texto puro e legível por outras contas da máquina.",
    subtopics: [
      {
        id: "dv-estado-e-trava--abrir-o-estado",
        text: "Abra o seu: `tofu state list` mostra os endereços, e o arquivo `terraform.tfstate` é JSON com o identificador real de cada objeto e todos os campos lidos. O `serial` cresce a cada gravação, e `lineage` diz de que história aquele estado faz parte",
      },
      {
        id: "dv-estado-e-trava--por-que-guarda-senha",
        text: "Ele guarda senha porque guarda todo campo, inclusive a variável de ambiente do contêiner e a saída marcada como `sensitive`. Procure com `grep` um valor de mentira que você passou: no ensaio ele estava lá duas vezes, num arquivo com leitura liberada para qualquer conta da máquina",
      },
      {
        id: "dv-estado-e-trava--fora-do-git",
        text: "Fora do Git, sempre: o histórico guardaria toda senha antiga, e o Git não trava ninguém. Se já entrou, trate o que estava escrito como vazado e troque. Ponha `*.tfstate*` no `.gitignore` antes do primeiro `apply`, com o asterisco no fim para pegar a cópia `.backup`",
      },
      {
        id: "dv-estado-e-trava--lugar-comum",
        text: 'Com mais de uma pessoa, o estado mora num lugar comum que sabe travar: armazenamento de objetos, PostgreSQL (`backend "pg"`, bom para estudar sem conta) ou outro da lista oficial. Quem lê esse lugar lê os segredos; dê acesso como daria ao cofre',
      },
      {
        id: "dv-estado-e-trava--trava-e-trava-presa",
        text: "A trava impede duas aplicações juntas, e a mensagem mostra quem segura, o que faz e o número. Use `-lock-timeout=60s` para esperar. Trava presa por queda sai com `tofu force-unlock NUMERO`, e só depois de falar com a pessoa citada: soltar a de quem ainda aplica estraga o estado",
      },
      {
        id: "dv-estado-e-trava--cifrar-estado-e-plano",
        text: "O bloco `encryption` cifra estado e plano com uma frase ou com chave de um serviço. Para sair do texto puro, declare `fallback` com `unencrypted`, aplique, e depois retire o `fallback` e ligue `enforced`. Perder a chave é perder o estado: guarde-a em dois lugares, longe dele",
      },
      {
        id: "dv-estado-e-trava--o-que-a-cifra-nao-cobre",
        text: "Quem tem a chave abre tudo: `tofu state pull` e `tofu show -json` devolvem o conteúdo em claro. O arquivo JSON que o pipeline gera para as regras é o vazamento mais fácil de esquecer; não o guarde como resultado da rodada. As versões antigas também seguem sem cifra: levar o estado para outro lugar deixou um `terraform.tfstate.backup` em claro na pasta, e o `grep` não acha a senha num plano guardado antes, que é compactado. Procure e apague os dois",
      },
      {
        id: "dv-estado-e-trava--dividir-por-alcance",
        text: "Divida pelo tamanho do estrago: rede e banco, que mudam pouco, num estado; serviços, que mudam todo dia, em outro. Um erro no segundo não alcança o primeiro, a trava segura menos gente, e a permissão pode ser diferente. Dividir demais faz cada mudança atravessar cinco pastas",
      },
      {
        id: "dv-estado-e-trava--copia-e-volta",
        text: "Ligue o histórico de versões no lugar do estado e ensaie a volta: `tofu state pull` para guardar, `tofu state push` para devolver. A ferramenta recusa um `serial` mais velho sem `-force`, e isso é um aviso, não um incômodo. Nunca edite o JSON à mão; há comando ou bloco para cada caso",
      },
    ],
    tools: [
      "`tofu state list`, `pull` e `push`",
      "PostgreSQL em contêiner, como lugar comum do estado",
      "Bloco `encryption` do OpenTofu",
      "`jq`, para ler o estado sem alterar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: estado",
        url: "https://opentofu.org/docs/language/state/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: trava",
        url: "https://opentofu.org/docs/language/state/locking/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: cifra de estado e plano",
        url: "https://opentofu.org/docs/language/state/encryption/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: dado sensível no estado",
        url: "https://opentofu.org/docs/language/state/sensitive-data/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: estado em PostgreSQL",
        url: "https://opentofu.org/docs/language/settings/backends/pg/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não cole estado em conversa nenhuma: ele tem segredo mesmo quando não parece. Descreva os recursos por nome e peça à IA uma proposta de divisão, com o que cada parte lê da outra. Depois faça a pergunta que ela costuma pular: quem, hoje, consegue ler esse arquivo?",
      prompt:
        "Preciso decidir onde guardar e como dividir o estado do OpenTofu. Não vou colar o estado, só a descrição.\n\nRecursos por tipo e quantidade: [liste]\nQuais guardam dado: [liste]\nQuem aplica hoje e de onde: [pessoas, pipeline]\nFrequência de mudança de cada grupo: [diária, mensal, rara]\nOnde o estado está agora: [pasta, Git, lugar comum]\n\nEntregue:\n1. Uma divisão em no máximo quatro estados, com o pior estrago possível de um `destroy` errado em cada um.\n2. O que um estado precisa saber do outro e como passar isso sem dar leitura do estado inteiro.\n3. Quem lê e quem escreve cada um, e com que identidade.\n4. O passo a passo para cifrar um estado que hoje está em texto puro, com a volta caso a chave não abra, e o que fazer com as cópias antigas.\n5. O que eu digito quando a trava ficar presa, incluindo a conversa que vem antes do comando.\n\nSe eu estiver em situação de vazamento (estado no Git, por exemplo), comece por aí.",
    },
    challenge:
      "Aplique um projeto pequeno com uma senha inventada e ache-a no estado e no plano guardado. Leve o estado para um PostgreSQL local, abra o projeto em duas pastas e aplique nas duas ao mesmo tempo: guarde a mensagem da trava e repita com espera. Ligue a cifra, prove que o valor sumiu da pasta do projeto e do banco (`pg_dump` o escreve como texto) e mostre dois comandos que ainda o revelam. Por fim, guarde uma cópia, mude algo e tente devolver a versão antiga. Entregue as mensagens, o desenho da divisão para os quatro serviços e a lista de quem poderia ler o estado em cada etapa.",
    mastery: [
      "Mostra no próprio estado um valor que não deveria estar em texto puro.",
      "Explica a mensagem da trava e o que faz antes de soltá-la.",
      "Migra um estado para cifrado e prova que ninguém ficou sem acesso.",
      "Defende uma divisão pelo pior estrago, e não pela pasta mais arrumada.",
    ],
    selfCheck: [
      {
        question: "Perdemos o arquivo de estado. Perdemos a infraestrutura?",
        answer:
          "Não: rede, contêiner e banco seguem funcionando. O que se perdeu foi a ligação entre o código e eles, e um `apply` agora tentaria criar tudo de novo, batendo em nomes repetidos ou duplicando. O caminho é voltar uma cópia do estado. Sem cópia, adota-se recurso por recurso com `import` até o plano ficar vazio.",
      },
      {
        question: "A trava está presa há uma hora e a pessoa saiu para almoçar. Solto?",
        answer:
          "Descubra se ainda há processo rodando: a mensagem diz quem e em que máquina, e o pipeline mostra a rodada. Se a aplicação morreu, solte e rode um plano antes de qualquer coisa, porque ela pode ter parado no meio. Se você não consegue confirmar, espere. Uma hora de atraso custa menos que um estado escrito por dois.",
      },
      {
        question:
          "Ciframos o estado. O pipeline pode guardar o plano em JSON para as regras lerem?",
        answer:
          "Pode gerar e ler, não guardar à vista. O `tofu show -json` abre a cifra e escreve tudo em claro, inclusive o que estava marcado como sensível. Gere na mesma rodada, confira as regras, apague, e publique na revisão só o resumo de texto.",
      },
    ],
  }),
  defineTopic("dv-modulo-com-contrato", {
    summary:
      "Transformar um conjunto repetido em módulo com entrada conferida, saída prometida, versão e exemplo que serve de teste, e usá-lo em `homologacao` e `producao` com valores e estados separados.",
    why: "Começa com a pasta `producao` copiada para `homologacao`. Seis meses depois, as duas têm diferenças que ninguém escolheu, e o ensaio já não ensaia nada. O módulo resolve quando é uma promessa pequena: diga nome, imagem, porta e dono, receba um serviço no padrão da casa. Resolve mal quando vira uma casca com cinquenta opções, mais difícil de usar que o recurso original.",
    subtopics: [
      {
        id: "dv-modulo-com-contrato--repetir-ou-criar",
        text: "Repita até o terceiro uso. Com dois, você ainda não sabe o que varia de verdade, e um módulo errado custa mais que uma cópia. Bom sinal para criar: três lugares que precisam mudar juntos. Mau sinal: só esconder um recurso atrás de outro nome",
      },
      {
        id: "dv-modulo-com-contrato--entrada-que-ensina",
        text: "Entrada com `type`, `description` e `validation`: `prod` é recusado com a frase “Ambiente deve ser teste, homologacao ou producao”, antes de tocar em algo. Sem valor padrão no que precisa ser decidido, como o dono; com padrão no que é gosto da casa, como a memória",
      },
      {
        id: "dv-modulo-com-contrato--saida-como-promessa",
        text: "Saída é promessa: quem usa o módulo depende de `endereco`, não do contêiner por dentro. Assim você troca a peça interna sem avisar ninguém. Tirar ou renomear uma saída quebra quem usa, e por isso pede número de versão novo",
      },
      {
        id: "dv-modulo-com-contrato--casca-de-cinquenta-opcoes",
        text: "O módulo que repassa cinquenta opções não decide nada e envelhece junto com o provedor. Para cada entrada, pergunte quem já precisou de um valor diferente. Se ninguém, fixe dentro. Quem precisa de tudo usa o recurso direto",
      },
      {
        id: "dv-modulo-com-contrato--versao-em-etapas",
        text: "Quem usa aponta para uma versão: etiqueta do Git (`?ref=v1.2.0`) quando o módulo mora em outro repositório, ou a própria revisão quando mora junto. Atualize primeiro `homologacao`, leia o plano, depois `producao`. Apontar para o ramo principal faz a mudança de um colega chegar à produção sem ninguém pedir",
      },
      {
        id: "dv-modulo-com-contrato--mesmo-modulo-estados-separados",
        text: "Uma pasta por ambiente, bem fina: chama o módulo, passa os valores e tem o próprio estado e a própria credencial. Os espaços de trabalho (`tofu workspace`) dividem o mesmo código e o mesmo lugar de estado; a documentação não os indica quando o acesso precisa ser diferente",
      },
      {
        id: "dv-modulo-com-contrato--exemplo-que-vira-teste",
        text: "Uma pasta `tests/` com um uso mínimo: `tofu test` cria, confere e destrói. Teste as duas metades: que o ambiente desconhecido é recusado (`expect_failures`) e que a porta nasceu presa a `127.0.0.1`. O exemplo da documentação passa a ser o que roda, e não envelhece",
      },
      {
        id: "dv-modulo-com-contrato--o-que-nao-esconder",
        text: "Não esconda o que assusta: que o recurso guarda dado, que uma mudança recria, o que custa. Escreva no começo do módulo o que ele cria e o que destrói. Trava como `prevent_destroy` dentro do módulo precisa aparecer na documentação, senão vira mistério numa madrugada",
      },
    ],
    tools: [
      "OpenTofu, com `variable`, `output` e `validation`",
      "`tofu test`, com arquivos `.tftest.hcl`",
      "Etiqueta do Git como versão do módulo",
      "Uma pasta fina por ambiente",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: criar módulos",
        url: "https://opentofu.org/docs/language/modules/develop/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: variáveis e regras de validação",
        url: "https://opentofu.org/docs/language/values/variables/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: de onde vem um módulo",
        url: "https://opentofu.org/docs/language/modules/sources/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: espaços de trabalho e quando não usar",
        url: "https://opentofu.org/docs/language/state/workspaces/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA os dois ambientes copiados e peça a lista de diferenças, separando as escolhidas das acidentais. Só depois peça o módulo, com limite de entradas. Ela tende a parametrizar tudo; para cada entrada proposta, exija o nome de quem usaria um valor diferente.",
      prompt:
        "Tenho dois ambientes que nasceram de cópia de pasta e quero um módulo pequeno.\n\nArquivos de homologação:\n[cole, sem segredo]\nArquivos de produção:\n[cole, sem segredo]\nQuem mais usaria isso nos próximos meses: [equipes ou ninguém]\n\nTrabalhe em etapas e pare depois da primeira:\n1. Tabela das diferenças: linha, valor em cada lado, escolha ou acidente, por quê. Pergunte quando não der para saber.\n2. (Depois da minha resposta) o contrato: no máximo oito entradas, cada uma com tipo, ajuda e regra; as saídas que alguém realmente usa.\n3. O que você decidiu fixar dentro do módulo e quem reclamaria.\n4. Dois testes que criam e destroem, e um que prova a recusa de um valor errado.\n5. A ordem para trocar as pastas atuais pelo módulo sem recriar nada, com o plano que espero ver em cada passo.\n\nNão invente argumento do provedor: aponte a página da documentação para os que eu preciso conferir.",
    },
    challenge:
      "Escreva o módulo `servico` para os serviços da balsa, com no máximo oito entradas, regra de validação em três delas e duas saídas. Use em `homologacao` e `producao` por pastas finas, cada uma com o próprio estado. Escreva um teste que cria e destrói e outro que prova a recusa. Publique a versão 1.0.0 com etiqueta, faça uma mudança que quebra quem usa e lance a 2.0.0, atualizando um ambiente por vez. Entregue o módulo, os dois planos da atualização, a saída do teste e um parágrafo sobre uma entrada que você decidiu não criar.",
    mastery: [
      "Diz por que cada entrada existe e quem usa um valor diferente do padrão.",
      "Mostra um valor errado recusado com frase que ensina.",
      "Atualiza o módulo num ambiente sem que o outro mude.",
      "Explica por que os dois ambientes não dividem estado nem credencial.",
    ],
    selfCheck: [
      {
        question: "Homologação e produção podem ter diferenças?",
        answer:
          "Podem e devem: quantidade de cópias, tamanho, endereço. O que não pode é a diferença que ninguém escolheu. Com um módulo só, tudo o que difere aparece em poucas linhas nas duas pastas finas, e qualquer pessoa lê a lista em um minuto. O que não está nela é igual.",
      },
      {
        question: "Por que não usar `tofu workspace` e uma pasta só?",
        answer:
          "Serve para cópias passageiras do mesmo ambiente, como um teste de ramo. Para produção, dividir código, lugar de estado e credencial aumenta a chance de aplicar no lugar errado, porque só um nome escolhido antes separa os dois. Pastas separadas aceitam permissão e revisão diferentes, e a produção fica visível no caminho do arquivo.",
      },
      {
        question:
          "Um colega pediu uma entrada nova no módulo só para o serviço dele. O que responder?",
        answer:
          "Pergunte o que ele precisa resolver. Se outros vão precisar, entra com padrão que não muda nada para quem já usa. Se é caso único, ele usa o recurso direto, com o motivo escrito. Um módulo que diz não de vez em quando continua fácil de ler.",
      },
    ],
  }),
  defineTopic("dv-desvio-e-conserto", {
    summary:
      "Achar a diferença entre o arquivo, o estado e o que existe de verdade, descobrir de onde veio e escolher entre aceitar no código ou desfazer, com prazo para a mudança de emergência.",
    why: "Na véspera do feriado alguém dobrou a memória da `fila` à mão, e funcionou. Na semana seguinte, uma mudança sem relação aplicou o código e a memória voltou ao que era, no pior horário. Ninguém errou sozinho: faltou um jeito de a mudança de emergência chegar ao arquivo. Desvio é normal; desvio que ninguém vê é que derruba serviço.",
    subtopics: [
      {
        id: "dv-desvio-e-conserto--tres-versoes-da-verdade",
        text: "Três versões da verdade: o arquivo diz o que se quer, o estado diz o que a ferramenta viu por último e o ambiente diz o que é. `tofu plan` relê o ambiente e mostra a distância até o arquivo; `tofu plan -refresh-only` mostra só o que mudou por fora",
      },
      {
        id: "dv-desvio-e-conserto--conferir-com-hora-marcada",
        text: "Confira com hora marcada: `tofu plan -detailed-exitcode` sai com 0 se está tudo igual, 2 se há diferença e 1 se falhou. Rode toda manhã no pipeline, com identidade que só lê, e abra um aviso com dono. Tratar o 2 como erro qualquer esconde o que você procurava",
      },
      {
        id: "dv-desvio-e-conserto--plano-que-nunca-zera",
        text: "Antes de vigiar, zere o plano. Se ele sempre mostra uma diferença, a de verdade passa junto. A causa costuma ser um valor que o ambiente preenche sozinho: declare-o no código. No ensaio, bastou escrever o limite de troca de memória para o plano ficar vazio",
      },
      {
        id: "dv-desvio-e-conserto--o-que-o-plano-nao-ve",
        text: "O plano só olha o que está no estado. Uma rede criada à mão ao lado e um arquivo mudado por dentro do contêiner deram saída 0, sem diferença nenhuma. Para achar o que ninguém declarou, liste o ambiente e compare com `tofu state list`; para o que muda por dentro, recrie a partir da imagem",
      },
      {
        id: "dv-desvio-e-conserto--achar-quem-mudou",
        text: "Achar quem mudou é olhar o registro da plataforma, não o OpenTofu, que só vê o resultado. Pergunte com o motivo em mente, e não atrás de culpa: quem mexeu costuma ter salvado o dia, e a próxima pessoa só conta se esta foi bem tratada",
      },
      {
        id: "dv-desvio-e-conserto--aceitar-ou-desfazer",
        text: "Aceitar é escrever o valor no código até o plano ficar vazio; desfazer é aplicar o código de novo. Leia o plano antes de escolher: desfazer também é uma mudança em produção e pode recriar. A pergunta que decide é se o valor novo resolveu um problema que ainda existe",
      },
      {
        id: "dv-desvio-e-conserto--emergencia-com-prazo",
        text: "Emergência pode ir à mão, com três linhas anotadas na hora: o que mudou, por quê e até quando. Quem mexeu abre a mudança no código no dia seguinte. Enquanto ela não entra, a aplicação automática daquele ambiente fica parada, senão desfaz o socorro",
      },
      {
        id: "dv-desvio-e-conserto--campo-de-outro-dono",
        text: "Alguns campos têm outro dono: a quantidade de cópias mudada por um ajuste automático, uma etiqueta posta pelo faturamento. `ignore_changes` diz isso, campo por campo e com comentário. `ignore_changes = all` apaga a vigilância do recurso inteiro",
      },
      {
        id: "dv-desvio-e-conserto--tirar-a-permissao-da-tela",
        text: "Tirar a permissão de escrever pela tela reduz o desvio, quando o caminho pelo código já é rápido. Deixe leitura para todos e um acesso de emergência com prazo e registro. Fechar tudo com um pipeline de quarenta minutos ensina as pessoas a guardar uma chave escondida",
      },
    ],
    tools: [
      "`tofu plan -refresh-only` e `-detailed-exitcode`",
      "Tarefa com horário no pipeline, com identidade só de leitura",
      "`ignore_changes`, campo por campo",
      "Registro de atividades da plataforma",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: opções do plano, inclusive só leitura",
        url: "https://opentofu.org/docs/cli/commands/plan/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: regras de ciclo de vida",
        url: "https://opentofu.org/docs/language/meta-arguments/lifecycle/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: por que evitar o comando refresh",
        url: "https://opentofu.org/docs/cli/commands/refresh/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA a saída do plano e o que você sabe do dia da mudança, e peça hipóteses de origem com o jeito de confirmar cada uma. A decisão de aceitar ou desfazer é sua, porque depende de um problema que a ferramenta não vê. Peça que ela defenda a opção que você descartou.",
      prompt:
        "Encontrei diferença entre o código da infraestrutura e o que está rodando. Ajude a decidir, sem aplicar nada.\n\nDiferença mostrada pelo plano:\n[cole só os campos que mudaram]\nServiço e o que ele faz: [descreva]\nO que aconteceu nas últimas duas semanas: [incidentes, picos, publicações]\nQuem consegue mexer fora do código: [pessoas, robôs]\n\nResponda:\n1. Três origens possíveis, da mais à menos provável com o que eu contei, e onde confirmo cada uma.\n2. O que acontece com quem usa se eu aplicar o código como está, passo a passo.\n3. O que acontece se eu não fizer nada por uma semana.\n4. A mudança de código que aceita o valor atual, e o plano que devo ver depois dela.\n5. Esse campo deveria ter outro dono? Se sim, qual é a linha de `ignore_changes` mais estreita possível?\n\nEscreva também a mensagem que eu mando a quem mudou, sem tom de cobrança e com uma pergunta só.",
    },
    challenge:
      "Peça a alguém que mude quatro coisas no seu ambiente de estudo sem contar quais: um limite de memória, uma variável, algo criado ao lado e um arquivo dentro de um contêiner. Sozinho, sorteie as mudanças de uma lista e aplique por script, sem olhar. Ache o que der com o plano e diga o que ele não mostrou e como você achou. Aceite uma no código, desfaça outra e escreva um `ignore_changes` justificado. Deixe uma conferência diária que abre aviso só quando a saída for 2. Entregue a tabela com origem, decisão, motivo e o plano vazio no final.",
    mastery: [
      "Separa o que o arquivo quer, o que o estado lembra e o que existe.",
      "Deixa o plano vazio antes de ligar a conferência diária.",
      "Nomeia dois desvios que o plano não enxerga e como procurá-los.",
      "Transforma uma mudança de emergência em código no prazo combinado.",
    ],
    selfCheck: [
      {
        question: "O plano da manhã acusou diferença. Aplico para voltar ao normal?",
        answer:
          "Não antes de saber de onde veio. Pode ser alguém segurando um incidente agora mesmo, e aplicar derrubaria o socorro. Leia o campo, veja o registro, pergunte. Se ninguém reconhece e o valor é perigoso, como uma porta aberta, desfaça já e investigue como possível invasão, com a equipe de segurança.",
      },
      {
        question: "Por que não ligar a correção automática e acabar com o assunto?",
        answer:
          "Porque ela desfaz também o que salvou o serviço, e às vezes recriando o recurso. Dentro do cluster essa volta automática é comum, com peças que nascem e morrem sem dor. Em rede, disco e banco, o custo de recriar é outro. Avise todo dia, corrija com gente lendo o plano.",
      },
      {
        question: "O plano está vazio. Posso afirmar que o ambiente é igual ao código?",
        answer:
          "Pode afirmar que os recursos do estado têm os campos declarados com os valores do código. Ficam de fora os recursos que nunca entraram no estado, os campos ignorados e o que mudou por dentro da máquina ou do contêiner. Escreva a frase com essa ressalva; ela muda o que se procura num incidente.",
      },
    ],
  }),
  defineTopic("dv-mudar-sem-destruir", {
    summary:
      "Mudar nome, dividir e adotar recursos sem que a ferramenta apague o que está no ar: `moved`, `import`, `removed`, proteção contra destruição e ensaio numa cópia do estado.",
    why: "Renomear uma variável num programa não apaga nada. Renomear um recurso na infraestrutura manda destruir o velho e criar o novo, porque o nome é a ligação com o objeto real. Uma arrumação de sexta-feira, revisada como se fosse só estética, pode levar o volume do banco. Dá para arrumar sem medo, desde que cada passo tenha um plano que prove que nada some.",
    subtopics: [
      {
        id: "dv-mudar-sem-destruir--por-que-o-nome-destroi",
        text: "O endereço `docker_container.fila` é a chave no estado. Trocado o nome no arquivo, a ferramenta vê um recurso que sumiu e outro que apareceu: `1 to add, 1 to destroy`. O mesmo vale para mover um recurso para dentro de um módulo ou trocar `count` por `for_each`",
      },
      {
        id: "dv-mudar-sem-destruir--dizer-que-mudou-de-lugar",
        text: "O bloco `moved`, com `from` e `to`, conta que é o mesmo objeto. No ensaio, o plano passou de destruir e criar para nenhuma destruição. Deixe o bloco no código até todos os ambientes terem aplicado; quem usa o seu módulo também depende dele",
      },
      {
        id: "dv-mudar-sem-destruir--adotar-o-que-existe",
        text: "Adotar o que já existia: escreva o recurso, acrescente `import` com `to` e `id`, e leia o plano. `1 to import, 0 to destroy` é bom; qualquer `~` mostra onde o seu código ainda não descreve o real. A prova final é um plano vazio, que pode custar algumas voltas",
      },
      {
        id: "dv-mudar-sem-destruir--gerar-e-limpar",
        text: "Com muitos recursos, `tofu plan -generate-config-out=gerado.tf` escreve o primeiro rascunho. Ele vem com todos os campos, inclusive os calculados e talvez um valor secreto. Trate como ponto de partida: apague o que é padrão, troque números por referências e releia",
      },
      {
        id: "dv-mudar-sem-destruir--tirar-do-controle",
        text: "Tirar do controle sem apagar: bloco `removed` com `destroy = false`. O plano diz `1 to forget`, e o volume continua lá. Serve para entregar um recurso a outra equipe ou a outro estado. Apagar só o texto do recurso faz o oposto: destrói",
      },
      {
        id: "dv-mudar-sem-destruir--dividir-um-estado-grande",
        text: "Dividir um estado grande é sair de um e entrar em outro: `removed` na origem, `import` no destino, sem que ninguém aplique no intervalo. Faça por grupo pequeno, com plano vazio dos dois lados antes do próximo. Se os dois estados tiverem o mesmo objeto, o primeiro `destroy` leva para ambos",
      },
      {
        id: "dv-mudar-sem-destruir--proteger-o-que-nao-pode-sumir",
        text: "`prevent_destroy = true` faz o plano falhar se algo for destruir o recurso. O limite dela pega muita gente: se alguém apaga o bloco inteiro, a proteção vai junto, e no ensaio o plano aceitou destruir o volume. A segunda barreira é a regra do pipeline que recusa destruição, e a terceira é a cópia do dado",
      },
      {
        id: "dv-mudar-sem-destruir--criar-antes-de-destruir",
        text: "`create_before_destroy` inverte a ordem numa recriação e evita o buraco, se os dois puderem existir juntos. Nome fixo e porta fixa impedem: a criação falha porque o velho ainda ocupa o lugar. Para o que guarda dado, a ordem não ajuda; o novo nasce vazio",
      },
      {
        id: "dv-mudar-sem-destruir--ensaio-na-copia",
        text: "Ensaie numa cópia: `tofu state pull` para um arquivo, uma pasta de trabalho separada com estado local e só `plan`, nunca `apply`, porque a cópia aponta para os objetos reais. O arquivo copiado tem os mesmos segredos do original; apague no fim",
      },
    ],
    tools: [
      "Blocos `moved`, `import` e `removed`",
      "`prevent_destroy` e `create_before_destroy`",
      "`tofu plan -generate-config-out`",
      "`tofu state pull`, para o ensaio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: refatorar módulos com moved",
        url: "https://opentofu.org/docs/language/modules/develop/refactoring/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: importar o que já existe",
        url: "https://opentofu.org/docs/language/import/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: recursos, incluindo como removê-los do controle",
        url: "https://opentofu.org/docs/language/resources/syntax/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: mover endereços pelo comando",
        url: "https://opentofu.org/docs/cli/commands/state/mv/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA os blocos `moved` a partir de duas listas de endereços, a de antes e a de depois, e confira cada par: trocar dois recursos parecidos de lugar passa despercebido. O plano é o juiz. Não aceite como resposta “isso não deve destruir nada”; exija a linha que prova.",
      prompt:
        "Vou reorganizar código de OpenTofu que já tem coisas no ar. A regra é: nenhuma destruição, nenhuma recriação.\n\nEndereços hoje (saída de `tofu state list`):\n[cole]\nComo quero que fique: [módulos, nomes, divisão de estados]\nRecursos que guardam dado ou recebem tráfego: [liste]\nQuantos ambientes usam esse código: [quantos]\n\nQuero uma sequência de passos pequenos. Em cada um:\n- o que muda no código, incluindo os blocos `moved`, `import` ou `removed`;\n- a linha `Plan:` exata que devo ver, com os quatro números;\n- o que fazer se o plano mostrar uma destruição;\n- se posso parar ali e voltar outro dia.\n\nMostre à parte os pares de endereços parecidos que eu poderia trocar por engano, e como conferir pelo identificador real.\nDiga também em que passo ninguém mais pode aplicar, e por quanto tempo. Não proponha editar o JSON do estado.",
    },
    challenge:
      "Num projeto com um volume marcado como importante e três contêineres, faça cinco arrumações sem destruir nada: renomeie um recurso, leve outro para dentro de um módulo, adote uma rede criada à mão, entregue um contêiner a outro estado e troque `count` por `for_each`. Antes de cada uma, escreva a linha `Plan:` que espera. Depois ataque a própria proteção: ligue `prevent_destroy`, apague o bloco do recurso e veja o que o plano diz; feche a brecha com uma regra. Ponha um arquivo dentro do volume no começo e mostre que ele continua lá no fim. Entregue os planos e as cinco previsões.",
    mastery: [
      "Prevê a linha `Plan:` antes de rodar e explica quando erra.",
      "Adota um recurso existente até o plano ficar vazio.",
      "Mostra o caso em que `prevent_destroy` não segura.",
      "Divide um estado sem que os dois fiquem donos do mesmo objeto.",
    ],
    selfCheck: [
      {
        question: "Um colega diz que a mudança é só de nome. O que você pede na revisão?",
        answer:
          "O plano. Se ele traz `0 to destroy` e as linhas `moved from`, é só de nome mesmo. Se houver destruição, falta um bloco `moved` ou o nome é também o nome real do objeto, que alguns recursos não deixam trocar sem recriar. A palavra do autor não entra nessa conta, nem quando ele tem razão.",
      },
      {
        question: "Posso apagar os blocos `moved` antigos?",
        answer:
          "Quando todo mundo que usa aquele código já aplicou depois deles. Num projeto com dois ambientes, dá para conferir. Num módulo publicado, alguém pode pular versões e receber uma destruição; espere uma versão que já quebra compatibilidade e avise nas notas. O bloco não pesa, então a pressa não ganha nada.",
      },
      {
        question: "Importei o recurso e o plano quer mudar seis campos. Aplico?",
        answer:
          "Ainda não. Cada linha é um ponto em que o seu código discorda do que está no ar, e o que está no ar funciona. Traga os valores reais para o código até sobrar nada ou só o que você quer mesmo mudar. Aplique a adoção sozinha; a melhoria vem numa mudança separada, que dá para voltar.",
      },
    ],
  }),
  defineTopic("dv-infra-no-pipeline", {
    summary:
      "Levar a infraestrutura para o pipeline: forma, regra e teste antes, plano lido na revisão, aplicação do plano aprovado com identidade própria e caminho separado para destruir.",
    why: "Enquanto a infraestrutura é aplicada do notebook, a versão do provedor, a credencial e o humor de quem digita variam. No pipeline, isso fica igual para todos e aparece na revisão. Em troca, uma máquina ganha o poder de apagar tudo, e a parte que parece inofensiva, gerar o plano, já executa código de quem abriu a mudança.",
    subtopics: [
      {
        id: "dv-infra-no-pipeline--forma-regra-plano",
        text: "Do barato para o caro: `tofu fmt -check`, `tofu validate`, regras sobre o plano, teste do módulo. Os dois primeiros respondem em segundos e não pedem credencial, desde que a preparação seja `tofu init -backend=false`; a partir do plano, já pedem. Só vale ler o plano de uma mudança que já tem forma certa",
      },
      {
        id: "dv-infra-no-pipeline--o-plano-executa-codigo",
        text: "Gerar o plano executa código. Uma fonte de dados `external` roda qualquer programa durante o `tofu plan`; no ensaio, ela leu uma variável do ambiente da rodada. Provedor novo roda até no `tofu validate`. Mudança vinda de fora não recebe credencial nenhuma: para ela, só forma e validação",
      },
      {
        id: "dv-infra-no-pipeline--plano-na-revisao",
        text: "Ponha na revisão o texto do plano, com a linha `Plan:` e as destruições no topo. Só some da tela o valor marcado como `sensitive`; confira o que o seu mostra antes de publicar em repositório aberto. Plano de trezentas linhas ninguém lê: divida a mudança",
      },
      {
        id: "dv-infra-no-pipeline--aplicar-o-que-foi-aprovado",
        text: "Aplique o arquivo do plano que foi lido, e não um plano novo feito depois da junção. Se o ambiente mudou no meio, `Saved plan is stale` recusa, e o certo é planejar e aprovar outra vez. O arquivo tem segredo: cifre-o, dê prazo curto e acesso só ao trabalho que aplica",
      },
      {
        id: "dv-infra-no-pipeline--regra-escrita-em-codigo",
        text: 'Regra em código, com Conftest sobre `tofu show -json`: nada aberto para fora, tudo com dono, nenhuma destruição. Teste a ausência: campo que não foi escrito pode significar aberto. Escreva o que é permitido em vez de proibir caso a caso; a regra de porta do ensaio não viu um contêiner com `network_mode = "host"`',
      },
      {
        id: "dv-infra-no-pipeline--teste-que-cria-e-destroi",
        text: "`tofu test` cria de verdade, confere e destrói, num lugar separado e com nome sorteado para duas rodadas não brigarem. Conte com o dia em que ele morre no meio: uma faxina com horário apaga o que tem etiqueta de teste e mais de duas horas",
      },
      {
        id: "dv-infra-no-pipeline--quem-aplica-com-que-identidade",
        text: "Duas identidades: a do plano só lê, a de aplicar escreve e só existe no ramo protegido, com aprovação. Ambas de curta duração, sem chave guardada. Lembre que ler o estado já é ler segredo, então nem a identidade do plano é inofensiva",
      },
      {
        id: "dv-infra-no-pipeline--uma-de-cada-vez-e-falha-no-meio",
        text: "Uma aplicação por vez em cada estado: fila no pipeline e trava no estado. Falhou no meio? Não há volta automática: o que nasceu fica, o que quebrou aparece como `tainted`, e o plano seguinte diz o que falta. Leia, conserte e siga em frente, ou desfaça com outra mudança",
      },
      {
        id: "dv-infra-no-pipeline--destruir-por-outro-caminho",
        text: "Destruir pede outro caminho: um fluxo à parte, com o nome do ambiente digitado, segunda pessoa e cópia do dado conferida antes. A regra do caminho comum recusa qualquer `delete`, inclusive o que vem escondido numa recriação, e também `forget`, que solta o recurso sem apagar",
      },
    ],
    tools: [
      "`tofu fmt`, `validate`, `plan` e `test`",
      "Conftest, com regras em Rego",
      "Ambiente protegido do GitHub Actions",
      "`tofu show -json`, gerado e apagado na mesma rodada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: testes que criam e destroem",
        url: "https://opentofu.org/docs/cli/commands/test/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: validar sem tocar em nada",
        url: "https://opentofu.org/docs/cli/commands/validate/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Open Policy Agent: regras em código",
        url: "https://www.openpolicyagent.org/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Conftest: testar arquivos com essas regras",
        url: "https://www.conftest.dev/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a regra em português e três planos pequenos: um que deve passar, um que deve cair e um que tenta contornar. Peça à IA o Rego e rode os três. A maior ajuda dela é imaginar o contorno; a sintaxe do Rego mudou com o tempo, e só o `conftest test` diz se vale na sua versão.",
      prompt:
        "Quero regras automáticas sobre o plano do OpenTofu, e quero que você tente furá-las.\n\nProvedores e tipos de recurso que usamos: [liste]\nRegras em português:\n- [nada escuta fora de 127.0.0.1]\n- [todo recurso tem dono]\n- [nenhuma destruição no caminho comum]\nRegras atuais em Rego, se houver:\n[cole]\nTrecho do JSON do plano, sem segredo:\n[cole um ou dois itens de `resource_changes`]\n\n1. Aponte onde a regra supõe que um campo existe. O que acontece quando ele falta ou só será conhecido depois de aplicar?\n2. Liste cinco jeitos de obter o efeito proibido sem disparar a regra, com o trecho de código de cada um.\n3. Reescreva em forma de lista do que é permitido.\n4. Para cada regra, dê um plano mínimo que passa e um que cai.\n5. Diga o que nenhuma regra sobre o plano consegue ver.\n\nUse a sintaxe do Rego v1 e avise se algo depender da versão do Conftest.",
    },
    challenge:
      "Monte num repositório de estudo o caminho completo: forma, validação, teste do módulo, plano com regras e aplicação do plano guardado com aprovação. Sem servidor, um script com as mesmas etapas serve. Tente passar cinco mudanças ruins: porta sem endereço, recurso sem dono, recriação do volume, contêiner na rede da máquina e uma fonte `external` que lê uma variável do ambiente. Anote quem barrou cada uma e corrija o que passou. Depois provoque uma falha no meio da aplicação e registre o que ficou criado. Entregue as regras, os cinco resultados e a página “como destruir um ambiente”, com quem precisa concordar.",
    mastery: [
      "Aplica exatamente o plano aprovado e mostra a recusa quando ele envelhece.",
      "Explica por que o plano de uma mudança de estranho não pode ter credencial.",
      "Escreve uma regra que trata o campo ausente como perigoso.",
      "Descreve o que existe e o que falta depois de uma aplicação que parou no meio.",
    ],
    selfCheck: [
      {
        question: "O plano só lê. Por que não rodá-lo em toda mudança, inclusive de fora?",
        answer:
          "Porque ler, aqui, inclui executar: fontes de dados, provedores e módulos do código proposto rodam na sua máquina de construção, com o ambiente dela. Uma linha basta para mandar a credencial embora, sem nenhum `apply`. Para mudança de fora, rode forma e validação sem segredo, e gere o plano depois que alguém da casa leu o código.",
      },
      {
        question: "As regras passaram. O plano ainda precisa de leitura humana?",
        answer:
          "Precisa, porque a regra só sabe o que alguém já pensou. Ela garante que não há porta aberta nem recurso sem dono; não sabe que aquele volume é o das passagens de sábado. O ganho está em liberar a pessoa das conferências repetidas, para ela gastar os cinco minutos no que muda de verdade.",
      },
      {
        question:
          "A aplicação falhou no terceiro de cinco recursos. Volto o código para a versão anterior?",
        answer:
          "Primeiro rode o plano com o código atual: ele diz o que nasceu, o que está marcado para refazer e o que falta. Muitas vezes a causa é simples, como uma porta ocupada, e repetir termina o serviço. Voltar o código também é uma mudança, que vai destruir o que acabou de nascer; use quando o que foi criado atrapalha quem está no ar.",
      },
    ],
  }),
];
