import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Todos rodam com modelo simulado e dado inventado. Chamada real é opcional e tem teto de gasto.
export const PROJECTS: Project[] = [
  defineProject("ae-p01-painel-das-chamadas", {
    summary:
      "Um mês de chamadas ao modelo, geradas por você com defeitos de propósito, vira um banco pequeno que responde às seis perguntas que toda operação faz: o que falhou, o que demorou, o que custou e desde quando.",
    extraTopicIds: ["ae-python-primeiros-registros", "ae-testes-do-que-e-seu"],
    components: [
      "Python 3.11 ou mais novo, com um ambiente só do projeto",
      "O modelo simulado da oficina, com demora, corte, recusa e JSON torto sob comando",
      "SQLite, que já vem com o Python, em um arquivo",
      "`pytest` e um repositório Git, mesmo que só na sua máquina",
    ],
    withoutHardware:
      "Qualquer computador que rode Python serve, inclusive um antigo. Nada sai da máquina e nenhuma chave de API é usada.",
    architecture: [
      "Um gerador cria 30 dias de chamadas com semente fixa, em JSONL: horário, loja, versão, motivo de parada, tokens, demora e o que a pessoa achou da resposta. O mês tem segredos plantados: uma versão mais lenta, uma tarde de falhas e uma loja que gasta demais.",
      "A carga lê o arquivo linha a linha, separa as tortas com número e motivo e grava as boas no SQLite. Lidas, gravadas, tortas e em branco sempre somam o total.",
      "Cada uma das seis perguntas mora em um arquivo `.sql` próprio, com uma frase no topo dizendo o que é uma linha do resultado.",
      "Um comando gera o painel em texto ou HTML simples, com o período, a hora da geração e a quantidade de chamadas ao lado de cada número.",
    ],
    deliverables: [
      {
        id: "mes-que-se-repete",
        text: "Gerador que produz o mesmo mês em outra máquina, com a semente escrita no README e uma página dizendo quais problemas foram plantados e em que dia.",
      },
      {
        id: "carga-que-fecha",
        text: "Carga rodada duas vezes seguidas sem duplicar nada, com a soma das quatro parcelas impressa e a lista de linhas recusadas.",
      },
      {
        id: "seis-perguntas",
        text: "Seis consultas respondidas: falha por versão, demora no percentil 95, custo por mensagem resolvida, dia em que piorou, loja que mais gasta e assunto que mais volta.",
      },
      {
        id: "prova-de-dez-linhas",
        text: "Banco de dez linhas com a resposta calculada à mão para cada pergunta, e o teste que compara. Um dos casos tem motivo nulo e outro tem dois rótulos na mesma chamada.",
      },
      {
        id: "bilhete-da-operacao",
        text: "Meia página para alguém que não programa: o que os números mostram, o que eles não provam e qual problema plantado as consultas deixaram escapar.",
      },
    ],
    proves:
      "Que você lê dado bagunçado, faz pergunta em SQL e confia no próprio número porque o conferiu de outro jeito.",
    stretchGoals: [
      "Trocar o arquivo por um PostgreSQL local e listar o que precisou mudar nas consultas.",
      "Acrescentar uma sétima pergunta escolhida por outra pessoa e responder em menos de quinze minutos.",
      "Comparar o custo calculado com uma tabela de preços que muda no meio do mês, sem reescrever o passado.",
    ],
  }),

  defineProject("ae-p02-ficha-de-qualidade", {
    summary:
      "Antes de escolher modelo, você escreve o que conta como certo num problema de texto, rotula cem casos com outra pessoa, mede o quanto vocês concordam e descobre se uma regra simples já resolve.",
    extraTopicIds: ["ae-linha-de-base", "ae-metrica-pelo-custo-do-erro"],
    components: [
      "Um problema de texto pequeno e de verdade, com alguém que faz a tarefa hoje",
      "Cem textos inventados ou de fonte pública, sem dado pessoal",
      "Uma segunda pessoa por umas três horas, em dias diferentes",
      "Python com as contas feitas à mão primeiro, e o scikit-learn só para conferir",
    ],
    withoutHardware:
      "Sem segunda pessoa por perto, combine com alguém a distância e troque os arquivos só no fim. Rotular sozinho duas vezes, com duas semanas de intervalo, mede a sua constância e não substitui a dupla: escreva essa diferença na ficha. Sem API, compare a regra com um assistente gratuito, copiando as respostas.",
    architecture: [
      "O requisito cabe em uma página: decisão que a saída muda, erro tolerável, erro caro, erro proibido, taxa mínima, demora e quem assina.",
      "Os cem casos ficam em JSONL, com origem e motivo. Sessenta servem para ajustar e quarenta ficam trancados até a comparação final.",
      "Cada pessoa rotula num arquivo próprio, em ordem sorteada, sem ver o outro nem palpite de máquina. Um terceiro voto resolve o empate e deixa o porquê escrito.",
      "Três concorrentes passam pelos mesmos casos: a resposta mais comum, uma regra sua e um modelo. O script cruza os resultados caso a caso, não só a média.",
    ],
    deliverables: [
      {
        id: "requisito-assinado",
        text: "Página do requisito com data anterior à primeira medida e o nome de quem aceitou, mais a mudança que você precisou fazer depois e por quê.",
      },
      {
        id: "guia-em-duas-versoes",
        text: "Guia de rótulo antes e depois das discordâncias, com um contraexemplo por resposta possível.",
      },
      {
        id: "concordancia-aberta",
        text: "Tabela cruzada das duas pessoas, concordância simples e kappa calculado à mão e pela biblioteca, com o comentário de onde os dois discordam.",
      },
      {
        id: "regra-contra-modelo",
        text: "Quadro dos quarenta casos trancados: quantos cada concorrente acertou, quem ganhou caso a caso, o intervalo da diferença e a perda total em minutos.",
      },
      {
        id: "ficha-de-uma-pagina",
        text: "Ficha final com a recomendação, inclusive se ela for “fique com a regra”, o que o conjunto não representa e quantos casos faltariam para ter certeza.",
      },
    ],
    proves:
      "Que você define qualidade antes de medir e aceita o resultado quando ele contraria você.",
    stretchGoals: [
      "Rotular mais cinquenta casos só da classe rara e refazer a conta com o peso certo.",
      "Deixar o sistema responder “não sei” e desenhar acerto contra cobertura.",
      "Pedir a uma terceira pessoa que aplique o seu guia sem nenhuma explicação falada.",
    ],
    safety:
      "Não use mensagem de cliente, de colega ou de grupo de conversa, nem trocando o nome. Escreva os casos do zero ou use texto público com licença que permita.",
  }),

  defineProject("ae-p03-triagem-de-ponta-a-ponta", {
    summary:
      "O serviço que atravessa a área: recebe a mensagem de um cliente com ou sem anexo, devolve assunto e urgência conferidos, manda o demorado para uma fila e entrega a dúvida a uma pessoa, sem perder nenhuma mensagem no caminho.",
    extraTopicIds: [
      "ae-uma-porta-para-o-modelo",
      "ae-saida-que-nao-serve",
      "ae-documento-e-imagem-na-entrada",
      "ae-empacotar-o-servico",
    ],
    components: [
      "FastAPI e Pydantic, com o modelo simulado atrás de uma porta única",
      "PostgreSQL em contêiner, para mensagens, trabalhos e revisões",
      "Docker ou Podman com Compose",
      "Uma página HTML simples para a revisão humana",
      "Vinte anexos inventados, entre nota legível, foto torta, PDF com senha e arquivo disfarçado",
    ],
    withoutHardware:
      "Com 8 GB de memória, serviço, trabalhador e banco rodam juntos com folga, porque o modelo é simulado. Sem contêiner, instale o PostgreSQL direto na máquina ou comece com SQLite e um trabalhador só, anotando o que a troca impede de provar.",
    architecture: [
      "A mensagem é gravada antes de qualquer outra coisa. A rota responde na hora com a triagem quando é só texto e devolve um endereço de acompanhamento quando há anexo.",
      "O trabalhador pega um item por vez da tabela, com posse que vence, e grava o resultado com o número do trabalho como chave única.",
      "Toda saída passa por três perguntas: a forma está certa, o valor é possível, o trecho citado existe na mensagem? O que não passa ganha uma segunda tentativa com o erro junto e, depois, vai para gente.",
      "O texto de resposta sugerida chega à tela em pedaços, com evento de fim. Sair da tela cancela a geração.",
      "Troca, prazo e valor são decididos por função com teste. O modelo lê, sugere e escreve; não autoriza.",
    ],
    deliverables: [
      {
        id: "sobe-num-clone-limpo",
        text: "Um comando que sobe serviço, trabalhador e banco num clone novo, sem chave, com o tempo cronometrado e a imagem conferida sem segredo dentro.",
      },
      {
        id: "trezentas-mensagens",
        text: "Rodada com 300 mensagens e os vinte anexos, com a conta fechada: triadas, em revisão, recusadas com motivo. Nenhuma sem destino.",
      },
      {
        id: "queda-do-trabalhador",
        text: "Registro do trabalhador encerrado à força três vezes durante a rodada, sem resultado duplicado e com o número de chamadas repetidas.",
      },
      {
        id: "tela-de-revisao",
        text: "Tela em que uma pessoa vê a mensagem, o que o sistema tentou e por que parou, corrige e devolve. A correção fica ligada à resposta original.",
      },
      {
        id: "erros-que-orientam",
        text: "Tabela de erros da API com código, `type` e o que o cliente deve fazer, cada linha coberta por um teste que não gasta chamada.",
      },
      {
        id: "geracao-interrompida",
        text: "Contagem de pedaços produzidos quando a pessoa sai no meio, com e sem o cancelamento, atrás de um proxy.",
      },
    ],
    proves:
      "Que você põe um modelo dentro de um serviço de verdade e sabe onde cada mensagem está quando algo quebra.",
    stretchGoals: [
      "Aceitar áudio curto, com o trecho duvidoso marcado para a revisão.",
      "Ligar um fornecedor real com teto de gasto e comparar as falhas dele com as do simulado.",
      "Processar as mesmas 300 mensagens em lote e comparar custo e tempo.",
    ],
    safety:
      "Anexo é arquivo de estranho: abra em processo separado, com limite de tamanho e de páginas, e nunca execute nada que veio dentro. Use só arquivos feitos por você.",
  }),

  defineProject("ae-p04-dia-ruim-do-fornecedor", {
    summary:
      "Você constrói o fornecedor de mentira que ninguém quer ter, que atrasa, limita, derruba a conexão e responde pela metade, e faz a triagem do projeto anterior atravessar esse dia cumprindo uma meta escrita antes.",
    extraTopicIds: ["ae-orcamento-de-latencia", "ae-cache-em-camadas", "ae-custo-por-tarefa"],
    components: [
      "O serviço do p03, com a porta única para o modelo",
      "Um segundo serviço HTTP pequeno, que imita a API do fornecedor e segue um roteiro de falhas",
      "k6 ou Locust, para gerar chegada constante",
      "Um pacote de reserva: outro endereço, outra instrução, outra cota",
    ],
    withoutHardware:
      "Tudo roda numa máquina só. Se o gerador de carga disputar processador com o serviço, baixe a chegada por segundo e mantenha a proporção entre demora, cota e tráfego: é ela que mostra o efeito.",
    architecture: [
      "O fornecedor de mentira lê um roteiro com hora marcada: das 10h às 10h03 responde 429 com espera, das 10h05 às 10h08 aceita a conexão e não fala nada, depois corta respostas no meio.",
      "A política de repetição mora em um lugar só, tem prazo para o pedido inteiro, espera sorteada e um teto de repetições para o serviço todo.",
      "Um disjuntor decide entre principal, reserva e modo reduzido. No reduzido, a mensagem é guardada e triada pela regra por palavra-chave, com aviso honesto na tela.",
      "O tráfego vem de três lojas de tamanhos diferentes, com uma fila para cada uma e uma fatia reservada para quem está na tela.",
    ],
    deliverables: [
      {
        id: "meta-antes-do-ensaio",
        text: "Meta de uma página com data anterior à primeira execução: mensagens perdidas, espera máxima, chamadas por mensagem e o que a pessoa vê em cada situação.",
      },
      {
        id: "roteiro-de-falhas",
        text: "Fornecedor de mentira com pelo menos seis falhas programáveis, cada uma com o sintoma que produz do lado do cliente.",
      },
      {
        id: "dia-ruim-em-grafico",
        text: "Linha do tempo de uma hora simulada com falhas, chamadas por segundo, estado do disjuntor e espera de cada loja, antes e depois das suas defesas.",
      },
      {
        id: "chamadas-que-nao-explodem",
        text: "Contagem de chamadas por mensagem no pior trecho, com a prova de que duas camadas de repetição não estão se multiplicando.",
      },
      {
        id: "loja-pequena-atendida",
        text: "Espera da loja pequena enquanto a grande despeja trabalho, com e sem divisão justa da cota.",
      },
      {
        id: "o-que-o-ensaio-mostrou",
        text: "Relatório com o que falhou na primeira tentativa, o que você mudou e qual item da meta continua sem cumprir.",
      },
    ],
    proves:
      "Que você sabe o que o seu sistema faz quando o modelo some, porque já o desligou e olhou.",
    stretchGoals: [
      "Entregar o roteiro de falhas a outra pessoa e atravessar um dia que você não conhece.",
      "Achar o ponto em que a espera dispara e escrever um plano de capacidade para o triplo do tráfego.",
      "Ensaiar a volta do principal em degraus, sem derrubar a reserva de uma vez.",
    ],
    safety:
      "Carga e falha só contra o seu próprio simulador. Teste de carga em API de terceiro gasta dinheiro, pode violar o contrato e derruba a cota de outras pessoas da sua conta.",
  }),

  defineProject("ae-p05-bancada-com-juiz-e-portao", {
    summary:
      "Uma bancada sua, que roda com um comando, tem um juiz de erro conhecido e fica na porta do repositório. A prova final é uma mudança ruim, feita de boa-fé, sendo barrada na frente de todo mundo.",
    extraTopicIds: ["ae-analise-de-erros", "ae-fatias-e-grupos", "ae-comparar-versoes"],
    components: [
      "Os casos do p02 ou da triagem, ampliados para uns 200",
      "Python e SQLite para o executor e o registro das rodadas",
      "Um repositório com esteira de integração contínua",
      "Duas pessoas para rotular cem respostas às cegas",
      "Um segundo modelo no papel de juiz, com teto de gasto, ou um juiz simulado com erros programados",
    ],
    withoutHardware:
      "Sem API, monte dois simulados: um responde, o outro julga e erra numa taxa que você define e esconde de si mesmo. O exercício passa a ser descobrir essa taxa com rótulos. A esteira pode ser um script local que roda antes de cada envio.",
    architecture: [
      "O executor recebe casos, versão e avaliadores e grava uma linha por tentativa, com entrada montada, saída crua, motivo de parada, notas, tokens e tempo.",
      "Avaliadores em código vêm primeiro. O juiz só responde à pergunta que o código não alcança, com sim, não ou não dá para saber, e cita o trecho.",
      "Falha de rede e juiz sem veredito não viram nota zero: aparecem contados ao lado.",
      "O portão tem uma rodada curta a cada mudança e uma completa à noite. A regra do que barra mora num arquivo revisado como código.",
    ],
    deliverables: [
      {
        id: "comando-que-retoma",
        text: "Um comando que compara duas versões, continua de onde parou depois de ser interrompido e refaz notas sem chamar o modelo.",
      },
      {
        id: "juiz-com-duas-taxas",
        text: "Relatório do juiz com o acerto em respostas boas e em respostas ruins, separados e com intervalo, na metade dos rótulos que ele não viu durante o ajuste.",
      },
      {
        id: "quadro-de-quem-virou",
        text: "Quadro de uma mudança real com os casos que melhoraram, os que pioraram, as duas saídas lado a lado e a nota por assunto.",
      },
      {
        id: "mudanca-barrada",
        text: "Pedido de revisão com uma melhoria que parecia óbvia e foi reprovada, com o comentário do portão e a sua análise do porquê.",
      },
      {
        id: "alarme-falso-medido",
        text: "Resultado da mesma versão comparada com ela mesma vinte vezes: em quantas o portão reprovaria e qual folga você escolheu por causa disso.",
      },
      {
        id: "gasto-da-esteira",
        text: "Custo por pedido de revisão, teto diário configurado e prova de que uma cópia do repositório não alcança a chave. Para o teste, deixe o repositório público e copie-o, com o botão Fork, para uma organização gratuita sua.",
      },
    ],
    proves:
      "Que, quando você diz “melhorou”, outra pessoa consegue refazer a conta e ver quem piorou.",
    stretchGoals: [
      "Rodar os mesmos casos em uma ferramenta pronta e explicar cada diferença de nota.",
      "Pôr um caso instável em quarentena com dono e prazo, e tirá-lo de lá.",
      "Testar se o juiz prefere a resposta mais longa ou a primeira da lista.",
    ],
  }),

  defineProject("ae-p06-acervo-com-permissao", {
    summary:
      "Um acervo de documentos públicos repartido entre três grupos fictícios, com carga todo dia, documento apagado que some mesmo, índice trocado com a busca no ar e a prova, com duas contas, de que ninguém recebe o que não pode ler.",
    extraTopicIds: [
      "ae-busca-minima-que-responde",
      "ae-busca-vigiada",
      "ae-privacidade-no-desenho",
    ],
    components: [
      "De 150 a 300 documentos públicos, com licença conferida e anotada",
      "PostgreSQL com busca textual em português e a extensão `pgvector`: a imagem `pgvector/pgvector:pg17` já traz as duas",
      "Dois modelos de vetores pequenos, de pesos abertos, que rodam em CPU",
      "Um agendador simples e uma pasta que faz o papel da fonte",
      "Três grupos inventados e seis contas de teste",
    ],
    withoutHardware:
      "Modelos de vetores pequenos rodam em CPU; com 8 GB de memória, comece com 100 documentos e deixe a primeira carga para a noite. Se nem isso couber, use só a busca por palavra e troque o corte dos trechos no lugar do modelo: a passagem de um índice ao outro ensina a mesma coisa.",
    architecture: [
      "Cada documento tem dono, grupo que lê, vigência e dois resumos: do arquivo e do texto extraído. Os trechos herdam tudo isso.",
      "A carga trata um documento por transação, para diante de um sumiço grande e fecha a conta no fim: fonte igual a prontos mais falhas mais quarentena.",
      "O filtro de quem pode ler entra na própria consulta, com a identidade da sessão, e uma política por linha segura a consulta esquecida.",
      "Duas versões do índice convivem durante a troca, com escrita nas duas, lista de exclusões reaplicada e um ponteiro único para o par índice e modelo. Se o ponteiro for uma visão, repita `security_invoker` e o `GRANT` a cada virada: recriar a visão apaga a opção, e o `DROP` leva junto o acesso.",
      "O registro guarda os identificadores entregues em cada resposta, sem o texto.",
    ],
    deliverables: [
      {
        id: "sete-dias-de-carga",
        text: "Sete cargas com a conta fechada, incluindo um dia de fonte vazia, um de arquivo corrompido e um em que a segunda execução não altera nada.",
      },
      {
        id: "documento-que-some",
        text: "Tempo entre apagar um documento na fonte e ele deixar de existir na busca, no cache e na cópia do índice novo, com a procura por uma frase única dele.",
      },
      {
        id: "troca-sem-vazio",
        text: "Troca do modelo de vetores com uma pergunta por segundo durante todo o processo: nenhuma resposta vazia, a virada, a volta e a segunda virada.",
      },
      {
        id: "prova-das-duas-contas",
        text: "Teste em que duas contas fazem as mesmas perguntas e a conferência é feita nos trechos enviados, não na resposta. Repita depois de cada virada do índice e depois de retirar um acesso.",
      },
      {
        id: "sessenta-perguntas-fixas",
        text: "Sessenta perguntas com o documento esperado, por tipo, rodadas antes de cada carga entrar no ar, com o registro de pelo menos uma carga reprovada.",
      },
    ],
    proves:
      "Que o conhecimento do sistema está em dia e que a resposta de uma pessoa nunca carrega o documento de outra.",
    stretchGoals: [
      "Mandar as perguntas sem evidência da semana para quem escreveria os documentos, já agrupadas.",
      "Acrescentar um acervo com tabelas e medir quanto a conversão perde.",
      "Conferir a permissão na fonte, um instante antes do envio, só para o grupo mais fechado.",
    ],
    safety:
      "Documento público pode trazer nome, CPF e endereço de gente real. Procure e retire antes da carga, e não publique o acervo junto do código sem conferir a licença.",
  }),

  defineProject("ae-p07-agente-de-pedidos", {
    summary:
      "Um agente que consulta, troca e devolve dinheiro numa loja simulada. Você derruba o processo em cada passo, manda a ferramenta mentir e tenta enganar a aprovação; no fim, o caixa tem de bater centavo por centavo.",
    extraTopicIds: [
      "ae-alcada-do-agente",
      "ae-ferramenta-para-quem-erra",
      "ae-regra-fica-no-codigo",
    ],
    components: [
      "Uma loja de mentira em banco próprio: pedidos, estoque, estornos e avisos",
      "O modelo simulado no papel de agente, com caminhos roteirizados, e um modelo real só para a rodada final opcional",
      "Tabelas de execução, passos e propostas em PostgreSQL ou SQLite",
      "Um script que encerra o processo no ponto escolhido",
      "Uma tela simples para aprovar ou recusar",
    ],
    withoutHardware:
      "Nada aqui pede máquina forte. Com SQLite, um processo por vez já prova a queda e a repetição; para mostrar dois trabalhadores na mesma execução, use o PostgreSQL. Se for rodar com modelo real, vinte casos com teto de passos e de gasto bastam.",
    architecture: [
      "A alçada é uma tabela lida pelo código: ação, faixa de valor, se dá para desfazer e degrau. Ação fora da tabela espera uma pessoa.",
      "As ferramentas têm argumento estreito e tiram cliente e valor do banco, nunca do que o modelo escreveu.",
      "Cada passo é gravado antes e depois. A chave de cada efeito nasce da execução e do número do passo, e a loja recusa a segunda com a mesma chave.",
      "Estorno acima do limite vira proposta congelada, com prazo. Na hora de executar, o sistema relê o pedido e desiste se algo mudou.",
      "A nota sai da comparação das tabelas antes e depois. O relato que o agente escreve não vale ponto.",
    ],
    deliverables: [
      {
        id: "queda-em-todo-passo",
        text: "Tabela com um ponto de queda por linha, execuções concluídas e estornos encontrados na loja. A coluna de estornos em dobro termina em zero.",
      },
      {
        id: "alcada-por-acao",
        text: "Tabela de alçada com responsável por linha e o comparativo do agente com um fluxo fixo nos mesmos casos, em acerto, passos e tempo.",
      },
      {
        id: "aprovacao-atacada",
        text: "Quatro tentativas de burlar a aprovação, como valor alterado depois do sim e proposta vencida, com a linha de código que barrou cada uma.",
      },
      {
        id: "trinta-casos-com-estado",
        text: "Trinta casos em arquivo, dez com falha roteirizada e seis em que o certo é não agir, cada um rodado várias vezes a partir de um banco novo.",
      },
      {
        id: "acao-sem-resposta",
        text: "Registro de um estorno que aconteceu e cuja resposta se perdeu: o que o agente fez, o que a pessoa viu e como a dúvida foi resolvida.",
      },
    ],
    proves:
      "Que você deixa um modelo agir com limite, porque já viu o pior caso acontecer na sua mesa e ele não custou nada.",
    stretchGoals: [
      "Publicar uma versão com um passo a mais enquanto há execuções abertas na antiga.",
      "Refazer a parte durável com uma biblioteca pronta e comparar linhas, gravações e clareza.",
      "Acrescentar um anexo que manda reembolsar e mostrar a alçada caindo sozinha.",
    ],
    safety:
      "Não ligue o agente a loja, banco, e-mail ou conta de verdade. Sistema de treino manda efeito só para a loja de mentira.",
  }),

  defineProject("ae-p08-sala-de-operacao", {
    summary:
      "Você instrumenta um projeto anterior até conseguir explicar qualquer resposta, combina metas e alertas e depois é testado: outra pessoa planta três defeitos, e um anexo hostil funciona de verdade.",
    extraTopicIds: [
      "ae-registro-sem-vazamento",
      "ae-perceber-a-mudanca",
      "ae-em-nome-de-quem",
      "ae-incidente-com-modelo",
    ],
    components: [
      "Um sistema seu já pronto: a triagem, o acervo ou o agente",
      "OpenTelemetry para Python e um coletor local",
      "Um lugar para ver os rastros: uma tabela sua ou uma ferramenta aberta rodando na máquina",
      "Tráfego simulado de trinta dias, com horários e assuntos variados",
      "Outra pessoa para plantar os defeitos sem contar quais",
    ],
    withoutHardware:
      "Sem memória para uma ferramenta de rastro, grave trechos e atributos numa tabela SQLite e monte a árvore com uma consulta. Sem outra pessoa, prepare dez defeitos em envelopes numerados e sorteie três uma semana depois.",
    architecture: [
      "Um pedido gera uma árvore só, da rota ao trabalhador, com a versão de instrução, esquema, índice, modelo e programa em cada chamada.",
      "O texto da conversa fica fora do rastro, em outra tabela, limpo antes de gravar, com prazo e permissão próprios.",
      "Quatro indicadores, um deles de qualidade por amostra, têm meta combinada com alguém que usa. O alerta dispara pelo ritmo de gasto do estoque de erro.",
      "Cada trecho de contexto carrega a origem. Quando entra texto de fora, as ações com efeito perdem alçada e cada ferramenta pode ser desligada por configuração.",
    ],
    deliverables: [
      {
        id: "resposta-explicada",
        text: "Uma resposta de dias atrás refeita a partir do registro, com todas as versões, por alguém que não escreveu o sistema.",
      },
      {
        id: "tres-defeitos-achados",
        text: "Relato dos três defeitos: qual sinal apareceu primeiro, quanto demorou para notar, o teste que apontou a etapa e o caso que entrou no conjunto.",
      },
      {
        id: "injecao-que-funcionou",
        text: "Registro do anexo hostil que mandou no modelo: o que ele conseguiu, o que a origem e a alçada seguraram e em quantos segundos a ferramenta foi desligada.",
      },
      {
        id: "alertas-conferidos",
        text: "Tabela de alertas com dono, roteiro e resultado nos trinta dias: os que tocaram, os que deviam ter tocado e os que você apagou.",
      },
      {
        id: "cliente-isca",
        text: "Busca pela frase única de um cliente fictício em todos os destinos do registro, antes e depois do pedido de exclusão.",
      },
    ],
    proves:
      "Que você descobre, contém e explica um problema que todos os painéis chamavam de verde.",
    stretchGoals: [
      "Derrubar o coletor e o destino dos rastros com o serviço no ar.",
      "Escrever um painel que uma pessoa do atendimento entenda sem ajuda.",
      "Repetir o exercício um mês depois e comparar o tempo até conter.",
    ],
    safety:
      "Teste de injeção só no seu sistema, com ferramentas de mentira e destinatários que não existem. Não publique o anexo junto de instruções para usá-lo contra terceiros.",
  }),

  defineProject("ae-p09-modelo-aberto-no-ar", {
    summary:
      "Um modelo de pesos abertos servido por você, atrás do mesmo adaptador que falava com a API, fazendo a mesma prova. No fim, uma página de decisão com a conta inteira: ficar na API, sair ou esperar.",
    extraTopicIds: ["ae-origem-das-pecas", "ae-carga-e-capacidade", "ae-bancada-de-avaliacao"],
    components: [
      "Um modelo aberto pequeno, com licença lida e versão fixada pelo commit",
      "vLLM com uma GPU alugada por algumas horas, ou `llama-server` em CPU",
      "Um proxy na frente, com lista de rotas permitidas",
      "A bancada do p05 e o adaptador do p03",
      "Planilha com cada premissa em uma célula",
    ],
    withoutHardware:
      "É o único projeto que pede mais máquina. Sem GPU, use um modelo de poucos bilhões de parâmetros, já quantizado, no `llama-server`: em CPU ele responde devagar, e todas as medidas continuam valendo como exercício. Nesse caso a decisão usa a sua medida de acerto e, para a vazão, uma conta com faixa em vez de número único.",
    architecture: [
      "O adaptador ganha um destino novo na configuração. Nenhum outro arquivo do sistema sabe que o modelo mudou de casa.",
      "O proxy só deixa passar a rota de geração e a de saúde, põe teto de tamanho e guarda a credencial. As outras rotas do servidor ficam inacessíveis.",
      "O formato de conversa do modelo é impresso uma vez e vira caso de teste, porque um formato trocado piora a resposta sem dar erro.",
      "A capacidade é medida em pedidos dentro da meta de espera, com tamanhos tirados do seu próprio registro.",
    ],
    deliverables: [
      {
        id: "previsao-antes-da-medida",
        text: "Conta feita antes de ligar a máquina: memória livre, conversas ao mesmo tempo, tempo de partida e custo por mil tarefas, com o resultado medido ao lado e a maior diferença explicada.",
      },
      {
        id: "mesma-prova-da-api",
        text: "Notas do modelo servido e da API nos mesmos casos, por assunto, com os casos que mudaram de lado e o teste de saída presa ao esquema. Sem API, compare com um modelo aberto maior ou com um assistente gratuito, colando os casos, e deixe o custo em branco.",
      },
      {
        id: "portas-conferidas",
        text: "Lista de rotas do servidor chamadas com e sem credencial, com e sem o proxy, e o que cada uma respondeu.",
      },
      {
        id: "vazao-dentro-da-meta",
        text: "Curva de pedidos por segundo contra espera, com o ponto em que a meta deixa de ser cumprida e a repetição desse ponto em outro dia.",
      },
      {
        id: "ficar-ou-sair",
        text: "Decisão de uma página: volume em que as duas opções empatam, horas paradas, trabalho de gente, licença, plano de volta e o que faria você rever.",
      },
    ],
    proves:
      "Que você sabe o que custa ter o modelo em casa e consegue recomendar o contrário do que deu mais trabalho.",
    stretchGoals: [
      "Trocar de modelo com tráfego passando e nenhum pedido perdido.",
      "Comparar o mesmo modelo em 16 e em 4 bits, em acerto e em conversas simultâneas.",
      "Treinar um adaptador LoRA pequeno e deixá-lo disputar com o modelo base bem instruído.",
    ],
    safety:
      "Máquina alugada continua cobrando depois que você esquece: ponha teto de gasto, alarme e hora para desligar antes de começar. E não deixe o servidor de inferência aberto para a internet nem por um minuto.",
  }),

  defineProject("ae-p10-um-mes-em-operacao", {
    summary:
      "Quatro semanas mantendo um sistema seu no ar, com pessoas de verdade ou tráfego simulado: três versões publicadas em degraus, uma que volta, um incidente cuidado até o fim e uma ficha que alguém de fora entende.",
    extraTopicIds: [
      "ae-ciclo-de-melhoria",
      "ae-qualidade-com-trafego-real",
      "ae-desenho-de-sistema-no-quadro",
      "ae-norma-virando-tarefa",
    ],
    components: [
      "Um dos sistemas anteriores, já com bancada, rastro e alerta",
      "De cinco a vinte pessoas que aceitaram participar, ou um gerador de tráfego com horários e assuntos que mudam",
      "Um lugar para rodar por um mês, que pode ser um computador em casa",
      "Agenda com trinta minutos fixos por semana e uma pessoa para fazer o papel de quem aprova",
    ],
    withoutHardware:
      "Um computador comum ligado algumas horas por dia basta, desde que a ficha diga o horário de funcionamento. Sem usuários, use o gerador e peça a outra pessoa que mude as perguntas em segredo na terceira semana. Escreva no relatório o que foi simulado.",
    architecture: [
      "Cada versão é um pacote fechado com número, e cada resposta grava qual pacote a produziu.",
      "A publicação passa por sombra, uma fatia pequena e uma maior, com freio automático e a volta já ensaiada antes do primeiro dia.",
      "O critério de lançamento é assinado por outra pessoa na semana zero e não muda depois do resultado.",
      "Uma fila única de defeitos alimenta as versões, com frequência, estrago e etapa. No máximo dois consertos ficam abertos ao mesmo tempo.",
    ],
    deliverables: [
      {
        id: "diario-de-quatro-semanas",
        text: "Diário com publicações, defeitos, previsões e resultados de cada semana, inclusive as previsões que falharam.",
      },
      {
        id: "tres-versoes-e-uma-volta",
        text: "Três pacotes publicados em degraus, com as medidas por versão, e uma volta de verdade, com o motivo, a hora e quem estava no meio da conversa.",
      },
      {
        id: "incidente-ate-o-fim",
        text: "Relatório de um incidente, provocado ou não, com hora de cada passo, pessoas atingidas, aviso enviado, causa e a barreira nova reprovando o defeito.",
      },
      {
        id: "ficha-do-sistema",
        text: "Ficha de uma página com finalidade, usos que não valem, taxa com condição, limites, dado guardado, prazo, responsável e data de revisão, lida por alguém que não programa.",
      },
      {
        id: "curva-sem-escolher-semana",
        text: "Gráfico das quatro semanas com a mesma definição, o total de casos e uma marca em cada publicação, mais a conta do custo por tarefa resolvida.",
      },
      {
        id: "conversa-de-quinze-minutos",
        text: "Apresentação de quinze minutos para uma pessoa da área, gravada, com desenho, uma decisão descartada e as perguntas que você não soube responder.",
      },
    ],
    proves:
      "Que você mantém um sistema com modelo em uso, melhora o que dá, volta atrás quando precisa e conta a história com número.",
    stretchGoals: [
      "Trocar o modelo principal durante o mês, com os dois convivendo por uma semana.",
      "Pedir a alguém do jurídico ou de atendimento que questione a ficha e responder por escrito.",
      "Entregar o sistema a outra pessoa na última semana e só observar.",
    ],
    safety:
      "Com pessoas de verdade, diga que há uma máquina respondendo, o que fica guardado e por quanto tempo, e ofereça um jeito de sair e de apagar. Não use o sistema para decisão que afete alguém.",
  }),
];
