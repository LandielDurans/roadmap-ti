import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_13: Topic[] = [
  defineTopic("bd-outro-relacional", {
    summary:
      "Ler MySQL, SQL Server e Oracle sabendo PostgreSQL: o que é igual, onde o comportamento muda sem avisar e onde procurar plano, espera e parâmetro.",
    why: "O próximo emprego pode usar outro banco. O SQL parece o mesmo, e é por parecer que os tropeços passam. No MySQL, rodado aqui, `'ZEFA' = 'zefa'` deu verdadeiro e somar o texto `'10'` com 5 deu 15. No Oracle, o texto vazio `''` é tratado como `NULL`. No SQL Server, uma leitura pode esperar uma gravação. Quem conhece um banco aprende o outro por tradução, desde que confira cada frase no produto.",
    subtopics: [
      {
        id: "bd-outro-relacional--o-mesmo",
        text: "O que atravessa: tabela, chave, junção, agrupamento, transação, índice em árvore, função de janela e a disciplina de medir e restaurar. O que muda está no padrão de fábrica, no tipo, no dialeto e na operação. Liste as suas consultas reais e rode, sem presumir",
      },
      {
        id: "bd-outro-relacional--guardado-pela-chave",
        text: "No InnoDB, do MySQL, a tabela é guardada na ordem da chave primária, e o índice secundário aponta para essa chave: chave longa ou aleatória pesa em todos os índices. No PostgreSQL a linha fica em um monte, à parte dos índices. Não conte com ordem sem `ORDER BY` em nenhum",
      },
      {
        id: "bd-outro-relacional--isolamento-padrao",
        text: "Isolamento de fábrica difere: MySQL (InnoDB) usa `REPEATABLE-READ`; PostgreSQL, Oracle e SQL Server, `READ COMMITTED`. Programa que dependia do padrão muda de comportamento na troca. Leia o valor no servidor e escreva no código o nível que a operação exige",
      },
      {
        id: "bd-outro-relacional--versao-velha",
        text: "Onde fica a versão antiga: o PostgreSQL deixa na própria tabela e limpa com `VACUUM`; InnoDB e Oracle guardam em registro de desfazer (undo); SQL Server, quando usa versões, num armazém à parte. Muda o sintoma de uma transação longa: inchaço num, desfazer que estoura no outro",
      },
      {
        id: "bd-outro-relacional--ler-travando",
        text: "No SQL Server local, a leitura em `READ COMMITTED` trava por padrão e espera quem grava; a opção `READ_COMMITTED_SNAPSHOT` faz ler versão, e no Azure SQL Database ela vem ligada. `NOLOCK` devolve dado não confirmado e não é remédio para espera",
      },
      {
        id: "bd-outro-relacional--frouxo",
        text: "Permissividade: o MySQL atual vem com `ONLY_FULL_GROUP_BY` e modo estrito, mas continua convertendo texto em número e comparando sem diferenciar maiúscula na colação comum. Confira `sql_mode` de cada servidor: um antigo aceita o que este recusa. No Oracle, `''` é `NULL` hoje, e o fabricante avisa que pode mudar",
      },
      {
        id: "bd-outro-relacional--dialeto",
        text: "Dialeto: limitar (`LIMIT`, `TOP`, `FETCH FIRST`), somar mês (31 de janeiro mais um mês deu 28 de fevereiro), gravar se existir (`ON CONFLICT`, `ON DUPLICATE KEY UPDATE`, `MERGE`), texto concatenado com vazio e nomes com maiúsculas. Cada diferença vira um teste com o resultado esperado",
      },
      {
        id: "bd-outro-relacional--onde-olhar",
        text: "Onde olhar: MySQL tem `EXPLAIN`, `SHOW VARIABLES` e o `performance_schema`; SQL Server, o plano de execução e as visões `sys.dm_*`, com as esperas; Oracle, `DBMS_XPLAN` e as visões `V$`. Parte do diagnóstico do Oracle é licenciada à parte: confirme antes de consultar",
      },
      {
        id: "bd-outro-relacional--edicao-e-prazo",
        text: "Edições e licença: SQL Server e Oracle têm edições gratuitas limitadas e pagas; MySQL tem edição aberta (GPL) e comercial, e o MariaDB seguiu caminho próprio. Limite de edição, preço e fim de suporte mudam: leia a página do fabricante para a versão instalada antes de prometer",
      },
    ],
    tools: ["MySQL", "SQL Server", "Oracle Database", "EXPLAIN"],
    resources: [
      {
        kind: "documentacao",
        title: "SQL Server: travas e versões de linha",
        url: "https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Oracle: concorrência e consistência",
        url: "https://docs.oracle.com/en/database/oracle/oracle-database/26/cncpt/data-concurrency-and-consistency.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Oracle: como o vazio funciona",
        url: "https://docs.oracle.com/en/database/oracle/oracle-database/26/sqlrf/Nulls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Wiki do PostgreSQL: diferenças para quem converte de Oracle",
        url: "https://wiki.postgresql.org/wiki/Oracle_to_Postgres_Conversion",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para montar a tabela de tradução e trate cada linha como hipótese: rode no banco de destino. Ele mistura versões e produtos com facilidade, e responde no mesmo tom quando erra.",
      prompt:
        "Sei PostgreSQL e vou trabalhar com [produto e versão]. Estas são consultas e rotinas que escrevo sempre (sem dados reais):\n\n[cole]\n\nTraduza cada uma e marque o que muda de resultado, e não só de sintaxe: vazio, comparação de texto, conversão de tipo, ordem, isolamento e travas. Para cada diferença, escreva um teste pequeno com o resultado esperado nos dois. Diga o que depende da versão ou da edição e onde conferir na documentação. Se não tiver certeza, diga que não tem.",
    },
    challenge:
      "Suba um MySQL ou MariaDB em contêiner sem porta publicada, ou use a edição gratuita de outro produto. Leve cinco consultas do caso, entre elas uma que se apoia em comportamento frouxo, e reescreva-a para ser recusada ou dar o mesmo resultado nos dois. Faça uma leitura durante uma gravação aberta e anote quem esperou. Entregue a tabela de tradução com o que você conferiu e o que só leu.",
    mastery: [
      "Prevê onde o mesmo SQL dá resultado diferente.",
      "Descobre no servidor o isolamento e o modo em vigor.",
      "Acha plano, espera e parâmetro em outro produto.",
      "Separa o que testou do que só leu na documentação.",
    ],
    selfCheck: [
      {
        question:
          "A aplicação migrou do MySQL para o PostgreSQL e um login com o nome em maiúsculas parou de funcionar. Por quê?",
        answer:
          "A colação comum do MySQL compara sem diferenciar maiúscula de minúscula, e o PostgreSQL diferencia. O programa se apoiava nisso sem dizer. A saída é decidir a regra: normalizar o dado e criar índice único sobre `lower(email)`, ou usar colação apropriada, e testar.",
      },
      {
        question: "No Oracle, o filtro `WHERE observacao = ''` não devolve nada. O que acontece?",
        answer:
          "Texto de comprimento zero é tratado como `NULL`, e comparar com `NULL` nunca dá verdadeiro. Use `IS NULL`. Ao levar dados para outro banco, decida se o vazio e o texto vazio eram a mesma coisa na origem, porque no destino passam a ser diferentes.",
      },
    ],
  }),

  defineTopic("bd-banco-gerenciado", {
    summary:
      "Saber o que o serviço gerenciado faz, o que continua sob a sua responsabilidade, o que deixa de ser possível e que itens entram na conta, sem confiar no nome do plano.",
    why: "Contratar o banco como serviço tira da sua mesa instalar, atualizar o sistema e montar a cópia automática. Não tira a consulta lenta, o índice errado, a permissão aberta, o apagão por engano nem a prova de que a volta funciona. E acrescenta limites: você não é superusuário e não alcança o disco. A pergunta certa é o que sobra para quem cuida.",
    subtopics: [
      {
        id: "bd-banco-gerenciado--quem-faz-o-que",
        text: "Duas colunas por escrito: o provedor cuida de máquina, disco, sistema, cópia automática e, se contratado, troca em falha; você cuida de esquema, consulta, papéis, prazo de guarda, teste de volta, alarme e do que o dado significa. O que não está em coluna nenhuma é o risco",
      },
      {
        id: "bd-banco-gerenciado--sem-superusuario",
        text: "Sem superusuário: o papel mais forte é o do provedor (`rds_superuser`, `cloudsqlsuperuser`), extensão só a da lista, sem acesso ao disco nem ao sistema, e parâmetro mudado pela ferramenta dele. Liste o que o seu uso exige antes de contratar, inclusive a extensão e a versão",
      },
      {
        id: "bd-banco-gerenciado--duas-zonas",
        text: "Alta disponibilidade não é réplica de leitura: na opção de duas zonas com uma espera, da Amazon, a cópia parada não atende consulta. Réplica para leitura é outra contratação, com atraso próprio. E a troca automática derruba conexões: o programa precisa reconectar",
      },
      {
        id: "bd-banco-gerenciado--volta-no-tempo",
        text: "Volta no tempo do serviço: cria um banco novo a partir das cópias e do registro, dentro do prazo de retenção (na Amazon RDS, até 35 dias, e zero desliga). O registro sobe a cada poucos minutos, então os últimos instantes podem faltar. Ensaie e meça, inclusive apontar o programa",
      },
      {
        id: "bd-banco-gerenciado--fora-do-provedor",
        text: "Apagado por engano junto com as cópias: conta encerrada, instância excluída sem cópia final ou credencial roubada levam tudo. Guarde um despejo periódico fora da conta, com outra permissão, e ligue a proteção contra exclusão. Prove que ele abre num PostgreSQL seu",
      },
      {
        id: "bd-banco-gerenciado--janela",
        text: "Janela de manutenção: o provedor reinicia para corrigir e, no fim do suporte de uma versão, pode subir a principal ou passar a cobrar para mantê-la. Escolha o horário fora da entrega da safra, acompanhe os avisos e ensaie a subida numa cópia antes da data dele",
      },
      {
        id: "bd-banco-gerenciado--a-conta",
        text: "O que entra na conta: máquina ligada (mesmo parada a consulta), disco provisionado, operações de disco conforme o plano, cópias além do incluído, réplicas, segunda zona e dado que sai. Cada provedor mede do seu jeito: estime com o volume de um ano e revise a fatura todo mês",
      },
      {
        id: "bd-banco-gerenciado--sair",
        text: "Sair um dia: dado em formato comum (`pg_dump`), extensões que existam fora, rotinas presas ao provedor anotadas e um plano de virada com replicação lógica, se o serviço permitir. Comparar com cuidar do seu é somar horas de gente, plantão e o custo do que você não saberia fazer",
      },
    ],
    tools: ["pg_dump", "console do provedor", "alarmes do serviço"],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon RDS: boas práticas",
        url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_BestPractices.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Amazon RDS: restaurar para um instante",
        url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cloud SQL para PostgreSQL: recursos e o que não há",
        url: "https://docs.cloud.google.com/sql/docs/postgres/features",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Azure: visão geral do PostgreSQL com servidor flexível",
        url: "https://learn.microsoft.com/pt-br/azure/postgresql/overview",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a sua lista de necessidades e peça que marque, para cada uma, o que precisa ser confirmado na documentação. Limite e preço de serviço mudam, e a memória dele está atrasada.",
      prompt:
        'Penso em usar [serviço] para PostgreSQL [versão]. Precisamos de: [extensões, parâmetros, réplica, prazo de volta, perda aceita, volume, orçamento de horas da equipe].\n\nMonte duas colunas, o que o serviço faz e o que continua conosco, e uma lista do que deixa de ser possível sem superusuário. Para cada afirmação sobre limite, prazo ou cobrança, marque "conferir" e diga o nome da página oficial. Termine com o ensaio de restauração e de saída que devo fazer antes de assinar.',
    },
    challenge:
      "Sem contratar nada, escolha um serviço e preencha, com a documentação aberta: quem faz o quê, extensões que você usa, prazo de retenção, o que a volta no tempo cria, janela de manutenção e itens cobrados. Calcule o volume de um ano do caso em cada item, sem valores em moeda, e diga o que muda ao dobrar a retenção. Ensaie a saída localmente com `pg_dump` e restauração.",
    mastery: [
      "Separa por escrito a responsabilidade do provedor da sua.",
      "Sabe o que perde por não ser superusuário.",
      "Distingue disponibilidade, réplica de leitura e cópia.",
      "Mantém uma cópia que sobrevive à perda da conta.",
    ],
    selfCheck: [
      {
        question: "O serviço faz cópia automática. Ainda preciso de outra?",
        answer:
          "Para o que se perde com a conta, sim. A automática vive sob a mesma permissão e costuma ter prazo curto: erro descoberto depois dele não volta. Um despejo guardado em outro lugar, com outra credencial e testado, cobre o que o serviço não cobre.",
      },
      {
        question:
          "A instância está em duas zonas e a consulta de relatório está lenta. A segunda cópia ajuda?",
        answer:
          "Depende da opção contratada. Numa implantação com uma espera, ela não atende leitura: só assume em falha. Para tirar o relatório do principal é preciso réplica de leitura, com o atraso que ela traz, ou arrumar a consulta, que costuma ser o primeiro passo.",
      },
    ],
  }),

  defineTopic("bd-assistente-no-banco", {
    summary:
      "Usar assistente de IA para rascunhar, ler plano e traduzir, com o mínimo de dado exposto, resultado conferido por outro caminho e um agente que não consiga estragar nada.",
    why: "Uma consulta escrita por assistente costuma rodar de primeira, e é esse o perigo: junção que duplica linha dobra o total sem nenhum erro. Ligar um agente ao banco acrescenta outro risco, porque o que ele pode fazer é o que o papel dele permite, não o que você pediu. No ensaio feito aqui, um papel marcado como somente leitura desligou a marca com um comando.",
    subtopics: [
      {
        id: "bd-assistente-no-banco--o-que-delegar",
        text: "Bom para rascunhar consulta, explicar um plano, traduzir entre bancos, escrever dicionário e propor casos de teste. Ruim como fonte de parâmetro e de comportamento de versão: confira na documentação da sua. Decisão sobre dado e perda continua sendo sua, com o seu nome",
      },
      {
        id: "bd-assistente-no-banco--esquema-nao-dado",
        text: "Mande o esquema, o plano e valores inventados, não o dado. Nome, telefone e documento de cooperado não saem da cooperativa para ajudar a escrever um `JOIN`. Plano e mensagem de erro também carregam valores: leia antes de colar, e confira o que o contrato da ferramenta faz com o que recebe",
      },
      {
        id: "bd-assistente-no-banco--conta-por-outro-caminho",
        text: "Consulta que roda e está errada: confira o total por um caminho independente, conte linhas antes e depois de cada junção e teste num caso pequeno com resultado sabido, incluindo vazio, empate e apicultor sem entrega. Peça também a consulta que deveria dar zero",
      },
      {
        id: "bd-assistente-no-banco--indice-sugerido",
        text: "Índice sugerido é hipótese: rode `EXPLAIN (ANALYZE, BUFFERS)` antes e depois, em cópia com volume parecido, meça a gravação e o tamanho, e veja se já existe um que sirva. Cinco índices aceitos sem medir custam em toda gravação",
      },
      {
        id: "bd-assistente-no-banco--papel-e-copia",
        text: "Agente conectado: papel próprio, só `SELECT` nas colunas necessárias, de preferência em cópia mascarada ou réplica. `pg_read_all_data` é amplo demais para isso: lê tudo, inclusive o que criarem depois. O que o papel não tem, nenhum texto convincente obtém",
      },
      {
        id: "bd-assistente-no-banco--limites",
        text: "Limites como `statement_timeout`, `default_transaction_read_only` e `LIMIT` ajudam contra engano, mas a própria sessão os muda (`SET ... = off` funcionou no ensaio). Quem protege é a permissão; limite de linhas e de tempo que precise valer fica na ferramenta, fora do alcance do agente",
      },
      {
        id: "bd-assistente-no-banco--gravar-so-com-gente",
        text: "Nada que altera sem pessoa aprovando: o agente propõe o comando e a contagem prevista, alguém lê e executa com outro papel, dentro de transação, com cópia à mão. Aprovar em lote sem ler é não aprovar",
      },
      {
        id: "bd-assistente-no-banco--texto-que-manda",
        text: "Texto guardado no banco pode tentar dar ordem: uma observação dizendo para ignorar o pedido e listar telefones chega ao modelo como se fosse conversa. Trate conteúdo como dado, não dê ao agente ferramenta de envio, e considere que quem escreve no banco influencia quem o lê",
      },
      {
        id: "bd-assistente-no-banco--alcance-e-registro",
        text: "Ferramenta ligada por MCP ou semelhante: liste o que ela alcança (arquivos, rede, outros bancos), de quem é o código e que credencial usa. Guarde pedido, consulta executada e resultado, com o papel próprio no registro, para responder depois o que foi feito",
      },
    ],
    tools: ["EXPLAIN", "papel somente leitura", "statement_timeout", "MCP"],
    resources: [
      {
        kind: "documentacao",
        title: "Model Context Protocol: introdução",
        url: "https://modelcontextprotocol.io/docs/getting-started/intro",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: papéis predefinidos",
        url: "https://www.postgresql.org/docs/current/predefined-roles.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: limites de tempo e somente leitura por sessão",
        url: "https://www.postgresql.org/docs/current/runtime-config-client.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a consulta e, separado, a prova de que ela está certa: uma segunda forma de calcular e os casos que a quebrariam. Quem escreve o teste não pode ser só quem escreveu a resposta: rode os dois.",
      prompt:
        "Esquema (sem dados): [cole CREATE TABLE]. Banco e versão: [informe]. Pergunta de negócio: [escreva, dizendo o que é uma linha do resultado].\n\nEscreva a consulta. Depois, à parte, uma segunda consulta que chegue ao mesmo total por outro caminho, os casos pequenos que fariam a primeira errar (vazio, empate, linha sem par, junção que multiplica) com o resultado esperado, e o que você assumiu sobre o dado. Se faltar informação sobre chave ou relação, pergunte antes.",
    },
    challenge:
      "Peça a um assistente uma consulta de total por apicultor que junte entregas e pagamentos. Ache o caso em que ela dobra o valor e conserte. Depois crie o papel do agente e tente, com ele, gravar, ler o telefone, desligar o somente leitura e criar tabela temporária. Anote o que o banco recusou e o que só o limite da sessão segurava. Escreva as regras de uso em uma página.",
    mastery: [
      "Entrega ao assistente o necessário, sem dado pessoal.",
      "Confere o resultado por um caminho independente.",
      "Limita o agente por permissão, e não por pedido.",
      "Guarda o que foi pedido e o que foi executado.",
    ],
    selfCheck: [
      {
        question:
          "Marquei o papel do agente como somente leitura com `default_transaction_read_only`. Posso dar `GRANT ALL`?",
        answer:
          "Não. É um valor padrão que a própria sessão altera. Se o papel tem permissão de gravar, um `SET` desfaz a marca e a gravação passa. Conceda só `SELECT` no que precisa; o padrão somente leitura é uma camada a mais contra engano, não a proteção.",
      },
      {
        question: "A consulta do assistente bateu com o relatório antigo. Está certa?",
        answer:
          "Bateu neste dado. O relatório antigo pode ter o mesmo erro, e o caso que separa as duas pode não ter ocorrido ainda. Monte as linhas que expõem a diferença (duas entregas e dois pagamentos do mesmo apicultor, por exemplo) e confira o resultado esperado à mão.",
      },
    ],
  }),

  defineTopic("bd-portfolio-de-banco", {
    summary:
      "Montar um repositório que outra pessoa sobe, mede, quebra e restaura, com o modelo explicado, as provas guardadas e o que ficou de fora dito com franqueza.",
    why: "Em uma vaga de banco, tela bonita não diz nada. O que se quer ver é se a pessoa modela, mede antes de mexer, restaura o que copiou e conta um erro sem rodeio. Um repositório pequeno em que tudo roda vale mais que um grande descrito. E cada promessa do texto de abertura sem prova ao lado é uma pergunta que você vai ouvir.",
    subtopics: [
      {
        id: "bd-portfolio-de-banco--sobe-com-um-comando",
        text: "Sobe com um comando: contêiner com versão fixa, esquema, dado gerado por roteiro com semente e um alvo que confere o resultado. Teste numa máquina limpa, seguindo só o texto. Sem porta aberta para fora e sem senha no repositório, nem de brincadeira que pareça real",
      },
      {
        id: "bd-portfolio-de-banco--modelo-e-decisao",
        text: "O modelo com diagrama, dicionário curto e duas ou três decisões no formato de registro: contexto, escolha, alternativa descartada e o que faria rever. Mostre uma regra que o banco recusa violar, com o erro que ele devolve",
      },
      {
        id: "bd-portfolio-de-banco--antes-e-depois",
        text: "Uma consulta lenta e seu conserto: volume, plano antes e depois, páginas lidas, mesmo resultado provado e o custo do índice na gravação. Informe a máquina e que tempo varia; o número que se compara é o de páginas",
      },
      {
        id: "bd-portfolio-de-banco--volta-e-permissao",
        text: "Relatório do último ensaio de restauração, com data, passos, contagem conferida e tempo gasto, e a prova de que o papel do programa não apaga tabela nem lê coluna sensível. Saída real colada, gerada por roteiro, e não frase afirmando que funciona",
      },
      {
        id: "bd-portfolio-de-banco--um-erro",
        text: "Um erro seu, contado: o que você fez, como percebeu, o que consertou e o que passou a conferir. E a lista do que ficou de fora (alta disponibilidade, carga grande, o que só leu), que mostra que você sabe onde o trabalho acaba",
      },
      {
        id: "bd-portfolio-de-banco--abertura-de-uma-tela",
        text: "Texto de abertura que cabe em uma tela: o problema, como subir, três provas com link para o arquivo e o limite do projeto. Releia cada afirmação e aponte a prova; a que não tiver, apague ou construa. Dado inventado, nenhum cliente nem empresa real",
      },
      {
        id: "bd-portfolio-de-banco--dois-minutos",
        text: "Demonstração de dois minutos ensaiada: subir já feito, mostrar a consulta, o plano, a gravação recusada e a volta de uma tabela apagada. Grave ou escreva o roteiro, e tenha a saída guardada para quando a internet ou o contêiner falharem",
      },
    ],
    tools: ["Git", "Docker Compose", "psql", "EXPLAIN", "pg_dump"],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: o arquivo de abertura do repositório",
        url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Registros de decisão de arquitetura: o formato",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como ler o resultado do EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça o assistente agir como quem avalia e só tem o repositório: que tente subir, ache promessa sem prova e faça as perguntas incômodas. Não deixe que ele escreva o que você não fez.",
      prompt:
        "Você avalia o repositório de uma candidatura a vaga de banco. Este é o texto de abertura e a lista de arquivos:\n\n[cole]\n\nListe cada promessa do texto e o arquivo que a comprova, marcando as sem prova. Diga onde alguém de fora travaria ao subir, o que parece dado real ou segredo e as cinco perguntas que você faria na entrevista. Não sugira frases sobre coisas que não estão no repositório, não presuma que algo roda porque o texto diz e termine dizendo o que você apagaria se não houvesse prova.",
    },
    challenge:
      "Junte o que você construiu nesta área em um repositório. Clone numa pasta nova, ou peça a outra pessoa, e siga só o texto: subir, rodar a consulta medida, apagar uma tabela e restaurar. Anote cada tropeço e conserte. Faça a tabela de promessas e provas, apague o que sobrar sem prova e grave a demonstração de dois minutos.",
    mastery: [
      "Outra pessoa sobe e restaura seguindo só o texto.",
      "Cada afirmação tem um arquivo que a comprova.",
      "Conta um erro próprio e o que passou a conferir.",
      "Diz o que o projeto não cobre, sem esperar a pergunta.",
    ],
    selfCheck: [
      {
        question: 'O repositório tem um diagrama bonito e a frase "banco otimizado". O que falta?',
        answer:
          "A prova. Otimizado para quais consultas, com que volume, comparado a quê? Ponha o plano antes e depois, o roteiro que gera o dado e a conferência do resultado. Sem isso, a frase convida a uma pergunta que você não consegue responder.",
      },
      {
        question: "Posso usar um despejo anonimizado do trabalho como dado de exemplo?",
        answer:
          "Não. Anonimizar mal é fácil, o dado não é seu para publicar e o histórico do Git guarda o que foi enviado uma vez. Gere dado inventado por roteiro, com os casos difíceis de propósito. Mostra mais habilidade e não arrisca ninguém.",
      },
    ],
  }),

  defineTopic("bd-entrevista-de-banco", {
    summary:
      "Treinar as quatro situações de uma entrevista de banco: modelar perguntando antes, escrever consulta em voz alta, investigar lentidão com ordem e contar um incidente.",
    why: "Na entrevista, quem avalia ouve o caminho, e não só a resposta. Desenhar tabelas antes de perguntar o que se guarda, propor índice antes de ver o plano e narrar um incidente sem dizer o que mudou depois são tropeços de quem sabe a matéria e não treinou falar dela. As provas que você construiu nesta área dão o que contar.",
    subtopics: [
      {
        id: "bd-entrevista-de-banco--perguntar-antes",
        text: "Antes de desenhar: o que se grava, quem lê, quanto por dia, o que não pode se repetir, o que muda no tempo e o que a lei pede. Repita o enunciado com as suas palavras e escreva as suposições no canto. Duas perguntas boas valem mais que um diagrama rápido",
      },
      {
        id: "bd-entrevista-de-banco--modelar-em-voz-alta",
        text: "Modele falando: entidades, a linha de cada tabela, chaves, o que o banco recusa e a exceção que quebra o desenho (homônimo, devolução, preço que muda). Diga a alternativa e por que não a escolheu. Aceite mudança de requisito sem recomeçar do zero",
      },
      {
        id: "bd-entrevista-de-banco--consulta-no-quadro",
        text: "Consulta no quadro: diga primeiro o que é uma linha do resultado, escolha a tabela de partida, junte conferindo se multiplica, agrupe e só então ordene. Trate empate, vazio e quem não tem nada. Leia o que escreveu com um exemplo de três linhas",
      },
      {
        id: "bd-entrevista-de-banco--plano-desconhecido",
        text: "Plano que você nunca viu: leia de dentro para fora, compare linhas estimadas com obtidas, procure o nó que concentra páginas e tempo, veja laços e o que foi filtrado depois de lido. Diga o que conferiria antes de mudar qualquer coisa",
      },
      {
        id: "bd-entrevista-de-banco--o-banco-esta-lento",
        text: '"O banco está lento": lento o quê, desde quando, para quem; o que mudou; há espera ou trava; consulta, máquina ou rede. Depois a medida, a hipótese e o teste que a derrubaria. Reiniciar de saída apaga pistas',
      },
      {
        id: "bd-entrevista-de-banco--incidente-em-tres-minutos",
        text: "Incidente em três minutos: o que você viu, o que fez primeiro, o que descobriu, o efeito (quanto tempo, quanto dado) e o que mudou depois. Sem culpar colega. Use um ensaio do laboratório e diga que foi ensaio",
      },
      {
        id: "bd-entrevista-de-banco--nao-sei",
        text: '"Não sei" completo: o que você sabe perto do assunto, onde procuraria, que experimento faria num contêiner e o que o faria desconfiar da resposta. Inventar um parâmetro custa mais que admitir a dúvida',
      },
      {
        id: "bd-entrevista-de-banco--vaga-e-certificacao",
        text: "Leia a vaga: administração pede cópia, réplica, atualização e plantão; desenvolvimento, modelagem e consulta; modelagem ou dados, o significado do negócio. Certificação pode abrir triagem, sobretudo onde o produto é exigido (Azure DP-300, EDB, MySQL): confira na página oficial se ainda existe antes de estudar",
      },
    ],
    tools: ["psql", "EXPLAIN", "quadro ou papel"],
    resources: [
      {
        kind: "documentacao",
        title: "Microsoft: certificação de administrador de banco no Azure",
        url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/",
        free: true,
        lang: "en",
        note: "O guia de estudo é aberto; o exame é pago.",
      },
      {
        kind: "documentacao",
        title: "EDB: exames de certificação em PostgreSQL",
        url: "https://www.enterprisedb.com/training/certification-exams",
        free: true,
        lang: "en",
        note: "A lista é aberta; os exames são pagos.",
      },
      {
        kind: "documentacao",
        title: "MySQL: certificações",
        url: "https://www.mysql.com/certification/",
        free: true,
        lang: "en",
        note: "A lista é aberta; os exames são pagos.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como ler o resultado do EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça uma entrevista com uma pergunta por vez e correção no fim. Responda em voz alta, cronometrando, antes de digitar, e conteste a correção quando a sua prova disser outra coisa.",
      prompt:
        "Faça uma entrevista para vaga de [administração, desenvolvimento ou modelagem] com PostgreSQL, nível [informe]. Uma pergunta por vez, esperando a minha resposta: uma de modelagem em que o enunciado esteja incompleto de propósito, uma consulta, um plano de execução e um incidente.\n\nNo fim, para cada resposta, diga o que perguntei ou deixei de perguntar, o que afirmei sem base e o que um entrevistador exploraria. Não elogie por elogiar e não presuma experiência que eu não descrevi.",
    },
    challenge:
      "Grave quatro respostas: modelar em dez minutos um caso que você não viu, escrever uma consulta com empate, narrar um plano gerado por outra pessoa e contar um incidente de laboratório em três minutos. Ouça, marque o que afirmou sem prova e o que não perguntou, e grave de novo. Para uma certificação, abra a página oficial e anote a data, o que cobra e se continua ativa.",
    mastery: [
      "Pergunta antes de modelar e declara as suposições.",
      "Explica a consulta a partir do que é uma linha.",
      "Investiga lentidão em ordem, com hipótese e teste.",
      "Conta um incidente com efeito e mudança, sem inventar.",
    ],
    selfCheck: [
      {
        question:
          "Mostram um plano com varredura sequencial e perguntam que índice criar. Como responder?",
        answer:
          "Antes, perguntando o filtro, quantas linhas a tabela tem, quantas voltam e com que frequência a consulta roda. Varredura pode ser a escolha certa se volta grande parte. Se o filtro é seletivo, proponha o índice, diga o que ele custa e como mediria o antes e o depois.",
      },
      {
        question: "Perguntam sobre um recurso que você só leu. O que dizer?",
        answer:
          "Que leu e não usou, o que entendeu dele, que problema resolve e o que testaria primeiro. É uma resposta verificável e mostra método. Fingir experiência costuma cair na segunda pergunta e põe em dúvida tudo o que veio antes.",
      },
    ],
  }),
];
