import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "bd-g-acid",
    term: "ACID",
    expansion: "atomicidade, coerência, isolamento e durabilidade",
    definition:
      "As quatro promessas de uma transação. Coerência é a que depende de você: o banco só faz valer, no fim, as regras que alguém escreveu.",
    topicIds: ["bd-transacao-inteira"],
    seeAlso: ["bd-g-transacao", "bd-g-restricao"],
  },
  {
    id: "bd-g-agrupador",
    term: "Agrupador de conexões",
    definition:
      "Programa entre os clientes e o banco que empresta poucas conexões a muitos pedidos. Quem espera fica do lado de fora, onde custa pouco.",
    topicIds: ["bd-conexao-e-agrupador"],
    seeAlso: ["bd-g-modo-transacao"],
  },
  {
    id: "bd-g-anonimizacao",
    term: "Anonimização",
    definition:
      "Tratamento que impede ligar o dado a uma pessoa com esforço razoável. Trocar nome por código guardando a tabela de volta não chega lá.",
    topicIds: ["bd-dado-pessoal-no-banco"],
    seeAlso: ["bd-g-pseudonimizacao"],
  },
  {
    id: "bd-g-arquivamento",
    term: "Arquivamento do registro",
    expansion: "WAL archiving",
    definition:
      "Entrega de cada pedaço fechado do registro de escrita a outro lugar. O servidor acredita no código de saída do comando, e uma falha faz `pg_wal` crescer.",
    topicIds: ["bd-copia-fisica", "bd-voltar-a-um-instante"],
    seeAlso: ["bd-g-wal", "bd-g-copia-de-base"],
  },
  {
    id: "bd-g-arvore-b",
    term: "Árvore B",
    expansion: "B-tree",
    definition:
      "Índice em árvore rasa e ordenada, que atende igualdade, faixa e ordem. É o tipo criado quando não se pede outro.",
    topicIds: ["bd-indice-por-dentro"],
    seeAlso: ["bd-g-indice"],
  },
  {
    id: "bd-g-atraso-de-replica",
    term: "Atraso de réplica",
    expansion: "replication lag",
    definition:
      "Quanto do registro do líder a réplica ainda não recebeu ou aplicou. Em bytes é mais confiável; em segundos, cresce sozinho quando ninguém grava.",
    topicIds: ["bd-atraso-e-leitura"],
    seeAlso: ["bd-g-replica", "bd-g-lsn"],
  },
  {
    id: "bd-g-hot",
    term: "Atualização HOT",
    expansion: "heap-only tuple",
    definition:
      "Atualização em que a versão nova cabe na mesma página e nenhuma coluna indexada muda, e por isso o índice não ganha entrada.",
    topicIds: ["bd-versoes-da-linha", "bd-indice-demais"],
    seeAlso: ["bd-g-mvcc"],
  },
  {
    id: "bd-g-autovacuum",
    term: "Autovacuum",
    definition:
      "Processo que dispara limpeza e estatística quando uma tabela acumula mudanças. Em tabela grande, o limite proporcional de fábrica demora a agir.",
    topicIds: ["bd-faxina-e-inchaco"],
    seeAlso: ["bd-g-vacuum", "bd-g-inchaco"],
  },
  {
    id: "bd-g-chave-valor",
    term: "Banco de chave e valor",
    definition:
      "Banco que acha valores pelo nome da chave, em memória, com estruturas prontas. Não pergunta por conteúdo.",
    topicIds: ["bd-chave-e-valor"],
    seeAlso: ["bd-g-persistencia"],
  },
  {
    id: "bd-g-documento",
    term: "Banco de documentos",
    definition:
      "Banco que guarda objetos aninhados por coleção. A leitura de um conjunto é direta; regra entre documentos fica por conta do programa.",
    topicIds: ["bd-modelar-documento", "bd-quando-sair-do-relacional"],
    seeAlso: ["bd-g-jsonb"],
  },
  {
    id: "bd-g-grafo",
    term: "Banco de grafo",
    definition:
      "Banco de nós e ligações com tipo e propriedade, feito para perguntar por caminhos de tamanho variável.",
    topicIds: ["bd-perguntas-de-caminho"],
    seeAlso: ["bd-g-consulta-recursiva"],
  },
  {
    id: "bd-g-banco-embutido",
    term: "Banco embutido",
    definition:
      "Banco que é uma biblioteca dentro do programa, lendo um arquivo, sem processo separado. Quem controla o acesso é o sistema de arquivos.",
    topicIds: ["bd-banco-em-arquivo"],
    seeAlso: ["bd-g-sqlite", "bd-g-servidor-de-banco"],
  },
  {
    id: "bd-g-banco-gerenciado",
    term: "Banco gerenciado",
    expansion: "DBaaS",
    definition:
      "Serviço em que o provedor cuida de máquina, sistema e cópias automáticas. Esquema, acesso e teste de volta continuam seus.",
    topicIds: ["bd-banco-gerenciado"],
    seeAlso: ["bd-g-rto"],
  },
  {
    id: "bd-g-brin",
    term: "BRIN",
    expansion: "block range index",
    definition:
      "Índice minúsculo com o mínimo e o máximo de cada trecho de páginas. Só ajuda quando o valor acompanha a posição física da linha.",
    topicIds: ["bd-quando-a-arvore-nao-serve"],
    seeAlso: ["bd-g-arvore-b"],
  },
  {
    id: "bd-g-vetor",
    term: "Busca por vetor",
    expansion: "pgvector, HNSW",
    definition:
      "Procurar os vizinhos mais próximos numa lista de números. O índice aproximado troca parte dos acertos por velocidade, e a perda se mede.",
    topicIds: ["bd-serie-mapa-e-vetor"],
    seeAlso: ["bd-g-extensao"],
  },
  {
    id: "bd-g-tsvector",
    term: "Busca textual",
    expansion: "tsvector e tsquery",
    definition:
      "Representação do texto em radicais, comparada a uma pergunta no mesmo formato. Acento e sinônimo pedem configuração.",
    topicIds: ["bd-busca-em-portugues"],
    seeAlso: ["bd-g-gin"],
  },
  {
    id: "bd-g-cardinalidade",
    term: "Cardinalidade",
    definition:
      "Quantas linhas de um lado podem se ligar a uma do outro: nenhuma, uma ou várias. Decide onde a referência mora e quantas linhas uma junção devolve.",
    topicIds: ["bd-da-conversa-ao-modelo", "bd-juntar-tabelas"],
    seeAlso: ["bd-g-chave-estrangeira", "bd-g-juncao"],
  },
  {
    id: "bd-g-catalogo",
    term: "Catálogo do sistema",
    definition:
      "Tabelas em que o banco descreve a si mesmo: objetos, colunas, restrições e permissões. Consultá-lo dá a documentação que não envelhece.",
    topicIds: ["bd-desenho-em-revisao"],
    seeAlso: ["bd-g-esquema", "bd-g-dicionario-de-dados"],
  },
  {
    id: "bd-g-fencing",
    term: "Cercar o antigo líder",
    expansion: "fencing",
    definition:
      "Tirar do servidor antigo a possibilidade de gravar antes de promover outro: desligar, cortar rede ou acesso ao disco.",
    topicIds: ["bd-troca-de-lider"],
    seeAlso: ["bd-g-lider", "bd-g-split-brain"],
  },
  {
    id: "bd-g-chave-estrangeira",
    term: "Chave estrangeira",
    expansion: "foreign key",
    definition:
      "Coluna que só aceita valores existentes na tabela apontada, ou vazio se ela permitir. O PostgreSQL não cria índice nela sozinho.",
    topicIds: ["bd-regra-no-esquema", "bd-indice-demais"],
    seeAlso: ["bd-g-chave-primaria", "bd-g-restricao"],
  },
  {
    id: "bd-g-chave-natural",
    term: "Chave natural",
    definition:
      "O que identifica a coisa no mundo, como o número pintado dentro de uma safra. Costuma ficar numa restrição única, à parte do número interno.",
    topicIds: ["bd-chave-e-identidade"],
    seeAlso: ["bd-g-chave-substituta"],
  },
  {
    id: "bd-g-chave-primaria",
    term: "Chave primária",
    definition:
      "Coluna ou conjunto que aponta exatamente uma linha, sem repetir nem ficar vazio. É o alvo das referências das outras tabelas.",
    topicIds: ["bd-primeira-tabela", "bd-chave-e-identidade"],
    seeAlso: ["bd-g-chave-estrangeira", "bd-g-restricao-unica"],
  },
  {
    id: "bd-g-chave-substituta",
    term: "Chave substituta",
    expansion: "surrogate key",
    definition:
      "Número ou identificador sem significado, criado só para apontar a linha. Não impede que a mesma coisa seja cadastrada duas vezes.",
    topicIds: ["bd-chave-e-identidade"],
    seeAlso: ["bd-g-chave-natural", "bd-g-uuid"],
  },
  {
    id: "bd-g-cifra-em-transito",
    term: "Cifra em trânsito",
    expansion: "TLS",
    definition:
      "Proteção do caminho entre o programa e o banco. `require` cifra com quem responder; `verify-full` também confere o certificado e o nome.",
    topicIds: ["bd-conexao-e-cifra"],
    seeAlso: [],
  },
  {
    id: "bd-g-colacao",
    term: "Colação",
    expansion: "collation",
    definition:
      "Regras de comparar e ordenar texto, vindas de uma biblioteca. Se mudarem de versão, índices de texto podem deixar de achar linhas.",
    topicIds: ["bd-comparacoes-que-enganam", "bd-subir-de-versao"],
    seeAlso: ["bd-g-indice"],
  },
  {
    id: "bd-g-coluna-larga",
    term: "Coluna larga",
    expansion: "wide column",
    definition:
      "Modelo em que cada tabela é desenhada para uma pergunta, com a chave decidindo a máquina e a ordem.",
    topicIds: ["bd-coluna-larga"],
    seeAlso: ["bd-g-quorum"],
  },
  {
    id: "bd-g-consenso",
    term: "Consenso",
    definition:
      "Acordo entre máquinas sobre o que foi gravado ou quem lidera, mesmo com falhas. Sem maioria, o grupo para em vez de divergir.",
    topicIds: ["bd-fragmentar-e-concordar", "bd-troca-de-lider"],
    seeAlso: ["bd-g-lider", "bd-g-quorum"],
  },
  {
    id: "bd-g-consulta-recursiva",
    term: "Consulta recursiva",
    expansion: "WITH RECURSIVE",
    definition:
      "Consulta que parte de um começo e repete um passo sobre o que acabou de achar, até não surgir nada novo. Serve a hierarquias e rastreios.",
    topicIds: ["bd-arvore-e-rede"],
    seeAlso: ["bd-g-cte"],
  },
  {
    id: "bd-g-copia-de-base",
    term: "Cópia de base",
    definition:
      "Retrato dos arquivos do servidor, feito com ele ligado e com o registro do período. É o ponto de partida para voltar a um instante.",
    topicIds: ["bd-copia-fisica", "bd-voltar-a-um-instante"],
    seeAlso: ["bd-g-arquivamento", "bd-g-copia-incremental"],
  },
  {
    id: "bd-g-copia-fisica",
    term: "Cópia física",
    definition:
      "Cópia das páginas e do registro do servidor inteiro. Restaura na mesma versão maior e permite reaplicar mudanças até um instante.",
    topicIds: ["bd-copia-fisica"],
    seeAlso: ["bd-g-copia-logica", "bd-g-copia-de-base"],
  },
  {
    id: "bd-g-copia-incremental",
    term: "Cópia incremental",
    definition:
      "Leva só o que mudou desde uma cópia anterior. Sem toda a corrente até a cheia, não restaura nada.",
    topicIds: ["bd-copia-fisica"],
    seeAlso: ["bd-g-copia-de-base"],
  },
  {
    id: "bd-g-copia-logica",
    term: "Cópia lógica",
    expansion: "dump",
    definition:
      "Exportação dos comandos ou dados que recriam objetos, feita por conexão comum. Volta em versão mais nova e permite escolher pedaços.",
    topicIds: ["bd-copia-logica"],
    seeAlso: ["bd-g-copia-fisica"],
  },
  {
    id: "bd-g-dependencia-funcional",
    term: "Dependência funcional",
    definition:
      "Regra do tipo “sabendo isto, sei aquilo”, como o número do apicultor determinar o município. Vem do trabalho, não dos dados de hoje.",
    topicIds: ["bd-dependencia-e-forma-normal"],
    seeAlso: ["bd-g-forma-normal"],
  },
  {
    id: "bd-g-dicionario-de-dados",
    term: "Dicionário de dados",
    definition:
      "Lista das tabelas e colunas com o significado, a unidade e quem responde. Gerada do catálogo e dos comentários, acompanha o esquema.",
    topicIds: ["bd-desenho-em-revisao"],
    seeAlso: ["bd-g-catalogo"],
  },
  {
    id: "bd-g-split-brain",
    term: "Dois líderes",
    expansion: "split brain",
    definition:
      "Situação em que dois servidores aceitam gravação ao mesmo tempo e as histórias divergem.",
    topicIds: ["bd-troca-de-lider"],
    seeAlso: ["bd-g-fencing", "bd-g-consenso"],
  },
  {
    id: "bd-g-escrita-enviesada",
    term: "Escrita enviesada",
    expansion: "write skew",
    definition:
      "Duas transações leem o mesmo conjunto, gravam linhas diferentes e juntas quebram a regra. A foto única não percebe.",
    topicIds: ["bd-isolamento-na-pratica"],
    seeAlso: ["bd-g-serializable", "bd-g-foto"],
  },
  {
    id: "bd-g-esquema",
    term: "Esquema",
    expansion: "schema",
    definition:
      "Pasta de nomes dentro de um banco, com permissão própria. A palavra também designa o desenho das tabelas e regras.",
    topicIds: ["bd-laboratorio-postgres", "bd-papeis-e-permissoes"],
    seeAlso: ["bd-g-catalogo"],
  },
  {
    id: "bd-g-estatistica",
    term: "Estatística do planejador",
    definition:
      "Resumo por coluna, tirado de amostra, sobre vazios, valores comuns e distribuição. Desatualizada, leva a plano ruim.",
    topicIds: ["bd-estimativa-e-estatistica"],
    seeAlso: ["bd-g-planejador", "bd-g-plano"],
  },
  {
    id: "bd-g-wraparound",
    term: "Estouro do número de transação",
    expansion: "wraparound",
    definition:
      "O contador de transações tem 32 bits e dá a volta. Se as linhas antigas não forem congeladas a tempo, o banco recusa gravar.",
    topicIds: ["bd-faxina-e-inchaco", "bd-vigiar-o-banco"],
    seeAlso: ["bd-g-vacuum", "bd-g-autovacuum"],
  },
  {
    id: "bd-g-cte",
    term: "Expressão de tabela comum",
    expansion: "CTE, cláusula WITH",
    definition:
      "Resultado com nome, declarado antes da consulta e usado como tabela. Permite conferir um passo de cada vez.",
    topicIds: ["bd-perguntar-em-etapas"],
    seeAlso: ["bd-g-consulta-recursiva"],
  },
  {
    id: "bd-g-extensao",
    term: "Extensão",
    definition:
      "Pacote que acrescenta tipos, funções ou índices ao servidor. Precisa existir na versão e no provedor, e é criada em cada banco.",
    topicIds: ["bd-serie-mapa-e-vetor", "bd-atacar-o-proprio-banco"],
    seeAlso: ["bd-g-postgis", "bd-g-vetor"],
  },
  {
    id: "bd-g-forma-normal",
    term: "Forma normal",
    definition:
      "Degrau de organização em que cada fato mora num lugar só: um valor por célula e cada coluna falando da chave inteira.",
    topicIds: ["bd-dependencia-e-forma-normal"],
    seeAlso: ["bd-g-dependencia-funcional", "bd-g-bcnf"],
  },
  {
    id: "bd-g-bcnf",
    term: "Forma normal de Boyce e Codd",
    expansion: "BCNF",
    definition:
      "Exigência de que toda coluna que determina outra seja chave. Pega repetições que a terceira forma normal ainda deixa passar.",
    topicIds: ["bd-dependencia-e-forma-normal"],
    seeAlso: ["bd-g-forma-normal", "bd-g-dependencia-funcional"],
  },
  {
    id: "bd-g-foto",
    term: "Foto da transação",
    expansion: "snapshot",
    definition:
      "Lista do que já estava confirmado num momento, usada para decidir que versões uma instrução ou transação enxerga.",
    topicIds: ["bd-versoes-da-linha", "bd-isolamento-na-pratica"],
    seeAlso: ["bd-g-mvcc", "bd-g-xmin-xmax"],
  },
  {
    id: "bd-g-fragmentacao",
    term: "Fragmentação",
    expansion: "sharding",
    definition:
      "Dividir os dados entre servidores por uma chave. Junção e unicidade entre pedaços passam a custar rede ou deixam de existir.",
    topicIds: ["bd-fragmentar-e-concordar"],
    seeAlso: ["bd-g-particao"],
  },
  {
    id: "bd-g-funcao-de-janela",
    term: "Função de janela",
    expansion: "window function",
    definition:
      "Cálculo sobre um conjunto de linhas vizinhas que mantém cada linha no resultado, ao contrário do agrupamento.",
    topicIds: ["bd-janelas-vizinhas"],
    seeAlso: [],
  },
  {
    id: "bd-g-gatilho",
    term: "Gatilho",
    expansion: "trigger",
    definition:
      "Função que o banco chama sozinho quando há gravação. Age na mesma transação e é fácil de esquecer que existe.",
    topicIds: ["bd-codigo-dentro-do-banco", "bd-trilha-de-acesso"],
    seeAlso: ["bd-g-trilha-de-auditoria"],
  },
  {
    id: "bd-g-gin",
    term: "GIN",
    expansion: "generalized inverted index",
    definition:
      "Índice invertido: para cada item, a lista das linhas que o contêm. Atende arrays, `jsonb` e busca por palavra, e custa mais para atualizar.",
    topicIds: ["bd-quando-a-arvore-nao-serve", "bd-busca-em-portugues"],
    seeAlso: ["bd-g-tsvector", "bd-g-jsonb"],
  },
  {
    id: "bd-g-gist",
    term: "GiST",
    expansion: "generalized search tree",
    definition:
      "Índice organizado por envelopes que podem se cruzar. Responde a sobreposição de intervalos e proximidade de geometria.",
    topicIds: ["bd-quando-a-arvore-nao-serve"],
    seeAlso: ["bd-g-exclusao", "bd-g-arvore-b"],
  },
  {
    id: "bd-g-grao",
    term: "Grão",
    expansion: "granularidade",
    definition:
      "O que uma linha do resultado representa, dito em frase: uma por apicultor, uma por florada e mês.",
    topicIds: ["bd-resumir-em-grupos", "bd-conferir-a-consulta"],
    seeAlso: ["bd-g-juncao"],
  },
  {
    id: "bd-g-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade de rodar de novo sem mudar o resultado. Em banco, pede chave declarada e conflito tratado.",
    topicIds: ["bd-gravar-em-conjunto", "bd-livro-de-lancamentos"],
    seeAlso: ["bd-g-upsert"],
  },
  {
    id: "bd-g-impasse",
    term: "Impasse",
    expansion: "deadlock",
    definition:
      "Transações que esperam umas pelas outras em círculo. O PostgreSQL detecta e aborta uma delas com o código `40P01`.",
    topicIds: ["bd-impasse"],
    seeAlso: ["bd-g-trava", "bd-g-repeticao"],
  },
  {
    id: "bd-g-inchaco",
    term: "Inchaço",
    expansion: "bloat",
    definition:
      "Espaço ocupado por versões mortas e folga que não volta a ser usada, fazendo tabela ou índice ler mais do que precisa.",
    topicIds: ["bd-faxina-e-inchaco"],
    seeAlso: ["bd-g-vacuum", "bd-g-repack"],
  },
  {
    id: "bd-g-indice",
    term: "Índice",
    definition:
      "Estrutura à parte que leva a certas linhas sem ler todas. Acelera algumas perguntas e cobra em toda gravação.",
    topicIds: ["bd-indice-por-dentro", "bd-indice-para-a-pergunta"],
    seeAlso: ["bd-g-arvore-b"],
  },
  {
    id: "bd-g-injecao",
    term: "Injeção de SQL",
    definition:
      "Texto de fora que entra no comando e muda o que ele faz. O banco só enxerga o papel conectado; o conserto é passar valores como parâmetro.",
    topicIds: ["bd-atacar-o-proprio-banco"],
    seeAlso: ["bd-g-papel", "bd-g-security-definer"],
  },
  {
    id: "bd-g-upsert",
    term: "Inserir ou atualizar",
    expansion: "upsert, ON CONFLICT",
    definition: "Um comando que grava a linha nova ou atualiza a existente pela chave única.",
    topicIds: ["bd-gravar-em-conjunto"],
    seeAlso: ["bd-g-idempotencia", "bd-g-restricao-unica"],
  },
  {
    id: "bd-g-jsonb",
    term: "jsonb",
    definition:
      "Tipo do PostgreSQL que guarda JSON decomposto, com operadores e índice. Não garante nome nem tipo de chave sem uma restrição.",
    topicIds: ["bd-json-na-tabela", "bd-parecidos-mas-diferentes"],
    seeAlso: ["bd-g-gin"],
  },
  {
    id: "bd-g-juncao",
    term: "Junção",
    expansion: "join",
    definition:
      "Combinação de linhas de duas tabelas que satisfazem uma condição. Repete um lado para cada par que encontra.",
    topicIds: ["bd-juntar-tabelas", "bd-juntar-e-ordenar-por-dentro"],
    seeAlso: ["bd-g-juncao-esquerda", "bd-g-cardinalidade"],
  },
  {
    id: "bd-g-juncao-esquerda",
    term: "Junção à esquerda",
    expansion: "LEFT JOIN",
    definition:
      "Junção que mantém toda linha da tabela da esquerda, preenchendo com vazio o que não tem par.",
    topicIds: ["bd-juntar-tabelas"],
    seeAlso: ["bd-g-juncao", "bd-g-nulo"],
  },
  {
    id: "bd-g-juncao-por-dispersao",
    term: "Junção por dispersão",
    expansion: "hash join",
    definition:
      "Monta na memória uma tabela do lado menor, pela chave, e passa o maior consultando-a. Só vale para igualdade.",
    topicIds: ["bd-juntar-e-ordenar-por-dentro"],
    seeAlso: ["bd-g-laco-aninhado", "bd-g-work-mem"],
  },
  {
    id: "bd-g-laco-aninhado",
    term: "Laço aninhado",
    expansion: "nested loop",
    definition:
      "Para cada linha de fora, busca as de dentro. Ótimo com poucas linhas fora e ruim quando a previsão erra para menos.",
    topicIds: ["bd-juntar-e-ordenar-por-dentro", "bd-ler-um-plano"],
    seeAlso: ["bd-g-juncao-por-dispersao"],
  },
  {
    id: "bd-g-indice-so",
    term: "Leitura só pelo índice",
    expansion: "Index Only Scan",
    definition:
      "Resposta tirada do índice sem visitar a tabela, quando ele tem as colunas pedidas e a página está marcada como visível a todos.",
    topicIds: ["bd-indice-para-a-pergunta", "bd-versoes-da-linha"],
    seeAlso: ["bd-g-mapa-de-visibilidade"],
  },
  {
    id: "bd-g-lgpd",
    term: "LGPD",
    expansion: "Lei Geral de Proteção de Dados",
    definition:
      "Lei brasileira sobre tratamento de dado pessoal. Para quem cuida do banco, pede saber onde o dado está, por quanto tempo e como apagar.",
    topicIds: ["bd-dado-pessoal-no-banco"],
    seeAlso: ["bd-g-anonimizacao"],
  },
  {
    id: "bd-g-lider",
    term: "Líder",
    expansion: "primário",
    definition: "Servidor que aceita gravação e cujo registro as réplicas repetem.",
    topicIds: ["bd-replica-por-fluxo", "bd-troca-de-lider"],
    seeAlso: ["bd-g-replica"],
  },
  {
    id: "bd-g-linha",
    term: "Linha",
    expansion: "registro ou tupla",
    definition:
      "Uma ocorrência da coisa que a tabela guarda. Por baixo, o PostgreSQL pode ter várias versões dela.",
    topicIds: ["bd-primeira-tabela", "bd-pagina-e-linha"],
    seeAlso: ["bd-g-tabela"],
  },
  {
    id: "bd-g-livro-de-lancamentos",
    term: "Livro de lançamentos",
    expansion: "ledger",
    definition:
      "Tabela em que só se acrescenta, com partidas que somam zero. Erro se corrige por estorno, e o saldo se explica linha por linha.",
    topicIds: ["bd-livro-de-lancamentos"],
    seeAlso: ["bd-g-idempotencia"],
  },
  {
    id: "bd-g-lsn",
    term: "LSN",
    expansion: "log sequence number",
    definition:
      "Posição no registro de escrita, que só cresce. A distância entre duas posições, em bytes, mede volume gerado, atraso de réplica e ponto para voltar.",
    topicIds: ["bd-registro-de-escrita"],
    seeAlso: ["bd-g-wal", "bd-g-atraso-de-replica"],
  },
  {
    id: "bd-g-mapa-de-visibilidade",
    term: "Mapa de visibilidade",
    definition:
      "Marca, por página, de que todas as versões são visíveis para qualquer transação. A faxina o mantém.",
    topicIds: ["bd-versoes-da-linha", "bd-indice-para-a-pergunta"],
    seeAlso: ["bd-g-indice-so", "bd-g-vacuum"],
  },
  {
    id: "bd-g-mascaramento",
    term: "Mascaramento",
    definition:
      "Trocar dado real por falso em cópias de teste, mantendo as ligações. Resumo de valor curto se reverte por tentativa.",
    topicIds: ["bd-dado-pessoal-no-banco"],
    seeAlso: ["bd-g-anonimizacao", "bd-g-pseudonimizacao"],
  },
  {
    id: "bd-g-memoria-compartilhada",
    term: "Memória compartilhada",
    expansion: "shared_buffers",
    definition:
      "Área em que o PostgreSQL mantém páginas lidas e alteradas. Uma página fora dela ainda pode estar no cache do sistema operacional.",
    topicIds: ["bd-memoria-e-disco"],
    seeAlso: ["bd-g-pagina"],
  },
  {
    id: "bd-g-modo-transacao",
    term: "Modo transação",
    definition:
      "Modo do PgBouncer em que a conexão volta ao conjunto no fim de cada transação. Ajustes de sessão deixam de acompanhar o cliente.",
    topicIds: ["bd-conexao-e-agrupador"],
    seeAlso: ["bd-g-agrupador"],
  },
  {
    id: "bd-g-mvcc",
    term: "MVCC",
    expansion: "multiversion concurrency control",
    definition:
      "Controle de concorrência por versões: quem grava cria uma versão nova, e quem lê continua vendo a que sua foto permite.",
    topicIds: ["bd-versoes-da-linha"],
    seeAlso: ["bd-g-foto", "bd-g-vacuum"],
  },
  {
    id: "bd-g-isolamento",
    term: "Nível de isolamento",
    definition:
      "Quanto uma transação enxerga do que outras fazem ao mesmo tempo. O padrão muda de um produto para outro.",
    topicIds: ["bd-isolamento-na-pratica"],
    seeAlso: ["bd-g-foto", "bd-g-serializable"],
  },
  {
    id: "bd-g-nulo",
    term: "NULL",
    expansion: "valor ausente",
    definition:
      "Marca de valor desconhecido ou inexistente. Não é zero nem texto vazio, e comparar com ele não dá verdadeiro nem falso.",
    topicIds: ["bd-primeira-tabela", "bd-comparacoes-que-enganam"],
    seeAlso: [],
  },
  {
    id: "bd-g-pagina",
    term: "Página",
    expansion: "bloco",
    definition:
      "Unidade de 8 kB em que o PostgreSQL lê e grava, onde moram linhas ou entradas de índice.",
    topicIds: ["bd-pagina-e-linha"],
    seeAlso: ["bd-g-toast"],
  },
  {
    id: "bd-g-papel",
    term: "Papel",
    expansion: "role",
    definition:
      "Identidade no banco, que entra ou apenas agrupa permissões. Vale para o servidor inteiro.",
    topicIds: ["bd-papeis-e-permissoes", "bd-laboratorio-postgres"],
    seeAlso: ["bd-g-privilegio"],
  },
  {
    id: "bd-g-particao",
    term: "Partição",
    definition:
      "Pedaço de uma tabela grande, dividido por faixa, lista ou resto de divisão, no mesmo servidor.",
    topicIds: ["bd-particionar"],
    seeAlso: ["bd-g-poda", "bd-g-fragmentacao"],
  },
  {
    id: "bd-g-persistencia",
    term: "Persistência em Redis e Valkey",
    expansion: "RDB e AOF",
    definition:
      "Foto periódica ou registro de comandos que permite voltar depois de uma queda, cada um com a sua janela de perda.",
    topicIds: ["bd-chave-e-valor"],
    seeAlso: ["bd-g-chave-valor"],
  },
  {
    id: "bd-g-pg-hba",
    term: "pg_hba.conf",
    definition:
      "Arquivo de regras de entrada, lido de cima para baixo: vale a primeira linha que combina com tipo de conexão, banco, papel e endereço.",
    topicIds: ["bd-conexao-e-cifra"],
    seeAlso: [],
  },
  {
    id: "bd-g-pgbouncer",
    term: "PgBouncer",
    definition:
      "Agrupador de conexões para PostgreSQL. Use a 1.26.2 ou mais nova, que corrige falhas no modo transação.",
    topicIds: ["bd-conexao-e-agrupador"],
    seeAlso: ["bd-g-agrupador", "bd-g-modo-transacao"],
  },
  {
    id: "bd-g-planejador",
    term: "Planejador",
    definition:
      "Parte do banco que escolhe como executar uma consulta, comparando custos estimados de vários caminhos.",
    topicIds: ["bd-estimativa-e-estatistica", "bd-ler-um-plano"],
    seeAlso: ["bd-g-plano", "bd-g-estatistica"],
  },
  {
    id: "bd-g-plano",
    term: "Plano de execução",
    expansion: "EXPLAIN",
    definition:
      "Árvore de passos que o banco vai seguir ou seguiu. Com `ANALYZE`, a consulta roda de verdade e mostra o real ao lado do previsto.",
    topicIds: ["bd-ler-um-plano"],
    seeAlso: ["bd-g-planejador"],
  },
  {
    id: "bd-g-poda",
    term: "Poda de partições",
    expansion: "partition pruning",
    definition:
      "Deixar de ler as partições que o filtro já exclui. Função sobre a coluna de divisão costuma impedi-la.",
    topicIds: ["bd-particionar"],
    seeAlso: ["bd-g-particao"],
  },
  {
    id: "bd-g-ponto-de-controle",
    term: "Ponto de controle",
    expansion: "checkpoint",
    definition:
      "Momento em que as páginas alteradas vão para os arquivos, marcando de onde a recuperação pode partir.",
    topicIds: ["bd-memoria-e-disco", "bd-registro-de-escrita"],
    seeAlso: ["bd-g-wal"],
  },
  {
    id: "bd-g-ponto-de-replicacao",
    term: "Ponto de replicação",
    expansion: "replication slot",
    definition:
      "Marca que faz o líder guardar o registro até um consumidor buscá-lo. Esquecido, enche o disco.",
    topicIds: ["bd-replica-por-fluxo", "bd-replicacao-logica"],
    seeAlso: ["bd-g-replica", "bd-g-arquivamento"],
  },
  {
    id: "bd-g-savepoint",
    term: "Ponto de retorno",
    expansion: "SAVEPOINT",
    definition: "Marca dentro da transação para desfazer só o que veio depois, sem perder o resto.",
    topicIds: ["bd-transacao-inteira"],
    seeAlso: ["bd-g-transacao"],
  },
  {
    id: "bd-g-postgis",
    term: "PostGIS",
    definition:
      "Extensão que dá ao PostgreSQL tipos, funções e índices para coordenadas, linhas e áreas.",
    topicIds: ["bd-serie-mapa-e-vetor"],
    seeAlso: ["bd-g-extensao", "bd-g-gist"],
  },
  {
    id: "bd-g-privilegio",
    term: "Privilégio",
    expansion: "GRANT",
    definition:
      "Permissão de fazer uma operação sobre um objeto, concedida com `GRANT` e retirada com `REVOKE`.",
    topicIds: ["bd-papeis-e-permissoes"],
    seeAlso: ["bd-g-papel"],
  },
  {
    id: "bd-g-pseudonimizacao",
    term: "Pseudonimização",
    definition:
      "Troca do identificador guardando em separado como voltar. Continua sendo dado pessoal.",
    topicIds: ["bd-dado-pessoal-no-banco"],
    seeAlso: ["bd-g-anonimizacao", "bd-g-mascaramento"],
  },
  {
    id: "bd-g-quorum",
    term: "Quórum",
    definition:
      "Número mínimo de cópias que precisa responder. Com três, duas formam maioria e toleram uma fora.",
    topicIds: ["bd-coluna-larga", "bd-fragmentar-e-concordar"],
    seeAlso: ["bd-g-consenso"],
  },
  {
    id: "bd-g-pitr",
    term: "Recuperação a um instante",
    expansion: "PITR",
    definition:
      "Restaurar uma cópia de base e reaplicar o registro até uma hora, transação ou posição escolhida.",
    topicIds: ["bd-voltar-a-um-instante"],
    seeAlso: ["bd-g-copia-de-base", "bd-g-arquivamento"],
  },
  {
    id: "bd-g-wal",
    term: "Registro de escrita",
    expansion: "WAL, write-ahead log",
    definition:
      "Anotação sequencial de cada mudança, gravada antes da página. É dela que vivem a recuperação, a réplica e a volta no tempo.",
    topicIds: ["bd-registro-de-escrita"],
    seeAlso: ["bd-g-lsn", "bd-g-ponto-de-controle"],
  },
  {
    id: "bd-g-repack",
    term: "REPACK",
    definition:
      "Comando que reescreve tabela e índices para devolver espaço (desde a 19). Com `CONCURRENTLY`, a trava forte fica só no fim.",
    topicIds: ["bd-faxina-e-inchaco", "bd-manutencao-marcada"],
    seeAlso: ["bd-g-vacuum", "bd-g-inchaco"],
  },
  {
    id: "bd-g-repeticao",
    term: "Repetição de transação",
    expansion: "retry",
    definition:
      "Refazer a transação inteira quando ela é abortada por conflito ou impasse, com limite e pausa. Erro de restrição não se repete.",
    topicIds: ["bd-isolamento-na-pratica", "bd-impasse"],
    seeAlso: ["bd-g-serializable", "bd-g-idempotencia"],
  },
  {
    id: "bd-g-replica",
    term: "Réplica",
    expansion: "standby",
    definition:
      "Servidor que repete o registro de outro, atende leitura e pode assumir. Repete também o apagamento errado.",
    topicIds: ["bd-replica-por-fluxo"],
    seeAlso: ["bd-g-lider", "bd-g-atraso-de-replica"],
  },
  {
    id: "bd-g-replicacao-logica",
    term: "Replicação lógica",
    definition:
      "Envio das mudanças como linhas, de publicações escolhidas para assinaturas. Esquema não vai junto.",
    topicIds: ["bd-replicacao-logica"],
    seeAlso: ["bd-g-replica", "bd-g-ponto-de-replicacao"],
  },
  {
    id: "bd-g-restricao",
    term: "Restrição",
    expansion: "constraint",
    definition:
      "Regra declarada no esquema que o banco faz valer em toda gravação, venha de onde vier.",
    topicIds: ["bd-regra-no-esquema"],
    seeAlso: ["bd-g-restricao-unica", "bd-g-exclusao"],
  },
  {
    id: "bd-g-exclusao",
    term: "Restrição de exclusão",
    expansion: "EXCLUDE",
    definition:
      "Regra que recusa duas linhas que combinem em todos os operadores dados, como a mesma balança em períodos que se cruzam.",
    topicIds: ["bd-regra-no-esquema", "bd-valor-com-prazo"],
    seeAlso: ["bd-g-gist"],
  },
  {
    id: "bd-g-restricao-unica",
    term: "Restrição de unicidade",
    expansion: "UNIQUE",
    definition:
      "Impede duas linhas com os mesmos valores nas colunas dadas. Por padrão, dois vazios não contam como iguais.",
    topicIds: ["bd-chave-e-identidade", "bd-regra-no-esquema"],
    seeAlso: ["bd-g-chave-primaria"],
  },
  {
    id: "bd-g-rpo",
    term: "RPO",
    expansion: "recovery point objective",
    definition: "Quanto trabalho se aceita perder, medido em tempo antes da falha.",
    topicIds: ["bd-plano-de-copia"],
    seeAlso: ["bd-g-rto"],
  },
  {
    id: "bd-g-rto",
    term: "RTO",
    expansion: "recovery time objective",
    definition: "Quanto tempo se aceita até o sistema voltar a atender, somando todas as etapas.",
    topicIds: ["bd-plano-de-copia", "bd-ensaio-de-restauracao"],
    seeAlso: ["bd-g-rpo"],
  },
  {
    id: "bd-g-security-definer",
    term: "SECURITY DEFINER",
    definition:
      "Opção que faz a função rodar com o poder do dono. Sem `search_path` preso, quem chama pode enganá-la.",
    topicIds: ["bd-atacar-o-proprio-banco", "bd-linha-por-linha"],
    seeAlso: [],
  },
  {
    id: "bd-g-seguranca-por-linha",
    term: "Segurança por linha",
    expansion: "row level security",
    definition:
      "Política que filtra quais linhas um papel enxerga e grava. Dono, superusuário e `BYPASSRLS` passam por fora.",
    topicIds: ["bd-linha-por-linha"],
    seeAlso: ["bd-g-papel", "bd-g-privilegio"],
  },
  {
    id: "bd-g-serializable",
    term: "SERIALIZABLE",
    definition:
      "Nível que garante resultado igual ao de alguma execução em fila, abortando conflitos. Só protege entre transações que o usam.",
    topicIds: ["bd-isolamento-na-pratica"],
    seeAlso: ["bd-g-isolamento", "bd-g-escrita-enviesada"],
  },
  {
    id: "bd-g-servidor-de-banco",
    term: "Servidor de banco",
    definition:
      "Programa que fica ligado, é o único que mexe nos arquivos e atende os pedidos dos clientes.",
    topicIds: ["bd-por-que-um-banco"],
    seeAlso: ["bd-g-banco-embutido"],
  },
  {
    id: "bd-g-sql",
    term: "SQL",
    expansion: "Structured Query Language",
    definition:
      "Linguagem de definir, perguntar e mudar dados em banco relacional. Cada produto tem seu dialeto.",
    topicIds: ["bd-por-que-um-banco", "bd-perguntar-a-uma-tabela"],
    seeAlso: ["bd-g-tabela"],
  },
  {
    id: "bd-g-sqlite",
    term: "SQLite",
    definition:
      "Banco embutido num único arquivo, com um escritor por vez e tipagem frouxa fora do modo `STRICT`.",
    topicIds: ["bd-banco-em-arquivo", "bd-laboratorio-postgres"],
    seeAlso: ["bd-g-banco-embutido"],
  },
  {
    id: "bd-g-tabela",
    term: "Tabela",
    expansion: "relação",
    definition: "Grade com nome que guarda um tipo de coisa, com uma linha por ocorrência.",
    topicIds: ["bd-por-que-um-banco", "bd-primeira-tabela"],
    seeAlso: ["bd-g-linha"],
  },
  {
    id: "bd-g-toast",
    term: "TOAST",
    expansion: "the oversized-attribute storage technique",
    definition:
      "Mecanismo que comprime e, se preciso, move campos grandes para uma tabela auxiliar.",
    topicIds: ["bd-pagina-e-linha"],
    seeAlso: ["bd-g-pagina"],
  },
  {
    id: "bd-g-transacao",
    term: "Transação",
    definition:
      "Grupo de comandos que vale inteiro ou não vale. Até o `COMMIT`, os outros não veem.",
    topicIds: ["bd-transacao-inteira", "bd-mudar-com-cuidado"],
    seeAlso: ["bd-g-acid", "bd-g-savepoint"],
  },
  {
    id: "bd-g-trava",
    term: "Trava",
    expansion: "lock",
    definition:
      "Reserva sobre linha, tabela ou número combinado que faz outra operação esperar até a transação acabar.",
    topicIds: ["bd-travas-e-espera"],
    seeAlso: ["bd-g-impasse", "bd-g-trava-consultiva"],
  },
  {
    id: "bd-g-trava-consultiva",
    term: "Trava consultiva",
    expansion: "advisory lock",
    definition:
      "Trava sobre um número que só o programa sabe o que significa. Quem não a pede passa direto.",
    topicIds: ["bd-disputa-pela-linha"],
    seeAlso: ["bd-g-trava"],
  },
  {
    id: "bd-g-trilha-de-auditoria",
    term: "Trilha de auditoria",
    definition:
      "Registro de quem mudou, quando e o que havia antes. Leitura pede outro mecanismo, porque gatilho não a alcança.",
    topicIds: ["bd-trilha-de-acesso"],
    seeAlso: ["bd-g-gatilho"],
  },
  {
    id: "bd-g-uuid",
    term: "UUID",
    definition:
      "Identificador de 128 bits gerado sem consultar o banco. A versão 7 cresce com o tempo, o que agrada o índice.",
    topicIds: ["bd-chave-e-identidade", "bd-indice-por-dentro"],
    seeAlso: ["bd-g-chave-substituta"],
  },
  {
    id: "bd-g-vacuum",
    term: "VACUUM",
    definition:
      "Limpeza que libera o espaço de versões mortas para reuso, atualiza mapas e congela linhas antigas. Em regra não encolhe o arquivo.",
    topicIds: ["bd-faxina-e-inchaco"],
    seeAlso: ["bd-g-autovacuum", "bd-g-mvcc"],
  },
  {
    id: "bd-g-visao",
    term: "Visão",
    expansion: "view",
    definition:
      "Consulta com nome, sem dado próprio. Sem `security_invoker`, lê com o poder do dono.",
    topicIds: ["bd-codigo-dentro-do-banco", "bd-linha-por-linha"],
    seeAlso: ["bd-g-visao-materializada"],
  },
  {
    id: "bd-g-visao-materializada",
    term: "Visão materializada",
    definition: "Resultado de consulta guardado em disco, atualizado só quando alguém manda.",
    topicIds: ["bd-repetir-de-proposito"],
    seeAlso: ["bd-g-visao"],
  },
  {
    id: "bd-g-work-mem",
    term: "work_mem",
    definition:
      "Memória de cada ordenação ou dispersão. Multiplica por operação, processo e sessão.",
    topicIds: ["bd-memoria-e-disco", "bd-juntar-e-ordenar-por-dentro"],
    seeAlso: ["bd-g-juncao-por-dispersao"],
  },
  {
    id: "bd-g-xmin-xmax",
    term: "xmin e xmax",
    definition:
      "Colunas escondidas com a transação que criou a versão da linha e a que a encerrou ou travou.",
    topicIds: ["bd-versoes-da-linha"],
    seeAlso: ["bd-g-mvcc", "bd-g-foto"],
  },
];
