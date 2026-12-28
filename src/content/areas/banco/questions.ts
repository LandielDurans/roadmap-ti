import type { InterviewQuestion } from "@/domain/content";

// Primeiro parágrafo: o que se fala em um minuto. Segundo: o que se mostra se pedirem mais.
// O caso da cooperativa de mel e todos os números são inventados.
export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------------------ bd-sql-na-ponta
  {
    id: "bd-q-relatorio-sem-quem-nao-entregou",
    category: "bd-sql-na-ponta",
    level: "junior",
    question:
      "O relatório de março precisa listar todos os apicultores, mas quem não entregou nada no mês sumiu. A consulta usa `LEFT JOIN`. O que aconteceu?",
    answer: [
      "Provavelmente o filtro de data está no `WHERE`. A junção à esquerda cria a linha com as colunas da entrega vazias, e o `WHERE` reprova essa linha, porque vazio não passa em comparação. A junção passa a se comportar como a comum. A condição da entrega vai para o `ON`.",
      "Na mesma consulta confiro a contagem: `count(e.id)` dá zero para quem não entregou, e `count(*)` daria um. Depois provo com um caso plantado, um apicultor sem entrega, que precisa aparecer com zero.",
    ],
    followUps: [
      "Como listar só quem não entregou nada no mês?",
      "E se a soma dos quilos de quem não entregou vier vazia em vez de zero?",
    ],
    topicIds: ["bd-juntar-tabelas", "bd-resumir-em-grupos"],
  },
  {
    id: "bd-q-total-dobrou-depois-da-juncao",
    category: "bd-sql-na-ponta",
    level: "junior",
    question:
      "Você acrescentou a tabela de apiários a um relatório de entregas e os quilos de um apicultor dobraram. Como explica e como conserta?",
    answer: [
      "A junção multiplica: três entregas e dois apiários da mesma pessoa viram seis linhas, e cada entrega entra duas vezes na soma. Conto as linhas antes e depois de cada junção para achar o passo em que o número subiu.",
      "O conserto é resumir cada lista no próprio grão, uma linha por apicultor, e juntar os resumos. `sum(DISTINCT quilos)` não serve: duas entregas legítimas de mesmo peso contariam uma vez.",
    ],
    followUps: ["Que conferência teria pego isso antes de o relatório sair?"],
    topicIds: ["bd-juntar-tabelas", "bd-resumir-em-grupos", "bd-conferir-a-consulta"],
  },
  {
    id: "bd-q-not-in-devolveu-nada",
    category: "bd-sql-na-ponta",
    level: "junior",
    question:
      "A consulta `WHERE id NOT IN (SELECT apicultor_id FROM entrega)` devolve zero linhas, mas você sabe que há apicultor sem entrega. Por quê?",
    answer: [
      "Existe ao menos uma entrega com `apicultor_id` vazio. `NOT IN` contra uma lista com vazio nunca dá verdadeiro: o desconhecido poderia ser justamente aquele número, e o banco não afirma o que não sabe.",
      "Reescrevo com `NOT EXISTS`, ligando a subconsulta à linha de fora, que diz a intenção e não tropeça no vazio. Também pergunto se a coluna deveria aceitar vazio: se toda entrega tem dono, a regra vai para o esquema.",
    ],
    followUps: ["Como `EXCEPT` trata os vazios, comparado com `=`?"],
    topicIds: ["bd-perguntar-em-etapas", "bd-comparacoes-que-enganam"],
  },
  {
    id: "bd-q-duas-maiores-de-cada",
    category: "bd-sql-na-ponta",
    level: "pleno",
    question:
      "Peça comum de quadro: as duas maiores entregas de cada apicultor. Como você escreve, e o que pergunta antes?",
    answer: [
      "Pergunto o que fazer com empate, porque isso escolhe a função. Para exatamente duas linhas, `row_number() OVER (PARTITION BY apicultor_id ORDER BY quilos DESC, id)` numa etapa `WITH` e `n <= 2` na seguinte. Para incluir todos os empatados, `rank` ou `dense_rank`, e digo que o resultado pode passar de duas linhas.",
      "Explico por que não cabe no `WHERE`: a janela é calculada depois do filtro e do agrupamento. Quando há poucos apicultores e muitas entregas, `CROSS JOIN LATERAL` com `LIMIT 2` e um índice por apicultor é a alternativa que meço.",
    ],
    followUps: [
      "Sem o desempate por `id`, o que pode mudar entre duas execuções?",
      "Onde ficam os vazios de `quilos` numa ordem decrescente?",
    ],
    topicIds: ["bd-janelas-vizinhas"],
  },
  {
    id: "bd-q-carga-rodou-duas-vezes",
    category: "bd-sql-na-ponta",
    level: "pleno",
    question:
      "A carga noturna de tambores rodou duas vezes e o estoque dobrou. Como você refaz a carga para que repetir não mude nada?",
    answer: [
      "Carrego o arquivo numa tabela de passagem só de texto, separo o que não converte e gravo com `INSERT … ON CONFLICT (entreposto, safra, numero) DO UPDATE`. A chave única do que se vê é o que torna a repetição inofensiva; só o `id` gerado não barra nada.",
      "Acrescento `WHERE tambor.quilos IS DISTINCT FROM excluded.quilos` para não regravar o igual, e testo: rodo, anoto contagem e soma, rodo de novo e comparo. Se o arquivo puder trazer a mesma chave duas vezes, escolho antes qual vale.",
    ],
    followUps: [
      "Quando `MERGE` seria a escolha, e o que ele não garante sob concorrência?",
      "Como apagar o que sumiu da origem sem apagar o que o arquivo não cobre?",
    ],
    topicIds: ["bd-gravar-em-conjunto", "bd-chave-e-identidade"],
  },

  // ------------------------------------------------------------ bd-modelagem
  {
    id: "bd-q-tabela-para-comentar",
    category: "bd-modelagem",
    level: "junior",
    question:
      "Comente esta tabela: `ficha(entrega, apicultor, nome, municipio, entreposto, quilos)`, com as linhas `(1, 1, Zefa, Picos, Picos, 42.5)`, `(3, 1, Zefa, Picos, Picos, 18)` e `(4, 3, Maria Alves, Picos, Picos, 25)`. O que pode dar errado?",
    answer: [
      "Nome e município dependem do apicultor, não da entrega, e se repetem a cada linha. Isso permite corrigir pela metade, não deixa cadastrar quem ainda não entregou e apaga a pessoa junto com a única entrega dela. Separo em `apicultor` e `entrega`, ligadas pelo identificador.",
      "Antes de separar confirmo a dependência com quem conhece o trabalho: os dados de hoje só podem desmentir, não provar. E separo pelo número, nunca pelo nome, porque há duas Maria Alves. Provo a volta com `EXCEPT` nos dois sentidos e contagens.",
    ],
    followUps: [
      "A coluna `entreposto` depende do apicultor ou da entrega? Que pergunta você faz?",
      "O preço pago por quilo, repetido em várias entregas, seria o mesmo problema?",
    ],
    topicIds: ["bd-dependencia-e-forma-normal"],
  },
  {
    id: "bd-q-modele-o-tambor",
    category: "bd-modelagem",
    level: "junior",
    question:
      "A numeração pintada no tambor recomeça a cada safra e cada entreposto numera por conta própria. Como fica a chave?",
    answer: [
      "Separo duas perguntas. Como o banco aponta para a linha: um `id` gerado, que não muda nem se o número for repintado. Como sabemos que é o mesmo tambor: `UNIQUE (entreposto, safra, numero)`, com as três colunas obrigatórias.",
      "Só com o `id`, o mesmo tambor entra duas vezes e é contado em dobro. E quem anota um movimento precisa referenciar o `id` ou as três colunas, porque o número sozinho aponta para vários.",
    ],
    followUps: ["Em que caso um UUID valeria mais que um número sequencial aqui?"],
    topicIds: ["bd-chave-e-identidade"],
  },
  {
    id: "bd-q-preco-que-mudou",
    category: "bd-modelagem",
    level: "pleno",
    question:
      "A cooperativa reajusta o preço por florada várias vezes na safra e às vezes corrige um reajuste depois de pago. O que você pergunta e o que desenha?",
    answer: [
      "Pergunto quais das três perguntas o negócio faz: quanto é, quanto era em tal dia e o que se sabia quando pagou. Para as duas primeiras, período `daterange` com fim excluído e `PRIMARY KEY (florada, vale WITHOUT OVERLAPS)`. Se basta saber o que foi pago, copio o preço para a entrega.",
      "Para a correção retroativa acrescento `sabido tstzrange` e troco a chave por uma exclusão com as três colunas; corrigir é encerrar o que se sabia e inserir a versão certa, sem apagar. A restrição impede sobreposição, não buraco, então rodo uma consulta que acha trechos sem preço.",
    ],
    followUps: [
      "Por que o fim do período fica fora do intervalo?",
      "Como juntar cada entrega ao preço do dia e conferir que achou exatamente um?",
    ],
    topicIds: ["bd-valor-com-prazo"],
  },
  {
    id: "bd-q-check-que-deixa-passar",
    category: "bd-modelagem",
    level: "pleno",
    question:
      "A tabela tem `CHECK (quilos > 0)` e `UNIQUE (lote_id, tipo, numero)`, e mesmo assim há peso vazio e laudo repetido. Como?",
    answer: [
      "`CHECK` recusa só o que dá falso, e comparar vazio com zero não dá falso. `UNIQUE`, por padrão, não considera dois vazios iguais, então linhas com `numero` vazio convivem. Se o valor é obrigatório, `NOT NULL`; se dois vazios devem colidir, `UNIQUE NULLS NOT DISTINCT`.",
      "Antes de criar as regras numa tabela com dado, listo as linhas que violam e decido com o dono o que fazer com elas. Depois guardo um arquivo de gravações erradas que precisam ser recusadas e rodo junto de cada mudança de esquema.",
    ],
    followUps: [
      "Como acrescentar essa restrição numa tabela grande sem parar as gravações?",
      "“As partes dos cuidadores somam 100” cabe num `CHECK`?",
    ],
    topicIds: ["bd-regra-no-esquema"],
  },
  {
    id: "bd-q-campos-que-variam",
    category: "bd-modelagem",
    level: "pleno",
    question:
      "Há três tipos de laudo, cada um com campos próprios, e propõem uma tabela `(laudo_id, nome, valor)`. Você aprova?",
    answer: [
      "Não para o que é conferido ou somado: essa forma perde tipo, obrigatoriedade e nome certo, e um nome digitado errado devolve vazio sem erro. Com três tipos conhecidos, comparo uma tabela com colunas opcionais e `CHECK`, uma comum com específicas, e colunas para o comum mais `jsonb` para o que varia.",
      "Decido pelas perguntas que cruzam os tipos e pelas regras que o banco precisa impor, e escrevo o que descartei. A tabela de atributo e valor fica para campos que o próprio usuário inventa e o sistema só exibe.",
    ],
    followUps: ["Quando um campo do `jsonb` merece virar coluna, e como se faz a passagem?"],
    topicIds: ["bd-parecidos-mas-diferentes", "bd-json-na-tabela"],
  },

  // ------------------------------------------------------------ bd-armazenamento
  {
    id: "bd-q-apagou-e-o-disco-nao-baixou",
    category: "bd-armazenamento",
    level: "junior",
    question:
      "Apagaram 90% de uma tabela, rodaram `VACUUM` e o espaço em disco não voltou. O que você responde?",
    answer: [
      "É o esperado. `DELETE` só marca as versões, e o `VACUUM` comum libera o espaço para reuso dentro da própria tabela. Ao sistema costuma voltar apenas o trecho vazio no fim do arquivo. As próximas inserções ocupam os buracos.",
      "Meço antes de agir, com `pgstattuple`. Se o espaço livre é grande e não vai voltar a encher, reescrevo com `REPACK (CONCURRENTLY)` (desde a 19), que pede espaço temporário e chave primária, e que uma transação com foto antiga pode ver vazia depois da troca.",
    ],
    followUps: [
      "Que diferença haveria se fosse um `TRUNCATE`?",
      "Por que não agendar `VACUUM FULL` toda semana?",
    ],
    topicIds: ["bd-faxina-e-inchaco"],
  },
  {
    id: "bd-q-versoes-que-nao-saem",
    category: "bd-armazenamento",
    level: "pleno",
    question:
      "A tabela de estoque incha toda tarde e o `VACUUM VERBOSE` diz que há milhares de versões mortas que ainda não podem sair. Onde você olha?",
    answer: [
      "Procuro quem guarda a foto mais antiga: transação longa ou parada em `pg_stat_activity` (`backend_xmin` ou `backend_xid`), transação preparada em `pg_prepared_xacts`, ponto de replicação sem consumidor em `pg_replication_slots` e réplica que avisa o que está lendo.",
      "Enquanto essa foto existir, repetir o `VACUUM` não muda o resultado. Encerrada a causa, confiro que as mortas saíram e trato a origem: limite para sessão parada em transação e alarme pela idade da transação.",
    ],
    followUps: ["Por que uma sessão que não está fazendo nada consegue segurar a faxina?"],
    topicIds: ["bd-faxina-e-inchaco", "bd-versoes-da-linha"],
  },
  {
    id: "bd-q-luz-caiu-depois-do-commit",
    category: "bd-armazenamento",
    level: "junior",
    question:
      "A energia caiu um segundo depois de o `COMMIT` responder, e a página da tabela ainda não tinha ido para o disco. A linha se perdeu?",
    answer: [
      "Com a configuração padrão e um armazenamento que não mente, não. O registro de escrita da transação já tinha sido forçado para o disco antes da resposta, e na subida o servidor refaz as mudanças a partir do último ponto de controle.",
      "As exceções eu digo em voz alta: `synchronous_commit = off` pode perder as últimas transações confirmadas, sem corromper o banco; `fsync = off`, ou um disco que confirma o que ainda está em memória, pode corromper.",
    ],
    followUps: [
      "Por que a primeira mudança numa página depois do ponto de controle gera mais registro?",
    ],
    topicIds: ["bd-registro-de-escrita"],
  },
  {
    id: "bd-q-quanto-vai-ocupar",
    category: "bd-armazenamento",
    level: "pleno",
    question:
      "Pedem uma estimativa de disco para cinco anos de leituras das balanças. Como você chega a um número defensável?",
    answer: [
      "Estimo os bytes por linha (cabeçalho, colunas com o alinhamento e o ponteiro), divido a página de 8 kB por isso e multiplico pelo volume. Depois somo índices, registro de escrita, folga de versões mortas, réplica e cópias, porque a tabela sozinha é uma parte da conta.",
      "Então meço com uma amostra gerada, do mesmo formato do dado real, usando `pg_total_relation_size`, e apresento previsto e medido lado a lado, com as suposições. Se há texto grande, a compressão do TOAST só se descobre medindo.",
    ],
    followUps: ["Por que trocar a ordem das colunas pode mudar o total?"],
    topicIds: ["bd-pagina-e-linha"],
  },

  // ------------------------------------------------------------ bd-indices-e-planos
  {
    id: "bd-q-plano-com-funcao-na-data",
    category: "bd-indices-e-planos",
    level: "junior",
    question:
      "Leia este plano: `Parallel Seq Scan on pesagem (actual rows=1440.00 loops=3)`, `Filter: (date_trunc('day', lido_em) = ...)`, `Rows Removed by Filter: 331893`. Há um índice em `lido_em`. O que se passa?",
    answer: [
      "A tabela inteira está sendo lida por três processos, e linhas e descartes são a média por volta: voltaram cerca de 4 mil linhas e perto de um milhão foram lidas e jogadas fora. O índice não entra porque o filtro aplica função sobre a coluna, e o índice guarda `lido_em`, não o dia truncado.",
      "Reescrevo como faixa, `lido_em >= dia AND lido_em < dia seguinte`, e comparo o plano: descartes, páginas lidas e o mesmo resultado. Confiro também o fuso, porque o dia da cooperativa precisa ser o mesmo nas duas escritas.",
    ],
    followUps: [
      "E se a expressão tiver de continuar na consulta?",
      "Por que comparar páginas, e não só o tempo?",
    ],
    topicIds: ["bd-ler-um-plano", "bd-indice-para-a-pergunta", "bd-consulta-lenta"],
  },
  {
    id: "bd-q-previu-91-vieram-1000",
    category: "bd-indices-e-planos",
    level: "pleno",
    question:
      "Num plano aparece `Seq Scan on lugar (rows=91) (actual rows=1000)`, com o filtro `municipio = 'M37' AND uf = 'U3'`. Por que o erro, e ele importa?",
    answer: [
      "O planejador multiplica as frações como se as colunas fossem independentes, mas o município já determina o estado, então o segundo filtro não elimina nada. `CREATE STATISTICS` de dependência entre as duas, seguido de `ANALYZE`, corrige a previsão.",
      "Importa quando o erro sobe no plano: uma previsão baixa leva a laço aninhado que se repete muito mais que o esperado. Procuro, de baixo para cima, o primeiro nó em que previsto e real se afastam, e não mexo no resto antes disso.",
    ],
    followUps: ["Que outro motivo comum faz a previsão errar logo depois de uma carga?"],
    topicIds: ["bd-estimativa-e-estatistica", "bd-ler-um-plano"],
  },
  {
    id: "bd-q-qual-indice",
    category: "bd-indices-e-planos",
    level: "junior",
    question:
      "A tela mostra as últimas pesagens de uma colmeia, da mais nova para a mais antiga. Que índice você propõe?",
    answer: [
      "`(colmeia, lido_em)`: a coluna da igualdade primeiro, a de ordem e faixa depois. A árvore vai direto à colmeia e anda de trás para a frente, sem ordenar, e o `LIMIT` para cedo. Se a tela só usa `lido_em` e `gramas`, avalio `INCLUDE (gramas)`.",
      "Antes pergunto a frequência e o volume, e depois meço: plano antes e depois, tamanho do índice e custo de inserir, já que as balanças gravam o tempo todo. Também vejo se já existe um índice cujo começo atende.",
    ],
    followUps: [
      "Esse índice serve a uma busca só por data?",
      "Por que o `Index Only Scan` pode ainda visitar a tabela?",
    ],
    topicIds: ["bd-indice-para-a-pergunta", "bd-indice-por-dentro"],
  },
  {
    id: "bd-q-muitos-indices",
    category: "bd-indices-e-planos",
    level: "pleno",
    question:
      "A gravação ficou lenta e a tabela tem sete índices, três com zero leituras nas estatísticas. Você apaga os três?",
    answer: [
      "Ainda não. Confiro desde quando as estatísticas contam, se a réplica usa algum, se há rotina anual, e se o índice sustenta chave primária, unicidade ou chave estrangeira. Índice único trabalha sem nunca ser lido, e o da coluna que referencia evita varredura a cada exclusão no pai.",
      "Para os candidatos, guardo o comando de criação, escondo do planejador na minha sessão com o HypoPG, rodo as consultas importantes e apago um por vez com `DROP INDEX CONCURRENTLY`. Meço a carga antes e depois para mostrar o ganho.",
    ],
    followUps: ["Como um índice igual ao começo de outro pode, ainda assim, valer a pena?"],
    topicIds: ["bd-indice-demais"],
  },
  {
    id: "bd-q-o-banco-esta-lento",
    category: "bd-indices-e-planos",
    level: "pleno",
    question: "Às dez da manhã ligam dizendo que o sistema travou. O que você olha primeiro?",
    answer: [
      "Pergunto qual tela, para quem, desde quando e o que mudou. No banco, olho `pg_stat_activity`: muitas sessões esperando `Lock` é fila, e aí procuro a raiz com `pg_blocking_pids`; muitas ativas sem espera é processamento; várias paradas em transação é programa que não fecha.",
      "Se é fila, índice não resolve. Se é trabalho, vou a `pg_stat_statements` para ver o que mais soma tempo e reproduzo com os mesmos valores. Escrevo a hipótese antes de mudar qualquer coisa, mudo uma coisa só e não reinicio para não perder a pista.",
    ],
    followUps: [
      "Qual a diferença entre cancelar e encerrar a sessão que bloqueia?",
      "A consulta é rápida no seu terminal e lenta no sistema. O que pode explicar?",
    ],
    topicIds: ["bd-consulta-lenta", "bd-travas-e-espera", "bd-vigiar-o-banco"],
  },

  // ------------------------------------------------------------ bd-transacoes
  {
    id: "bd-q-tabela-de-sessoes",
    category: "bd-transacoes",
    level: "pleno",
    question:
      "Três sessões: a 1 está `idle in transaction` há 40 minutos, depois de um `SELECT` em `tambor`; a 2 roda `ALTER TABLE tambor` e espera `Lock`; a 3 faz um `SELECT` curto e também espera. Quem você encerra e por quê?",
    answer: [
      "A raiz é a 1. O `ALTER` pede trava exclusiva e espera por ela; a leitura curta não conflita com a leitura antiga, mas entra na fila atrás do `ALTER`. Cancelar não adianta na 1, porque não há comando rodando: é `pg_terminate_backend`, depois de ver quem é e o que se perde.",
      "Se preciso destravar na hora e não posso mexer na 1, cancelo o `ALTER`, e as leituras voltam a andar. Depois evito a repetição: `lock_timeout` antes de mudança de esquema e limite para sessão parada em transação.",
    ],
    followUps: ["Por que o texto exibido da sessão 1 pode não ser o comando que pegou a trava?"],
    topicIds: ["bd-travas-e-espera"],
  },
  {
    id: "bd-q-vendeu-o-mesmo-tambor",
    category: "bd-transacoes",
    level: "pleno",
    question:
      "Dois compradores levaram o último tambor. O programa lê o estoque, confere se é maior que zero e grava. Como você conserta e como prova?",
    answer: [
      "Entre a leitura e a gravação cabe outra sessão. Se a regra cabe no comando, `UPDATE … SET restam = restam - 1 WHERE id = 1 AND restam > 0 RETURNING id` e a venda só entra se voltou linha. Se cada tambor é uma unidade, uma restrição única decide. Se a decisão pede várias leituras, `FOR UPDATE` e transação curta.",
      "Provo com disputa: dezenas de clientes com `pgbench`, contando vendas e sobra. Faço primeiro o teste falhar na versão ingênua; um teste que nunca falhou não prova o conserto.",
    ],
    followUps: [
      "O que falta à versão com número de versão quando ela recusa venda com estoque sobrando?",
      "`SERIALIZABLE` resolve se só a venda usar o nível?",
    ],
    topicIds: ["bd-disputa-pela-linha", "bd-isolamento-na-pratica"],
  },
  {
    id: "bd-q-escrita-enviesada",
    category: "bd-transacoes",
    level: "pleno",
    question:
      "A regra é ter sempre um tanque aberto. Dois operadores fecharam tanques diferentes ao mesmo tempo e sobraram zero, em `REPEATABLE READ`. Por quê?",
    answer: [
      "Cada transação viu dois abertos na própria foto e gravou uma linha diferente. Não há conflito de escrita para detectar; a regra depende de linhas que uma leu e a outra mudou. É a escrita enviesada.",
      "Com `SERIALIZABLE`, uma recebe o erro `40001` e o programa repete a transação inteira; a garantia só vale entre transações que usam o nível. A outra saída é travar explicitamente o que a regra lê, por exemplo uma linha que represente o conjunto, com todos os caminhos passando por ela.",
    ],
    followUps: ["O que não se deve repetir automaticamente depois de um erro de transação?"],
    topicIds: ["bd-isolamento-na-pratica"],
  },
  {
    id: "bd-q-impasse-na-producao",
    category: "bd-transacoes",
    level: "junior",
    question:
      "O registro mostra `deadlock detected` algumas vezes por dia na carga de entregas. O que você faz?",
    answer: [
      "Leio o registro do servidor, que traz as duas consultas e as linhas envolvidas. O remédio principal é ordem: toda transação trava as linhas na mesma sequência, por exemplo pelo menor `id`, e o lote é ordenado antes de gravar. Se o erro cita uma tabela que o comando não toca, procuro chave estrangeira, gatilho ou índice único.",
      "Enquanto isso, o programa precisa capturar `40P01` e repetir a transação inteira, poucas vezes, com pausa sorteada. Aumentar `deadlock_timeout` só atrasa a detecção.",
    ],
    followUps: ["Uma espera que nunca termina e nunca vira impasse: o que pode ser?"],
    topicIds: ["bd-impasse"],
  },
  {
    id: "bd-q-commit-sem-resposta",
    category: "bd-transacoes",
    level: "pleno",
    question:
      "A conexão caiu depois de o programa mandar `COMMIT` e antes da resposta. Ele deve repetir o pagamento?",
    answer: [
      "Não às cegas: a transação pode ter sido confirmada. Cada pedido leva um identificador próprio, com `UNIQUE (pedido, conta)` no livro de lançamentos. Aí repetir é seguro, porque a segunda inserção é recusada ou ignorada com `ON CONFLICT`.",
      "Para saber o que houve, guardo o número da transação e consulto `pg_xact_status`, ou procuro o pedido pelo identificador. E o efeito fora do banco, como o aviso ao banco pagador, sai depois do `COMMIT`, de uma tabela de pendências.",
    ],
    followUps: ["O que um `ROLLBACK` não desfaz?"],
    topicIds: ["bd-transacao-inteira", "bd-livro-de-lancamentos"],
  },

  // ------------------------------------------------------------ bd-administrar
  {
    id: "bd-q-disco-cheio",
    category: "bd-administrar",
    level: "pleno",
    question:
      "O disco do banco chegou a 100% e o servidor não sobe. A maior pasta é `pg_wal`. O que você faz, e o que não faz?",
    answer: [
      "Não apago nada em `pg_wal` e não rodo `pg_resetwal`. Ganho espaço fora dos arquivos do banco, aumentando o volume ou tirando o que não é dele, para o servidor subir. Depois descubro o que segura o registro: ponto de replicação sem consumidor ou arquivamento falhando.",
      "Removida a causa, um `CHECKPOINT` solta o que não é mais preciso. Fecho com o que teria avisado antes: alarme pela data em que o disco enche, falhas em `pg_stat_archiver`, teto com `max_slot_wal_keep_size` e a linha do tempo do que fiz.",
    ],
    followUps: ["O que o teto do ponto de replicação sacrifica quando é atingido?"],
    topicIds: ["bd-dia-ruim", "bd-vigiar-o-banco"],
  },
  {
    id: "bd-q-conexoes-esgotadas",
    category: "bd-administrar",
    level: "junior",
    question:
      "O programa recebe `remaining connection slots are reserved`. Aumentar `max_connections` para 1000 resolve?",
    answer: [
      "Em geral adia e piora: processadores e disco continuam os mesmos, e cada conexão gasta memória. Primeiro vejo em `pg_stat_activity` quem ocupa, por papel, programa e estado. Sessões paradas e fila atrás de uma trava pedem tratamentos diferentes.",
      "Somo os conjuntos de todos os serviços, ajusto o tamanho e, se há muitos clientes, ponho um agrupador como o PgBouncer 1.26.2 ou mais nova em modo transação, avisando o que deixa de funcionar, como `SET` de sessão.",
    ],
    followUps: [
      "Como você entra no banco quando as vagas comuns acabaram?",
      "Por que um `SET` de um cliente pode aparecer para outro atrás do agrupador?",
    ],
    topicIds: ["bd-conexao-e-agrupador", "bd-dia-ruim"],
  },
  {
    id: "bd-q-parametro-que-nao-pegou",
    category: "bd-administrar",
    level: "junior",
    question:
      "Você mudou um parâmetro, recarregou e o servidor continua com o valor antigo. Como investiga?",
    answer: [
      "Consulto `pg_settings`: `context` diz se o parâmetro pede reinício (`pending_restart` fica verdadeiro) e `source` diz de onde vem o valor em uso. `ALTER SYSTEM`, ajuste por banco ou papel e `SET` na sessão podem valer por cima do arquivo principal.",
      "`pg_file_settings` mostra a linha com erro sem precisar reiniciar. Mudo uma coisa por vez, com medida antes e depois, e anoto o motivo para alguém poder desfazer.",
    ],
    followUps: ["Quais parâmetros você nunca desligaria para ganhar velocidade?"],
    topicIds: ["bd-servidor-e-parametros"],
  },
  {
    id: "bd-q-o-que-vigiar",
    category: "bd-administrar",
    level: "pleno",
    question:
      "Você assume um banco sem nenhum alarme. Quais são os primeiros que cria, e como decide que um vale o telefone?",
    answer: [
      "Os que avisam perda ou parada: nenhuma cópia bem-sucedida em 24 horas, nenhum ensaio de volta no prazo, disco com data para encher, transação velha, `age(datfrozenxid)` muito acima de 200 milhões (por exemplo, 400 milhões), réplica atrasada e ponto de replicação retendo registro.",
      "Só toca o telefone o que tem primeira ação escrita e não pode esperar até amanhã; o resto vai para um relatório. Provoco cada condição no laboratório para ver o alarme disparar e removo o que ninguém atende.",
    ],
    followUps: ["Por que alarmar pela ausência de sucesso, e não pelo erro?"],
    topicIds: ["bd-vigiar-o-banco", "bd-manutencao-marcada"],
  },

  // ------------------------------------------------------------ bd-recuperar
  {
    id: "bd-q-delete-sem-where",
    category: "bd-recuperar",
    level: "pleno",
    question:
      "Às 14h alguém rodou um `DELETE` sem filtro e confirmou. O sistema continuou gravando. Como você traz os dados de volta?",
    answer: [
      "Preciso de uma cópia física anterior às 14h e do registro até o alvo. Fecho o pedaço aberto com `pg_switch_wal()` no original, restauro em outra pasta com o arquivamento desligado, acho a transação com `pg_waldump` e paro antes dela com `recovery_target_xid` e `recovery_target_inclusive = off`, em pausa para conferir.",
      "Não troco os bancos: exporto a tabela do restaurado e insiro no original, olhando antes o que foi gravado depois e que gatilhos disparariam. Confiro contagem e soma e anoto o tempo de cada etapa.",
    ],
    followUps: [
      "O que acontece com o padrão de `recovery_target_inclusive`?",
      "E se só existisse a cópia lógica da noite anterior?",
    ],
    topicIds: ["bd-voltar-a-um-instante"],
  },
  {
    id: "bd-q-replica-e-copia",
    category: "bd-recuperar",
    level: "junior",
    question: "Temos réplica em outra cidade. Ainda precisamos de cópia de segurança?",
    answer: [
      "Sim. A réplica repete o que o líder fez, inclusive a exclusão errada e o estrago de um invasor, em instantes. Ela cobre máquina e disco mortos. Para engano e ataque é preciso cópia com data e o registro arquivado, que permitam voltar a antes.",
      "Acrescento uma cópia que o usuário do servidor não consiga apagar, cifrada e com a chave guardada fora, e o ensaio que mostra que ela volta.",
    ],
    followUps: ["Uma réplica atrasada de propósito muda a sua resposta?"],
    topicIds: ["bd-plano-de-copia", "bd-replica-por-fluxo"],
  },
  {
    id: "bd-q-quanto-pode-perder",
    category: "bd-recuperar",
    level: "junior",
    question:
      "A diretoria diz que não pode perder nada e que o sistema tem de voltar na hora. Como você conduz a conversa?",
    answer: [
      "Troco o absoluto por exemplo: se voltasse ao estado de ontem à noite, o que seria digitado de novo, e dá? Isso é o RPO, por tipo de dado. O RTO é quanto tempo se aguenta parado, somando achar a cópia, restaurar, reaplicar, conferir e apontar os programas.",
      "Mostro o que cada meta custa em cópia, registro, réplica e gente de plantão, fecho numa página com os desastres cobertos e os não cobertos, e digo que o tempo só vale depois de cronometrado num ensaio.",
    ],
    followUps: ["Que desastre uma confirmação síncrona cobre e qual não cobre?"],
    topicIds: ["bd-plano-de-copia"],
  },
  {
    id: "bd-q-a-copia-funciona",
    category: "bd-recuperar",
    level: "junior",
    question: "A tarefa de cópia está verde há um ano. Como você sabe que ela serve?",
    answer: [
      "Não sei até restaurar. Verde quer dizer que o comando saiu sem erro, e um roteiro que não confere o código de saída pode ficar verde com arquivo vazio. Crio um ambiente vazio, restauro, comparo contagem por tabela e um valor de negócio, vejo a data do último registro e rodo `pg_amcheck`.",
      "Automatizo o ensaio, sorteio o instante, cronometro por etapa, destruo o ambiente e alarmo quando passar do prazo sem ensaio aprovado. Para provar que ele reprova, estrago uma cópia de propósito.",
    ],
    followUps: ["Que cuidado o ambiente de ensaio pede por ter dado real?"],
    topicIds: ["bd-ensaio-de-restauracao", "bd-copia-logica"],
  },
  {
    id: "bd-q-pagina-invalida",
    category: "bd-recuperar",
    level: "pleno",
    question:
      "Um relatório falha com `invalid page in block`, mas o resto do sistema funciona. Qual é o seu roteiro?",
    answer: [
      "Trato como defeito real, que as outras consultas só não leram. Paro as gravações, copio a pasta com o servidor desligado e trabalho sobre uma cópia da cópia. Não rodo `VACUUM FULL`, `REPACK` nem `pg_resetwal` no banco doente.",
      "A primeira escolha é restaurar uma cópia boa ao lado e usar o registro. Sem ela, leio contornando o bloco por `ctid` e reconstruo do que sobrar. Depois troco o hardware suspeito, descubro desde quando há o defeito e digo o que foi e o que não foi recuperado.",
    ],
    followUps: ["Por que a retenção precisa ser maior que o tempo para notar um defeito?"],
    topicIds: ["bd-dado-corrompido"],
  },

  // ------------------------------------------------------------ bd-replicar
  {
    id: "bd-q-gravei-e-nao-achei",
    category: "bd-replicar",
    level: "junior",
    question:
      "O operador cadastra um tambor e a tela seguinte, que lê da réplica, diz que ele não existe. O que propõe?",
    answer: [
      "É atraso de aplicação. Separo as consultas: a que vem logo depois de gravar, o saldo e o último tambor leem do líder; relatório antigo tolera a réplica. A regra é por consulta, com o atraso aceito escrito.",
      "Quando quero ler da réplica o que acabei de gravar, guardo a posição do registro e uso `WAIT FOR LSN` com prazo (desde a 19), caindo para o líder no `timeout`. Meço o atraso em bytes, porque o medido em segundos cresce sozinho quando ninguém grava.",
    ],
    followUps: ["Com duas réplicas, como evitar que a tela volte no tempo?"],
    topicIds: ["bd-atraso-e-leitura"],
  },
  {
    id: "bd-q-lider-nao-responde",
    category: "bd-replicar",
    level: "pleno",
    question: "O líder parou de responder e a réplica está de pé. Você promove na hora?",
    answer: [
      "Não antes de garantir que o antigo não grava mais: desligar a máquina ou cortar o acesso. Não responder não é estar morto, e dois líderes criam duas histórias. Depois vejo o quanto a réplica tem, promovo e aponto os programas.",
      "O que o líder confirmou e não enviou se perde, salvo com confirmação síncrona. O antigo volta com `pg_rewind` ou refeito, depois de salvar o que só existe nele. Para automatizar, o Patroni com um armazenamento de consenso de três votantes, ensaiado e cronometrado.",
    ],
    followUps: [
      "Por que dois servidores não bastam para decidir sozinhos?",
      "Cancelei um `COMMIT` que esperava a réplica síncrona. A linha entrou?",
    ],
    topicIds: ["bd-troca-de-lider", "bd-replica-por-fluxo"],
  },
  {
    id: "bd-q-particionar-resolve",
    category: "bd-replicar",
    level: "pleno",
    question:
      "A tabela de pesagens ficou enorme e pedem partição por mês. O que você pergunta antes?",
    answer: [
      "Qual é o motivo: apagar ou arquivar por período, carregar em bloco, ou consultas que filtram a data. Se as consultas são por colmeia, a partição por mês pode piorar, porque vão a todos os pedaços. Se é falta de índice, o conserto é índice.",
      "Se vale, digo o preço: a data entra na chave primária, alguém precisa criar o mês seguinte antes de ele chegar, e a poda some quando há função na coluna. Mostro o plano lendo um pedaço só e ensaio o anexo da tabela viva.",
    ],
    followUps: ["O que acontece com a gravação quando não existe partição para o mês?"],
    topicIds: ["bd-particionar"],
  },
  {
    id: "bd-q-fragmentar",
    category: "bd-replicar",
    level: "pleno",
    question: "Propõem dividir o banco em vários servidores porque vamos crescer. Como responde?",
    answer: [
      "Peço a medida do que satura hoje. Antes de fragmentar há consulta e índice, máquina maior, réplica para leitura e histórico fora do caminho, todos reversíveis; fragmentar, na prática, não é. Só gravação ou volume que não cabem num servidor justificam.",
      "Se for o caso, a chave de divisão decide tudo: precisa estar nas consultas, espalhar a gravação e manter junto o que se junta. Junção entre pedaços, total geral e unicidade global ficam caros ou somem, e um cliente dono de metade do volume desequilibra.",
    ],
    followUps: ["Com três cópias por consenso, o que acontece quando duas caem?"],
    topicIds: ["bd-fragmentar-e-concordar"],
  },

  // ------------------------------------------------------------ bd-mudar
  {
    id: "bd-q-coluna-em-tabela-grande",
    category: "bd-mudar",
    level: "junior",
    question:
      "Precisam de uma coluna obrigatória nova numa tabela grande, com o sistema no ar. Como você faz?",
    answer: [
      "Coluna com valor fixo, mesmo `NOT NULL`, só anota no catálogo. Se o valor vem de cálculo por linha, crio sem valor, faço o programa gravar daqui para a frente, preencho o passado em lotes e então valido a obrigatoriedade em duas etapas, com `NOT VALID` e `VALIDATE`.",
      "Rodo cada passo com `lock_timeout`, porque um `ALTER` esperando atrás de uma transação longa barra até as leituras que chegam depois. Ensaio numa cópia com volume e escrevo o comando de volta.",
    ],
    followUps: [
      "Como descobrir, antes, se uma mudança reescreve a tabela?",
      "O que sobra quando um `CREATE INDEX CONCURRENTLY` falha?",
    ],
    topicIds: ["bd-alterar-sem-parar"],
  },
  {
    id: "bd-q-atualizar-dez-milhoes",
    category: "bd-mudar",
    level: "pleno",
    question:
      "Um `UPDATE` em dez milhões de linhas está planejado para hoje à tarde. O que você muda no plano?",
    answer: [
      "Quebro em lotes pela chave, com `COMMIT` a cada um e o progresso anotado na mesma transação. Assim as travas duram pouco, a réplica acompanha, a faxina reaproveita espaço e uma interrupção não joga tudo fora.",
      "Coloco um freio pelo atraso da réplica, confiro disco para registro e versões mortas, meço o tamanho do lote num ensaio e termino com a consulta que conta divergências com `IS DISTINCT FROM`. Lote não economiza espaço por si: solta a trava.",
    ],
    followUps: ["E as linhas que o programa grava enquanto o preenchimento corre?"],
    topicIds: ["bd-mudar-em-lotes"],
  },
  {
    id: "bd-q-subir-a-versao",
    category: "bd-mudar",
    level: "pleno",
    question:
      "Precisam subir o PostgreSQL uma versão maior num fim de semana. Qual caminho você escolhe e até quando dá para voltar?",
    answer: [
      "Depende da parada aceita: exportar e importar é simples e lento; `pg_upgrade` converte em minutos; replicação lógica encurta a parada e dá mais trabalho. Leio as notas de todas as versões no meio, confiro extensões e ensaio com cópia real, cronometrando.",
      "O ponto sem volta é a primeira gravação aceita pela versão nova, e com `--link` o antigo não liga mais depois que o novo sobe. Escrevo quem decide, até que hora e por qual critério, e só começo com cópia recente testada.",
    ],
    followUps: ["Por que trocar a imagem do sistema pode estragar um índice de texto?"],
    topicIds: ["bd-subir-de-versao"],
  },
  {
    id: "bd-q-vir-do-mysql",
    category: "bd-mudar",
    level: "pleno",
    question:
      "Vão passar um sistema de MySQL para PostgreSQL. Onde estão as surpresas, e como você prova que chegou tudo?",
    answer: [
      "No comportamento, mais que no dado: comparação que ignora maiúscula, nível de isolamento de partida diferente, datas zero, conversões frouxas, código de gatilho e procedimento que a ferramenta de carga não leva. Faço o inventário antes, inclusive quem lê o banco por fora.",
      "Provo em três níveis: contagem por tabela, soma e extremos por coluna e amostra de linhas estranhas campo a campo, além das consultas reais nos dois. Leio os erros do resumo da carga, reinicio sequências e deixo a origem só para leitura por um prazo.",
    ],
    followUps: ["O que você escreve no critério de voltar atrás na virada?"],
    topicIds: ["bd-mudar-de-banco", "bd-outro-relacional"],
  },

  // ------------------------------------------------------------ bd-proteger
  {
    id: "bd-q-programa-como-superusuario",
    category: "bd-proteger",
    level: "junior",
    question:
      "O sistema conecta como `postgres`. Por que isso incomoda, e como você muda sem derrubar nada?",
    answer: [
      "Superusuário ignora permissão e política de linha, então qualquer falha no programa alcança tudo. Crio um dono sem `LOGIN` para as tabelas e um papel do programa só com o que ele usa, sem `DROP` nem mudança de esquema.",
      "Levanto antes as operações que o programa faz, escrevo a matriz, testo com o papel novo num ambiente de ensaio, incluindo o que deve ser negado, configuro privilégios padrão para tabelas futuras e troco a conexão com volta preparada.",
    ],
    followUps: ["Por que o relatório falha numa tabela criada depois do `GRANT ON ALL TABLES`?"],
    topicIds: ["bd-papeis-e-permissoes"],
  },
  {
    id: "bd-q-entreposto-viu-o-outro",
    category: "bd-proteger",
    level: "pleno",
    question:
      "Há política por linha em `tambor`, e mesmo assim o relatório de Picos mostrou tambores do Crato. O que verifica?",
    answer: [
      "Com que papel entra e por onde lê. Dono, superusuário e `BYPASSRLS` não são filtrados, e uma visão sem `security_invoker` lê com o poder do dono. Vejo `current_user`, a definição da visão e se há função `SECURITY DEFINER` no caminho.",
      "Se o programa usa um papel só e diz o entreposto por variável, isso protege contra filtro esquecido, não contra injeção ou programa tomado: para isolar contra isso, um login por inquilino. E deixo o teste das quatro operações com dois inquilinos rodando a cada mudança.",
    ],
    followUps: ["Como uma chave única pode revelar o que o outro entreposto tem?"],
    topicIds: ["bd-linha-por-linha"],
  },
  {
    id: "bd-q-injecao-com-papel-minimo",
    category: "bd-proteger",
    level: "pleno",
    question:
      "Acharam injeção de SQL numa busca. O papel do programa só lê. Qual é o tamanho do problema?",
    answer: [
      "O invasor lê tudo o que o programa lê, chama as funções abertas a `PUBLIC` e gasta o servidor com consultas pesadas. Limite de tempo não segura, porque a própria sessão o muda. Se há dado pessoal ao alcance, é um possível incidente, e aviso quem responde por isso.",
      "O conserto é parâmetro no código. No banco, reviso o alcance do papel, funções que montam SQL ou rodam com o poder do dono sem `search_path` preso, e guardo o ataque como teste.",
    ],
    followUps: ["Como uma função `SECURITY DEFINER` sem `search_path` é enganada?"],
    topicIds: ["bd-atacar-o-proprio-banco", "bd-papeis-e-permissoes"],
  },
  {
    id: "bd-q-base-de-teste",
    category: "bd-proteger",
    level: "junior",
    question: "Pedem uma cópia do banco de produção para testar. O que você entrega?",
    answer: [
      "Uma base já mascarada, gerada assim na origem: nome, telefone e identificadores trocados, ligações mantidas. Não copio o real para limpar depois. Resumo de um dado curto, como um documento, se reverte gerando as possibilidades, e não conta como máscara.",
      "Se existe tabela de volta, o dado é pseudonimizado e continua pessoal. Pergunto o que o teste precisa de verdade; muitas vezes dado inventado, com os casos difíceis de propósito, resolve sem risco.",
    ],
    followUps: ["Como atender um pedido de exclusão quando há cópias antigas guardadas?"],
    topicIds: ["bd-dado-pessoal-no-banco"],
  },
  {
    id: "bd-q-quem-mudou-o-peso",
    category: "bd-proteger",
    level: "junior",
    question:
      "O peso de um tambor mudou e ninguém assume. O que o banco consegue responder, e o que você prepara para a próxima vez?",
    answer: [
      "Sem trilha ligada antes, pouco: o valor antigo pode estar só numa cópia. Para a próxima, um gatilho grava a linha antiga e a nova, a hora, o papel e a pessoa que o programa informa na transação, numa tabela que o papel do programa não altera.",
      "Digo os limites: a pessoa é declarada pelo programa, leitura não dispara gatilho (pede pgAudit ou função que anota) e o dono da tabela pode desligar o gatilho. A trilha também guarda dado pessoal e precisa de prazo.",
    ],
    followUps: ["Por que o `TRUNCATE` escapa de um gatilho por linha?"],
    topicIds: ["bd-trilha-de-acesso"],
  },

  // ------------------------------------------------------------ bd-escolher-modelo
  {
    id: "bd-q-vamos-para-documento",
    category: "bd-escolher-modelo",
    level: "pleno",
    question:
      "A equipe quer passar o cadastro para um banco de documentos porque o esquema atrapalha. Como você avalia?",
    answer: [
      "Começo pelas perguntas e gravações, com volume e prazo. Documento é bom quando se lê junto o que foi guardado junto; pergunta que atravessa todos e regra entre documentos ficam com o programa. O esquema não desaparece: passa a morar no código.",
      "Comparo o mesmo caso nos dois com dez perguntas, incluindo corrigir um nome copiado, e conto o custo do segundo banco: cópia, atualização, alarme e quem conhece. Ficar, talvez com `jsonb` para o que varia, é uma resposta válida, escrita com o que a faria mudar.",
    ],
    followUps: [
      "Quando embutir a lista no documento e quando apontar?",
      "Como o `jsonb` se compara para esse caso?",
    ],
    topicIds: ["bd-quando-sair-do-relacional", "bd-modelar-documento"],
  },
  {
    id: "bd-q-cache-que-virou-banco",
    category: "bd-escolher-modelo",
    level: "pleno",
    question:
      "O contador de entregas vive só num Redis ou Valkey. A máquina reiniciou e o número voltou menor. Por quê?",
    answer: [
      "O que sobrevive depende da persistência. Só com a foto periódica, perde-se o que veio depois da última; e o registro ligado por `CONFIG SET` sem gravar no arquivo de configuração volta desligado no reinício.",
      "Decido chave por chave: o que se refaz da origem é cache; o que não se refaz é banco, e pede registro ligado, cópia testada, política sem expulsão e réplica vigiada, sabendo que ela é assíncrona. Para um saldo, eu manteria a origem no relacional.",
    ],
    followUps: ["Por que `MULTI` não equivale a uma transação do PostgreSQL?"],
    topicIds: ["bd-chave-e-valor"],
  },
  {
    id: "bd-q-grafo-ou-recursao",
    category: "bd-escolher-modelo",
    level: "pleno",
    question:
      "Rastrear de que colmeias veio um pote está lento e sugerem um banco de grafo. O que você faz antes?",
    answer: [
      "Vejo o plano da consulta recursiva e o índice na coluna por onde ela entra em `mistura`. Poucos níveis costumam ser poucas buscas. Confiro também se há ciclo no dado ou um item ligado a quase tudo, que explode qualquer travessia.",
      "Grafo passa a valer quando a pergunta é o caminho, muda toda hora e envolve muitos tipos de ligação. Meço com o mesmo dado nos dois e conto o custo de manter a cópia em dia, com o relacional como origem.",
    ],
    followUps: ["Como detectar um círculo numa recursão em SQL?"],
    topicIds: ["bd-arvore-e-rede", "bd-perguntas-de-caminho"],
  },
  {
    id: "bd-q-cuidar-ou-contratar",
    category: "bd-escolher-modelo",
    level: "junior",
    question: "Vale contratar um banco gerenciado? O que continua sendo trabalho seu?",
    answer: [
      "O provedor assume máquina, sistema, cópia automática e, se contratada, a troca em falha. Continuam meus o esquema, as consultas, os papéis, o prazo de guarda, o teste de volta, os alarmes e o significado do dado. Confiro extensões, versão e os limites de não ter superusuário.",
      "Mantenho um despejo fora da conta, com outra credencial, porque excluir a conta ou a instância pode levar as cópias junto. A comparação é em horas de gente, plantão e saída possível, além do que se paga.",
    ],
    followUps: ["A segunda zona de disponibilidade atende as suas consultas de leitura?"],
    topicIds: ["bd-banco-gerenciado"],
  },

  // ------------------------------------------------------------ bd-comportamental
  {
    id: "bd-q-erro-seu",
    category: "bd-comportamental",
    level: "junior",
    question: "Conte um erro seu com dado. O que aconteceu e o que mudou depois?",
    answer: [
      "Escolho um caso real, mesmo de laboratório, e digo que foi. Conto em ordem: o que fiz, como percebi, o que fiz primeiro, quanto se perdeu ou quase, e o que mudei no processo, como ensaiar com `SELECT`, contar antes e abrir transação.",
      "Não culpo ninguém nem escolho um erro de enfeite. Fecho com a prova de que a mudança funciona: a recusa que passou a aparecer ou o teste que agora roda.",
    ],
    followUps: ["O que você faria se o erro já estivesse confirmado em produção?"],
    topicIds: ["bd-mudar-com-cuidado", "bd-entrevista-de-banco"],
  },
  {
    id: "bd-q-dado-perdido",
    category: "bd-comportamental",
    level: "pleno",
    question:
      "A restauração recuperou quase tudo, mas há duas horas de entregas sem volta. Como você comunica?",
    answer: [
      "Digo o que se sabe: quais dados, de que período, o que voltou e o que não, sem prometer o que não testei. Quem usa precisa saber o que redigitar e de quais papéis. Dou a hora do próximo aviso.",
      "Se há dado pessoal envolvido, aviso o responsável logo, porque há prazo legal a avaliar. Depois escrevo o relato sem culpado, com a falha do processo, a ação com dono e data e a revisão da meta de perda aceita.",
    ],
    followUps: ["Pedem para você não mencionar as duas horas. O que faz?"],
    topicIds: ["bd-dado-corrompido", "bd-dia-ruim", "bd-dado-pessoal-no-banco"],
  },
  {
    id: "bd-q-discordar-do-modelo",
    category: "bd-comportamental",
    level: "pleno",
    question:
      "Uma pessoa mais experiente propõe um modelo que você acha que vai causar problema. Como age?",
    answer: [
      "Mostro o caso, e não a opinião: três linhas de exemplo que o desenho não guarda ou guarda em dobro, ou a consulta que fica impossível. Pergunto o que ela sabe do negócio que eu não sei, porque pode haver um motivo.",
      "Se a decisão for a dela, registro o problema, a alternativa e o sinal que faria rever, ajudo a implementar direito e combino uma data para olhar. Não saboto nem repito a discussão sem fato novo.",
    ],
    followUps: ["Como um registro curto de decisão ajuda quem chega depois?"],
    topicIds: ["bd-desenho-em-revisao"],
  },
  {
    id: "bd-q-assistente-escreveu",
    category: "bd-comportamental",
    level: "junior",
    question:
      "Você usa assistente de IA para escrever consultas? Como sabe que o resultado está certo, e o que não entrega a ele?",
    answer: [
      "Uso para rascunho e explicação, e confiro por outro caminho: um banco pequeno com resposta feita à mão, contagem antes e depois de cada junção e plano medido antes de aceitar índice. Parâmetro e comportamento de versão eu confiro na documentação.",
      "Mando esquema e valores inventados, nunca dado de pessoa. Se ele conecta ao banco, é com papel próprio e só de leitura, porque limite de sessão se desliga; comando que altera passa por alguém que lê antes de executar.",
    ],
    followUps: ["O que um texto guardado numa coluna pode fazer com um agente conectado?"],
    topicIds: ["bd-assistente-no-banco", "bd-conferir-a-consulta"],
  },
];
