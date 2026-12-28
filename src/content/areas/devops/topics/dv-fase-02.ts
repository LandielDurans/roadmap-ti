import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DV_FASE_02: Topic[] = [
  defineTopic("dv-tronco-publicavel", {
    summary:
      "Manter o ramo principal sempre pronto para ir ao ar: ramos de horas ou poucos dias, trabalho cortado em fatias que não quebram nada e a parte incompleta escondida de quem usa.",
    why: "Quatro pessoas trabalham três semanas cada uma no seu ramo e juntam tudo na véspera do feriado. O que era para ser uma tarde vira dias de conflito, e ninguém sabe se o conjunto funciona, porque ele nunca existiu antes daquele dia. Juntar pouco e sempre troca esse susto por vários atritos pequenos. A dificuldade real não é o Git: é aprender a entregar um trabalho grande em pedaços que podem ir ao ar sem estar completos.",
    subtopics: [
      {
        id: "dv-tronco-publicavel--pronto-para-ir",
        text: "Tronco é o ramo `main`, onde o trabalho de todos se encontra. “Publicável” é uma promessa que se testa: qualquer pessoa pode pegar a última versão dele agora, publicar, e o cliente não perde nada que funcionava. Não quer dizer que tudo está completo; quer dizer que nada está quebrado. Se alguém precisa perguntar “posso publicar?”, a promessa já não vale",
      },
      {
        id: "dv-tronco-publicavel--servidor-de-codigo",
        text: "Servidor de código, como GitHub, GitLab ou Forgejo, guarda a cópia comum do repositório. Crie lá um repositório vazio, sem README, senão o primeiro envio é recusado. Ligue a sua pasta com `git remote add origin ENDEREÇO` e envie com `git push -u origin main`; um ramo vai do mesmo jeito, com o nome dele. Onde o terminal pede senha, o GitHub espera um token criado na sua conta, e não a senha dela. Quem chega faz `git clone ENDEREÇO`. `origin/main` é o `main` de lá, como estava na sua última busca, feita com `git fetch`",
      },
      {
        id: "dv-tronco-publicavel--ramo-curto",
        text: "Ramo que vive horas ou um par de dias difere pouco do tronco, e juntar é rápido. O DORA descreve times que juntam ao menos uma vez por dia, com três ramos ativos ou menos. Trate isso como direção, não como regra: o sinal ruim é o ramo que ninguém consegue explicar em uma frase. Todo dia de manhã, traga o `main` para o seu ramo com `git fetch` e `git merge origin/main`",
      },
      {
        id: "dv-tronco-publicavel--cortar-em-fatias",
        text: "Corte o trabalho pelo que pode ir ao ar sozinho, e não por camada. Para vender meia-entrada: primeiro o `bilhete` aceita o campo novo e o ignora; depois grava; depois calcula; por fim a tela mostra. Cada fatia mantém funcionando o que existia. Teste a fatia com a pergunta: se eu parar aqui e viajar por um mês, algo fica errado?",
      },
      {
        id: "dv-tronco-publicavel--esconder-o-incompleto",
        text: "O que está pela metade entra no tronco desligado: uma linha `MEIA_ENTRADA=nao` na configuração, que o programa consulta antes de mostrar a opção. O código vai ao ar e ninguém o vê. O preço é ter dois caminhos vivos: teste os dois, e anote o dia de remover a linha e o caminho velho. Chave esquecida vira um defeito à espera de alguém que a ligue",
      },
      {
        id: "dv-tronco-publicavel--custo-do-ramo-longo",
        text: "Faça a conta com os seus números. Se o tronco recebe dez mudanças por dia e uma em cada cinco toca arquivos que você também mexe, um ramo de um dia encontra 2, e um de dez dias encontra 20 de uma vez. Pior que o conflito acusado é o silencioso: alguém renomeou `LIMITE` e o seu ramo ainda usa o nome antigo num arquivo novo. O Git junta sem reclamar",
      },
      {
        id: "dv-tronco-publicavel--proteger-o-principal",
        text: "Proteja o `main` no servidor de código: ninguém envia direto, toda mudança entra por um pedido de junção (pull request), as conferências obrigatórias precisam passar e ao menos uma pessoa aprova. No GitHub, repositório público tem isso no plano gratuito; no privado depende do plano. Aplique a regra também a quem administra, senão ela some no dia da pressa",
      },
      {
        id: "dv-tronco-publicavel--fila-de-juncao",
        text: "Duas mudanças aprovadas, cada uma testada contra o tronco de ontem, podem quebrar juntas. A fila de junção testa cada uma já somada às que estão na frente e só então a deixa entrar. Vale a pena quando muita gente junta por dia. Em equipe pequena, basta exigir que o ramo esteja atualizado antes de juntar, aceitando rodar as conferências de novo",
      },
      {
        id: "dv-tronco-publicavel--ramo-de-publicacao",
        text: "Quando existe mais de uma versão viva, como um programa instalado no computador do cais que atualiza uma vez por mês, faz sentido um ramo de publicação, `versao-1.5`. O conserto nasce no `main` e é copiado para lá com `git cherry-pick`, nessa ordem. Ao contrário, ele se perde na versão seguinte. Para um serviço que só existe no ar, esse ramo costuma ser trabalho à toa",
      },
    ],
    tools: [
      "Git, com `git fetch` e `git merge origin/main` no começo do dia",
      "Proteção de ramo do GitHub, do GitLab ou do Forgejo",
      "Arquivo de configuração para a chave que esconde o incompleto",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: enviar para lá um repositório que já existe na sua máquina",
        url: "https://docs.github.com/pt/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: sobre ramos protegidos",
        url: "https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "DORA: desenvolvimento baseado em tronco",
        url: "https://dora.dev/capabilities/trunk-based-development/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Trunk Based Development: introdução",
        url: "https://trunkbaseddevelopment.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: fila de mesclagem",
        url: "https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue",
        free: true,
        lang: "pt-BR",
        note: "O topo da página diz em que tipo de repositório ela existe.",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para achar cortes, não para escrever tudo de uma vez: ele tende a devolver a funcionalidade inteira, que é o lote grande de que você está fugindo. Peça só o plano das fatias e recuse as que deixam algo quebrado no meio.",
      prompt:
        "Ajude a cortar um trabalho em fatias que possam ir ao ar uma por uma.\n\nTrabalho: [descreva em três frases o que quem usa vai ganhar]\nComo funciona hoje: [fluxo atual]\nServiços e arquivos envolvidos: [lista]\nQuantas vezes por semana publicamos: [número]\n\nPara cada fatia, uma linha com:\n- o que muda;\n- o que quem usa percebe (“nada” é uma boa resposta);\n- por que o que existia continua funcionando com esta fatia no ar e a próxima ainda não feita;\n- como desfazer só ela.\n\nRegras:\n1. Nenhuma fatia pode depender de outra ir ao ar no mesmo minuto.\n2. Nada de fatias por camada (“todo o banco”, “toda a tela”).\n3. O que ficar escondido precisa de uma chave com nome, e a última fatia da lista é remover a chave.\n4. Se uma fatia passar de dois dias de trabalho de uma pessoa, corte de novo ou diga por que não dá.\n\nNo fim, aponte a fatia mais arriscada e proponha qual eu deveria publicar primeiro para aprender mais cedo. Não escreva código.",
    },
    challenge:
      "Em `~/balsa`, simule os dois mundos. Primeiro: crie dois ramos a partir do `main`; num, troque o nome `bicicleta` por `bike` em `tarifas.conf`; no outro, sem tocar nesse arquivo, crie `promocao.sh`, que lê o valor de `bicicleta=` e imprime a metade. Junte os dois e mostre que o Git não acusou nada e que o script passou a imprimir 0, sem erro nenhum. Segundo: refaça em fatias, aceitando os dois nomes, depois trocando quem lê, depois tirando o antigo, e prove que `promocao.sh` funciona após cada junção. Entregue o histórico dos dois casos, o plano das fatias e a conta, com os seus números, de quantas mudanças alheias um ramo de um dia e um de dez dias encontrariam.",
    mastery: [
      "Corta um trabalho de duas semanas em fatias que podem ir ao ar separadas.",
      "Mostra duas mudanças que juntam sem conflito e quebram o programa.",
      "Esconde o que está incompleto e marca quando a chave será removida.",
      "Diz em que situação um ramo de publicação ainda se justifica.",
    ],
    selfCheck: [
      {
        question: "Colocar código incompleto no tronco não é irresponsável?",
        answer:
          "Seria, se ele pudesse ser alcançado. Desligado por uma chave e testado nos dois estados, ele vai ao ar sem mudar nada para quem usa. Em troca, o time descobre cedo se o código novo convive com o resto. O irresponsável é o contrário: três semanas de código que ninguém integrou, entrando de uma vez, na véspera da data prometida.",
      },
      {
        question:
          "Cada ramo passou em todos os testes. Por que o `main` quebrou depois de juntar os dois?",
        answer:
          "Porque os testes rodaram sobre combinações diferentes da que ficou. Um ramo renomeou algo, o outro passou a usar o nome antigo, e nenhuma das duas execuções viu as duas mudanças juntas. Como mexeram em arquivos diferentes, o Git não tem o que acusar. A saída é testar a soma antes de entrar, com ramo atualizado ou fila de junção.",
      },
    ],
  }),

  defineTopic("dv-revisao-que-anda", {
    summary:
      "Revisar mudança com olho de quem vai atender a queda: o que deixar para a máquina, o que ler primeiro, que tamanho alguém lê de verdade e como combinar prazo para a fila não crescer.",
    why: "Revisão falha de dois jeitos. Vira carimbo, quando a mudança tem mil linhas e alguém escreve “ok” depois de rolar a tela. Ou vira fila, quando a mudança pequena espera três dias e o autor já está em outra. Nos dois casos ela custa e não protege. Uma revisão útil começa pelo que pode parar o serviço ou impedir a volta, deixa estilo para a ferramenta e responde no mesmo dia, mesmo que a resposta seja uma pergunta.",
    subtopics: [
      {
        id: "dv-revisao-que-anda--maquina-ou-gente",
        text: "Recuo, nome de variável, teste passando, segredo no arquivo: a máquina confere melhor e sem constranger ninguém. Gente vê o que ela não vê: esta mudança resolve o pedido? dá para voltar? o que acontece se o serviço vizinho ainda estiver na versão antiga? Se o mesmo comentário aparece pela terceira vez, transforme-o em conferência automática e pare de escrevê-lo",
      },
      {
        id: "dv-revisao-que-anda--o-que-pode-parar",
        text: "Não leia na ordem dos arquivos. Comece pelo que derruba: configuração, permissão, mudança no banco, prazo e limite, versão de dependência, script de publicação. Uma linha trocada em `bilhete.conf` alcança todos os clientes no próximo reinício; uma função nova que ninguém chama ainda não alcança ninguém. Dez minutos bem gastos nas cinco linhas perigosas valem mais que uma leitura uniforme",
      },
      {
        id: "dv-revisao-que-anda--pergunta-da-volta",
        text: "Pergunte sempre: se der errado, como volta? Mudança que apaga coluna, renomeia campo que outro serviço lê ou altera o formato de um arquivo pode não ter volta só com a versão anterior, porque o dado já mudou. Peça que a resposta esteja escrita na descrição, junto de como saber que deu certo depois de publicar",
      },
      {
        id: "dv-revisao-que-anda--tamanho-legivel",
        text: "O guia de revisão do Google diz que não há limite rígido, que cem linhas costumam ser um tamanho razoável e que mil costumam ser demais. O número importa menos que o assunto: uma mudança, um motivo. Renomear em trinta arquivos e corrigir uma conta no meio esconde a conta. Separe a parte mecânica da parte que exige pensar, em dois pedidos",
      },
      {
        id: "dv-revisao-que-anda--comentario-com-peso",
        text: "Diga o peso de cada comentário: “bloqueia:” para o que precisa mudar antes de entrar, “pergunta:” para o que você não entendeu, “sugestão:” para o que o autor pode ignorar. Comente o código, com o motivo e o caso que quebra: “se `aviso` estiver fora, isto espera para sempre” ajuda; “não gostei” não. Aprovar com sugestões em aberto é um gesto normal de confiança",
      },
      {
        id: "dv-revisao-que-anda--prazo-de-resposta",
        text: "Combine o prazo da primeira resposta, por exemplo no mesmo dia útil, e o que fazer quando vencer: chamar outra pessoa, não esperar calado. Meça a espera de vez em quando, com a hora do pedido e a da primeira resposta. Se a fila cresce, a causa costuma ser pedido grande demais ou uma pessoa que é a única a poder aprovar, e não falta de vontade",
      },
      {
        id: "dv-revisao-que-anda--dono-por-pasta",
        text: "O arquivo `CODEOWNERS` liga pastas a grupos, que são chamados quando algo ali muda. No GitHub, a última linha que combina é a que vale, então escreva do geral para o específico, e aponte grupo, nunca uma pessoa só. Proteja também o próprio arquivo e a pasta do pipeline: quem pode mudar as regras de aprovação pode aprovar qualquer coisa",
      },
      {
        id: "dv-revisao-que-anda--codigo-de-agente",
        text: "Mudança escrita com um agente de código chega longa, bem formatada e segura de si, o que convida ao carimbo. Peça ao autor humano o mesmo de sempre: explicar o motivo e a volta com palavras dele. Procure o que costuma sobrar: arquivo que não tinha a ver, teste que só confirma o que o código faz, tratamento de erro que engole a falha, biblioteca nova que ninguém pediu",
      },
    ],
    tools: [
      "Pull request do GitHub ou merge request do GitLab",
      "`CODEOWNERS` para chamar o dono de cada pasta",
      "Modelo de descrição com motivo, risco, volta e como conferir",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: guia de revisão de código",
        url: "https://google.github.io/eng-practices/review/",
        free: true,
        lang: "en",
        note: "Leia as partes sobre velocidade e sobre como escrever comentários.",
      },
      {
        kind: "documentacao",
        title: "Google: mudanças pequenas",
        url: "https://google.github.io/eng-practices/review/developer/small-cls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DORA: aprovação de mudança sem comitê externo",
        url: "https://dora.dev/capabilities/streamlining-change-approval/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: sobre proprietários do código",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Um assistente é bom primeiro leitor e mau último. Use-o para listar riscos antes de pedir a atenção de um colega, com a diferença sem dado pessoal nem segredo. A aprovação continua com quem responderá pela queda, e o que ele não apontou não está aprovado por isso.",
      prompt:
        "Leia esta mudança como quem estará de plantão na noite em que ela for ao ar.\n\nO que ela pretende: [motivo, em uma frase]\nServiços que dependem deste: [lista]\nComo publicamos: [troca de versão com reinício, uma máquina por vez, etc.]\nDiferença, sem segredo nem dado pessoal:\n```diff\n[cole]\n```\n\nResponda nesta ordem e pare quando não houver mais nada relevante:\n1. As linhas que podem parar o serviço ou o vizinho, com o cenário: o que precisa acontecer para dar errado.\n2. A mudança tem volta só trocando a versão? Se não, o que ficou diferente nos dados ou nos arquivos.\n3. O que acontece durante a publicação, com a versão antiga e a nova no ar ao mesmo tempo.\n4. O que está na diferença e não tem relação com o motivo declarado.\n5. Três perguntas que eu devo fazer ao autor.\n\nMarque cada item com “bloqueia”, “pergunta” ou “sugestão”. Não comente estilo, nome nem formatação. Se faltar o resto do arquivo para julgar, diga qual trecho você precisa ver.",
    },
    challenge:
      "Peça a um assistente uma mudança de cerca de 150 linhas num projeto de estudo e que esconda nela cinco problemas, sem dizer quais: um pedido sem prazo, uma permissão larga, um arquivo sem relação, um erro engolido e algo que impede a volta. Revise por no máximo 25 minutos, começando pelo que pode parar o serviço, e marque cada comentário com bloqueia, pergunta ou sugestão. Só depois peça a lista. Entregue os comentários, quantos dos cinco você achou, em que ordem leu e o que uma conferência automática teria pego. Termine escrevendo um modelo de descrição de até oito linhas que teria revelado mais um deles.",
    mastery: [
      "Ordena a leitura de uma mudança pelo que pode derrubar o serviço.",
      "Escreve comentário com peso, motivo e o caso que quebra.",
      "Pede que uma mudança grande seja dividida e sugere onde cortar.",
      "Identifica numa mudança o que impede voltar para a versão anterior.",
    ],
    selfCheck: [
      {
        question: "Chegou um pedido de 1.200 linhas com urgência. Aprovar, recusar ou outra coisa?",
        answer:
          "Peça a divisão e ajude a cortar: a parte mecânica num pedido, a configuração em outro, a regra nova em um terceiro. Se houver mesmo uma emergência, revise com o autor ao lado, só as linhas de risco e a volta, e registre que o resto será lido depois, com dia marcado. Aprovar sem ler e dizer que leu é pior: some a informação de que ninguém olhou.",
      },
      {
        question: "Por que olhar a configuração antes do código novo?",
        answer:
          "Porque a configuração vale para tudo e para todos no próximo reinício, costuma não ter teste e parece inofensiva por ter uma linha. Código novo muitas vezes nem é chamado ainda, e tem conferência automática. O tempo de atenção é curto, e ele rende mais no ponto em que um engano pequeno tem alcance grande.",
      },
    ],
  }),

  defineTopic("dv-versao-e-notas", {
    summary:
      "O que um número de versão promete, como ligá-lo ao ponto exato do histórico, como calcular o próximo a partir das mensagens e como escrever notas que servem a quem usa e a quem opera.",
    why: "“Está na versão nova” não responde a ninguém. Qual nova? Com a correção de ontem ou sem? Um número só ajuda se apontar para um único conteúdo, se disser algo sobre o risco de atualizar e se puder ser lido de dentro do serviço no meio de um problema. As notas completam: sem elas, quem opera descobre lendo o registro de erros que a porta mudou, e quem compra passagem descobre no cais.",
    subtopics: [
      {
        id: "dv-versao-e-notas--tres-numeros",
        text: "No versionamento semântico, `1.4.2` faz uma promessa a quem depende de você: sobe o terceiro número quando só houve conserto, o segundo quando algo foi acrescentado sem quebrar o que havia, o primeiro quando quem usa precisa mudar alguma coisa. Subiu um, os da direita voltam a zero. Antes de 1.0.0 nada está prometido, detalhe fácil de esquecer ao escolher uma biblioteca",
      },
      {
        id: "dv-versao-e-notas--ordem-dos-numeros",
        text: "Os três são números separados, e não uma fração: 1.10.0 vem depois de 1.9.0. Planilha, ordenação alfabética e YAML sem aspas erram isso. No terminal, `sort -V` ordena certo; no Git, `git tag --sort=-v:refname` mostra a mais nova primeiro. Versão publicada não muda: se saiu errada, publique outra, porque alguém já pode ter guardado aquela",
      },
      {
        id: "dv-versao-e-notas--biblioteca-ou-servico",
        text: "A promessa dos três números vale para quem escolhe quando atualizar, como quem usa uma biblioteca. Um serviço que só existe no ar não é escolhido por ninguém: ali o número serve para identificar, e data com sequência (`2026.06.03-2`) ou número corrido resolvem. O `bilhete` usa três números porque `embarque` e `aviso` dependem do formato das respostas dele",
      },
      {
        id: "dv-versao-e-notas--etiqueta-no-git",
        text: "Etiqueta, ou tag, é um nome fixo para um commit. `git tag -a v1.5.0 -m 'versão 1.5.0'` cria a anotada, que guarda autor, data e mensagem; envie com `git push origin v1.5.0`, porque o `git push` comum não a leva. `git describe` responde coisas como `v1.4.0-3-gab12cd3`: três commits depois da 1.4.0. É um bom nome para um pacote que ainda não é versão",
      },
      {
        id: "dv-versao-e-notas--mensagem-que-calcula",
        text: "Se as mensagens seguem um padrão, um programa calcula o próximo número. No Conventional Commits, `fix:` pede o terceiro, `feat:` pede o segundo, e `!` antes dos dois-pontos, ou uma linha `BREAKING CHANGE:` no corpo, pede o primeiro. Vale a maior mudança do conjunto, e não a última. `docs:` e `chore:` não pedem número: sem nada que peça, não há versão nova",
      },
      {
        id: "dv-versao-e-notas--quebra-esta-no-corpo",
        text: "O engano caro é ler só a primeira linha. “feat: novo formato da passagem”, com `BREAKING CHANGE: o campo valor agora é texto` no corpo, vira 1.6.0 num programa apressado, e o `embarque` para. Outro engano é confiar que quem escreveu percebeu a quebra: compare o formato das respostas entre as versões, porque a pessoa que quebra costuma ser a última a saber",
      },
      {
        id: "dv-versao-e-notas--notas-para-quem",
        text: "Escreva duas notas curtas. Para quem usa: o que ganhou, o que mudou de lugar, o que fazer. Para quem opera: configuração nova, porta, ordem de atualização entre serviços, como conferir, como voltar. Lista de commits colada não é nota: “ajusta validador” não diz que passagem de menor agora exige documento. Agrupe em acrescentado, mudado, corrigido e removido",
      },
      {
        id: "dv-versao-e-notas--quebra-anunciada",
        text: "Mudança que quebra se anuncia antes de acontecer. Aceite o jeito velho e o novo por um período com data de fim, avise nas notas e registre quem ainda usa o velho. Retire quando o registro mostrar que ninguém mais usa, e não quando o prazo vencer sozinho. O número que sobe o primeiro algarismo confirma o que as pessoas já sabiam",
      },
      {
        id: "dv-versao-e-notas--numero-dentro-do-servico",
        text: "O serviço precisa dizer a própria versão: em `/versao`, na primeira linha do registro ao subir e na página de ajuda. O número entra quando o pacote é montado, vindo da etiqueta, e não digitado num arquivo que alguém esquece. Num chamado às duas da manhã, “responda o que aparece em /versao” encurta a conversa",
      },
    ],
    tools: [
      "`git tag -a` e `git describe`",
      "`sort -V` para ordenar versões no terminal",
      "`CHANGELOG.md` no repositório, atualizado junto com a mudança",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Versionamento Semântico 2.0.0",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Conventional Commits 1.0.0",
        url: "https://www.conventionalcommits.org/pt-br/v1.0.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Mantenha um changelog",
        url: "https://keepachangelog.com/pt-BR/1.1.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "git tag: etiquetas anotadas e leves",
        url: "https://git-scm.com/docs/git-tag",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: sobre versões publicadas",
        url: "https://docs.github.com/pt/repositories/releasing-projects-on-github/about-releases",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Rascunho de nota é boa tarefa para o assistente, desde que ele receba o efeito, e não só a lista de commits. Peça que ele marque o que não conseguiu traduzir em efeito; é ali que falta perguntar ao autor. O número da versão, calcule por programa e confira à mão.",
      prompt:
        "Transforme mudanças técnicas em duas notas de versão.\n\nVersão anterior: [1.4.0]. O que o sistema faz: [uma frase].\nQuem usa: [quem são e o que fazem com ele]. Quem opera: [quem instala e atende chamados].\nMensagens completas dos commits, título e corpo:\n```\n[cole a saída de git log v1.4.0..HEAD]\n```\n\n1. Diga o próximo número pelo Conventional Commits, mostrando qual mensagem decidiu e por quê. Se nenhuma pedir número novo, diga isso.\n2. Liste as mudanças que podem quebrar quem usa e não foram marcadas como quebra. Só aponte se houver indício no texto, e cite o trecho.\n3. Nota para quem usa: até cinco itens, começando pelo que a pessoa percebe. Sem nome de arquivo, função ou biblioteca.\n4. Nota para quem opera: configuração, ordem de atualização, como conferir, como voltar.\n5. Itens que você não soube traduzir em efeito, com a pergunta que devo fazer ao autor.\n\nNão invente benefício. Não escreva “melhorias diversas”.",
    },
    challenge:
      "Pegue as últimas 20 mudanças de um projeto aberto que use Conventional Commits, ou escreva 20 mensagens para o `bilhete`, com uma quebra anunciada só no corpo e uma mensagem começando com `fixture:`, que não é conserto. Escreva `proxima.py`, que recebe a versão atual e um arquivo com as mensagens, separadas por uma linha com `---`, e imprime a próxima versão, ou a mesma quando nada pede mudança. Prove com quatro casos: só conserto, conserto seguido de novidade, a quebra escondida no corpo e só documentação. Crie a etiqueta anotada, faça o serviço de estudo responder esse número em `/versao` e entregue as duas notas: uma para quem compra passagem, outra para quem está de plantão.",
    mastery: [
      "Escolhe o próximo número a partir de um conjunto de mudanças e justifica pela maior delas.",
      "Liga uma versão no ar ao commit exato que a gerou.",
      "Escreve uma nota que diz ao operador o que conferir e como voltar.",
      "Decide quando três números ajudam e quando uma data basta.",
    ],
    selfCheck: [
      {
        question: "De 1.9.3, com dois consertos e uma novidade que não quebra nada, para onde vai?",
        answer:
          "Para 1.10.0. A novidade é a maior mudança do conjunto e pede o segundo número; ao subir, o terceiro volta a zero. Não importa se ela veio antes ou depois dos consertos. E dez vem depois de nove: 1.10.0 é mais nova que 1.9.3, embora uma ordenação de texto diga o contrário.",
      },
      {
        question: "A 1.5.0 saiu com defeito. Por que não consertar e publicar a 1.5.0 de novo?",
        answer:
          "Porque haveria dois conteúdos com o mesmo nome. Quem instalou de manhã tem um, quem instalou à tarde tem outro, e os dois respondem 1.5.0. Nenhum relato de defeito seria confiável, e cópias guardadas no caminho continuariam entregando a antiga. Publique 1.5.1 e, se a 1.5.0 for perigosa, avise que não deve ser usada.",
      },
      {
        question: "O que a nota para quem opera traz que a de quem usa não precisa trazer?",
        answer:
          "O que muda no trabalho de manter o serviço de pé: linha nova na configuração, serviço que precisa ser atualizado antes, demora esperada na partida, o endereço a consultar para confirmar e se dá para voltar só trocando a versão. Quem usa quer saber o que ganhou e se precisa fazer algo diferente. Misturar as duas faz cada leitor pular a parte dele.",
      },
    ],
  }),

  defineTopic("dv-medir-a-entrega", {
    summary:
      "As cinco medidas da entrega definidas pelo DORA, calculadas à mão a partir de uma lista de publicações, com o cuidado de escrever antes o que conta como falha e de não transformar o número em meta.",
    why: "É comum a equipe ter uma opinião sobre a própria entrega: “somos rápidos”, “sempre quebra”. As medidas trocam a opinião por uma conversa sobre algo que aconteceu. Elas também estragam fácil: basta escolher média no lugar de mediana, contar como sucesso a publicação que ninguém conferiu ou cobrar frequência de quem então passa a publicar vazio. Saber calcular é a parte simples; saber o que cada número não diz é a parte que protege a equipe.",
    subtopics: [
      {
        id: "dv-medir-a-entrega--cinco-medidas",
        text: "O DORA, programa de pesquisa do Google Cloud, usa cinco. Vazão: tempo até o ar, frequência de publicação e tempo de recuperação de publicação que falhou. Instabilidade: taxa de falha e taxa de retrabalho. Texto mais antigo fala em quatro e chama a recuperação de MTTR, com outro sentido. Ao citar, diga a definição e a data da página que você usou",
      },
      {
        id: "dv-medir-a-entrega--tempo-ate-o-ar",
        text: "Vai do commit até a produção. Tire da lista de publicações: para cada uma, quais commits entraram (`git log v1.4.0..v1.5.0`) e a hora de cada um. Não mede a espera antes de alguém começar a escrever, então um número ótimo convive com pedidos parados há meses. Decida também qual hora do commit vale: a da escrita ou a da junção, que mudam muito o resultado",
      },
      {
        id: "dv-medir-a-entrega--mediana",
        text: "Cinco mudanças levaram 2, 3, 4, 5 e 96 horas. A média é 22, tempo que nenhuma levou; a mediana, o valor do meio na lista em ordem, é 4. Com quantidade par, tire a média dos dois do meio. Use a mediana para o caso comum e mostre o pior ao lado: as 96 horas são uma história que vale ouvir, e a mediana sozinha a esconde",
      },
      {
        id: "dv-medir-a-entrega--falha-escrita-antes",
        text: "Defina falha antes de contar, em uma frase: “publicação que exigiu ação imediata, como voltar ou corrigir às pressas”. Sem isso, a conta muda conforme o humor da semana. Combine os casos de borda: o script voltou sozinho antes de alguém perceber, conta? O defeito já existia e só apareceu agora, conta? Qualquer resposta serve, desde que seja a mesma todo mês",
      },
      {
        id: "dv-medir-a-entrega--falha-e-retrabalho",
        text: "Taxa de falha é a parte das publicações que exigiu ação imediata. Taxa de retrabalho é a parte das publicações que não estava planejada e só aconteceu por causa de um problema no ar. Uma falha pode gerar três publicações de conserto, e então a primeira taxa mal se mexe enquanto a segunda dispara. Para medir, marque cada publicação como planejada ou não no momento em que ela sai",
      },
      {
        id: "dv-medir-a-entrega--recuperacao",
        text: "Conta da publicação que falhou até o serviço voltar ao normal, use você a volta ou um conserto. Falha ainda aberta não entra como zero nem some: aparece à parte, como “1 em aberto”. Se nada se recuperou, a medida não existe naquele período, e o programa precisa dizer isso, e não imprimir 0, que seria lido como o melhor resultado possível",
      },
      {
        id: "dv-medir-a-entrega--amostra-pequena",
        text: "Com cinco publicações no mês, uma falha a mais leva a taxa de 20% para 40%: isso é sorte tanto quanto mudança. Escreva sempre a quantidade junto da taxa, olhe três meses antes de falar em tendência e, em vez de uma seta para cima, conte as falhas pelo nome. Quando há poucas, ler cada uma ensina mais que a porcentagem",
      },
      {
        id: "dv-medir-a-entrega--comparar-com-quem",
        text: "Compare o serviço com ele mesmo, três meses atrás. O `aviso`, que manda mensagem, publica dez vezes por semana; o programa do cais, uma por mês, e isso pode estar certo nos dois. Tabela de equipes lado a lado ensina a escolher trabalho fácil. As medidas foram pensadas para um serviço por vez: a média da empresa não descreve nenhum deles",
      },
      {
        id: "dv-medir-a-entrega--quando-vira-meta",
        text: "Número que vira cobrança deixa de medir. Pediram frequência? Surgem publicações sem conteúdo. Pediram taxa de falha baixa? As falhas deixam de ser registradas. Leia as cinco juntas, porque enganar uma costuma aparecer em outra, e pergunte às pessoas: em que parte do caminho vocês perdem tempo? O que vocês evitam publicar na sexta, e por quê?",
      },
    ],
    tools: [
      "Lista de publicações: hora, versão, planejada ou não, falhou, hora da recuperação",
      "`git log` entre duas etiquetas para achar os commits",
      "`statistics.median`, do Python",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DORA: as medidas da entrega de software",
        url: "https://dora.dev/guides/dora-metrics/",
        free: true,
        lang: "en",
        note: "Leia também a parte sobre armadilhas comuns.",
      },
      {
        kind: "documentacao",
        title: "DORA: história das medidas, de quatro para cinco",
        url: "https://dora.dev/insights/dora-metrics-history/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DORA: pesquisa e relatórios",
        url: "https://dora.dev/research/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: módulo statistics",
        url: "https://docs.python.org/pt-br/3/library/statistics.html",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Calcule você e use o assistente como cético: ele ajuda a achar a conclusão que os dados não sustentam. Desconfie quando ele classificar a sua equipe em faixas ou comparar com o mercado de memória; peça a página e a data, e descarte se ele não tiver.",
      prompt:
        "Tenho as medidas de entrega de um serviço e quero saber o que elas não permitem dizer.\n\nServiço: [nome]. Período: [datas].\nDefinição de falha que usei: [frase]\nLista de publicações:\n```\nhora | versão | planejada (s/n) | falhou (s/n) | recuperada em\n[cole, sem nome de pessoa]\n```\nMeus resultados: [tempo até o ar, frequência, taxa de falha, taxa de retrabalho, recuperação]\nO que eu pretendo escrever para a equipe: [cole o parágrafo]\n\n1. Refaça as contas a partir da lista, mostrando os valores em ordem quando houver mediana. Aponte diferença em relação às minhas.\n2. Diga em quais medidas a quantidade é pequena demais e o que mudaria com uma única falha a mais ou a menos.\n3. Sublinhe no meu parágrafo cada frase que afirma mais do que a lista mostra e reescreva só essas frases.\n4. Aponte uma leitura alternativa para o número que eu mais celebro.\n5. Faça três perguntas que só as pessoas da equipe sabem responder.\n\nNão classifique a equipe e não cite médias de outras empresas.",
    },
    challenge:
      "Calcule à mão e depois por programa as cinco medidas destas seis publicações inventadas do `bilhete`, num mês de 30 dias. Horas do commit até o ar: 3, 5, 2, 48, 4 e 1. A quarta falhou e foi recuperada em 40 minutos; a quinta foi o conserto dela, não planejada; a sexta falhou e segue aberta; as demais foram planejadas e correram bem. Escreva `medidas.py`, que lê a lista de um arquivo e diz também quantas falhas seguem abertas. Teste com a lista vazia e com uma em que nada falhou. Depois escolha um projeto aberto com etiquetas, calcule o que der e entregue uma página: a definição de falha, os números com a quantidade ao lado e três conclusões que você decidiu não tirar.",
    mastery: [
      "Calcula as cinco medidas a partir de uma lista e mostra de onde veio cada valor.",
      "Escreve a definição de falha antes de contar e a aplica aos casos de borda.",
      "Trata falha em aberto e lista vazia sem produzir um zero enganoso.",
      "Aponta que comportamento cada medida incentiva quando vira meta.",
    ],
    selfCheck: [
      {
        question: "Quais são os resultados do desafio?",
        answer:
          "Em ordem, os tempos são 1, 2, 3, 4, 5 e 48; com seis valores, a mediana é a média do terceiro e do quarto: 3,5 horas. São seis publicações em 30 dias. Duas falharam, então a taxa de falha é 2 em 6, um terço. Uma não foi planejada: retrabalho de 1 em 6. A recuperação mediana é 40 minutos, com uma falha ainda aberta, que precisa aparecer ao lado.",
      },
      {
        question: "A taxa de falha caiu pela metade e a de retrabalho dobrou. O que pode ser?",
        answer:
          "Talvez as falhas tenham ficado mais caras: menos publicações quebram, mas cada uma exige vários consertos. Também pode ser classificação: gente que deixou de marcar falha e continua marcando conserto não planejado. A combinação pede que se leiam as publicações uma a uma. Olhar só a taxa que caiu levaria a comemorar um mês em que se trabalhou mais apagando incêndio.",
      },
    ],
  }),

  defineTopic("dv-um-ou-varios-repositorios", {
    summary:
      "Decidir se os quatro serviços moram num repositório só ou em vários, olhando o que muda junto, quem aprova, quem alcança o segredo de quem e como saber o que uma mudança afeta.",
    why: "A escolha parece gosto e vira rotina de anos. Com tudo separado, uma mudança que atinge `bilhete` e `embarque` são dois pedidos, duas aprovações e uma ordem que alguém precisa lembrar. Com tudo junto, mexer num texto do `aviso` pode disparar os testes de todos, e qualquer pessoa da equipe enxerga tudo. Nenhum dos dois resolve fronteira mal traçada entre serviços; o repositório só torna o problema mais visível ou mais demorado.",
    subtopics: [
      {
        id: "dv-um-ou-varios-repositorios--o-que-muda-junto",
        text: "Olhe o passado: liste as últimas trinta mudanças e marque quantas tocaram mais de um serviço. Se `bilhete` e `embarque` mudam juntos em metade delas, separá-los cria trabalho; se `aviso` nunca muda com ninguém, ele pode morar sozinho. O histórico responde melhor que a preferência, e às vezes mostra que dois serviços são um só, cortado no lugar errado",
      },
      {
        id: "dv-um-ou-varios-repositorios--o-que-um-so-facilita",
        text: "Num repositório só (monorepo), uma mudança que atravessa serviços é um commit só, com uma revisão, e a versão de cada um naquele dia é conhecida. Mas atenção: juntar no mesmo commit não publica no mesmo instante. Durante a publicação, `bilhete` novo conversa com `embarque` velho por alguns minutos, e isso precisa funcionar em qualquer dos arranjos",
      },
      {
        id: "dv-um-ou-varios-repositorios--dono-e-aprovacao",
        text: "Separado, a aprovação é natural: cada repositório tem seus donos. Junto, use `CODEOWNERS` por pasta para que mudança em `servicos/embarque/` chame quem cuida dele. A pasta comum é o ponto fraco: todos usam e ninguém se sente dono. Dê a ela um grupo responsável e exija a aprovação dele, ou ela vira depósito",
      },
      {
        id: "dv-um-ou-varios-repositorios--biblioteca-comum",
        text: "Código dividido por quatro serviços tem dois modelos. No mesmo repositório, todos usam a versão de agora: a mudança atinge os quatro de uma vez e precisa passar nos testes dos quatro. Em repositório próprio, com número de versão, cada serviço atualiza quando quer, e um dia há quatro versões vivas e uma falha para corrigir em todas. Antes dos dois, pergunte se vinte linhas repetidas não custam menos",
      },
      {
        id: "dv-um-ou-varios-repositorios--o-que-foi-afetado",
        text: "Para não testar tudo a cada mudança, descubra as pastas alteradas: `git diff --name-only origin/main...HEAD | cut -d/ -f1-2 | sort -u`. Sem servidor, compare com o ramo local: `main...HEAD`. Os três pontos comparam com o momento em que o ramo nasceu; com dois, entrariam mudanças alheias que chegaram depois. Mudou a pasta comum ou o próprio pipeline? Então rode todos. Errar para mais custa minutos; para menos, deixa passar defeito",
      },
      {
        id: "dv-um-ou-varios-repositorios--acesso-e-segredo",
        text: "Quem lê um repositório lê todo ele, inclusive o passado. Se um fornecedor cuida só do `aviso`, repositório próprio é a cerca certa. No repositório comum, separe os segredos do pipeline por ambiente e por serviço, porque um trabalho que constrói o `aviso` não tem por que alcançar a chave do `bilhete`. O tamanho da cópia também conta, e `git sparse-checkout set servicos/bilhete` traz só uma pasta",
      },
      {
        id: "dv-um-ou-varios-repositorios--dividir-com-historico",
        text: "Dá para mudar de ideia sem perder o passado: `git subtree split --prefix=servicos/aviso -b so-aviso` cria um ramo só com o histórico daquela pasta, que vira o primeiro ramo do repositório novo. Os commits ganham identificadores novos, então links antigos deixam de bater. Combine o dia, congele a pasta antiga e deixe nela um aviso com o endereço novo",
      },
      {
        id: "dv-um-ou-varios-repositorios--sinais-de-troca",
        text: "Sinais de que separou demais: mudanças em par toda semana, alguém mantendo a ordem de publicação de cabeça, a mesma correção em seis lugares. Sinais de que juntou demais: o tronco vive quebrado por culpa alheia, as conferências levam uma hora, ninguém sabe o que será publicado. Troque um serviço por vez e meça a espera antes e depois",
      },
    ],
    tools: [
      "`git log --name-only` para ver o que muda junto",
      "`git subtree split` e `git sparse-checkout`",
      "`CODEOWNERS` por pasta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Trunk Based Development: um repositório para vários projetos",
        url: "https://trunkbaseddevelopment.com/monorepos/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: boas práticas para repositórios",
        url: "https://docs.github.com/pt/repositories/creating-and-managing-repositories/best-practices-for-repositories",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "git sparse-checkout: trazer só parte da árvore",
        url: "https://git-scm.com/docs/git-sparse-checkout",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que argumente contra a sua preferência, com base no histórico que você colar. Ele repete com facilidade o que empresas gigantes fazem, e o seu caso é outro: exija que cada argumento cite uma linha dos seus dados.",
      prompt:
        "Preciso decidir entre um repositório para tudo e um por serviço. Quero argumentos a partir do que já aconteceu aqui.\n\nServiços e quem cuida de cada um: [lista]\nPessoas: [quantas, e se há gente de fora com acesso parcial]\nÚltimas 30 mudanças, uma por linha, só com as pastas tocadas:\n```\n[cole]\n```\nQuanto levam as conferências hoje: [minutos]\nMinha inclinação: [um só / vários] porque [motivo]\n\n1. Conte quantas mudanças tocaram um serviço, dois e três ou mais. Mostre os pares mais frequentes.\n2. Escreva o melhor argumento contra a minha inclinação, citando linhas da lista.\n3. Diga o que cada arranjo faz com: aprovação, segredo do pipeline, publicação de dois serviços que mudaram juntos e entrada de uma pessoa nova.\n4. Aponte se algum par de serviços parece um só.\n5. Proponha um teste de duas semanas com um único serviço, o que medir e em que resultado eu deveria desistir.\n\nNão cite o que grandes empresas fazem como argumento.",
    },
    challenge:
      "Monte `~/balsa` com `servicos/bilhete`, `servicos/fila`, `servicos/embarque`, `servicos/aviso` e `comum`, cada pasta com um arquivo, e faça doze commits inventados, alguns tocando duas pastas. Escreva `afetados.sh`, que imprime os serviços a conferir num ramo, com a regra de rodar todos quando `comum` muda. Prove com três ramos: um que toca só `aviso`, um que toca `comum` e um criado antes de outra mudança entrar no `main`, para mostrar a diferença entre dois e três pontos. Separe o `aviso` com o histórico dele em outra pasta. Entregue o script, as saídas, o `git log` do repositório novo e uma decisão de meia página, com o que faria você mudar de ideia.",
    mastery: [
      "Decide entre juntar e separar com base no que mudou junto no histórico.",
      "Lista os serviços afetados por um ramo sem incluir mudanças alheias.",
      "Separa uma pasta em repositório próprio mantendo o histórico.",
      "Explica por que um commit único não garante publicação simultânea.",
    ],
    selfCheck: [
      {
        question:
          "Com tudo num repositório, posso mudar o formato da resposta e quem a lê no mesmo commit?",
        answer:
          "Pode escrever assim, mas a publicação não é instantânea. Por alguns minutos, ou por mais tempo se um deles falhar, haverá versão nova de um com versão antiga do outro. E, se for preciso voltar só um, a mistura se repete. O formato precisa aceitar os dois lados durante a troca: primeiro quem lê aprende o novo, depois quem escreve muda, e por fim o antigo sai.",
      },
      {
        question: "Por que `origin/main...HEAD`, com três pontos, e não com dois?",
        answer:
          "Com três pontos, o Git compara o seu ramo com o ponto em que ele saiu do `main`, e só aparece o que você mudou. Com dois, compara as duas pontas: se alguém mexeu na `fila` depois que você criou o ramo, ela entra na lista como se fosse sua. O resultado seriam testes demais e uma lista que confunde quem revisa.",
      },
    ],
  }),
];
