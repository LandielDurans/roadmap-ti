import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Cada projeto termina com uma prova que outra pessoa consegue repetir. A cooperativa de mel,
// os nomes e os números são inventados. Tudo roda em casa, sem serviço pago.
export const PROJECTS: Project[] = [
  defineProject("bd-p01-do-caderno-ao-banco", {
    summary:
      "O caderno de entregas da cooperativa vira um banco que se refaz com um comando. Um roteiro cria o cadastro e as entregas, responde dez perguntas e conserta pesos lançados em gramas, sempre ensaiando antes e contando depois.",
    extraTopicIds: ["bd-por-que-um-banco"],
    components: [
      "Docker ou PostgreSQL instalado, com o contêiner `mel-pg` do laboratório",
      "Um arquivo `mel.sql` que cria e preenche `apicultor` e `entrega`",
      "Um arquivo de perguntas, cada uma com a contagem prevista",
      "Pasta `mel/` com histórico no Git",
    ],
    withoutHardware:
      "Um computador que rode o PostgreSQL basta. Os dados saem de `generate_series` e de poucas linhas escritas à mão.",
    architecture: [
      "O roteiro apaga somente as tabelas que ele mesmo cria, na ordem em que uma não segura a outra, e recria tudo.",
      "`apicultor` guarda cada pessoa uma vez, e `entrega.apicultor_id` aponta para ela e recusa quem não existe.",
      "Os dados saem de contas sobre o número da linha, sem sorteio, com vazios, homônimos e algumas entregas acima de 1000 lançadas em gramas, em múltiplos de 100.",
      "O conserto roda numa transação, com o mesmo filtro do `SELECT` de ensaio, e não muda nada na segunda vez.",
    ],
    deliverables: [
      {
        id: "roteiro",
        text: "`mel.sql` que roda duas vezes seguidas com `ON_ERROR_STOP` e termina com a mesma contagem e a mesma soma.",
      },
      {
        id: "dez-perguntas",
        text: "Dez perguntas em português, cada uma com a consulta, a contagem prevista antes de rodar e a explicação das previsões erradas. Ao menos uma usa `IS NULL`, outra parênteses e outra `LIMIT` com desempate.",
      },
      {
        id: "conserto",
        text: "O ensaio, o número previsto, o `UPDATE … RETURNING` dentro de `BEGIN`, uma rodada com `ROLLBACK`, outra com `COMMIT` e a repetição que responde `UPDATE 0`.",
      },
      {
        id: "recusas",
        text: "Três gravações que o banco recusa (apicultor inexistente, nome vazio e número com vírgula), com a mensagem de cada uma.",
      },
      {
        id: "do-zero",
        text: "Registro de uma reconstrução depois de remover o contêiner e o volume do seu laboratório, com o tempo gasto. Remover o volume apaga os dados, sem volta.",
      },
    ],
    proves:
      "Que você cria um banco que outra pessoa refaz sozinha, sabe quantas linhas vai mudar antes de mudar e consegue desistir a tempo.",
    stretchGoals: [
      "Abrir duas janelas do `psql` e mostrar o que a segunda enxerga enquanto a primeira não confirmou.",
      "Trocar o `DELETE` de uma entrega errada por uma marca de cancelamento e ajustar as dez consultas.",
    ],
  }),

  defineProject("bd-p02-fechamento-da-safra", {
    summary:
      "Cinco relatórios do fim da safra (por município, por apicultor, por florada, por mês e de quem não entregou), sobre dados que têm homônimo, vazio e número escrito como texto. Cada relatório vem com a consulta que o acusaria se estivesse errado.",
    extraTopicIds: ["bd-perguntar-em-etapas"],
    components: [
      "O banco `mel` do projeto anterior ou um banco `treino` novo",
      "Uma tabela só de texto com uma importação ruim inventada",
      "Um arquivo por relatório, com a consulta e a sua conferência",
    ],
    withoutHardware:
      "Um PostgreSQL local. Trinta linhas escritas à mão bastam para plantar os casos feios.",
    architecture: [
      "Os valores em texto são convertidos com `pg_input_is_valid`, e o que não converte vai para uma lista com o texto original.",
      "Cada relatório declara o grão em uma frase e agrupa pelo identificador, nunca só pelo nome.",
      "O relatório por mês tem uma coluna por mês com `FILTER`, com começo incluído e fim excluído.",
      "A conferência refaz a conta direto na origem e devolve só o que difere, com `FULL JOIN` e `IS DISTINCT FROM`.",
    ],
    deliverables: [
      {
        id: "cinco-relatorios",
        text: "Os cinco relatórios, cada um com a frase do grão e o resultado esperado calculado à mão para um apicultor.",
      },
      {
        id: "conferencias",
        text: "Cinco conferências que voltam vazias com os dados certos.",
      },
      {
        id: "estrago",
        text: "Um erro plantado por relatório (linha duplicada, homônimos fundidos, filtro que esquece o vazio) e a saída da conferência acusando cada um.",
      },
      {
        id: "recusados",
        text: "A lista dos valores que não viraram número, com o motivo, e a prova de que aceitos mais recusados dão o total lido.",
      },
    ],
    proves:
      "Que você não confia num número só porque a consulta rodou, e sabe mostrar por onde ele estaria errado.",
    stretchGoals: [
      "Entregar o relatório por município e apicultor com subtotais numa consulta só, com `ROLLUP`.",
      "Plantar dois erros que mantêm o total geral igual e mostrar que a conferência por apicultor os pega.",
    ],
  }),

  defineProject("bd-p03-modelo-em-revisao", {
    summary:
      "Da entrevista ao esquema que se defende sozinho: tabelas, regras com nome, preço por período, diagrama, dicionário e duas decisões registradas com a alternativa descartada.",
    extraTopicIds: ["bd-chave-e-identidade", "bd-tipo-certo"],
    components: [
      "Anotações de uma conversa sobre o trabalho de alguém, ou do caso da cooperativa",
      "PostgreSQL 19 com a extensão `btree_gist`, que vem na imagem oficial",
      "Roteiro do esquema, arquivo de gravações erradas e arquivo de gravações estranhas e válidas",
      "Diagrama em Mermaid e dicionário gerado por consulta ao catálogo",
    ],
    withoutHardware:
      "Um PostgreSQL local e um editor de texto. Se não houver quem entrevistar, use o caso e anote as suposições.",
    architecture: [
      "Cada tabela responde a uma frase, com `id` gerado e uma restrição única sobre o que se vê no mundo.",
      "As regras ficam no esquema, com nome que se lê como a frase; o que não coube fica listado, com onde vai morar.",
      "O preço tem período com fim excluído e não aceita sobreposição; uma consulta acha os buracos.",
    ],
    deliverables: [
      {
        id: "esquema",
        text: "Roteiro que cria tudo do zero, com comentários nas tabelas centrais, e o diagrama.",
      },
      {
        id: "trinta-recusas",
        text: "Trinta gravações erradas. Rodadas sem `ON_ERROR_STOP`, a saída tem trinta linhas com `ERROR:` e a contagem das tabelas não muda.",
      },
      {
        id: "dez-estranhas",
        text: "Dez gravações estranhas e válidas, inclusive as de borda, que entram com `ON_ERROR_STOP` ligado.",
      },
      {
        id: "preco-na-data",
        text: "Três reajustes e uma correção retroativa sem apagar linha, com as respostas a quanto valia em tal data e o que se sabia em tal data.",
      },
      {
        id: "decisoes",
        text: "Duas decisões em meia página cada: problema, escolha, alternativa descartada e o que faria rever.",
      },
    ],
    proves:
      "Que você transforma conversa em regra que o banco cobra, e defende o desenho com casos, não com gosto.",
    stretchGoals: [
      "Pedir a outra pessoa cinco linhas estranhas que você não previu e registrar o que mudou no desenho.",
      "Fundir dois cadastros da mesma pessoa numa transação, guardando qual identificador virou qual.",
    ],
  }),

  defineProject("bd-p04-rastro-do-pote", {
    summary:
      "De um lote envasado até as colmeias, e de uma colmeia até tudo que recebeu o mel dela. Os dados entram por arquivo, a consulta diz a fração de cada origem, e um círculo plantado no meio precisa ser acusado.",
    extraTopicIds: ["bd-conferir-a-consulta"],
    components: [
      "Tabelas `lote`, `colheita` e `mistura`",
      "Dois CSV inventados, com linhas repetidas, texto em coluna de número e um círculo",
      "Roteiro de carga por tabela de passagem",
      "Função e gatilho no banco, com testes em SQL",
    ],
    withoutHardware: "Um PostgreSQL local. Vinte lotes em quatro níveis já mostram os casos.",
    architecture: [
      "`\\copy` leva o arquivo para a passagem; o que converte segue com `ON CONFLICT`, e o resto fica com o motivo.",
      "A recursão para trás multiplica a fração de cada passo e soma por colmeia no fim.",
      "A recursão para a frente lista o que precisa ser recolhido, com o caminho.",
      "A cláusula `CYCLE` marca o círculo; um gatilho ou uma função impede que o lote entre nele mesmo diretamente.",
    ],
    deliverables: [
      {
        id: "carga",
        text: "Carga que, rodada duas vezes, deixa a mesma contagem e a mesma soma, com a lista das linhas recusadas.",
      },
      {
        id: "origem",
        text: "Consulta de origem cujas frações somam um (arredondando na sexta casa), conferida à mão num lote que chega à mesma colmeia por dois caminhos.",
      },
      {
        id: "recolhimento",
        text: "Consulta que, dada uma colmeia, lista todos os lotes atingidos e o caminho até cada um.",
      },
      {
        id: "circulo",
        text: "O círculo plantado aparece listado com o caminho, e a consulta termina.",
      },
      {
        id: "maiores-origens",
        text: "As três maiores origens de cada lote final, com desempate declarado, usando janela.",
      },
    ],
    proves:
      "Que você resolve dentro do banco uma pergunta de vários passos e sabe o que acontece quando o dado é impossível.",
    stretchGoals: [
      "Escrever testes com pgTAP, inclusive um que falha quando o gatilho é desligado de propósito.",
      "Guardar a árvore dos entrepostos com `ltree` e mover uma prateleira conferindo antes e depois.",
    ],
  }),

  defineProject("bd-p05-autopsia-de-uma-tabela", {
    summary:
      "Uma tabela ocupa 27 MB e quase não tem mais dado. Você escreve o laudo: quanto ela deveria ocupar, o que há nas páginas, quem segurava a limpeza e quanto voltou depois do conserto.",
    components: [
      "PostgreSQL 19 com `pageinspect` e `pgstattuple`",
      "Uma tabela com chave primária e 200 mil linhas geradas, com a limpeza automática desligada só nela por `ALTER TABLE … SET (autovacuum_enabled = off)`",
      "Duas janelas do `psql`",
      "Roteiro que outra pessoa roda do começo ao fim",
    ],
    withoutHardware: "Um PostgreSQL local com pouco mais de 100 MB livres em disco.",
    architecture: [
      "Antes de criar, a estimativa de bytes por linha e de páginas fica escrita.",
      "Uma segunda sessão abre transação em `REPEATABLE READ` e lê a tabela antes da exclusão, segurando as versões.",
      "Medidas em cada passo: tamanho, percentual de mortas e de espaço livre, e o que o `VACUUM (VERBOSE)` diz.",
      "`REPACK (CONCURRENTLY)` devolve o espaço; quanto volta depende do que continua vivo, por isso a conta é feita antes.",
    ],
    deliverables: [
      {
        id: "estimado-medido",
        text: "Estimativa e medida lado a lado, com a explicação da diferença.",
      },
      {
        id: "na-pagina",
        text: "Saída de `heap_page_items` e de `xmin` e `xmax` mostrando a versão velha e a nova de uma linha atualizada.",
      },
      {
        id: "quem-segurava",
        text: "A consulta a `pg_stat_activity` que aponta a sessão, o `VACUUM` impedido e o mesmo `VACUUM` depois de ela terminar.",
      },
      {
        id: "laudo",
        text: "Uma página com os números de antes e depois, a causa, o conserto e o que teria avisado antes. O autovacuum religado no fim.",
      },
    ],
    proves:
      "Que você explica para onde foi o espaço com medida, sem palpite e sem comando pesado por reflexo.",
    stretchGoals: [
      "Comparar `n_tup_hot_upd` com fator de preenchimento 100 e 70.",
      "Segurar a limpeza com um ponto de replicação ou uma transação preparada e achar o culpado de outro jeito.",
    ],
  }),

  defineProject("bd-p06-dez-consultas-lentas", {
    summary:
      "Um banco com alguns milhões de linhas e dez consultas que demoram. Para cada uma, você escreve a hipótese, prova a causa no plano, conserta uma coisa por vez e mostra que o resultado é o mesmo e que gravar não ficou caro demais.",
    extraTopicIds: [
      "bd-indice-por-dentro",
      "bd-indice-para-a-pergunta",
      "bd-juntar-e-ordenar-por-dentro",
    ],
    components: [
      "`pesagem` com três milhões de linhas, mais `colmeia`, `apiario` e `apicultor`",
      "`pg_stat_statements` ligado no laboratório",
      "Roteiro com as dez consultas e uma carga de inserção cronometrada",
    ],
    withoutHardware:
      "Um PostgreSQL local com cerca de 2 GB livres. Em máquina modesta, use um milhão de linhas e diga isso no laudo.",
    architecture: [
      "Os defeitos variam: função na coluna, índice que falta, `OFFSET` alto, subconsulta por linha, estimativa errada e ordenação em disco. Peça a alguém que plante parte deles sem contar.",
      "A medida principal é a de páginas lidas, com `EXPLAIN (ANALYZE, BUFFERS)`; o tempo acompanha, com a máquina anotada.",
      "Antes dos consertos, combine quanto a carga de inserção pode subir.",
      "Cada resultado é comparado com o original nos dois sentidos com `EXCEPT` e pela contagem.",
    ],
    deliverables: [
      {
        id: "base-repetivel",
        text: "Roteiro que recria o banco e roda `ANALYZE`, para outra pessoa obter os mesmos volumes.",
      },
      {
        id: "dez-laudos",
        text: "Para cada consulta: hipótese, plano antes, mudança, plano depois e páginas lidas.",
      },
      {
        id: "mesmo-resultado",
        text: "A comparação que prova resultado idêntico antes e depois.",
      },
      {
        id: "custo-de-gravar",
        text: "Tempo da carga e tamanho dos índices antes e depois, contra o limite combinado.",
      },
      {
        id: "nao-era-indice",
        text: "Ao menos dois casos resolvidos sem criar índice, com a explicação.",
      },
    ],
    proves: "Que você acha a causa antes do remédio e presta conta do que o remédio custou.",
    stretchGoals: [
      "Reproduzir um plano genérico ruim com `PREPARE` e `plan_cache_mode`.",
      "Esconder os índices candidatos a sair com o HypoPG antes de apagar algum.",
    ],
  }),

  defineProject("bd-p07-o-ultimo-tambor", {
    summary:
      "Cinquenta compradores disputam cem unidades. Você entrega a venda ingênua, que vende o que não existe, e três jeitos certos, cada venda com o seu lançamento num livro que soma zero.",
    extraTopicIds: ["bd-transacao-inteira", "bd-travas-e-espera"],
    components: [
      "Tabelas `estoque`, `venda`, `tambor_vendido` e `movimento`",
      "Um arquivo de `pgbench` por técnica",
      "Consultas de conferência rodadas depois de cada disputa",
    ],
    withoutHardware: "Um PostgreSQL local; o `pgbench` vem junto e roda dentro do contêiner.",
    architecture: [
      "Cada disputa tem mil transações (`-c 50 -t 20`), a partir do mesmo estado inicial.",
      "A versão ingênua lê, pausa e grava. As certas usam uma instrução com a condição, `FOR UPDATE` e restrição única por tambor.",
      "O lançamento entra na mesma transação da venda, com `UNIQUE (pedido, conta)`.",
      "A conferência compara vendas com o estoque inicial, procura saldo negativo e soma o livro.",
    ],
    deliverables: [
      {
        id: "ingenua-falha",
        text: "A saída da versão ingênua vendendo mais do que havia.",
      },
      {
        id: "tres-tecnicas",
        text: "Três técnicas que, em mil transações, nunca passam de cem vendas nem deixam saldo negativo.",
      },
      {
        id: "livro-fecha",
        text: "Soma do livro igual a zero, por lançamento e no total, e a tentativa de alterar um lançamento recusada.",
      },
      {
        id: "tabela-comparativa",
        text: "Vendas, recusas, latência e o que o programa precisa fazer em cada técnica, com a sua escolha.",
      },
    ],
    proves: "Que você provoca a corrida antes de dizer que a consertou.",
    stretchGoals: [
      "Acrescentar a técnica com `SERIALIZABLE` em todas as transações, repetindo com `--max-tries`.",
      "Montar uma fila de tarefas com `SKIP LOCKED` e matar um trabalhador no meio.",
    ],
  }),

  defineProject("bd-p08-painel-de-doze-perguntas", {
    summary:
      "Um coletor responde doze perguntas sobre o banco e guarda as respostas. Durante uma semana simulada, quatro defeitos aparecem sem aviso, e você precisa achar cada um pelo que foi coletado.",
    extraTopicIds: ["bd-servidor-e-parametros", "bd-travas-e-espera", "bd-consulta-lenta"],
    components: [
      "Contêiner `mel-pg` com `pg_stat_statements`",
      "Roteiro coletor e tabela de amostras",
      "Carga com `pgbench` repetida em sete rodadas, que fazem de dias",
      "Um roteiro de defeitos escrito por outra pessoa, ou sorteado",
    ],
    withoutHardware: "Um PostgreSQL local. Cada rodada pode durar dez minutos.",
    architecture: [
      "A cada minuto o coletor grava sessões por estado e espera, idade da transação mais velha, registro retido, tamanho e contadores.",
      "Cada alarme tem limite, duração mínima e a primeira ação em uma linha.",
      "Os defeitos: fila atrás de uma trava, transação esquecida, ponto de replicação sem consumidor e conexões esgotadas.",
    ],
    deliverables: [
      {
        id: "doze-consultas",
        text: "As doze perguntas, cada uma com a consulta e o que é o normal dela no laboratório. As que não se aplicam ali dizem por quê.",
      },
      {
        id: "alarmes",
        text: "Folha de alarmes com limite, motivo e ação, e o disparo de cada um provocado de propósito.",
      },
      {
        id: "quatro-relatos",
        text: "Para cada defeito: hora em que começou, pista nas amostras, conserto e medida depois.",
      },
      {
        id: "falsos",
        text: "Contagem dos alarmes que tocaram à toa e o ajuste feito em cada um.",
      },
    ],
    proves:
      "Que você percebe o problema pelos números que guardou, e não só quando alguém reclama.",
    stretchGoals: [
      "Gerar um relatório do registro do servidor com o pgBadger.",
      "Acrescentar um quinto defeito, disco cheio, num contêiner `mel-cheio` à parte.",
    ],
    safety:
      "Encerrar sessão desfaz a transação dela, e disco cheio derruba o servidor. Faça só no laboratório, e o disco cheio num contêiner separado.",
  }),

  defineProject("bd-p09-apagaram-a-safra", {
    summary:
      "O plano de uma página, a cópia com registro arquivado e a volta executada: alguém apaga as entregas com o sistema gravando, e você traz a tabela de volta ao instante anterior sem perder o que veio depois.",
    extraTopicIds: ["bd-dia-ruim", "bd-copia-logica"],
    components: [
      "Contêiner à parte: `docker run -d --name mel-dupla --entrypoint sleep -u postgres postgres:19 infinity`",
      "Dentro dele, um servidor criado com `initdb`, com `archive_mode = on`, e uma pasta para o registro",
      "`pg_basebackup`, `pg_waldump` e `pg_dump`, que vêm na imagem",
      "Roteiros de cópia, de volta e de conferência",
    ],
    withoutHardware:
      "Um computador com Docker. Tudo cabe num contêiner, em menos de 1 GB; o segundo servidor usa outra pasta e outra porta.",
    architecture: [
      "O `archive_command` grava com outro nome, sincroniza e só então renomeia, sem sobrescrever.",
      "Depois do estrago: `pg_switch_wal()` no original, restauração em outra pasta com `archive_mode = off` e procura da transação no registro.",
      "A volta para com `recovery_target_xid` e `recovery_target_inclusive = off`, em pausa, para conferir antes.",
      "Só a tabela apagada volta ao original, por `pg_dump --data-only`; o que foi gravado depois continua lá.",
    ],
    deliverables: [
      {
        id: "plano",
        text: "Uma página com perda máxima, tempo para voltar, desastres cobertos e não cobertos, quem faz e quem confere.",
      },
      {
        id: "copia-automatica",
        text: "Roteiro de cópia que para no primeiro erro, confere com `pg_verifybackup` e é rodado em data marcada, pelo agendador do sistema ou à mão.",
      },
      {
        id: "volta",
        text: "Linha do tempo cronometrada da volta, comparada com o prometido.",
      },
      {
        id: "nada-perdido",
        text: "Contagem e soma iguais às de antes do estrago e as linhas gravadas depois ainda presentes.",
      },
      {
        id: "ensaio",
        text: "Ensaio semanal que restaura num ambiente novo, confere, grava o relatório e reprova uma cópia estragada de propósito.",
      },
    ],
    proves: "Que a sua cópia já voltou, em quanto tempo, e que você sabe o que ela não cobre.",
    stretchGoals: [
      "Repetir o caminho com o pgBackRest, com cópia cifrada e incremental.",
      "Sortear o instante de volta em cada ensaio.",
    ],
    safety:
      "O `DELETE` sem filtro e a restauração são só para o contêiner do exercício. Nunca restaure por cima do original.",
  }),

  defineProject("bd-p10-o-lider-caiu", {
    summary:
      "Três servidores PostgreSQL com troca automática de líder pelo Patroni, uma tabela particionada recebendo gravações e cinco quedas cronometradas. No fim, o líder antigo volta como réplica.",
    components: [
      "Um contêiner `postgres:19` à parte, com os pacotes `patroni`, `etcd-server` e `etcd-client` instalados por `apt-get`",
      "Três pastas de dados e três portas dentro dele",
      "Um programa que grava números em sequência e anota os confirmados",
      "`pesagem` particionada por mês",
    ],
    withoutHardware:
      "Um computador com Docker e uns 2 GB livres. Três servidores num contêiner servem para o ensaio, mas não protegem de máquina perdida, e um etcd só é ponto único: escreva isso no relatório.",
    architecture: [
      "A configuração do Patroni e do etcd se escreve com a documentação oficial deles; o tópico de troca de líder explica o papel de cada peça.",
      "Ligue `synchronous_mode` no Patroni e `wal_log_hints` no PostgreSQL, para que o antigo possa ser rebobinado.",
      "O programa conecta com a lista dos três e `target_session_attrs=read-write`.",
      "A queda se simula encerrando o agente do líder pelo PID, com `kill -9` só nele, e parando o PostgreSQL dele com `pg_ctl -m immediate stop`.",
    ],
    deliverables: [
      {
        id: "cluster",
        text: "Roteiro que monta tudo do zero e a saída de `patronictl list` com um líder, uma réplica síncrona e outra assíncrona.",
      },
      {
        id: "cinco-quedas",
        text: "Cinco quedas do líder com o tempo sem gravar em cada uma. O número depende de `ttl` e `loop_wait`: diga os seus.",
      },
      {
        id: "nada-confirmado-sumiu",
        text: "Toda gravação confirmada antes da queda encontrada depois, comparando a lista do programa com a tabela.",
      },
      {
        id: "antigo-volta",
        text: "O antigo de novo como réplica, com o trecho do registro que mostra o rebobinamento ou a explicação de por que não foi preciso.",
      },
      {
        id: "particoes",
        text: "Plano de uma consulta que lê uma partição só, a criação do mês seguinte e o destaque do mais antigo.",
      },
    ],
    proves:
      "Que você mede o que a troca automática entrega e sabe o que ela custa e o que continua fora.",
    stretchGoals: [
      "Desligar a confirmação síncrona, repetir as quedas sob carga e contar o que se perde.",
      "Parar o etcd e registrar o que o líder faz, comparando com o que a documentação promete.",
    ],
    safety:
      "Parada imediata e rebobinamento destroem dado. Use um contêiner só para isto, sem porta publicada e sem dado real.",
  }),

  defineProject("bd-p11-mudanca-de-casa", {
    summary:
      "Um sistema pequeno em MySQL passa para o PostgreSQL enquanto um programa grava nele: inventário, carga ensaiada, papéis novos, base de teste mascarada e uma virada com critério para voltar.",
    components: [
      "Contêineres de MySQL e de PostgreSQL, sem porta publicada para fora",
      "pgloader, ou o registro do erro e a alternativa que você usou",
      "Um programa que grava entregas na origem",
      "Roteiros de carga, conferência, papéis e máscara",
    ],
    withoutHardware:
      "Um computador com Docker e alguns gigabytes livres. A origem é um esquema seu, com data zero, `ENUM` com opção vazia e maiúsculas trocadas de propósito.",
    architecture: [
      "O inventário lista tabelas, gatilhos, funções da origem usadas no SQL, quem conecta e o dado pessoal por coluna.",
      "A primeira carga roda com o programa gravando; o que entrou depois vai em lotes pela chave, e a parada fica só para o último lote, cronometrada. Lote pela chave não leva linha antiga alterada ou apagada: o programa do ensaio só acrescenta.",
      "No destino, dono sem `LOGIN`, papel do programa com o mínimo e privilégios padrão para o que vier.",
      "A origem fica só para leitura depois da virada, pelo prazo combinado.",
    ],
    deliverables: [
      {
        id: "inventario",
        text: "Inventário e lista do que a ferramenta não leva, com quem reescreve cada item.",
      },
      {
        id: "conferencia",
        text: "Contagem por tabela, soma e extremos por coluna e amostra campo a campo sem diferença, ou com cada diferença decidida.",
      },
      {
        id: "permissoes",
        text: "Matriz de permissões testada nos dois sentidos com `SET ROLE`.",
      },
      {
        id: "base-mascarada",
        text: "Base de teste em que as contagens por apicultor continuam iguais e nenhum nome ou telefone original aparece.",
      },
      {
        id: "virada",
        text: "Roteiro de uma página com hora, critério para seguir, critério para voltar, ponto sem volta e o tempo medido no ensaio.",
      },
    ],
    proves: "Que você muda o banco de lugar com conta fechada, permissão certa e saída planejada.",
    stretchGoals: [
      "Acrescentar no destino uma coluna obrigatória em duas etapas, medindo a trava.",
      "Comparar dez consultas reais nos dois bancos e explicar as que mudam de resultado.",
    ],
  }),

  defineProject("bd-p12-um-banco-para-mostrar", {
    summary:
      "Um repositório que sobe com um comando e junta o que a área ensinou: modelo com regras, uma consulta consertada, cópia que volta, permissões provadas e uma parte em outro modelo de dados, com a decisão de usar ou não.",
    extraTopicIds: [
      "bd-chave-e-valor",
      "bd-serie-mapa-e-vetor",
      "bd-perguntas-de-caminho",
      "bd-ensaio-de-restauracao",
      "bd-papeis-e-permissoes",
      "bd-ler-um-plano",
    ],
    components: [
      "Contêiner com versão fixa e dados gerados por roteiro com semente",
      "Os roteiros dos projetos anteriores, limpos",
      "Um experimento com documento, chave e valor, grafo ou extensão (mapa, série ou vetor)",
      "Texto de abertura de uma tela",
    ],
    withoutHardware:
      "Um computador com Docker. Escolha um só modelo extra; em máquina modesta, `jsonb` ou uma extensão no próprio PostgreSQL bastam.",
    architecture: [
      "Um comando cria, carrega e confere; outro apaga uma tabela do laboratório e a restaura.",
      "Cada promessa do texto aponta para um arquivo com a saída real.",
      "O experimento tem critério de reprovação escrito antes e é comparado com o PostgreSQL bem ajustado.",
    ],
    deliverables: [
      {
        id: "um-comando",
        text: "Teste numa pasta recém-clonada, seguindo só o texto, sem porta aberta para fora e sem senha no repositório.",
      },
      {
        id: "tres-provas",
        text: "Consulta antes e depois com páginas lidas, relatório do último ensaio de volta e saída das operações negadas ao papel do programa.",
      },
      {
        id: "decisao",
        text: "Uma página sobre o outro modelo: o problema medido, o custo de operar o segundo, a escolha e o que faria mudar.",
      },
      {
        id: "outra-pessoa",
        text: "Alguém de fora sobe, quebra e recupera só com o texto, e os tropeços são corrigidos.",
      },
      {
        id: "demonstracao",
        text: "Demonstração de dois minutos ensaiada, com a lista do que ficou de fora.",
      },
    ],
    proves:
      "Que você entrega um banco que outra pessoa consegue operar e diz onde o seu trabalho termina.",
    stretchGoals: [
      "Acrescentar o papel de um assistente de IA, só de leitura, e mostrar o que o banco recusa a ele.",
      "Contar no texto um erro seu: como percebeu, o que consertou e o que passou a conferir.",
    ],
  }),
];
