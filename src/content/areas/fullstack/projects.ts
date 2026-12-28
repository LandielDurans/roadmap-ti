import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("fs-p01-mural-do-predio", {
    summary:
      "Um mural de recados que alguém abre no próprio celular, escreve e vê publicado. Página, servidor e tabela, sem framework nenhum, para você enxergar cada passo do caminho de um clique e saber dizer onde ele parou quando falhar.",
    extraTopicIds: ["fs-caminho-de-um-clique", "fs-oficina-pronta"],
    components: [
      "Node.js 26, editor e Git, com a pasta do projeto registrada desde o primeiro dia",
      'Uma página HTML com formulário e lista, com o código dela num `<script type="module">`',
      "Servidor em `node:http` que entrega a página e responde aos pedidos",
      "SQLite, que já vem no Node, com uma tabela `recado`",
      "Um celular na mesma rede, seu ou de alguém de casa",
    ],
    withoutHardware:
      "Um computador comum basta, e nada é pago. Sem permissão para instalar, use o GitHub Codespaces dentro da cota gratuita, com a porta privada. Sem segundo aparelho, abra em outro navegador, em janela anônima, e registre que foi assim.",
    architecture: [
      "O navegador envia nome, apartamento e recado com `fetch`; o servidor confere, grava e responde; a página pede a lista de novo.",
      "A regra de conferência fica num arquivo próprio, sem conhecer pedido nem banco, para ser testada sozinha.",
      "Todo valor digitado entra no banco por parâmetro e aparece na tela por `textContent`.",
      "O programa cria a tabela ao iniciar; o arquivo do banco fica fora do Git.",
    ],
    deliverables: [
      {
        id: "caminho-desenhado",
        text: "Desenho dos passos de um recado, do toque à linha gravada, com o lugar de cada um, e a imagem da aba Rede mostrando o pedido correspondente.",
      },
      {
        id: "recado-que-sobrevive",
        text: "A lista antes e depois de encerrar e iniciar o programa, com os mesmos recados na mesma ordem.",
      },
      {
        id: "recusa-explicada",
        text: "Recado vazio e recado longo demais recusados com 422 e uma frase na tela, sem apagar o que foi digitado, e a contagem da tabela provando que nada entrou.",
      },
      {
        id: "texto-que-nao-vira-codigo",
        text: "Dois recados difíceis gravados e mostrados como texto: um com apóstrofo, outro com etiquetas HTML escritas pela pessoa.",
      },
      {
        id: "aberto-por-outra-pessoa",
        text: "Relato curto de outra pessoa usando do aparelho dela: o que ela tentou, onde parou e a mudança que você fez depois.",
      },
    ],
    proves:
      "Que você liga tela, servidor e tabela sem ajuda de framework e localiza em qual dos três um defeito está.",
    stretchGoals: [
      "Permitir apagar o próprio recado por alguns minutos, com o prazo conferido no servidor.",
      "Fazer o formulário funcionar também com o JavaScript desligado.",
      "Escrever um teste com `node:test` para cada recusa.",
    ],
    safety:
      "Ainda não há login: qualquer pessoa na mesma rede lê e escreve. Use recados inventados, não abra a porta para a internet e encerre o programa quando terminar.",
  }),

  defineProject("fs-p02-achados-e-perdidos", {
    summary:
      "Achados e perdidos do condomínio em que o combinado vem antes do código: primeiro o contrato, depois o servidor que o cumpre e a tela que usa um cliente gerado. No fim, o contrato muda, e a tela de ontem continua funcionando.",
    extraTopicIds: ["fs-tipos-nos-dois-lados", "fs-dado-que-viaja"],
    components: [
      "Documento OpenAPI com listar, registrar, marcar como devolvido e as recusas de cada operação",
      "Esquemas em Zod, de onde saem a conferência e os tipos",
      "Servidor em Node com TypeScript e um arquivo SQLite",
      "`openapi-typescript` e `openapi-fetch` para gerar o cliente da tela",
      "Um servidor simulado que responde com os exemplos do contrato",
    ],
    withoutHardware:
      "Tudo roda na sua máquina, com ferramentas gratuitas e sem conta em serviço nenhum. Os objetos perdidos são inventados.",
    architecture: [
      "O esquema é a origem: dele saem o tipo, a conferência do servidor e o formato descrito no documento.",
      "Toda recusa tem o mesmo corpo, `{ status, title, codigo, campos, pedido }`, com os códigos num catálogo que as duas pontas importam.",
      "A tela nunca escreve endereço à mão: chama o cliente gerado.",
      "Um comando gera tudo de novo e falha se o resultado for diferente do que está no repositório.",
    ],
    deliverables: [
      {
        id: "contrato-antes-do-codigo",
        text: "Contrato registrado no Git antes do primeiro commit do servidor, com pelo menos 200, 201, 404, 409 e 422 documentados e um exemplo de cada.",
      },
      {
        id: "tela-sobre-o-simulado",
        text: "Imagens da tela funcionando com o servidor simulado, inclusive nas recusas, antes de o verdadeiro existir.",
      },
      {
        id: "servidor-que-cumpre",
        text: "Teste que chama cada operação e confere código, formato da resposta e lista de todos os erros de um envio com três campos ruins.",
      },
      {
        id: "segunda-versao-convivendo",
        text: "Troca de nome de um campo em três publicações, com a tela da primeira versão guardada e funcionando contra o servidor da segunda.",
      },
      {
        id: "quebra-que-reprova",
        text: "Uma mudança que quebraria o contrato, feita de propósito num ramo, e a saída do comando que a barrou.",
      },
    ],
    proves:
      "Que você combina o que passa entre as pontas por escrito e muda esse combinado sem derrubar quem já usa.",
    stretchGoals: [
      "Anunciar a saída do campo antigo com `Deprecation` e `Sunset` e contar no registro quem ainda o usa.",
      "Escrever um segundo cliente em outra linguagem a partir do mesmo documento.",
      "Entregar o contrato a um colega e pedir que ele chame a API sem ver o código.",
    ],
  }),

  defineProject("fs-p03-banco-da-lavanderia", {
    summary:
      "O banco de uma lavanderia compartilhada, desenhado a partir de três telas e capaz de recusar sozinho dois moradores na mesma máquina e no mesmo horário. A peça central é um programa que dispara cinquenta reservas juntas e mostra que uma entrou.",
    extraTopicIds: ["fs-hora-fuso-e-dinheiro", "fs-tipo-que-sai-do-banco"],
    components: [
      "PostgreSQL 19 em contêiner, sem senha e com a porta presa em `127.0.0.1`",
      "Migrações em SQL numeradas e um programa curto que as aplica em ordem",
      "Extensão `btree_gist` e a restrição `reserva_sem_cruzar`",
      "Dados de exemplo inventados, com os casos feios incluídos",
      "Um programa em Node com o `pg` para a corrida e a medição",
    ],
    withoutHardware:
      "Docker ou Podman na sua máquina, sem conta em nuvem. Sem contêiner, instale o PostgreSQL pelo site oficial ou use o Codespaces. O PGlite serve para as consultas, mas tem uma conexão só: a prova da corrida precisa do servidor de verdade.",
    architecture: [
      "`predio`, `maquina`, `morador` e `reserva`, com o período numa coluna `tstzrange` escrita como `[início, fim)` e o preço do dia copiado em centavos.",
      "A reserva cancelada continua na tabela, com `cancelada_em`, e deixa de ocupar o horário pela condição da restrição.",
      "Trocar de horário cancela e cria numa transação só: se o novo não couber, o antigo permanece.",
      "Um comando apaga, cria, migra e enche o banco local, e recusa rodar se o endereço não for da própria máquina.",
    ],
    deliverables: [
      {
        id: "modelo-explicado",
        text: "Desenho das tabelas com o rascunho das três telas ao lado e, para cada número mostrado, de onde ele sai: guardado, calculado ou copiado do dia.",
      },
      {
        id: "tres-consultas-de-tela",
        text: "Grade do dia, extrato do mês e painel do síndico, com no máximo duas consultas cada, a máquina sem reserva aparecendo com zero e o plano de execução comentado.",
      },
      {
        id: "cinquenta-de-uma-vez",
        text: "Programa que dispara cinquenta reservas no mesmo horário com várias conexões e imprime a contagem, com a restrição e sem ela, lado a lado.",
      },
      {
        id: "recusas-com-nome",
        text: "Tabela com cada restrição provocada, o código do PostgreSQL recebido, como `23P01`, e a frase que a pessoa leria.",
      },
      {
        id: "do-zero-num-comando",
        text: "Saída do comando que refaz tudo a partir de uma pasta recém-clonada, com o tempo medido e a recusa quando o endereço é de outra máquina.",
      },
    ],
    proves:
      "Que você leva para o banco a regra que dois cliques no mesmo instante furariam, e que consegue mostrar isso com número.",
    stretchGoals: [
      "Encher o banco com um ano de reservas e comparar as três telas antes e depois de criar índice.",
      "Acrescentar um saldo de fichas e provar que compras simultâneas não o deixam errado.",
      "Repetir o teste com um prédio em Nova York na semana em que o relógio adianta.",
    ],
    safety:
      "Banco sem senha só é aceitável com a porta presa em `127.0.0.1` e com dado inventado. Confira o endereço antes de qualquer comando que apaga.",
  }),

  defineProject("fs-p04-trocas-de-livros", {
    summary:
      "Vizinhos oferecem livros, procuram e combinam a troca. Uma lista de verdade, com filtro no endereço, ficha, formulário que grava sem repetir e uma tela para quando duas pessoas mexem no mesmo anúncio. Cada final possível de uma leitura pode ser provocado por um botão.",
    extraTopicIds: [
      "fs-tela-em-componentes",
      "fs-escolher-a-costura",
      "fs-tela-que-se-sustenta",
      "fs-erro-no-campo-certo",
    ],
    components: [
      "Next.js com TypeScript e uma pasta de acesso a dados marcada com `server-only`",
      "PostgreSQL local com migrações e pelo menos trezentos livros inventados",
      "Esquemas em Zod usados pela tela e pelo servidor",
      "Painel de demonstração, só em desenvolvimento, que força cada final de leitura",
    ],
    withoutHardware:
      "Tudo roda na sua máquina com programas gratuitos. O modo de aparelho do navegador cobre a tela estreita; confira ao menos uma vez num celular de verdade. Títulos podem ser reais, pessoas não.",
    architecture: [
      "Busca, assunto, ordem e página moram no endereço, e o servidor corrige valor ruim para o padrão.",
      "O formulário grava com o JavaScript desligado; ligado, mostra espera e erro sem trocar de página.",
      "A chave da intenção nasce quando a tela abre e é gravada na mesma transação do anúncio.",
      "Cada anúncio tem `versao`; a gravação que parte de uma versão velha é recusada e leva a uma tela de comparação.",
    ],
    deliverables: [
      {
        id: "lista-pelo-link",
        text: "Três endereços que abrem a mesma lista em outro navegador, com filtro, ordem e página, e o que acontece com `?pagina=-3` e com uma ordem que não existe.",
      },
      {
        id: "cinco-finais",
        text: "Imagens de chegou, está vindo, veio vazio, não pode e falhou, cada uma provocada pelo painel, com o código que o servidor devolveu.",
      },
      {
        id: "formulario-sem-javascript",
        text: "Gravação de um anúncio com o JavaScript desligado e a mesma gravação com três erros, sem perder o que foi digitado nem o que estava escolhido nas listas.",
      },
      {
        id: "vinte-envios-um-registro",
        text: "Saída do programa que manda vinte envios iguais: uma linha no banco e vinte respostas com o mesmo id.",
      },
      {
        id: "duas-pessoas-na-ficha",
        text: "Gravação de tela com dois navegadores editando o mesmo anúncio, a recusa, os três textos lado a lado e a escolha funcionando na segunda tentativa.",
      },
    ],
    proves:
      "Que você constrói uma funcionalidade inteira que continua certa com link copiado, rede lenta, clique repetido e duas pessoas ao mesmo tempo.",
    stretchGoals: [
      "Trocar a página por número por página por marca e medir as duas com cem mil livros.",
      "Acrescentar o desfazer do anúncio retirado, com prazo e com a recusa possível.",
      "Percorrer tudo só com o teclado e corrigir o que travar.",
    ],
  }),

  defineProject("fs-p05-chaves-do-condominio", {
    summary:
      "Quem pegou a chave do salão, quando devolveu e quem autorizou, em dois condomínios que dividem o mesmo banco e não podem se enxergar. Contas, convites, três papéis e um relato de cinco tentativas de atravessar a cerca, todas recusadas.",
    extraTopicIds: ["fs-entrar-com-conta-de-fora", "fs-provar-quem-nao-pode"],
    components: [
      "Aplicação Next.js com sessão guardada no banco e cookie fechado",
      "PostgreSQL com `pessoa`, `predio`, `vinculo` e segurança por linha",
      "Um usuário de banco próprio da aplicação, que não é dono das tabelas",
      "Mailpit para receber convites e links de recuperação na sua máquina",
      "Tabela de permissões num arquivo que alguém de fora consegue ler",
    ],
    withoutHardware:
      "Contêineres locais para o banco e a caixa de e-mail, sem provedor pago. As contas usam endereços `.example`, e nenhum e-mail sai da máquina.",
    architecture: [
      "O endereço leva o prédio, e cada pedido confere o vínculo antes de abrir o contexto do banco dentro da transação.",
      "Uma função só responde se a pessoa pode; o botão, a ação e o teste usam a mesma.",
      "Convite e recuperação guardam o resumo do número, com prazo e uso único.",
      "Conta sem e-mail confirmado não liga provedor, não registra chave de acesso e não aceita convite; confirmar pede uma senha nova e derruba a do cadastro e as sessões.",
      "Excluir a conta pede prova recente: a senha de novo ou, para quem entra por provedor, o mesmo `sub` já ligado e um `auth_time` de minutos atrás; sem isso, a chave de acesso ou um provedor simulado.",
      "Recusa para o que a pessoa não tem como saber que existe é 404; para o que ela já vê, 403.",
    ],
    deliverables: [
      {
        id: "tabela-de-permissoes",
        text: "Tabela com todas as ações, os três papéis, a pessoa do outro condomínio e a visita sem sessão, e a execução dos testes gerados a partir dela.",
      },
      {
        id: "cinco-tentativas",
        text: "Relato das cinco tentativas na sua própria máquina: id trocado, campo `papel` a mais, convite encaminhado, envio vindo de outro site e sessão já encerrada. Para cada uma, o pedido, a resposta e o banco igual ao de antes.",
      },
      {
        id: "consulta-sem-filtro",
        text: "Uma consulta escrita de propósito sem o prédio, rodada com o usuário da aplicação e com o dono da tabela, e a explicação da diferença.",
      },
      {
        id: "sair-de-todos",
        text: "Prova de que sair de todos os aparelhos derruba um cookie copiado antes, com o pedido feito antes e depois.",
      },
      {
        id: "mapa-da-exclusao",
        text: "Tabela por tabela, o que é removido, desligado da pessoa ou guardado, com motivo e prazo, e uma conta excluída seguindo esse mapa.",
      },
    ],
    proves:
      "Que você separa clientes e papéis de ponta a ponta e consegue mostrar as recusas, e não só afirmar que elas existem.",
    stretchGoals: [
      "Trocar a sessão feita à mão por uma biblioteca mantida e repetir os mesmos testes.",
      "Acrescentar chave de acesso, com a perda do aparelho ensaiada.",
      "Exportar os dados de uma pessoa por uma tarefa de fundo, com endereço que vence.",
    ],
    safety:
      "Ataque só o que é seu e roda na sua máquina. A sessão feita à mão é para aprender: com gente de verdade, use uma biblioteca mantida.",
  }),

  defineProject("fs-p06-fila-de-atendimento", {
    summary:
      "Uma televisão mostra quem é o próximo, e o atendente chama do balcão. A mudança aparece sem ninguém recarregar, a tela volta sozinha depois que a rede cai e existe um número medido para o atraso, no lugar de “é na hora”.",
    extraTopicIds: ["fs-rede-que-cai", "fs-lista-no-endereco"],
    components: [
      "Tela da televisão, sem toque, e tela do atendente",
      "PostgreSQL com `NOTIFY` dentro da transação que chama a próxima senha",
      "Rota de eventos em mão única, com uma conexão própria para `LISTEN`",
      "Um programa que mede o tempo entre a gravação e o aviso recebido",
    ],
    withoutHardware:
      "A televisão pode ser uma segunda janela em tela cheia, e a queda de rede se faz no DevTools ou no modo avião. As senhas são números e nomes inventados.",
    architecture: [
      "O evento leva só “mudou a fila do balcão 1”, com número; a tela busca a fila pela rota de sempre, que confere quem pede.",
      "Ao reconectar, a tela descarta o que tinha e pede o estado inteiro, porque um aviso pode ter sido perdido.",
      "Chamar a próxima senha é um comando com condição: dois atendentes ao mesmo tempo nunca chamam a mesma.",
      "Um comentário a cada 15 segundos mantém a conexão viva, e a tela mostra a hora da última atualização.",
    ],
    deliverables: [
      {
        id: "mapa-das-copias",
        text: "Mapa das cópias da fila, do banco à tela, com quem preenche, quem esvazia e o atraso aceito em cada parada.",
      },
      {
        id: "atraso-medido",
        text: "Cem chamadas medidas da gravação à tela, com o valor do meio e o pior, e a comparação com a meta de dois segundos.",
      },
      {
        id: "queda-e-retomada",
        text: "Gravação de tela com a rede cortada por um minuto, três senhas chamadas nesse intervalo e a televisão certa depois da volta, sem recarregar.",
      },
      {
        id: "dois-atendentes",
        text: "Programa que chama a próxima senha vinte vezes ao mesmo tempo e a lista provando que nenhuma saiu repetida nem foi pulada.",
      },
      {
        id: "comparacao-com-pergunta",
        text: "A mesma tela feita com pergunta a cada cinco segundos, com o número de pedidos por minuto das duas e a sua escolha justificada.",
      },
    ],
    proves:
      "Que você escolhe o jeito de atualizar uma tela pelo atraso que alguém aceita e sabe o que acontece quando a conexão cai.",
    stretchGoals: [
      "Rodar duas cópias do servidor e mostrar que a televisão ligada a uma recebe o aviso da outra.",
      "Pôr um proxy no caminho, ver os eventos chegarem em bloco e corrigir.",
      "Acrescentar uma voz que anuncia a senha, com um jeito de desligá-la.",
    ],
  }),

  defineProject("fs-p07-ingressos-da-festa", {
    summary:
      "A festa junina do prédio vende ingresso com lugar contado: cartaz enviado pela comissão, reserva que vence, pagamento num ambiente de teste, aviso que chega repetido e fora de ordem e o ingresso por e-mail. No fim do dia, as duas listas precisam bater.",
    extraTopicIds: ["fs-arquivo-depois-que-sobe", "fs-servico-de-fora", "fs-clique-duplo"],
    components: [
      "Aplicação Next.js e um trabalhador que usam o mesmo código e o mesmo PostgreSQL",
      "Garage em contêiner no lugar de um armazenamento na nuvem",
      "Ambiente de teste de um provedor de pagamento, ou um provedor simulado escrito por você",
      "Mailpit como caixa de e-mail",
      "Tabelas `cobranca`, `aviso_recebido` e `tarefa`",
    ],
    withoutHardware:
      "Banco, armazenamento e e-mail rodam em contêineres na sua máquina. O pagamento usa só ambiente de teste, sem cartão seu; quem não quiser criar conta escreve um provedor simulado que assina, repete e embaralha os avisos.",
    architecture: [
      "A cobrança é gravada antes da chamada ao provedor, e o id dela é a chave de repetição.",
      "O webhook confere a assinatura sobre o corpo cru, grava o aviso e a tarefa que vai tratá-lo na mesma transação e responde 200.",
      "Cada passagem de estado cita os estados de origem aceitos, e o ingresso nasce na mesma transação que marca `paga`.",
      "A reserva não paga vence pela hora do banco e devolve o lugar.",
      "O cartaz é copiado para uma chave que a autorização de envio não alcança; a cópia é conferida e refeita, e só ela aparece.",
    ],
    deliverables: [
      {
        id: "cartaz-tratado",
        text: "Envio de uma imagem válida, de uma página HTML chamada `cartaz.jpg` e de um arquivo grande demais, com o destino de cada um, e um segundo envio pelo mesmo endereço, com um segundo “terminei”, no meio da conferência e depois dela: nenhum dos dois muda o cartaz publicado.",
      },
      {
        id: "ultimo-lugar",
        text: "Programa em que dez pessoas disputam o último ingresso: uma reserva, nove recusas e o lugar de volta depois do vencimento.",
      },
      {
        id: "avisos-embaralhados",
        text: "Dez avisos de pagamento repetidos, com um ingresso e um e-mail no fim; outra cobrança em que a devolução chega antes do pagamento e termina `estornada`; e um aviso com assinatura errada recusado.",
      },
      {
        id: "queda-no-meio",
        text: "Trabalhador encerrado durante uma tarefa, outro assumindo e o registro das duas tentativas, sem ingresso dobrado, e uma tarefa que sempre derruba o processo parando no limite de tentativas.",
      },
      {
        id: "duas-listas",
        text: "Conferência do dia com um aviso perdido de propósito: a diferença encontrada, tratada e registrada, com as somas em centavos iguais dos dois lados.",
      },
    ],
    proves:
      "Que você liga o produto a serviços de fora sem perder, repetir nem inventar um pagamento quando algo falha no meio.",
    stretchGoals: [
      "Acrescentar devolução parcial, com o estado “devolução pedida” até o aviso confirmar.",
      "Trocar o segredo do webhook com avisos chegando, sem perder nenhum.",
      "Desligar o provedor por dez minutos e mostrar o que a tela diz a cada pessoa.",
    ],
    safety:
      "Só ambiente de teste: faça o programa parar se encontrar uma chave de produção e nunca use cartão real. Para vender de verdade há obrigações legais e fiscais, que pedem orientação profissional.",
  }),

  defineProject("fs-p08-suite-que-barra", {
    summary:
      "Pegue um projeto seu, escreva os testes que ele merece e depois tente enganá-los: dez defeitos plantados, um em cada ramo. A nota não é a cobertura; é a tabela de qual teste pegou qual defeito e o que passou por todos.",
    extraTopicIds: ["fs-regra-que-o-banco-segura", "fs-da-mudanca-ao-ar"],
    components: [
      "Um projeto anterior seu, de preferência o das trocas ou o das chaves",
      "Vitest para regra pura e ação com banco",
      "PostgreSQL em contêiner, com um banco modelo copiado para cada processo de teste",
      "Playwright para os poucos fluxos que não podem parar",
      "Dez ramos no Git, cada um com um defeito",
    ],
    withoutHardware:
      "Tudo roda localmente com ferramentas gratuitas. Se a máquina for modesta, rode os fluxos num navegador só e com um processo por vez, e anote os tempos.",
    architecture: [
      "A lista de medos vem primeiro e decide o que é testado e em que lugar.",
      "Cada teste cria os próprios dados, com um prédio de nome sorteado, e pode rodar ao lado dos outros.",
      "Os testes de recusa saem da tabela de permissões e conferem também que o banco não mudou.",
      "Um roteiro percorre os dez ramos, roda a suíte em cada um e monta a tabela sozinho.",
    ],
    deliverables: [
      {
        id: "lista-de-medos",
        text: "Pelo menos doze medos escritos na voz de quem usa, com estrago, chance e o lugar onde cada um é provado, inclusive os que ficaram sem teste e por quê.",
      },
      {
        id: "dez-defeitos",
        text: "Descrição dos dez defeitos plantados, com pelo menos uma corrida, uma permissão esquecida, uma consulta sem prédio, uma migração que não roda do zero e uma fronteira de prazo.",
      },
      {
        id: "tabela-teste-por-defeito",
        text: "Tabela gerada pelo roteiro: defeito, teste que caiu, em que lugar da pilha e quantos segundos levou para acusar.",
      },
      {
        id: "o-que-escapou",
        text: "Os defeitos que nenhum teste pegou, o motivo de cada um e a decisão: teste novo, restrição no banco ou risco aceito com data.",
      },
      {
        id: "revisao-com-prova",
        text: "Recorte de dez a quinze itens da ASVS para uma fatia do projeto, cada um com o nome do teste, o pedido e a resposta ou a marca ABERTA com data.",
      },
    ],
    proves:
      "Que você escolhe o que testar pelo prejuízo e sabe, com evidência, o que a sua suíte pega e o que ela deixa passar.",
    stretchGoals: [
      "Pedir a outra pessoa que plante mais cinco defeitos sem contar quais.",
      "Provocar uma falha intermitente, achá-la com repetição e explicar a causa pelo rastro.",
      "Cortar o tempo da suíte pela metade sem perder nenhum dos defeitos já pegos.",
    ],
    safety:
      "Defeito plantado fica no ramo dele e nunca chega ao ramo principal. A revisão de segurança é feita no seu próprio código e na sua máquina.",
  }),

  defineProject("fs-p09-volta-ensaiada", {
    summary:
      "Leve um projeto anterior ao ar pelo caminho que um time usaria e ensaie o dia ruim antes que ele chegue: uma coluna trocada com gente reservando, uma cópia restaurada com relógio e um erro achado pelo número anotado num bilhete.",
    extraTopicIds: [
      "fs-configuracao-e-segredo",
      "fs-onde-cada-peca-mora",
      "fs-migracao-junto-do-codigo",
    ],
    components: [
      "Um projeto anterior com banco e trabalhador",
      "Compose com página, trabalhador, migração, PostgreSQL e Caddy",
      "GitHub Actions num repositório seu, dentro da cota gratuita",
      "Um programa que simula moradores reservando sem parar",
      "GlitchTip local ou uma tabela `erro` sua",
    ],
    withoutHardware:
      "O “ar” pode ser a sua própria máquina: o Compose sobe tudo, e o Caddy atende num nome `.localhost` com HTTPS local; o navegador só confia depois que você instala a raiz que o Caddy gera. Publicar num servidor ou numa plataforma é opcional. Se escolher um plano gratuito, leia o que ele cobra e apaga, e ligue o teto de gasto.",
    architecture: [
      "A imagem é construída uma vez, marcada com o commit, e a mesma serve à página e ao trabalhador.",
      "A migração é um passo que roda e termina antes de o código novo receber gente.",
      "O número do pedido nasce na entrada e aparece na resposta, no registro, no banco e na tarefa criada.",
      "A cópia do banco vai para outro lugar que não o disco dele, e a volta usa um banco novo ao lado.",
    ],
    deliverables: [
      {
        id: "do-pull-request-ao-ar",
        text: "Um pull request com a conferência verde, outro reprovado por um defeito de propósito e o tempo medido do envio à versão nova respondendo no endereço de saúde.",
      },
      {
        id: "coluna-trocada-com-trafego",
        text: "As três publicações da troca de uma coluna, com o gatilho que mantém as duas iguais e o simulador ligado, e a contagem de pedidos que falharam em cada uma, inclusive ao apagar a velha, com a meta de nenhum.",
      },
      {
        id: "volta-cronometrada",
        text: "Volta à versão anterior com cronômetro, o sinal que a dispararia e o que acontece com quem está com a tela nova aberta.",
      },
      {
        id: "copia-restaurada",
        text: "Restauração num banco vazio, com o tempo, a contagem por tabela, a reserva mais recente e a página aberta sobre ela, com o trabalhador parado para nenhum lembrete antigo sair.",
      },
      {
        id: "erro-pelo-bilhete",
        text: "Um erro provocado, os oito caracteres que a tela mostrou e o caminho até a consulta no banco, sem usar a hora como pista.",
      },
    ],
    proves:
      "Que você publica mudanças com gente usando e já sabe, por ensaio, como voltar e quanto tempo isso leva.",
    stretchGoals: [
      "Pôr uma checagem de fora que reserva numa máquina de mentira a cada poucos minutos e derrubar o certificado para ver o aviso.",
      "Mandar o trabalhador parar no meio de uma tarefa e mostrar que ela termina ou é retomada.",
      "Refazer o ambiente inteiro numa máquina vazia, seguindo só o que está escrito.",
    ],
    safety:
      "Nenhum segredo entra no repositório nem na imagem. Se publicar na internet, use dado inventado, teto de gasto e uma conta do projeto com segundo fator, e desligue o que não for manter.",
  }),

  defineProject("fs-p10-produto-em-uso", {
    summary:
      "Um produto pequeno, seu, para um problema real de cinco pessoas que você conhece, no ar durante um mês. Dá mais trabalho manter do que construir, e é isso que ele ensina: o diário das quatro semanas vale tanto quanto o código.",
    extraTopicIds: [
      "fs-escolher-a-pilha",
      "fs-copia-que-volta",
      "fs-sair-exportar-e-excluir",
      "fs-medir-uso-com-respeito",
      "fs-entrevista-full-stack",
    ],
    components: [
      "Um problema observado de perto, com a última vez em que ele aconteceu",
      "Aplicação com contas, dados separados, testes e publicação por pull request",
      "Área de atendimento com a ficha da pessoa e uma ação corretiva registrada",
      "Cópia de segurança fora do lugar e um ensaio de volta no meio do mês",
      "Diário semanal: uso, erros, mudanças, horas gastas e o que foi recusado",
    ],
    withoutHardware:
      "Plano gratuito ou um computador seu ligado durante o mês bastam para cinco pessoas; leia as condições na data em que começar. Sem jeito de publicar, rode na rede de casa ou de um grupo que se encontra, também com HTTPS, senão a senha passa aberta e o cookie de sessão é recusado: o Caddy com `tls internal` e a raiz dele instalada em cada aparelho (se o endereço for o IP da máquina, acrescente `default_sni` com esse IP). Avise as pessoas e tire a raiz dos aparelhos no fim, porque quem pegar a chave dela consegue se passar por outros sites. Registre essa limitação.",
    architecture: [
      "Uma aplicação só, com pasta por funcionalidade, um trabalhador e um PostgreSQL.",
      "Guarda-se o mínimo sobre cada pessoa, e exportar e excluir funcionam desde o primeiro dia de uso.",
      "Toda novidade entra em fatia pequena, com o jeito de voltar escrito antes.",
      "Decisões em uma página cada, no próprio repositório, com o que foi descartado.",
    ],
    deliverables: [
      {
        id: "recorte-inicial",
        text: "O problema em três linhas, a primeira fatia com a cena que a dá por pronta e a lista do que ficou de fora, mostrada às cinco pessoas.",
      },
      {
        id: "diario-de-quatro-semanas",
        text: "Quatro entradas com quantas pessoas usaram, o que quebrou, o que mudou, quantas horas levou e um pedido recusado com o motivo.",
      },
      {
        id: "copia-no-meio-do-mes",
        text: "Uma restauração feita durante o uso, com o tempo, a perda possível e o que você corrigiu no roteiro depois dela.",
      },
      {
        id: "tela-mais-rapida",
        text: "Uma tela medida antes e depois, nas mesmas condições, com o andar em que o tempo estava e dez medidas de cada lado.",
      },
      {
        id: "pagina-do-projeto",
        text: "Página pública com uma decisão, uma falha e o que mudou por causa dela, uma demonstração com dado inventado e o que foi feito com ajuda de curso, colega ou IA.",
      },
      {
        id: "passagem-do-posto",
        text: "Pasta de passagem seguida por outra pessoa, que publica uma mudança pequena sem perguntar, e a lista do que faltou no texto.",
      },
    ],
    proves:
      "Que você escolhe um problema, constrói, publica e mantém um produto com gente dentro, e conta com honestidade o que deu errado.",
    stretchGoals: [
      "Manter por mais dois meses gastando uma hora por semana e registrar o que essa hora comprou.",
      "Abrir uma rota com chave e escopo para uma das cinco pessoas usar numa planilha.",
      "Entregar o produto a outra pessoa e acompanhar de longe por duas semanas.",
    ],
    safety:
      "As cinco pessoas sabem que é um teste, o que é guardado e até quando, e podem sair e pedir a exclusão a qualquer momento; atenda no mesmo dia. Não guarde dado sensível, de criança nem de pagamento, e apague tudo ao encerrar.",
  }),
];
