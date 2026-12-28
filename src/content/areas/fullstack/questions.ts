import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ---------------------------------------------------------------- fs-caminho-do-pedido
  {
    id: "fs-q-clique-ate-a-linha",
    category: "fs-caminho-do-pedido",
    level: "junior",
    question:
      "A pessoa toca em “Reservar” e a lista aparece atualizada. Conte o que aconteceu entre uma coisa e outra, dizendo em que lugar cada passo ocorre.",
    answer: [
      "O navegador junta os campos que têm `name` e monta um pedido com método, endereço e corpo. O servidor lê o corpo, confere formato, pergunta quem está pedindo e se o horário está livre, e só então manda gravar. O banco grava ou recusa, o servidor traduz o resultado num código e num corpo, e o navegador mostra o que voltou.",
      "O ponto que separa uma boa resposta é a ordem das promessas: a tela só diz “reservado” depois da gravação confirmada, e a lista vem do servidor, e não do que a pessoa digitou. Assim aparece `31B`, que é o que o banco guardou, e também a reserva que outra pessoa fez no meio-tempo.",
      "A armadilha é falar só do caminho feliz. Se a resposta se perde na volta, a reserva existe e a tela não sabe. Por isso quem repete precisa consultar antes, ou mandar a mesma chave de intenção, para o servidor reconhecer a tentativa.",
    ],
    followUps: [
      "Em qual desses passos você confere que a pessoa tem direito de reservar naquele prédio?",
      "O que muda no caminho se a página funcionar sem JavaScript?",
      "Que evidência você olharia para provar que o pedido chegou ao servidor?",
    ],
    topicIds: ["fs-caminho-de-um-clique", "fs-primeira-fatia"],
  },
  {
    id: "fs-q-escolher-codigo",
    category: "fs-caminho-do-pedido",
    level: "junior",
    question:
      "Quatro recusas na mesma tela: horário já tomado, fim antes do início, sessão vencida e banco fora do ar. Que código você devolve em cada uma e o que a tela faz com ele?",
    answer: [
      "409 para o horário tomado, porque o dado está bom e conflita com o que existe: a tela atualiza a grade e deixa escolher outro. 422 para o fim antes do início: dá para ler, mas um campo não serve, e a tela marca o campo. 401 para a sessão vencida: leva ao login sem perder o que foi digitado. 5xx para o banco fora do ar: a tela diz que a falha é do sistema e quando tentar de novo.",
      "O critério não é decorar a lista, é a reação que cada código provoca. Se dois casos pedem a mesma atitude da pessoa, a diferença fica no `codigo` do corpo, como `horario-ocupado`, que a tela lê sem depender da frase.",
      "Responder 200 com uma mensagem de erro dentro engana todo mundo que olha o código: a tela que confere `resposta.ok`, o monitoramento e quem for investigar depois. O contrário também atrapalha: tratar recusa esperada como 500 enche o registro de falsos defeitos.",
    ],
    followUps: [
      "E se o caminho existe, mas não aceita aquele método?",
      "Por que a tela deve ler o código curto, e não a frase?",
      "Que informação do erro do banco nunca pode sair no corpo?",
    ],
    topicIds: ["fs-pedido-bem-desenhado", "fs-erro-que-a-tela-entende"],
  },
  {
    id: "fs-q-repetir-pedido",
    category: "fs-caminho-do-pedido",
    level: "pleno",
    question:
      "A rede caiu no meio e o cliente não recebeu resposta. Quais pedidos ele pode repetir sozinho e o que você precisa construir para os outros?",
    answer: [
      "`GET`, `PUT` e `DELETE` são definidos como idempotentes: pedir duas vezes deixa o servidor no mesmo estado que pedir uma. A tela pode repeti-los, com limite e espera. O segundo `DELETE` responder 404 não quebra essa regra, porque ela fala do estado, e não da resposta.",
      "`POST` não tem essa garantia. Para tê-la, a tela manda uma chave sorteada quando abre, e o servidor a grava na mesma transação do registro. Chegou de novo com o mesmo conteúdo, ele devolve a primeira resposta; com conteúdo diferente, recusa com 422.",
      "Cuidado com o método que mente: um `GET` que cancela a reserva pode ser disparado por um leitor automático de links ou por outro site. A garantia só vale se o servidor cumprir o que o verbo promete.",
    ],
    followUps: [
      "Onde a chave deve nascer: ao abrir a tela ou ao clicar? Por quê?",
      "O que você faz com a chave se a gravação foi recusada?",
      "Em que caso uma restrição `UNIQUE` dispensa a chave?",
    ],
    topicIds: ["fs-pedido-bem-desenhado", "fs-clique-duplo"],
  },
  // ---------------------------------------------------------------- fs-tipos-e-contrato
  {
    id: "fs-q-tipo-some",
    category: "fs-tipos-e-contrato",
    level: "junior",
    question:
      "O projeto é TypeScript de ponta a ponta. Por que ainda conferir o corpo do pedido quando ele chega?",
    answer: [
      "Porque o tipo não existe na execução. O TypeScript confere o código do repositório e é apagado depois; o que chega pela rede foi montado por alguém que pode usar outra versão da tela, um programa próprio ou a aba Rede. Escrever `corpo as Reserva` só manda o editor acreditar.",
      "A saída é um esquema na porta: ele confere na execução, junta todos os erros com o caminho do campo e devolve o dado já com o tipo, que sai do esquema e não de uma segunda declaração. Dali em diante, o miolo do programa confia.",
      "Vale lembrar que o pedido não é a única porta. Variável de ambiente, resposta de serviço de fora, linha do banco com SQL à mão e mensagem de fila também chegam sem garantia. E esquema confere forma, não situação: se o horário está livre é pergunta para o banco.",
    ],
    followUps: [
      "O que acontece com um campo que não está no esquema?",
      "Por que `z.coerce.boolean()` é uma má ideia para uma variável de ambiente?",
      "A tela usa o mesmo esquema. O que esse arquivo não pode importar?",
    ],
    topicIds: ["fs-tipos-nos-dois-lados", "fs-esquema-na-porta"],
  },
  {
    id: "fs-q-nulo-ausente",
    category: "fs-tipos-e-contrato",
    level: "pleno",
    question:
      "Desenhe a alteração parcial de uma reserva. Como o servidor distingue “não mexi na observação” de “apague a observação”?",
    answer: [
      'Campo ausente quer dizer que não mudou, `null` quer dizer apagar, e texto vazio é um texto vazio. O servidor pergunta se o campo veio, com `Object.hasOwn(mudanca, "observacao")`, e não se ele vale algo. Com `??` o pedido de apagar se perde, porque o nulo é ignorado; com `||` se perdem também o zero e o vazio.',
      "O esquema de alterar não é o de criar com tudo opcional por cima. Valor padrão continua sendo preenchido, e uma alteração vazia acabaria gravando o padrão sem ninguém pedir. Escreva um esquema próprio para a alteração.",
      "Mandar só o que mudou também reduz atropelo entre duas pessoas, porque cada gravação toca uma coluna. Quando os campos dependem um do outro, como início e fim, ainda é preciso conferir a versão: duas mudanças certas podem dar um resultado errado.",
    ],
    followUps: [
      "O que `JSON.stringify` faz com um campo `undefined`? E dentro de uma lista?",
      "Como você trataria uma lista de moradores autorizados nessa alteração?",
      "Que teste prova que o nulo apagou e o ausente manteve?",
    ],
    topicIds: ["fs-dado-que-viaja", "fs-duas-pessoas-editando"],
  },
  {
    id: "fs-q-renomear-campo",
    category: "fs-tipos-e-contrato",
    level: "pleno",
    question:
      "Você precisa trocar o campo `maquina` por `maquinaId` numa API que a tela, um aplicativo e um parceiro usam. Como faz?",
    answer: [
      "Em três publicações. Primeiro o servidor aceita os dois nomes e devolve os dois. Depois as telas passam a usar o novo. Só então o antigo sai, quando o registro mostrar que ninguém mais o manda. Cada passo funciona sozinho e pode ser desfeito sem mexer nos outros.",
      "Fazer tudo no mesmo commit não resolve, porque publicar não recarrega a aba de ninguém, e o aplicativo instalado pode ficar meses na versão antiga. O prazo de saída vem da contagem de uso por versão e por chave de parceiro, e não da agenda. `Deprecation` e `Sunset` avisam, mas não desligam nada sozinhos.",
      "A direção importa: na resposta, quebra tirar, mudar o tipo ou o sentido; no pedido, quebra passar a exigir. A quebra discreta é o valor novo numa lista de opções, que a tela antiga não sabe mostrar.",
    ],
    followUps: [
      "E se alguém mandar os dois nomes com valores diferentes?",
      "Como a esteira pode acusar uma mudança que quebra o contrato antes de alguém revisar?",
      "Por que não reaproveitar o nome `maquina` com outro sentido no ano seguinte?",
    ],
    topicIds: ["fs-mudar-o-contrato", "fs-segundo-cliente"],
  },
  // ---------------------------------------------------------------- fs-modelo-e-consulta
  {
    id: "fs-q-tela-para-tabela",
    category: "fs-modelo-e-consulta",
    level: "junior",
    question:
      "Mostro o desenho da tela “minhas reservas do mês, com total gasto”. Como você chega às tabelas?",
    answer: [
      "Marco cada informação com uma de quatro palavras: coisa, ligação, conta ou histórico. Máquina e morador são coisas e viram tabela. Reserva é a ligação entre os dois e também vira tabela, com o que é próprio dela, como o período. O total do mês é conta, e vira consulta. O cancelamento é histórico, e vira uma data.",
      "O preço pede uma decisão: ele mora na máquina, e a reserva guarda uma cópia do valor do dia, em centavos. Se o síndico mudar o preço amanhã, o extrato de ontem não pode mudar junto. É a diferença entre repetir um fato e registrar o que era verdade naquele momento.",
      "Antes de criar, eu testaria o modelo com mais duas telas bem diferentes, como a grade do dia e o painel do síndico. Se alguma informação só sai com “aí eu guardo também em outro lugar”, o desenho volta para a mesa.",
    ],
    followUps: [
      "Por que não guardar uma coluna `livre` na máquina?",
      "O que muda se a mesma pessoa morar em dois prédios?",
      "Quando você guardaria o total pronto, e quem o manteria em dia?",
    ],
    topicIds: ["fs-da-tela-as-tabelas"],
  },
  {
    id: "fs-q-n-mais-um",
    category: "fs-modelo-e-consulta",
    level: "junior",
    question:
      "O painel com quarenta máquinas ficou lento, e nenhuma consulta aparece como lenta no banco. O que você procura?",
    answer: [
      "Consulta dentro do laço: uma para a lista e mais uma por item, conhecida como N+1. Cada uma leva um milissegundo, então nenhuma chama atenção sozinha; o que denuncia é a quantidade. No registro aparece o mesmo comando repetido com o parâmetro mudando, e em `pg_stat_statements` a coluna `calls` sobe junto com o número de linhas da tela.",
      "O conserto é uma consulta que já traz o conjunto: junção para o que é um para um, e as reservas de cada máquina agrupadas com `json_agg` ou buscadas numa segunda consulta com a lista de ids. Duas consultas não são problema; duzentas são.",
      "Para não voltar, o teste conta consultas por tela. Um limite escrito, como “a grade usa no máximo três”, pega o próximo `await` dentro de `map` antes que ele chegue a alguém.",
    ],
    followUps: [
      "Por que juntar reservas e chamados na mesma consulta pode multiplicar a soma?",
      "Como a máquina sem nenhuma reserva continua na lista?",
      "O que muda se a distância até o banco for de 20 milissegundos?",
    ],
    topicIds: ["fs-consulta-que-monta-a-tela", "fs-tela-lenta"],
  },
  {
    id: "fs-q-orm-ou-sql",
    category: "fs-modelo-e-consulta",
    level: "pleno",
    question:
      "SQL à mão, construtor de consulta ou ORM: como você escolheria para um produto com muito cadastro e alguns relatórios?",
    answer: [
      "Eu pergunto três coisas: quem da equipe lê SQL, quanto do produto é cadastro e quanto é relatório, e se a ferramenta deixa escrever SQL com parâmetro quando ela não alcança. Sem essa saída de emergência, eu não adoto. Para muito cadastro, ORM ou construtor poupa trabalho repetido; para os relatórios, SQL à vista.",
      "Misturar é normal, desde que uma ferramenta só seja dona das migrações. O que eu não abro mão é de olhar o comando gerado: quantos saíram, que colunas vieram e se os valores viajam como parâmetro.",
      "A armadilha é confiar no tipo do resultado. Ele mente quando a tabela mudou e o esquema não, quando a junção trouxe nulo, quando um trecho de SQL recebeu anotação à mão e quando o cliente entrega outra coisa: `count(*)` chega como texto no `pg`, e somar 1 dá `31` em vez de 4.",
    ],
    followUps: [
      "Por que a linha do banco não deve ser devolvida direto como resposta?",
      "Como você descobriria que o ORM está buscando dentro do laço?",
      "A ferramenta gerou `DROP COLUMN` numa troca de nome. O que você faz?",
    ],
    topicIds: ["fs-tipo-que-sai-do-banco"],
  },
  {
    id: "fs-q-lista-que-cresce",
    category: "fs-modelo-e-consulta",
    level: "pleno",
    question:
      "A lista de avisos tem filtro, busca e página, e já passou de um milhão de linhas. Desenhe da URL ao índice.",
    answer: [
      "Filtro, ordem e página ficam no endereço, para o link e o voltar funcionarem. O servidor trata cada valor como entrada de fora: valor ruim cai no padrão, e o nome da coluna de ordem sai de uma lista escrita por mim, porque não dá para passar nome de coluna como parâmetro.",
      "A ordem termina numa coluna única, `criado_em DESC, id DESC`, senão um item aparece em duas páginas. Com esse volume, troco `OFFSET` por página por marca, que leva a última linha vista e tem custo constante. O índice segue a consulta: primeiro o que é igualdade, depois a ordem, `(predio_id, criado_em DESC, id DESC)`.",
      "O que se perde: com a marca não dá para pular para a página 7, e o total exato custa contar tudo a cada visita. Eu perguntaria se alguém usa esse número. Para saber se há próxima página, basta pedir uma linha a mais.",
    ],
    followUps: [
      "Por que o índice comum não ajuda a buscar um trecho no meio da palavra?",
      "O que acontece com a página quando a pessoa muda o filtro?",
      "Por que levar a hora da marca como texto do banco, e não como `Date`?",
    ],
    topicIds: ["fs-lista-no-endereco", "fs-consulta-que-monta-a-tela"],
  },
  // ---------------------------------------------------------------- fs-concorrencia
  {
    id: "fs-q-duas-reservas",
    category: "fs-concorrencia",
    level: "junior",
    question:
      "O código consulta se o horário está livre e, se estiver, grava. Dois moradores tocam juntos e os dois conseguem. O que aconteceu e como você conserta?",
    answer: [
      "Entre a consulta e a gravação coube outra pessoa: os dois leram “livre” antes de qualquer um gravar. Pôr `BEGIN` e `COMMIT` em volta não resolve no nível padrão do PostgreSQL, porque nenhuma das duas transações vê a linha que a outra ainda não confirmou.",
      "A regra vai para o banco: `EXCLUDE USING gist (maquina_id WITH =, periodo WITH &&) WHERE (cancelada_em IS NULL)`. Um grava, o outro recebe `23P01`, que o servidor traduz para `horario-ocupado` com 409. A consulta antes continua útil para responder rápido, só não é ela que garante.",
      "A prova não é clicar rápido: é um programa que dispara cinquenta reservas no mesmo horário, com várias conexões, e conta uma linha. Com uma conexão só, os pedidos entram em fila e o código errado passa no teste.",
    ],
    followUps: [
      "Por que a restrição precisa da condição das canceladas?",
      "O período é escrito como `[início, fim)`. O que mudaria com o fim incluído?",
      "E se a regra fosse “no máximo duas reservas por semana”?",
    ],
    topicIds: ["fs-regra-que-o-banco-segura", "fs-uma-acao-uma-transacao"],
  },
  {
    id: "fs-q-saldo",
    category: "fs-concorrencia",
    level: "pleno",
    question:
      "Cinco compras de 100 centavos chegam juntas sobre um saldo de 1000, e sobram 900. Explique e dê duas correções diferentes.",
    answer: [
      "As cinco leram 1000, cada uma calculou 900 e gravou 900. É ler, decidir no código e gravar. A transação garantiu que cada uma gravasse inteira, e não que a leitura continuasse valendo.",
      "Primeira correção: pôr a conta e a condição no comando, `UPDATE … SET centavos = centavos - 100 WHERE id = $1 AND centavos >= 100`. O segundo espera o primeiro e refaz a condição sobre o valor novo; zero linhas quer dizer sem saldo. Segunda: ler com `SELECT … FOR UPDATE`, que segura a linha enquanto o código decide. As duas deixam 500.",
      "Há ainda o nível mais rígido de isolamento, em que o banco devolve `40001` e você refaz a transação inteira, desde a leitura. Escolho o comando com condição quando a regra cabe numa linha, e a trava quando a decisão depende de mais coisa. Em nenhum caso espero por um serviço de fora com a linha presa.",
    ],
    followUps: [
      "Por que repetir só o último comando depois do `40001` é errado?",
      "O que é o `40P01` e como a ordem das travas o evita?",
      "Como você mostraria essa falha num teste?",
    ],
    topicIds: ["fs-uma-acao-uma-transacao"],
  },
  {
    id: "fs-q-editar-junto",
    category: "fs-concorrencia",
    level: "pleno",
    question:
      "O síndico e o zelador abrem o mesmo cadastro. O segundo a salvar apaga a mudança do primeiro. Como você detecta e o que mostra na tela?",
    answer: [
      "Uma coluna `versao` vai com o dado e volta no envio. O `UPDATE` cita a versão lida no `WHERE` e soma um; nenhuma linha alterada quer dizer que alguém passou na frente ou que o registro sumiu, e eu leio de novo na mesma transação para saber qual dos dois. Numa rota HTTP, o mesmo desenho usa `ETag`, `If-Match` e 412.",
      "Detectar é metade. A tela mostra o que a pessoa leu, o que o outro gravou e o que ela escreveu, e oferece ficar com um, com o outro ou juntar. A próxima tentativa leva a versão nova, senão ela é recusada para sempre.",
      "Travar o registro para uma pessoa por vez parece mais simples e cobra caro: precisa de prazo, renovação e um jeito de tomar a vez de quem fechou o notebook. E nunca se segura uma transação aberta enquanto alguém digita.",
    ],
    followUps: [
      "Por que um número que só sobe é melhor que a data de alteração?",
      "Em que caso gravar só o campo alterado já basta?",
      "Como você explicaria essa recusa a quem nunca ouviu falar em versão?",
    ],
    topicIds: ["fs-duas-pessoas-editando", "fs-erro-no-campo-certo"],
  },
  {
    id: "fs-q-vinte-envios",
    category: "fs-concorrencia",
    level: "junior",
    question:
      "Você desabilitou o botão depois do clique, e mesmo assim apareceram duas fichas iguais. Por onde entrou a segunda?",
    answer: [
      "Pela aba duplicada, pelo voltar do navegador, pelo reenvio automático ou pelo pedido que chegou, foi gravado e perdeu a resposta no caminho. Botão travado segura o dedo nervoso e mais nada; a decisão precisa estar no servidor.",
      "Primeiro pergunto se o dado já é único por natureza. Uma vaga por apartamento na fila se resolve com `UNIQUE`. Se duas fichas iguais são legítimas, a tela ganha uma chave sorteada ao abrir, e o servidor a grava com `INSERT … ON CONFLICT (chave) DO NOTHING` na mesma transação da ficha.",
      "Quem repete recebe a mesma resposta da primeira vez, com o número da ficha. E a chave tem dono: devolver a resposta guardada a quem só copiou o número entregaria a compra de outra pessoa. A prova é disparar vinte envios juntos e contar uma linha.",
    ],
    followUps: [
      "Por que gerar a chave no clique anula a proteção?",
      "Por quanto tempo você guardaria as chaves?",
      "Mesma chave com outro valor: o que responder?",
    ],
    topicIds: ["fs-clique-duplo"],
  },
  // ---------------------------------------------------------------- fs-servidor-e-navegador
  {
    id: "fs-q-onde-roda",
    category: "fs-servidor-e-navegador",
    level: "junior",
    question:
      "Numa página do Next.js com uma lista e um botão de cancelar, o que você deixa no servidor e o que manda para o navegador?",
    answer: [
      'A página e a lista ficam no servidor: leem o banco direto, usam o segredo de conexão e mandam só o resultado. O botão, que reage ao toque e mostra “cancelando”, é a folha com `"use client"`. A marca vai nele, e não na página, porque tudo que o arquivo importa entra no pacote do navegador.',
      "O que atravessa vira texto legível no código da página. Então passo ao botão o id e o que ele mostra, e não o objeto inteiro: num teste nosso, passar a linha toda levou junto o preço, que nenhum lugar da tela exibia.",
      'Dois enganos aparecem aqui. Achar que `"use client"` impede o componente de rodar no servidor, quando ele também roda lá para gerar o primeiro HTML. E achar que variável de ambiente fica escondida: a que começa com `NEXT_PUBLIC_` é gravada no pacote.',
    ],
    followUps: [
      "Como você provaria que nenhum e-mail foi parar no HTML?",
      'Para que serve o `import "server-only"`?',
      "E se o filtro da lista precisar reagir a cada letra?",
    ],
    topicIds: ["fs-onde-cada-parte-roda", "fs-tela-em-componentes"],
  },
  {
    id: "fs-q-qual-costura",
    category: "fs-servidor-e-navegador",
    level: "pleno",
    question:
      "Função no servidor, rota HTTP ou chamada tipada? Escolha para três casos: o formulário de reserva, o painel do elevador de outra empresa e uma tela interna cheia de leituras.",
    answer: [
      "Formulário de reserva: função no servidor, porque a única cliente é a própria tela, é gravação e o formulário funciona até antes de o JavaScript carregar. Painel de outra empresa: rota HTTP, com endereço que prometo manter, contrato e chave. Tela interna com muitas leituras: chamada tipada ou rotas de leitura, já que funções no servidor viajam por `POST` e, no Next.js, saem uma de cada vez.",
      "Para a escolha não virar prisão, a regra fica fora da costura. `cancelarReserva(quem, id)` não conhece formulário nem código HTTP; cada costura traduz a entrada, chama e traduz a saída. Abrir uma segunda porta depois custa um arquivo.",
      "Nenhuma das três dispensa conferir quem pede. A função no servidor engana mais porque não tem endereço à vista, e ainda assim qualquer pessoa repete o pedido trocando o id.",
    ],
    followUps: [
      "O que acontece com a aba antiga quando o identificador da função muda na publicação?",
      "Que resposta você deixaria o navegador guardar em cache?",
      "Como testar a regra sem rede?",
    ],
    topicIds: ["fs-escolher-a-costura", "fs-segundo-cliente"],
  },
  {
    id: "fs-q-cinco-finais",
    category: "fs-servidor-e-navegador",
    level: "junior",
    question:
      "Uma área da tela aparece sem itens. Quais situações diferentes podem estar por trás disso, e o que cada uma pede de quem está olhando?",
    answer: [
      "Pode ser vazio de verdade, filtro que não achou nada, falta de permissão, falha ou espera que não terminou. Vazio de verdade convida a criar o primeiro; filtro sem resultado oferece limpar; falta de permissão diz a quem pedir; falha pede para tentar de novo; espera pede paciência e um espaço reservado, para nada pular.",
      "Só o servidor sabe qual é, e ele conta pelo código e pelo corpo: 200 com lista vazia, 401, 403, 404 ou 5xx. O `catch` que devolve `[]` para a página não quebrar apaga essa diferença e diz à moradora que ela não tem reservas quando o banco é que caiu.",
      "Uma falha local não derruba o resto: a previsão do tempo fora do ar não pode levar a grade de máquinas junto. E cada estado precisa ser provocado antes de ir ao ar, com rede lenta, filtro impossível e banco desligado.",
    ],
    followUps: [
      "Como a tela sabe que existe algo fora do filtro?",
      "Por que uma página de “não encontrado” pode chegar com código 200?",
      "Quando não vale a pena mostrar indicação de espera?",
    ],
    topicIds: ["fs-espera-vazio-e-recusa"],
  },
  {
    id: "fs-q-estado-demais",
    category: "fs-servidor-e-navegador",
    level: "junior",
    question:
      "Um componente guarda em estado as reservas, o filtro, a lista filtrada, o total e a página atual. Quais você tira e para onde vão?",
    answer: [
      "Lista filtrada e total saem: são contas sobre o que já existe e podem ser refeitas a cada desenho. Guardá-las obriga a atualizar três coisas juntas, e um dia alguém esquece uma. Filtro e página vão para o endereço, porque a pessoa espera recarregar, voltar e mandar o link.",
      "As reservas dependem de quem as mantém. Se vieram prontas do servidor e nada muda com a tela aberta, são só propriedade recebida. Se a tela as renova, quem guarda é a biblioteca de busca; copiar para `useState` congela a primeira versão.",
      "Sobra em estado o que é passageiro e da pessoa: um menu aberto, o texto que ela ainda digita. O teste que uso é perguntar se dá para obter aquilo do que já tenho.",
    ],
    followUps: [
      "Por que `useEffect` para recalcular a lista filtrada é um sinal ruim?",
      "Dois componentes precisam do filtro. Onde ele mora?",
      "Por que usar a posição como `key` mistura o texto digitado entre linhas?",
    ],
    topicIds: ["fs-tela-em-componentes", "fs-lista-no-endereco"],
  },
  // ---------------------------------------------------------------- fs-formulario-e-erro
  {
    id: "fs-q-sem-javascript",
    category: "fs-formulario-e-erro",
    level: "pleno",
    question:
      "Por que fazer um formulário que grava antes de o JavaScript carregar, se todos os navegadores têm JavaScript?",
    answer: [
      'Ter e ter carregado são coisas diferentes. Em rede fraca, a pessoa vê o formulário pronto e toca no botão antes de o pacote chegar; se o envio depende dele, nada acontece, e ninguém explica. Com `<form method="post">` e campos com `name`, o navegador envia sozinho.',
      "O desenho também melhora o resto. O servidor precisa conferir tudo e devolver a página com os erros e com o que foi digitado, a gravação termina num 303 para recarregar sem repetir, e o JavaScript entra depois para mostrar espera e erro sem trocar de página.",
      "O limite honesto: tela muito interativa, como um mapa, pode não ter versão sem JavaScript, e tudo bem. O critério é o que a pessoa perde se o pacote falhar. Em gravação importante, isso vale o teste de desligá-lo no DevTools e tentar.",
    ],
    followUps: [
      "O que muda no que chega ao servidor quando uma caixa de seleção está desmarcada?",
      "Por que o `redirect` do Next.js não pode ficar dentro do `try`?",
      "Como o erro do banco chega ao campo certo nessa versão?",
    ],
    topicIds: ["fs-formulario-de-ponta-a-ponta", "fs-erro-no-campo-certo"],
  },
  {
    id: "fs-q-adiantar-tela",
    category: "fs-formulario-e-erro",
    level: "pleno",
    question:
      "Quais ações você mostraria como feitas antes de o servidor confirmar, e quais nunca?",
    answer: [
      "Adianto quando três respostas são sim: o servidor raramente recusa, a pessoa ainda estará olhando se ele recusar, e desfazer é inofensivo. “Roupa retirada” passa. Última vaga, pagamento e convite enviado não passam, porque ali a recusa muda o que a pessoa já saiu fazendo.",
      "O item adiantado tem cara de provisório e não oferece ações que dependam do id definitivo. Quando a resposta chega, troco pelo que o servidor gravou, casando pela chave da intenção, e não pelo texto. Se falhou, devolvo o conteúdo e digo o que houve perto de onde ela tocou.",
      "O defeito que derruba a ideia aparece com duas ações no ar: guardar a lista inteira e restaurá-la na falha apaga a segunda ação, que deu certo. Desfaço só a mudança que falhou, ou busco a lista de novo quando a última pendente terminar.",
    ],
    followUps: [
      "Como uma leitura que saiu antes da gravação pode atropelar a tela?",
      "O que um leitor de tela deve anunciar nesse processo?",
      "Se tudo responde em 80 milissegundos, ainda compensa?",
    ],
    topicIds: ["fs-mostrar-antes-de-confirmar"],
  },
  {
    id: "fs-q-apagar-ou-arquivar",
    category: "fs-formulario-e-erro",
    level: "junior",
    question:
      "O síndico pede um botão “excluir” para a máquina que saiu do prédio. O que você pergunta antes de escrever o `DELETE`?",
    answer: [
      "Pergunto o que ele quer dizer. Se foi cadastrada por engano, remover. Se funcionou por dois anos e saiu, arquivar, porque as reservas antigas contam no extrato. O texto do botão deve dizer qual das duas é. E a chave estrangeira provavelmente vai recusar o `DELETE` de uma máquina com histórico, o que é bom.",
      "Arquivando, `apagado_em` e `apagado_por` guardam quando e quem. O preço é que toda consulta precisa lembrar da marca, e a chave estrangeira não a enxerga: reserva nova para máquina arquivada quem recusa sou eu. O nome único vira um índice com `WHERE apagado_em IS NULL`, senão “Secadora 1” fica ocupada para sempre.",
      "Se houver dado pessoal, arquivar não é eliminar. A LGPD prevê a eliminação ao fim do tratamento, com exceções, então a marca vem com uma limpeza por prazo, e o prazo é uma decisão escrita.",
    ],
    followUps: [
      "Por que um “desfazer” costuma proteger melhor que um “tem certeza?”?",
      "Desfazer o cancelamento pode ser recusado. Em que caso?",
      "Que teste mostra que a máquina arquivada sumiu de todas as telas?",
    ],
    topicIds: ["fs-apagar-arquivar-desfazer"],
  },
  // ---------------------------------------------------------------- fs-sessao-e-permissao
  {
    id: "fs-q-sessao-ou-jwt",
    category: "fs-sessao-e-permissao",
    level: "pleno",
    question:
      "Para um produto com uma aplicação e um banco, você usaria sessão no banco ou JWT no cookie? Defenda.",
    answer: [
      "Sessão no banco. O cookie leva um número sorteado de 32 bytes, sem nenhum dado dentro, e o banco guarda só o resumo SHA-256 dele. Cada pedido custa uma consulta por chave, que é barata, e em troca sair, tirar um papel e derrubar o celular perdido valem no pedido seguinte.",
      "O JWT carrega os dados e vale até vencer. Para revogar antes, preciso de uma lista de cancelados consultada a cada pedido, que é a tabela que ele prometia evitar. Ele faz mais sentido entre serviços diferentes, com vida curta, em que quem confere não alcança o banco de quem emitiu.",
      "Qualquer que seja a escolha, o cookie é `HttpOnly`, `Secure`, `SameSite=Lax` e com prefixo `__Host-`, o número é trocado a cada entrada, e os prazos de parada e de idade máxima são conferidos no servidor. Na prática, eu usaria uma biblioteca mantida e leria a configuração: cache de sessão em cookie traz de volta o atraso na revogação.",
    ],
    followUps: [
      "Por que um hash rápido serve para o número da sessão e não serve para a senha?",
      "O que acontece se você não trocar o número no login?",
      "Apagar só o cookie encerra a sessão?",
    ],
    topicIds: ["fs-sessao-por-dentro"],
  },
  {
    id: "fs-q-403-ou-404",
    category: "fs-sessao-e-permissao",
    level: "pleno",
    question:
      "Um morador troca o id no endereço e pede a reserva de outro prédio. Depois tenta cancelar a do vizinho, que ele vê na grade. O código é o mesmo nos dois casos?",
    answer: [
      "Não. Para a reserva de outro prédio, 404: ele não tem como saber que ela existe, e responder 403 contaria isso. O corpo e o tempo precisam ser iguais aos de um id inexistente. Para a do vizinho, 403: ele já a vê na grade, então fingir que não existe só confundiria.",
      "O motivo real vai para o registro, com o número do pedido, para o atendimento responder a quem errou de conta. Na tela do 404, uma frase como “não encontramos essa reserva na sua conta” serve aos dois casos sem confirmar nada.",
      "O código é o acabamento. O que segura é a condição no comando: `UPDATE reserva SET cancelada_em = now() WHERE id = $1 AND pessoa_id = $2` não alcança a linha alheia nem se alguém esquecer a conferência acima. E o teste confere a resposta e também que nada mudou no banco.",
    ],
    followUps: [
      "Trocar o id numérico por UUID resolve?",
      "Onde mais a mesma pergunta precisa ser feita além dessa rota?",
      "Como você escreveria a regra do síndico na mesma função?",
    ],
    topicIds: ["fs-permissao-na-fatia-inteira", "fs-espera-vazio-e-recusa"],
  },
  {
    id: "fs-q-varios-predios",
    category: "fs-sessao-e-permissao",
    level: "pleno",
    question:
      "O produto passa a atender vários condomínios no mesmo banco. Como você evita que uma consulta esquecida mostre o condomínio errado?",
    answer: [
      "`predio_id` em toda tabela do cliente, mesmo onde daria para chegar por junção, e chave estrangeira composta para o banco recusar uma reserva do prédio 1 na máquina do prédio 2. O prédio no endereço é uma escolha de quem pede; a prova é o vínculo, conferido em todo pedido.",
      "Como segunda trava, segurança por linha no PostgreSQL, com a política comparando `predio_id` a uma variável definida dentro da transação. Com `nullif` em volta da variável, a consulta sem contexto volta vazia em vez de vazar; sem ele, dá erro na conexão já usada, porque a variável volta como texto vazio. O detalhe que derruba é usar `SET` comum: o valor fica na conexão, ela volta ao grupo, e o próximo pedido herda a visão do anterior.",
      "Nada disso vale sem teste com o mesmo usuário de banco da aplicação, porque o dono da tabela e o superusuário passam por cima da política. E a separação continua fora do banco: chave de cache, pasta de arquivo, tarefa na fila e canal de aviso também levam o prédio.",
    ],
    followUps: [
      "Com a política ligada, você tiraria o `WHERE predio_id`?",
      "Quando separaria cada cliente num banco próprio?",
      "Como impedir que o último síndico saia, se dois saem juntos?",
    ],
    topicIds: ["fs-varios-clientes-um-banco", "fs-provar-quem-nao-pode"],
  },
  {
    id: "fs-q-recuperar-senha",
    category: "fs-sessao-e-permissao",
    level: "junior",
    question: "Desenhe o “esqueci a senha”. O que pode dar errado em cada passo?",
    answer: [
      "A pessoa informa o e-mail e recebe sempre a mesma resposta, exista a conta ou não, em texto, código e tempo. Se existir, o servidor sorteia um número, guarda só o resumo dele com prazo curto e manda o link por e-mail, com o endereço do site vindo da configuração, e nunca do cabeçalho `Host`.",
      "Usar o link é um `UPDATE` que cita “ainda não usado” e “ainda não venceu”, para que dez cliques juntos valham um. Na mesma transação da senha nova, caem todas as sessões, os outros links pendentes e os aparelhos lembrados, e sai um aviso para o e-mail. Se o endereço ainda não estava confirmado, caem também as contas ligadas e as chaves de acesso: quem as pôs ali pode ter sido outra pessoa.",
      "Os vazamentos moram nos detalhes: “este e-mail já existe” no cadastro conta o que a recuperação escondeu, e a resposta mais rápida para conta inexistente também. O login que começou com a senha velha também precisa ser barrado, conferindo o hash de novo ao gravar a sessão. E o limite é por conta e por origem, sem trancar o dono do lado de fora.",
    ],
    followUps: [
      "Por que guardar o resumo de um número que vence em meia hora?",
      "Que regra de tamanho de senha você usaria hoje?",
      "Entrar automaticamente depois da troca é boa ideia?",
    ],
    topicIds: ["fs-senha-e-recuperacao"],
  },
  {
    id: "fs-q-csrf-cors",
    category: "fs-sessao-e-permissao",
    level: "pleno",
    question:
      "Um colega diz que o CORS está configurado e, portanto, nenhum outro site consegue mexer na conta de alguém. O que você responde?",
    answer: [
      "Que CORS decide se outra página pode ler a resposta. O envio simples de um formulário acontece antes disso: chega ao servidor, leva o cookie se ele permitir, e grava. Um programa fora do navegador nem considera o assunto. CORS não é tranca de gravação.",
      "Contra o envio disparado por outro site somam-se três coisas: cookie `SameSite=Lax`, nenhuma gravação por `GET` e conferência de `Sec-Fetch-Site` ou de `Origin` no servidor, por igualdade exata com o endereço da configuração. O framework pode fazer parte disso nas ações, e as rotas escritas à mão ficam por minha conta.",
      "Eu ainda olharia se alguém copiou o `Origin` recebido para a permissão, com credenciais ligadas: isso abre a leitura de tudo a qualquer site. E nada disso resiste a código injetado na própria página.",
    ],
    followUps: [
      "E a rota de webhook, que não tem `Origin` nem sessão?",
      "Por que comparar o começo do endereço é perigoso?",
      "Que teste prova que a gravação não aconteceu?",
    ],
    topicIds: ["fs-ataque-na-costura"],
  },
  // ---------------------------------------------------------------- fs-cache-e-aviso
  {
    id: "fs-q-mapa-de-copias",
    category: "fs-cache-e-aviso",
    level: "pleno",
    question:
      "O zelador consertou a máquina, o banco está certo e a tela dele continua dizendo “quebrada”. Em que ordem você procura a cópia velha?",
    answer: [
      "Percorro o caminho de volta: o que já está pintado, a cópia da biblioteca de busca, o cache do navegador, o intermediário da rede, o cache do framework e a memória de cada servidor. A aba Rede corta a lista ao meio: se a resposta veio velha, o problema está do servidor para trás; se veio nova, está no navegador.",
      "Se for no servidor, confiro três coisas: se a gravação invalidou, se o nome da marca é igual dos dois lados e se foi depois do `COMMIT`. No Next.js, a diferença entre as funções também explica: `updateTag` faz quem gravou ver o novo na hora, enquanto `revalidateTag(marca, 'max')` ainda serve o antigo uma vez, o que está certo para quem só olha.",
      "Com dois servidores, a invalidação padrão atinge só a instância que a recebeu. Por isso toda cópia tem também um prazo, que vira o pior caso aceito, e eu saberia dizer qual é ele para esta tela.",
    ],
    followUps: [
      "Por que invalidar dentro da transação pode piorar?",
      "A correção foi feita direto no banco. Quem avisa o cache?",
      "O que muda se a página for a de cobranças de uma pessoa?",
    ],
    topicIds: ["fs-onde-mora-cada-copia", "fs-invalidar-ao-gravar"],
  },
  {
    id: "fs-q-cache-vaza",
    category: "fs-cache-e-aviso",
    level: "pleno",
    question:
      "Depois de ligar o cache, uma moradora viu o nome de outra no topo da página. Quais são os suspeitos e como você impede que volte?",
    answer: [
      "Uma resposta pessoal foi guardada como se fosse de todos. No servidor, a função guardada lê a pessoa de algum lugar que não faz parte da chave, como uma variável global do módulo. Na rede, a resposta saiu sem `private` nem `no-store`, e um intermediário a entregou à próxima pessoa: a presença do cookie não o avisa de nada.",
      "A correção é a pessoa entrar como argumento da função, depois de conferida a permissão, ou a resposta não ser guardada. Enquanto isso não sai, desligo aquele cache e limpo o que foi guardado, porque lento é melhor que alheio. E trato como incidente: quem viu o quê, desde quando.",
      "O teste que impede a volta usa duas pessoas e o mesmo endereço: entra como Ana, abre a tela, entra como Leo em outro navegador e procura o nome dela no HTML e na rede. Com uma conta só, esse defeito não aparece.",
    ],
    followUps: [
      "Qual é a diferença entre `no-cache` e `no-store` nesse caso?",
      "O que você contaria às pessoas afetadas?",
      "Que páginas deste produto podem ser guardadas para todos?",
    ],
    topicIds: ["fs-onde-mora-cada-copia"],
  },
  {
    id: "fs-q-escolher-tempo-real",
    category: "fs-cache-e-aviso",
    level: "junior",
    question:
      "A situação das máquinas precisa aparecer “na hora”. Como você decide entre perguntar de tempo em tempo, evento em mão única e WebSocket?",
    answer: [
      "Primeiro pergunto quanto atraso muda a decisão de alguém. Se dez segundos servem, perguntar de tempo em tempo ganha: não segura conexão, atravessa qualquer rede e se recupera sozinho. Quando o atraso causa briga na fila, passo para evento em mão única. WebSocket fica para mão dupla intensa, como conversa ou posição que muda várias vezes por segundo.",
      "No evento em mão única eu mando só “mudou”, e a tela busca pela rota de sempre, que já confere a permissão. A reconexão é do navegador, e na volta a tela busca o estado inteiro, porque avisos se perdem enquanto a conexão está caída.",
      "Os custos aparecem fora da minha máquina: proxy que segura os eventos e os entrega em bloco, limite de 6 conexões por domínio em HTTP/1.1 somando as abas, e plataforma que encerra conexão longa. Por isso testo no caminho real antes de prometer.",
    ],
    followUps: [
      "Por que o último id recebido não basta para retomar sem perder nada?",
      "Com dois servidores, como a aba ligada ao segundo fica sabendo?",
      "Doze abas perguntando a cada dez segundos: quantos pedidos por minuto?",
    ],
    topicIds: ["fs-dado-vivo-na-tela", "fs-servidor-que-avisa", "fs-sala-nos-dois-sentidos"],
  },
  {
    id: "fs-q-sem-rede",
    category: "fs-cache-e-aviso",
    level: "pleno",
    question:
      "A lavanderia fica no subsolo, sem sinal. O que o produto pode prometer a quem está lá embaixo?",
    answer: [
      "Separo por ação. Ver a última lista e as regras funciona, com a hora da última atualização à vista. Avisar um defeito pode esperar numa fila no aparelho. Reservar horário, não: sem o banco ninguém sabe se a vaga existe, e uma reserva pendente vira duas pessoas na mesma máquina.",
      "A fila guarda a ação com uma chave criada junto dela, envia quando a rede volta e só apaga quando a resposta chega. Se a resposta se perder, o reenvio leva a mesma chave e o servidor devolve o que já fez. Recusa definitiva sai da frente e espera a pessoa decidir, senão prende as outras.",
      "A tela diz “1 aviso esperando sinal” e nunca chama de salvo o que só existe no aparelho. `navigator.onLine` não prova nada: existe rede que conecta e não leva a lugar nenhum. No tablet da portaria, eu ainda deixaria a lista de moradores fora do que é guardado.",
    ],
    followUps: [
      "O que acontece com quem está com a versão antiga da página guardada?",
      "O aviso ficou duas horas na fila, e a máquina já foi consertada. E agora?",
      "Como você testaria isso sem descer ao subsolo?",
    ],
    topicIds: ["fs-rede-que-cai", "fs-clique-duplo"],
  },
  // ---------------------------------------------------------------- fs-fila-e-integracao
  {
    id: "fs-q-fila-na-tabela",
    category: "fs-fila-e-integracao",
    level: "pleno",
    question:
      "O lembrete por e-mail está sendo enviado dentro da ação de reservar. O que há de errado e como você muda sem instalar nada novo?",
    answer: [
      "A reserva passa a depender do provedor de e-mail: se ele demora, a pessoa espera; se cai, a ação falha. E, se o envio acontece antes do `COMMIT` e a transação volta, sai um aviso de algo que não existe. A reserva precisa responder; o e-mail pode chegar depois, desde que não se perca.",
      "Na mesma transação da reserva, insiro uma linha em `tarefa`. Um trabalhador pega uma por vez com `FOR UPDATE SKIP LOCKED LIMIT 1`, marca até quando a tarefa é dele e já soma uma tentativa, envia e anota. Se ele morrer no meio, outro assume; contando só na hora de anotar a falha, a tarefa que derruba o processo voltaria para sempre. O PostgreSQL que já existe serve de fila até a medida dizer o contrário.",
      "Fica uma verdade incômoda: a tarefa pode rodar duas vezes, porque o trabalhador pode enviar e cair antes de anotar. Então o envio leva a chave do aviso, e a tarefa confere se ele ainda faz sentido. O que vigio é a idade da tarefa mais velha, que diz mais que a quantidade.",
    ],
    followUps: [
      "Por que o `after` do Next.js não substitui essa fila?",
      "O que vai direto para o canto dos que falharam, sem nova tentativa?",
      "Com dois servidores, como garantir um só fechamento do dia?",
    ],
    topicIds: ["fs-trabalho-fora-do-clique"],
  },
  {
    id: "fs-q-webhook",
    category: "fs-fila-e-integracao",
    level: "pleno",
    question:
      "O provedor de pagamento avisa por webhook. O aviso pode chegar duas vezes, fora de ordem ou não chegar. Desenhe a sua rota e o que há por trás dela.",
    answer: [
      "A rota lê o corpo cru, confere a assinatura e o horário, grava na mesma transação o aviso, com o par provedor e id do evento como chave única, e a tarefa que vai tratá-lo, e só então responde 200. O repetido não encontra o que inserir. Se as duas gravações fossem separadas, uma queda no meio deixaria o aviso guardado e ninguém para tratar, e a repetição seria descartada como já vista.",
      "Fora de ordem se resolve tratando o aviso como “algo mudou nesta cobrança”: busco o estado atual no provedor e aplico só as passagens que a minha máquina de estados aceita, com os estados de origem no `WHERE`. O estorno aceita `paga` e também `aguardando`, porque o aviso dele pode chegar primeiro. A entrega da ficha acontece na mesma transação que marca `paga`.",
      "O que não chegou é pego por uma conferência diária das duas listas, que trata a diferença pelo mesmo código. E a volta da pessoa para a tela de sucesso não prova nada: a tela diz “confirmando” e consulta a minha cobrança.",
    ],
    followUps: [
      "Por que interpretar o JSON antes de conferir a assinatura pode dar errado?",
      "A confirmação chegou depois de você marcar `vencida`. O que fazer?",
      "Como trocar o segredo sem perder aviso?",
    ],
    topicIds: ["fs-webhook-que-chega", "fs-cobrar-em-ambiente-de-teste"],
  },
  {
    id: "fs-q-servico-lento",
    category: "fs-fila-e-integracao",
    level: "junior",
    question:
      "O serviço de previsão do tempo ficou lento e a página inteira parou junto. O que faltou no código?",
    answer: [
      "Faltou prazo. Sem ele, a chamada espera o quanto o outro lado quiser, e a página também. `AbortSignal.timeout(2000)` cobre a conexão e a leitura do corpo. O número sai do que a pessoa aguenta esperar, e prazos em sequência se somam.",
      "Faltou decidir o que a tela mostra quando ele falha. Previsão do tempo é informação: aparece a última, com a hora da consulta. Enfeite some em silêncio; ação essencial entra na fila. Mostrar zero no lugar de “não sei” é o pior dos casos.",
      "Repetir ajuda na leitura, com espera sorteada e poucas tentativas. Em gravação, o prazo vencido não diz se o outro lado fez, então só repito com uma chave que ele reconheça. E nunca chamo um serviço de fora com uma transação aberta, porque a lentidão dele passa a prender linhas e conexões minhas.",
    ],
    followUps: [
      "O que fazer com o `Retry-After` de um 429?",
      "Três camadas, três tentativas em cada: quantos pedidos saem?",
      "Como você testa a lentidão sem depender do serviço?",
    ],
    topicIds: ["fs-servico-de-fora"],
  },
  {
    id: "fs-q-foto-no-chamado",
    category: "fs-fila-e-integracao",
    level: "pleno",
    question:
      "A moradora anexa a foto do defeito, e o arquivo sobe do navegador direto para o armazenamento. O que o seu servidor ainda precisa fazer antes e depois?",
    answer: [
      "Antes: conferir sessão, vínculo e direito sobre aquele chamado, sortear a chave do arquivo, gravar a ficha como `aguardando` e assinar com prazo curto, tamanho e tipo. Quem assina sem conferir publicou um depósito aberto. E vale olhar o que entrou na assinatura: num teste nosso, o SDK deixou o tipo de fora por padrão.",
      "Depois: o “terminei” da tela é só um aviso, então pergunto ao armazenamento se o arquivo existe e com que tamanho. Um trabalhador copia primeiro, uma vez só por ficha, para uma chave que nenhuma autorização de envio alcança e abre essa cópia: confere o formato numa lista curta, refaz a imagem e grava o resultado. Só o que ficou `pronto` aparece para os outros, por endereço de leitura que vence em minutos.",
      "A ordem importa: a autorização de envio vale até vencer, quantas vezes quiserem. Conferir no lugar de chegada e mover depois deixa um instante para uma segunda subida, e o arquivo aprovado vira outro. Refazer a imagem também descarta a localização que o celular gravou nela.",
    ],
    followUps: [
      'Por que `accept="image/*"` não garante nada?',
      "O que você faz com as fichas que ficaram `aguardando`?",
      "Ao excluir o chamado, o que mais precisa sumir?",
    ],
    topicIds: ["fs-arquivo-que-sobe", "fs-arquivo-depois-que-sobe"],
  },
  // ---------------------------------------------------------------- fs-testes-que-valem
  {
    id: "fs-q-qual-teste",
    category: "fs-testes-que-valem",
    level: "junior",
    question:
      "Você tem uma tarde para testar um produto que não tem teste nenhum. O que escreve primeiro e o que deixa de fora?",
    answer: [
      "Começo escrevendo os medos na voz de quem usa: “reservei e chego lá com outra pessoa na máquina”. Dou a cada um o tamanho do estrago e a chance de alguém mexer ali este mês. O primeiro teste é um fluxo no navegador que atravessa o medo do topo, porque ele não exige mudar o código para existir.",
      "Depois, desço: a corrida e a permissão são mais baratas e mais precisas na ação com banco, e a regra de prazo, na função pura, com a fronteira exata. O mesmo medo só sobe de lugar quando o de baixo não consegue enxergá-lo.",
      "Deixo de fora o que é da biblioteca, o texto da tela e a função de uma linha. E, antes de testar uma regra, pergunto se uma restrição no banco não tornaria o defeito impossível. No fim da tarde, estrago a regra de propósito: teste que continua verde não testa.",
    ],
    followUps: [
      "Cobertura alta quer dizer o quê?",
      "Que teste você escreve ao consertar um defeito?",
      "Por que não testar tudo pelo navegador?",
    ],
    topicIds: ["fs-qual-teste-para-qual-medo"],
  },
  {
    id: "fs-q-banco-no-teste",
    category: "fs-testes-que-valem",
    level: "pleno",
    question:
      "Um colega simula o banco nos testes das ações para ficar rápido. Que defeitos passam e como você mantém a velocidade com banco de verdade?",
    answer: [
      "Passam os que moram no banco: restrição com nome errado, junção que perde a máquina sem reserva, transação que não desfaz, corrida e migração que não roda do zero. São justamente os que a pessoa sente. Simular ali é escrever a resposta que você gostaria de receber.",
      "Para ser rápido, migro uma vez para um banco modelo e copio para cada processo de teste. Cada teste abre uma transação e a desfaz no fim, ou cria o próprio prédio quando a ação abre a transação dela. Limpar antes, e não depois, garante o começo limpo mesmo se o anterior morreu no meio.",
      "A corrida pede conexões de verdade: com uma conexão só, vinte pedidos simultâneos entram em fila e o código errado passa. É o limite do PGlite, que serve bem para o resto. O que eu troco por uma versão falsa é o serviço de fora, na borda.",
    ],
    followUps: [
      "O teste muda o relógio e a coluna usa `now()`. O que acontece?",
      "Depois de uma recusa do banco, o teste não consegue mais consultar. Por quê?",
      "Que versão do PostgreSQL você usa no teste?",
    ],
    topicIds: ["fs-testar-a-acao-com-banco"],
  },
  {
    id: "fs-q-teste-falha-as-vezes",
    category: "fs-testes-que-valem",
    level: "pleno",
    question:
      "Um teste de navegador falha uma vez em cada dez e a equipe já se acostumou a rodar de novo. O que você faz?",
    answer: [
      "Trato como defeito com dono, porque a falha pode ser do teste ou uma corrida de verdade no produto. Rodo só ele, repetido e em paralelo, até reproduzir, e abro o rastro: tela, rede e console passo a passo. Repetição automática pode ficar ligada para coletar o rastro, e não para esconder o resultado.",
      "Os suspeitos são quatro. Relógio: a regra depende da hora. Ordem: o teste conta com o que outro deixou. Espera: `waitForTimeout` ou uma pergunta feita uma vez só, em vez de esperar algo que a pessoa veria. Dado dividido: dois testes usando o mesmo prédio.",
      "O conserto que mais rende é cada teste criar o próprio prédio, com nome sorteado, e esperar pelo que aparece na tela. Se a causa for do produto, o teste fez o trabalho dele: o conserto vai no código, e ele fica.",
    ],
    followUps: [
      "Por que preparar os dados clicando na tela piora o problema?",
      "O que o arquivo de rastro contém que pede cuidado?",
      "Quando você apagaria esse teste?",
    ],
    topicIds: ["fs-fluxo-no-navegador"],
  },
  {
    id: "fs-q-testar-recusa",
    category: "fs-testes-que-valem",
    level: "pleno",
    question:
      "Como você prova que quem não pode realmente não consegue, em todas as ações, inclusive nas que ainda vão ser criadas?",
    answer: [
      "Escrevo a tabela de permissões como um objeto: uma linha por ação, uma coluna por papel e a resposta esperada, `sim`, `403` ou `404`. Os testes saem dela, e cada um chama a ação de verdade, com sessão e banco. Testar só a função `pode` não pega o defeito em que a ação esquece de chamá-la.",
      "Cada recusa confere duas coisas: o código e nada mudado no banco. Uma ação que grava e só depois responde 403 passa no teste que olha apenas a resposta. A pessoa de outro prédio usa um id verdadeiro do prédio alheio, porque um id inventado dá 404 mesmo com a conferência esquecida.",
      "Para o futuro, um teste compara a lista de ações do código com as linhas da tabela e reprova a ação nova sem linha. As portas esquecidas entram também: exportação, canal de avisos, endereço de arquivo e tarefa da fila.",
    ],
    followUps: [
      "Como testar a segurança por linha sem se enganar com o usuário do banco?",
      "Um endereço assinado já entregue continua valendo. O que a célula dele prova?",
      "Quem, além de você, deveria ler essa tabela?",
    ],
    topicIds: ["fs-provar-quem-nao-pode", "fs-permissao-na-fatia-inteira"],
  },
  // ---------------------------------------------------------------- fs-publicar-e-voltar
  {
    id: "fs-q-mudar-coluna",
    category: "fs-publicar-e-voltar",
    level: "pleno",
    question:
      "Você precisa trocar `reserva.centavos` por `preco_centavos` com gente usando. Por que não um `RENAME COLUMN` na madrugada?",
    answer: [
      "O comando é rápido, e o problema não é esse: no instante seguinte, a versão antiga do servidor, que ainda atende, procura uma coluna que não existe mais. E, se for preciso voltar o código, o banco não volta junto. Madrugada diminui a quantidade de gente, não o problema.",
      "São três publicações. Expandir: a coluna nova nasce sem exigir nada, com um gatilho no banco que mantém as duas iguais enquanto a versão velha grava. Migrar: o código grava nas duas, lê a nova quando existir, e as linhas antigas são copiadas em lotes. Encolher: entra o código que não cita mais a velha e, dias depois, com cópia guardada, ela sai junto com o gatilho; apagada antes disso, o código de pé quebra com `42703`. Até apagar a coluna, tudo tem volta; depois, não.",
      "Cada migração roda com `lock_timeout` curto. Alterar tabela pede uma trava forte e, enquanto espera um relatório aberto, todos os pedidos seguintes entram na fila atrás dela. Desistir com `55P03` e tentar depois é melhor do que parar a lavanderia.",
    ],
    followUps: [
      "Quais são os quatro pares de versões que você testa antes?",
      "O que dá errado se o gatilho entrar só depois do código que lê a coluna nova?",
      "A tarefa que já estava na fila foi escrita pela versão anterior. E daí?",
    ],
    topicIds: ["fs-publicar-com-gente-dentro", "fs-migracao-junto-do-codigo"],
  },
  {
    id: "fs-q-voltar-atras",
    category: "fs-publicar-e-voltar",
    level: "pleno",
    question:
      "Cinco minutos depois de publicar, os erros dispararam. Conte o que você faz, na ordem, e o que já precisava estar pronto.",
    answer: [
      "Confiro se o começo dos erros bate com a publicação e, se bate, volto antes de entender: a imagem anterior está guardada, marcada com o commit, e o comando foi ensaiado. Se a novidade está atrás de uma chave, desligar é ainda mais rápido. Investigar com gente parada é escolher a ordem errada.",
      "Voltar o código só funciona se a mudança do banco foi de acrescentar. Por isso ela vai separada, e a coluna antiga ainda existe. Se o defeito gravou dado errado, a cópia de ontem não é o conserto: ela apagaria o que as pessoas fizeram desde então. O conserto é uma correção nova, registrada.",
      "Depois de estável, aviso quem foi atingido, guardo a linha do tempo e escrevo o relato. O que precisava estar pronto: versão visível no endereço de saúde, sinal combinado que manda voltar, imagem anterior e alguém com tempo livre depois de publicar.",
    ],
    followUps: [
      "Por que não publicar na sexta às 18h?",
      "O que o endereço de saúde deve conferir, e o que não deve?",
      "A tela antiga continua aberta depois da volta. Isso é problema?",
    ],
    topicIds: ["fs-copia-que-volta", "fs-da-mudanca-ao-ar"],
  },
  {
    id: "fs-q-segredo-vazou",
    category: "fs-publicar-e-voltar",
    level: "junior",
    question:
      "A chave do provedor de e-mail foi parar num commit que já subiu para o repositório. Qual é a sua primeira ação?",
    answer: [
      "Trocar a chave no provedor. Apagar o commit não recolhe a cópia que alguém ou algum robô já baixou, então limpar o histórico vem depois. Em seguida, olho no registro do provedor o que foi usado desde a data do vazamento e aviso quem for atingido.",
      "Para não repetir: `.env*` no `.gitignore` antes do primeiro commit, com a exceção `!.env.example` para o arquivo só de nomes, `**/.env*` no `.dockerignore`, verificador de segredos na esteira e valor diferente em cada ambiente. Se a chave do estudo for a do ar, um teste com a lista errada escreve para moradores de verdade.",
      "Outros caminhos de fuga merecem a mesma atenção: registro que imprime o pedido inteiro, `ARG` de construção que fica gravado na imagem, captura de tela no chamado e a variável com `NEXT_PUBLIC_`, que vai dentro do JavaScript entregue a qualquer visitante.",
    ],
    followUps: [
      "Como trocar um segredo de webhook sem perder aviso?",
      "O programa deve subir se faltar uma variável?",
      "Quem mais precisa saber que a chave vazou?",
    ],
    topicIds: ["fs-configuracao-e-segredo"],
  },
  {
    id: "fs-q-plataforma-ou-servidor",
    category: "fs-publicar-e-voltar",
    level: "pleno",
    question:
      "Uma pessoa só vai manter página, trabalhador de fila e PostgreSQL. Você publica numa plataforma pronta ou num servidor alugado?",
    answer: [
      "Listo as peças e marco quais ficam de pé: o trabalhador, os eventos em mão única e a tarefa de hora marcada não combinam com função que nasce e morre. Depois olho as horas da pessoa. Atualizar sistema, cuidar de certificado e testar cópia são o que alguém sozinho esquece, e é isso que a plataforma e o banco gerenciado cobram para fazer.",
      "Eu tenderia a banco gerenciado, conferindo versão, a extensão `btree_gist` e por quantos dias a cópia fica, e aplicação na mesma região dele. Servidor próprio com Compose e Caddy é uma boa escolha para quem quer aprender ou já tem o hábito de mantê-lo, desde que a restauração tenha sido ensaiada.",
      "Faço a conta das conexões antes: cópias da aplicação vezes o tamanho do grupo, mais trabalhador e migração, contra as 100 do padrão. E anoto o que faria mudar de ideia, com teto de gasto e alerta ligados desde o primeiro dia.",
    ],
    followUps: [
      "O que você procura nas condições de um plano gratuito?",
      "Como a mesma imagem serve aos dois caminhos?",
      "O que faz a troca de moradia ser barata no futuro?",
    ],
    topicIds: ["fs-onde-cada-peca-mora", "fs-empacotar-o-conjunto"],
  },
  // ---------------------------------------------------------------- fs-investigar
  {
    id: "fs-q-salvou-e-sumiu",
    category: "fs-investigar",
    level: "junior",
    question: "“Salvei, apareceu a mensagem de sucesso, recarreguei e sumiu.” Como você investiga?",
    answer: [
      "Divido o caminho em quatro pontos: o que a tela enviou, o que o servidor respondeu, o que está no banco e o que a releitura trouxe. A pergunta que corta ao meio é se a linha está na tabela. Se está, o defeito vem depois dela; se não está, vem antes.",
      "Linha presente e tela vazia: releitura com filtro de outro dia ou outro prédio, cópia guardada que ninguém invalidou ou lista que esconde a situação daquela linha. Linha ausente com sucesso na tela: tela que não olha o código da resposta, `await` esquecido, transação desfeita ou erro engolido por um `catch`.",
      "Só proponho conserto depois de saber qual dos quatro. E o conserto vem com o teste que falha antes dele. Chutar “deve ser cache” e limpar tudo pode fazer o sintoma sumir por um dia e apagar a pista.",
    ],
    followUps: [
      "O que o número do pedido acrescenta a essa busca?",
      "Acontece só com uma moradora. O que muda na sua lista?",
      "E se só acontece às vezes?",
    ],
    topicIds: ["fs-entrevista-full-stack", "fs-primeira-fatia", "fs-invalidar-ao-gravar"],
  },
  {
    id: "fs-q-hora-vaga",
    category: "fs-investigar",
    level: "pleno",
    question:
      "Alguém reclama: “ontem à noite deu erro quando fui reservar”. Não há mais nenhum dado. O que dá para descobrir, e o que você mudaria para a próxima vez?",
    answer: [
      "Com registro em campos, dá para filtrar por prédio, por ação e por uma janela de horas, lembrando que o registro está em UTC e a pessoa fala na hora dela. Se aparecer um erro, o número do pedido leva da resposta à consulta no banco e à tarefa que saiu dela.",
      "Se não aparecer nada, isso também informa: o pedido pode não ter chegado, a falha pode ter sido só no navegador ou a recusa pode ter sido esperada, como horário ocupado, com uma frase ruim. Por isso o navegador também manda os erros dele, e as recusas esperadas são contadas à parte.",
      "Para a próxima vez, a tela de erro mostra oito caracteres que cabem num bilhete, com botão de copiar, e o mesmo número entra em cada linha do registro e no banco. Fora do registro ficam senha, cookie e texto livre: facilitar a busca não é motivo para guardar tudo.",
    ],
    followUps: [
      "Como o número acompanha a execução sem virar parâmetro de toda função?",
      "O número pode vir do cliente?",
      "Por quanto tempo você guardaria esse registro?",
    ],
    topicIds: ["fs-um-numero-do-clique-ao-sql", "fs-erro-antes-da-reclamacao"],
  },
  {
    id: "fs-q-tela-de-quatro-segundos",
    category: "fs-investigar",
    level: "pleno",
    question:
      "A agenda leva quatro segundos para abrir no tablet da portaria e meio segundo no seu computador. Por onde começa?",
    answer: [
      "Meço onde a dor está, no tablet e naquela rede, e parto o tempo em quatro: rede, servidor, banco e navegador. A espera pelo primeiro byte separa os três primeiros do último, e o `Server-Timing` mostra o que o servidor gastou. Escrevo os quatro números antes de mexer em qualquer coisa.",
      "Se o servidor soma 300 milissegundos, otimizar consulta não vai resolver: o tempo está na rede ou no aparelho, e olho tamanho da resposta e quantidade de JavaScript. Se está no servidor, procuro consulta repetida e esperas em sequência que não dependem entre si, que juntas custam só a mais longa.",
      "Mudo uma coisa por vez e repito dez medidas na mesma condição, olhando a do meio e a pior. Ganho dentro da variação eu desfaço. A meta, como “um segundo e meio no tablet”, é escrita antes, para eu saber a hora de parar. Cache fica para depois de entender, porque ele traz a conta de invalidar.",
    ],
    followUps: [
      "Por que a consulta mais lenta pode não ser a primeira a consertar?",
      "Como você simula o tablet sem tê-lo por perto?",
      "Que número você mostraria a quem pediu a melhoria?",
    ],
    topicIds: ["fs-tela-lenta"],
  },
  {
    id: "fs-q-so-aos-sabados",
    category: "fs-investigar",
    level: "pleno",
    question:
      "Aos sábados, por volta das nove, o produto para por dois minutos e volta sozinho. O processador do banco está tranquilo. Quais são as suas hipóteses e como descarta cada uma?",
    answer: [
      "Processador calmo com tudo parado sugere espera, e não trabalho. Primeira hipótese: acabaram as conexões, porque sábado há mais cópias da aplicação ou uma conexão não é devolvida em algum caminho de erro. Conto as abertas e comparo com o limite, somando trabalhador e tarefas.",
      "Segunda: uma trava. Um relatório longo ou uma alteração de tabela segura quem vem atrás; a lista de atividade do banco mostra quem espera e por quem. Terceira: um serviço de fora sem prazo, chamado dentro de uma transação, que prende linha e conexão. Quarta: uma tarefa de hora marcada que roda justamente às nove.",
      "Escrevo o que cada hipótese faria aparecer antes de olhar, para não achar o que eu quero achar. Enquanto não sei, ponho prazo de espera por conexão e por trava, para a falha ser curta e ter nome, e deixo pronta a coleta para o próximo sábado.",
    ],
    followUps: [
      "Que consulta ou tela mostra as conexões em uso agora?",
      "Aumentar o limite de conexões é um conserto?",
      "O que você diria às pessoas na segunda-feira?",
    ],
    topicIds: [
      "fs-onde-cada-peca-mora",
      "fs-publicar-com-gente-dentro",
      "fs-tipo-que-sai-do-banco",
    ],
  },
  {
    id: "fs-q-correcao-a-mao",
    category: "fs-investigar",
    level: "junior",
    question:
      "O suporte pede para você “só rodar um `UPDATE`” e passar as reservas da conta antiga para a nova da mesma pessoa. Como faz com segurança hoje, e o que propõe se isso se repetir?",
    answer: [
      "Hoje: confirmo por um caminho independente que as duas contas são da mesma pessoa, rodo o `SELECT` com o mesmo `WHERE` e anoto quantas linhas espero. Abro a transação, faço o `UPDATE`, comparo a contagem e só então confirmo; se vierem três onde eu esperava duas, `ROLLBACK`. Guardo quem pediu, por quê, o antes e o depois.",
      "Peço que outra pessoa leia o comando antes. E lembro do que o comando direto pula: as regras do produto e a invalidação do cache, que não fica sabendo de mudança feita por fora.",
      "Se já aconteceu três vezes, vira uma ação na área de atendimento: chama a mesma regra do produto, exige a confirmação de quem é dono de cada conta e o motivo, mostra a prévia e grava a correção na mesma transação. O que aconteceu uma vez continua sendo um roteiro escrito.",
    ],
    followUps: [
      "A pessoa atendida deve saber que houve uma correção?",
      "Que papel pode usar essa tela?",
      "Por que registrar também as buscas feitas pelo atendimento?",
    ],
    topicIds: ["fs-area-de-atendimento"],
  },
  // ---------------------------------------------------------------- fs-evoluir
  {
    id: "fs-q-escolher-pilha",
    category: "fs-evoluir",
    level: "pleno",
    question:
      "Uma associação de moradores quer um sistema e pergunta que tecnologia usar. Como você chega a uma resposta?",
    answer: [
      "Escrevo os critérios e os pesos antes de citar nomes: quem vai manter, quanto tempo de suporte existe, quanto custa sair, onde pode rodar e o que o produto tem de incomum. Em projeto pequeno, quem mantém costuma decidir: a ferramenta que a pessoa domina ganha de uma melhor que ela aprenderia sozinha, à noite, com o prédio esperando.",
      "Faço uma prova de dois dias na parte que mais pode dar errado, como duas reservas ao mesmo tempo, com o motivo de desistir escrito antes. O código é jogado fora; o que fica é a resposta.",
      "Aceito no máximo uma novidade, onde ela resolve a dor principal, e sou mais conservador no banco, que é a peça difícil de trocar. A decisão vai para uma página com o que foi descartado, o motivo e a condição de rever. “Uma empresa grande usa” não entra como argumento sem dizer em que isso se parece com o nosso caso.",
    ],
    followUps: [
      "Como você calcula o custo de sair?",
      "E se a sua preferida perder nos critérios?",
      "Quando um framework que traz tudo pronto é a melhor escolha?",
    ],
    topicIds: ["fs-escolher-a-pilha"],
  },
  {
    id: "fs-q-reescrever",
    category: "fs-evoluir",
    level: "pleno",
    question:
      "O cálculo de horários livres virou um emaranhado, e a equipe quer reescrever tudo em dois meses sem entregar nada. O que você propõe?",
    answer: [
      "Trocar por dentro, com o produto no ar. Primeiro cerco o que existe com testes na borda, que registram o comportamento atual, inclusive o estranho. Depois crio um ponto único por onde todos pedem horários livres, ainda respondido pelo código velho. Essa mudança já vai ao ar sozinha.",
      "Aí a nova versão calcula em paralelo sem responder a ninguém, e só as diferenças vão para o registro. Quando elas forem explicadas, viro uma porta de cada vez, com volta em uma linha, e acompanho quantas chamadas ainda passam pelo velho. Em gravação eu não rodo as duas: ninguém quer dois e-mails.",
      "Termina quando o velho é apagado, com tabela, tarefa e página de ajuda. Reescrever do zero pode ser certo num sistema pequeno, de uso conhecido e com testes na borda. A pergunta que decide é quantas semanas dá para ficar sem entregar.",
    ],
    followUps: [
      "Chega um pedido urgente no meio, sobre a parte velha. Onde implementa?",
      "Enquanto as duas gravam dados, qual delas é a verdade?",
      "Como você mostra avanço a quem não programa?",
    ],
    topicIds: ["fs-trocar-por-dentro", "fs-ligar-para-poucos"],
  },
  {
    id: "fs-q-dependencia-nova",
    category: "fs-evoluir",
    level: "junior",
    question: "O assistente de código sugere instalar um pacote para formatar datas. Você aceita?",
    answer: [
      "Antes de aceitar, vejo se a plataforma já faz: `Intl.DateTimeFormat` formata datas em português com fuso, sem instalar nada. Se ainda precisar, olho quantos pacotes ele traz junto, quem mantém, quando saiu a última versão e como eu o tiraria depois.",
      "Confiro também se ele existe e se é aquele mesmo, copiando o nome da página oficial do projeto. Nome sugerido por assistente pode ser inventado, e um nome plausível pode ter sido registrado por alguém mal-intencionado.",
      "Para vinte linhas que eu entendo, escrevo. Para criptografia, fuso complicado ou leitura de arquivo estranho, prefiro o que é bem cuidado. Aceito o pacote, entro com ele na trava, na rotina semanal de atualização e na lista do que preciso acompanhar: instalar é o começo do custo.",
    ],
    followUps: [
      "Um aviso crítico atinge um pacote usado só nos testes. O que você faz?",
      "Por que esperar alguns dias para adotar uma versão recém-publicada?",
      "Por que `npm audit fix --force` não é faxina?",
    ],
    topicIds: ["fs-dependencias-em-dia", "fs-agente-na-fatia-inteira"],
  },
  {
    id: "fs-q-dividir-em-servicos",
    category: "fs-evoluir",
    level: "pleno",
    question:
      "O repositório cresceu, e alguém propõe dividir em serviços. Que perguntas você faz antes?",
    answer: [
      "Qual motivo se mede: carga muito diferente entre as partes, linguagem que uma biblioteca exige, outro time com outro ritmo ou isolamento de um dado sensível? “Ficou grande” e “demora para construir” têm respostas mais baratas. Separar troca uma chamada de função por rede, prazo, repetição e transação que não cobre os dois lados.",
      "Proponho a pasta com porta primeiro: cada assunto guarda tela, regra, consulta e teste, e expõe só o que os outros podem usar, com o lint reprovando o atalho. Se `reserva` e `cobranca` se importam mutuamente, dividir em serviços só espalharia o nó pela rede.",
      "Se depois disso a fronteira ficar estável e o motivo continuar, a separação vira uma mudança pequena, porque já existe um ponto por onde todos passam. É o ensaio barato da divisão.",
    ],
    followUps: [
      "Página e trabalhador já são dois serviços?",
      "Quem é dono dos dados depois da divisão?",
      "Quando você juntaria dois serviços de volta?",
    ],
    topicIds: ["fs-pasta-por-funcionalidade"],
  },
  // ---------------------------------------------------------------- fs-comportamental
  {
    id: "fs-q-recortar-pedido",
    category: "fs-comportamental",
    level: "junior",
    question: "Conte de um pedido grande que você entregou em pedaços. Como escolheu o primeiro?",
    answer: [
      "Uma boa história começa pela dor, e não pela solução pedida: quem tentou o quê e o que aconteceu da última vez. Depois mostra o recorte: o pedaço que atravessa tudo e serve no mesmo dia, como um botão “não apareceu” que libera a máquina, no lugar do sistema completo de multas.",
      "Diga o que ficou de fora, como você contou isso a quem pediu e qual número reabriria a conversa. E feche com o resultado, mesmo pequeno: quantas vezes foi usado, o que o segundo pedaço virou depois do que vocês viram.",
      "Se você ainda não trabalhou na área, um projeto próprio serve, dito como projeto próprio. O que enfraquece a resposta é um recorte por camada, do tipo “primeiro fiz o banco inteiro”, porque ninguém ganhou nada até o fim.",
    ],
    followUps: [
      "Quem pediu ficou satisfeito com o que ficou de fora?",
      "O que você cortaria de outro jeito hoje?",
      "Como você soube que o primeiro pedaço estava pronto?",
    ],
    topicIds: ["fs-recortar-a-fatia"],
  },
  {
    id: "fs-q-erro-proprio",
    category: "fs-comportamental",
    level: "junior",
    question: "Fale de um defeito que você mesmo colocou no ar. O que aconteceu depois?",
    answer: [
      "Conte em ordem: o que as pessoas viram, como você soube, o que fez primeiro para parar o dano, o que descobriu e o que mudou para não repetir. Números modestos e verdadeiros bastam, como “doze pessoas, quarenta minutos”.",
      "Quem ouve presta atenção em três coisas: se você assume sem se chicotear, se separa parar o estrago de achar a causa e se a mudança depois foi no sistema. “Vou prestar mais atenção” não é mudança; “o comando agora recusa rodar sem condição” é.",
      "Evite a falha que é elogio disfarçado e a que culpa um colega. Também não exponha dado de cliente nem falha ainda aberta. Se a sua experiência é de estudo, o que quebrou num projeto seu serve, desde que tenha havido alguém usando ou uma medida.",
    ],
    followUps: [
      "Por que nenhum teste pegou?",
      "Quem você avisou, e quando?",
      "O que ainda pode dar errado nesse mesmo ponto?",
    ],
    topicIds: ["fs-rotina-de-poucas-maos", "fs-produto-no-portfolio"],
  },
  {
    id: "fs-q-prazo-apertado",
    category: "fs-comportamental",
    level: "pleno",
    question: "Na terça você percebe que o combinado para quinta não fica pronto. O que faz?",
    answer: [
      "Conto no mesmo dia, com a nova data em faixa, o motivo em uma frase e o que pode sair do pacote para algo útil chegar na quinta. Atraso dito cedo ainda deixa escolha para quem espera; dito na quinta, só deixa decepção.",
      "O corte é de escopo, e não de cuidado. Relatório, segunda tela e caso raro podem esperar, com uma resposta na tela dizendo que ainda não dá. Permissão, restrição no banco e jeito de voltar atrás ficam, porque são o que torna perigoso publicar com pressa.",
      "Depois, comparo a estimativa com o que aconteceu. Se o que estourou foi a parte desconhecida, da próxima vez ela ganha meio dia de prova antes da promessa.",
    ],
    followUps: [
      "E se a data vier de fora e não puder mudar?",
      "Que atalho você já aceitou e registrou para pagar depois?",
      "Como você estima algo que nunca fez?",
    ],
    topicIds: ["fs-recortar-a-fatia", "fs-rotina-de-poucas-maos"],
  },
  {
    id: "fs-q-trabalhar-sozinho",
    category: "fs-comportamental",
    level: "pleno",
    question:
      "Você seria a única pessoa de tecnologia aqui por um tempo. Como evita que tudo dependa da sua cabeça?",
    answer: [
      "Escrevendo enquanto faço: decisão em uma página, com o que foi descartado, e uma pasta de passagem que diga onde cada peça mora, como publicar, como voltar, onde está a cópia e quem abre o cofre. O teste é outra pessoa seguir o texto e publicar uma mudança boba enquanto eu só olho.",
      "Trabalhar só não dispensa o caminho: a mudança passa por pull request, com testes decidindo, e eu releio na tela em que ela parece de outra pessoa. Contas do produto não ficam no meu e-mail pessoal, e há uma segunda pessoa com acesso próprio.",
      "Eu também combinaria o limite do plantão. Uma pessoa não atende 24 horas, e dizer “respondo das 8h às 20h; fora disso, há este procedimento no papel” é mais seguro que fingir. E faria perguntas de volta: quem decide prioridade, o que já existe e qual foi a última falha.",
    ],
    followUps: [
      "Quando você pediria a contratação da segunda pessoa?",
      "Como protege tempo para manutenção?",
      "Quem revisa uma decisão de segurança sua?",
    ],
    topicIds: ["fs-rotina-de-poucas-maos", "fs-da-mudanca-ao-ar"],
  },
];
