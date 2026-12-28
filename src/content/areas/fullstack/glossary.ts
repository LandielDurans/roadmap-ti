import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "fs-aba-antiga",
    term: "Aba antiga",
    definition:
      "Página aberta antes da última publicação, que segue rodando o código de ontem no aparelho de alguém. O servidor novo precisa entender o que ela envia ou recusar com uma frase que a pessoa consiga seguir, sem perder o que foi digitado.",
    topicIds: ["fs-mudar-o-contrato", "fs-publicar-com-gente-dentro"],
    seeAlso: ["fs-expandir-migrar-encolher", "fs-mudanca-paralela"],
  },
  {
    id: "fs-acao-corretiva",
    term: "Ação corretiva",
    definition:
      "Botão da área de atendimento que conserta um caso chamando a mesma regra do produto, com prova de quem pediu, motivo escrito, prévia do que vai mudar e registro de antes e depois. Se a prévia dizia duas linhas e o comando alcançou três, a transação volta.",
    topicIds: ["fs-area-de-atendimento"],
    seeAlso: ["fs-transacao", "fs-roteiro-de-falha"],
  },
  {
    id: "fs-argon2id",
    term: "Argon2id",
    definition:
      "Função lenta usada para guardar senha com sal próprio, de modo que testar palpites custe caro a quem roubar a tabela. A OWASP indica 19 MiB de memória, 2 passagens e paralelismo 1; o Node a oferece em `crypto.argon2` desde a versão 24.7.",
    topicIds: ["fs-senha-e-recuperacao"],
    seeAlso: ["fs-sessao", "fs-link-de-uso-unico"],
  },
  {
    id: "fs-arquivo-de-trava",
    term: "Arquivo de trava",
    definition:
      "`package-lock.json`: anota a versão exata de cada pacote instalado, com a conferência do arquivo. O `npm install` o cria, o `npm ci` o obedece e para com erro se ele e o `package.json` discordarem.",
    topicIds: ["fs-oficina-pronta", "fs-dependencias-em-dia"],
    seeAlso: ["fs-imagem"],
  },
  {
    id: "fs-asvs",
    term: "ASVS",
    expansion: "Application Security Verification Standard",
    definition:
      "Lista aberta de requisitos de segurança da OWASP. Aqui ela é recortada: dez ou quinze itens por fatia, cada um terminando no nome de um teste ou no pedido feito e na resposta.",
    topicIds: ["fs-revisao-de-seguranca"],
    seeAlso: ["fs-risco-aceito", "fs-tabela-de-permissoes"],
  },
  {
    id: "fs-asynclocalstorage",
    term: "AsyncLocalStorage",
    definition:
      "Recurso do Node que guarda um valor junto da execução de um pedido, inclusive depois de `await`. Evita passar o número do pedido como parâmetro em toda função, e dois pedidos simultâneos não se misturam.",
    topicIds: ["fs-um-numero-do-clique-ao-sql"],
    seeAlso: ["fs-numero-do-pedido", "fs-registro-estruturado"],
  },
  {
    id: "fs-atributo-name",
    term: "Atributo name",
    definition:
      "O nome com que o valor de um campo viaja no envio. Campo sem `name` aparece na tela e não é enviado, sem aviso nenhum; o `id` serve só para a própria página achar o campo.",
    topicIds: ["fs-pagina-que-recolhe-dados", "fs-formulario-de-ponta-a-ponta"],
    seeAlso: ["fs-esquema"],
  },
  {
    id: "fs-atualizacao-perdida",
    term: "Atualização perdida",
    definition:
      "Duas pessoas leem o mesmo registro, as duas gravam, e a segunda apaga a mudança da primeira sem aviso nenhum. Transação não evita, porque a leitura aconteceu minutos antes, em outro pedido.",
    topicIds: ["fs-duas-pessoas-editando"],
    seeAlso: ["fs-coluna-de-versao", "fs-if-match", "fs-corrida"],
  },
  {
    id: "fs-btree-gist",
    term: "btree_gist",
    definition:
      "Extensão do PostgreSQL que deixa um número comum, como `maquina_id`, entrar na mesma restrição que um período. Antes de contratar banco gerenciado, confira se ela existe lá.",
    topicIds: ["fs-regra-que-o-banco-segura", "fs-onde-cada-peca-mora"],
    seeAlso: ["fs-exclude", "fs-tstzrange"],
  },
  {
    id: "fs-cache",
    term: "Cache",
    definition:
      "Cópia de uma resposta guardada mais perto de quem pede. Para cada uma, responda três coisas: de quem ela é, quanto atraso alguém aceita e que gravação a torna falsa.",
    topicIds: ["fs-onde-mora-cada-copia"],
    seeAlso: ["fs-cache-control", "fs-invalidacao", "fs-marca-de-cache"],
  },
  {
    id: "fs-cache-control",
    term: "Cache-Control",
    definition:
      "Cabeçalho em que a resposta diz por quanto tempo e por quem pode ser guardada. `no-cache` guarda e pergunta antes de usar; quem não quer cópia nenhuma escreve `no-store`; resposta de uma pessoa só leva `private`.",
    topicIds: ["fs-onde-mora-cada-copia"],
    seeAlso: ["fs-cache", "fs-etag"],
  },
  {
    id: "fs-camada-de-acesso-a-dados",
    term: "Camada de acesso a dados",
    definition:
      'Pasta por onde passam todas as leituras e gravações, em que cada função confere quem pede e devolve só os campos permitidos. Com `import "server-only"` no topo, importá-la numa parte do navegador quebra a construção.',
    topicIds: ["fs-onde-cada-parte-roda", "fs-permissao-na-fatia-inteira"],
    seeAlso: ["fs-use-client", "fs-permissao"],
  },
  {
    id: "fs-campo-a-mais",
    term: "Campo a mais",
    definition:
      "Ataque em que o pedido traz uma chave que a tela não oferece, como `papel`, e o servidor a grava porque montou o comando com tudo que chegou. A defesa é o esquema da ação listar só o que a pessoa pode mudar.",
    topicIds: ["fs-ataque-na-costura", "fs-esquema-na-porta"],
    seeAlso: ["fs-esquema", "fs-papel"],
  },
  {
    id: "fs-catalogo-de-erros",
    term: "Catálogo de erros",
    definition:
      "Arquivo único com cada código de recusa, o status e a frase, importado pela tela e pelo servidor. O que não estiver nele é tratado como defeito: 500 com frase neutra e detalhe só no registro.",
    topicIds: ["fs-erro-que-a-tela-entende"],
    seeAlso: ["fs-codigo-de-resposta", "fs-numero-do-pedido"],
  },
  {
    id: "fs-chave-da-intencao",
    term: "Chave da intenção",
    definition:
      "Valor sorteado que nasce quando a tela abre e viaja com o envio, para o servidor reconhecer a mesma tentativa. É gravada na mesma transação do registro; repetida com o mesmo conteúdo, devolve a primeira resposta, e com outro conteúdo recebe 422.",
    topicIds: ["fs-clique-duplo", "fs-rede-que-cai"],
    seeAlso: ["fs-idempotente", "fs-tela-otimista"],
  },
  {
    id: "fs-chave-de-acesso",
    term: "Chave de acesso",
    expansion: "passkey",
    definition:
      "Par de chaves em que o aparelho guarda a privada e o servidor, a pública. O navegador assina junto a origem do site, e por isso a página falsa não consegue usá-la. Só se registra em conta com o e-mail já confirmado.",
    topicIds: ["fs-chave-de-acesso"],
    seeAlso: ["fs-desafio", "fs-sessao"],
  },
  {
    id: "fs-chave-de-api",
    term: "Chave de API",
    definition:
      "Credencial de um programa, e não de uma pessoa. Aqui ela começa com um trecho legível, como `lav_3f9a1c20`, aparece uma vez só, é guardada como resumo e age apenas pelo prédio que a criou.",
    topicIds: ["fs-segundo-cliente"],
    seeAlso: ["fs-escopo", "fs-limite-de-uso"],
  },
  {
    id: "fs-chave-de-funcionalidade",
    term: "Chave de funcionalidade",
    expansion: "feature flag",
    definition:
      "Pergunta com nome, respondida no servidor, que diz se uma novidade está ligada para aquele prédio. Nasce com dono e data de saída, e desligá-la não desfaz o que ela já gravou.",
    topicIds: ["fs-ligar-para-poucos"],
    seeAlso: ["fs-liberar", "fs-ponto-de-emenda"],
  },
  {
    id: "fs-chave-estrangeira",
    term: "Chave estrangeira",
    definition:
      "Coluna que aponta para a linha de outra tabela e impede o apontamento para o nada. O que fazer ao apagar o alvo é decisão de produto: recusar, levar junto ou soltar o vínculo.",
    topicIds: ["fs-regra-que-o-banco-segura", "fs-apagar-arquivar-desfazer"],
    seeAlso: ["fs-restricao", "fs-vinculo"],
  },
  {
    id: "fs-checagem-de-fora",
    term: "Checagem de fora",
    definition:
      "Programa em outra máquina que repete, a cada poucos minutos, o que um morador faria: entrar com conta de teste, reservar e cancelar. Pega o que o servidor não enxerga em si mesmo, como certificado vencido.",
    topicIds: ["fs-erro-antes-da-reclamacao"],
    seeAlso: ["fs-endereco-de-saude"],
  },
  {
    id: "fs-cliente-gerado",
    term: "Cliente gerado",
    definition:
      "Código que chama a API criado a partir do contrato, para a tela não escrever endereço à mão. Envelhece quando o contrato muda, então a esteira gera de novo e falha se houver diferença.",
    topicIds: ["fs-contrato-escrito"],
    seeAlso: ["fs-openapi", "fs-contrato"],
  },
  {
    id: "fs-codigo-de-resposta",
    term: "Código de resposta",
    definition:
      "Número que resume o resultado do pedido e decide a reação da tela: 422 marca o campo, 409 atualiza a lista, 401 leva ao login, 5xx pede para tentar depois. Responder 200 com mensagem de erro engana a tela e o monitoramento.",
    topicIds: ["fs-pedido-bem-desenhado", "fs-espera-vazio-e-recusa"],
    seeAlso: ["fs-catalogo-de-erros", "fs-if-match"],
  },
  {
    id: "fs-coluna-de-versao",
    term: "Coluna de versão",
    definition:
      "Inteiro que sobe a cada gravação e vai com o dado para a tela. O `UPDATE` cita a versão lida no `WHERE`; zero linhas alteradas quer dizer que alguém passou na frente ou que o registro sumiu.",
    topicIds: ["fs-duas-pessoas-editando"],
    seeAlso: ["fs-atualizacao-perdida", "fs-if-match"],
  },
  {
    id: "fs-componente",
    term: "Componente",
    definition:
      "Função que recebe dados e devolve um pedaço da tela. O dado desce por propriedade, o aviso sobe por função, e quem altera é o dono do dado.",
    topicIds: ["fs-tela-em-componentes"],
    seeAlso: ["fs-estado", "fs-use-client"],
  },
  {
    id: "fs-conferencia-das-duas-listas",
    term: "Conferência das duas listas",
    definition:
      "Tarefa diária que compara o que o provedor diz com o que o seu banco diz e trata cada diferença pelo mesmo código do aviso. Encontra o webhook perdido, e um total que cresce denuncia a porta quebrada.",
    topicIds: ["fs-webhook-que-chega", "fs-cobrar-em-ambiente-de-teste"],
    seeAlso: ["fs-webhook", "fs-maquina-de-estados"],
  },
  {
    id: "fs-congelar-o-valor",
    term: "Congelar o valor",
    definition:
      "Copiar para o registro o que era verdade naquele momento, como o preço da hora na reserva. Decide-se com uma pergunta: se a origem mudar amanhã, o registro antigo deve mudar junto?",
    topicIds: ["fs-da-tela-as-tabelas"],
    seeAlso: ["fs-dinheiro-em-centavos"],
  },
  {
    id: "fs-construtor-de-consulta",
    term: "Construtor de consulta",
    expansion: "query builder",
    definition:
      "Biblioteca que monta SQL com funções tipadas; o tipo do resultado sai das colunas escolhidas. Você ainda precisa saber SQL e olhar o comando gerado.",
    topicIds: ["fs-tipo-que-sai-do-banco"],
    seeAlso: ["fs-orm", "fs-parametro"],
  },
  {
    id: "fs-conta-externa",
    term: "Conta externa",
    definition:
      "Ligação entre a pessoa e o provedor em que ela entra, guardada pelo par provedor e `sub`. O e-mail não serve de identificador: pode mudar, e ser igual não prova que é a mesma pessoa. Conta sem e-mail confirmado não liga provedor nenhum.",
    topicIds: ["fs-entrar-com-conta-de-fora"],
    seeAlso: ["fs-openid-connect", "fs-state"],
  },
  {
    id: "fs-contrato",
    term: "Contrato",
    definition:
      "O combinado entre quem pede e quem responde: endereço, campos, tipos e recusas. Pode ser um tipo dividido no mesmo repositório ou um documento OpenAPI, quando há outro time ou outra linguagem do outro lado.",
    topicIds: ["fs-contrato-escrito", "fs-tipos-nos-dois-lados"],
    seeAlso: ["fs-openapi", "fs-mudanca-paralela", "fs-esquema"],
  },
  {
    id: "fs-convite",
    term: "Convite",
    definition:
      "Linha com prédio, e-mail, papel, prazo e o resumo de um número sorteado. Vale uma vez, só para quem entra com aquele e-mail confirmado, e nunca dá papel acima do de quem convidou.",
    topicIds: ["fs-varios-clientes-um-banco"],
    seeAlso: ["fs-vinculo", "fs-link-de-uso-unico"],
  },
  {
    id: "fs-cookie",
    term: "Cookie",
    definition:
      "Texto curto que o servidor pede para o navegador guardar e reapresentar. O da sessão leva `HttpOnly`, `Secure`, `SameSite=Lax` e o prefixo `__Host-`, e não contém dado nenhum sobre a pessoa.",
    topicIds: ["fs-sessao-por-dentro"],
    seeAlso: ["fs-sessao", "fs-csrf"],
  },
  {
    id: "fs-copia-continua",
    term: "Cópia contínua",
    definition:
      "Cópia de segurança que registra cada mudança do banco e permite voltar a um instante, e não só à foto da madrugada. Necessária quando a resposta para “quanto dá para perder?” é menor que um dia.",
    topicIds: ["fs-copia-que-volta"],
    seeAlso: ["fs-ensaio-de-restauracao"],
  },
  {
    id: "fs-corpo-cru",
    term: "Corpo cru",
    definition:
      "Os bytes do pedido exatamente como chegaram. A assinatura de um webhook costuma ser calculada sobre eles; interpretar e refazer o JSON antes de conferir muda um espaço, e a conta deixa de fechar.",
    topicIds: ["fs-webhook-que-chega"],
    seeAlso: ["fs-webhook"],
  },
  {
    id: "fs-corrida",
    term: "Corrida",
    expansion: "race condition",
    definition:
      "Resultado que depende de quem chega primeiro entre dois pedidos quase simultâneos. Consultar e depois gravar abre espaço para ela; restrição, trava ou condição dentro do comando fecham.",
    topicIds: ["fs-uma-acao-uma-transacao", "fs-regra-que-o-banco-segura"],
    seeAlso: ["fs-exclude", "fs-transacao", "fs-atualizacao-perdida"],
  },
  {
    id: "fs-cors",
    term: "CORS",
    expansion: "Cross-Origin Resource Sharing",
    definition:
      "Regra com que o navegador decide se uma página de outra origem pode ler a sua resposta. Não impede o envio de chegar e gravar, e um programa fora do navegador a ignora: não é controle de acesso.",
    topicIds: ["fs-ataque-na-costura"],
    seeAlso: ["fs-csrf", "fs-origem"],
  },
  {
    id: "fs-criterio-de-pronto",
    term: "Critério de pronto",
    definition:
      "Cena que outra pessoa consegue assistir, com hora, papel e resultado, e com pelo menos um caso que deve ser recusado. Escrita antes do código, vira o teste do fluxo.",
    topicIds: ["fs-recortar-a-fatia"],
    seeAlso: ["fs-fatia", "fs-teste-de-fluxo"],
  },
  {
    id: "fs-csrf",
    term: "CSRF",
    expansion: "Cross-Site Request Forgery",
    definition:
      "Pedido disparado por outro site que aproveita o cookie de quem está logado. Defende-se com `SameSite`, conferência de `Sec-Fetch-Site` ou `Origin` no servidor e nenhuma gravação por `GET`.",
    topicIds: ["fs-ataque-na-costura"],
    seeAlso: ["fs-cookie", "fs-cors", "fs-origem"],
  },
  {
    id: "fs-custo-de-sair",
    term: "Custo de sair",
    definition:
      "O trabalho de abandonar uma ferramenta: em que formato o dado sai, quantos arquivos a citam, o que só existe naquele fornecedor. Conta-se antes de entrar, e pesa mais no banco do que em qualquer outra peça.",
    topicIds: ["fs-escolher-a-pilha"],
    seeAlso: ["fs-porta-da-pasta"],
  },
  {
    id: "fs-dados-de-exemplo",
    term: "Dados de exemplo",
    expansion: "seed",
    definition:
      "Linhas inventadas que acompanham o projeto e incluem o caso feio: nome comprido, reserva que cruza a meia-noite, máquina desativada. Nunca saem de uma cópia do banco real.",
    topicIds: ["fs-migracao-junto-do-codigo"],
    seeAlso: ["fs-migracao", "fs-fabrica-de-dados"],
  },
  {
    id: "fs-desafio",
    term: "Desafio",
    definition:
      "Valor sorteado pelo servidor que o aparelho precisa assinar para provar que tem a chave. Fica guardado do lado do servidor, vence em minutos e é apagado no primeiro uso, senão uma assinatura antiga serviria de novo.",
    topicIds: ["fs-chave-de-acesso"],
    seeAlso: ["fs-chave-de-acesso"],
  },
  {
    id: "fs-desfazer",
    term: "Desfazer",
    definition:
      "Botão que reverte a ação já feita, no lugar da pergunta “tem certeza?”. É uma gravação nova: tem prazo conferido no servidor, passa pelas mesmas regras e pode ser recusada se o horário já foi tomado.",
    topicIds: ["fs-apagar-arquivar-desfazer"],
    seeAlso: ["fs-marca-de-apagado"],
  },
  {
    id: "fs-dinheiro-em-centavos",
    term: "Dinheiro em centavos",
    definition:
      "Valor guardado e transportado como inteiro, com a unidade no nome: `centavos: 450`. A vírgula só aparece na tela, e a divisão distribui a sobra, um centavo por vez, para a soma voltar ao total.",
    topicIds: ["fs-hora-fuso-e-dinheiro", "fs-dado-que-viaja"],
    seeAlso: ["fs-congelar-o-valor"],
  },
  {
    id: "fs-dkim",
    term: "DKIM",
    expansion: "DomainKeys Identified Mail",
    definition:
      "Assinatura que o provedor de envio põe na mensagem e que o destinatário confere com uma chave publicada no DNS do domínio. Acompanha a mensagem mesmo quando ela é encaminhada, desde que ninguém altere a parte assinada.",
    topicIds: ["fs-email-do-produto"],
    seeAlso: ["fs-spf", "fs-dmarc"],
  },
  {
    id: "fs-dmarc",
    term: "DMARC",
    expansion: "Domain-based Message Authentication, Reporting and Conformance",
    definition:
      "Regra publicada no DNS que diz o que fazer com a mensagem cujo endereço visível não combina com SPF nem DKIM. O Gmail pede os três de quem manda mais de 5.000 mensagens por dia.",
    topicIds: ["fs-email-do-produto"],
    seeAlso: ["fs-dkim", "fs-spf"],
  },
  {
    id: "fs-endereco-assinado",
    term: "Endereço assinado",
    definition:
      "Endereço temporário que autoriza enviar ou baixar um arquivo específico direto no armazenamento. Vale para quem o tiver, quantas vezes quiser, até vencer; por isso o prazo é curto e a conferência é feita numa cópia que nenhuma autorização de envio alcança.",
    topicIds: ["fs-arquivo-que-sobe", "fs-arquivo-depois-que-sobe"],
    seeAlso: ["fs-link-de-uso-unico"],
  },
  {
    id: "fs-endereco-de-saude",
    term: "Endereço de saúde",
    definition:
      "Rota que responde 200 quando a aplicação consegue atender e 503 quando não consegue. Confere o banco, e não os fornecedores: a queda do e-mail não deve tirar do ar uma página que ainda reserva.",
    topicIds: ["fs-empacotar-o-conjunto", "fs-da-mudanca-ao-ar"],
    seeAlso: ["fs-checagem-de-fora"],
  },
  {
    id: "fs-ensaio-de-restauracao",
    term: "Ensaio de restauração",
    definition:
      "Voltar a cópia num banco novo, com relógio, e conferir contagens, a reserva mais recente e a página aberta, com o trabalhador parado para não reenviar mensagem antiga. É o que transforma um arquivo guardado em cópia de segurança.",
    topicIds: ["fs-copia-que-volta"],
    seeAlso: ["fs-copia-continua"],
  },
  {
    id: "fs-envio-aos-poucos",
    term: "Envio aos poucos",
    expansion: "streaming",
    definition:
      "O servidor manda a parte pronta da página e completa o resto quando chega, com `Suspense` no React. O código da resposta sai no começo: um “não encontrado” descoberto tarde vai com 200.",
    topicIds: ["fs-espera-vazio-e-recusa"],
    seeAlso: ["fs-codigo-de-resposta"],
  },
  {
    id: "fs-escopo",
    term: "Escopo",
    definition:
      "O que uma chave ou autorização alcança, como `maquina:ler`. Quando a chave é válida e o escopo não chega, a resposta é 403; chave ausente ou inválida é 401.",
    topicIds: ["fs-segundo-cliente", "fs-entrar-com-conta-de-fora"],
    seeAlso: ["fs-chave-de-api", "fs-permissao"],
  },
  {
    id: "fs-espera-sorteada",
    term: "Espera sorteada",
    expansion: "backoff com jitter",
    definition:
      "Intervalo entre tentativas que dobra até um teto e ganha um pedaço ao acaso. Sem o sorteio, todas as abas e todos os trabalhadores voltam no mesmo segundo e derrubam de novo o que acabou de subir.",
    topicIds: ["fs-trabalho-fora-do-clique", "fs-sala-nos-dois-sentidos"],
    seeAlso: ["fs-prazo-da-chamada", "fs-fila"],
  },
  {
    id: "fs-esquema",
    term: "Esquema",
    definition:
      "Regra que existe na execução, confere o dado que chega e devolve o tipo já certo. Fica na porta do servidor; pergunta que depende do banco, como “o horário está livre?”, vem depois dele.",
    topicIds: ["fs-esquema-na-porta", "fs-erro-no-campo-certo"],
    seeAlso: ["fs-zod", "fs-unknown", "fs-campo-a-mais"],
  },
  {
    id: "fs-estado",
    term: "Estado",
    definition:
      "O que um componente precisa lembrar entre um desenho e outro. Se dá para calcular a partir do que já existe, não é estado; se precisa sobreviver a um recarregamento, o lugar é o endereço ou o banco.",
    topicIds: ["fs-tela-em-componentes", "fs-lista-no-endereco"],
    seeAlso: ["fs-componente", "fs-filtro-no-endereco"],
  },
  {
    id: "fs-etag",
    term: "ETag",
    definition:
      "Marca que identifica uma versão da resposta. Na leitura, evita baixar de novo o que não mudou (304); na gravação, volta em `If-Match` para provar que a pessoa partiu da versão atual.",
    topicIds: ["fs-onde-mora-cada-copia", "fs-duas-pessoas-editando"],
    seeAlso: ["fs-if-match", "fs-cache-control"],
  },
  {
    id: "fs-eventos-em-mao-unica",
    term: "Eventos em mão única",
    expansion: "Server-Sent Events, SSE",
    definition:
      "Resposta HTTP que fica aberta e entrega avisos do servidor à aba, em texto. Aqui ela leva só “mudou”, e a tela busca o dado pela rota de sempre, que já confere a permissão.",
    topicIds: ["fs-servidor-que-avisa"],
    seeAlso: ["fs-websocket", "fs-listen-notify"],
  },
  {
    id: "fs-exclude",
    term: "EXCLUDE",
    definition:
      "Restrição do PostgreSQL que recusa linhas que se chocam entre si, como a mesma máquina em períodos que se cruzam. Aceita condição: com `WHERE (cancelada_em IS NULL)`, a reserva cancelada não ocupa mais o horário.",
    topicIds: ["fs-regra-que-o-banco-segura"],
    seeAlso: ["fs-btree-gist", "fs-tstzrange", "fs-corrida"],
  },
  {
    id: "fs-expandir-migrar-encolher",
    term: "Expandir, migrar, encolher",
    definition:
      "Troca de uma coluna em três publicações: cria a nova sem exigir nada, com um gatilho no banco que mantém as duas iguais; grava nas duas enquanto copia o que é antigo; publica o código que não cita mais a velha e só dias depois a remove. Tudo tem volta até essa remoção.",
    topicIds: ["fs-publicar-com-gente-dentro"],
    seeAlso: ["fs-mudanca-paralela", "fs-lock-timeout"],
  },
  {
    id: "fs-explain",
    term: "EXPLAIN",
    definition:
      "Comando que mostra o caminho escolhido pelo banco para uma consulta. Com `ANALYZE` ele a executa de verdade, então cerque `UPDATE` e `DELETE` com `BEGIN` e `ROLLBACK`.",
    topicIds: ["fs-consulta-que-monta-a-tela", "fs-tela-lenta"],
    seeAlso: ["fs-indice", "fs-n-mais-um"],
  },
  {
    id: "fs-fabrica-de-dados",
    term: "Fábrica de dados",
    definition:
      "Função de teste que cria o mínimo válido e deixa à vista só o valor em discussão, como `umaReserva({ inicio: '10:00' })`. Se o leitor precisa abri-la para entender o teste, falta um valor na chamada.",
    topicIds: ["fs-testar-a-acao-com-banco"],
    seeAlso: ["fs-dados-de-exemplo"],
  },
  {
    id: "fs-fatia",
    term: "Fatia",
    definition:
      "Pedaço de funcionalidade que atravessa tela, servidor e banco e já serve para alguém. O contrário é a camada: uma tabela perfeita que ninguém usa por um mês.",
    topicIds: ["fs-primeira-fatia", "fs-recortar-a-fatia"],
    seeAlso: ["fs-criterio-de-pronto"],
  },
  {
    id: "fs-fila",
    term: "Fila",
    definition:
      "Tabela `tarefa` de onde um trabalhador tira o que não precisa caber no clique: e-mail, foto, resumo do mês. A tarefa é criada na mesma transação do fato e pode rodar duas vezes, então repetir não pode fazer mal.",
    topicIds: ["fs-trabalho-fora-do-clique"],
    seeAlso: ["fs-skip-locked", "fs-trabalhador", "fs-espera-sorteada"],
  },
  {
    id: "fs-filtro-no-endereco",
    term: "Filtro no endereço",
    definition:
      "Busca, filtro, ordem e página escritos na parte do endereço depois do `?`. Recarregar, voltar e mandar o link mostram a mesma lista, e o servidor trata cada valor como entrada de fora.",
    topicIds: ["fs-lista-no-endereco"],
    seeAlso: ["fs-pagina-por-marca", "fs-estado"],
  },
  {
    id: "fs-funcao-no-servidor",
    term: "Função no servidor",
    expansion: "Server Function, Server Action",
    definition:
      'Função marcada com `"use server"` que a tela chama como se fosse local. Por trás há um `POST` que qualquer pessoa pode repetir com outro valor, então ela confere sessão, permissão e dado lá dentro.',
    topicIds: ["fs-escolher-a-costura", "fs-formulario-de-ponta-a-ponta"],
    seeAlso: ["fs-rota-http", "fs-esquema"],
  },
  {
    id: "fs-fuso",
    term: "Fuso",
    definition:
      "Região que diz que horas o relógio da parede mostra, guardada pelo nome, como `America/Sao_Paulo`. É dado do prédio, e não de quem abre a tela: a máquina está lá.",
    topicIds: ["fs-hora-fuso-e-dinheiro"],
    seeAlso: ["fs-rfc-3339", "fs-tstzrange"],
  },
  {
    id: "fs-idempotente",
    term: "Idempotente",
    definition:
      "Ação em que pedir duas vezes deixa o servidor no mesmo estado que pedir uma. `GET`, `PUT` e `DELETE` são definidos assim; o `POST` só ganha essa garantia se você a construir.",
    topicIds: ["fs-pedido-bem-desenhado", "fs-clique-duplo"],
    seeAlso: ["fs-chave-da-intencao"],
  },
  {
    id: "fs-if-match",
    term: "If-Match",
    definition:
      "Cabeçalho em que a gravação diz de que versão partiu. Se o registro já andou, o servidor responde 412; 428 serve para quem não mandou condição nenhuma.",
    topicIds: ["fs-duas-pessoas-editando"],
    seeAlso: ["fs-etag", "fs-coluna-de-versao"],
  },
  {
    id: "fs-imagem",
    term: "Imagem",
    definition:
      "Pacote com o sistema mínimo, o Node, as dependências e o código já construído. A que passou nos testes é a mesma que vai ao ar, marcada com o commit; só a configuração muda.",
    topicIds: ["fs-empacotar-o-conjunto", "fs-da-mudanca-ao-ar"],
    seeAlso: ["fs-previa"],
  },
  {
    id: "fs-indice",
    term: "Índice",
    definition:
      "Estrutura que deixa o banco achar as linhas sem ler a tabela inteira. Segue a consulta: primeiro as colunas de igualdade, depois as da ordem. Cada um deixa a gravação um pouco mais lenta.",
    topicIds: ["fs-lista-no-endereco", "fs-consulta-que-monta-a-tela"],
    seeAlso: ["fs-explain", "fs-indice-unico-parcial"],
  },
  {
    id: "fs-indice-unico-parcial",
    term: "Índice único parcial",
    definition:
      "Unicidade que vale só para as linhas de uma condição, como `WHERE apagado_em IS NULL`. Libera o nome da máquina que saiu e, em troca, restaurar pode ser recusado.",
    topicIds: ["fs-regra-que-o-banco-segura", "fs-apagar-arquivar-desfazer"],
    seeAlso: ["fs-marca-de-apagado", "fs-restricao"],
  },
  {
    id: "fs-injecao-de-sql",
    term: "Injeção de SQL",
    definition:
      "Texto da pessoa que vira parte do comando porque foi colado nele. O valor entra por parâmetro; nome de coluna, que não aceita parâmetro, sai de uma lista escrita por você.",
    topicIds: ["fs-guardar-em-tabela", "fs-lista-no-endereco"],
    seeAlso: ["fs-parametro"],
  },
  {
    id: "fs-invalidacao",
    term: "Invalidação",
    definition:
      "Avisar que uma cópia ficou velha. Vem depois do `COMMIT`: antes dele, alguém lê o valor antigo e o guarda de novo, agora sem ninguém para avisar.",
    topicIds: ["fs-invalidar-ao-gravar"],
    seeAlso: ["fs-marca-de-cache", "fs-cache"],
  },
  {
    id: "fs-jwt",
    term: "JWT",
    expansion: "JSON Web Token",
    definition:
      "Cartão assinado que carrega os dados dentro e vale até vencer. Para a sessão deste produto ele atrapalha: tirar um papel ou derrubar um aparelho exigiria consultar uma lista de cancelados a cada pedido.",
    topicIds: ["fs-sessao-por-dentro"],
    seeAlso: ["fs-sessao", "fs-cookie"],
  },
  {
    id: "fs-left-join",
    term: "LEFT JOIN",
    definition:
      "Junção que mantém todas as linhas da esquerda e completa com nulo quem não tem par. A condição sobre a tabela da direita vai no `ON`; no `WHERE`, a máquina sem reserva some da tela.",
    topicIds: ["fs-consulta-que-monta-a-tela"],
    seeAlso: ["fs-n-mais-um"],
  },
  {
    id: "fs-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados",
    definition:
      "Lei brasileira que dá à pessoa o direito de ver, levar e pedir a exclusão dos seus dados e exige um motivo para cada uso. Aqui ela vira mapa de exclusão, prazo escrito e tela; o caso concreto pede orientação jurídica.",
    topicIds: ["fs-sair-exportar-e-excluir", "fs-medir-uso-com-respeito"],
    seeAlso: ["fs-mapa-da-exclusao"],
  },
  {
    id: "fs-liberar",
    term: "Liberar",
    definition:
      "Deixar alguém usar o que já foi publicado. Separada da publicação, a liberação vai por círculos: você, um prédio amigo, todos, com um sinal escrito antes para passar ao próximo.",
    topicIds: ["fs-ligar-para-poucos"],
    seeAlso: ["fs-chave-de-funcionalidade"],
  },
  {
    id: "fs-limite-de-uso",
    term: "Limite de uso",
    expansion: "rate limit",
    definition:
      "Teto de ações por conta, por endereço ou por destinatário numa janela de tempo. Passou, a resposta é 429 com `Retry-After`, e a tela traduz em frase sem apagar o que foi digitado.",
    topicIds: ["fs-abuso-e-limite", "fs-segundo-cliente"],
    seeAlso: ["fs-teto-de-gasto", "fs-chave-de-api"],
  },
  {
    id: "fs-link-de-uso-unico",
    term: "Link de uso único",
    definition:
      "Endereço com um número sorteado, guardado só como resumo e com prazo curto, usado para recuperar conta ou aceitar convite. Quem o consome é o envio do formulário, e nunca o `GET`, com um `UPDATE` com condição, para que dez cliques juntos valham um.",
    topicIds: ["fs-senha-e-recuperacao"],
    seeAlso: ["fs-convite", "fs-argon2id"],
  },
  {
    id: "fs-listen-notify",
    term: "LISTEN e NOTIFY",
    definition:
      "Par de comandos com que o PostgreSQL avisa quem está ouvindo que algo mudou. O aviso só sai se a transação confirmar, e quem estava desconectado o perde: ao voltar, busque o estado inteiro.",
    topicIds: ["fs-servidor-que-avisa"],
    seeAlso: ["fs-eventos-em-mao-unica"],
  },
  {
    id: "fs-lock-timeout",
    term: "lock_timeout",
    definition:
      "Tempo máximo que um comando espera por uma trava no PostgreSQL. Na migração, `SET lock_timeout = '3s'` faz ela desistir com `55P03` em vez de formar uma fila com todos os pedidos atrás.",
    topicIds: ["fs-publicar-com-gente-dentro"],
    seeAlso: ["fs-migracao", "fs-expandir-migrar-encolher"],
  },
  {
    id: "fs-mailpit",
    term: "Mailpit",
    definition:
      "Caixa de e-mail de estudo que recebe tudo o que o programa envia e mostra numa página, sem entregar a ninguém. O teste de fluxo lê nela o link do convite.",
    topicIds: ["fs-email-do-produto", "fs-fluxo-no-navegador"],
    seeAlso: ["fs-teste-de-fluxo"],
  },
  {
    id: "fs-mapa-da-exclusao",
    term: "Mapa da exclusão",
    definition:
      "Lista, tabela por tabela, do que acontece quando alguém exclui a conta: remover, desligar da pessoa ou guardar com motivo e prazo. Inclui o que está fora do banco, como arquivo, e-mail e cópia de segurança.",
    topicIds: ["fs-sair-exportar-e-excluir"],
    seeAlso: ["fs-lgpd", "fs-marca-de-apagado"],
  },
  {
    id: "fs-mapa-de-fonte",
    term: "Mapa de fonte",
    expansion: "source map",
    definition:
      "Arquivo que traduz a linha do JavaScript espremido para a do seu código. Vai para o lugar que guarda os erros, um por versão, e não é publicado junto com a página.",
    topicIds: ["fs-erro-antes-da-reclamacao"],
    seeAlso: ["fs-numero-do-pedido"],
  },
  {
    id: "fs-maquina-de-estados",
    term: "Máquina de estados",
    definition:
      "Lista das situações de um registro e das passagens permitidas entre elas. Na `cobranca`, cada passagem é um `UPDATE` que cita os estados de origem aceitos; com zero linhas, leia o estado: se já é o destino, alguém passou antes, e se é outro, investigue.",
    topicIds: ["fs-cobrar-em-ambiente-de-teste"],
    seeAlso: ["fs-conferencia-das-duas-listas"],
  },
  {
    id: "fs-marca-de-apagado",
    term: "Marca de apagado",
    expansion: "soft delete",
    definition:
      "Coluna como `apagado_em`, que tira a linha das telas sem removê-la. Custa uma condição em toda consulta e ainda pede uma limpeza por prazo: esconder não é eliminar.",
    topicIds: ["fs-apagar-arquivar-desfazer"],
    seeAlso: ["fs-desfazer", "fs-indice-unico-parcial"],
  },
  {
    id: "fs-marca-de-cache",
    term: "Marca de cache",
    expansion: "cache tag",
    definition:
      "Nome que liga uma cópia guardada às gravações que a tornam velha, como a lista de máquinas de um prédio. Sai de uma função só: um espaço a mais em um dos lados e a invalidação não acha nada, sem erro.",
    topicIds: ["fs-invalidar-ao-gravar"],
    seeAlso: ["fs-invalidacao"],
  },
  {
    id: "fs-migracao",
    term: "Migração",
    definition:
      "Arquivo SQL numerado que muda o banco no mesmo commit do código que precisa dele. O que já rodou em outro computador não se edita: conserta-se com a próxima.",
    topicIds: ["fs-migracao-junto-do-codigo"],
    seeAlso: ["fs-expandir-migrar-encolher", "fs-dados-de-exemplo"],
  },
  {
    id: "fs-modo-reduzido",
    term: "Modo reduzido",
    definition:
      "O que a tela faz quando um serviço de fora falha: esconder o enfeite, mostrar a informação com a hora da última consulta ou pôr a ação na fila. Escolhe-se antes, por serviço, e nunca se mostra zero no lugar de “não sei”.",
    topicIds: ["fs-servico-de-fora"],
    seeAlso: ["fs-prazo-da-chamada"],
  },
  {
    id: "fs-mudanca-paralela",
    term: "Mudança paralela",
    expansion: "parallel change",
    definition:
      "Troca do contrato em três passos: aceitar e devolver o nome velho e o novo, passar as telas para o novo e tirar o velho quando o registro mostrar que ninguém o usa.",
    topicIds: ["fs-mudar-o-contrato"],
    seeAlso: ["fs-expandir-migrar-encolher", "fs-sunset"],
  },
  {
    id: "fs-n-mais-um",
    term: "N+1",
    definition:
      "Uma consulta para a lista e mais uma para cada item dela. Não aparece como consulta lenta, porque cada uma é rápida; aparece na contagem de consultas por tela.",
    topicIds: ["fs-consulta-que-monta-a-tela", "fs-tela-lenta"],
    seeAlso: ["fs-left-join", "fs-explain"],
  },
  {
    id: "fs-next-public",
    term: "NEXT_PUBLIC_",
    definition:
      "Começo de nome que manda o Next.js escrever o valor da variável dentro do JavaScript, durante a construção. Qualquer visitante lê, e mudar a variável depois não muda o que já foi construído.",
    topicIds: ["fs-configuracao-e-segredo", "fs-onde-cada-parte-roda"],
    seeAlso: ["fs-segredo"],
  },
  {
    id: "fs-numero-do-pedido",
    term: "Número do pedido",
    definition:
      "Valor sorteado na entrada do servidor que aparece na resposta, em cada linha do registro, no banco e na tarefa criada. A tela mostra os oito primeiros caracteres, e o bilhete da pessoa vira busca exata.",
    topicIds: ["fs-um-numero-do-clique-ao-sql", "fs-erro-que-a-tela-entende"],
    seeAlso: ["fs-registro-estruturado", "fs-asynclocalstorage"],
  },
  {
    id: "fs-openapi",
    term: "OpenAPI",
    definition:
      "Formato aberto que descreve endereços, formatos e respostas de uma API num arquivo que programas leem. Documente também as recusas: contrato só com 200 promete que nada dá errado.",
    topicIds: ["fs-contrato-escrito"],
    seeAlso: ["fs-cliente-gerado", "fs-contrato"],
  },
  {
    id: "fs-openid-connect",
    term: "OpenID Connect",
    definition:
      "Camada sobre o OAuth que devolve quem é a pessoa, e não só uma autorização. O seu servidor troca um código curto pela identidade, e a senha do provedor nunca passa por você.",
    topicIds: ["fs-entrar-com-conta-de-fora"],
    seeAlso: ["fs-state", "fs-pkce", "fs-conta-externa"],
  },
  {
    id: "fs-origem",
    term: "Origem",
    definition:
      "Conjunto de protocolo, domínio e porta de onde veio a página. Compare por igualdade exata com a da configuração: `https://lavanderia.exemplo.mal.exemplo` começa igual à sua.",
    topicIds: ["fs-ataque-na-costura", "fs-sala-nos-dois-sentidos"],
    seeAlso: ["fs-csrf", "fs-cors"],
  },
  {
    id: "fs-orm",
    term: "ORM",
    expansion: "Object-Relational Mapping",
    definition:
      "Biblioteca que trata linhas como objetos e decide os comandos por você. Confortável no cadastro; em relatório e tela cheia, confira quantos comandos saíram e tenha à mão o SQL com parâmetro.",
    topicIds: ["fs-tipo-que-sai-do-banco"],
    seeAlso: ["fs-construtor-de-consulta", "fs-n-mais-um"],
  },
  {
    id: "fs-pagina-por-marca",
    term: "Página por marca",
    expansion: "cursor",
    definition:
      "Paginação que leva a última linha vista em vez do número da página, com custo constante e sem repetir item quando a lista cresce. Em troca, só anda para o lado.",
    topicIds: ["fs-lista-no-endereco"],
    seeAlso: ["fs-filtro-no-endereco", "fs-indice"],
  },
  {
    id: "fs-papel",
    term: "Papel",
    definition:
      "O que a pessoa é dentro de um prédio: morador, zelador ou síndico. Mora no vínculo, e não na pessoa, e é lido do banco na hora da ação, porque pode ter mudado com a tela aberta.",
    topicIds: ["fs-varios-clientes-um-banco", "fs-permissao-na-fatia-inteira"],
    seeAlso: ["fs-vinculo", "fs-permissao"],
  },
  {
    id: "fs-parametro",
    term: "Parâmetro",
    definition:
      "Lugar reservado no comando SQL, `$1` no PostgreSQL e `?` no SQLite, preenchido com um valor que viaja separado. Por isso o apartamento `O'Neill` é gravado certo e não vira comando.",
    topicIds: ["fs-guardar-em-tabela"],
    seeAlso: ["fs-injecao-de-sql"],
  },
  {
    id: "fs-permissao",
    term: "Permissão",
    definition:
      "Resposta a uma pergunta de três partes: quem, o quê, em qual registro. O botão a usa para se mostrar, a ação para decidir e a consulta para filtrar, todas a partir da mesma função.",
    topicIds: ["fs-permissao-na-fatia-inteira"],
    seeAlso: ["fs-papel", "fs-tabela-de-permissoes", "fs-seguranca-por-linha"],
  },
  {
    id: "fs-pkce",
    term: "PKCE",
    expansion: "Proof Key for Code Exchange",
    definition:
      "Segredo sorteado a cada tentativa de login: vai resumido na ida e aberto só na troca do código. Quem roubar o código no caminho não tem o segredo e não consegue usá-lo.",
    topicIds: ["fs-entrar-com-conta-de-fora"],
    seeAlso: ["fs-state", "fs-openid-connect"],
  },
  {
    id: "fs-ponto-de-emenda",
    term: "Ponto de emenda",
    expansion: "seam",
    definition:
      "Lugar único por onde todos pedem uma coisa ao sistema, criado antes de trocar o que há por dentro. Sem ele, a troca fica espalhada e nenhuma parte pode virar sozinha.",
    topicIds: ["fs-trocar-por-dentro"],
    seeAlso: ["fs-chave-de-funcionalidade"],
  },
  {
    id: "fs-pool",
    term: "Pool",
    definition:
      "Grupo de conexões abertas com o banco que o programa empresta a cada pedido. No `pg` o padrão é 10 por processo, e o PostgreSQL aceita 100 no total: a conta inclui cópias, trabalhador e migração.",
    topicIds: ["fs-tipo-que-sai-do-banco", "fs-onde-cada-peca-mora"],
    seeAlso: ["fs-transacao"],
  },
  {
    id: "fs-porta-da-pasta",
    term: "Porta da pasta",
    definition:
      "Arquivo de entrada que diz o que as outras partes podem usar de uma funcionalidade, como `reservar` e `cancelar`. O resto é assunto interno, e quem segura a regra é o lint, não o combinado.",
    topicIds: ["fs-pasta-por-funcionalidade"],
    seeAlso: ["fs-camada-de-acesso-a-dados", "fs-ponto-de-emenda"],
  },
  {
    id: "fs-prazo-da-chamada",
    term: "Prazo da chamada",
    expansion: "timeout",
    definition:
      "Tempo máximo de espera por um serviço de fora, com `AbortSignal.timeout`. Vencer o prazo não diz se o outro lado fez: por isso a gravação só se repete com uma chave que ele reconheça.",
    topicIds: ["fs-servico-de-fora"],
    seeAlso: ["fs-modo-reduzido", "fs-espera-sorteada"],
  },
  {
    id: "fs-previa",
    term: "Prévia por pull request",
    definition:
      "O produto inteiro num endereço temporário, com banco próprio e dado inventado, criado para uma mudança e apagado com ela. Copiar o banco do ar para lá exporia os moradores.",
    topicIds: ["fs-da-mudanca-ao-ar"],
    seeAlso: ["fs-imagem", "fs-dados-de-exemplo"],
  },
  {
    id: "fs-proxy-de-entrada",
    term: "Proxy de entrada",
    definition:
      "Programa que recebe a conexão de fora, cuida do HTTPS e repassa à aplicação. É ele quem diz o endereço verdadeiro de quem pediu, e é nele que um evento em mão única pode ficar represado.",
    topicIds: ["fs-onde-cada-peca-mora", "fs-servidor-que-avisa"],
    seeAlso: ["fs-limite-de-uso"],
  },
  {
    id: "fs-rascunho",
    term: "Rascunho",
    definition:
      "Resposta pela metade guardada em tabela própria, com prazo e dono, para a pessoa retomar em outro aparelho. Fora da tabela definitiva, nenhuma contagem precisa lembrar de excluí-lo.",
    topicIds: ["fs-rascunho-e-etapas"],
    seeAlso: ["fs-esquema"],
  },
  {
    id: "fs-rastro",
    term: "Rastro",
    definition:
      "Arquivo do Playwright com cada passo do teste, a tela, a rede e o console. Responde por que o fluxo falhou na esteira, e leva cookies dentro, então fica guardado por poucos dias.",
    topicIds: ["fs-fluxo-no-navegador"],
    seeAlso: ["fs-teste-intermitente", "fs-teste-de-fluxo"],
  },
  {
    id: "fs-redirecionamento-303",
    term: "Redirecionamento 303",
    definition:
      "Resposta que manda o navegador buscar outra página com `GET` depois de gravar. Recarregar passa a repetir a leitura, e não o envio.",
    topicIds: ["fs-formulario-de-ponta-a-ponta", "fs-pedido-bem-desenhado"],
    seeAlso: ["fs-chave-da-intencao"],
  },
  {
    id: "fs-registro-estruturado",
    term: "Registro estruturado",
    expansion: "log",
    definition:
      "Uma linha de JSON por acontecimento, com nome fixo, hora em UTC e número do pedido. Dá para contar e filtrar; senha, cookie e texto livre da pessoa ficam de fora.",
    topicIds: ["fs-um-numero-do-clique-ao-sql"],
    seeAlso: ["fs-numero-do-pedido"],
  },
  {
    id: "fs-relato-da-falha",
    term: "Relato da falha",
    expansion: "post-mortem",
    definition:
      "Texto curto depois do incidente: linha do tempo, quem foi atingido, o que confundiu e até três mudanças com dono e data. Descreve o que o sistema permitiu, e não quem errou.",
    topicIds: ["fs-rotina-de-poucas-maos"],
    seeAlso: ["fs-roteiro-de-falha"],
  },
  {
    id: "fs-restricao",
    term: "Restrição",
    definition:
      "Regra que o próprio banco verifica em cada gravação, venha ela da tela, da tarefa ou do conserto feito à mão. Com nome próprio, como `reserva_sem_cruzar`, a recusa pode virar uma frase para a pessoa.",
    topicIds: ["fs-regra-que-o-banco-segura"],
    seeAlso: ["fs-exclude", "fs-chave-estrangeira", "fs-indice-unico-parcial"],
  },
  {
    id: "fs-rfc-3339",
    term: "RFC 3339",
    definition:
      "Forma de escrever um instante com a diferença para o UTC: `2027-03-20T14:00:00-03:00`. Sem o final, cada lado lê no próprio fuso. Dia de calendário viaja só como `AAAA-MM-DD`.",
    topicIds: ["fs-dado-que-viaja"],
    seeAlso: ["fs-fuso"],
  },
  {
    id: "fs-risco-aceito",
    term: "Risco aceito",
    definition:
      "Item da revisão que não será corrigido agora, com o que pode acontecer, o motivo, quem aceitou e a data de olhar de novo. Sem esses quatro campos é esquecimento.",
    topicIds: ["fs-revisao-de-seguranca"],
    seeAlso: ["fs-asvs"],
  },
  {
    id: "fs-rota-http",
    term: "Rota HTTP",
    definition:
      "Endereço e método que você promete manter e que qualquer programa consegue chamar. É a costura escolhida quando há aplicativo, parceiro ou webhook do outro lado.",
    topicIds: ["fs-escolher-a-costura"],
    seeAlso: ["fs-funcao-no-servidor", "fs-contrato"],
  },
  {
    id: "fs-roteiro-de-falha",
    term: "Roteiro de falha",
    expansion: "runbook",
    definition:
      "Meia página para uma falha provável: como reconhecer, o primeiro comando que não piora nada, como confirmar que passou e quando chamar alguém.",
    topicIds: ["fs-rotina-de-poucas-maos"],
    seeAlso: ["fs-relato-da-falha"],
  },
  {
    id: "fs-segredo",
    term: "Segredo",
    definition:
      "Valor que dá poder a quem o tem: endereço do banco com credencial, chave de e-mail, segredo de webhook. Se vazou, primeiro troque e depois limpe o histórico, porque apagar o commit não recolhe a cópia que alguém baixou.",
    topicIds: ["fs-configuracao-e-segredo"],
    seeAlso: ["fs-next-public"],
  },
  {
    id: "fs-seguranca-por-linha",
    term: "Segurança por linha",
    expansion: "Row Level Security, RLS",
    definition:
      "Política do PostgreSQL que esconde as linhas dos outros prédios mesmo quando a consulta esquece o filtro. O dono da tabela e o superusuário passam por cima dela, então teste com o usuário da aplicação.",
    topicIds: ["fs-varios-clientes-um-banco", "fs-provar-quem-nao-pode"],
    seeAlso: ["fs-vinculo", "fs-permissao"],
  },
  {
    id: "fs-service-worker",
    term: "Service worker",
    definition:
      "Código que fica entre a página e a rede e responde quando ela não vem. O novo espera as abas do antigo fecharem, então por algum tempo há tela de ontem falando com o servidor de hoje.",
    topicIds: ["fs-rede-que-cai"],
    seeAlso: ["fs-aba-antiga", "fs-chave-da-intencao"],
  },
  {
    id: "fs-sessao",
    term: "Sessão",
    definition:
      "Linha no banco que liga um número sorteado a uma pessoa, com dois prazos: parada e idade máxima. O navegador só apresenta o número; sair é apagar a linha, e não apenas o cookie.",
    topicIds: ["fs-sessao-por-dentro", "fs-sair-exportar-e-excluir"],
    seeAlso: ["fs-cookie", "fs-jwt"],
  },
  {
    id: "fs-skip-locked",
    term: "SKIP LOCKED",
    definition:
      "Trecho do `SELECT … FOR UPDATE` que pula as linhas já presas por outro trabalhador. É o que permite usar uma tabela como fila sem que dois peguem a mesma tarefa.",
    topicIds: ["fs-trabalho-fora-do-clique"],
    seeAlso: ["fs-fila", "fs-trabalhador"],
  },
  {
    id: "fs-spf",
    term: "SPF",
    expansion: "Sender Policy Framework",
    definition:
      "Lista, no DNS, de quem pode enviar e-mail pelo domínio. Sozinha ela não cobre o endereço que a pessoa vê; por isso anda com DKIM e DMARC.",
    topicIds: ["fs-email-do-produto"],
    seeAlso: ["fs-dkim", "fs-dmarc"],
  },
  {
    id: "fs-ssrf",
    term: "SSRF",
    expansion: "Server-Side Request Forgery",
    definition:
      "Ataque em que alguém digita um endereço e faz o seu servidor buscá-lo, alcançando a rede interna que só ele enxerga. O melhor remédio é não aceitar endereço vindo da pessoa.",
    topicIds: ["fs-servico-de-fora"],
    seeAlso: ["fs-prazo-da-chamada"],
  },
  {
    id: "fs-state",
    term: "state",
    definition:
      "Valor sorteado que sai com a pessoa rumo ao provedor de login e precisa voltar igual. Amarra a volta ao navegador que saiu; o cookie que o guarda usa `SameSite=Lax`, porque a volta vem de outro site.",
    topicIds: ["fs-entrar-com-conta-de-fora"],
    seeAlso: ["fs-pkce", "fs-openid-connect"],
  },
  {
    id: "fs-sunset",
    term: "Sunset",
    definition:
      "Cabeçalho que anuncia a data em que um endereço pode parar de responder; `Deprecation` diz desde quando ele não é recomendado. São avisos: nada desliga sozinho.",
    topicIds: ["fs-mudar-o-contrato", "fs-segundo-cliente"],
    seeAlso: ["fs-mudanca-paralela"],
  },
  {
    id: "fs-tabela-de-permissoes",
    term: "Tabela de permissões",
    definition:
      "Uma linha por ação, uma coluna por papel e a resposta esperada em cada célula: `sim`, `403` ou `404`. Lida por quem decide o produto e transformada em teste por quem programa.",
    topicIds: ["fs-provar-quem-nao-pode"],
    seeAlso: ["fs-permissao", "fs-papel"],
  },
  {
    id: "fs-tela-otimista",
    term: "Tela otimista",
    expansion: "optimistic UI",
    definition:
      "Tela que mostra o resultado antes de o servidor confirmar. Serve ao que raramente é recusado e se desfaz sem dano; disputa de vaga, pagamento e convite não se adiantam.",
    topicIds: ["fs-mostrar-antes-de-confirmar"],
    seeAlso: ["fs-chave-da-intencao"],
  },
  {
    id: "fs-teste-de-fluxo",
    term: "Teste de fluxo",
    expansion: "end-to-end",
    definition:
      "Teste que usa o produto pelo navegador, como a pessoa usaria. Fica para os poucos caminhos cuja parada custa uma noite; variação de campo e de papel já foi provada na ação com banco.",
    topicIds: ["fs-fluxo-no-navegador", "fs-qual-teste-para-qual-medo"],
    seeAlso: ["fs-rastro", "fs-teste-intermitente"],
  },
  {
    id: "fs-teste-intermitente",
    term: "Teste intermitente",
    expansion: "flaky",
    definition:
      "Teste que passa e falha sem o código mudar. Os suspeitos são quatro: relógio, ordem, espera e dado dividido. Repetir até ficar verde esconde a corrida que talvez exista no produto.",
    topicIds: ["fs-fluxo-no-navegador"],
    seeAlso: ["fs-rastro", "fs-corrida"],
  },
  {
    id: "fs-teto-de-gasto",
    term: "Teto de gasto",
    definition:
      "Limite do que o produto inteiro pode consumir no dia, além do limite por pessoa. É o que segura a conta quando o abuso vem de mil contas novas; ao bater nele, só aquela função desliga.",
    topicIds: ["fs-abuso-e-limite", "fs-onde-cada-peca-mora"],
    seeAlso: ["fs-limite-de-uso"],
  },
  {
    id: "fs-trabalhador",
    term: "Trabalhador",
    expansion: "worker",
    definition:
      "Processo que fica de pé, tira tarefas da fila e as cumpre fora do clique. Usa a mesma imagem da página, com outro comando, e ao receber `SIGTERM` termina a tarefa atual antes de sair.",
    topicIds: ["fs-trabalho-fora-do-clique", "fs-empacotar-o-conjunto"],
    seeAlso: ["fs-fila", "fs-skip-locked"],
  },
  {
    id: "fs-transacao",
    term: "Transação",
    definition:
      "Comandos que valem todos ou nenhum. Vive numa conexão só, e não inclui nada de fora: e-mail e cobrança não voltam com o `ROLLBACK`.",
    topicIds: ["fs-uma-acao-uma-transacao"],
    seeAlso: ["fs-corrida", "fs-pool", "fs-fila"],
  },
  {
    id: "fs-tstzrange",
    term: "tstzrange",
    definition:
      "Tipo do PostgreSQL que guarda um período inteiro numa coluna. Escrito como `[início, fim)`, inclui o começo e exclui o fim, e 8 às 9 convive com 9 às 10.",
    topicIds: ["fs-regra-que-o-banco-segura"],
    seeAlso: ["fs-exclude", "fs-fuso"],
  },
  {
    id: "fs-unknown",
    term: "unknown",
    definition:
      "Tipo do TypeScript para o que chegou de fora e ainda não foi conferido. Obriga a verificar antes de usar, ao contrário do `any`, que desliga a conferência.",
    topicIds: ["fs-tipos-nos-dois-lados"],
    seeAlso: ["fs-esquema"],
  },
  {
    id: "fs-use-client",
    term: "use client",
    definition:
      "Marca no topo do arquivo que põe aquele componente, e tudo que ele importa, no pacote do navegador. Vai na folha que reage ao toque; o que passa para ele fica legível no código da página.",
    topicIds: ["fs-onde-cada-parte-roda"],
    seeAlso: ["fs-componente", "fs-camada-de-acesso-a-dados"],
  },
  {
    id: "fs-uuid",
    term: "UUID",
    definition:
      "Identificador sorteado que não conta quantas reservas existem nem convida a tentar o número vizinho. Dificulta o palpite e não substitui a conferência de quem pode ver.",
    topicIds: ["fs-da-tela-as-tabelas", "fs-ataque-na-costura"],
    seeAlso: ["fs-permissao"],
  },
  {
    id: "fs-validade-do-dado",
    term: "Validade do dado",
    expansion: "staleTime",
    definition:
      "No TanStack Query, por quanto tempo a cópia na tela é considerada nova. O padrão é zero, então cada componente que aparece dispara uma busca; escolha um valor por dado.",
    topicIds: ["fs-dado-vivo-na-tela"],
    seeAlso: ["fs-cache", "fs-invalidacao"],
  },
  {
    id: "fs-vinculo",
    term: "Vínculo",
    definition:
      "Linha que diz qual pessoa está em qual prédio e com qual papel. O endereço com o nome do prédio é uma escolha de quem pede; a prova é o vínculo, conferido em todo pedido.",
    topicIds: ["fs-varios-clientes-um-banco"],
    seeAlso: ["fs-papel", "fs-convite", "fs-seguranca-por-linha"],
  },
  {
    id: "fs-webhook",
    term: "Webhook",
    definition:
      "Pedido que um serviço de fora faz ao seu servidor para contar que algo mudou. Chega repetido, fora de ordem ou não chega: confira a assinatura, grave o aviso e a tarefa que vai tratá-lo na mesma transação, responda 200 e busque o estado atual no provedor.",
    topicIds: ["fs-webhook-que-chega"],
    seeAlso: ["fs-corpo-cru", "fs-conferencia-das-duas-listas"],
  },
  {
    id: "fs-websocket",
    term: "WebSocket",
    definition:
      "Conexão que fica aberta nos dois sentidos, para conversa ou posição que muda várias vezes por segundo. As regras de CORS não valem nela: compare a origem, troque o cookie pela pessoa antes de aceitar e confira de novo a cada poucos minutos, porque a conexão dura mais que o direito.",
    topicIds: ["fs-sala-nos-dois-sentidos"],
    seeAlso: ["fs-eventos-em-mao-unica", "fs-origem"],
  },
  {
    id: "fs-zod",
    term: "Zod",
    definition:
      'Biblioteca de esquema usada nos exemplos: `safeParse` confere sem lançar erro e `z.infer` tira o tipo da regra. Cuidado com `z.coerce`: texto vazio vira 0 e `"false"` vira verdadeiro.',
    topicIds: ["fs-esquema-na-porta", "fs-configuracao-e-segredo"],
    seeAlso: ["fs-esquema"],
  },
];
