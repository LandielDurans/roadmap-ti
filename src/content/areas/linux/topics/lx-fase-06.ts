import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_06: Topic[] = [
  defineTopic("lx-servidor-web-e-proxy", {
    summary:
      "Colocar um site no ar com Nginx, passar pedidos para uma aplicação atrás dele e descobrir, pelo log e pelo código de erro, qual das duas partes falhou.",
    why: "Quase toda aplicação web fica atrás de um servidor que recebe a conexão, entrega arquivo pronto e repassa o resto. Quando aparece um 502 de madrugada, quem não entende essa divisão reinicia tudo e torce. Quem entende abre o log certo, vê se a aplicação caiu, demorou ou nem foi chamada, e corrige sem derrubar os outros sites da máquina.",
    subtopics: [
      {
        id: "lx-servidor-web-e-proxy--servidor-virtual",
        text: "Vários sites no mesmo endereço: `listen`, `server_name` e o cabeçalho `Host`. Nome sem bloco correspondente cai no servidor padrão (`default_server` ou o primeiro bloco daquela porta). Testar antes de mexer no DNS com `curl --resolve site.lab:80:127.0.0.1 http://site.lab/`",
      },
      {
        id: "lx-servidor-web-e-proxy--configurar-testar-recarregar",
        text: "O ciclo seguro de mudança: arquivo em `/etc/nginx/sites-available` com link em `sites-enabled` (Debian e Ubuntu) ou em `/etc/nginx/conf.d` (RHEL e Fedora), `nginx -t` para validar, `nginx -T` para ver tudo o que vale e `systemctl reload nginx` para trocar sem derrubar conexão",
      },
      {
        id: "lx-servidor-web-e-proxy--arquivos-estaticos",
        text: "Arquivo estático: `root` soma o caminho inteiro do pedido, `alias` troca o trecho do `location`, e `try_files $uri $uri/ =404` evita surpresa. Separar 404 (caminho errado) de 403 (falta `x` num diretório do caminho, que `namei -l` mostra, ou contexto do SELinux)",
      },
      {
        id: "lx-servidor-web-e-proxy--proxy-reverso-e-cabecalhos",
        text: "Proxy reverso com `proxy_pass`: o que muda com e sem barra no final do endereço, e por que enviar `Host`, `X-Forwarded-For` e `X-Forwarded-Proto`. A aplicação só deve confiar nesses cabeçalhos quando a conexão vem do proxy, porque qualquer cliente consegue inventá-los",
      },
      {
        id: "lx-servidor-web-e-proxy--tempos-limite-e-erros",
        text: "Ler o erro pelo código: 502 (aplicação recusou ou devolveu lixo), 504 (estourou o tempo), 413 (corpo maior que `client_max_body_size`, 1 MB por padrão). `proxy_read_timeout` conta o silêncio entre duas leituras, e não a duração total da resposta",
      },
      {
        id: "lx-servidor-web-e-proxy--balanceamento",
        text: "Dividir entre servidores com `upstream`: rodízio, `least_conn` e `ip_hash`. `max_fails` e `fail_timeout` tiram um servidor da lista só depois que pedidos reais falham nele, e um `POST` já enviado não é repetido em outro servidor por padrão",
      },
      {
        id: "lx-servidor-web-e-proxy--log-e-cache",
        text: "Log de acesso que responde perguntas: `log_format` com `$status`, `$request_time` e `$upstream_response_time` separa rede lenta de aplicação lenta. Cache com `proxy_cache_path` e `$upstream_cache_status`, e o risco de guardar página de usuário logado",
      },
      {
        id: "lx-servidor-web-e-proxy--equivalente-no-apache",
        text: "O mesmo no Apache: `<VirtualHost *:80>` com `ServerName`, `ProxyPass` e `ProxyPassReverse`, `ProxyPreserveHost On` e `apachectl configtest`. O serviço é `apache2` no Debian, com `a2ensite` e `a2enmod`, e `httpd` no RHEL, com arquivos em `/etc/httpd/conf.d`",
      },
    ],
    tools: [
      "Nginx e Apache HTTP Server",
      "`curl -v`, `curl --resolve` e `ss -ltnp`",
      "`nginx -t`, `nginx -T` e `apachectl configtest`",
      "Um programa web simples para ficar atrás do proxy, como `python3 -m http.server`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Nginx: guia para iniciantes",
        url: "https://nginx.org/en/docs/beginners_guide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Nginx: módulo de proxy",
        url: "https://nginx.org/en/docs/http/ngx_http_proxy_module.html",
        free: true,
        lang: "en",
        note: "Confira aqui o valor padrão de cada diretiva: alguns mudaram entre versões, como o de `proxy_http_version`.",
      },
      {
        kind: "documentacao",
        title: "Nginx: como o servidor escolhe o bloco que atende",
        url: "https://nginx.org/en/docs/http/request_processing.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache: guia de proxy reverso",
        url: "https://httpd.apache.org/docs/2.4/howto/reverse_proxy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache: documentação em português",
        url: "https://httpd.apache.org/docs/2.4/pt-br/",
        free: true,
        lang: "pt-BR",
        note: "Parte das páginas ainda está só em inglês.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar uma configuração que você já escreveu, linha por linha, e não para gerar uma do zero. Ela mistura sintaxe do Nginx com a do Apache e sugere diretiva de versão antiga. Toda sugestão passa por `nginx -t` e por um pedido com `curl` antes de valer.",
      prompt:
        "Revise a configuração do meu servidor web de laboratório. Não reescreva tudo: aponte problemas e explique.\n\nSistema: [Debian ou RHEL, versão]. Servidor: [Nginx ou Apache, saída de `nginx -v`].\nObjetivo: [ex.: site.lab entrega /srv/site e repassa /api para 127.0.0.1:3000].\nSintoma, se houver: [código HTTP e o que esperava].\n\nConfiguração:\n```text\n[cole a saída de nginx -T ou o arquivo do site, sem segredos]\n```\nÚltimas linhas do log de erro:\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Diga qual bloco atende um pedido para [URL] e por quê, citando a linha.\n2. Liste até 5 problemas, do mais grave ao menos grave, com o trecho e o efeito observável de cada um.\n3. Para cada correção, dê o comando que prova que funcionou.\nRegras: use só diretivas que existem na documentação oficial e diga em qual módulo estão. Se depender da versão, avise. Se faltar informação, pergunte antes de concluir.",
    },
    challenge:
      "Na máquina de laboratório, publique dois sites no mesmo endereço: `site.lab` com uma página estática e `api.lab` como proxy para um programa seu em `127.0.0.1:3000`. Depois provoque e registre quatro falhas: 404 de caminho errado, 403 de permissão no diretório, 502 com o programa parado e 504 com um programa que demora mais que `proxy_read_timeout`. Entregue os arquivos de configuração, a saída de `nginx -t` e uma tabela com o comando `curl` usado, o código recebido, a linha do log de erro e a correção de cada caso.",
    mastery: [
      "Explica qual bloco de servidor atende um pedido a partir do endereço, da porta e do cabeçalho `Host`.",
      "Muda a configuração em produção com teste e recarga, sem derrubar conexão aberta.",
      "Diferencia 403, 404, 502 e 504 pelo log e corrige a causa de cada um.",
      "Mede, pelo log de acesso, se a demora está na aplicação ou fora dela.",
    ],
    selfCheck: [
      {
        question: "O navegador mostra 502 e o Nginx está ativo. Onde você olha primeiro?",
        answer:
          "No log de erro do Nginx, que diz por que ele não conseguiu falar com a aplicação. `connect() failed (111: Connection refused)` indica que ninguém escuta naquele endereço: confirme com `ss -ltnp` e veja o serviço da aplicação. `Permission denied` na mesma linha, em sistema com SELinux ativo, costuma ser o booleano `httpd_can_network_connect` desligado. Reiniciar o Nginx não resolve nenhum dos dois.",
      },
      {
        question:
          "Uma exportação leva três minutos e termina em 504, mesmo com o servidor vivo. O que está acontecendo?",
        answer:
          "A aplicação ficou mais de 60 segundos sem enviar nada, e o Nginx encerrou por `proxy_read_timeout`. Aumentar o limite só naquele `location` resolve o sintoma. O conserto melhor é a aplicação começar a responder logo ou gerar o arquivo em segundo plano e avisar quando ficar pronto, para não prender conexão.",
      },
      {
        question: "Por que não se deve ler `X-Forwarded-For` como verdade em qualquer situação?",
        answer:
          "Porque é um cabeçalho comum, e o cliente pode mandar o que quiser nele. Ele só vale quando a conexão chega de um proxy conhecido, que acrescenta o endereço real no fim da lista. Se a aplicação aceita o cabeçalho de qualquer origem, alguém burla bloqueio por endereço e suja o log.",
      },
    ],
  }),

  defineTopic("lx-https-e-certificados", {
    summary:
      "Obter um certificado de verdade, instalar com a cadeia completa, deixar a renovação automática e provar com um comando que o cliente confia no servidor.",
    why: "Certificado vencido derruba site, aplicativo e integração de uma vez, e quase sempre numa data que alguém poderia ter previsto. O problema raramente é a criptografia: é a renovação que ninguém testou, o certificado intermediário que faltou ou o serviço que não releu o arquivo novo. Aprender a conferir o que o servidor entrega de fato poupa horas de tentativa.",
    subtopics: [
      {
        id: "lx-https-e-certificados--cadeia-de-confianca",
        text: "O que o certificado prova: uma autoridade conferiu que você controla aquele nome. Certificado do site, intermediário e raiz, e o campo de nomes alternativos (SAN), que é o que vale. Falta de intermediário costuma passar no navegador e falhar no `curl` e em outro servidor",
      },
      {
        id: "lx-https-e-certificados--acme-e-desafios",
        text: "ACME, o protocolo que emite sozinho: o desafio HTTP-01 busca um arquivo pela porta 80, e o DNS-01 lê um registro TXT em `_acme-challenge`. Certificado curinga exige DNS-01. Treinar no ambiente de testes (`--test-cert`) para não gastar o limite de emissões",
      },
      {
        id: "lx-https-e-certificados--certbot-no-servidor",
        text: "Emitir com Certbot: `certbot --nginx -d site.exemplo` edita a configuração, e `certbot certonly --webroot` só entrega os arquivos. Em `/etc/letsencrypt/live/`, usar `fullchain.pem` (certificado mais intermediário) e `privkey.pem`, que só o root lê",
      },
      {
        id: "lx-https-e-certificados--renovacao-testada",
        text: "Renovação que funciona sem você: achar o timer com `systemctl list-timers`, ensaiar com `certbot renew --dry-run` e recarregar o serviço com `--deploy-hook`. A validade vem encurtando, então vigie a data com `openssl x509 -checkend` em vez de confiar no calendário",
      },
      {
        id: "lx-https-e-certificados--tls-no-servidor-web",
        text: "Configuração do TLS: aceitar só 1.2 e 1.3 (1.0 e 1.1 foram aposentados pela RFC 8996), redirecionar HTTP com 301 e entender o que o cabeçalho HSTS promete antes de ligá-lo. No RHEL, a política de criptografia do sistema (`update-crypto-policies --show`) também decide",
      },
      {
        id: "lx-https-e-certificados--diagnostico-com-openssl",
        text: "Ver o que o servidor entrega: `openssl s_client -connect site:443 -servername site`, a cadeia enviada com `-showcerts` e o `Verify return code`. Reconhecer os quatro defeitos comuns: vencido, nome diferente, cadeia incompleta e relógio errado no cliente",
      },
      {
        id: "lx-https-e-certificados--autoridade-interna",
        text: "Rede interna sem nome público: criar uma autoridade própria, gerar chave e pedido de assinatura (CSR) com `openssl req`, assinar e instalar a raiz nos clientes (`update-ca-certificates` no Debian, `update-ca-trust` no RHEL). Por que isso é diferente de cada serviço com um autoassinado",
      },
    ],
    tools: [
      "Certbot",
      "`openssl` (`s_client`, `x509`, `req`, `verify`)",
      "`curl -v` e `dig TXT`",
      "Ambiente de testes do Let's Encrypt",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Let's Encrypt: como funciona",
        url: "https://letsencrypt.org/pt-br/how-it-works/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Let's Encrypt: tipos de desafio",
        url: "https://letsencrypt.org/pt-br/docs/challenge-types/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Let's Encrypt: perfis e prazos de validade",
        url: "https://letsencrypt.org/docs/profiles/",
        free: true,
        lang: "en",
        note: "A validade muda com o tempo: confira aqui, não na memória.",
      },
      {
        kind: "ferramenta",
        title: "Certbot: instruções por sistema",
        url: "https://certbot.eff.org/instructions",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenSSL: manual do s_client",
        url: "https://docs.openssl.org/master/man1/openssl-s_client/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir mensagem de erro de TLS em hipótese e teste. Nunca cole chave privada, nem de laboratório: crie o hábito. Desconfie de toda resposta que mande desligar a verificação (`curl -k`, `verify=False`): isso esconde o defeito e deixa a conexão sem prova de quem está do outro lado.",
      prompt:
        "Me ajude a diagnosticar um problema de certificado no meu servidor. Não sugira desligar a verificação do cliente.\n\nNome que o cliente acessa: [site.exemplo]. Servidor web: [Nginx ou Apache]. Origem do certificado: [Let's Encrypt, autoridade interna, outra].\nErro no cliente: [mensagem exata do navegador ou do curl].\n\nSaída de `openssl s_client -connect [site]:443 -servername [site] -showcerts` (sem chave privada):\n```text\n[cole aqui]\n```\n\nTarefa:\n1. Diga qual destes casos é: vencido, nome diferente, cadeia incompleta, autoridade desconhecida, relógio do cliente, protocolo não aceito. Cite a linha que prova.\n2. Dê a correção no servidor e o comando que confirma, com a saída que devo esperar.\n3. Explique por que pode funcionar no navegador e falhar no curl.\n4. Diga o que devo monitorar para não acontecer de novo.\nRegras: se a saída não permitir concluir, diga qual comando falta rodar. Não invente opção do openssl.",
    },
    challenge:
      "Monte uma autoridade certificadora de laboratório e publique `app.lab` com HTTPS. Entregue: os comandos usados para criar a raiz, a chave, o CSR com nome alternativo e o certificado; a saída de `openssl verify` antes e depois de instalar a raiz no cliente; a configuração do servidor web com redirecionamento de HTTP; e três testes de falha feitos de propósito (nome errado, certificado vencido com prazo de um dia ou data ajustada e cadeia sem intermediário ou raiz), cada um com o texto do erro. Se você tiver um domínio próprio, faça também `certbot renew --dry-run` e guarde a saída.",
    mastery: [
      "Explica a cadeia de confiança e aponta qual peça falta a partir da saída do `s_client`.",
      "Escolhe entre os desafios HTTP e DNS conforme a rede e o tipo de certificado.",
      "Prova que a renovação funciona, incluindo a recarga do serviço, sem esperar o vencimento.",
      "Emite certificado para serviço interno com uma autoridade própria instalada nos clientes.",
    ],
    selfCheck: [
      {
        question:
          "O Certbot renovou o certificado há dois dias, mas os clientes ainda recebem o antigo. Por quê?",
        answer:
          'O servidor web lê o certificado quando inicia ou recarrega, e continua com o antigo na memória. Falta o gancho: `--deploy-hook "systemctl reload nginx"` roda só quando há certificado novo. Confirme comparando a data do arquivo com a que o servidor entrega em `openssl s_client`.',
      },
      {
        question:
          "O site abre no navegador, mas outro servidor recusa com erro de verificação. Qual é a suspeita?",
        answer:
          "Cadeia incompleta. O navegador pode já conhecer o certificado intermediário ou buscá-lo sozinho, e o `curl` ou uma biblioteca comum não fazem isso. O servidor deve enviar o certificado junto com o intermediário: no Certbot, é o `fullchain.pem`, e não o `cert.pem`.",
      },
      {
        question:
          "Por que não usar certificado autoassinado em produção, se a conexão fica cifrada do mesmo jeito?",
        answer:
          "Porque cifrar sem saber com quem se fala não protege: alguém no meio do caminho apresenta outro autoassinado e o cliente não tem como notar. As pessoas também se acostumam a aceitar o aviso. Para nome público use uma autoridade reconhecida, e para rede interna uma autoridade própria instalada nos clientes.",
      },
    ],
  }),

  defineTopic("lx-banco-de-dados", {
    summary:
      "Instalar, proteger, copiar, observar e atualizar PostgreSQL e MariaDB do lado de quem cuida do servidor, sem precisar modelar os dados.",
    why: "O banco é a parte da máquina que não dá para refazer. Aplicação se reinstala, dado perdido não volta. Mesmo assim é comum achar banco escutando para a internet inteira, aplicação conectada como superusuário e backup que nunca foi restaurado. Este tópico cobre o que se espera do administrador antes de chamar um especialista.",
    subtopics: [
      {
        id: "lx-banco-de-dados--instalar-e-localizar",
        text: "Onde cada coisa fica: no Debian o pacote já cria o banco e a configuração vai para `/etc/postgresql/<versão>/main` (veja com `pg_lsclusters`); no RHEL você roda `postgresql-setup --initdb` e tudo fica em `/var/lib/pgsql/data`. No MariaDB, `mariadb-secure-installation` remove a conta anônima e o banco de teste",
      },
      {
        id: "lx-banco-de-dados--usuario-e-permissao-minima",
        text: "Entrar com `sudo -u postgres psql` e criar um usuário por aplicação, com senha e acesso só ao banco dela. `CREATE ROLE`, `GRANT` e, no MariaDB, a conta que inclui a origem (`'loja'@'10.0.0.%'`). Por que a aplicação nunca usa `postgres` nem `root`",
      },
      {
        id: "lx-banco-de-dados--escutar-so-onde-precisa",
        text: "Rede: `listen_addresses` no PostgreSQL e `bind-address` no MariaDB decidem em qual endereço o banco aceita conexão, e mudar exige reiniciar. Conferir com `ss -ltnp`, limitar no firewall à máquina da aplicação e preferir o socket local quando os dois moram juntos",
      },
      {
        id: "lx-banco-de-dados--pg-hba",
        text: "`pg_hba.conf` linha por linha: tipo, banco, usuário, endereço e método. Vale a primeira linha que combina, sem tentar a próxima se a senha falhar. Usar `hostssl` com `scram-sha-256`, recarregar e conferir erros na visão `pg_hba_file_rules`",
      },
      {
        id: "lx-banco-de-dados--dump-e-restauracao",
        text: "Cópia lógica que restaura: `pg_dump -Fc` por banco, `pg_dumpall --globals-only` para usuários (o `pg_dump` não os leva) e `pg_restore` num servidor de teste. No MariaDB, `mariadb-dump --single-transaction --routines --events`. Quando a perda aceitável é de minutos, entra o arquivamento contínuo de WAL",
      },
      {
        id: "lx-banco-de-dados--conexoes",
        text: "`FATAL: sorry, too many clients already`: ver quem ocupa em `pg_stat_activity`, achar sessão `idle in transaction`, encerrar com `pg_terminate_backend()` e corrigir a origem. Por que subir `max_connections` custa memória e um agrupador como o PgBouncer costuma ser a saída",
      },
      {
        id: "lx-banco-de-dados--consulta-lenta",
        text: "Achar a consulta que pesa: `log_min_duration_statement`, a extensão `pg_stat_statements` e, no MariaDB, `slow_query_log`. Ler o básico de `EXPLAIN (ANALYZE, BUFFERS)`, lembrando que ele executa a consulta de verdade, e entregar a evidência a quem escreveu o código",
      },
      {
        id: "lx-banco-de-dados--atualizar-versao",
        text: "Atualização menor troca o programa e reinicia; a maior muda o formato em disco e pede `pg_upgrade`, `pg_upgradecluster` (Debian) ou dump e restauração. Ensaiar numa cópia, medir o tempo parado, atualizar as estatísticas no fim e guardar o banco antigo até validar",
      },
    ],
    tools: [
      "PostgreSQL (`psql`, `pg_dump`, `pg_restore`) e MariaDB (`mariadb`, `mariadb-dump`)",
      "`ss`, `journalctl -u postgresql` e o firewall do sistema",
      "Uma segunda máquina ou contêiner para restaurar o backup",
      "PgBouncer, para ver o efeito de agrupar conexões",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: administração do servidor",
        url: "https://www.postgresql.org/docs/current/admin.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o arquivo pg_hba.conf",
        url: "https://www.postgresql.org/docs/current/auth-pg-hba-conf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: arquivamento contínuo e recuperação a um ponto no tempo",
        url: "https://www.postgresql.org/docs/current/continuous-archiving.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MariaDB: mariadb-dump",
        url: "https://mariadb.com/docs/server/clients-and-utilities/backup-restore-and-import-clients/mariadb-dump",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: instalar e configurar o PostgreSQL",
        url: "https://ubuntu.com/server/docs/how-to/databases/install-postgresql/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA roteiros com ponto de volta e execute você, em cópia, antes do servidor real. Ela confunde caminhos do Debian com os do RHEL e inventa parâmetro. Nunca dê a um assistente acesso de escrita ao banco de produção, e tire nomes e dados de clientes do que você colar.",
      prompt:
        "Sou responsável pelo servidor, não pelo modelo de dados. Monte um roteiro de operação para o meu banco de laboratório.\n\nBanco e versão: [saída de `SELECT version();`]. Sistema: [Debian ou RHEL e versão]. Tamanho do banco: [GB]. Aplicação em: [mesma máquina ou IP].\nTarefa desta vez: [ex.: liberar acesso só para 10.0.0.20 com usuário próprio | trocar de versão maior | restaurar o backup de ontem].\nTempo parado aceitável: [minutos]. Perda de dados aceitável: [minutos].\n\nEntregue:\n1. Verificações antes de começar, com o comando e a saída que autoriza seguir.\n2. Passos numerados com os comandos exatos do meu sistema.\n3. Depois de cada passo arriscado, como voltar atrás.\n4. Testes no fim, incluindo um que prove que quem não devia acessar continua sem acesso.\nRegras: separe o que vale para PostgreSQL e para MariaDB. Diga se o passo exige reiniciar ou só recarregar. Se depender de algo que não informei, pergunte antes.",
    },
    challenge:
      "Suba um PostgreSQL com um banco `loja` e dados de exemplo gerados por você. Crie um usuário para a aplicação que só acessa `loja`, libere no `pg_hba.conf` e no firewall apenas a segunda máquina do laboratório e prove com dois testes: ela conecta, uma terceira não. Faça o dump, apague o banco e restaure em outra máquina, incluindo os usuários. Entregue os arquivos alterados, os comandos, o tempo medido da restauração e a contagem de linhas de cada tabela antes e depois.",
    mastery: [
      "Explica por que uma conexão foi aceita ou recusada lendo `listen_addresses`, firewall e `pg_hba.conf`, nessa ordem.",
      "Restaura um backup em outra máquina, com usuários e permissões, e compara o resultado.",
      "Encontra a sessão que prende conexões e a consulta que mais consome tempo.",
      "Planeja uma troca de versão maior com ensaio, tempo parado medido e caminho de volta.",
    ],
    selfCheck: [
      {
        question:
          "Você acrescentou no fim do `pg_hba.conf` uma linha que libera a aplicação, recarregou, e ela segue recusada. Por quê?",
        answer:
          "Provavelmente uma linha anterior já combina com esse banco, usuário e endereço. O PostgreSQL usa a primeira que casa e não tenta a seguinte, nem quando a senha falha. Suba a regra específica para antes da genérica, recarregue e confira `pg_hba_file_rules`. Se nem chega ao banco, veja antes `listen_addresses` e o firewall.",
      },
      {
        question: "O `pg_dump` rodou sem erro toda noite. Isso basta para dizer que há backup?",
        answer:
          "Não. Falta provar que restaura. O `pg_dump` leva um banco só e não leva usuários, que saem com `pg_dumpall --globals-only`. Também é preciso saber se o arquivo chega inteiro a outra máquina e quanto demora a volta. Backup é o que você já restaurou, com o tempo anotado.",
      },
      {
        question:
          "Aumentar `max_connections` de 100 para 1000 resolve o erro de excesso de clientes?",
        answer:
          "Some a mensagem e pode piorar o servidor: cada conexão é um processo, com memória própria, e centenas ativas disputam os mesmos núcleos. Primeiro veja em `pg_stat_activity` se há conexão ociosa presa em transação. Depois limite o conjunto de conexões da aplicação ou ponha um agrupador na frente.",
      },
    ],
  }),

  defineTopic("lx-compartilhar-arquivos", {
    summary:
      "Servir diretórios pela rede com NFS e Samba, montar sob demanda com autofs e acertar as três camadas que recusam acesso: exportação, permissão e SELinux.",
    why: "Compartilhar uma pasta parece simples até o arquivo aparecer com dono errado, o servidor travar porque o NFS sumiu ou o Windows pedir senha para sempre. Nesses casos há sempre mais de uma camada decidindo ao mesmo tempo. Saber em que ordem elas são consultadas evita o conserto ruim de liberar tudo para todos.",
    subtopics: [
      {
        id: "lx-compartilhar-arquivos--exportar-com-nfs",
        text: "Exportar um diretório: uma linha em `/etc/exports`, `exportfs -ra` para aplicar e `exportfs -v` para ver as opções que valem. O espaço que muda tudo: `/srv/dados 10.0.0.0/24(rw)` libera a rede, e `10.0.0.0/24 (rw)`, com espaço, libera escrita para qualquer um",
      },
      {
        id: "lx-compartilhar-arquivos--identidade-no-nfs",
        text: "Quem é o dono do arquivo: com `sec=sys` o servidor confia no número de UID que o cliente manda, então Ana com UID 1001 numa máquina e 1002 na outra vira outra pessoa. `root_squash` rebaixa o root do cliente, e `sec=krb5p` autentica e cifra",
      },
      {
        id: "lx-compartilhar-arquivos--montar-o-nfs",
        text: "Montar no cliente e no `/etc/fstab` com `_netdev` e `nofail`: o NFSv4 usa só a porta 2049, enquanto versões antigas pedem também `rpcbind` e `mountd`. `hard` espera o servidor voltar; `soft` devolve erro e pode corromper dado sem avisar",
      },
      {
        id: "lx-compartilhar-arquivos--autofs",
        text: "Montagem sob demanda com autofs: um arquivo `.autofs` em `/etc/auto.master.d` aponta para o mapa, e o curinga `* servidor:/home/&` monta a pasta de cada pessoa quando ela entra. Mapa direto e indireto, tempo de desmontagem e por que `ls` no diretório pai aparece vazio",
      },
      {
        id: "lx-compartilhar-arquivos--samba-no-servidor",
        text: "Samba para Windows e outros: a seção do compartilhamento em `smb.conf`, `valid users = @financeiro`, `testparm` antes de reiniciar e `smbpasswd -a` para criar a senha, que é separada da senha do Linux. O acesso final é o mais restrito entre o Samba e a permissão do disco",
      },
      {
        id: "lx-compartilhar-arquivos--samba-no-cliente",
        text: "Montar um compartilhamento do Windows ou do Samba: `mount -t cifs` com `credentials=` apontando para um arquivo 0600, `uid=` e `gid=` para definir o dono visto no cliente e `multiuser` quando cada pessoa precisa usar a própria conta",
      },
      {
        id: "lx-compartilhar-arquivos--firewall-e-selinux",
        text: "As duas camadas esquecidas no RHEL: serviços `nfs` e `samba` no firewalld e o contexto do diretório, com `samba_share_t` ou `public_content_rw_t` quando mais de um serviço usa a pasta. Booleanos como `samba_enable_home_dirs` e `use_nfs_home_dirs`, em vez de desligar o SELinux",
      },
      {
        id: "lx-compartilhar-arquivos--latencia-e-travas",
        text: "Lento ou travado: milhares de arquivos pequenos sofrem com a ida e volta de cada operação, e processo em estado `D` está esperando o servidor. Medir com `nfsstat -c`, `nfsiostat` e `smbstatus`, e saber por que banco de dados sobre pasta de rede é má ideia",
      },
    ],
    tools: [
      "`nfs-utils` (RHEL) ou `nfs-kernel-server` e `nfs-common` (Debian)",
      "autofs",
      "Samba, `testparm`, `smbclient` e `cifs-utils`",
      "Duas máquinas virtuais na mesma rede de laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual de exports(5)",
        url: "https://man7.org/linux/man-pages/man5/exports.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: servidor NFS",
        url: "https://docs.rockylinux.org/10/guides/file_sharing/nfsserver/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do auto.master: mapas do autofs",
        url: "https://manpages.debian.org/stable/autofs/auto.master.5.en.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Samba: manual do smb.conf",
        url: "https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ubuntu Server: servidor de arquivos com Samba",
        url: "https://ubuntu.com/server/docs/how-to/samba/file-server/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Quando o acesso falhar, dê à IA as quatro evidências juntas: exportação, permissão no servidor, `id` do usuário nos dois lados e log do SELinux. Sem isso ela chuta `chmod 777` ou `no_root_squash`. Recuse as duas respostas e peça a causa.",
      prompt:
        "Meu compartilhamento de rede está negando acesso no laboratório. Quero achar a camada que nega, não abrir tudo.\n\nTipo: [NFS ou Samba]. Servidor: [sistema e versão]. Cliente: [sistema e versão]. O que a pessoa tenta fazer: [ex.: Ana cria arquivo em /mnt/dados]. Erro exato: [mensagem].\n\nEvidências:\n```text\n[servidor: exportfs -v ou testparm -s]\n[servidor: ls -ldZ do diretório e de cada pai]\n[servidor: id ana]\n[cliente: id ana e mount | grep /mnt/dados]\n[servidor: ausearch -m AVC -ts recent, se houver SELinux]\n```\n\nTarefa:\n1. Percorra as camadas nesta ordem e diga se cada uma permite: rede e firewall, exportação ou compartilhamento, identidade, permissão e ACL, SELinux.\n2. Aponte a primeira que nega e a linha que prova.\n3. Proponha a menor mudança que resolve e o comando para confirmar.\nRegras: não sugira chmod 777, no_root_squash nem desligar o SELinux. Se faltar uma evidência, peça.",
    },
    challenge:
      "Com duas máquinas, exporte `/srv/equipe` por NFS só para a sua rede de laboratório, com um grupo `equipe` e herança de grupo (SGID). No cliente, monte sob demanda com autofs. Compartilhe a mesma pasta por Samba e acesse com `smbclient`. Entregue os arquivos de configuração, a prova de que Ana escreve e Bruno (fora do grupo) não, nos dois protocolos, e um relato do que acontece no cliente quando você para o serviço NFS por um minuto no meio de uma cópia e depois o religa.",
    mastery: [
      "Escreve uma exportação restrita e explica o efeito de cada opção que ela usa.",
      "Encontra qual camada negou o acesso entre firewall, exportação, identidade, permissão e SELinux.",
      "Configura montagem sob demanda que sobrevive a reinício e a servidor fora do ar.",
      "Explica a diferença entre a senha do Samba e a do sistema e como as permissões se combinam.",
    ],
    selfCheck: [
      {
        question:
          "No cliente NFS, os arquivos aparecem como dono `nobody` ou de outra pessoa. O que aconteceu?",
        answer:
          "Dono de outra pessoa indica UID diferente entre as máquinas: compare `id` nos dois lados e `ls -ln`, que mostra o número. `nobody` tem dois motivos comuns: o arquivo foi criado pelo root do cliente, rebaixado por `root_squash`, ou a tradução de nomes do NFSv4 falhou, e `nfsidmap -d` mostra o domínio em uso. O conserto é identidade única nas máquinas, e não `no_root_squash`.",
      },
      {
        question:
          "O servidor NFS caiu e um programa no cliente não morre nem com `kill -9`. Está com defeito?",
        answer:
          "Está esperando. Com montagem `hard`, o processo fica no estado `D` e as operações são repetidas até o servidor voltar, o que protege o dado. Quando o servidor volta, ele segue. Trocar para `soft` evita a espera, mas devolve erro no meio da escrita, e o próprio manual avisa que isso pode corromper dado em silêncio.",
      },
      {
        question:
          "No RHEL, o Samba lista o compartilhamento, mas abrir a pasta dá acesso negado, com permissão 0775 correta. O que falta olhar?",
        answer:
          "O contexto do SELinux. Um diretório criado em `/srv` ou copiado de outro lugar não tem o tipo `samba_share_t`, e o processo do Samba é barrado antes da permissão comum. Registre a regra com `semanage fcontext`, aplique com `restorecon -Rv` e confirme em `ausearch -m AVC -ts recent`.",
      },
    ],
  }),

  defineTopic("lx-dns-dhcp-e-email", {
    summary:
      "Montar um DNS interno com zona própria, distribuir endereços com reserva e fazer o servidor enviar e-mail por um relay sem virar porta de entrada para spam.",
    why: "São três serviços discretos que param a empresa inteira quando erram: sem DNS nada abre, sem DHCP ninguém entra na rede e sem e-mail o alerta de backup falho nunca chega. Também são os que mais ficam abertos demais por descuido. Um resolvedor ou um servidor de e-mail aberto ao mundo vira ferramenta de ataque contra terceiros.",
    subtopics: [
      {
        id: "lx-dns-dhcp-e-email--recursivo-e-autoritativo",
        text: "Dois papéis que não se misturam: o recursivo procura a resposta pelo cliente e guarda em cache (Unbound, BIND), e o autoritativo responde pela própria zona. Ver as marcas `ra` e `aa` no `dig` e limitar quem pode recursar com `allow-recursion`, para não virar resolvedor aberto",
      },
      {
        id: "lx-dns-dhcp-e-email--zona-e-registros",
        text: "Escrever uma zona: SOA com número de série, TTL, NS, A, CNAME, MX e a zona reversa com PTR. Os dois erros clássicos: esquecer o ponto no fim do nome e não aumentar a série. Validar com `named-checkconf` e `named-checkzone` antes de `rndc reload`",
      },
      {
        id: "lx-dns-dhcp-e-email--transferencia-de-zona",
        text: "Servidor secundário: ele compara a série e copia a zona inteira por transferência (AXFR). Autorizar com chave TSIG gerada por `tsig-keygen` e declarar `allow-transfer` sempre, porque o padrão do BIND mudou entre versões. Testar que uma máquina de fora é recusada",
      },
      {
        id: "lx-dns-dhcp-e-email--dhcp-com-reserva",
        text: "DHCP com Kea: os quatro passos da concessão, sub-rede, faixa, opções de gateway e DNS, e reserva por endereço MAC no JSON de `kea-dhcp4.conf`, validado com `kea-dhcp4 -t`. O antigo ISC DHCP saiu de manutenção em 2022. Um segundo DHCP na rede entrega gateway errado aos outros",
      },
      {
        id: "lx-dns-dhcp-e-email--postfix-como-relay",
        text: "Servidor que só envia: Postfix com `inet_interfaces = loopback-only` e `relayhost` apontando para o provedor, com usuário, senha e TLS. Ver só o que foi mudado com `postconf -n`. Por que entregar direto pela porta 25 costuma ser bloqueado e o que é um relay aberto",
      },
      {
        id: "lx-dns-dhcp-e-email--fila-e-aliases",
        text: "Para onde vai o e-mail do root: `/etc/aliases` seguido de `newaliases`, e `~/.forward` por usuário. Ler a fila com `mailq`, tentar de novo com `postqueue -f`, abrir uma mensagem com `postcat -q` e apagar com `postsuper -d`. Sendmail e Exim aceitam os mesmos comandos básicos",
      },
      {
        id: "lx-dns-dhcp-e-email--spf-dkim-e-dmarc",
        text: "Por que a mensagem cai no spam: SPF lista quem pode enviar pelo domínio, DKIM assina a mensagem e DMARC diz o que fazer quando nenhum dos dois se alinha com o remetente visível. Começar com `p=none`, ler os relatórios e só então endurecer",
      },
    ],
    tools: [
      "BIND 9 (`named-checkconf`, `named-checkzone`, `rndc`) e Unbound",
      "Kea DHCP; dnsmasq em redes pequenas",
      "Postfix (`postconf`, `postqueue`, `postcat`, `postsuper`)",
      "`dig`, `tcpdump` e uma rede virtual isolada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "BIND 9: configuração e zonas",
        url: "https://bind9.readthedocs.io/en/stable/chapter3.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kea: servidor DHCPv4",
        url: "https://kea.readthedocs.io/en/stable/arm/dhcp4-srv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Postfix: configuração básica",
        url: "https://www.postfix.org/BASIC_CONFIGURATION_README.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9989: DMARC",
        url: "https://datatracker.ietf.org/doc/html/rfc9989",
        free: true,
        lang: "en",
        note: "Substituiu a RFC 7489 em 2026. SPF está na RFC 7208 e DKIM na RFC 6376.",
      },
      {
        kind: "documentacao",
        title: "NIC.br: boas práticas de operação (DNS recursivo, porta 25)",
        url: "https://bcp.nic.br/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar dados de zona a partir da sua planilha de máquinas e para explicar o que um registro faz. A validação é sempre do `named-checkzone`, do `kea-dhcp4 -t` e do `dig`. Teste DHCP só em rede isolada: um servidor a mais na rede da casa ou da empresa derruba os outros.",
      prompt:
        "Ajude a montar o DNS e o DHCP de um laboratório isolado (rede virtual interna, sem contato com a rede de casa).\n\nDomínio interno: [ex.: lab.home.arpa]. Rede: [ex.: 10.20.0.0/24]. Gateway: [IP]. Servidor de DNS: [BIND e versão]. DHCP: [Kea e versão].\nMáquinas:\n```text\n[nome, IP desejado, endereço MAC, função]\n```\n\nEntregue:\n1. A zona direta e a reversa, com número de série no formato AAAAMMDDNN e comentário em cada tipo de registro.\n2. As opções do servidor: recursão só para a minha rede e transferência só com chave.\n3. O trecho do Kea com a sub-rede, a faixa livre e as reservas, sem conflito entre faixa e reserva.\n4. Uma lista de testes com `dig` e o resultado esperado, incluindo dois que devem ser recusados.\nRegras: aponte qualquer IP repetido ou MAC mal escrito na minha lista antes de gerar. Não invente opção: cite o nome exato como está na documentação. Sinalize o que muda entre Debian e RHEL.",
    },
    challenge:
      "Numa rede virtual isolada, suba um servidor com zona direta e reversa para três máquinas, um segundo servidor que recebe a zona por transferência com chave e um DHCP que entrega o mesmo endereço a uma delas por reserva. Configure o Postfix para só enviar e redirecione o e-mail do root para a sua conta local. Entregue os arquivos, a saída de `named-checkzone`, os testes com `dig` (incluindo uma transferência recusada e uma consulta recursiva recusada) e a saída de `mailq` com uma mensagem parada de propósito, explicando o motivo e como você a liberou.",
    mastery: [
      "Escreve e valida uma zona direta e reversa e prova que o secundário a recebeu.",
      "Explica por que um resolvedor ou um relay aberto prejudica terceiros e mostra que o seu não está aberto.",
      "Configura reserva de endereço e interpreta a troca de mensagens do DHCP numa captura.",
      "Lê a fila do Postfix, descobre por que uma mensagem está parada e resolve.",
    ],
    selfCheck: [
      {
        question:
          "Você corrigiu um registro na zona, recarregou o primário, e o secundário segue com o valor antigo. O que esqueceu?",
        answer:
          "O número de série no SOA. O secundário só copia a zona quando a série do primário é maior que a dele, então a mudança fica invisível. Aumente a série, valide com `named-checkzone`, recarregue e compare com `dig @secundario lab.exemplo SOA`. Clientes ainda podem ver o valor antigo até o TTL do cache vencer.",
      },
      {
        question:
          "Por que um servidor recursivo aberto para a internet é um problema se ele só responde perguntas?",
        answer:
          "Porque alguém envia perguntas pequenas com o endereço de origem falsificado, e o seu servidor manda respostas grandes para a vítima. Você vira amplificador de ataque de negação de serviço. A correção é limitar a recursão à sua rede, com `allow-recursion` no BIND ou `access-control` no Unbound, e conferir de fora.",
      },
      {
        question: "O e-mail do servidor sai, mas cai no spam. SPF está certo. O que mais conferir?",
        answer:
          "Veja se a mensagem sai com assinatura DKIM válida e se o domínio do SPF ou do DKIM é o mesmo do remetente visível: é esse alinhamento que o DMARC cobra. Confira também o registro reverso do endereço que envia. Os cabeçalhos da mensagem recebida mostram o resultado de cada verificação.",
      },
    ],
  }),
];
