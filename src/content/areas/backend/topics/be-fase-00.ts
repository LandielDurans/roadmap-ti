import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_00: Topic[] = [
  defineTopic("be-como-estudar-back-end", {
    summary:
      "O que uma pessoa de back-end entrega de verdade, como as peças deste roadmap se encaixam e um método de estudo que termina em código rodando, não em aula assistida.",
    why: "Back-end é um mapa grande e quem começa sem ele pula de framework em framework, decora anotação e trava quando algo quebra. Ver o caminho inteiro primeiro (linguagem, dados, API, operação, IA) deixa claro por que cada assunto existe e em que ordem faz sentido. O método importa tanto quanto a lista: sem prática com critério de pronto, você reconhece o assunto, mas não consegue usá-lo sozinho.",
    subtopics: [
      {
        id: "be-como-estudar-back-end--o-que-o-back-end-faz",
        text: "O trabalho real: receber requisições, aplicar regra de negócio, guardar e buscar dados, falar com outros sistemas e continuar funcionando quando um deles falha",
      },
      {
        id: "be-como-estudar-back-end--caminho-da-requisicao",
        text: "Mapa de uma aplicação: cliente, rede, servidor HTTP, regra de negócio, banco, cache e fila; em qual fase do roadmap cada peça é estudada",
      },
      {
        id: "be-como-estudar-back-end--fronteiras-do-cargo",
        text: "Fronteiras: front-end cuida da interface, DevOps e plataforma cuidam de como o sistema roda, dados e IA cuidam de análise e modelos; o que se espera que o back-end saiba de cada vizinho",
      },
      {
        id: "be-como-estudar-back-end--por-que-java",
        text: "Por que Java aqui: tipagem estática que pega erro cedo, biblioteca padrão ampla, compatibilidade longa entre versões e o ecossistema Spring; o que é uma versão LTS (suporte longo) e por que projetos a preferem",
      },
      {
        id: "be-como-estudar-back-end--ciclo-de-estudo",
        text: "Ciclo de cada tópico: ler a fonte, escrever código sem copiar, quebrar de propósito, explicar em voz alta e só então marcar como dominado",
      },
      {
        id: "be-como-estudar-back-end--revisao-espacada",
        text: "Revisão espaçada: voltar ao tópico depois de 1, 3 e 8 semanas respondendo de memória, com cartões próprios e um diário curto de erros",
      },
      {
        id: "be-como-estudar-back-end--ia-sem-atalho",
        text: "IA durante o aprendizado: pedir explicação, perguntas e revisão do seu código; não pedir a solução do exercício que existe para ensinar você",
      },
    ],
    tools: [
      "Editor ou IDE e um terminal (a configuração do Java vem na Fase 1)",
      "Conta no GitHub para guardar exercícios desde o primeiro dia",
      "Anki ou caderno para perguntas de revisão escritas por você",
      "Um diário de erros em texto simples: sintoma, causa, correção",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: como a web funciona",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works",
        free: true,
        lang: "pt-BR",
        note: "Visão geral de cliente, servidor e requisição.",
      },
      {
        kind: "curso",
        title: "CS50x: introdução à ciência da computação (Harvard)",
        url: "https://cs50.harvard.edu/x/",
        free: true,
        lang: "en",
        note: "Base sólida para quem nunca programou, com exercícios corrigidos.",
      },
      {
        kind: "documentacao",
        title: "The Twelve-Factor App",
        url: "https://12factor.net/pt_br/",
        free: true,
        lang: "pt-BR",
        note: "Leia agora por curiosidade e de novo na Fase 6: descreve como um serviço bem comportado se organiza.",
      },
      {
        kind: "ferramenta",
        title: "Anki: cartões com repetição espaçada",
        url: "https://apps.ankiweb.net/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como tutor que faz perguntas, não como quem resolve. Peça um plano com base no que você já sabe e na sua rotina real, exija que cada semana termine em algo que roda e que cada etapa tenha um teste de entendimento. Desconfie de plano que só lista conteúdo para assistir.",
      prompt:
        "Atue como mentor de back-end de uma pessoa iniciante. Contexto: estudo [X horas] por semana, já sei [o que já programou, ou nada], uso [Linux, macOS ou Windows] e meu objetivo é [estágio, transição, projeto próprio]. Tarefa: monte um plano para as próximas 4 semanas cobrindo lógica, terminal, Git e HTTP. Regras: (1) cada semana termina em um entregável que roda ou pode ser conferido por outra pessoa; (2) para cada semana escreva 3 perguntas que eu devo responder sem consulta; (3) reserve um dia por semana só para revisão; (4) não inclua framework nem banco de dados ainda. Antes de montar o plano, me faça até 3 perguntas se faltar informação. No fim, diga quais sinais mostram que devo repetir uma semana em vez de avançar.",
    },
    challenge:
      "Escolha um aplicativo que você usa (entrega, banco, streaming) e desenhe em uma página o que acontece no lado do servidor quando você faz uma ação nele. Marque cliente, API, regra de negócio, banco e pelo menos um sistema externo. Embaixo, escreva três coisas que podem falhar e o que o usuário veria em cada caso. Guarde num repositório chamado `diario-de-back-end` junto com o seu plano das próximas 4 semanas.",
    mastery: [
      "Explica em até dois minutos o que um back-end faz, com um exemplo concreto do começo ao fim.",
      "Aponta no próprio desenho onde ficam regra de negócio, dados e integração externa.",
      "Mantém um plano semanal com entregável verificável e uma revisão já agendada.",
      "Diz, para um exercício específico, que tipo de ajuda da IA ensina e que tipo só entrega a resposta.",
    ],
    selfCheck: [
      {
        question: "Por que a regra de negócio não pode ficar só no front-end?",
        answer:
          "Porque o código que roda no navegador ou no celular está nas mãos do usuário: ele pode ser alterado, e a API pode ser chamada direto, sem a tela. Validar no front melhora a experiência, mas quem garante preço, permissão e saldo é o servidor, que é o único ponto controlado por você.",
      },
      {
        question: "Você assistiu a três horas de aula sobre um tópico. Como saber se aprendeu?",
        answer:
          "Fechando o material e produzindo: escrever um código pequeno sem copiar, explicar o porquê de cada parte e prever o que acontece se algo mudar. Se você só consegue acompanhar enquanto alguém faz, houve reconhecimento, não domínio. A prova é repetir dias depois, sem consulta.",
      },
      {
        question: "O que é uma versão LTS do Java e por que ela importa para quem estuda?",
        answer:
          "LTS significa suporte de longo prazo: fornecedores mantêm correções de segurança por anos, enquanto as versões intermediárias recebem correção só até a próxima sair. Empresas costumam ficar em LTS, então estudar nela reduz surpresa. O que você aprende continua valendo depois, porque o Java preserva compatibilidade.",
      },
    ],
  }),

  defineTopic("be-logica-e-pensamento-computacional", {
    summary:
      "Transformar um problema em passos que uma máquina executa: variáveis, decisões, repetições, funções, estado e o hábito de testar a lógica antes do código.",
    why: "Quem trava em programação quase sempre trava antes da sintaxe: não sabe quebrar o problema nem dizer o que muda a cada passo. Lógica é o que permite ler um erro, prever um resultado e corrigir sem tentativa e erro. É também o que separa quem usa a IA para acelerar de quem aceita qualquer código porque não consegue simulá-lo na cabeça.",
    subtopics: [
      {
        id: "be-logica-e-pensamento-computacional--entrada-processamento-saida",
        text: "Entrada, processamento e saída: escrever o contrato do problema (o que entra, o que sai, o que é inválido) antes de pensar na solução",
      },
      {
        id: "be-logica-e-pensamento-computacional--decomposicao",
        text: "Decomposição: dividir em subproblemas que cabem numa função com nome claro e resolver primeiro o caso mais simples",
      },
      {
        id: "be-logica-e-pensamento-computacional--variaveis-e-estado",
        text: "Variáveis, tipos e estado: atribuição não é igualdade matemática; acompanhar como cada valor muda ao longo da execução",
      },
      {
        id: "be-logica-e-pensamento-computacional--decisoes-e-logica-booleana",
        text: "Decisões e lógica booleana: E, OU, NÃO, tabelas-verdade, leis de De Morgan e como simplificar condições aninhadas com retorno antecipado",
      },
      {
        id: "be-logica-e-pensamento-computacional--repeticao-e-condicao-de-parada",
        text: "Repetição: laço com contador, laço por condição, acumulador, busca e a condição de parada que evita laço infinito e erro de um a mais ou a menos",
      },
      {
        id: "be-logica-e-pensamento-computacional--listas-e-mapas",
        text: "Dados agrupados: percorrer listas, contar com um mapa de chave e valor, encontrar maior, menor, soma e repetidos",
      },
      {
        id: "be-logica-e-pensamento-computacional--funcoes-e-recursao",
        text: "Funções: parâmetros, retorno, escopo e efeito colateral; recursão como função que resolve um caso menor e tem caso base",
      },
      {
        id: "be-logica-e-pensamento-computacional--teste-de-mesa-e-casos-limite",
        text: "Teste de mesa e casos-limite: simular no papel com lista vazia, um elemento, valores repetidos, negativos e muito grandes",
      },
    ],
    tools: [
      "Papel e lápis para teste de mesa e fluxograma",
      "Java Tutor (visualizador passo a passo) para ver variáveis mudando",
      "Java Playground em dev.java, que roda no navegador; o JShell faz o mesmo no terminal depois que você instalar o JDK, na Fase 1",
      "Python também serve nesta etapa; a lógica é a mesma",
    ],
    resources: [
      {
        kind: "curso",
        title: "CS50x: introdução à ciência da computação (Harvard)",
        url: "https://cs50.harvard.edu/x/",
        free: true,
        lang: "en",
        note: "As primeiras semanas cobrem lógica, funções, laços e algoritmos.",
      },
      {
        kind: "curso",
        title: "Khan Academy: algoritmos",
        url: "https://pt.khanacademy.org/computing/computer-science/algorithms",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Java Tutor: execução visual passo a passo",
        url: "https://pythontutor.com/java.html",
        free: true,
        lang: "en",
        note: "Mostra pilha, variáveis e objetos a cada linha.",
      },
      {
        kind: "documentacao",
        title: "dev.java: primeiros passos",
        url: "https://dev.java/learn/getting-started/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Resolva no papel primeiro e leve a sua tentativa para a IA. Peça casos de teste que quebrem a sua lógica e perguntas que levem você ao erro, nunca o código pronto. Quando ela explicar, refaça o teste de mesa para confirmar: a explicação pode estar errada.",
      prompt:
        "Atue como professor de lógica de programação no estilo socrático. Problema: [enunciado completo]. Minha solução em passos ou pseudocódigo:\n\n```text\n[cole aqui a sua tentativa]\n```\n\nRegras: (1) não escreva a solução nem corrija direto; (2) diga se o contrato do problema (entrada, saída, casos inválidos) está completo e o que falta; (3) proponha 5 casos de teste, incluindo casos-limite, e peça que eu simule cada um; (4) se houver erro, aponte só o passo onde o estado fica errado e faça uma pergunta que me leve a perceber; (5) quando eu acertar, mostre uma variação um pouco mais difícil. Comece pelo item 2.",
    },
    challenge:
      "Resolva em pseudocódigo, com teste de mesa anotado, cinco problemas: contar palavras repetidas num texto, validar se parênteses estão balanceados, encontrar o segundo maior valor de uma lista, calcular o troco com o menor número de notas e dizer se uma data é válida. Para cada um, escreva o contrato e pelo menos quatro casos de teste (dois deles limite) antes da solução. Depois implemente dois deles em qualquer linguagem e compare o resultado com o que você previu no papel.",
    mastery: [
      "Escreve entrada, saída e casos inválidos de um problema antes de propor a solução.",
      "Simula no papel um laço com acumulador e acerta o valor final de cada variável.",
      "Encontra um erro de um a mais ou a menos usando um caso-limite.",
      "Divide um problema de tamanho médio em funções pequenas com nome e responsabilidade claros.",
    ],
    selfCheck: [
      {
        question:
          "Para achar o maior valor de uma lista, por que é arriscado começar o acumulador com zero?",
        answer:
          "Porque se todos os valores forem negativos, o resultado será zero, que nem está na lista. O correto é começar com o primeiro elemento e tratar a lista vazia como caso à parte, definido no contrato (erro ou ausência de valor).",
      },
      {
        question: "Como negar corretamente a condição `idade >= 18 E temDocumento`?",
        answer:
          "Pela lei de De Morgan, a negação troca o conectivo e nega cada parte: `idade < 18 OU NÃO temDocumento`. Negar só as partes e manter o E é um erro comum e deixa passar quem falha em apenas uma das exigências.",
      },
      {
        question: "O que toda recursão precisa ter para terminar?",
        answer:
          "Um caso base que responde sem chamar a si mesma e uma chamada recursiva que sempre caminha em direção a ele, com um problema menor. Sem isso, as chamadas se acumulam na pilha até estourar; em Java, o sinal é um `StackOverflowError`.",
      },
    ],
  }),

  defineTopic("be-terminal-e-linux", {
    summary:
      "Usar o terminal com segurança: arquivos, permissões, processos, portas, variáveis de ambiente, logs e scripts curtos. É o ambiente onde quase todo servidor roda.",
    why: "Servidor não tem janela. Quando a aplicação não sobe, a pista está num log, numa porta ocupada, numa variável de ambiente ausente ou numa permissão de arquivo, e tudo isso se investiga pelo terminal. Quem só conhece a IDE fica sem ação no primeiro contêiner que falha. Dominar poucos comandos, entendendo o que cada um faz, resolve a maior parte do dia a dia.",
    subtopics: [
      {
        id: "be-terminal-e-linux--navegacao-e-arquivos",
        text: "Navegação e arquivos: caminho absoluto e relativo, `ls`, `cd`, `cp`, `mv`, `rm`, `find` e a ajuda com `man` e `--help` antes de rodar algo desconhecido",
      },
      {
        id: "be-terminal-e-linux--permissoes-e-usuarios",
        text: "Permissões e usuários: dono, grupo, `rwx`, `chmod` e `chown`; o que `sudo` faz e por que uma aplicação não deve rodar como root",
      },
      {
        id: "be-terminal-e-linux--pipes-e-redirecionamento",
        text: "Pipes e redirecionamento: entrada, saída e erro padrão, `|`, `>`, `>>`, `2>&1`; filtrar com `grep`, `sort`, `uniq -c`, `head`, `tail` e `wc`",
      },
      {
        id: "be-terminal-e-linux--processos-e-sinais",
        text: "Processos e sinais: `ps`, `top`, segundo plano, código de saída; `SIGTERM` pede encerramento e deixa a aplicação terminar o que faz, `SIGKILL` mata sem aviso",
      },
      {
        id: "be-terminal-e-linux--portas-e-rede",
        text: "Portas e rede local: descobrir quem usa a porta com `ss -ltnp`, testar com `curl -v`, diferença entre escutar em `127.0.0.1` e em `0.0.0.0`",
      },
      {
        id: "be-terminal-e-linux--variaveis-de-ambiente",
        text: "Variáveis de ambiente: `PATH`, `JAVA_HOME`, `export`, escopo da sessão e por que configuração e segredo vêm do ambiente, não do código",
      },
      {
        id: "be-terminal-e-linux--logs-e-disco",
        text: "Logs e disco: acompanhar com `tail -f` e `journalctl`, buscar um erro por horário, conferir espaço com `df -h` e `du -sh`",
      },
      {
        id: "be-terminal-e-linux--scripts-seguros",
        text: "Scripts curtos em Bash: argumentos, aspas em variáveis, `set -euo pipefail`, verificação antes de apagar e `ssh` com chave em vez de senha",
      },
    ],
    tools: [
      "Distribuição Linux, macOS ou WSL (Linux dentro do Windows)",
      "Bash ou Zsh, `man`, `curl`, `ss`, `grep`, `less`",
      "ShellCheck para apontar erros comuns em scripts",
      "Contêiner descartável para experimentar comandos sem risco (opcional: o básico de contêiner vem na Fase 3)",
    ],
    resources: [
      {
        kind: "curso",
        title: "The Missing Semester of Your CS Education (MIT)",
        url: "https://missing.csail.mit.edu/",
        free: true,
        lang: "en",
        note: "Terminal, scripts, editor e Git com exercícios.",
      },
      {
        kind: "curso",
        title: "Ubuntu: linha de comando para iniciantes",
        url: "https://ubuntu.com/tutorials/command-line-for-beginners",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Instalar o Linux no Windows com o WSL",
        url: "https://learn.microsoft.com/pt-br/windows/wsl/install",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Manual do Bash (GNU)",
        url: "https://www.gnu.org/software/bash/manual/bash.html",
        free: true,
        lang: "en",
        note: "Consulta pontual: expansão, aspas e redirecionamento.",
      },
    ],
    ai: {
      strategy:
        "Peça comandos com explicação de cada opção e confira no `man` antes de executar. Nunca cole algo que apaga, altera permissão em massa ou baixa e executa script sem entender. Ao pedir diagnóstico, remova senhas, chaves e endereços internos da saída que você colar.",
      prompt:
        "Atue como administrador Linux paciente. Ambiente: [distribuição, macOS ou WSL], shell [bash ou zsh]. Situação: [o que você tentou fazer e o que aconteceu]. Saída exata, já sem segredos:\n\n```text\n[cole aqui]\n```\n\nTarefa: ajude a encontrar a causa. Regras: (1) liste até 3 hipóteses em ordem de probabilidade; (2) para cada uma, dê um comando que só lê o sistema e explique cada opção usada; (3) espere eu colar o resultado antes de sugerir correção; (4) se a correção apagar, sobrescrever ou exigir `sudo`, avise em uma linha qual é o risco e como desfazer; (5) no fim, diga em qual página do `man` eu confirmo a explicação.",
    },
    challenge:
      "Escreva um script `diagnostico.sh` que receba um número de porta e imprima: se há processo escutando nela e qual, uso de disco da partição atual, memória livre e as 20 últimas linhas de um arquivo de log passado como segundo argumento. O script deve validar os argumentos, sair com código diferente de zero em caso de erro e passar no ShellCheck sem avisos. Suba um servidor simples (por exemplo `python3 -m http.server 8080`), rode o script com a porta livre e ocupada e salve as duas saídas no repositório.",
    mastery: [
      "Descobre qual processo ocupa uma porta e o encerra do jeito certo.",
      "Explica cada parte de um comando com pipe e redirecionamento antes de executá-lo.",
      "Corrige um erro de permissão sem recorrer a `chmod 777`.",
      "Escreve um script curto que falha cedo e com mensagem clara quando falta um argumento.",
    ],
    selfCheck: [
      {
        question: "Por que `kill -9` não deve ser a primeira opção para parar um serviço?",
        answer:
          "Porque `SIGKILL` não pode ser tratado: o processo morre na hora, sem fechar conexões, terminar requisições ou gravar o que estava em memória. Primeiro envie `SIGTERM` (o padrão do `kill`), que permite encerramento ordenado, e só use `SIGKILL` se ele não responder.",
      },
      {
        question:
          "A aplicação roda dentro de um contêiner escutando em `127.0.0.1` e ninguém consegue acessá-la de fora. Qual é o motivo?",
        answer:
          "`127.0.0.1` é a interface local do próprio contêiner, então só processos de dentro dele alcançam a porta. Para receber conexões externas, a aplicação precisa escutar em `0.0.0.0` (todas as interfaces) e a porta precisa ser publicada.",
      },
      {
        question: "O que muda num script com `set -euo pipefail`?",
        answer:
          "`-e` encerra quando um comando falha, `-u` trata variável não definida como erro e `pipefail` faz o pipe falhar se qualquer parte falhar, não só a última. Isso evita que o script siga em frente com dados errados. Não substitui verificação explícita, porque `-e` tem exceções, como comandos usados dentro de um `if`.",
      },
    ],
  }),

  defineTopic("be-git-e-fluxo-de-trabalho", {
    summary:
      "Versionar com intenção: commits pequenos que contam uma história, branches curtas, pull requests revisáveis e a segurança de saber desfazer qualquer coisa.",
    why: "Código sem histórico confiável é difícil de revisar, de reverter e de entender meses depois. No time, o Git é o ponto de encontro: é por ele que o trabalho entra, é revisado e chega à produção. Quem decora três comandos entra em pânico no primeiro conflito; quem entende commit, referência e área de preparação resolve com calma e sem perder trabalho.",
    subtopics: [
      {
        id: "be-git-e-fluxo-de-trabalho--modelo-mental",
        text: "Modelo mental: diretório de trabalho, área de preparação (stage) e repositório; commit como fotografia com pai, branch como ponteiro que se move e `HEAD`",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--commits-que-contam-historia",
        text: "Commits que contam história: uma mudança lógica por commit, `git add -p` para separar partes, mensagem que diz o porquê e o padrão Conventional Commits",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--branches-e-integracao",
        text: "Branches curtas e integração: `merge` preserva a história como aconteceu, `rebase` reescreve commits; por que não reescrever o que outras pessoas já baixaram",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--conflitos",
        text: "Conflitos: ler os marcadores, entender as duas intenções, testar depois de resolver e abortar com `git merge --abort` quando perder o fio",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--desfazer-com-seguranca",
        text: "Desfazer com segurança: `restore`, `revert`, `reset` (`--soft`, `--mixed`, `--hard`) e `reflog` para recuperar commits que parecem perdidos",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--pull-request-e-revisao",
        text: "Pull request: tamanho que alguém consegue revisar, descrição com contexto e como testar, resposta a comentários e regras de proteção da branch principal",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--segredos-e-gitignore",
        text: "`.gitignore` e segredos: não versionar `target/`, `build/`, `.env`; se uma chave vazou no histórico, revogar primeiro e limpar depois",
      },
      {
        id: "be-git-e-fluxo-de-trabalho--investigar-o-historico",
        text: "Investigar o histórico: `log`, `blame`, `diff` entre branches, `bisect` para achar o commit que introduziu um defeito e tags para marcar versões",
      },
    ],
    tools: [
      "Git na linha de comando (e a integração da IDE para ver diferenças)",
      "GitHub ou GitLab para pull requests, issues e proteção de branch",
      "Chave SSH ou token com escopo mínimo para autenticação",
      "Verificador de segredos no commit, como o Gitleaks",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Pro Git (livro oficial, em português)",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
        note: "Capítulos 1 a 3 agora; o capítulo sobre reset quando precisar desfazer.",
      },
      {
        kind: "documentacao",
        title: "GitHub flow: fluxo com branches e pull requests",
        url: "https://docs.github.com/pt/get-started/using-github/github-flow",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Conventional Commits",
        url: "https://www.conventionalcommits.org/pt-br/v1.0.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google Engineering Practices: revisão de código",
        url: "https://google.github.io/eng-practices/review/",
        free: true,
        lang: "en",
        note: "O que olhar numa revisão e como escrever uma mudança fácil de revisar.",
      },
    ],
    ai: {
      strategy:
        "A IA é boa para explicar o estado do repositório e propor mensagens a partir da diferença real. Antes de qualquer comando que reescreve histórico, peça o que ele altera e como voltar atrás. Não aceite mensagem de commit genérica: ela precisa dizer por que a mudança existe, e isso só você sabe.",
      prompt:
        "Atue como revisor de Git experiente. Situação: [descreva o que quer alcançar, por exemplo juntar três commits antes do pull request]. A branch já foi enviada e outras pessoas a usam: [sim ou não]. Saída de `git status` e `git log --oneline --graph -15`:\n\n```text\n[cole aqui]\n```\n\nTarefa: explique em que estado o repositório está e proponha o caminho mais seguro. Regras: (1) desenhe em texto como o histórico fica antes e depois; (2) para cada comando, diga o que muda no diretório de trabalho, na área de preparação e no histórico; (3) comece criando um ponto de retorno e mostre como voltar a ele; (4) se o plano reescrever commits já compartilhados, pare e ofereça uma alternativa com `revert` ou `merge`; (5) não use comando que descarte mudanças não salvas sem avisar.",
    },
    challenge:
      "Crie um repositório e simule um time de duas pessoas com dois clones. Faça as duas editarem a mesma linha em branches diferentes, gere o conflito, resolva e registre no pull request por que escolheu aquela versão. Depois provoque três acidentes e se recupere de cada um, anotando os comandos: commit na branch errada, `git reset --hard` que descartou um commit e uma mudança com defeito já integrada na principal. Entregue o repositório com um `RECUPERACAO.md` explicando o que cada recuperação fez.",
    mastery: [
      "Explica a diferença entre `merge` e `rebase` desenhando os commits.",
      "Recupera um commit descartado usando o `reflog`.",
      "Abre um pull request pequeno, com contexto e instruções de teste.",
      "Resolve um conflito preservando a intenção das duas mudanças e prova rodando os testes.",
    ],
    selfCheck: [
      {
        question: "Quando usar `git revert` em vez de `git reset`?",
        answer:
          "Use `revert` quando o commit já foi compartilhado: ele cria um commit novo que desfaz o anterior e não altera o histórico dos outros. `reset` move a branch para outro ponto e reescreve a história, então serve para commits que ainda estão só na sua máquina.",
      },
      {
        question:
          "Você enviou uma senha para um repositório e apagou no commit seguinte. Resolveu?",
        answer:
          "Não. A senha continua no histórico e pode já ter sido copiada. O primeiro passo é revogar ou trocar a credencial no sistema de origem. Só depois vale limpar o histórico, e mesmo assim clones e cópias existentes podem guardar o valor antigo.",
      },
      {
        question: "O que `git add -p` resolve na prática?",
        answer:
          "Permite escolher trecho por trecho o que entra no commit. Assim, se você corrigiu um defeito e renomeou variáveis no mesmo arquivo, separa em dois commits que podem ser revisados e revertidos sozinhos.",
      },
    ],
  }),

  defineTopic("be-redes-e-http", {
    summary:
      "O caminho de uma requisição: DNS, TCP, TLS e HTTP com métodos, códigos de status, cabeçalhos, cache, cookies e CORS, observado com ferramentas reais.",
    why: "Toda API vive em cima do HTTP, e a maioria dos problemas de integração é um detalhe dele: método errado, status enganoso, cabeçalho faltando, tempo limite ausente, certificado inválido. Quem entende as camadas olha uma requisição que falha e sabe se o problema é nome, conexão, criptografia, rota ou aplicação. Sem essa base, o framework vira mágica e o erro vira adivinhação.",
    subtopics: [
      {
        id: "be-redes-e-http--dns-e-ip",
        text: "Endereço IP, porta e DNS: como um nome vira endereço, tipos de registro (A, AAAA, CNAME), tempo de vida em cache e como testar com `dig`",
      },
      {
        id: "be-redes-e-http--tcp-udp-e-latencia",
        text: "TCP e UDP: conexão em três passos, entrega ordenada e retransmissão, reuso de conexão (keep-alive) e a diferença entre latência e vazão",
      },
      {
        id: "be-redes-e-http--tls-e-certificados",
        text: "HTTPS e TLS (criptografia em trânsito): certificado, cadeia de confiança, validade e por que desligar a verificação para resolver um erro abre a porta para interceptação",
      },
      {
        id: "be-redes-e-http--mensagem-http",
        text: "Anatomia da mensagem: linha inicial, cabeçalhos e corpo; `Content-Type` diz o que está sendo enviado, `Accept` diz o que se quer receber",
      },
      {
        id: "be-redes-e-http--metodos-e-idempotencia",
        text: "Métodos: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`; o que é seguro (não altera estado), o que é idempotente (repetir dá o mesmo efeito) e o impacto disso em novas tentativas",
      },
      {
        id: "be-redes-e-http--codigos-de-status",
        text: "Códigos de status que importam: 200, 201, 204, 301, 304, 400, 401 e 403, 404, 409, 422, 429, 500, 502, 503 e 504, e quem costuma gerar cada um",
      },
      {
        id: "be-redes-e-http--cache-cookies-e-cors",
        text: "Cache (`Cache-Control`, `ETag`), cookies (`HttpOnly`, `Secure`, `SameSite`) e CORS: regra que o navegador aplica, não uma proteção do servidor contra outros clientes",
      },
      {
        id: "be-redes-e-http--versoes-e-intermediarios",
        text: "HTTP/1.1, HTTP/2 e HTTP/3 em alto nível, mais os intermediários: proxy reverso, balanceador de carga e CDN, e o que cada um altera na requisição",
      },
      {
        id: "be-redes-e-http--timeout-e-nova-tentativa",
        text: "Tempo limite de conexão e de leitura: por que todo cliente HTTP precisa dos dois e quando uma nova tentativa é perigosa",
      },
    ],
    tools: [
      "`curl -v` e `curl -w` para ver cabeçalhos e tempos",
      "Ferramentas de desenvolvedor do navegador, aba de rede",
      "`dig` ou `nslookup` para DNS e `openssl s_client` para certificados",
      "Wireshark para enxergar os pacotes uma vez na vida",
      "Cliente de API com coleções versionadas, como Bruno ou o cliente HTTP da IDE",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: HTTP",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP",
        free: true,
        lang: "pt-BR",
        note: "Referência para métodos, status, cabeçalhos, cache e cookies.",
      },
      {
        kind: "documentacao",
        title: "MDN: Cross-Origin Resource Sharing (CORS)",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CORS",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "RFC 9110: HTTP Semantics",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
        note: "Fonte primária sobre métodos, idempotência e códigos de status.",
      },
      {
        kind: "documentacao",
        title: "Wireshark: documentação",
        url: "https://www.wireshark.org/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve para a IA a requisição e a resposta reais, não uma descrição. Peça que ela aponte em qual camada está o problema e qual evidência sustenta isso. Confirme regra de método e status na RFC 9110 ou no MDN: respostas confiantes sobre HTTP costumam repetir mitos, como tratar CORS como segurança do servidor.",
      prompt:
        "Atue como engenheiro de redes que ensina iniciantes. Saída de `curl -v` da requisição que falha, com tokens e cookies removidos:\n\n```text\n[cole aqui]\n```\n\nO que eu esperava: [descreva]. Tarefa: diagnostique por camada, nesta ordem: DNS, TCP, TLS, HTTP, aplicação. Regras: (1) para cada camada, diga se está saudável e cite a linha da saída que prova; (2) pare na primeira camada com problema e proponha um único teste que confirme a causa; (3) não sugira desligar a verificação de certificado como solução; (4) se a causa puder ser CORS, explique o que o navegador faz e o que o `curl` não faz; (5) indique a seção da RFC 9110 ou a página do MDN onde eu confirmo a explicação.",
    },
    challenge:
      "Escolha uma API pública sem autenticação e documente cinco requisições com `curl -v`: um `GET` com sucesso, um 404, um `HEAD`, um redirecionamento e uma requisição condicional com `If-None-Match` que devolva 304. Para cada uma, anote método, status, três cabeçalhos relevantes e o que eles significam. Em seguida, use `curl -w` para medir tempo de DNS, conexão, TLS e primeiro byte de um mesmo endereço em cinco execuções e explique qual parte domina. Entregue tudo num arquivo com os comandos reproduzíveis.",
    mastery: [
      "Narra o que acontece entre digitar um endereço e receber a resposta, camada por camada.",
      "Escolhe o código de status certo para erro de validação, falta de login, falta de permissão e conflito.",
      "Lê uma saída de `curl -v` e diz em que camada a requisição falhou.",
      "Explica por que CORS não impede um script fora do navegador de chamar a API.",
      "Define tempo limite de conexão e de leitura e justifica quando uma nova tentativa é segura.",
    ],
    selfCheck: [
      {
        question: "Qual é a diferença entre 401 e 403?",
        answer:
          "401 diz que faltam credenciais válidas: o servidor não sabe quem você é, apesar de o nome oficial ser Unauthorized. 403 diz que ele entendeu o pedido e se recusa a atendê-lo, em geral porque aquela identidade não tem permissão. Entrar de novo pode resolver o primeiro, não o segundo.",
      },
      {
        question: "`DELETE` é idempotente mesmo se a segunda chamada devolver 404?",
        answer:
          "Sim. Idempotência fala do efeito no servidor, não da resposta: depois de uma ou de várias chamadas, o recurso continua removido. O status pode mudar sem quebrar a propriedade.",
      },
      {
        question:
          "Um `POST` de pagamento estourou o tempo limite. Por que não basta tentar de novo?",
        answer:
          "Porque o tempo limite diz que a resposta não chegou, não que o servidor deixou de processar. Repetir pode cobrar duas vezes, já que `POST` não é idempotente por definição. A solução é uma chave de idempotência enviada pelo cliente, para o servidor reconhecer a repetição, ou consultar o estado antes de tentar de novo.",
      },
    ],
  }),
];
