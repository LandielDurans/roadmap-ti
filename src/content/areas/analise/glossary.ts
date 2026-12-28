import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética por `term` (sem acentos e em minúsculas); o teste confere.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "an-g-acumulado",
    term: "Acumulado",
    definition:
      "Soma de tudo até a linha atual, numa ordem escolhida. Com empates na ordem, a coluna muda conforme o desempate, e ele precisa ser dito.",
    topicIds: ["an-participacao-e-acumulado"],
    seeAlso: ["an-g-participacao", "an-g-janela"],
  },
  {
    id: "an-g-alfa",
    term: "Alfa",
    definition:
      "Chance de alarme falso que você aceita antes do teste: acusar diferença onde não há. Costuma-se usar 5%, por convenção, e ele entra na conta do tamanho.",
    topicIds: ["an-tamanho-e-prazo"],
    seeAlso: ["an-g-poder", "an-g-valor-p"],
  },
  {
    id: "an-g-ambiente-virtual",
    term: "Ambiente virtual",
    expansion: "venv",
    definition:
      "Pasta com os pacotes de um trabalho só, separada dos outros, para que as versões anotadas sejam as usadas.",
    topicIds: ["an-caderno-que-roda-de-novo"],
    seeAlso: ["an-g-caderno"],
  },
  {
    id: "an-g-amostra",
    term: "Amostra",
    expansion: "sample",
    definition:
      "Os casos que de fato entraram na conta, tirados de um conjunto maior. O que vale para eles só se estende aos outros se a escolha não tiver sido torta.",
    topicIds: ["an-amostra-e-ausentes"],
    seeAlso: ["an-g-populacao", "an-g-amostra-estratificada", "an-g-vies"],
  },
  {
    id: "an-g-amostra-estratificada",
    term: "Amostra estratificada",
    definition:
      "Sorteio feito dentro de cada grupo, como cada casa, para que nenhum fique de fora por azar. Se o número por grupo for fixo, a soma precisa de peso.",
    topicIds: ["an-amostra-e-ausentes"],
    seeAlso: ["an-g-amostra", "an-g-peso"],
  },
  {
    id: "an-g-anonimizacao",
    term: "Anonimização",
    definition:
      "Numa planilha ou num resumo, o trabalho de impedir que se chegue à pessoa com meios razoáveis. Apagar o nome e deixar rua, idade e data não basta.",
    topicIds: ["an-lei-na-analise", "an-grupo-pequeno"],
    seeAlso: ["an-g-dado-pessoal", "an-g-supressao"],
  },
  {
    id: "an-g-argumento",
    term: "Argumento",
    definition:
      "O que vai entre os parênteses de uma função de planilha. Em configuração brasileira, um se separa do outro por ponto e vírgula.",
    topicIds: ["an-planilha-que-calcula"],
    seeAlso: ["an-g-funcao", "an-g-formula"],
  },
  {
    id: "an-g-original",
    term: "Arquivo original",
    definition:
      "A cópia como chegou, guardada com data e soma de verificação e nunca salva por cima.",
    topicIds: ["an-diario-de-limpeza", "an-dados-abertos"],
    seeAlso: ["an-g-soma-de-verificacao"],
  },
  {
    id: "an-g-assimetria",
    term: "Assimetria",
    definition:
      "Forma em que os valores se amontoam de um lado e se esticam do outro, como muitos empréstimos curtos e poucos muito longos. Puxa a média para a cauda.",
    topicIds: ["an-valor-tipico", "an-espalhamento"],
    seeAlso: ["an-g-media", "an-g-mediana", "an-g-cauda"],
  },
  {
    id: "an-g-base-da-porcentagem",
    term: "Base da porcentagem",
    definition:
      "O total que fica embaixo da divisão. Sem dizer qual é, a mesma contagem vira números diferentes e ninguém refaz a conta.",
    topicIds: ["an-porcentagem-sem-tropeco", "an-fracao-em-sql"],
    seeAlso: ["an-g-taxa", "an-g-ponto-percentual"],
  },
  {
    id: "an-g-caderno",
    term: "Caderno",
    expansion: "notebook",
    definition:
      "Arquivo que alterna texto e código com o resultado guardado junto. Só dá para confiar depois de reiniciar e rodar tudo em ordem.",
    topicIds: ["an-caderno-que-roda-de-novo"],
    seeAlso: ["an-g-kernel", "an-g-ambiente-virtual"],
  },
  {
    id: "an-g-cauda",
    term: "Cauda",
    definition:
      "Os muitos itens pequenos, ou os poucos valores muito altos, na ponta de uma distribuição. Pesa pouco na frequência e pode pesar muito no custo.",
    topicIds: ["an-participacao-e-acumulado", "an-espalhamento"],
    seeAlso: ["an-g-assimetria", "an-g-percentil"],
  },
  {
    id: "an-g-celula",
    term: "Célula",
    definition:
      "O quadradinho onde uma linha cruza uma coluna. Tem endereço, como `B3`, e pode guardar um valor digitado ou uma fórmula.",
    topicIds: ["an-ler-uma-tabela", "an-planilha-que-calcula"],
    seeAlso: ["an-g-formula", "an-g-intervalo-de-celulas"],
  },
  {
    id: "an-g-chave",
    term: "Chave de busca",
    definition:
      "A informação escrita igual nas duas tabelas e usada para achar o par. Código serve melhor que nome, e é preciso saber se ela se repete.",
    topicIds: ["an-buscar-em-outra-aba", "an-registro-repetido"],
    seeAlso: ["an-g-chave-de-igualdade", "an-g-juncao-a-esquerda"],
  },
  {
    id: "an-g-chave-de-igualdade",
    term: "Chave de igualdade",
    definition:
      "A regra, escrita em palavras, que diz quando duas linhas são o mesmo fato. Menos colunas na regra juntam mais linhas.",
    topicIds: ["an-registro-repetido"],
    seeAlso: ["an-g-duplicata", "an-g-chave"],
  },
  {
    id: "an-g-codificacao",
    term: "Codificação",
    expansion: "encoding",
    definition:
      "A tabela que transforma letras em bytes. Arquivo lido com a tabela errada mostra acentos trocados.",
    topicIds: ["an-abrir-arquivo-de-fora"],
    seeAlso: ["an-g-csv"],
  },
  {
    id: "an-g-codigo",
    term: "Código",
    definition:
      "Algarismos ou letras que identificam algo e não medem nada, como a ferramenta `007`. Deve ser guardado como texto para não perder os zeros.",
    topicIds: ["an-ler-uma-tabela", "an-abrir-arquivo-de-fora"],
    seeAlso: ["an-g-tipo-de-coluna"],
  },
  {
    id: "an-g-contra-indicador",
    term: "Contra-indicador",
    definition:
      "Segundo número posto ao lado, que piora quando alguém força o primeiro. Protege contra melhorar o indicador sem melhorar o serviço.",
    topicIds: ["an-ficha-do-indicador"],
    seeAlso: ["an-g-indicador", "an-g-protecao"],
  },
  {
    id: "an-g-controlador",
    term: "Controlador",
    definition:
      "Na LGPD, a organização que decide sobre o uso dos dados. Quem analisa pergunta a ela, ou ao encarregado, antes de reaproveitar uma cópia.",
    topicIds: ["an-lei-na-analise"],
    seeAlso: ["an-g-encarregado", "an-g-finalidade"],
  },
  {
    id: "an-g-bonferroni",
    term: "Correção de Bonferroni",
    definition:
      "Dividir o limite do valor-p pelo número de comparações feitas. É simples e rigorosa, e custa enxergar menos diferenças verdadeiras.",
    topicIds: ["an-espiar-antes-da-hora"],
    seeAlso: ["an-g-valor-p", "an-g-alfa"],
  },
  {
    id: "an-g-correlacao",
    term: "Correlação",
    definition:
      "Número de -1 a 1 que diz quanto os pontos de duas medidas se alinham numa reta. Não mostra curva, não é porcentagem e não prova causa.",
    topicIds: ["an-duas-medidas-juntas"],
    seeAlso: ["an-g-confusao", "an-g-grafico-de-dispersao"],
  },
  {
    id: "an-g-csv",
    term: "CSV",
    expansion: "comma-separated values",
    definition:
      "Arquivo de texto com um registro por linha e campos separados por um caractere. Não guarda tipo: quem abre precisa dizer separador, decimal e data.",
    topicIds: ["an-abrir-arquivo-de-fora"],
    seeAlso: ["an-g-codificacao", "an-g-separador"],
  },
  {
    id: "an-g-dado",
    term: "Dado",
    definition:
      "Registro de algo que aconteceu, como um pedido anotado com casa, dia e resposta. Sozinho não diz o que fazer.",
    topicIds: ["an-o-que-faz-quem-analisa"],
    seeAlso: ["an-g-registro"],
  },
  {
    id: "an-g-dado-aberto",
    term: "Dado aberto",
    definition:
      "Arquivo publicado para qualquer um usar, dentro das condições da licença dele. Aberto não quer dizer completo, atual nem certo.",
    topicIds: ["an-dados-abertos"],
    seeAlso: ["an-g-licenca", "an-g-dicionario-de-dados"],
  },
  {
    id: "an-g-dado-pessoal",
    term: "Dado pessoal",
    definition:
      "Informação sobre pessoa identificada ou que se possa identificar. Uma planilha de sócios com multas está cheia deles.",
    topicIds: ["an-lei-na-analise"],
    seeAlso: ["an-g-dado-sensivel", "an-g-anonimizacao"],
  },
  {
    id: "an-g-dado-sensivel",
    term: "Dado sensível",
    definition:
      "Categoria que a LGPD protege mais, como saúde, religião, origem racial ou étnica e biometria.",
    topicIds: ["an-lei-na-analise", "an-segmentar-sem-rotular"],
    seeAlso: ["an-g-dado-pessoal"],
  },
  {
    id: "an-g-data-de-corte",
    term: "Data de corte",
    definition: "Até que dia vão os dados de uma conta. Vai escrita em toda saída.",
    topicIds: ["an-comparar-periodos", "an-painel-no-ar"],
    seeAlso: ["an-g-mes-parcial"],
  },
  {
    id: "an-g-denominador",
    term: "Denominador",
    definition:
      "O número de baixo de uma fração: quem poderia ter feito aquilo que se conta em cima. Trocá-lo muda a pergunta respondida.",
    topicIds: ["an-fracao-em-sql", "an-comparar-tamanhos-diferentes"],
    seeAlso: ["an-g-taxa", "an-g-universo"],
  },
  {
    id: "an-g-desvio-padrao",
    term: "Desvio-padrão",
    definition:
      "Distância típica dos valores até a média, na unidade dos próprios dados. Valores extremos pesam muito nele.",
    topicIds: ["an-espalhamento"],
    seeAlso: ["an-g-media", "an-g-quartil"],
  },
  {
    id: "an-g-diario-de-limpeza",
    term: "Diário de limpeza",
    definition:
      "Lista dos passos aplicados ao dado, cada um com motivo, linhas afetadas e efeito no resultado. Permite refazer o arquivo a partir do original.",
    topicIds: ["an-diario-de-limpeza"],
    seeAlso: ["an-g-original", "an-g-descarte"],
  },
  {
    id: "an-g-dicionario-de-dados",
    term: "Dicionário de dados",
    definition:
      "Texto que diz, coluna por coluna, o que significa, a unidade, os valores aceitos e o que quer dizer o vazio.",
    topicIds: ["an-dados-abertos", "an-ia-como-ajudante"],
    seeAlso: ["an-g-vazio", "an-g-dado-aberto"],
  },
  {
    id: "an-g-diferenca-das-diferencas",
    term: "Diferença das diferenças",
    definition:
      "Quanto mudou onde houve a ação, menos quanto mudou num grupo parecido sem ela. Só vale se os dois andavam em paralelo antes.",
    topicIds: ["an-quando-nao-da-para-sortear"],
    seeAlso: ["an-g-grupo-de-comparacao"],
  },
  {
    id: "an-g-dimensao",
    term: "Dimensão",
    definition:
      "No painel, tabela que descreve, como casas ou sócios, usada para filtrar e agrupar os acontecimentos.",
    topicIds: ["an-modelo-do-painel"],
    seeAlso: ["an-g-fato", "an-g-modelo-estrela"],
  },
  {
    id: "an-g-razao-de-amostra",
    term: "Divisão desbalanceada",
    expansion: "sample ratio mismatch",
    definition:
      "Grupos com tamanhos mais diferentes do que o sorteio explica. Indica defeito, e o resultado não se lê.",
    topicIds: ["an-sorteio-e-grupos", "an-ler-o-resultado"],
    seeAlso: ["an-g-sorteio", "an-g-teste-aa"],
  },
  {
    id: "an-g-duplicata",
    term: "Duplicata",
    definition:
      "Linha que registra de novo um fato já contado. Duas linhas iguais também podem ser dois fatos, e só a regra de identidade decide.",
    topicIds: ["an-registro-repetido"],
    seeAlso: ["an-g-chave-de-igualdade"],
  },
  {
    id: "an-g-mistura",
    term: "Efeito de mistura",
    expansion: "efeito de composição",
    definition:
      "Mudança no total causada pelo peso de cada grupo ter mudado, sem que o número dentro deles mude.",
    topicIds: ["an-abrir-o-numero", "an-media-que-inverte"],
    seeAlso: ["an-g-paradoxo-de-simpson", "an-g-media-ponderada"],
  },
  {
    id: "an-g-encarregado",
    term: "Encarregado",
    definition:
      "Pessoa que a organização indica para tratar de dados pessoais e receber pedidos de quem é dono deles.",
    topicIds: ["an-lei-na-analise"],
    seeAlso: ["an-g-controlador"],
  },
  {
    id: "an-g-estacao",
    term: "Estação",
    expansion: "sazonalidade",
    definition:
      "O que se repete na mesma época de cada ano. Comparar dezembro com dezembro tira esse efeito da conta.",
    topicIds: ["an-tendencia-e-estacao"],
    seeAlso: ["an-g-tendencia", "an-g-media-movel"],
  },
  {
    id: "an-g-with",
    term: "Etapa nomeada",
    definition: "Passo de uma consulta introduzido por `WITH`, que se roda e confere sozinho.",
    topicIds: ["an-regra-num-lugar-so"],
    seeAlso: ["an-g-visao"],
  },
  {
    id: "an-g-evento",
    term: "Evento",
    definition:
      "Um acontecimento registrado com quem, o quê, quando e onde, como uma reserva gravada.",
    topicIds: ["an-evento-e-plano-de-medicao"],
    seeAlso: ["an-g-plano-de-medicao", "an-g-funil"],
  },
  {
    id: "an-g-faixa-normal",
    term: "Faixa normal",
    definition:
      "Limites tirados da própria série, dentro dos quais o número oscila sem que algo tenha mudado. Não é a meta.",
    topicIds: ["an-meta-e-faixa-normal"],
    seeAlso: ["an-g-meta", "an-g-ruido"],
  },
  {
    id: "an-g-ficha-do-indicador",
    term: "Ficha do indicador",
    definition:
      "Uma página com nome, conta, quem entra e quem fica de fora, fonte, dono, o que o número não mede e a versão.",
    topicIds: ["an-ficha-do-indicador"],
    seeAlso: ["an-g-indicador", "an-g-contra-indicador"],
  },
  {
    id: "an-g-filtro",
    term: "Filtro",
    definition:
      "Escolha das linhas que entram na conta. Um filtro esquecido ou escondido muda o número sem mudar o título.",
    topicIds: ["an-tabela-dinamica", "an-painel-de-uma-reuniao"],
    seeAlso: ["an-g-tabela-dinamica", "an-g-where"],
  },
  {
    id: "an-g-finalidade",
    term: "Finalidade",
    definition:
      "O para quê de um uso de dado pessoal, escrito antes. Reaproveitar a cópia para outra coisa incompatível esbarra nela.",
    topicIds: ["an-lei-na-analise"],
    seeAlso: ["an-g-controlador", "an-g-minimizacao"],
  },
  {
    id: "an-g-formula",
    term: "Fórmula",
    definition:
      "Conta escrita numa célula, começando por `=`, que usa endereços e se refaz quando eles mudam.",
    topicIds: ["an-planilha-que-calcula"],
    seeAlso: ["an-g-celula", "an-g-funcao", "an-g-referencia-absoluta"],
  },
  {
    id: "an-g-janela",
    term: "Função de janela",
    definition:
      "Cálculo que olha várias linhas e devolve um valor em cada uma, sem agrupar. Serve para parte do total e acumulado.",
    topicIds: ["an-participacao-e-acumulado"],
    seeAlso: ["an-g-lag", "an-g-acumulado"],
  },
  {
    id: "an-g-funcao",
    term: "Função de planilha",
    definition:
      "Conta pronta com nome, como `SOMA` ou `CONT.SE`. O nome muda com o idioma e, às vezes, com o programa.",
    topicIds: ["an-planilha-que-calcula", "an-conta-com-condicao"],
    seeAlso: ["an-g-argumento", "an-g-formula"],
  },
  {
    id: "an-g-funil",
    term: "Funil",
    definition:
      "Passos escolhidos e a contagem de pessoas que alcançam cada um. O resultado depende de exigir ordem e prazo.",
    topicIds: ["an-funil"],
    seeAlso: ["an-g-evento", "an-g-taxa"],
  },
  {
    id: "an-g-grafico-de-caixa",
    term: "Gráfico de caixa",
    expansion: "boxplot",
    definition:
      "Desenho que mostra mediana, quartis e pontos afastados. Compara grupos bem e esconde quando há dois picos.",
    topicIds: ["an-espalhamento"],
    seeAlso: ["an-g-quartil", "an-g-histograma"],
  },
  {
    id: "an-g-grafico-de-dispersao",
    term: "Gráfico de dispersão",
    definition:
      "Um ponto por caso, com uma medida em cada eixo. Mostra forma, grupos e pontos soltos antes de qualquer coeficiente.",
    topicIds: ["an-duas-medidas-juntas"],
    seeAlso: ["an-g-correlacao"],
  },
  {
    id: "an-g-grao",
    term: "Grão",
    definition:
      "O que uma linha representa. Juntar tabelas de grãos diferentes sem resumir antes multiplica valores.",
    topicIds: ["an-modelo-do-painel", "an-ler-uma-tabela"],
    seeAlso: ["an-g-fato", "an-g-juncao-a-esquerda"],
  },
  {
    id: "an-g-group-by",
    term: "GROUP BY",
    definition:
      "Parte da consulta SQL que junta as linhas de mesmo valor antes de contar ou somar.",
    topicIds: ["an-da-dinamica-ao-sql"],
    seeAlso: ["an-g-tabela-dinamica", "an-g-having", "an-g-where"],
  },
  {
    id: "an-g-grupo-de-comparacao",
    term: "Grupo de comparação",
    definition:
      "Quem vive o mesmo período e não recebeu a mudança. Quanto mais parecido antes, mais vale a diferença depois.",
    topicIds: ["an-quando-nao-da-para-sortear", "an-causa-sem-pressa"],
    seeAlso: ["an-g-grupo-de-controle", "an-g-diferenca-das-diferencas"],
  },
  {
    id: "an-g-grupo-de-controle",
    term: "Grupo de controle",
    definition: "O grupo que o sorteio deixou sem a mudança. É com ele que se compara o outro.",
    topicIds: ["an-hipotese-e-desenho", "an-sorteio-e-grupos"],
    seeAlso: ["an-g-sorteio", "an-g-grupo-de-comparacao"],
  },
  {
    id: "an-g-having",
    term: "HAVING",
    definition: "Filtro aplicado sobre o grupo já resumido, como “só casas com três ou mais”.",
    topicIds: ["an-da-dinamica-ao-sql"],
    seeAlso: ["an-g-where", "an-g-group-by"],
  },
  {
    id: "an-g-hipotese",
    term: "Hipótese",
    definition:
      "Afirmação sobre o que causa o quê, escrita de modo que um resultado possa desmenti-la.",
    topicIds: ["an-hipotese-e-desenho", "an-o-numero-caiu-ontem"],
    seeAlso: ["an-g-plano-de-experimento"],
  },
  {
    id: "an-g-histograma",
    term: "Histograma",
    definition:
      "Desenho de quantos casos caem em cada faixa de valor. A largura da faixa muda a figura.",
    topicIds: ["an-espalhamento"],
    seeAlso: ["an-g-grafico-de-caixa", "an-g-cauda"],
  },
  {
    id: "an-g-indicador",
    term: "Indicador",
    definition:
      "Número acompanhado no tempo para uma decisão, com definição fixa e alguém que responde por ela.",
    topicIds: ["an-ficha-do-indicador"],
    seeAlso: ["an-g-metrica", "an-g-ficha-do-indicador", "an-g-meta"],
  },
  {
    id: "an-g-indice-de-precos",
    term: "Índice de preços",
    definition:
      "Régua que mostra quanto um conjunto de preços variou desde uma data. O IPCA é o do consumidor.",
    topicIds: ["an-dinheiro-de-anos-diferentes"],
    seeAlso: ["an-g-valor-real"],
  },
  {
    id: "an-g-intervalo-de-celulas",
    term: "Intervalo de células",
    definition: "Bloco de células escrito pelos dois cantos, como `B2:B9`.",
    topicIds: ["an-planilha-que-calcula"],
    seeAlso: ["an-g-celula"],
  },
  {
    id: "an-g-intervalo-de-confianca",
    term: "Intervalo de confiança",
    definition:
      "Faixa construída para mostrar o balanço do sorteio em torno do número. O nível de 95% fala do método, e não desta faixa em particular.",
    topicIds: ["an-intervalo"],
    seeAlso: ["an-g-wilson", "an-g-reamostragem", "an-g-amostra"],
  },
  {
    id: "an-g-wilson",
    term: "Intervalo de Wilson",
    definition:
      "Fórmula de intervalo para uma taxa que se comporta melhor com pouca gente e perto de zero.",
    topicIds: ["an-intervalo"],
    seeAlso: ["an-g-intervalo-de-confianca"],
  },
  {
    id: "an-g-juncao-a-esquerda",
    term: "Junção à esquerda",
    expansion: "left join",
    definition:
      "Junta duas tabelas mantendo todas as linhas da primeira, mesmo sem par. É como se enxerga quem nunca apareceu.",
    topicIds: ["an-quem-ficou-de-fora", "an-agrupar-e-juntar-em-pandas"],
    seeAlso: ["an-g-chave", "an-g-grao"],
  },
  {
    id: "an-g-kernel",
    term: "Kernel",
    definition:
      "O processo que executa o caderno e guarda as variáveis. Reiniciá-lo apaga a memória e revela dependência de ordem.",
    topicIds: ["an-caderno-que-roda-de-novo"],
    seeAlso: ["an-g-caderno"],
  },
  {
    id: "an-g-lag",
    term: "LAG",
    definition:
      "Recurso de SQL que traz o valor da linha anterior na ordem pedida. Se faltar um mês, a anterior não é o mês anterior.",
    topicIds: ["an-comparar-periodos"],
    seeAlso: ["an-g-janela", "an-g-mes-parcial"],
  },
  {
    id: "an-g-licenca",
    term: "Licença de dado",
    definition:
      "Condições para usar, mudar e repassar um conjunto. Vale a da página do conjunto, e não a do rodapé do site.",
    topicIds: ["an-dados-abertos", "an-portfolio-de-analise"],
    seeAlso: ["an-g-odbl", "an-g-dado-aberto"],
  },
  {
    id: "an-g-margem",
    term: "Margem por sócio",
    expansion: "margem de contribuição",
    definition: "O que um sócio paga menos o que só se gasta porque ele existe.",
    topicIds: ["an-dinheiro-por-cliente"],
    seeAlso: ["an-g-coorte", "an-g-retencao"],
  },
  {
    id: "an-g-media",
    term: "Média",
    definition:
      "Total dividido pela quantidade. Serve quando o total importa e é puxada por valores extremos.",
    topicIds: ["an-valor-tipico"],
    seeAlso: ["an-g-mediana", "an-g-moda", "an-g-media-ponderada"],
  },
  {
    id: "an-g-media-movel",
    term: "Média móvel",
    definition:
      "Média dos últimos períodos, recalculada a cada ponto. Com doze meses, a estação se cancela e sobra a direção.",
    topicIds: ["an-tendencia-e-estacao", "an-datas-e-periodos-em-pandas"],
    seeAlso: ["an-g-tendencia", "an-g-estacao"],
  },
  {
    id: "an-g-media-ponderada",
    term: "Média ponderada",
    definition:
      "Média em que cada valor pesa conforme o que representa. O peso escolhido precisa ser dito.",
    topicIds: ["an-valor-tipico", "an-media-que-inverte"],
    seeAlso: ["an-g-media", "an-g-paradoxo-de-simpson", "an-g-peso"],
  },
  {
    id: "an-g-mediana",
    term: "Mediana",
    definition:
      "O valor do meio da lista em ordem: metade fica até ele. Quase não se mexe com um caso extremo.",
    topicIds: ["an-valor-tipico"],
    seeAlso: ["an-g-media", "an-g-quartil", "an-g-percentil"],
  },
  {
    id: "an-g-medida",
    term: "Medida calculada",
    definition:
      "No painel, conta feita na hora sobre as linhas que o filtro deixou, como uma taxa. Não se guarda linha a linha.",
    topicIds: ["an-modelo-do-painel"],
    seeAlso: ["an-g-fato", "an-g-taxa"],
  },
  {
    id: "an-g-menor-diferenca",
    term: "Menor diferença que vale",
    definition:
      "A menor mudança que justificaria o trabalho ou o custo da ação. Sai do benefício, e não do que se espera encontrar.",
    topicIds: ["an-hipotese-e-desenho", "an-ler-o-resultado"],
    seeAlso: ["an-g-tamanho-do-efeito", "an-g-poder"],
  },
  {
    id: "an-g-meta",
    term: "Meta",
    definition:
      "O nível que se quer alcançar, com a origem registrada. Fica numa linha separada da faixa normal.",
    topicIds: ["an-meta-e-faixa-normal"],
    seeAlso: ["an-g-faixa-normal", "an-g-indicador"],
  },
  {
    id: "an-g-metrica",
    term: "Métrica",
    definition:
      "Qualquer quantidade que se calcula sobre os registros. Vira indicador quando alguém a acompanha para decidir.",
    topicIds: ["an-ficha-do-indicador"],
    seeAlso: ["an-g-indicador"],
  },
  {
    id: "an-g-minimizacao",
    term: "Minimização",
    definition:
      "Levar só as colunas e linhas que a finalidade pede. Menos cópia, menos a proteger e a apagar.",
    topicIds: ["an-lei-na-analise"],
    seeAlso: ["an-g-finalidade", "an-g-dado-pessoal"],
  },
  {
    id: "an-g-moda",
    term: "Moda",
    definition:
      "O valor que mais aparece. Para categorias é o resumo que faz sentido, e não quer dizer maioria.",
    topicIds: ["an-valor-tipico"],
    seeAlso: ["an-g-media", "an-g-mediana"],
  },
  {
    id: "an-g-modelo-estrela",
    term: "Modelo em estrela",
    definition:
      "Desenho com tabelas de acontecimentos no meio e cadastros em volta, ligados de um para muitos.",
    topicIds: ["an-modelo-do-painel"],
    seeAlso: ["an-g-fato", "an-g-dimensao", "an-g-calendario"],
  },
  {
    id: "an-g-null",
    term: "NULL",
    definition:
      "Ausência de valor no banco. Não é zero nem texto vazio, e comparação com ele não dá verdadeiro.",
    topicIds: ["an-fracao-em-sql", "an-perfil-da-tabela"],
    seeAlso: ["an-g-vazio"],
  },
  {
    id: "an-g-protecao",
    term: "Número de proteção",
    expansion: "guardrail",
    definition: "Medida que não pode piorar durante um teste, com limite fixado antes.",
    topicIds: ["an-hipotese-e-desenho", "an-ler-o-resultado"],
    seeAlso: ["an-g-contra-indicador", "an-g-plano-de-experimento"],
  },
  {
    id: "an-g-odbl",
    term: "ODbL",
    expansion: "Open Database License",
    definition:
      "Licença de banco de dados que permite usar e adaptar, pede aviso com a origem até no gráfico e mantém a mesma licença na base derivada.",
    topicIds: ["an-dados-abertos"],
    seeAlso: ["an-g-licenca"],
  },
  {
    id: "an-g-painel",
    term: "Painel",
    expansion: "dashboard",
    definition:
      "Tela com poucos números que servem a uma reunião ou decisão recorrente, com dono e data do dado.",
    topicIds: ["an-painel-de-uma-reuniao", "an-painel-no-ar"],
    seeAlso: ["an-g-indicador", "an-g-filtro"],
  },
  {
    id: "an-g-paradoxo-de-simpson",
    term: "Paradoxo de Simpson",
    definition:
      "Caso em que cada grupo vai numa direção e o total vai na outra, porque o peso dos grupos mudou.",
    topicIds: ["an-media-que-inverte"],
    seeAlso: ["an-g-mistura", "an-g-media-ponderada"],
  },
  {
    id: "an-g-participacao",
    term: "Participação",
    definition: "Quanto uma parte representa do total. Sobe sozinha quando o total cai.",
    topicIds: ["an-participacao-e-acumulado"],
    seeAlso: ["an-g-acumulado", "an-g-taxa"],
  },
  {
    id: "an-g-percentil",
    term: "Percentil",
    definition:
      "Valor abaixo do qual está uma dada parte dos casos. O percentil 90 serve para prometer prazo.",
    topicIds: ["an-espalhamento"],
    seeAlso: ["an-g-quartil", "an-g-mediana"],
  },
  {
    id: "an-g-pergunta-analitica",
    term: "Pergunta que se responde",
    definition:
      "Frase com medida, grupo, período e comparação, que um registro pode confirmar ou negar.",
    topicIds: ["an-pergunta-que-se-responde"],
    seeAlso: ["an-g-queixa", "an-g-dado"],
  },
  {
    id: "an-g-mes-parcial",
    term: "Período incompleto",
    definition:
      "Mês ou semana que ainda não acabou nos dados. Posto ao lado de um completo, parece queda.",
    topicIds: ["an-comparar-periodos", "an-retencao-por-turma"],
    seeAlso: ["an-g-data-de-corte", "an-g-estacao"],
  },
  {
    id: "an-g-peso",
    term: "Peso de amostra",
    definition:
      "Multiplicador que devolve a cada grupo o tamanho que tem no todo, quando responderam em proporções diferentes.",
    topicIds: ["an-amostra-e-ausentes"],
    seeAlso: ["an-g-amostra-estratificada", "an-g-vies"],
  },
  {
    id: "an-g-piloto",
    term: "Piloto",
    definition:
      "Aplicação de teste a poucas pessoas para achar pergunta confusa. Não estima percentual nenhum.",
    topicIds: ["an-ouvir-com-questionario"],
    seeAlso: ["an-g-vies"],
  },
  {
    id: "an-g-plano-de-medicao",
    term: "Plano de medição",
    definition:
      "Tabela dos eventos a registrar: quando disparam, com que detalhes, que pergunta respondem e por quanto tempo ficam.",
    topicIds: ["an-evento-e-plano-de-medicao"],
    seeAlso: ["an-g-evento", "an-g-minimizacao"],
  },
  {
    id: "an-g-plano-de-experimento",
    term: "Plano do experimento",
    definition:
      "Documento datado antes do primeiro envio, com hipótese, público, número que decide, proteções, tamanho e a regra de decisão.",
    topicIds: ["an-hipotese-e-desenho"],
    seeAlso: ["an-g-hipotese", "an-g-regra-de-decisao"],
  },
  {
    id: "an-g-poder",
    term: "Poder",
    definition:
      "Chance de o teste enxergar uma diferença quando ela existe no tamanho previsto. Pouca gente dá pouco poder.",
    topicIds: ["an-tamanho-e-prazo"],
    seeAlso: ["an-g-alfa", "an-g-menor-diferenca"],
  },
  {
    id: "an-g-ponto-percentual",
    term: "Ponto percentual",
    definition:
      "Unidade da diferença entre duas porcentagens. De 5% para 7,5% são 2,5 pontos, e um crescimento de 50%.",
    topicIds: ["an-porcentagem-sem-tropeco"],
    seeAlso: ["an-g-variacao-relativa", "an-g-base-da-porcentagem"],
  },
  {
    id: "an-g-populacao",
    term: "População",
    definition: "Todos sobre quem se quer saber. Costuma ser maior que a lista de onde se sorteia.",
    topicIds: ["an-amostra-e-ausentes"],
    seeAlso: ["an-g-amostra"],
  },
  {
    id: "an-g-quartil",
    term: "Quartil",
    definition:
      "Cortes que dividem a lista ordenada em quatro partes. Entre o primeiro e o terceiro está a metade central.",
    topicIds: ["an-espalhamento", "an-valor-estranho"],
    seeAlso: ["an-g-percentil", "an-g-mediana", "an-g-grafico-de-caixa"],
  },
  {
    id: "an-g-quebra-de-serie",
    term: "Quebra de série",
    definition:
      "Ponto em que o que se mede mudou, por regra, sistema ou abrangência. O degrau não é comportamento.",
    topicIds: ["an-tendencia-e-estacao", "an-dados-abertos"],
    seeAlso: ["an-g-tendencia"],
  },
  {
    id: "an-g-queixa",
    term: "Queixa",
    definition:
      "O incômodo dito por alguém, sem medida nem período. É o ponto de partida, e não a pergunta.",
    topicIds: ["an-pergunta-que-se-responde", "an-receber-um-pedido"],
    seeAlso: ["an-g-pergunta-analitica"],
  },
  {
    id: "an-g-reamostragem",
    term: "Reamostragem",
    expansion: "bootstrap",
    definition:
      "Sortear com reposição, muitas vezes, os próprios valores para ver quanto o resumo balança.",
    topicIds: ["an-intervalo"],
    seeAlso: ["an-g-intervalo-de-confianca", "an-g-semente"],
  },
  {
    id: "an-g-referencia-absoluta",
    term: "Referência presa",
    definition: "Endereço com `$` que não anda quando a fórmula é arrastada.",
    topicIds: ["an-planilha-que-calcula"],
    seeAlso: ["an-g-formula", "an-g-referencia-relativa"],
  },
  {
    id: "an-g-referencia-relativa",
    term: "Referência relativa",
    definition: "Endereço que a fórmula guarda como posição vizinha e ajusta ao ser copiada.",
    topicIds: ["an-planilha-que-calcula"],
    seeAlso: ["an-g-referencia-absoluta"],
  },
  {
    id: "an-g-registro",
    term: "Registro",
    definition: "Cada linha anotada sobre um fato, com o que se soube na hora.",
    topicIds: ["an-ler-uma-tabela", "an-o-que-faz-quem-analisa"],
    seeAlso: ["an-g-dado", "an-g-grao"],
  },
  {
    id: "an-g-regra-de-decisao",
    term: "Regra de decisão",
    definition: "O que se fará para cada resultado possível, combinado antes de vê-lo.",
    topicIds: ["an-hipotese-e-desenho", "an-da-analise-a-recomendacao"],
    seeAlso: ["an-g-plano-de-experimento", "an-g-menor-diferenca"],
  },
  {
    id: "an-g-retencao",
    term: "Retenção",
    definition:
      "Parte de um grupo que volta a usar depois de um tempo. Voltar naquele mês e voltar em algum momento são contas diferentes.",
    topicIds: ["an-retencao-por-turma"],
    seeAlso: ["an-g-coorte", "an-g-usuario-ativo"],
  },
  {
    id: "an-g-rfv",
    term: "RFV",
    definition:
      "Recência, frequência e valor: três perguntas sobre comportamento usadas para separar grupos com ações diferentes.",
    topicIds: ["an-segmentar-sem-rotular"],
    seeAlso: ["an-g-segmento"],
  },
  {
    id: "an-g-ruido",
    term: "Ruído",
    expansion: "variação comum",
    definition: "A oscilação que o número tem sem que nada tenha mudado.",
    topicIds: ["an-meta-e-faixa-normal", "an-acaso-simulado"],
    seeAlso: ["an-g-faixa-normal", "an-g-volta-a-media"],
  },
  {
    id: "an-g-segmento",
    term: "Segmento",
    definition:
      "Grupo formado por uma regra dita em voz alta, que recebe uma ação própria. Muda com o tempo.",
    topicIds: ["an-segmentar-sem-rotular"],
    seeAlso: ["an-g-rfv", "an-g-coorte"],
  },
  {
    id: "an-g-semente",
    term: "Semente",
    expansion: "seed",
    definition:
      "Número que fixa a sequência sorteada. Com o mesmo código e a mesma versão, o sorteio se repete.",
    topicIds: ["an-acaso-simulado", "an-caderno-que-roda-de-novo"],
    seeAlso: ["an-g-simulacao", "an-g-sorteio"],
  },
  {
    id: "an-g-separador",
    term: "Separador de campo",
    definition:
      "Caractere que divide as colunas num arquivo de texto, como vírgula, ponto e vírgula ou tabulação.",
    topicIds: ["an-abrir-arquivo-de-fora"],
    seeAlso: ["an-g-csv"],
  },
  {
    id: "an-g-simulacao",
    term: "Simulação",
    definition:
      "Repetir por programa um mundo com regras conhecidas para ver o que o acaso produz nele. O resultado vale sob essas regras.",
    topicIds: ["an-acaso-simulado", "an-tamanho-e-prazo"],
    seeAlso: ["an-g-semente", "an-g-poder"],
  },
  {
    id: "an-g-usuario-ativo",
    term: "Sócio ativo",
    definition:
      "Quem fez, numa janela de tempo, a ação que se escolheu contar. O total é da definição tanto quanto da rede.",
    topicIds: ["an-quem-e-ativo"],
    seeAlso: ["an-g-retencao", "an-g-indicador"],
  },
  {
    id: "an-g-soma-de-verificacao",
    term: "Soma de verificação",
    definition:
      "Código calculado a partir do arquivo, que muda se um único byte mudar. Prova que é o mesmo arquivo de antes.",
    topicIds: ["an-dados-abertos"],
    seeAlso: ["an-g-original"],
  },
  {
    id: "an-g-sorteio",
    term: "Sorteio",
    definition:
      "Deixar o acaso decidir quem recebe a mudança, para os grupos não diferirem por escolha de ninguém.",
    topicIds: ["an-sorteio-e-grupos"],
    seeAlso: ["an-g-unidade-de-sorteio", "an-g-grupo-de-controle"],
  },
  {
    id: "an-g-supressao",
    term: "Supressão de célula",
    definition:
      "Esconder contagem pequena numa tabela publicada. Com totais à mostra, o valor pode voltar por subtração.",
    topicIds: ["an-grupo-pequeno"],
    seeAlso: ["an-g-anonimizacao"],
  },
  {
    id: "an-g-tabela-comprida",
    term: "Tabela comprida",
    definition: "Formato em que cada linha diz uma coisa só. Um mês novo é uma linha nova.",
    topicIds: ["an-ler-uma-tabela"],
    seeAlso: ["an-g-tabela-larga", "an-g-grao"],
  },
  {
    id: "an-g-fato",
    term: "Tabela de acontecimentos",
    definition:
      "No painel, a tabela que cresce a cada ocorrência, como empréstimos, com datas e chaves para os cadastros. Também chamada de fato.",
    topicIds: ["an-modelo-do-painel"],
    seeAlso: ["an-g-dimensao", "an-g-grao"],
  },
  {
    id: "an-g-calendario",
    term: "Tabela de calendário",
    definition:
      "Lista de todos os dias, sem buraco, com mês, semana e feriado. É o que faz o dia sem movimento aparecer com zero em vez de sumir.",
    topicIds: ["an-quem-ficou-de-fora", "an-modelo-do-painel"],
    seeAlso: ["an-g-modelo-estrela", "an-g-juncao-a-esquerda"],
  },
  {
    id: "an-g-descarte",
    term: "Tabela de descartes",
    definition:
      "Onde ficam as linhas retiradas, com o número original e o motivo, para alguém conferir ou desfazer.",
    topicIds: ["an-diario-de-limpeza", "an-registro-repetido"],
    seeAlso: ["an-g-diario-de-limpeza"],
  },
  {
    id: "an-g-equivalencia",
    term: "Tabela de equivalência",
    definition:
      "Lista que liga cada grafia encontrada a um nome oficial, com quem decidiu e quando. O dado original fica como veio.",
    topicIds: ["an-nome-de-cinco-jeitos"],
    seeAlso: ["an-g-diario-de-limpeza"],
  },
  {
    id: "an-g-tabela-dinamica",
    term: "Tabela dinâmica",
    definition:
      "Resumo montado pela planilha a partir de uma lista, escolhendo linhas, colunas, valores e filtro.",
    topicIds: ["an-tabela-dinamica", "an-da-dinamica-ao-sql"],
    seeAlso: ["an-g-filtro", "an-g-group-by"],
  },
  {
    id: "an-g-tabela-larga",
    term: "Tabela larga",
    definition:
      "Formato com uma coluna para cada mês ou categoria. Bom para ler, trabalhoso para contar.",
    topicIds: ["an-ler-uma-tabela"],
    seeAlso: ["an-g-tabela-comprida"],
  },
  {
    id: "an-g-tamanho-do-efeito",
    term: "Tamanho do efeito",
    definition:
      "De quanto é a diferença, em unidades que se entendem. Vem antes do valor-p no relato.",
    topicIds: ["an-diferenca-ou-sorte", "an-ler-o-resultado"],
    seeAlso: ["an-g-valor-p", "an-g-menor-diferenca"],
  },
  {
    id: "an-g-taxa",
    term: "Taxa",
    definition:
      "Quantos casos em cada tantos que poderiam ter acontecido. Vai acompanhada das duas contagens.",
    topicIds: ["an-fracao-em-sql", "an-comparar-tamanhos-diferentes"],
    seeAlso: ["an-g-denominador", "an-g-base-da-porcentagem"],
  },
  {
    id: "an-g-tendencia",
    term: "Tendência",
    definition: "Direção que a série segue ao longo de meses, tirada a repetição de cada ano.",
    topicIds: ["an-tendencia-e-estacao"],
    seeAlso: ["an-g-estacao", "an-g-media-movel"],
  },
  {
    id: "an-g-confusao",
    term: "Terceira causa",
    expansion: "variável de confusão",
    definition:
      "Coisa que influencia as duas medidas e faz parecer que uma causa a outra, como o tamanho da casa.",
    topicIds: ["an-causa-sem-pressa", "an-duas-medidas-juntas"],
    seeAlso: ["an-g-correlacao", "an-g-volta-a-media"],
  },
  {
    id: "an-g-teste-aa",
    term: "Teste A/A",
    expansion: "A/A",
    definition:
      "Ensaio com os dois grupos tratados igual, para flagrar defeito no sorteio ou na contagem.",
    topicIds: ["an-sorteio-e-grupos"],
    seeAlso: ["an-g-sorteio", "an-g-razao-de-amostra"],
  },
  {
    id: "an-g-tipo-de-coluna",
    term: "Tipo de coluna",
    definition:
      "O que os valores de uma coluna são (nome, código, categoria, quantidade ou dia) e, por isso, que conta faz sentido.",
    topicIds: ["an-ler-uma-tabela"],
    seeAlso: ["an-g-codigo"],
  },
  {
    id: "an-g-coorte",
    term: "Turma",
    expansion: "cohort",
    definition:
      "Grupo que começou no mesmo período, acompanhado mês a mês desde a entrada. Também chamada de coorte.",
    topicIds: ["an-retencao-por-turma"],
    seeAlso: ["an-g-retencao"],
  },
  {
    id: "an-g-unidade-de-sorteio",
    term: "Unidade do sorteio",
    definition:
      "Quem o acaso distribui entre os grupos, como sócio, casa ou dia. A conta do resultado usa a mesma unidade.",
    topicIds: ["an-sorteio-e-grupos"],
    seeAlso: ["an-g-sorteio"],
  },
  {
    id: "an-g-universo",
    term: "Universo da conta",
    definition:
      "O conjunto de casos que a pergunta inclui. Quem fica fora dele não aparece em cima nem embaixo.",
    topicIds: ["an-fracao-em-sql", "an-ficha-do-indicador"],
    seeAlso: ["an-g-denominador", "an-g-where"],
  },
  {
    id: "an-g-validacao",
    term: "Validação de dados",
    definition:
      "Regra que faz a célula aceitar só o que está previsto. Nem sempre barra o que é colado.",
    topicIds: ["an-planilha-que-outro-abre"],
    seeAlso: ["an-g-equivalencia"],
  },
  {
    id: "an-g-outlier",
    term: "Valor estranho",
    expansion: "outlier",
    definition:
      "Valor muito distante dos demais. Pode ser erro, caso raro ou o próprio assunto, e se investiga antes de tirar.",
    topicIds: ["an-valor-estranho"],
    seeAlso: ["an-g-quartil", "an-g-mediana"],
  },
  {
    id: "an-g-valor-real",
    term: "Valor real",
    definition:
      "Dinheiro trazido para os preços de um mesmo mês. O pago na época, sem ajuste, é o nominal.",
    topicIds: ["an-dinheiro-de-anos-diferentes"],
    seeAlso: ["an-g-indice-de-precos"],
  },
  {
    id: "an-g-valor-p",
    term: "Valor-p",
    definition:
      "Num modelo sem diferença, a chance de um resultado tão extremo quanto o visto ou mais. Não é a chance de ter sido sorte.",
    topicIds: ["an-diferenca-ou-sorte"],
    seeAlso: ["an-g-tamanho-do-efeito", "an-g-alfa", "an-g-intervalo-de-confianca"],
  },
  {
    id: "an-g-variacao-relativa",
    term: "Variação relativa",
    definition:
      "A diferença dividida pelo valor de partida. Depende da base, e por isso vai com os dois números.",
    topicIds: ["an-porcentagem-sem-tropeco"],
    seeAlso: ["an-g-ponto-percentual"],
  },
  {
    id: "an-g-vazio",
    term: "Vazio",
    definition:
      "Célula sem valor, que pode significar que não houve, que não se sabe ou que não se aplica.",
    topicIds: ["an-vazio-tem-motivo"],
    seeAlso: ["an-g-null"],
  },
  {
    id: "an-g-vies",
    term: "Viés",
    expansion: "bias",
    definition:
      "Erro que empurra o resultado sempre para o mesmo lado, como ouvir só quem ficou. Juntar mais gente do mesmo jeito não conserta.",
    topicIds: ["an-amostra-e-ausentes", "an-ouvir-com-questionario"],
    seeAlso: ["an-g-amostra", "an-g-peso"],
  },
  {
    id: "an-g-visao",
    term: "Visão",
    expansion: "view",
    definition: "Consulta guardada no banco com um nome, para a regra ficar num lugar só.",
    topicIds: ["an-regra-num-lugar-so"],
    seeAlso: ["an-g-with"],
  },
  {
    id: "an-g-volta-a-media",
    term: "Volta à média",
    expansion: "regressão à média",
    definition:
      "Quem foi escolhido por um valor extremo tende a marcar algo mais comum depois, sem que ninguém faça nada.",
    topicIds: ["an-causa-sem-pressa"],
    seeAlso: ["an-g-ruido", "an-g-grupo-de-comparacao"],
  },
  {
    id: "an-g-where",
    term: "WHERE",
    definition:
      "Filtro de linhas, aplicado antes de agrupar. Numa taxa, define quem fica embaixo da divisão.",
    topicIds: ["an-fracao-em-sql", "an-da-dinamica-ao-sql"],
    seeAlso: ["an-g-having", "an-g-denominador"],
  },
];
