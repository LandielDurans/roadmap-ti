import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_09: Topic[] = [
  defineTopic("fs-configuracao-e-segredo", {
    summary:
      "Separar do código o que muda de um lugar para outro, conferir tudo na partida, saber o que vai parar no navegador e trocar um segredo sem derrubar ninguém.",
    why: "Na sua máquina o lembrete da lavanderia sai para uma caixa de mentira. No ar, a variável com o endereço do e-mail ficou vazia e ninguém notou: o programa subiu, respondeu, e só falhou às seis da manhã, na primeira mensagem. Em outro prédio a história foi pior: a chave do envio foi parar no pacote do navegador, porque alguém pôs o prefixo que faltava para “funcionar na tela”. São o mesmo descuido, o de não saber quem lê cada valor, quando e de onde.",
    subtopics: [
      {
        id: "fs-configuracao-e-segredo--o-que-e-configuracao",
        text: "Configuração é o que muda entre a sua máquina, o teste e o ar: endereço do banco, origem do site, chave do e-mail. O que é igual em todo lugar, como o limite de duas reservas por semana, é regra e fica no código. A prova dos doze fatores: daria para abrir o repositório agora sem expor credencial nenhuma?",
      },
      {
        id: "fs-configuracao-e-segredo--conferir-na-partida",
        text: "Um arquivo só lê `process.env`, passa por um esquema e exporta um objeto com tipo; se faltar algo, o programa não sobe e diz os nomes que faltam, nunca os valores. No Next.js, o `register()` de `instrumentation.ts` importa esse arquivo quando `process.env.NEXT_RUNTIME` vale `nodejs`, pega o erro, escreve os nomes e chama `process.exit(1)`, e a falha aparece na publicação, e não às seis da manhã; só lançar o erro deixa o processo de pé, dizendo “Ready” e respondendo 500 a todos (visto na versão 16.5). Se uma página importa o arquivo, a construção também o confere: dê a ela valores inventados, nunca os do ar",
      },
      {
        id: "fs-configuracao-e-segredo--texto-que-engana",
        text: 'Toda variável de ambiente chega como texto, e a conversão ingênua mente: no Zod, `z.coerce.boolean()` transforma `"false"` em verdadeiro e `z.coerce.number()` transforma o vazio em 0; use `z.stringbool()` para ligar e desligar, e número com mínimo, para o vazio ser recusado',
      },
      {
        id: "fs-configuracao-e-segredo--o-que-vai-ao-navegador",
        text: "No Next.js, o que começa com `NEXT_PUBLIC_` é escrito dentro do JavaScript na construção: qualquer visitante lê, e mudar a variável depois não muda nada. Por isso a mesma imagem não serve a dois ambientes se um valor público for diferente; leia no servidor durante o pedido e passe à tela o que ela precisa",
      },
      {
        id: "fs-configuracao-e-segredo--onde-o-segredo-vaza",
        text: "Segredo escapa por caminhos sem graça: `.env` que entrou no Git, registro que imprime o pedido inteiro, captura de tela no chamado, `ARG` de construção que fica gravado na imagem, mensagem de erro com o endereço do banco. No `.gitignore`, ponha `.env*` e, na linha de baixo, a exceção `!.env.example`, o arquivo só de nomes; no `.dockerignore`, `**/.env*`, que sem o `**/` só olha a raiz",
      },
      {
        id: "fs-configuracao-e-segredo--um-valor-por-ambiente",
        text: "Cada ambiente tem o próprio valor, e o do ar não mora na sua máquina: se a chave do e-mail for a mesma, um teste com a lista errada escreve para moradores de verdade. No servidor, o arquivo pertence ao usuário do serviço e não é legível pelos outros; no Compose, `secrets` entrega o valor como arquivo em `/run/secrets`",
      },
      {
        id: "fs-configuracao-e-segredo--trocar-sem-parar",
        text: "Trocar um segredo sem parar tem três passos: o programa aceita o novo e o velho, quem usa passa para o novo, o velho sai. Para conferir assinatura, isso é uma lista de duas chaves; para banco, são dois usuários. Ensaie uma vez por ano, em dia calmo, porque segredo que ninguém sabe trocar não se troca na urgência",
      },
      {
        id: "fs-configuracao-e-segredo--quando-vazou",
        text: "Vazou: primeiro troque, depois limpe. Apagar o commit não recolhe a cópia que alguém já baixou. A ordem é revogar o valor, ver no registro do fornecedor o que foi usado desde a data do vazamento, avisar quem for atingido e só então mexer no histórico do Git; anote a hora de cada passo",
      },
    ],
    tools: [
      "Zod, com `z.stringbool()` e mensagens sem o valor recebido",
      "`.env.example` versionado, com nomes e explicações",
      "Verificador de segredos do repositório",
      "Aba Sources do DevTools, para procurar um valor no pacote enviado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Doze fatores: configuração",
        url: "https://12factor.net/pt_br/config",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Next.js: variáveis de ambiente",
        url: "https://nextjs.org/docs/app/guides/environment-variables",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: gestão de segredos",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: segredos no Compose",
        url: "https://docs.docker.com/compose/how-tos/use-secrets/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente os nomes das variáveis, jamais os valores: ele não precisa deles para achar o que falta conferir ou o que está público sem querer. Se colou uma chave por engano na conversa, trate como vazamento e troque. A classificação de cada nome (segredo, público, regra) é decisão sua, com a pergunta “quem perde se isto aparecer num fórum?”.",
      prompt:
        'Vou colar só NOMES de variáveis e trechos de código. Nenhum valor. Se algo parecer uma chave de verdade, pare e me avise.\n\nNomes no `.env.example`:\n[cole]\nTrechos que leem `process.env`:\n[cole com o caminho do arquivo]\nOnde o programa roda: [minha máquina, teste automático, prévia, ar]\n\nMonte a tabela: nome | segredo, público ou regra disfarçada | quem lê (servidor na partida, servidor no pedido, construção, navegador) | o que acontece hoje se estiver vazio | o que deveria acontecer.\n\nDepois responda:\n1. Quais nomes são lidos fora do arquivo de configuração?\n2. Quais valores ficam congelados na construção e, por isso, impedem usar a mesma imagem em dois lugares?\n3. Que conversão de texto pode mentir (vazio que vira zero, "false" que vira verdadeiro)?\n4. Para cada segredo, descreva em uma linha como o programa aceitaria dois valores durante a troca.\n\nNão escreva valores de exemplo que imitem chave real. Não sugira um cofre pago: somos duas pessoas e um servidor.',
    },
    challenge:
      "Reúna a leitura de configuração num arquivo com esquema e provoque quatro falhas de partida: nome ausente, endereço de banco torto, número vazio e um “liga e desliga” com a palavra errada. O programa não pode subir em nenhuma, e a mensagem cita o nome sem mostrar o valor. Em seguida, construa a aplicação e procure no pacote do navegador o valor inventado de cada segredo. Feche ensaiando a troca da chave que assina o aviso de pagamento, com avisos chegando a cada segundo. Entregue as mensagens, o resultado da busca e a contagem de avisos recusados durante a troca, que deve ser zero.",
    mastery: [
      "Lista as variáveis do produto e diz quem lê cada uma e quando.",
      "Faz o programa recusar a partida com uma mensagem útil e sem valores.",
      "Prova que nenhum segredo está no JavaScript entregue.",
      "Troca uma chave com o serviço de pé.",
    ],
    selfCheck: [
      {
        question:
          "Você mudou `NEXT_PUBLIC_ORIGEM` no servidor, reiniciou e a tela continua com o endereço velho. Por quê?",
        answer:
          "O valor foi copiado para dentro do JavaScript quando a aplicação foi construída. No servidor, o nome nem é mais consultado para aquele trecho. Construir de novo resolve hoje e volta a incomodar no próximo ambiente. Se o valor muda por lugar, leia no servidor, sem o prefixo, e entregue à tela como propriedade.",
      },
      {
        question:
          "O `.env` foi commitado por engano e retirado no commit seguinte. Está resolvido?",
        answer:
          "Não. O arquivo continua no commit anterior, e quem clonou já o tem. Considere todos os valores conhecidos: troque cada um, confira o uso desde aquele horário e só depois decida se vale reescrever o histórico. O `.gitignore` entra no mesmo dia, para o próximo engano não acontecer.",
      },
      {
        question: "Por que não deixar um valor padrão para o endereço do banco, em vez de falhar?",
        answer:
          "Porque o padrão transforma um erro visível em um erro silencioso. Se a variável sumir no ar, o programa pode ligar em outro banco, ou num que nem existe, e só reclamar no primeiro pedido. Padrão serve para o que não faz mal, como a porta na sua máquina. Endereço e chave não têm padrão: ou vieram, ou não sobe.",
      },
    ],
  }),

  defineTopic("fs-empacotar-o-conjunto", {
    summary:
      "Uma imagem que serve de página e de trabalhador, um arquivo que sobe tudo na ordem certa, a migração antes do primeiro pedido e um desligamento que não corta ninguém no meio.",
    why: "“Na minha máquina funciona” tem uma versão moderna: a página funciona, mas o trabalhador que manda os lembretes ficou de fora, porque cada um subia num terminal. A pessoa nova na equipe perde a manhã descobrindo qual comando vem primeiro. E, na hora de publicar, o banco ainda está acordando quando a aplicação tenta a primeira consulta. Um pacote só, com a ordem escrita em arquivo, acaba com as três histórias e ainda serve de ensaio para o servidor.",
    subtopics: [
      {
        id: "fs-empacotar-o-conjunto--uma-imagem-dois-papeis",
        text: "Uma imagem é o pacote com o sistema mínimo, o Node, as dependências e o seu código já construído. Página e trabalhador usam a mesma, com comandos diferentes; assim os dois sempre têm a mesma versão das regras, e não existe lembrete calculado pela regra da semana passada",
      },
      {
        id: "fs-empacotar-o-conjunto--construir-em-etapas",
        text: "Construa em etapas: uma instala tudo e gera a aplicação, a última leva só o que roda. Copie `package.json` e o arquivo de trava antes do resto, para o `npm ci` reaproveitar a etapa quando só o código mudou. Rode com `USER node`, porque um defeito que executa comando não precisa ganhar os poderes de administrador",
      },
      {
        id: "fs-empacotar-o-conjunto--subir-com-um-comando",
        text: "`docker compose up` lê o `compose.yaml` e sobe banco, página, trabalhador e caixa de e-mail de estudo numa rede em que um acha o outro pelo nome do serviço (`banco:5432`); funciona igual no Windows com o Docker Desktop, e a porta do banco fica presa em `127.0.0.1`",
      },
      {
        id: "fs-empacotar-o-conjunto--esperar-estar-pronto",
        text: "Contêiner iniciado não é banco pronto: `depends_on` sozinho espera só o processo nascer. Dê ao banco um `healthcheck` com `pg_isready` e peça `condition: service_healthy`. Acrescente `-h 127.0.0.1`: na primeira partida, a imagem oficial liga um servidor provisório só por soquete interno para rodar os roteiros, e sem isso o sinal sai cedo demais",
      },
      {
        id: "fs-empacotar-o-conjunto--migrar-uma-vez",
        text: "A migração é um serviço que roda e termina: página e trabalhador esperam por ele com `condition: service_completed_successfully`. Migrar dentro da partida da página parece prático, até o dia em que duas páginas sobem juntas; se for inevitável, segure uma trava no banco (`pg_advisory_lock`) para só uma trabalhar",
      },
      {
        id: "fs-empacotar-o-conjunto--saude-que-diz-algo",
        text: "O endereço de saúde responde ao que decide: consegue consultar o banco em um segundo? Então 200, senão 503. Não inclua o e-mail nem o pagamento, porque a queda de um fornecedor tiraria do ar uma página que ainda reserva; e não conte detalhes, já que qualquer pessoa pode abrir",
      },
      {
        id: "fs-empacotar-o-conjunto--desligar-sem-cortar",
        text: "Parar é um pedido: o Docker manda o sinal `SIGTERM`, espera 10 segundos por padrão e então mata. O `next start` termina os pedidos em andamento, se for ele o processo principal: com `npm start`, o npm sai ao receber o sinal e corta tudo, e com o `CMD` escrito como texto o sinal não passa do interpretador de comandos. Escreva o `CMD` como lista e chame direto `node node_modules/next/dist/bin/next start`, e o trabalhador também sem `npm`. O trabalhador ainda precisa que você escute o sinal, pare de pegar tarefa e acabe a atual. Aumente `stop_grace_period` se a tarefa mais longa não cabe",
      },
      {
        id: "fs-empacotar-o-conjunto--a-mesma-imagem",
        text: "O que passou nos testes é o que vai para o ar, byte por byte: construa uma vez, marque com o commit e mude só a configuração. Construir de novo no servidor pode trazer outra versão da imagem de base ou outro pacote, e aí o que você testou não é o que está rodando",
      },
    ],
    tools: [
      "Docker com Compose, no Linux ou pelo Docker Desktop",
      "Imagem oficial do Node LTS, na variante `slim`",
      "`pg_isready`, para o sinal de saúde do banco",
      "`docker compose logs -f`, para ler as peças juntas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker: ordem de partida no Compose",
        url: "https://docs.docker.com/compose/how-tos/startup-order/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: construção em etapas",
        url: "https://docs.docker.com/build/building/multi-stage/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: hospedar por conta própria",
        url: "https://nextjs.org/docs/app/guides/self-hosting",
        free: true,
        lang: "en",
        note: "Leia a parte sobre desligamento: ela diz quanto tempo dar aos pedidos em andamento.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_isready",
        url: "https://www.postgresql.org/docs/current/app-pg-isready.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Arquivo de imagem é onde o assistente mais acerta a forma e mais erra o detalhe: copia o projeto inteiro antes de instalar, deixa o administrador como usuário, põe segredo em `ARG`. Peça a revisão linha por linha e confirme com o comando, e não com a explicação: `docker compose exec pagina id`, `docker history`, `docker compose stop` com um pedido lento no meio.",
      prompt:
        "Leia estes dois arquivos como quem vai ser acordado se eles falharem num reinício às três da manhã.\n\nDockerfile:\n[cole]\ncompose.yaml:\n[cole, sem valores secretos]\nO que cada serviço faz: [página, trabalhador de lembretes, migração, banco]\nTarefa mais longa do trabalhador: [segundos]\n\nConte a partida como uma linha do tempo, do comando até o primeiro pedido respondido: em cada instante, quem está de pé, quem espera quem e por qual sinal.\nDepois conte a parada do mesmo jeito, com um pedido em andamento e uma tarefa pela metade.\n\nEm cada linha do tempo, marque:\n- LACUNA, onde alguém segue sem ter certeza do anterior;\n- CORTE, onde trabalho em andamento se perde;\n- SOBRA, o que entra na imagem final e não é usado para rodar.\n\nPara cada marca, dê a mudança de uma ou duas linhas e o comando que prova o antes e o depois.\nNão troque Compose por outra ferramenta e não acrescente serviço. Se você supôs o comportamento de uma imagem, escreva SUPOSIÇÃO.",
    },
    challenge:
      "Empacote o seu produto: uma imagem, quatro serviços (banco, migração, página, trabalhador). Numa pasta recém-clonada, um comando precisa levar até a tela funcionando. Prove cinco coisas com a saída de comandos: nenhum processo da aplicação roda como administrador; com um roteiro de banco que demora dez segundos, ninguém tenta migrar antes da hora; a migração roda uma vez só; um pedido de quatro segundos termina mesmo com a parada pedida no meio; e a saúde responde 503 com o banco desligado e volta sozinha. Entregue os dois arquivos comentados e as cinco saídas.",
    mastery: [
      "Sobe o produto inteiro com um comando em outra máquina.",
      "Explica a diferença entre processo iniciado, banco pronto e migração terminada.",
      "Desliga página e trabalhador sem perder pedido nem tarefa.",
      "Mostra que a imagem publicada é a mesma que passou nos testes.",
    ],
    selfCheck: [
      {
        question:
          "A página sobe, tenta consultar o banco e cai com conexão recusada. O `depends_on` está lá. O que falta?",
        answer:
          "A condição. Na forma curta, `depends_on` só garante a ordem de partida, e o banco leva alguns segundos para aceitar conexão. Coloque um `healthcheck` no banco e espere por `service_healthy`. Mantenha também a tentativa repetida dentro da aplicação, porque o banco pode reiniciar meses depois, quando não há Compose cuidando da ordem.",
      },
      {
        question:
          "Por que não pôr o envio de e-mail no endereço de saúde? Se ele cai, os lembretes param.",
        answer:
          "Porque quem lê a saúde toma uma atitude: reinicia o serviço ou tira a página do ar. Nenhuma das duas conserta o fornecedor, e as reservas, que funcionavam, param também. Vigie o e-mail à parte, pela idade da mensagem mais velha na fila, com um aviso para você.",
      },
      {
        question: "O trabalhador ignora o sinal de parada. O que acontece a cada publicação?",
        answer:
          "O Docker espera os 10 segundos do padrão e encerra à força. A tarefa que estava no meio fica marcada como em andamento, sem ninguém cuidando dela, e volta só quando o prazo da reserva dela vencer. Se ela já tinha mandado o e-mail, o morador recebe dois. Escute `SIGTERM`, pare de buscar tarefa, termine a atual e feche as conexões.",
      },
    ],
  }),

  defineTopic("fs-onde-cada-peca-mora", {
    summary:
      "Decidir onde ficam página, trabalhador, banco e arquivos, ligar o domínio com HTTPS automático e saber de antemão quanto a conta pode crescer.",
    why: "O produto roda na sua máquina e o prédio quer usar no domingo. Um vizinho recomenda uma plataforma em que basta conectar o repositório; outro, um servidor pequeno. A página sobe nas duas. Só que o trabalhador dos lembretes precisa ficar de pé, o painel mantém conexões abertas, o banco aceita um número limitado delas e o plano gratuito adormece depois de um tempo sem visita. A escolha se faz por essas quatro coisas, e não pela página, que é a parte fácil.",
    subtopics: [
      {
        id: "fs-onde-cada-peca-mora--tres-moradias",
        text: "Três moradias, e o que cada uma tira das suas costas: plataforma pronta cuida de servidor, certificado e publicação, e cobra por uso e por regra própria; servidor alugado dá um computador inteiro e o trabalho de mantê-lo; função roda só enquanto responde e some depois. Você pode misturar, desde que saiba onde está cada peça",
      },
      {
        id: "fs-onde-cada-peca-mora--de-pe-ou-de-passagem",
        text: "Processo que fica de pé guarda conexão, relógio e memória; função nasce e morre. Fila, eventos em mão única e tarefa de hora marcada pedem o primeiro, ou um serviço à parte que faça esse papel. Liste as peças do produto e escreva ao lado de cada uma: de pé ou de passagem",
      },
      {
        id: "fs-onde-cada-peca-mora--conta-das-conexoes",
        text: "Faça a conta das conexões: cópias da aplicação vezes o tamanho do grupo de cada uma, mais trabalhador, migração e o seu próprio acesso. O padrão do PostgreSQL é 100; dez cópias com grupo de dez já não deixam vaga. Com funções, o número de cópias não é seu, e um intermediário de conexões vira necessidade",
      },
      {
        id: "fs-onde-cada-peca-mora--banco-gerenciado",
        text: "Banco gerenciado cobra para cuidar de atualização, cópia e disco, que são justamente o trabalho que uma pessoa esquece. Antes de assinar, confira a versão, se a extensão que você usa (`btree_gist`, por exemplo) existe lá, por quantos dias a cópia fica e se dá para baixar tudo em formato aberto",
      },
      {
        id: "fs-onde-cada-peca-mora--dominio-e-dns",
        text: "O domínio é um nome alugado, e o DNS é a lista que diz para qual endereço ele aponta. Crie o registro `A` (e o `AAAA`, se houver IPv6), confira com `nslookup` e lembre do prazo de validade: baixe o TTL na véspera de uma mudança, para o endereço antigo sair logo da memória dos outros",
      },
      {
        id: "fs-onde-cada-peca-mora--https-automatico",
        text: "HTTPS sem trabalho mensal: o Caddy pede o certificado, renova e redireciona, desde que o nome já aponte para o servidor e as portas 80 e 443 cheguem até ele. Duas linhas bastam, o endereço e `reverse_proxy pagina:3000`; guarde a pasta de dados num volume e use o ambiente de testes da autoridade enquanto erra, porque há limite de pedidos",
      },
      {
        id: "fs-onde-cada-peca-mora--regiao",
        text: "Página e banco na mesma região valem mais que página perto da pessoa: uma tela com seis consultas em sequência paga seis vezes a distância até o banco, e só uma vez a distância até o morador. Escolha primeiro onde o banco fica, depois ponha a aplicação ao lado dele",
      },
      {
        id: "fs-onde-cada-peca-mora--ler-o-plano-gratuito",
        text: "No plano gratuito, procure seis respostas, com a data da consulta: adormece sem visita? apaga dado parado? permite uso por uma associação ou empresa? tem teto ou cobra o excesso? guarda cópia? deixa exportar? O número muda sem aviso, então anote o endereço da página, e não só o valor",
      },
      {
        id: "fs-onde-cada-peca-mora--teto-e-alerta",
        text: "Antes do primeiro visitante, ligue o teto de gasto, se houver, e um alerta bem abaixo dele; teto que só avisa não segura nada, então leia o que acontece ao bater. Use uma conta do produto, com segundo fator e mais de uma pessoa com acesso, para o serviço não depender do seu e-mail pessoal",
      },
    ],
    tools: [
      "Caddy, como porta de entrada com HTTPS",
      "`nslookup` ou `dig`, para conferir o nome",
      "Planilha de peças: onde mora, fica de pé, quantas conexões, quem paga",
      "Página de estado e página de limites de cada fornecedor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: publicar em plataformas diferentes",
        url: "https://nextjs.org/docs/app/guides/deploying-to-platforms",
        free: true,
        lang: "en",
        note: "A tabela mostra o que cada recurso exige do lugar onde roda.",
      },
      {
        kind: "documentacao",
        title: "Next.js: hospedar por conta própria",
        url: "https://nextjs.org/docs/app/guides/self-hosting",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Caddy: HTTPS automático",
        url: "https://caddyserver.com/docs/automatic-https",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Let's Encrypt: documentação",
        url: "https://letsencrypt.org/pt-br/docs/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: limites de conexão",
        url: "https://www.postgresql.org/docs/current/runtime-config-connection.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Assistente erra preço, limite e nome de plano com segurança na voz, porque isso muda toda hora. Use-o para montar a lista de perguntas a partir das suas peças e para refazer a conta das conexões. As respostas, colha na página oficial de cada fornecedor, com data e endereço anotados.",
      prompt:
        "Preciso escolher onde hospedar um produto pequeno. Você não vai recomendar uma empresa: vai me ajudar a fazer as perguntas certas.\n\nPeças: [página em Next.js; trabalhador de lembretes; PostgreSQL com btree_gist; fotos; avisos em mão única]\nUso esperado: [ex.: 60 apartamentos, pico às 19h]\nQuem mantém: [ex.: uma pessoa, 2 horas por semana]\nO que não pode acontecer: [ex.: cobrança surpresa; ficar uma noite fora]\n\nPasso 1. Para cada peça: precisa ficar de pé? guarda estado? quantas conexões abre? O que acontece se a moradia dela adormecer por uma hora?\nPasso 2. Compare três arranjos (plataforma pronta, um servidor com Compose, função com banco gerenciado). Diga qual peça sofre em cada um e o trabalho mensal que sobra para quem mantém.\nPasso 3. Faça a conta de conexões de cada arranjo no pico, mostrando a multiplicação.\nPasso 4. Escreva as dez perguntas que devo levar à página oficial do fornecedor, na ordem em que uma resposta ruim elimina a opção.\n\nNão cite preço, limite nem nome de plano: você não tem como saber o de hoje. Onde precisar, escreva CONFERIR.",
    },
    challenge:
      "Escreva a planilha de peças do seu produto e coloque-o no ar em um arranjo gratuito, ou num servidor de treino dentro da sua máquina: uma máquina virtual, o Compose e o Caddy com um nome em `.localhost`, que recebe certificado da autoridade local dele. Abra de dentro da máquina virtual, porque fora dela `.localhost` é o seu próprio computador, e instale a raiz do Caddy no navegador, ou ele avisa que não confia. Meça o tempo de uma tela com seis consultas com o banco ao lado e com 40 milissegundos de atraso por consulta, simulados no código. Entregue a planilha, a conta de conexões no pico, as seis respostas do plano gratuito com data e endereço da página, e uma frase sobre o que faria você mudar de moradia.",
    mastery: [
      "Diz quais peças do produto precisam ficar de pé e por quê.",
      "Calcula as conexões no pico e compara com o limite do banco.",
      "Põe um domínio com HTTPS que se renova sem ninguém lembrar.",
      "Mostra o teto de gasto ligado e explica o que acontece ao atingi-lo.",
    ],
    selfCheck: [
      {
        question:
          "Você publicou a página como função e os avisos em mão única param depois de um tempo. É defeito do código?",
        answer:
          "Pode ser o lugar. O aviso depende de uma conexão que fica aberta, e função costuma ter tempo máximo de execução. Confira esse limite na página do fornecedor. As saídas são perguntar de tempo em tempo, pôr só a parte dos avisos num processo que fica de pé ou mudar a moradia da aplicação inteira. A reconexão com retomada já deveria estar lá em qualquer dos casos.",
      },
      {
        question: "O banco recusa conexões às 19h, com pouca carga de processador. Onde você olha?",
        answer:
          "Na multiplicação. A plataforma pode ter criado mais cópias da página no pico, cada uma com seu grupo. Dez cópias com grupo de dez já pedem cem conexões, sem contar o trabalhador. Diminua o grupo por cópia, ponha um intermediário que divida conexões ou limite as cópias. Aumentar o limite do banco gasta memória e adia a conta.",
      },
      {
        question:
          "Um servidor próprio é mais barato. Por que alguém sozinho escolheria a plataforma?",
        answer:
          "Pelo tempo. No servidor, atualização do sistema, disco cheio, certificado, cópia e aviso de queda são seus, inclusive nas férias. Some essas horas e compare com a diferença da conta. Para aprender, faça uma vez no servidor. Para manter com duas horas por semana, talvez a plataforma saia mais em conta, desde que haja teto de gasto.",
      },
    ],
  }),

  defineTopic("fs-da-mudanca-ao-ar", {
    summary:
      "Um caminho único do pull request até o ar: conferências na ordem do custo, prévia com banco descartável, a mesma imagem do teste na publicação e um robô com o mínimo de poder.",
    why: "Publicar pela sua máquina funciona até a noite em que há um arquivo não commitado na pasta, e o ar recebe uma versão que não existe em lugar nenhum. O prédio reclama do filtro quebrado, você abre o repositório e o código está certo. Um caminho automático resolve isso, mas também pode atrapalhar: quarenta minutos de espera, uma prévia ligada ao banco verdadeiro, um robô com a chave de tudo. Para um repositório e um serviço, dá para ter um caminho curto que uma pessoa entende inteiro.",
    subtopics: [
      {
        id: "fs-da-mudanca-ao-ar--um-caminho-so",
        text: "Todo código chega ao ar pela mesma porta: ramo, pull request, conferência, união, publicação. Trabalhar sozinho não dispensa isso, só troca quem revisa: releia a própria mudança na tela do pull request, onde ela parece escrita por outra pessoa, e proteja o ramo principal até de você, marcando que a regra vale também para administrador, porque o padrão o deixa passar (no plano gratuito, só em repositório público)",
      },
      {
        id: "fs-da-mudanca-ao-ar--ordem-por-custo",
        text: "Ordene do barato para o caro, para o erro bobo aparecer em segundos: tipos e lint, regras puras, ações com banco, construção da imagem, fluxos no navegador contra essa imagem. Rode em paralelo o que não depende do anterior e cancele a conferência antiga quando chega um commit novo no mesmo pull request. A publicação que já começou não se cancela: roda uma por vez, em grupo próprio de execução (`concurrency`, no GitHub Actions), porque cortá-la entre a migração e a troca de versão deixa o ar pela metade. Antes de trocar a versão, ela confere se o seu commit ainda é o último do ramo, porque o GitHub não garante a ordem da fila e uma execução atrasada poria a velha no ar",
      },
      {
        id: "fs-da-mudanca-ao-ar--banco-na-esteira",
        text: "O banco dos testes é um contêiner de serviço que nasce com a execução: a mesma versão principal do ar, com opção de saúde para o passo seguinte esperar. As migrações rodam nele do zero, e um segundo passo aplica as migrações novas sobre um banco com a versão que está no ar hoje, que é o caso de verdade",
      },
      {
        id: "fs-da-mudanca-ao-ar--previa-com-banco",
        text: "A prévia por pull request é o produto inteiro num endereço temporário, com um banco só dela e dados inventados. Alguns bancos criam ramos em segundos, só que o ramo nasce copiando os dados do pai: se o pai for o do ar, a prévia expõe moradores. Parta de um ramo só com o esquema, ou de uma base de exemplo, e apague tudo ao fechar",
      },
      {
        id: "fs-da-mudanca-ao-ar--publicar-o-testado",
        text: "Construa na união a imagem que vai ao ar, uma vez, passe os fluxos do navegador nela, guarde com o número do commit e publique por esse número; a do pull request serve só para conferir, porque ali a variável `GITHUB_SHA` traz o número de uma união provisória, e não o do commit que entra; a marca `latest` muda de dono e não conta o que está no ar. O próprio produto mostra a versão no endereço de saúde, e a esteira confere se ela mudou depois de publicar",
      },
      {
        id: "fs-da-mudanca-ao-ar--robo-com-pouco-poder",
        text: "O robô começa só com leitura (`permissions: contents: read`), e cada tarefa pede o que falta. Segredo de publicação fica num ambiente de produção que só aceita o ramo principal, escolhido pelo nome, longe da tarefa que roda código de pull request; sem essa restrição, qualquer ramo declara o ambiente e lê o segredo, e a opção “só ramos protegidos” libera todos enquanto nenhum estiver protegido. No GitHub gratuito, segredo de ambiente só existe em repositório público (consulta em 28/12/2026). Trave as ações de terceiros: o GitHub recomenda o arquivo de trava do fluxo e, sem ele, o hash completo do commit, porque uma marca como `v4` pode ser movida",
      },
      {
        id: "fs-da-mudanca-ao-ar--quem-aperta",
        text: "Num time de um, publicar sozinho a cada união é bom se a volta for rápida; senão, deixe um botão de aprovação. Combine quando não se publica (sexta às 18h, véspera de viagem) e separe a mudança de banco da mudança de tela, para que cada uma volte sem levar a outra",
      },
      {
        id: "fs-da-mudanca-ao-ar--tempo-do-caminho",
        text: "Meça do envio ao ar e escolha um limite que caiba num café, por exemplo dez minutos; quando passar, veja os três passos mais lentos antes de comprar máquina. O caminho demorado muda o comportamento: as pessoas juntam mudanças, e a publicação grande é a difícil de desfazer",
      },
    ],
    tools: [
      "GitHub Actions, grátis para repositório público (confira o limite do privado na página oficial)",
      "Contêiner de serviço do PostgreSQL na esteira",
      "Registro de imagens ligado ao repositório",
      "Um roteiro `npm run verificar` que faz na sua máquina o mesmo que a esteira",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Actions: contêiner de serviço com PostgreSQL",
        url: "https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: construir e testar Node.js",
        url: "https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: uso seguro",
        url: "https://docs.github.com/en/actions/reference/security/secure-use",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: arquivo de trava do fluxo",
        url: "https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Neon: ramos de banco",
        url: "https://neon.com/docs/introduction/branching",
        free: true,
        lang: "en",
        note: "Repare no que é copiado do banco de origem antes de usar em prévia.",
      },
    ],
    ai: {
      strategy:
        "O assistente monta o arquivo da esteira em um minuto, e é aí que mora o perigo: versões antigas de ações, permissão ampla, segredo visível a código de terceiros. Escreva primeiro, em português, o que cada passo prova. Depois peça o arquivo, compare os nomes de ações e opções com a documentação e abra um pull request com defeito para ver se ele barra.",
      prompt:
        "Tenho um repositório, um serviço e no máximo três pessoas. Quero uma esteira que eu entenda inteira.\n\nO que cada passo precisa provar, em português:\n[ex.: 1. o código compila; 2. as regras valem; 3. as ações funcionam com PostgreSQL; 4. o pacote sobe; 5. dá para reservar pelo navegador]\nComandos que já funcionam na minha máquina: [cole]\nTempo de cada um: [cole]\nOnde publico: [descreva]\n\nEntregue em três partes:\n1. O desenho: tarefas, dependências entre elas e o tempo total esperado, somando só o caminho mais longo.\n2. A tabela de poderes: tarefa | permissões do robô | segredos que enxerga | o que um pull request mal-intencionado conseguiria fazer ali.\n3. O arquivo do fluxo. Em toda ação de terceiros, escreva a origem e deixe [HASH A CONFERIR] no lugar da versão: não invente hash.\n\nRestrições: nenhum segredo em tarefa que executa código de pull request; nada de `pull_request_target`; o banco da prévia nunca copia dado de produção; a publicação usa a imagem que passou nos testes.\nPara terminar, proponha três pull requests com defeito para eu testar a esteira e diga qual passo deveria barrar cada um.",
    },
    challenge:
      "Monte o caminho para o seu repositório até a publicação ou, se ainda não tiver onde hospedar, até a imagem guardada no registro e subida por Compose na sua máquina. Abra quatro pull requests ruins: um erro de tipo, uma regra invertida, uma migração que falha com dados e um botão que some no celular. Cada um precisa ser barrado, e por um passo diferente. Entregue os quatro resultados, a tabela de permissões por tarefa, o tempo total do caminho e a prova de que a versão mostrada pelo produto é a do commit unido.",
    mastery: [
      "Explica o que cada passo prova e por que está naquela ordem.",
      "Mostra que a imagem publicada tem o mesmo número da que foi testada.",
      "Abre uma prévia sem nenhum dado de pessoa real.",
      "Diz o que um pull request de fora consegue e não consegue alcançar.",
    ],
    selfCheck: [
      {
        question:
          "A prévia de cada pull request usa um ramo do banco de produção, “porque é rápido e realista”. O que você responde?",
        answer:
          "Que o realista ali são os moradores. O ramo copia os dados do pai, então nome, telefone e horário de gente de verdade passam a existir num endereço temporário, rodando código que ninguém revisou. Use um ramo só com o esquema e uma base inventada que inclua os casos feios. A rapidez continua, e o vazamento deixa de ser possível.",
      },
      {
        question: "Por que não guardar a chave de publicação como segredo comum do repositório?",
        answer:
          "Porque ele fica ao alcance de qualquer fluxo do repositório, inclusive o de um ramo que alguém acabou de alterar. Ligue o segredo a um ambiente de produção restrito ao ramo principal, que só a tarefa de publicação usa e que pode exigir aprovação; sem a restrição, o ramo alterado declara o mesmo ambiente e lê tudo. Pull request vindo de cópia de fora não recebe segredos por padrão; não desmonte essa proteção com um gatilho privilegiado.",
      },
      {
        question: "A esteira leva 25 minutos. Por onde começar a cortar?",
        answer:
          "Pela lista de tempos. Costuma haver instalação repetida em cada tarefa, imagem construída duas vezes na mesma execução e fluxos de navegador provando regra que a ação com banco já prova. Aproveite o cache, construa uma vez por execução e rode em paralelo. Só depois pense em máquina maior. E veja se o que demora ainda descobre defeitos.",
      },
    ],
  }),

  defineTopic("fs-publicar-com-gente-dentro", {
    summary:
      "Mudar banco, servidor e tela enquanto há gente usando: a versão velha e a nova convivem, a coluna muda em três publicações e a aba aberta desde ontem continua servindo.",
    why: "Às oito da noite você troca a coluna `centavos` da reserva por `preco_centavos`. A migração leva um segundo. Nesse segundo e nos seguintes, a página antiga ainda está de pé gravando em `centavos`, e o banco responde que a coluna não existe. Seis moradores com o formulário aberto tocam em confirmar e recebem erro. Voltar o código também não resolve, porque o banco já mudou. Nada estava errado em cada parte: o que falhou foi a ordem, e ninguém tinha escrito quem convive com quem.",
    subtopics: [
      {
        id: "fs-publicar-com-gente-dentro--quem-convive",
        text: "Por alguns minutos existem duas versões do servidor, e por dias existem telas antigas abertas. Antes de publicar, escreva os quatro pares: servidor velho com banco novo, servidor novo com banco velho, tela velha com servidor novo e trabalhador novo com tarefa velha. Cada par precisa funcionar, ou ter resposta decente",
      },
      {
        id: "fs-publicar-com-gente-dentro--expandir",
        text: "Primeira publicação, expandir: acrescente a coluna nova sem exigir nada dela e, junto, um gatilho, a função que o banco roda a cada gravação, para manter as duas iguais: quem grava só uma recebe a outra preenchida, e quem corrige uma corrige também a outra (compare `NEW` com `OLD` para saber qual mudou; completar só a que está vazia não basta). Sem ele, a versão velha, ainda de pé no próximo passo, corrige um preço, e a nova continua lendo o antigo. Coluna obrigatória sem valor padrão é recusada numa tabela com linhas (`23502`); com padrão constante, o PostgreSQL guarda o valor no catálogo e não reescreve a tabela. Nada é renomeado e nada é apagado",
      },
      {
        id: "fs-publicar-com-gente-dentro--migrar-os-dados",
        text: "Segunda publicação, migrar: o código novo grava nas duas colunas e lê a nova quando existir, e o que é antigo é copiado em lotes pequenos, por uma tarefa que pode parar e continuar. Copie num comando só, `SET preco_centavos = centavos` onde a nova está nula: ler no programa e gravar depois desfaz a correção que entrou no meio. No fim, torne a nova obrigatória com `SET NOT NULL`, que é recusado se sobrou linha sem ela",
      },
      {
        id: "fs-publicar-com-gente-dentro--encolher",
        text: "Terceira publicação, encolher, em dois passos. Primeiro entra o código que não cita mais a coluna velha; o gatilho continua a preenchê-la, e por isso ainda dá para voltar. Dias depois, com o último processo antigo fora e uma cópia guardada, apague o gatilho e a coluna na mesma transação, sem outra mudança junto. Com o código anterior de pé, as reservas cairiam com `42703`, e esse é o passo sem volta. Se você nunca encolhe, o esquema vira um depósito de colunas que ninguém sabe se pode tirar",
      },
      {
        id: "fs-publicar-com-gente-dentro--trava-curta",
        text: "Mudança de tabela pega uma trava forte e espera quem está lendo; enquanto espera, todos os pedidos seguintes entram na fila atrás dela. Rode com `SET lock_timeout = '3s'` e tente de novo depois: é melhor a migração desistir com `55P03` do que a lavanderia inteira parar por causa de um relatório aberto",
      },
      {
        id: "fs-publicar-com-gente-dentro--aba-antiga-e-acao",
        text: "A tela antiga chama uma ação que o servidor novo não conhece mais; no Next.js o identificador da ação muda entre construções, e a chamada falha com “Failed to find Server Action”. O `deploymentId` faz a navegação recarregar quando a versão difere, o que perde o estado da tela. Para ação que não pode falhar, prefira uma rota HTTP que aceite a forma velha por um tempo",
      },
      {
        id: "fs-publicar-com-gente-dentro--avisar-sem-perder",
        text: "Aviso de versão nova é convite, não empurrão: a tela compara a versão que carregou com a do servidor ao voltar para a aba e mostra “há uma versão nova, atualizar”. Se existe formulário pela metade, guarde o rascunho antes; recarregar por conta própria apaga o que a pessoa escreveu",
      },
      {
        id: "fs-publicar-com-gente-dentro--tarefa-de-ontem",
        text: "Trabalho na fila foi escrito pela versão anterior: a tarefa leva o número do formato, e o trabalhador novo sabe ler o de ontem enquanto houver um desses esperando. Publique cedo no dia, com meia hora livre para olhar erros, tempo de resposta e fila, e escreva antes qual sinal faz você voltar",
      },
    ],
    tools: [
      "Migrações numeradas, uma por publicação",
      "`lock_timeout` na sessão que migra",
      "Tela de comparação entre a versão carregada e a do servidor",
      "Quadro com os quatro pares de convivência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Martin Fowler: mudança paralela",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER TABLE",
        url: "https://www.postgresql.org/docs/current/sql-altertable.html",
        free: true,
        lang: "en",
        note: "Leia as notas do fim: dizem o que reescreve a tabela e o que só confere.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: gatilhos em PL/pgSQL",
        url: "https://www.postgresql.org/docs/current/plpgsql-trigger.html",
        free: true,
        lang: "en",
        note: "Você precisa do que roda antes de cada linha gravada, com `NEW` e `OLD`.",
      },
      {
        kind: "documentacao",
        title: "Next.js: deploymentId",
        url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/deploymentId",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: erro de ação não encontrada",
        url: "https://nextjs.org/docs/messages/failed-to-find-server-action",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a mudança em uma frase e peça ao assistente o quadro dos quatro pares, com o que quebra em cada um. Ele tende a entregar tudo numa migração só, porque é o que o código final pede; sua tarefa é exigir as três publicações e o momento seguro entre elas. A ordem se prova com um programa que grava sem parar enquanto você migra.",
      prompt:
        'Vou mudar algo que está em uso agora. Quero o plano, não o código final.\n\nMudança: [ex.: trocar `reserva.centavos` por `reserva.preco_centavos`]\nQuem lê e quem grava essa informação hoje: [telas, ações, tarefas, relatórios]\nTamanho da tabela e gravações por minuto no pico: [cole]\nPor quanto tempo uma aba fica aberta: [ex.: até dois dias no tablet da portaria]\n\n1. Preencha o quadro de convivência (servidor velho e banco novo; servidor novo e banco velho; tela velha e servidor novo; trabalhador novo e tarefa velha): o que acontece hoje em cada par, e o que deveria acontecer.\n2. Divida em publicações. Para cada uma: comandos no banco, mudança no código, o que observar antes de seguir e como voltar sozinha.\n3. Marque com SEM VOLTA o ponto em que voltar o código deixa de bastar, e diga o que preciso ter em mãos ali.\n4. Escreva o teste de tráfego: que gravações o meu programa deve repetir durante cada passo e qual contagem prova que nada se perdeu.\n\nSe couber em menos de três publicações, explique qual par deixou de existir. Não use o verbo "renomear" em nenhum passo.',
    },
    challenge:
      "Escreva um programa que reserva e cancela sem parar, dez vezes por segundo, corrigindo alguns preços, com o SQL da versão que você escolher: a antiga, a que grava nas duas colunas ou a que só conhece a nova. Com ele rodando, troque `centavos` por `preco_centavos` em três publicações, usando gatilho, `lock_timeout` e cópia em lotes; em cada passagem, a versão que sai e a que entra gravam juntas por um tempo, e uma lê o preço que a outra corrigiu. Antes de apagar a coluna, volte uma vez à versão anterior. Em paralelo, deixe uma aba aberta desde antes da primeira e, no fim, grave por ela. Depois repita do jeito apressado, com um `RENAME COLUMN` direto, e conte os erros. Entregue o quadro dos quatro pares, a tabela com erros por passo nos dois jeitos (o cuidadoso precisa dar zero em todos, inclusive no encolhimento e na volta) e o que a aba antiga mostrou para a pessoa.",
    mastery: [
      "Desenha os quatro pares de convivência de uma mudança e acha o que quebra.",
      "Troca uma coluna com gravação contínua e nenhum erro.",
      "Aponta em qual publicação voltar o código deixa de ser suficiente.",
      "Mostra um aviso de versão nova que não apaga o formulário.",
    ],
    selfCheck: [
      {
        question: "O `RENAME COLUMN` é instantâneo. Por que não usar?",
        answer:
          "Rápido ele é; o problema é quem está do outro lado. O servidor antigo segue gravando no nome velho até o último processo sair, e cada gravação dele falha com `42703`. Voltar o código também falha, agora pelo outro lado. Acrescentar, conviver e só depois tirar custa três publicações pequenas, e nenhuma delas tem um instante em que metade do sistema está errada.",
      },
      {
        question:
          "Sua migração espera uma trava há 40 segundos e a lavanderia parou. O que aconteceu?",
        answer:
          "Alguém tinha uma transação longa aberta lendo a tabela. O seu `ALTER TABLE` ficou na fila da trava, e todo pedido que chegou depois ficou atrás dele, mesmo os de leitura. Cancele a migração: a fila anda na hora. Da próxima vez, use um `lock_timeout` curto e repita até conseguir uma brecha.",
      },
      {
        question:
          "A tela antiga recebeu “ação não encontrada” ao confirmar a reserva. Qual o conserto decente?",
        answer:
          "No momento, uma mensagem que diga a verdade, “esta página ficou desatualizada”, com o que foi digitado guardado antes de recarregar. De forma duradoura, manter por um período a porta que a tela velha usa: uma rota com nome estável que aceite o formato antigo. Quanto mais tempo as abas ficam abertas no seu produto, mais essa segunda parte importa.",
      },
    ],
  }),

  defineTopic("fs-copia-que-volta", {
    summary:
      "Combinar quanto se pode perder e em quanto tempo voltar, copiar banco e arquivos para outro lugar, restaurar todo mês num banco vazio e saber desfazer desde a linha errada até a publicação ruim.",
    why: "Alguém tentou limpar as reservas de teste e o `DELETE` saiu sem o `WHERE`. Existe cópia de segurança? Existe, garante o painel. Quando você a abre, descobre que ela é de um banco que mudou de nome há três meses. Cópia que ninguém restaurou é um palpite. O que o síndico quer saber é simples: volta quando, e faltando o quê? Responder com um número, e com a data do último ensaio, é a diferença entre um susto e o fim do produto.",
    subtopics: [
      {
        id: "fs-copia-que-volta--duas-perguntas",
        text: "Duas perguntas em frase de gente: “se o banco sumisse agora, dá para refazer as reservas de quantas horas?” e “quantas horas o prédio aguenta no papel?”. As respostas têm nome no ofício (ponto e tempo de recuperação) e escolhem a solução: cópia diária não serve a quem disse duas horas",
      },
      {
        id: "fs-copia-que-volta--copiar-o-banco",
        text: "`pg_dump -Fc -f copia.dump` gera uma foto consistente com o produto em uso, sem travar quem lê ou grava. Use `-f` em vez de `>`: o PowerShell anterior ao 7.4 estraga arquivo binário no redirecionamento. O programa precisa ser da mesma versão principal do servidor, ou mais novo",
      },
      {
        id: "fs-copia-que-volta--limite-da-foto",
        text: "Foto diária perde até um dia. O próprio manual do PostgreSQL avisa que, fora de casos simples, `pg_dump` não é a melhor escolha para a cópia regular de produção: acima de certa perda aceitável, use cópia contínua, que volta a um instante; o banco gerenciado costuma oferecer isso, com prazo limitado de histórico",
      },
      {
        id: "fs-copia-que-volta--o-que-fica-fora",
        text: "O que a foto do banco não leva: usuários e permissões do servidor (são do conjunto, e a restauração para em “role does not exist”), arquivos enviados, configuração e segredos. Faça a lista do que seria preciso para subir o produto numa máquina vazia, e copie ou documente cada item",
      },
      {
        id: "fs-copia-que-volta--fora-do-mesmo-lugar",
        text: "Cópia no mesmo disco cai junto com o disco; na mesma conta, some com a conta. Mande para outro fornecedor ou para um disco que fica desligado, cifrada, com uma credencial que grava e não apaga, e guarde a chave de decifrar fora do servidor, porque sem ela a cópia não abre. Guarde diárias, semanais e mensais, e lembre que quem pediu exclusão continua ali até a cópia vencer",
      },
      {
        id: "fs-copia-que-volta--restaurar-todo-mes",
        text: "Todo mês, restaure num banco novo com `pg_restore --exit-on-error` e confira: contagem por tabela, reserva mais recente, soma das fichas e a página abrindo ligada a ele, com o trabalhador parado e o e-mail apontado para a caixa de mentira: a cópia traz as tarefas pendentes daquele dia, e ele escreveria de novo para moradores de verdade. Treine também o passo que vem antes de abrir para gente: reaplicar a lista de contas excluídas, guardada fora do banco, porque a cópia traz essas pessoas de volta, e rever as tarefas pendentes antes de ligar o trabalhador. Marque o tempo com relógio. A pergunta que revela mais é a da reserva mais recente, porque é ela que mostra há quantos dias a cópia parou",
      },
      {
        id: "fs-copia-que-volta--linha-errada",
        text: "Apagou a linha errada: não restaure por cima. Suba a cópia num banco ao lado, copie de volta só as linhas perdidas, sem as de quem pediu exclusão (confira na lista guardada fora do banco), e deixe quieto o que o prédio gravou depois. Antes disso, pare a tarefa que ainda está apagando, e anote a hora, que é o dado de que a cópia contínua precisa",
      },
      {
        id: "fs-copia-que-volta--voltar-o-codigo",
        text: "Voltar o código não volta o banco: a publicação anterior só funciona se a mudança do banco foi de acrescentar. Tenha a imagem anterior guardada e o comando pronto, e ensaie com cronômetro. Se o defeito gravou dado errado, o conserto é uma correção nova, registrada, e não a cópia de ontem",
      },
    ],
    tools: [
      "`pg_dump` e `pg_restore`, da mesma versão principal do servidor ou mais novos",
      "`pg_dumpall --globals-only`, para usuários e permissões (leva o resumo das senhas: guarde cifrado, como segredo)",
      "Armazenamento em outra conta, com versões dos objetos ligadas",
      "Folha de ensaio: data, tamanho, tempo, contagens e quem fez",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: cópia e restauração",
        url: "https://www.postgresql.org/docs/current/backup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_dump",
        url: "https://www.postgresql.org/docs/current/app-pgdump.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_restore",
        url: "https://www.postgresql.org/docs/current/app-pgrestore.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: cópia contínua e volta a um instante",
        url: "https://www.postgresql.org/docs/current/continuous-archiving.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O melhor uso do assistente aqui é representar o desastre: ele inventa a pane e você responde com o seu roteiro, comando por comando, contra um banco de estudo. Não rode no banco verdadeiro um comando de restauração que veio de uma conversa. Leia o que cada opção faz no manual e teste primeiro num banco com outro nome.",
      prompt:
        'Você será o narrador de um ensaio de desastre. Eu sou a única pessoa de plantão.\n\nMeu produto: [peças e onde moram]\nCópias que existem: [o quê, de quanto em quanto tempo, onde, por quantos dias]\nData da última restauração testada: [data ou "nunca"]\nO que combinei com quem usa: [perda aceitável; tempo para voltar]\n\nSorteie um cenário entre estes e não me conte qual: linhas apagadas por engano há 40 minutos; disco do servidor perdido; publicação que gravou valores errados por duas horas; conta do fornecedor bloqueada; cópia que está vazia há três semanas.\n\nConduza em turnos. A cada turno, mostre só o que eu veria (reclamação, tela, saída de comando) e espere a minha ação. Se eu fizer algo que piora a situação, mostre a consequência sem me avisar antes.\nAo final, escreva: tempo que levei em passos, dado perdido em horas de reserva, a informação que me faltou e as três linhas que eu deveria acrescentar ao meu roteiro.\n\nNão me dê comandos prontos durante o ensaio. Se eu pedir, responda com a página do manual em que devo procurar.',
    },
    challenge:
      "Encha um banco de estudo com cinquenta mil reservas, faça a cópia, apague de propósito trinta linhas e grave outras dez. Agora cronometre três voltas: restaurar tudo num banco novo e conferir por contagem, devolver só as trinta linhas sem perder as dez, e voltar a aplicação para a imagem anterior. Simule também o usuário que falta e veja a restauração parar. Entregue a folha do ensaio com tempos e contagens, o roteiro que outra pessoa seguiria e as duas respostas em frase de gente: quanto se perde e em quanto tempo volta, com o que você mediu.",
    mastery: [
      "Responde quanto se perde e em quanto tempo volta, citando a data do ensaio.",
      "Restaura num banco vazio e prova por contagem que está completo.",
      "Devolve linhas apagadas sem desfazer o que veio depois.",
      "Diz o que a cópia do banco não contém.",
    ],
    selfCheck: [
      {
        question:
          'O `pg_restore` parou em “role "app_lav" does not exist”. A cópia está estragada?',
        answer:
          "Não. `pg_dump` copia um banco, e usuários pertencem ao servidor inteiro. O arquivo contém a permissão dada a um usuário que não existe no destino. Crie o usuário antes, a partir da cópia feita com `pg_dumpall --globals-only`, ou use `--no-acl`, que pula as permissões; só que ele não pula política de segurança por linha que cite o usuário, e a restauração para do mesmo jeito. É por isso que se ensaia: melhor descobrir num sábado calmo.",
      },
      {
        question: "A cópia roda toda noite há um ano, sem erro. Você confia?",
        answer:
          "Confio que a tarefa roda. Ela pode estar copiando um banco vazio, o banco antigo ou metade das tabelas. Confere-se restaurando e olhando a reserva mais recente. Um alerta simples ajuda entre um ensaio e outro: tamanho do arquivo muito diferente do de ontem, ou nenhum arquivo novo em 26 horas.",
      },
      {
        question:
          "O defeito de ontem gravou o preço errado em 200 fichas. Por que não voltar a cópia da véspera?",
        answer:
          "Porque ela apaga também tudo o que estava certo desde então: reservas, pagamentos, gente nova. O conserto é uma correção que acha as 200 linhas por horário e versão, grava o valor certo e deixa registrado o que mudou. A cópia serve de referência, num banco ao lado, para comparar o antes.",
      },
    ],
  }),
];
