import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_02: Topic[] = [
  defineTopic("fs-da-tela-as-tabelas", {
    summary:
      "Partir do desenho das telas para chegar às tabelas: separar o que é coisa, o que é ligação, o que é conta e o que é histórico, e testar o modelo com três telas antes de criar a primeira coluna.",
    why: "O síndico reajusta a hora da máquina e o extrato de fevereiro de todo mundo muda junto. Ninguém mexeu em fevereiro: o preço estava guardado num lugar só, e a tela multiplicava pelo valor de hoje. Tabela criada na pressa responde à primeira tela e atrapalha a terceira. Meia hora com as telas desenhadas em papel mostra o que precisa ser guardado, o que se calcula e o que tem de ficar congelado no dia em que aconteceu.",
    subtopics: [
      {
        id: "fs-da-tela-as-tabelas--marcar-a-tela",
        text: "Imprima ou desenhe a tela e marque cada informação com uma de quatro palavras: coisa (máquina, morador), ligação (quem reservou o quê), conta (total do mês) ou histórico (quando foi cancelada). Coisa e ligação viram tabela; conta vira consulta; histórico vira coluna de data ou linha nova",
      },
      {
        id: "fs-da-tela-as-tabelas--um-para-muitos",
        text: "Um para muitos: um prédio tem muitas máquinas, e cada máquina está num prédio só. A referência mora do lado dos muitos, `maquina.predio_id`. Guardar uma lista de máquinas dentro do prédio parece prático até alguém precisar mudar uma delas ou contar quantas secam",
      },
      {
        id: "fs-da-tela-as-tabelas--muitos-para-muitos",
        text: "Muitos para muitos pede uma terceira tabela: um aviso vai para vários moradores, e cada um recebe vários. `aviso_morador(aviso_id, morador_id, lido_em)`, com os dois ids como chave, guarda a ligação e o que é próprio dela, como a hora da leitura",
      },
      {
        id: "fs-da-tela-as-tabelas--calcular-ou-congelar",
        text: "Calcule o que pode ser refeito a qualquer hora; congele o que era verdade num momento. O preço da hora vive em `maquina.centavos`, e a reserva copia o valor do dia para `reserva.centavos`. A pergunta que decide: se a origem mudar amanhã, o registro antigo deve mudar junto?",
      },
      {
        id: "fs-da-tela-as-tabelas--id-no-endereco",
        text: "O id que aparece no endereço conta uma história: `/reservas/512` diz quantas reservas existem e convida a tentar a 511. Um UUID esconde a contagem, e o PostgreSQL gera um com `uuidv7()`, que cresce com o tempo. Nenhum dos dois substitui a conferência de dono no servidor",
      },
      {
        id: "fs-da-tela-as-tabelas--opcoes",
        text: "Lista de opções tem dois lugares certos. No código, com `CHECK (tipo IN ('lavar', 'secar'))`, quando cada opção muda o comportamento do programa. Em tabela, quando o síndico cria, renomeia ou desativa sem publicar nada, como os motivos de bloqueio",
      },
      {
        id: "fs-da-tela-as-tabelas--um-lugar-para-cada-fato",
        text: "Cada fato num lugar só. Se `livre` for uma coluna da máquina e também puder ser deduzido das reservas, um dia as duas respostas vão discordar. Guardar o resultado de uma conta é uma decisão de velocidade, tomada depois de medir, com um responsável por mantê-lo em dia",
      },
      {
        id: "fs-da-tela-as-tabelas--tres-telas",
        text: "Teste o modelo antes de criar: escolha três telas bem diferentes, como a grade do dia, o extrato do morador e o painel do síndico, e escreva em português de onde sai cada número. Se uma informação só sai com “aí eu guardo também em…”, volte ao desenho",
      },
    ],
    tools: [
      "Papel, ou uma ferramenta de desenho, para as telas e as setas",
      "PostgreSQL 18 ou mais novo: instalado, ou em contêiner (um programa isolado do resto da máquina, com o Docker): `docker run --name lavanderia-banco -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:5432:5432 -d postgres:19`, só para estudo, porque entra sem senha",
      "`psql`, o terminal do PostgreSQL; no contêiner, `docker exec -it lavanderia-banco psql -U postgres`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições, chaves e referências",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "node-postgres: o cliente de PostgreSQL para Node",
        url: "https://node-postgres.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe primeiro. Depois peça à IA telas novas que o seu modelo não previu e tente respondê-las sem criar coluna. Ela gosta de entregar quinze tabelas prontas; cobre, para cada uma, a tela que a justifica.",
      prompt:
        "Você é o síndico da lavanderia e muda de ideia toda semana. Eu tenho este modelo, ainda no papel:\n\n[tabelas, colunas e referências, em lista]\n\nTelas que ele já atende: [três, uma frase cada]\n\nFaça cinco pedidos, um por vez, do mais comum ao mais incômodo: um relatório de um período passado, uma mudança de preço no meio do mês, um morador que muda de apartamento, uma máquina que troca de prédio e uma pergunta que comece com “quem”.\n\nEm cada pedido, espere eu responder com as tabelas e colunas que usaria. Então diga:\n- se a resposta estaria certa daqui a seis meses, depois de as origens mudarem;\n- se eu usei um valor de hoje para contar uma história antiga;\n- se a mesma informação passou a morar em dois lugares.\n\nNão sugira tabela enquanto eu não disser “não consigo”. Quando eu disser, mostre a menor mudança, e não um modelo novo. No fim, liste o que é coisa, ligação, conta e histórico no que sobrou.",
    },
    challenge:
      "Desenhe em papel três telas da lavanderia: a grade do dia, o extrato mensal de um morador e o painel com o uso por máquina. Marque nelas coisa, ligação, conta e histórico, e tire dali as tabelas. Crie-as no PostgreSQL com dados de dois meses, mude o preço de uma máquina no meio e mostre que o extrato antigo não mudou. Entregue os desenhos marcados, o SQL, uma tabela dizendo de onde sai cada número das telas e a mudança que o terceiro desenho obrigou você a fazer.",
    mastery: [
      "Marca numa tela o que é coisa, ligação, conta e histórico sem hesitar.",
      "Decide o que congelar com a pergunta sobre a origem que muda amanhã.",
      "Modela muitos para muitos com o dado que pertence à ligação.",
      "Mostra um modelo que respondeu a três telas sem coluna repetida.",
    ],
    selfCheck: [
      {
        question:
          "Copiar o preço para dentro da reserva não é repetir informação, o que se deveria evitar?",
        answer:
          "Parece repetição e são dois fatos. `maquina.centavos` diz quanto custa hoje; `reserva.centavos` diz quanto foi combinado naquele dia. Eles nascem iguais e têm vidas separadas: o reajuste muda o primeiro e não pode tocar no segundo. Repetição de verdade é a mesma informação, com o mesmo significado, guardada em dois lugares que precisam andar juntos.",
      },
      {
        question: "Trocar id numérico por UUID impede um morador de ver a reserva de outro?",
        answer:
          "Não impede. Dificulta adivinhar, e só. O endereço vai parar em histórico, em mensagem encaminhada, em imagem de tela. Quem protege é o servidor, conferindo a cada pedido se a reserva pertence a quem pediu. O UUID ajuda em outra coisa: não revela quantas reservas existem e permite criar o id antes de gravar.",
      },
      {
        question: "Quando uma lista de opções deve sair do código e virar tabela?",
        answer:
          "Quando outra pessoa precisa mudar a lista sem publicar o sistema, ou quando a opção carrega dados próprios, como nome, ordem e se está ativa. Se cada valor tem um `if` à sua espera, deixar o síndico criar um novo só geraria uma opção que ninguém sabe tratar. Nesse caso, fique com a restrição no banco e a lista no contrato.",
      },
    ],
  }),

  defineTopic("fs-regra-que-o-banco-segura", {
    summary:
      "Pôr no banco as regras que não podem falhar nem com dois cliques no mesmo instante: obrigatório, faixa, único, referência e horário que não se cruza, com a recusa traduzida para a tela.",
    why: "Duas pessoas tocam em Reservar no mesmo segundo, para a mesma máquina. O servidor pergunta ao banco se está livre, ouve “sim” duas vezes e grava as duas. O código está certo e o resultado, errado: entre perguntar e gravar passou outra pessoa. Num teste local com cinquenta pedidos simultâneos, a conferência no código deixou entrar os cinquenta; com a restrição no banco, entrou um. Só o banco vê todas as gravações no momento em que acontecem.",
    subtopics: [
      {
        id: "fs-regra-que-o-banco-segura--perguntar-e-gravar",
        text: "Perguntar e gravar são dois momentos, e cabe outra pessoa entre eles. A conferência na aplicação continua útil, porque responde rápido e com frase boa, mas não garante. Garantia é o que o banco verifica na própria gravação, para qualquer programa que escreva ali, inclusive o conserto feito à mão",
      },
      {
        id: "fs-regra-que-o-banco-segura--obrigatorio-e-faixa",
        text: "`NOT NULL` proíbe o vazio e `CHECK (centavos >= 0)` limita a faixa. O `CHECK` olha só a própria linha: regra que depende de outras linhas não cabe nele. E nulo passa pelo `CHECK`, porque a comparação com nulo não dá falso, então use os dois juntos",
      },
      {
        id: "fs-regra-que-o-banco-segura--unico-de-verdade",
        text: "Único do jeito que a pessoa entende: `UNIQUE (email)` aceita `Ana@…` e `ana@…` como dois. `CREATE UNIQUE INDEX morador_email_unico ON morador (lower(email))` trata como o mesmo. O nome da máquina se repete entre prédios, então ali a unicidade é do par: `UNIQUE (predio_id, nome)`",
      },
      {
        id: "fs-regra-que-o-banco-segura--unico-entre-ativos",
        text: "Único só entre os ativos: com reservas canceladas guardadas na mesma tabela, acrescente uma condição ao índice, `… WHERE cancelada_em IS NULL`. Sem ela, quem cancela e tenta remarcar o mesmo horário é barrado pela própria reserva morta",
      },
      {
        id: "fs-regra-que-o-banco-segura--referencia",
        text: "Chave estrangeira, `REFERENCES maquina`, impede reserva de máquina que não existe e barra apagar a máquina que ainda tem reservas. O que fazer ao apagar é decisão de produto: recusar é o padrão, e `ON DELETE CASCADE` leva junto o histórico. O PostgreSQL não cria sozinho o índice do lado que aponta",
      },
      {
        id: "fs-regra-que-o-banco-segura--horario-que-nao-cruza",
        text: "Horário vira uma coluna só, `periodo tstzrange`, escrita como `[início, fim)`: inclui o começo e exclui o fim, então 8 às 9 e 9 às 10 convivem. `EXCLUDE USING gist (maquina_id WITH =, periodo WITH &&) WHERE (cancelada_em IS NULL)` recusa a mesma máquina em períodos que se cruzam; a extensão `btree_gist` é necessária",
      },
      {
        id: "fs-regra-que-o-banco-segura--without-overlaps",
        text: "A partir do PostgreSQL 18 existe a forma curta: `UNIQUE (maquina_id, periodo WITHOUT OVERLAPS)`. Ela não aceita `WHERE`, então só serve quando toda linha da tabela conta. Com canceladas guardadas juntas, continue no `EXCLUDE`. Período vazio não cruza com nada, e o `EXCLUDE` o aceita (o `WITHOUT OVERLAPS` recusa sozinho): barre-o com `CHECK (NOT isempty(periodo))`",
      },
      {
        id: "fs-regra-que-o-banco-segura--traduzir-a-recusa",
        text: "Dê nome às restrições e traduza num lugar só. O erro do `pg` traz `code` e `constraint`: `23P01` com `reserva_sem_cruzar` vira `horario-ocupado`, 409; `23505` com `morador_email_unico`, outro código seu. O que não estiver na lista é defeito e segue como 500. Nunca mande `detail` para a tela, porque ele traz os valores",
      },
    ],
    tools: [
      "PostgreSQL 18 ou mais novo, com a extensão `btree_gist`",
      "`psql`",
      "`pg`, o cliente para Node",
      "Um arquivo que dispara pedidos simultâneos com `Promise.allSettled`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
        note: "A seção sobre exclusão fecha o tópico do horário que não se cruza.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos de intervalo",
        url: "https://www.postgresql.org/docs/current/rangetypes.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE TABLE, com EXCLUDE e WITHOUT OVERLAPS",
        url: "https://www.postgresql.org/docs/current/sql-createtable.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA linhas que violam a sua regra e ainda assim entram, e teste cada uma no `psql`. Quando ela resolver concorrência com um `SELECT` antes do `INSERT`, peça que descreva dois pedidos intercalados, passo a passo; o furo aparece no papel.",
      prompt:
        "Tente gravar o impossível na minha tabela.\n\nRegras em português:\n[ex.: máquina não pode ter duas reservas ativas ao mesmo tempo; e-mail não se repete, sem diferenciar maiúsculas; preço não é negativo]\n\nSQL das tabelas, em PostgreSQL [versão]:\n[cole]\n\nTrecho do servidor que grava e trata o erro: [cole]\n\n1. Escreva `INSERT` e `UPDATE` que ferem cada regra. Marque quais você acredita que o banco aceitaria hoje.\n2. Entre eles, tente: período vazio, fim antes do início, dois períodos que só encostam, remarcar depois de cancelar, reativar uma cancelada por cima de outra, valor nulo onde há `CHECK`.\n3. Escreva dois pedidos simultâneos como uma linha do tempo, A e B, comando por comando, e mostre se algum par de regras depende de a aplicação ter perguntado antes.\n4. Olhe a tradução do erro: que código do PostgreSQL chegaria à tela como 500 e deveria virar uma recusa com frase?\n\nEu rodo e trago o resultado. Só depois disso proponha mudança, uma restrição por vez, com nome.",
    },
    challenge:
      "Crie a tabela `reserva` com `periodo`, a restrição de horário que não se cruza só entre as ativas e as demais regras com nome. Escreva um programa que dispara cinquenta reservas iguais ao mesmo tempo contra duas versões: uma que pergunta antes de gravar, sem restrição, e outra com ela. Entregue as contagens das duas, a prova de que encostar e remarcar depois de cancelar funcionam, a função que traduz o erro do banco e a resposta 409 que a tela recebe, sem nome de tabela nem valor de outra pessoa.",
    mastery: [
      "Mostra com pedidos simultâneos por que a conferência no código não garante.",
      "Escreve a restrição de períodos que não se cruzam só entre as reservas ativas.",
      "Escolhe entre `UNIQUE`, `CHECK`, referência e exclusão pela regra em português.",
      "Traduz o código e o nome da restrição para um erro do catálogo.",
    ],
    selfCheck: [
      {
        question: "Se o banco já recusa, por que ainda perguntar antes se o horário está livre?",
        answer:
          "Pela pessoa. A pergunta permite mostrar a grade com os horários tomados, sugerir o próximo livre e recusar com uma frase boa antes de ela preencher tudo. O que muda é a confiança: a resposta da pergunta vale para desenhar a tela, e não para garantir. A gravação ainda pode ser recusada, e a tela precisa tratar esse caso como algo normal.",
      },
      {
        question:
          "O morador cancelou às 8h e, ao remarcar a mesma hora, recebeu “horário ocupado”. Onde está o erro?",
        answer:
          "A restrição está contando a reserva cancelada. Ela precisa da condição `WHERE (cancelada_em IS NULL)`, para valer só entre as ativas. Se você usou `UNIQUE … WITHOUT OVERLAPS`, não há como pôr essa condição: troque por `EXCLUDE`, ou mova as canceladas para uma tabela de histórico. Apagar a linha também resolveria, ao custo de perder o registro.",
      },
      {
        question:
          "Por que não mandar para a tela o `detail` do erro, que já explica a duplicidade?",
        answer:
          "Porque ele mostra a coluna e o valor que já existe, algo como `Key (email)=(ana@…) already exists`. Isso confirma a um curioso que aquela pessoa está cadastrada e revela a estrutura do banco. Use `code` e `constraint` para escolher a frase do seu catálogo e guarde o erro completo no registro, com o número do pedido.",
      },
    ],
  }),

  defineTopic("fs-consulta-que-monta-a-tela", {
    summary:
      "Escrever uma consulta a partir do que a tela mostra: juntar tabelas sem multiplicar linhas, contar quem tem zero, trazer a lista aninhada pronta e perceber a consulta escondida dentro do laço.",
    why: "O painel do síndico abre em um instante com três máquinas de teste e se arrasta com o prédio inteiro. O código parece inocente: busca as máquinas e, para cada uma, busca as reservas. São duzentas idas ao banco para montar uma tela. Num teste local, 201 consultas levaram 332 ms e uma só, com o mesmo resultado, 4 ms; com o banco em outra máquina, cada ida ainda paga a viagem.",
    subtopics: [
      {
        id: "fs-consulta-que-monta-a-tela--da-tela-para-o-sql",
        text: "Comece pelo que aparece: escreva uma linha da tela, com os nomes dos campos, e pergunte de que tabela vem cada um. A linha da tela decide a linha da consulta: se o painel mostra uma por máquina, é `maquina` que vai no `FROM`, e o resto se junta a ela",
      },
      {
        id: "fs-consulta-que-monta-a-tela--join-e-left-join",
        text: "`JOIN` só traz quem tem par; `LEFT JOIN` mantém todos da esquerda e completa com nulo. A máquina que ninguém reservou some no primeiro e aparece no segundo. Atenção ao filtro: no `ON` ele escolhe quem se junta; no `WHERE` ele elimina a linha pronta, e a máquina sem reserva some de novo",
      },
      {
        id: "fs-consulta-que-monta-a-tela--contar-com-zero",
        text: "Para contar zero, conte a coluna do outro lado: `count(r.id)` dá 0 na máquina sem reserva, porque ignora nulo; `count(*)` dá 1, porque a linha da máquina existe. Um relatório com 1 onde devia haver 0 parece certo por meses",
      },
      {
        id: "fs-consulta-que-monta-a-tela--nao-multiplicar",
        text: "Juntar duas listas à mesma linha multiplica: uma máquina com duas reservas e três chamados vira seis linhas, e a soma de 900 centavos aparece como 2700. Some cada lista separada e junte os resultados, com subconsulta ou `LEFT JOIN LATERAL (…) ON true`. `DISTINCT` esconde o sintoma e erra a soma",
      },
      {
        id: "fs-consulta-que-monta-a-tela--consulta-no-laco",
        text: "Consulta dentro do laço é um `await banco.query(…)` dentro de um `for` ou de um `map`: uma ida por item, conhecida como N+1. Ela aparece no registro como o mesmo comando repetido, com o parâmetro mudando. Conte as consultas por tela, no teste, e o defeito fica visível antes da lentidão",
      },
      {
        id: "fs-consulta-que-monta-a-tela--lista-aninhada",
        text: "Traga a lista pronta: `json_agg(json_build_object('id', r.id, 'inicio', lower(r.periodo)) ORDER BY lower(r.periodo)) FILTER (WHERE r.id IS NOT NULL)` devolve as reservas dentro de cada máquina. Sem o `FILTER`, quem não tem reserva recebe `[null]`; com ele recebe nulo, e `coalesce(…, '[]')` fecha a conta",
      },
      {
        id: "fs-consulta-que-monta-a-tela--so-o-que-usa",
        text: "Peça só as colunas que a tela mostra. `SELECT *` e `json_agg(r)` levam tudo, inclusive a coluna que alguém vai criar mês que vem. Escolher à mão economiza tráfego, permite ao banco responder só pelo índice em alguns casos e impede vazamento por distração",
      },
      {
        id: "fs-consulta-que-monta-a-tela--explain",
        text: "`EXPLAIN (ANALYZE)` executa a consulta e mostra o caminho e o tempo de cada passo; como executa mesmo, cerque `UPDATE` e `DELETE` com `BEGIN` e `ROLLBACK`. Leia três coisas: `Seq Scan` em tabela grande, linhas estimadas muito longe das reais e o passo em que o tempo se concentra. Meça com o volume esperado, e não com dez linhas",
      },
    ],
    tools: [
      "PostgreSQL e `psql`, com `\\timing` para ver o tempo",
      "`generate_series`, para criar milhares de linhas de teste",
      "Registro de consultas do servidor, com a contagem por pedido",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tabelas, junções e LATERAL",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de agregação",
        url: "https://www.postgresql.org/docs/current/functions-aggregate.html",
        free: true,
        lang: "en",
        note: "Inclui json_agg e o uso de FILTER.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: usar o EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA a linha da tela e a estrutura das tabelas, e escreva a consulta antes de ver a dela. Compare com dados em que o erro aparece: máquina sem reserva, com várias, com chamados. Se ela sugerir `DISTINCT` para consertar repetição, peça o motivo da repetição.",
      prompt:
        "Sirva de banca para a minha consulta. Não a corrija de imediato.\n\nUma linha da tela, como a pessoa vê:\n[ex.: máquina M1, 2 reservas hoje, 900 centavos, 3 chamados abertos, próxima às 14h]\n\nTabelas (só as colunas envolvidas): [cole]\nMinha consulta: [cole]\n\n1. Monte a menor massa de dados que faria a minha consulta mentir: no máximo três máquinas, com uma sem reserva, uma com duas reservas e três chamados, uma só com reserva cancelada. Escreva os `INSERT`.\n2. Calcule à mão o resultado certo, linha por linha.\n3. Calcule o resultado que a MINHA consulta daria, mostrando a tabela intermediária depois de cada junção.\n4. Aponte a primeira linha em que os dois divergem e pergunte se eu sei por quê. Espere.\n\nSó depois da minha resposta mostre uma alternativa e explique o que ela lê a menos. Se quiser falar de velocidade, diga que saída do `EXPLAIN (ANALYZE)` eu devo colar; sem ela, não afirme que algo é rápido.",
    },
    challenge:
      "Monte o painel do síndico com uma consulta só: uma linha por máquina, com reservas ativas do dia, soma em centavos, chamados abertos e a lista de próximos horários já aninhada. Gere duzentas máquinas e compare com a versão que consulta dentro do laço, contando as idas ao banco e o tempo. Entregue as duas versões, a tabela com as medidas, o caso da máquina sem reserva mostrando zero e lista vazia, a conferência de que a soma não multiplicou e o `EXPLAIN (ANALYZE)` com três frases suas.",
    mastery: [
      "Escolhe a tabela do `FROM` a partir do que é uma linha na tela.",
      "Conta e soma sem multiplicar quando há duas listas para a mesma linha.",
      "Reconhece no registro a consulta repetida dentro do laço e a substitui.",
      "Lê no `EXPLAIN (ANALYZE)` onde o tempo foi gasto.",
    ],
    selfCheck: [
      {
        question: "A máquina sem reservas sumiu do painel, mesmo com `LEFT JOIN`. O que procurar?",
        answer:
          "Um filtro sobre a tabela da direita no `WHERE`, como `r.dia = '2027-03-20'`. Na máquina sem par, `r.dia` é nulo, a comparação não é verdadeira e a linha cai, o que desfaz o efeito do `LEFT`. Mova a condição para o `ON`: assim ela decide quais reservas se juntam, e a máquina permanece com a contagem em zero.",
      },
      {
        question: "A soma do mês veio exatamente três vezes maior. O que isso sugere?",
        answer:
          "Que cada reserva foi repetida pelo número de linhas de outra junção, como três chamados na mesma máquina. Olhe o resultado antes do `GROUP BY` e as repetições aparecem. O conserto é somar as reservas numa subconsulta, contar os chamados em outra e juntar os dois totais. Dividir por três, ou usar `sum(DISTINCT …)`, erra assim que duas reservas tiverem o mesmo valor.",
      },
      {
        question: "Duas consultas em vez de uma é sempre pior? E duzentas?",
        answer:
          "Duas, em número fixo, é uma escolha legítima: uma traz as máquinas e a outra traz as reservas de todas elas com `WHERE maquina_id = ANY($1)`. Pode ser mais legível que o JSON aninhado. O problema das duzentas é que o número cresce com os dados: a tela que era rápida no teste piora sozinha conforme o prédio usa o sistema.",
      },
    ],
  }),

  defineTopic("fs-hora-fuso-e-dinheiro", {
    summary:
      "Guardar e mostrar hora e dinheiro sem erro de um dia nem de um centavo: instante, dia e hora de parede como três coisas distintas, fuso do lugar e conta em inteiros que fecha no total.",
    why: "O relatório diz que a reserva das 23h30 de sábado foi no domingo. O servidor está em UTC, e lá já era outro dia. Hora e dinheiro têm isto em comum: parecem números simples, funcionam no teste e erram na borda, na virada do dia, na mudança do horário de verão, na divisão por três. E são os dois erros que o morador percebe primeiro, porque confere com o relógio e com o bolso.",
    subtopics: [
      {
        id: "fs-hora-fuso-e-dinheiro--tres-coisas",
        text: "Três coisas com nomes parecidos: instante, um ponto na linha do tempo, igual para o mundo todo (a reserva começou); dia de calendário, sem hora nem fuso (o vencimento); hora de parede, o que o relógio do lugar mostra (abre às 8h). Trocar uma pela outra é a origem dos erros deste tópico",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--timestamptz",
        text: "No PostgreSQL, instante é `timestamptz`. Apesar do nome, ele não guarda o fuso: converte para UTC ao gravar e mostra no fuso da conexão ao ler. Dia é `date`, hora de parede é `time`. Evite `timestamp` sem fuso para instante, porque ninguém sabe depois de que lugar era",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--fuso-do-lugar",
        text: "O fuso é um dado do lugar: guarde `America/Sao_Paulo` em `predio.fuso`, com o nome da região, e não `-03:00`, que não sabe de mudança de horário. A tela mostra a hora do prédio, mesmo para quem abre viajando, porque a máquina está lá; `Intl.DateTimeFormat` recebe `timeZone` para isso",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--reservas-do-dia",
        text: "“As reservas de sábado” é um intervalo, e a borda depende do lugar: do instante `'2027-03-20'::timestamp AT TIME ZONE 'America/Sao_Paulo'` até o mesmo cálculo no dia seguinte. Com `::date` no lugar de `::timestamp`, a conversão anda no sentido contrário e a borda sai errada. Converter a coluna para `date` no fuso do servidor também põe as 23h30 no dia errado",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--recorrente",
        text: "Reserva que se repete guarda a regra, e não os instantes: toda terça, 8h, no fuso do prédio. Em Nova York, 8h é 13h em UTC em 13 de março de 2027 e 12h no dia 14, porque o relógio adianta. Somar 24 horas erra; somar um dia de calendário acerta",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--temporal",
        text: '`Temporal` dá um tipo para cada coisa: `Temporal.Instant`, `PlainDate`, `ZonedDateTime`. Já vem no Node 26, e os navegadores principais o têm desde dezembro de 2026, então aparelho antigo ainda precisa de um substituto. Hora que não existe na virada pode ser recusada com `disambiguation: "reject"`',
      },
      {
        id: "fs-hora-fuso-e-dinheiro--centavos-na-coluna",
        text: "Dinheiro na coluna é `integer` em centavos, ou `numeric` quando há fração de centavo, como tarifa de energia. Nunca `float8`: além de `0.1 + 0.2` não dar `0.3`, ele arredonda 2,5 para 2, e `numeric` arredonda para 3. No `pg`, `numeric` e `bigint` chegam como texto, de propósito, para não perder precisão",
      },
      {
        id: "fs-hora-fuso-e-dinheiro--soma-que-fecha",
        text: "Dividir 1000 centavos entre três apartamentos dá 334, 333 e 333: distribua a sobra, um centavo por vez, e a soma volta ao total. Decida e escreva em que momento se arredonda, por item ou no total, porque as duas contas diferem e o extrato precisa bater com a cobrança",
      },
    ],
    tools: [
      "PostgreSQL, com `SHOW timezone`",
      "`Temporal` e `Intl.DateTimeFormat`, do próprio JavaScript",
      "`TZ=UTC node arquivo.js`, para rodar em outro fuso (no PowerShell, `$env:TZ='UTC'` antes)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos de data e hora",
        url: "https://www.postgresql.org/docs/current/datatype-datetime.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos numéricos",
        url: "https://www.postgresql.org/docs/current/datatype-numeric.html",
        free: true,
        lang: "en",
        note: "Recomenda numeric para valor em dinheiro e mostra a diferença de arredondamento.",
      },
      {
        kind: "documentacao",
        title: "MDN: Temporal",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal",
        free: true,
        lang: "en",
        note: "Confira no fim da página quais navegadores já têm.",
      },
      {
        kind: "norma",
        title: "RFC 9557: data e hora com o nome do fuso",
        url: "https://www.rfc-editor.org/rfc/rfc9557.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça casos de borda com o resultado calculado à mão e rode cada um em dois fusos. A IA erra conta de horário de verão e às vezes inventa a data da mudança: confira a data na própria execução, pedindo ao `Temporal` ou ao banco o deslocamento antes e depois.",
      prompt:
        "Revise datas e valores como um auditor que só acredita em conta refeita.\n\nCampos: [nome, tipo da coluna e significado; ex.: periodo, tstzrange, instantes da reserva; vencimento, date; centavos, integer]\nFuso do prédio: [ex.: America/Sao_Paulo]. Fuso do servidor: [ex.: UTC].\nTrechos: consulta das reservas do dia, geração da reserva semanal, divisão da conta de água: [cole]\n\nPara cada campo, primeiro classifique: instante, dia, hora de parede ou dinheiro. Se o tipo da coluna não combinar com a classe, pare e mostre um caso em que a pessoa veria algo errado.\n\nDepois monte uma tabela com seis casos: 23h30 no fuso do prédio, meia-noite em ponto, 29 de fevereiro, semana em que um fuso com horário de verão muda, valor que divide com sobra, valor zero. Colunas: entrada, resultado esperado com a conta escrita, comando para eu conferir em `psql` ou Node.\n\nNão confie na sua memória para data de mudança de horário: escreva o comando que revela o deslocamento antes e depois. Não use biblioteca. Quando eu colar os resultados, explique só as diferenças.",
    },
    challenge:
      "Faça a lavanderia funcionar em dois prédios de fusos diferentes, um deles com horário de verão. Implemente a lista “hoje” pelo fuso do prédio, a reserva semanal que mantém a hora de parede na mudança do relógio e a divisão de uma conta que não é múltipla do número de apartamentos. Rode os mesmos testes com o servidor em UTC e no seu fuso, com resultados iguais. Entregue os testes, a consulta do dia, a prova da semana da mudança e a soma das partes igual ao total em dez divisões.",
    mastery: [
      "Classifica um campo como instante, dia ou hora de parede e escolhe o tipo.",
      "Lista as reservas de um dia no fuso do prédio com o servidor em UTC.",
      "Mantém a hora da reserva recorrente na mudança de horário.",
      "Divide um valor em centavos sem perder nem criar um centavo.",
    ],
    selfCheck: [
      {
        question:
          "Se `timestamptz` não guarda o fuso, por que ele é melhor que `timestamp` para uma reserva?",
        answer:
          "Porque ele guarda o instante certo. Ao receber `14:00-03:00`, o banco converte para UTC e nunca mais há dúvida sobre quando foi. O `timestamp` guarda “14:00” e perde a informação de onde. O fuso, quando importa para a exibição ou para repetir a reserva, é outro dado, e fica na sua própria coluna, no prédio.",
      },
      {
        question: "O Brasil não adota horário de verão hoje. Posso guardar `-03:00` e simplificar?",
        answer:
          "A regra é uma decisão de governo, e já mudou antes. Com o nome da região, uma mudança futura chega pela atualização da base de fusos do sistema, sem tocar no seu código. Com o deslocamento fixo, toda reserva marcada para depois da mudança ficaria uma hora errada. Além disso, o país tem mais de um fuso.",
      },
      {
        question: "Por que o `pg` devolve `numeric` como texto? Posso converter com `Number`?",
        answer:
          "Porque o número do JavaScript não representa todo `numeric` com exatidão, e a biblioteca prefere não decidir por você. Se a coluna guarda centavos inteiros pequenos, use `integer`, que já chega como número. Se é `numeric` por precisar de fração, faça a soma no banco e trate o texto como texto até a exibição, ou use uma biblioteca de decimais.",
      },
    ],
  }),

  defineTopic("fs-uma-acao-uma-transacao", {
    summary:
      "Fazer com que uma ação da pessoa grave tudo ou nada: o que precisa andar junto, a mesma conexão do começo ao fim, a corrida entre ler e gravar e o aviso que não pode ser prometido antes da hora.",
    why: "Trocar uma reserva de máquina são dois comandos: cancelar a antiga e criar a nova. Se o segundo falha, a moradora fica sem nenhuma e a tela diz só “tente de novo”. Transação é o jeito de dizer ao banco que os dois são um só. O recurso cabe em três palavras; o que derruba sistemas é o entorno: a conexão trocada no meio, o e-mail enviado antes de gravar, o saldo lido por duas pessoas ao mesmo tempo.",
    subtopics: [
      {
        id: "fs-uma-acao-uma-transacao--o-que-anda-junto",
        text: "Pergunte o que ficaria estranho pela metade: cancelar sem criar a nova, descontar crédito sem reservar, abrir chamado sem mudar a situação da máquina. Isso anda junto. O que pode chegar um pouco depois, como o e-mail, não precisa estar dentro; precisa apenas não se perder",
      },
      {
        id: "fs-uma-acao-uma-transacao--begin-commit-rollback",
        text: "`BEGIN` abre, `COMMIT` confirma tudo e `ROLLBACK` desfaz tudo. Até o `COMMIT`, as outras conexões não veem nada do que você fez. Se um comando falha, o PostgreSQL recusa os seguintes com `25P02` até o `ROLLBACK`: engolir o erro e continuar não salva a parte boa",
      },
      {
        id: "fs-uma-acao-uma-transacao--mesma-conexao",
        text: 'A transação vive numa conexão. Com o `pg`, pegue uma com `const cliente = await pool.connect()`, faça todos os comandos nela e devolva com `cliente.release()` num `finally`. `pool.query("BEGIN")` é uma armadilha: cada chamada pode sair por uma conexão diferente',
      },
      {
        id: "fs-uma-acao-uma-transacao--funcao-que-recebe-a-conexao",
        text: "Função que grava recebe a conexão por parâmetro: `cancelar(cliente, id)`. Assim ela serve sozinha ou dentro de uma transação maior, e a decisão de abrir e fechar fica em quem conhece a ação inteira. Uma função que busca o próprio `pool` lá dentro escapa da transação sem avisar",
      },
      {
        id: "fs-uma-acao-uma-transacao--servico-de-fora",
        text: "Nada de fora no meio: e-mail, cobrança e chamada a outra empresa não voltam atrás com o `ROLLBACK`, e a espera por eles segura a conexão e as linhas travadas. Faça antes, se for consulta, ou depois do `COMMIT`, se for consequência",
      },
      {
        id: "fs-uma-acao-uma-transacao--ler-decidir-gravar",
        text: "Ler, decidir e gravar abre uma corrida mesmo dentro de transação. Num teste local, cinco descontos de 100 sobre um saldo de 1000, simultâneos, deixaram 900. Três saídas que deram 500: pôr a regra no comando, `UPDATE … SET centavos = centavos - 100 WHERE id = $1 AND centavos >= 100`; travar ao ler, com `SELECT … FOR UPDATE`; ou o nível `SERIALIZABLE`, com repetição",
      },
      {
        id: "fs-uma-acao-uma-transacao--repetir",
        text: "Às vezes o banco pede para repetir: `40001`, conflito entre transações, e `40P01`, duas presas uma na outra. Refaça a transação inteira, desde a leitura, com um limite de tentativas e uma espera curta e variada. Repetir só o último comando usaria uma decisão velha",
      },
      {
        id: "fs-uma-acao-uma-transacao--aviso-junto",
        text: "Para não perder o aviso, grave-o na mesma transação, numa tabela `aviso_a_enviar`. Outro processo lê a tabela, envia e marca. Se a reserva foi desfeita, o aviso some com ela; se o envio falhou, a linha continua lá. Pode haver envio repetido, e quem recebe precisa tolerar",
      },
    ],
    tools: [
      "`pg`, com `pool.connect()`",
      "Duas janelas de `psql`, para intercalar comandos à mão",
      "`Promise.all`, para provocar a corrida num teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial de transações",
        url: "https://www.postgresql.org/docs/current/tutorial-transactions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "node-postgres: transações",
        url: "https://node-postgres.com/features/transactions",
        free: true,
        lang: "en",
        note: "Explica por que não usar pool.query aqui.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tratar falhas de serialização",
        url: "https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que interrompa o seu código entre cada par de linhas e diga em que estado o banco ficou. Desconfie quando ela apenas envolver tudo com `BEGIN` e `COMMIT`: pergunte por qual conexão passa cada comando e o que acontece com quem chega ao mesmo tempo.",
      prompt:
        "Desligue a luz do prédio no meio do meu código.\n\nA ação, em uma frase: [ex.: a moradora troca a reserva da M1 pela M2 e usa um crédito]\nCódigo da ação, com as funções que ela chama: [cole]\n\nNumere cada comando que grava ou fala com o mundo de fora. Então, para cada intervalo entre dois números, responda em uma linha da tabela:\n- o que ficou gravado se o processo morrer ali;\n- o que a moradora acredita que aconteceu;\n- quem conserta, e como fica sabendo.\n\nDepois faça uma segunda passada com DUAS moradoras executando ao mesmo tempo. Escolha o pior intercalamento e escreva-o como uma linha do tempo, comando por comando, com o valor que cada uma leu.\n\nPor fim, diga por qual conexão sai cada comando. Se algum escapar da transação, aponte a linha.\n\nNão reescreva o código. Proponha uma única mudança, a que elimina o pior caso da tabela, e diga que caso continua existindo depois dela.",
    },
    challenge:
      "Implemente a troca de reserva: cancelar a antiga, criar a nova, descontar um crédito e deixar o aviso para enviar. Provoque uma falha depois de cada comando e mostre que o banco volta ao estado inicial. Em seguida, dispare vinte trocas simultâneas sobre um saldo que só cobre cinco e prove que exatamente cinco passaram, sem saldo negativo. Entregue o código com a conexão passada por parâmetro, a tabela das falhas provocadas, a contagem final e uma nota sobre qual das três saídas para a corrida você escolheu e por quê.",
    mastery: [
      "Diz o que precisa entrar na mesma transação e o que pode ficar de fora.",
      "Faz todos os comandos passarem pela mesma conexão e a devolve sempre.",
      "Provoca e elimina a corrida entre ler e gravar.",
      "Garante o aviso sem enviar nada antes da confirmação.",
    ],
    selfCheck: [
      {
        question:
          "Coloquei `BEGIN` e `COMMIT` e o saldo ainda saiu errado com dois pedidos juntos. A transação não protege?",
        answer:
          "Ela protege da metade gravada, e não garante que o valor lido continue atual. No nível padrão do PostgreSQL, duas transações podem ler 1000, calcular 900 e gravar 900. Faça o desconto dentro do próprio `UPDATE`, com a condição do saldo, e confira quantas linhas mudaram; ou trave a linha ao ler. Assim a segunda enxerga o resultado da primeira.",
      },
      {
        question:
          "Por que não enviar o e-mail dentro da transação, para garantir que tudo aconteça junto?",
        answer:
          "Porque o e-mail não faz parte do banco. Se o `COMMIT` falhar depois do envio, a pessoa terá um aviso de uma reserva que não existe, e não há como desfazer. Enquanto o servidor de e-mail demora, a conexão e as travas ficam presas. Grave a intenção de enviar na mesma transação e deixe outro processo cumprir depois.",
      },
      {
        question: "O que acontece se eu esquecer o `cliente.release()` num caminho de erro?",
        answer:
          "A conexão não volta para o grupo. Cada erro prende mais uma, até não sobrar nenhuma, e a partir daí todo pedido espera; no `pg`, o tempo de espera padrão não tem limite. O sintoma aparece longe da causa: o sistema trava horas depois do erro. Por isso o `release` mora num `finally`, e não no fim do caminho feliz.",
      },
    ],
  }),

  defineTopic("fs-migracao-junto-do-codigo", {
    summary:
      "Tratar a mudança do banco como parte do código: um arquivo numerado no mesmo commit, aplicado uma vez só, com dados de exemplo que mostram os casos feios e um comando que refaz tudo do zero.",
    why: "“No meu computador funciona” ganha uma versão nova quando há banco: alguém criou uma coluna à mão, esqueceu de contar e o sistema só quebra no computador dos outros. O código viaja pelo Git e a mudança da tabela fica na memória de quem digitou. A migração resolve isso com um arquivo que diz como sair da forma antiga para a nova. Quem baixa o projeto roda um comando e tem o mesmo banco que você.",
    subtopics: [
      {
        id: "fs-migracao-junto-do-codigo--arquivo-no-commit",
        text: "Migração é um arquivo SQL com número e nome, `003-morador-bloco.sql`, no mesmo commit do código que precisa dele. Quem revisa vê as duas metades juntas: a coluna nova e quem a usa. Mudança feita direto no banco, sem arquivo, não existe para o resto da equipe",
      },
      {
        id: "fs-migracao-junto-do-codigo--tabela-de-controle",
        text: "Uma tabela de controle, como `migracao(arquivo, rodou_em)`, guarda o que já foi aplicado. O programa lê a pasta em ordem, pula o que está lá, roda o resto e anota. Zeros à esquerda no número importam, porque a ordem é de texto: `10` viria antes de `2`",
      },
      {
        id: "fs-migracao-junto-do-codigo--nunca-editar",
        text: "Arquivo que já rodou em outro computador não se edita. Ele não será executado de novo ali, e os bancos passam a divergir sem erro nenhum. Errou? Escreva a próxima migração, que conserta. Enquanto só existe na sua máquina, apague o banco local e edite à vontade",
      },
      {
        id: "fs-migracao-junto-do-codigo--tudo-ou-nada",
        text: "No PostgreSQL, criar e alterar tabela cabe em transação: abra uma por arquivo, junto com a anotação na tabela de controle. Se a segunda linha falha, a primeira some também. Há exceções, como `CREATE INDEX CONCURRENTLY`, que não roda dentro de transação e pede um arquivo só dela",
      },
      {
        id: "fs-migracao-junto-do-codigo--uma-vez-so",
        text: "Quem roda, e quando: um passo próprio da publicação, antes de o código novo receber gente. Se cada cópia do servidor migra ao ligar, duas podem começar juntas; `pg_advisory_lock(4021)`, uma trava com número combinado, faz a segunda esperar. O usuário do banco que a aplicação usa não precisa de poder para criar tabela",
      },
      {
        id: "fs-migracao-junto-do-codigo--coluna-em-tabela-cheia",
        text: "Coluna obrigatória em tabela com linhas falha: `contains null values`. Ou ela nasce com `DEFAULT`, se há um valor que serve a todos, ou vai em três passos: criar aceitando nulo, preencher as antigas, então `SET NOT NULL`. Inventar um padrão só para a migração passar enche a tabela de mentira",
      },
      {
        id: "fs-migracao-junto-do-codigo--dados-de-exemplo",
        text: "Dados de exemplo fazem parte do projeto, com o caso feio dentro: morador sem reserva, nome de sessenta letras, reserva que cruza a meia-noite, máquina desativada, apartamento `31B`. Tudo inventado, com e-mail em `example.com`. Nunca copie dados reais de morador para o computador de quem programa",
      },
      {
        id: "fs-migracao-junto-do-codigo--refazer-com-um-comando",
        text: "`npm run banco:refazer` apaga o banco local, cria, migra e enche. Se ele leva segundos, todo mundo roda, e as migrações são testadas do zero a cada dia. Coloque uma recusa no começo: se o endereço não for `localhost` ou `127.0.0.1`, o programa para antes de apagar",
      },
    ],
    tools: [
      "Arquivos SQL numerados e um executor pequeno em Node",
      "Drizzle Kit ou Prisma, para gerar a migração a partir do esquema",
      "PostgreSQL em contêiner, com a porta presa em 127.0.0.1",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: modificar tabelas",
        url: "https://www.postgresql.org/docs/current/ddl-alter.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER TABLE",
        url: "https://www.postgresql.org/docs/current/sql-altertable.html",
        free: true,
        lang: "en",
        note: "A parte de notas diz quais mudanças reescrevem a tabela.",
      },
      {
        kind: "documentacao",
        title: "Drizzle: migrações, com os caminhos possíveis",
        url: "https://orm.drizzle.team/docs/migrations",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA leia a migração como quem vai executá-la numa tabela cheia, com gente usando. Migração gerada por ferramenta ou por IA se lê linha a linha antes de rodar: renomear coluna costuma sair como apagar e criar, e o dado vai junto.",
      prompt:
        "Leia a migração abaixo antes que ela rode num banco com dois anos de uso.\n\nEstrutura atual das tabelas envolvidas: [cole]\nQuantidade aproximada de linhas: [ex.: 40 mil reservas]\nMigração: [cole]\nCódigo que está no ar agora e usa essas colunas: [cole]\nCódigo novo: [cole]\n\nResponda em quatro blocos curtos:\n\nDado: que linha existente faria algum comando falhar? Que informação deixa de existir, mesmo sem erro? Escreva o `SELECT` que conta esses casos antes de rodar.\n\nConvivência: durante alguns minutos o código velho usa a tabela nova. Que comando dele quebra?\n\nVolta: se eu precisar desfazer amanhã, depois de cem reservas novas, o que se recupera e o que não?\n\nOrdem: divida em mais de uma migração se algum bloco acima exigir, dizendo o que é publicado entre elas.\n\nMarque como PERIGO qualquer `DROP`, troca de tipo e `NOT NULL` novo. Não gere a migração final sem que eu tenha trazido o resultado das contagens.",
    },
    challenge:
      "Escreva um executor de migrações em Node, sem biblioteca, com tabela de controle, transação por arquivo e trava. Crie quatro migrações: as tabelas, uma coluna obrigatória em tabela cheia feita em três passos, uma que falha no meio e a que a conserta. Rode dois executores ao mesmo tempo e mostre que cada arquivo foi aplicado uma vez. Entregue o comando que refaz o banco do zero com dados de exemplo, a recusa quando o endereço não é local e o resultado de outra pessoa rodando tudo a partir do clone.",
    mastery: [
      "Entrega a mudança do banco no mesmo commit do código que a usa.",
      "Acrescenta uma coluna obrigatória a uma tabela cheia sem inventar dado.",
      "Mostra que uma migração que falha não deixa a tabela pela metade.",
      "Refaz o banco local do zero com um comando que se recusa a tocar em outro.",
    ],
    selfCheck: [
      {
        question:
          "Achei um erro na migração 004, que um colega já rodou. Por que não corrigir o arquivo?",
        answer:
          "Porque no computador dele a tabela de controle diz que a 004 já foi aplicada, e o arquivo corrigido nunca mais será lido. Você terá uma estrutura e ele, outra, com o mesmo código e sem mensagem de erro. Escreva a 005, que leva do estado errado ao certo. Assim todos chegam ao mesmo lugar, venham de onde vierem.",
      },
      {
        question:
          "A ferramenta gerou `DROP COLUMN apto` e `ADD COLUMN apartamento`. Eu só renomeei no esquema. Qual é o risco?",
        answer:
          "Ela comparou antes e depois e viu uma coluna sumir e outra nascer. Rodando assim, o conteúdo se perde. O comando que preserva é `ALTER TABLE morador RENAME COLUMN apto TO apartamento`. Mesmo ele quebra o código que ainda está no ar com o nome antigo, então, com gente usando, prefira os três passos: criar, copiar e só depois tirar.",
      },
      {
        question:
          "Por que não usar uma cópia do banco real para programar? Os dados seriam perfeitos.",
        answer:
          "Seriam dados de pessoas, em computadores sem a proteção do servidor, em cópias que ninguém vai apagar. Além do risco, isso contraria a ideia de usar só o necessário, que está na lei de proteção de dados. Invente os casos feios: você escolhe exatamente o que quer testar, e outra pessoa consegue refazer. Para volume, gere milhares de linhas com `generate_series`.",
      },
    ],
  }),

  defineTopic("fs-tipo-que-sai-do-banco", {
    summary:
      "Comparar SQL à mão, construtor de consulta e ORM pela mesma pergunta: de onde vem o tipo de cada linha, quando ele mente e o que você consegue ver do comando que chega ao banco.",
    why: "O editor completa `linha.inicio`, o tipo diz `Date`, e a coluna se chama `periodo` há um mês. Com SQL à mão, o tipo é uma anotação sua, e ninguém confere. Com um construtor ou um ORM, que traduz objetos em SQL, o tipo vem do esquema escrito no código, e erra quando a tabela mudou por fora. Nenhuma opção é errada. Escolher bem exige saber qual promessa cada uma faz e como olhar por baixo dela.",
    subtopics: [
      {
        id: "fs-tipo-que-sai-do-banco--sql-com-pg",
        text: 'SQL à mão com o `pg`: `await pool.query("SELECT id, nome FROM maquina WHERE predio_id = $1", [predio])`. Você escreve o que o banco executa e aproveita tudo que ele sabe. Em troca, `rows` é `any`: um nome errado devolve `undefined`, e o tipo que você puser é promessa sua',
      },
      {
        id: "fs-tipo-que-sai-do-banco--construtor",
        text: "Construtor de consulta, como o do Drizzle: as tabelas são descritas em TypeScript, e a consulta é montada com funções, `db.select({ nome: maquina.nome }).from(maquina)`. O tipo do resultado sai do que você selecionou, e coluna que não existe no esquema vira erro no editor. É preciso saber SQL do mesmo jeito",
      },
      {
        id: "fs-tipo-que-sai-do-banco--orm",
        text: "ORM, como o Prisma, trabalha com objetos e relações: você pede a máquina com as reservas e ele decide os comandos. É confortável para criar e editar registros. O custo aparece em relatório e em tela cheia, quando o comando que ele escolheu não é o que você escreveria",
      },
      {
        id: "fs-tipo-que-sai-do-banco--quando-o-tipo-mente",
        text: 'O tipo mente em quatro casos: a tabela mudou e o esquema não; a junção trouxe nulo que você não previu; um trecho de SQL solto recebeu um tipo por anotação, como `sql<number>`, que ninguém confere; ou o cliente entrega outra coisa, como `count(*)`, que no `pg` chega em texto, `"3"`',
      },
      {
        id: "fs-tipo-que-sai-do-banco--ver-o-sql",
        text: "Olhe o SQL gerado antes de confiar: o Drizzle mostra com `.toSQL()`, e o registro do banco mostra o de qualquer ferramenta. Procure três coisas: quantos comandos saíram, que colunas vieram e se os valores viajam como parâmetro. Depois cole no `psql` com `EXPLAIN`",
      },
      {
        id: "fs-tipo-que-sai-do-banco--linha-nao-e-resposta",
        text: "A linha do banco não é a resposta da API. Entre as duas fica uma função pequena, `paraContrato(linha)`, que renomeia, formata o instante e escolhe os campos. Devolver a linha direto prende a tela à coluna e publica, no dia em que nascer, a próxima coluna interna",
      },
      {
        id: "fs-tipo-que-sai-do-banco--grupo-de-conexoes",
        text: "Grupo de conexões, ou pool: abrir conexão é caro, então o programa mantém algumas e as empresta. No `pg`, o padrão é 10 por processo, e o PostgreSQL aceita 100 no total de fábrica: doze cópias do servidor já passam da conta. Defina também `connectionTimeoutMillis`, porque sem ele a espera por uma conexão não acaba",
      },
      {
        id: "fs-tipo-que-sai-do-banco--criterio-e-saida",
        text: "Critério: quem do time lê SQL, quantas telas são cadastro e quantas são relatório, e se dá para escrever SQL puro com parâmetro quando a ferramenta não alcança. Essa saída de emergência é obrigatória. Misturar é normal, desde que uma ferramenta só seja dona das migrações",
      },
    ],
    tools: [
      "`pg` (node-postgres)",
      "Drizzle ORM e Prisma, para a comparação",
      "Registro de comandos do PostgreSQL, com `log_statement` no banco de estudo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "node-postgres: consultas com parâmetro",
        url: "https://node-postgres.com/features/queries",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Drizzle ORM: visão geral",
        url: "https://orm.drizzle.team/docs/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prisma ORM: documentação",
        url: "https://www.prisma.io/docs/orm",
        free: true,
        lang: "en",
        note: "Confira a versão no topo: os comandos mudam entre versões principais.",
      },
      {
        kind: "documentacao",
        title: "node-postgres: opções do grupo de conexões",
        url: "https://node-postgres.com/apis/pool",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça a mesma consulta nas três formas e exija o SQL que cada uma envia; depois confira no registro do banco, porque a IA costuma descrever o comando que ela imaginou. API de ORM muda depressa: diga a versão instalada e cole o trecho da documentação quando ela insistir numa função que não existe.",
      prompt:
        "Compare três jeitos de fazer a MESMA leitura, sem torcer por nenhum.\n\nA tela precisa de: [ex.: máquinas do prédio com o número de reservas ativas e o próximo horário]\nTabelas: [cole]\nVersões instaladas: pg [x], drizzle-orm [y], prisma [z]\nO time: [quantas pessoas, quem lê SQL, quantas telas são cadastro e quantas são relatório]\n\nPara cada jeito (SQL com `pg`, construtor, ORM), escreva o código e preencha:\n- de onde o TypeScript tirou o tipo do resultado;\n- uma mudança no banco que deixaria esse tipo falso sem erro no editor;\n- quantos comandos você ACHA que serão enviados e quais.\n\nEu vou ligar o registro do banco e colar o que de fato saiu. Compare com a sua previsão e corrija-se.\n\nDepois escreva o critério como três perguntas de sim ou não que o meu time possa responder, e não como recomendação. Se alguma função que você usou não existir na versão que informei, eu colo o erro e você troca, sem mudar de ferramenta.",
    },
    challenge:
      "Faça a mesma leitura do painel com `pg`, com o Drizzle e com mais uma ferramenta à sua escolha. Para cada uma, guarde o SQL que chegou ao banco, o tipo que o editor mostra e o tempo com duas mil reservas. Em seguida, renomeie uma coluna direto no banco e anote qual das três avisou, quando e como. Entregue a tabela comparativa, a função que transforma linha em resposta, o tamanho do grupo de conexões com a conta que o justifica e uma decisão de uma página, com o motivo para mudar de ideia.",
    mastery: [
      "Diz de onde vem o tipo de uma linha em cada ferramenta e quando ele falha.",
      "Mostra o SQL que a ferramenta enviou e quantos comandos foram.",
      "Separa a linha do banco da resposta com uma função de conversão.",
      "Calcula o tamanho do grupo de conexões para o número de cópias do servidor.",
    ],
    selfCheck: [
      {
        question:
          "Anotei `pool.query<Maquina>(…)` e o editor passou a completar os campos. Estou protegido?",
        answer:
          "Não. A anotação só repete o que você disse, e a biblioteca não compara com o que veio. Se a coluna mudou de nome, o campo chega `undefined` e o tipo continua dizendo texto. Um teste que roda a consulta contra um banco com as migrações aplicadas pega isso; um esquema conferindo a linha também. Sem um dos dois, o conforto do editor é só conforto.",
      },
      {
        question:
          "`total + 1` mostrou `31` em vez de 4, e `total` veio de `count(*)`. O que aconteceu?",
        answer:
          'O `count` do PostgreSQL é `bigint`, e o `pg` o entrega como texto para não perder precisão em números enormes. Então `"3" + 1` juntou os textos. Converta no comando, com `count(*)::int`, quando o total cabe com folga, ou na função que monta a resposta. Se o tipo dizia `number`, a anotação estava errada desde o começo.',
      },
      {
        question: "Usar ORM dispensa saber SQL?",
        answer:
          "Dispensa escrever os comandos repetidos, e não dispensa entender o que foi enviado. Quando a tela ficar lenta, a pergunta será por que saíram duzentos comandos ou por que o índice não foi usado, e a resposta está no SQL. Quem não o lê fica preso ao que a ferramenta oferece. O ganho real é outro: menos texto repetido e tipos que acompanham o esquema.",
      },
    ],
  }),
];
