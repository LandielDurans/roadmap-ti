import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_11: Topic[] = [
  defineTopic("bd-papeis-e-permissoes", {
    summary:
      "Separar quem é dono, quem só lê, quem grava e o que o programa usa, conceder o mínimo em cada nível e provar, por erro, o que cada papel não consegue.",
    why: "Na cooperativa, o sistema, a planilha do escritório e a pessoa que conserta dados entram todos como `postgres`, o papel que pode tudo. Um `DELETE` sem filtro de qualquer um deles apaga a safra, e o registro não diz quem foi. Com papéis separados, o erro de um programa fica do tamanho do que ele precisa fazer. O preço é escrever a matriz e testá-la, porque permissão que ninguém tentou furar é só intenção.",
    subtopics: [
      {
        id: "bd-papeis-e-permissoes--entra-e-agrupa",
        text: "Papel que entra e papel que só agrupa: no PostgreSQL os dois são `ROLE`, com ou sem `LOGIN`. Permissão se dá ao grupo (`leitura`, `gravacao`) e a pessoa ou o programa vira membro: `CREATE ROLE picos LOGIN IN ROLE leitura`. Trocar alguém de função é mexer na associação, e não em cem `GRANT`",
      },
      {
        id: "bd-papeis-e-permissoes--dono",
        text: "O dono pode tudo no que é dele, inclusive `DROP`, e nenhum `REVOKE` tira isso. Crie `dono_mel` sem `LOGIN`, dono das tabelas, usado só em migração; o `programa` recebe apenas `SELECT`, `INSERT` e `UPDATE` onde precisa. Crie o esquema com `CREATE SCHEMA coop AUTHORIZATION dono_mel` e mova o que está em `public` com `ALTER TABLE ... SET SCHEMA` e `OWNER TO`. Depois, `tambor` sem o esquema não é mais achada, nem por função antiga como `saldo_kg`: escreva `coop.tambor` ou ajuste com `ALTER DATABASE mel SET search_path = coop, public` e reconecte",
      },
      {
        id: "bd-papeis-e-permissoes--niveis",
        text: "Permissão em cada nível: banco (`CONNECT`, `TEMPORARY`), esquema (`USAGE`, `CREATE`), tabela, coluna e função. Sem `USAGE` no esquema, o `GRANT` na tabela não serve. Por coluna, `GRANT SELECT (id, nome) ON coop.apicultor` deixa o telefone de fora, e `SELECT *` passa a falhar. As permissões somam: se o papel já tem `SELECT` na tabela, tire-o antes, porque `REVOKE` só da coluna não muda nada",
      },
      {
        id: "bd-papeis-e-permissoes--o-que-vier",
        text: "`GRANT ... ON ALL TABLES` vale só para as que já existem. Para as que vierem, `ALTER DEFAULT PRIVILEGES FOR ROLE dono_mel IN SCHEMA coop GRANT SELECT ON TABLES TO leitura`. O padrão vale para o que aquele criador criar: tabela feita por outro papel nasce sem a permissão. E tabela nova com dado pessoal nasce aberta a `leitura`: tire o `SELECT` dela na mesma migração",
      },
      {
        id: "bd-papeis-e-permissoes--public",
        text: "`PUBLIC` é todo mundo, e recebe de fábrica `CONNECT` e `TEMPORARY` nos bancos e `EXECUTE` em função nova. O esquema `public` já não deixa qualquer um criar (desde a 15). Retire o que não quiser, com `REVOKE ... FROM PUBLIC`, e confira banco restaurado de versão antiga, que traz o padrão velho",
      },
      {
        id: "bd-papeis-e-permissoes--papeis-de-servico",
        text: "Um papel por tipo de trabalho: ler, gravar, mudar esquema, copiar. Para vigiar e manter há papéis prontos, como `pg_monitor`, `pg_maintain` e `pg_read_all_data`. O de leitura total dá acesso a todas as tabelas, inclusive as de gente: conceda como quem entrega a chave do arquivo",
      },
      {
        id: "bd-papeis-e-permissoes--sem-superusuario",
        text: "Administrar sem superusuário: `CREATEROLE` e `CREATEDB` para quem cria papéis e bancos, papéis prontos para manutenção e o superusuário guardado, sem uso diário e sem senha no programa. Superusuário ignora toda permissão, então nada do que se testa com ele vale",
      },
      {
        id: "bd-papeis-e-permissoes--saida",
        text: "Quem saiu: retirar `LOGIN` (`NOLOGIN`) na hora, derrubar as sessões abertas com `pg_terminate_backend` e só depois apagar. `DROP ROLE` falha enquanto houver objeto ou permissão em nome dele: `REASSIGN OWNED BY` e `DROP OWNED BY`, banco a banco, limpam. Revise a lista de membros com data marcada",
      },
      {
        id: "bd-papeis-e-permissoes--matriz",
        text: "Matriz testada: uma tabela de papel contra objeto e operação, escrita antes, e um roteiro que a confere com `has_table_privilege` e, mais convincente, tentando: `SET ROLE picos; DELETE FROM coop.tambor;` tem de dar `permission denied`. O roteiro roda depois de cada migração",
      },
    ],
    tools: ["CREATE ROLE", "GRANT", "ALTER DEFAULT PRIVILEGES", "has_table_privilege"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: papéis de banco",
        url: "https://www.postgresql.org/docs/current/user-manag.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: privilégios e o que PUBLIC recebe",
        url: "https://www.postgresql.org/docs/current/ddl-priv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER DEFAULT PRIVILEGES",
        url: "https://www.postgresql.org/docs/current/sql-alterdefaultprivileges.html",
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
    ],
    ai: {
      strategy:
        "Entregue ao assistente a lista de quem faz o quê, em português, e peça a matriz antes de qualquer `GRANT`. Cada célula proibida vira um teste que tenta e espera o erro; o que ele conceder a mais aparece aí.",
      prompt:
        "Banco PostgreSQL [versão], esquema [nome], tabelas: [cole só os nomes e colunas]. Quem usa e para quê: [sistema, pessoas, relatório, cópia, migração].\n\nPrimeiro devolva a matriz papel por objeto e operação, marcando o que NÃO pode. Só depois o SQL, sem usar superusuário, sem dar posse ao programa e sem `ALL PRIVILEGES`. Termine com um roteiro que tenta cada operação proibida e mostra o erro esperado. Pergunte o que faltar antes de supor, e não invente pessoa, sistema nem tabela que não esteja na lista.",
    },
    challenge:
      "Monte no `mel-pg` os papéis `dono_mel`, `leitura`, `gravacao`, `programa`, `picos` e `crato`, com as tabelas em `coop`. Escreva a matriz antes. Entregue um roteiro que recria tudo, cria uma tabela nova depois dos `GRANT` e prova que ela já vem certa, e outro que tenta todas as operações proibidas. Inclua a saída de alguém: desligar o papel, derrubar a sessão e apagar. Para provar o não pode, use `SET ROLE`, e não o superusuário.",
    mastery: [
      "Explica por que o programa não deve ser dono nem superusuário.",
      "Configura o padrão para objetos futuros e prova que funciona.",
      "Acha permissão sobrando em `PUBLIC` e a retira.",
      "Entrega a matriz com os erros que demonstram cada proibição.",
    ],
    selfCheck: [
      {
        question:
          "Você deu `SELECT` em todas as tabelas ao papel de relatório. Na semana seguinte o relatório falha numa tabela nova. O que houve?",
        answer:
          "O `GRANT ON ALL TABLES` foi uma fotografia: só alcançou o que existia. Faltou o privilégio padrão para o criador das tabelas. Conceda na tabela nova e rode `ALTER DEFAULT PRIVILEGES FOR ROLE` com o papel que faz as migrações. Se mais de um papel cria, o comando é repetido para cada um.",
      },
      {
        question:
          "O papel tem `SELECT` na tabela e mesmo assim recebe `permission denied`. Por quê?",
        answer:
          "Falta `USAGE` no esquema, ou a consulta pede coluna que ele não tem, como num `SELECT *` sobre permissão por coluna. Vale olhar também se está conectado como o papel que você pensa, com `current_user`, e se a permissão veio por um grupo do qual ele herda.",
      },
    ],
  }),

  defineTopic("bd-linha-por-linha", {
    summary:
      "Fazer o banco filtrar as linhas por quem pergunta, com política por linha, e depois tentar furar o próprio filtro por dono, visão, função, restrição e conexão reaproveitada.",
    why: "Os entrepostos de Picos e Crato usam a mesma tabela de tambores, e cada um só pode ver os seus. Um `WHERE entreposto = ...` em cada consulta funciona até o relatório em que alguém o esquece. A política por linha põe o filtro dentro do banco. Só que ela tem portas laterais, e quem acredita que ligá-la encerra o assunto costuma descobrir a porta pela reclamação de um entreposto.",
    subtopics: [
      {
        id: "bd-linha-por-linha--ligar",
        text: 'Ligar e escrever: `ALTER TABLE coop.tambor ENABLE ROW LEVEL SECURITY` e `CREATE POLICY do_entreposto ON coop.tambor TO leitura USING (entreposto = initcap(current_user) COLLATE "default")`. O `COLLATE` está aí porque `current_user` é do tipo `name`, com outra ordenação: sem ele, o índice de `entreposto` não é usado. Ligada sem política, a tabela fica vazia para quem não é dono. Várias políticas permissivas somam com OU: restrinja cada uma a um papel com `TO`',
      },
      {
        id: "bd-linha-por-linha--ler-e-gravar",
        text: "`USING` decide o que se enxerga e o que pode ser mudado ou apagado; `WITH CHECK` decide como a linha pode ficar depois de gravada. `UPDATE` numa linha alheia não dá erro: muda zero linhas. Mover um tambor seu para o outro entreposto é recusado com `violates row-level security policy`",
      },
      {
        id: "bd-linha-por-linha--quem-escapa",
        text: "Quem escapa: superusuário, papel com `BYPASSRLS` e o dono da tabela. `FORCE ROW LEVEL SECURITY` inclui o dono. Para a cópia não sair pela metade calada, `row_security = off` faz a consulta afetada dar erro em vez de filtrar. Teste sempre com o papel real, nunca com o seu",
      },
      {
        id: "bd-linha-por-linha--copia-e-carga",
        text: "Tarefa que precisa ver tudo (cópia, relatório geral, carga) usa papel próprio com `BYPASSRLS`, sem uso no dia a dia, e não a política desligada por um instante. `DISABLE ROW LEVEL SECURITY` vale para todas as sessões ao mesmo tempo, inclusive a do entreposto que consulta naquele minuto",
      },
      {
        id: "bd-linha-por-linha--visao",
        text: "A visão comum lê com o poder do dono dela: se ele é o dono da tabela, a visão devolve tudo. No teste, a visão mostrou quatro tambores a quem via três pela tabela. Crie com `WITH (security_invoker = true)`, para valer a permissão e a política de quem consulta (desde a 15), e confira toda visão antiga",
      },
      {
        id: "bd-linha-por-linha--porta-lateral",
        text: "Restrição única e chave estrangeira ignoram a política. O entreposto que tenta cadastrar um número já usado pelo outro recebe erro de chave duplicada e fica sabendo que existe. Ponha o entreposto dentro da chave única, e lembre que o erro também conta história. Função `SECURITY DEFINER` age com o poder de quem a criou",
      },
      {
        id: "bd-linha-por-linha--papel-unico",
        text: "Programa que entra com um papel só: a política lê uma variável, `current_setting('mel.entreposto', true)`, posta a cada transação por `set_config('mel.entreposto', 'Picos', true)`. Sem valor, zero linhas. Posto com `SET` de sessão, ele sobrevive à transação, e o agrupador o entrega ao pedido seguinte",
      },
      {
        id: "bd-linha-por-linha--limite-da-variavel",
        text: "Quem consegue mandar SQL pelo papel do programa escolhe o valor da variável: ela protege do filtro esquecido, e não de injeção nem de programa tomado. Barreira contra isso é um login por inquilino, com conexão própria e fora do papel `programa` (a política dele vale para os membros): se o programa entra com um papel comum e usa `SET ROLE`, o invasor usa outro `SET ROLE`. Função que confere uma assinatura e põe a variável não barra, porque ele define a variável sem chamá-la. Diga qual ameaça a sua política segura",
      },
      {
        id: "bd-linha-por-linha--plano-e-prova",
        text: "A expressão entra no plano de toda consulta: índice na coluna filtrada ajuda quando o pedaço é pequeno, e função cara na política roda por linha. Prove com dois inquilinos em cada operação (ler, inserir, mudar, apagar), por tabela, visão e função, e rode o roteiro depois de cada mudança de esquema",
      },
    ],
    tools: ["CREATE POLICY", "FORCE ROW LEVEL SECURITY", "security_invoker", "EXPLAIN"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: políticas de segurança por linha",
        url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE POLICY",
        url: "https://www.postgresql.org/docs/current/sql-createpolicy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: visões, regras e privilégios",
        url: "https://www.postgresql.org/docs/current/rules-privileges.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente o papel do entreposto curioso: listar maneiras de ver ou alterar linha alheia com o esquema em mãos. Cada maneira vira teste; o que o teste não reproduz é descartado.",
      prompt:
        "Sou o dono de um banco PostgreSQL [versão] de laboratório, com dado inventado, e quero testar minha própria política por linha. Esquema, políticas, visões, funções e papéis:\n\n[cole]\n\nListe, para o papel [nome], cada caminho que pode mostrar ou alterar linha que não é dele: posse, visão, função, restrição, variável de sessão, permissão sobrando. Para cada um, escreva o SQL de teste e o resultado que indicaria falha. Depois proponha o conserto e o mesmo teste de novo.",
    },
    challenge:
      "Ligue a política em `coop.tambor` e prove com `picos` e `crato` as quatro operações. Como `leitura` só tem `SELECT`, as três gravações dariam `permission denied` sem tocar na política: dê `INSERT`, `UPDATE` e `DELETE` ao grupo durante o teste e retire no fim. Depois ataque: consulte por uma visão criada sem `security_invoker`, pelo dono, com o número de tambor do outro e com o papel `programa` mudando a variável. Para cada ataque que passou, conserte e rode de novo, ou escreva por que aceita. Entregue um roteiro único que termina com uma linha de aprovado ou reprovado por teste.",
    mastery: [
      "Escreve políticas de leitura e gravação e prevê o efeito de cada comando.",
      "Demonstra e fecha o furo por visão e o furo pelo dono.",
      "Passa o inquilino por transação e mostra o vazamento que o `SET` comum causaria.",
      "Declara contra qual ameaça a política protege e contra qual não.",
    ],
    selfCheck: [
      {
        question:
          "A política está certa e o relatório mostra tudo a todos. O que verificar primeiro?",
        answer:
          "Com que papel o relatório entra e por onde lê. Dono da tabela, superusuário ou `BYPASSRLS` não são filtrados; visão sem `security_invoker` usa o poder do dono dela. `SELECT current_user` dentro da sessão do relatório e a definição da visão respondem em um minuto.",
      },
      {
        question: "Por que `set_config` com o terceiro argumento verdadeiro, e não `SET`?",
        answer:
          "Porque o valor passa a valer só até o fim da transação. Com o agrupador, a mesma conexão serve pedidos de entrepostos diferentes; um `SET` de sessão ficaria lá e o próximo pedido, se esquecesse de definir o seu, veria os dados do anterior em vez de não ver nada.",
      },
    ],
  }),

  defineTopic("bd-conexao-e-cifra", {
    summary:
      "Controlar quem chega ao banco e com que prova, cifrar o caminho conferindo com quem se fala e escolher o que mais cifrar pelo ladrão que se quer deter.",
    why: "Um PostgreSQL de estudo sobe aceitando qualquer um, sem senha e sem cifra, o que só se tolera preso à própria máquina. No escritório, o mesmo arranjo entrega o banco a quem estiver na rede. E cifrar não é um botão: a cifra do caminho nada faz contra o notebook roubado, a do disco nada faz contra quem entra com senha válida, e a da coluna tem um custo que se paga em toda consulta.",
    subtopics: [
      {
        id: "bd-conexao-e-cifra--regras-de-entrada",
        text: "`pg_hba.conf` é lido de cima para baixo e vale a primeira linha que combina com tipo, banco, papel e endereço: uma regra larga no topo anula as de baixo, e uma linha `reject` precisa vir antes da que liberaria. `pg_hba_file_rules` mostra como o arquivo será lido, com o erro de cada linha, e não o que já vale: recarregue e teste de fora",
      },
      {
        id: "bd-conexao-e-cifra--metodos",
        text: "Provas de identidade: `scram-sha-256` para senha, certificado de cliente para programas, conta central (LDAP, OAuth, Kerberos) para pessoas e `peer` para quem já está na máquina. `trust` não pede nada. `md5` está em retirada e gera aviso no login (desde a 19); trocar pede redefinir a senha",
      },
      {
        id: "bd-conexao-e-cifra--certificado-de-cliente",
        text: "Programa sem senha guardada: com o método `cert`, o cliente apresenta um certificado assinado pela autoridade que o servidor aceita, e o nome no certificado precisa ser o do papel (ou mapeado em `pg_ident.conf`). Sobra proteger o arquivo da chave e trocar o certificado antes de vencer",
      },
      {
        id: "bd-conexao-e-cifra--conferir-o-servidor",
        text: "Cifrar o caminho não basta: `sslmode=require` cifra com qualquer um que responda, inclusive um intermediário. `verify-full` confere quem assinou o certificado (o cliente recebe a autoridade em `sslrootcert`) e se o nome bate com o endereço usado. Do lado do servidor, `ssl = on` não obriga ninguém: a linha `host` aceita conexão aberta. Troque todas as `host` por `hostssl`: uma que sobre embaixo ainda deixa entrar sem cifra. No laboratório, a mesma conexão passou com `require` e foi recusada por `verify-full` com nome errado",
      },
      {
        id: "bd-conexao-e-cifra--tres-ladroes",
        text: "Três ladrões: quem escuta a rede (TLS), quem leva o disco, o notebook ou a cópia (cifra de disco e da cópia) e quem entra no banco com permissão demais (cifra de coluna feita fora do banco, ou não dar a permissão). Escreva qual deles cada controle detém e quais passam",
      },
      {
        id: "bd-conexao-e-cifra--chave",
        text: "Onde fica a chave decide o que a cifra vale: chave no mesmo disco vai junto com ele; chave enviada ao banco em cada comando pode ser vista por quem administra e parar no registro. Para esconder do próprio servidor, cifre no programa. Chave perdida é dado perdido: ensaie a recuperação",
      },
      {
        id: "bd-conexao-e-cifra--coluna-cifrada",
        text: "Coluna cifrada com `pgcrypto` (`pgp_sym_encrypt`) sai diferente a cada gravação do mesmo valor: não se busca por igualdade, não se ordena e restrição única deixa de funcionar. Um resumo com chave secreta ao lado permite achar o igual, ao preço de revelar quem é igual a quem",
      },
      {
        id: "bd-conexao-e-cifra--trocar-credencial",
        text: "Trocar senha sem parar: criar um segundo papel de login membro do mesmo grupo, apontar o programa para ele, confirmar que o primeiro não tem sessão e então desligá-lo. `VALID UNTIL` dá prazo à senha, e não ao papel: sessão aberta continua, e outros métodos de entrada ignoram o prazo",
      },
      {
        id: "bd-conexao-e-cifra--registro-que-vaza",
        text: "`CREATE ROLE ... PASSWORD '...'` com `log_statement` ligado grava a senha por extenso no registro do servidor, e também no histórico do terminal. Use `\\password` no `psql`, que cifra antes de enviar. Revise `log_statement`, `log_min_duration_statement` e quem lê esses arquivos",
      },
    ],
    tools: ["pg_hba.conf", "pg_hba_file_rules", "pg_stat_ssl", "pgcrypto"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: o arquivo pg_hba.conf",
        url: "https://www.postgresql.org/docs/current/auth-pg-hba-conf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: autenticação por senha, SCRAM e md5",
        url: "https://www.postgresql.org/docs/current/auth-password.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: modos de TLS no cliente",
        url: "https://www.postgresql.org/docs/current/libpq-ssl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: opções de cifra",
        url: "https://www.postgresql.org/docs/current/encryption-options.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o seu arquivo de regras sem endereços reais e peça a simulação: para cada origem, qual linha casa. Confira tentando conectar. Nunca cole chave, senha ou certificado privado.",
      prompt:
        "Regras de entrada de um PostgreSQL [versão], com endereços trocados por exemplos:\n\n[cole o pg_hba.conf]\n\nOrigens que devem entrar: [quem, de onde, em qual banco]. Para cada origem, diga qual linha casa primeiro e o resultado. Aponte linha que nunca é alcançada, método fraco e regra mais larga que o necessário. Proponha o arquivo novo em ordem e um teste de recusa para cada linha, sem pedir nem mostrar segredo. Onde o resultado depender de algo que não informei, como resolução de nome ou IPv6, pergunte.",
    },
    challenge:
      "Num contêiner de estudo sem porta publicada, ligue TLS com um certificado gerado na hora, e mostre em `pg_stat_ssl` que a conexão está cifrada. Compare `require` e `verify-full` com nome certo e errado. Reescreva o `pg_hba.conf` com `scram-sha-256`, uma linha de recusa e prove cada recusa. Grave uma coluna cifrada, tente buscá-la e ligue `log_statement` para achar o que vazou. Senhas e chaves do exercício são descartáveis.",
    mastery: [
      "Prevê qual regra de entrada vale para uma conexão e prova.",
      "Configura o cliente para recusar servidor que não é o esperado.",
      "Liga cada controle de cifra à ameaça que ele detém.",
      "Troca uma credencial em uso sem parar o programa.",
    ],
    selfCheck: [
      {
        question:
          "O disco do servidor é cifrado. Um funcionário com o papel de leitura copiou todos os telefones. A cifra falhou?",
        answer:
          "Não. Com a máquina ligada, o sistema decifra para quem tem acesso legítimo, e o banco entrega o que a permissão deixa. A cifra de disco protege do disco levado embora. Contra o leitor autorizado demais servem permissão por coluna, menos gente com o papel, trilha de leitura e, se for o caso, cifra com chave fora do banco.",
      },
      {
        question:
          "Uma linha `host all all 0.0.0.0/0 reject` foi posta no fim do arquivo. O que ela faz?",
        answer:
          "Só recusa o que nenhuma linha anterior aceitou, o que o banco já faria sem ela. Para barrar um grupo de endereços ou um papel, a recusa precisa estar acima da regra que o liberaria. E vale lembrar que esse endereço cobre só IPv4: o IPv6 pede a sua linha.",
      },
    ],
  }),

  defineTopic("bd-trilha-de-acesso", {
    summary:
      "Responder quem mudou, o que havia antes e quem leu, com gatilho de histórico, registro do servidor ou extensão de auditoria, sabendo o que cada um deixa escapar e quanto custa.",
    why: "O peso de um tambor mudou de 280 para 180 e o cooperado quer saber quem fez. Sem trilha, a resposta é uma suposição. Com trilha mal desenhada é pior: ela diz que foi o `programa`, papel que cinquenta pessoas usam, ou não diz nada porque o comando foi um `TRUNCATE`. E a própria trilha vira um segundo depósito de dado pessoal, maior que o primeiro.",
    subtopics: [
      {
        id: "bd-trilha-de-acesso--tres-perguntas",
        text: "Três perguntas, três mecanismos: quem mudou (registro com autor e hora), o que era antes (cópia da linha antiga) e quem leu (registro de consulta, que gatilho não alcança, porque não há gatilho de `SELECT`). Decida quais o caso precisa responder antes de ligar qualquer coisa",
      },
      {
        id: "bd-trilha-de-acesso--historico-por-gatilho",
        text: "Histórico por gatilho: `AFTER INSERT OR UPDATE OR DELETE` gravando `to_jsonb(OLD)` e `to_jsonb(NEW)` em `trilha.mudanca`, na mesma transação, de modo que mudança desfeita não deixa registro falso. O gatilho de linha não dispara no `TRUNCATE`: crie o de comando ou não conceda `TRUNCATE`",
      },
      {
        id: "bd-trilha-de-acesso--a-pessoa",
        text: "A pessoa atrás do papel compartilhado: o programa informa em cada transação `set_config('mel.pessoa', 'nonato', true)`, e o gatilho grava isso ao lado de `session_user`. O valor é declaração do programa, não prova do banco. Para pessoas que entram direto, um login por pessoa, sem conta de equipe",
      },
      {
        id: "bd-trilha-de-acesso--registro-ou-extensao",
        text: "Registro do servidor (`log_statement`, `log_connections`) sai de graça e mistura tudo. A extensão pgAudit registra por classe (`read`, `write`, `ddl`, `role`) em linhas marcadas `AUDIT`, se carregada em `shared_preload_libraries`. Ela não audita superusuário de modo confiável e gera volume: ligue no que responde a pergunta",
      },
      {
        id: "bd-trilha-de-acesso--quem-leu",
        text: "Provar que a leitura fica anotada: com o pgAudit instalado (pacote `postgresql-19-pgaudit`) e carregado, rode `CREATE EXTENSION pgaudit` e `ALTER DATABASE mel SET pgaudit.log = 'read'`, que vale para as conexões seguintes (`SET` audita só a sua sessão). Um `SELECT` em `apicultor` aparece no registro como `AUDIT: SESSION,...,READ,SELECT` com o texto do comando. Para vigiar só tabelas sensíveis há o modo por objeto, que usa um papel de auditoria e os `GRANT` dele",
      },
      {
        id: "bd-trilha-de-acesso--sem-dado-repetido",
        text: "Guardar o necessário: em vez da linha inteira, só as colunas que mudaram; dado pessoal fora ou mascarado; parâmetros de consulta fora do registro (o pgAudit já os omite por padrão; o registro do servidor os grava inteiros até você pôr `log_parameter_max_length = 0`). O histórico entra no inventário de dado pessoal, com prazo, e no pedido de exclusão de um titular",
      },
      {
        id: "bd-trilha-de-acesso--intocavel",
        text: "Trilha que não se apaga à mão: a tabela em esquema próprio, sem permissão para ninguém que grave nos dados, e o gatilho como função `SECURITY DEFINER` com `search_path` preso. O dono da tabela vigiada ainda desliga o gatilho (`ALTER TABLE ... DISABLE TRIGGER`), muda e religa sem rastro, e o superusuário apaga o que quiser: registre os comandos de esquema (pgAudit, classe `ddl`; o `log_statement = 'ddl'` não vê um `ALTER` escondido num bloco `DO`) e mande o registro a outra máquina, que ele não administra",
      },
      {
        id: "bd-trilha-de-acesso--custo-e-uso",
        text: "Custo medido aqui: 100 mil inserções levaram 80 ms sem gatilho e 1,3 s com ele, e a trilha ocupou 10 MB para uma tabela de 3,5 MB. Particione por mês para vencer por prazo. Trilha que ninguém lê não serve: defina o que é fora do normal (volume, horário, papel) e olhe",
      },
    ],
    tools: ["to_jsonb", "pgAudit", "log_statement", "PL/pgSQL"],
    resources: [
      {
        kind: "documentacao",
        title: "pgAudit: o que registra e como configurar",
        url: "https://github.com/pgaudit/pgaudit/blob/main/README.md",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: gatilhos em PL/pgSQL, com exemplo de auditoria",
        url: "https://www.postgresql.org/docs/current/plpgsql-trigger.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o que o servidor registra",
        url: "https://www.postgresql.org/docs/current/runtime-config-logging.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Comece pelas perguntas que alguém vai fazer depois de um problema e peça ao assistente que aponte qual delas a sua trilha não responde. Valide tentando apagar a trilha com cada papel.",
      prompt:
        "Quero uma trilha de mudanças num PostgreSQL [versão]. Tabelas vigiadas: [cole o esquema, sem dados]. Perguntas que preciso responder: [liste]. Quem grava e como se conecta: [descreva].\n\nProponha o desenho com o que grava, onde, por quanto tempo e quem lê. Para cada pergunta, a consulta que a responde. Depois liste como alguém alteraria dado sem deixar registro (comando, papel ou parâmetro) e o teste de cada caminho. Não guarde coluna pessoal sem dizer para que serve.",
    },
    challenge:
      "Crie `trilha.mudanca` e o gatilho em `coop.tambor`. Faça mudanças como `programa` informando a pessoa e responda, por consulta, quem mudou o peso de um tambor e de quanto para quanto. Tente, com o papel do programa, apagar a trilha, e depois um `TRUNCATE` com o dono: conte o que ficou registrado e feche o buraco. Meça o custo com cem mil gravações. Escreva o prazo de guarda e o que faz quando ele vence.",
    mastery: [
      "Reconstrói o valor anterior de uma linha e aponta o autor declarado.",
      "Lista o que a trilha escolhida não registra.",
      "Impede que o papel que grava o dado altere o histórico.",
      "Mede volume e custo e define prazo.",
    ],
    selfCheck: [
      {
        question: "A trilha diz que `programa` apagou um tambor. Isso responde quem foi?",
        answer:
          "Não. Responde qual porta foi usada. Para saber a pessoa, o programa precisa informá-la em cada transação, e a trilha grava; mesmo assim a confiança vai até onde se confia no programa. Sem isso, cruze horário com o registro da aplicação, e conserte o desenho para a próxima.",
      },
      {
        question: "Por que gatilho não basta para saber quem consultou os telefones?",
        answer:
          "Porque gatilho dispara em gravação. Leitura se registra pelo servidor ou por extensão de auditoria, que anota o comando, e não as linhas devolvidas. Outra saída é obrigar a leitura sensível a passar por uma função que anota e devolve, retirando o `SELECT` direto na tabela. Anote com `RAISE LOG`, que vai para o registro do servidor: linha gravada em tabela some se quem leu der `ROLLBACK`.",
      },
    ],
  }),

  defineTopic("bd-dado-pessoal-no-banco", {
    summary:
      "Saber que dado de pessoa o banco guarda, para quê e até quando, reduzir o que sobra, entregar base de teste sem gente reconhecível e apagar em tabela, cópia e réplica.",
    why: "O banco da cooperativa tem nome, telefone, o que cada um entregou e a coordenada dos apiários, que leva até a casa de alguém. A lei brasileira (LGPD) dá direitos ao titular, e quem responde pergunta à equipe do banco onde está cada coisa. Apagar a linha parece resolver, mas sobram o histórico, a réplica, a cópia de ontem, a base de teste no notebook e o próprio arquivo da tabela.",
    subtopics: [
      {
        id: "bd-dado-pessoal-no-banco--inventario",
        text: "Inventário coluna por coluna: é de pessoa identificada ou identificável? para que serve? quem lê? até quando? Inclua histórico, trilha, registro, texto livre e coordenada de apiário. Alguns dados são sensíveis pela lei (saúde, filiação sindical, origem racial, entre outros) e pedem base própria. Guarde o inventário junto do esquema, por exemplo em `COMMENT`",
      },
      {
        id: "bd-dado-pessoal-no-banco--reduzir",
        text: "Reduzir: não coletar o que não tem uso escrito, guardar faixa no lugar do exato, coordenada arredondada para quem só precisa do município e prazo por coluna. A lei manda eliminar ao fim do tratamento, com exceções como obrigação legal (art. 16). Prazo que o banco cumpre sozinho vira partição vencida ou tarefa vigiada",
      },
      {
        id: "bd-dado-pessoal-no-banco--quem-fica-de-fora",
        text: "Quem a LGPD não alcança (art. 4º, consultado em 28/12/2026): uso particular e não econômico de pessoa natural, fins exclusivamente jornalísticos, artísticos ou acadêmicos (estes com ressalvas) e de segurança pública, defesa ou investigação penal, entre outras hipóteses. Uma cooperativa comercial está dentro. Dúvida de enquadramento é do jurídico",
      },
      {
        id: "bd-dado-pessoal-no-banco--mascarar",
        text: "Base de teste: trocar nome, telefone e também o `id` por falsos mantendo as ligações (a mesma pessoa vira a mesma falsa em toda tabela), com gerador como o Faker em `pt_BR` e semente fixa. Com o `id` de verdade, uma junção com o cadastro real devolve o nome: sorteie o novo sem semente e jogue fora a correspondência. Gere a cópia já mascarada; nunca copie o real para limpar depois. Ambiente de ensaio tem o mesmo controle até estar limpo",
      },
      {
        id: "bd-dado-pessoal-no-banco--mascara-que-se-desfaz",
        text: "Máscara que se desfaz: resumo (`md5`, por exemplo) de CPF se reverte gerando os CPFs possíveis, como o laboratório mostrou com mil candidatos. Município, florada e data juntos apontam uma pessoa só. A lei chama de anonimizado o que não se reverte com esforço razoável (art. 12); com tabela de volta guardada, é pseudonimizado e continua dado pessoal",
      },
      {
        id: "bd-dado-pessoal-no-banco--apagar-titular",
        text: "Pedido de exclusão: ache tudo que liga à pessoa pelo catálogo de chaves estrangeiras e pelo texto livre. O que a obrigação de guardar exige (uma entrega paga) fica, desligado do nome: troque os campos pessoais da ficha em vez de apagar a linha. Limpe a trilha por último, porque essa troca também grava nela o nome antigo. Registre o que foi feito, sem repetir o dado, e responda no prazo que o jurídico indicar",
      },
      {
        id: "bd-dado-pessoal-no-banco--copia-e-replica",
        text: "A exclusão chega sozinha à réplica por fluxo (a atrasada ainda a tem por um tempo) e não chega à cópia de segurança. Editar cópia a estraga: deixe-a vencer no prazo escrito, restrinja quem a abre e mantenha a lista dos excluídos para reaplicar depois de qualquer restauração. O arquivo e o registro guardam o valor apagado por um tempo: no laboratório, ele ainda estava nos bytes depois do `DELETE`",
      },
      {
        id: "bd-dado-pessoal-no-banco--incidente",
        text: "Incidente: a equipe do banco responde quais dados e quantos titulares, desde quando, por qual porta e o que já foi contido, e preserva os registros. Havendo risco ou dano relevante, o controlador comunica ANPD e titulares em três dias úteis desde que soube que dados pessoais foram afetados (Resolução CD/ANPD 15/2024, consultada em 28/12/2026; os dois prazos dobram para agente de pequeno porte). Avise o jurídico na primeira hora",
      },
    ],
    tools: ["COMMENT ON", "information_schema", "Faker"],
    resources: [
      {
        kind: "norma",
        title: "Lei 13.709/2018 (LGPD), texto compilado",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
        note: "Leia os artigos 4º, 5º, 12, 16, 18 e 48 no texto vigente.",
      },
      {
        kind: "documentacao",
        title: "ANPD: comunicação de incidente de segurança",
        url: "https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "Resolução CD/ANPD 15/2024: regulamento de comunicação de incidente",
        url: "https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Faker: gerar dados falsos, inclusive em português do Brasil",
        url: "https://faker.readthedocs.io/en/master/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ajuda para montar o inventário a partir do esquema, nunca das linhas. Prazo, base legal e resposta a titular são decisão de gente com o texto da lei na mão; o assistente só organiza as perguntas.",
      prompt:
        "Este é o esquema de um banco (sem nenhum dado):\n\n[cole]\n\nDevolva uma tabela por coluna: se pode identificar uma pessoa, sozinha ou combinada, para que pareceria servir, pergunta a fazer ao dono do dado sobre prazo e acesso, e onde mais o valor pode parar (histórico, cópia, registro, base de teste). Marque combinações de colunas que reidentificam mesmo sem o nome. Não invente artigo de lei nem prazo: onde precisar de decisão jurídica, escreva PERGUNTAR AO JURÍDICO.",
    },
    challenge:
      "No banco do caso, com tudo inventado, preencha o inventário das colunas. Gere a base de teste mascarada e prove duas coisas: as contagens por apicultor continuam iguais e nenhum nome ou telefone original aparece. Mostre um resumo sem segredo sendo revertido. Atenda um pedido de exclusão com entrega ligada à pessoa e liste onde o dado ainda existe depois. Escreva a ficha de incidente que a equipe preencheria nas primeiras horas.",
    mastery: [
      "Entrega o inventário com finalidade e prazo por coluna.",
      "Demonstra uma máscara reversível e a substitui.",
      "Apaga um titular respeitando o que precisa ser guardado e diz o que sobra em cópia e réplica.",
      "Sabe o que levar ao jurídico nas primeiras horas de um incidente.",
    ],
    selfCheck: [
      {
        question: "Você trocou os nomes por códigos e guardou a tabela de volta. A base é anônima?",
        answer:
          "Não. Quem tiver a tabela de volta reidentifica, e isso é pseudonimização: a base continua sendo dado pessoal, com os mesmos deveres. Ela reduz o risco se a tabela ficar separada e restrita. E mesmo sem a tabela, combinações de município, data e quantidade podem apontar alguém.",
      },
      {
        question:
          "Restauraram o banco de uma cópia da semana passada. O que o pedido de exclusão atendido ontem tem a ver com isso?",
        answer:
          "A cópia é anterior a ele, e a pessoa voltou a existir no banco restaurado. Por isso se mantém, fora do banco que se restaura, a lista do que foi excluído ou alterado por pedido, e o roteiro de restauração a reaplica antes de abrir para uso.",
      },
    ],
  }),

  defineTopic("bd-atacar-o-proprio-banco", {
    summary:
      "No próprio laboratório, partir de um papel fraco e procurar o que ele alcança a mais: função que empresta poder, comando montado com texto, extensão, leitura de arquivo e porta aberta.",
    why: "A matriz de permissões diz que o papel de consulta não lê a tabela de segredos. Uma função de conveniência, criada há um ano por quem administra, lê por ele. No ensaio feito aqui, bastou criar uma função com o mesmo nome de outra para o papel fraco receber o conteúdo proibido. Quem não tenta isso antes fica sabendo por quem tentou depois.",
    subtopics: [
      {
        id: "bd-atacar-o-proprio-banco--regra",
        text: "Só no que é seu, em cópia, com dado inventado e autorização escrita se o banco for de outro. O ponto de partida é um papel fraco já dentro (`golpe`, com `LOGIN` e um esquema dele), porque é o que sobra depois de uma credencial vazada. Guarde o roteiro: cada achado vira teste",
      },
      {
        id: "bd-atacar-o-proprio-banco--o-que-alcanca",
        text: "Mapear o alcance: tabelas com `has_table_privilege`, o que `PUBLIC` recebe, o catálogo que qualquer um lê (nomes de tabelas, colunas e código de funções) e `pg_temp`. Segredo escrito dentro do corpo de uma função não é segredo",
      },
      {
        id: "bd-atacar-o-proprio-banco--security-definer",
        text: "`SECURITY DEFINER` roda como o dono da função. Sem `search_path` preso, ela procura `normaliza()` no caminho de quem chamou, e o atacante põe a dele na frente. Conserto: `SET search_path = coop, pg_temp` (o temporário por último, senão uma tabela temporária toma o lugar da real) e `REVOKE EXECUTE ... FROM PUBLIC`",
      },
      {
        id: "bd-atacar-o-proprio-banco--sql-montado",
        text: "SQL montado dentro da função: `EXECUTE '... ' || nome || ' ...'` aceita um `' UNION SELECT` e devolve outra tabela com o poder do dono. Valores vão por `USING $1`; nome de tabela ou coluna, por `format('%I', ...)` com lista do que é aceito. Revise toda função que junta texto",
      },
      {
        id: "bd-atacar-o-proprio-banco--sistema",
        text: "Do banco para o sistema: `COPY ... TO PROGRAM`, `pg_read_file` e papéis como `pg_execute_server_program` e `pg_read_server_files` dão ao SQL a máquina. Extensão não confiável (`file_fdw`, `dblink`) só superusuário instala, e a confiável não. Liste o que está instalado e quem tem cada papel",
      },
      {
        id: "bd-atacar-o-proprio-banco--injecao",
        text: "Injeção vinda do programa: o banco não vê diferença entre o comando legítimo e o injetado, só o papel. Com o papel mínimo, o invasor lê e altera o que o programa lê e altera, e não apaga tabela nem cria objeto nos esquemas do sistema (função temporária ele cria, enquanto `PUBLIC` tiver `TEMPORARY`). Por isso a matriz é a segunda barreira, depois dos parâmetros no código. O `statement_timeout` só segura acidente: quem manda SQL o desliga com `set_config`",
      },
      {
        id: "bd-atacar-o-proprio-banco--portas",
        text: "Portas e acessos: `listen_addresses` só no necessário, porta não publicada para a internet, `pg_hba.conf` sem `trust` nem endereço aberto, replicação com papel próprio e conexões de saída (assinatura, servidor externo) conhecidas. Teste de outra máquina, e não só lendo o arquivo",
      },
      {
        id: "bd-atacar-o-proprio-banco--relatorio",
        text: "Lista de conferência do CIS para PostgreSQL como segundo olhar, não como prova. Relatório por achado: o que se alcançou, o comando que demonstra, o conserto, o novo teste com o resultado e o que ficou aceito, por quem. Rode de novo depois de migração e de subida de versão",
      },
    ],
    tools: ["SECURITY DEFINER", "pg_proc", "has_table_privilege", "CIS Benchmark"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE FUNCTION, como escrever SECURITY DEFINER com segurança",
        url: "https://www.postgresql.org/docs/current/sql-createfunction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: folha de segurança de banco de dados",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Database_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CIS: referência de configuração do PostgreSQL",
        url: "https://www.cisecurity.org/benchmark/postgresql",
        free: true,
        lang: "en",
        note: "O download pede cadastro; confira se há edição para a sua versão.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: privilégios de funções",
        url: "https://www.postgresql.org/docs/current/perm-functions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para revisar código de função que você escreveu, em laboratório, perguntando como ele falharia. Ele pode recusar ou inventar: o que vale é o comando que você executa e o erro ou o vazamento que aparece.",
      prompt:
        "Revisão de segurança do meu próprio banco de estudo, com dado inventado. Funções, donos, permissões e parâmetros abaixo:\n\n[cole as definições]\n\nPara cada função que roda com o poder do dono, verifique: caminho de busca, texto concatenado em comando, quem pode executá-la e o que ela devolve. Para cada falha, explique o que um papel de leitura conseguiria, o teste que demonstra no laboratório, o conserto e como testar o conserto. Não proponha nada que dependa de o atacante não saber o nome das coisas.",
    },
    challenge:
      "Crie o papel `golpe` e três falhas de propósito: função sem `search_path` preso, função que concatena texto e um `GRANT` largo demais. Explore cada uma até ler algo proibido, conserte e rode o mesmo ataque de novo. Depois liste, por consulta ao catálogo, todas as funções `SECURITY DEFINER` e todos os superusuários. Entregue um relatório curto com prova de antes e depois. Tudo num contêiner descartável, sem porta publicada.",
    mastery: [
      "Explora e conserta a função que empresta poder.",
      "Reconhece comando montado com texto e o reescreve com parâmetro.",
      "Diz quais papéis e extensões dão acesso ao sistema de arquivos ou a programas.",
      "Entrega achado com prova, conserto e reteste.",
    ],
    selfCheck: [
      {
        question:
          "A função tem `SET search_path = coop` e ainda assim foi enganada por uma tabela. Como?",
        answer:
          "Pelo esquema temporário, que é procurado primeiro para tabelas quando não aparece na lista. O atacante cria uma temporária com o nome da real, e a função lê a dele. Escrever `pg_temp` no fim da lista o põe por último. Qualificar o nome, como `coop.cfg`, também resolve.",
      },
      {
        question: "O papel do programa só tem `SELECT`. Uma injeção ali é inofensiva?",
        answer:
          "Não. O invasor lê tudo o que o programa lê, o que pode ser a base de cooperados inteira, chama as funções que `PUBLIC` pode chamar e gasta o servidor com consultas pesadas. O papel mínimo reduz o estrago e não dispensa o parâmetro no código. O limite de tempo pega engano, mas a própria sessão o desliga.",
      },
    ],
  }),
];
