import type { Lesson } from "@/domain/lesson";

const COMECO = "^[\\W\\d]{0,8}";
/** Um caractere da resposta, que pode ter várias linhas e acaba no próximo rótulo. */
const TEXTO = `(?:(?!\\n[\\W\\d]{0,8}(?:a[çc][ãa]o|cliente|regra|banco|externo|resposta|falha)[^\\n:]{0,20}:)[\\s\\S])`;
/** O rótulo seguido de pelo menos `minimo` caracteres. */
const campo = (rotulo: string, minimo: number) =>
  `${COMECO}(?:${rotulo})[^\\n:]{0,20}:${TEXTO}{${minimo},}`;
/** Falha com texto dos dois lados da seta. */
const falha = (numero: number) =>
  `${COMECO}falha[\\s*]*${numero}[^\\n:]{0,20}:${TEXTO}{6,}?(?:->|→|=>|➜)${TEXTO}{8,}`;

export const lesson: Lesson = {
  topicId: "be-como-estudar-back-end",
  opening:
    "Sexta, sete da noite. Um pedido de dez marmitas entra na cozinha, e a conta fecha em dez centavos. A tela do aplicativo mostrava o preço certo, nenhuma senha vazou e o servidor não registrou erro nenhum. Quem autorizou esse preço?",
  goal: "No fim você tira das mãos do celular uma decisão que é do servidor, descreve o caminho de um pedido com o que pode falhar nele e marca no calendário a revisão do que estudou.",
  chapters: [
    {
      id: "quem-autorizou-o-preco",
      title: "Quem autorizou esse preço?",
      covers: ["be-como-estudar-back-end--o-que-o-back-end-faz"],
      blocks: [
        {
          k: "texto",
          text: "Quando alguém toca em Pedir, o aplicativo escreve uma mensagem e manda pela rede. A desta sexta chegou assim:",
        },
        {
          k: "codigo",
          lang: "json",
          title: "O que o servidor recebeu",
          code: '{\n  "prato": "marmita",\n  "quantidade": 10,\n  "precoEmCentavos": 1\n}',
          notes: [
            {
              from: 4,
              text: "O aplicativo tinha escrito 2200. Alguém copiou a mensagem, trocou o número e enviou de novo, sem passar pela tela.",
            },
          ],
        },
        {
          k: "texto",
          text: "Isso não pede invasão nenhuma. As ferramentas de desenvolvedor que vêm no navegador mostram cada mensagem que a página envia e deixam repetir com outro conteúdo. O servidor recebeu, multiplicou 10 por 1 e aceitou.",
        },
        {
          k: "texto",
          text: "O defeito mora nessa confiança. Tudo o que chega pela rede foi escrito por alguém, e a tela é só um dos jeitos de escrever. Por isso as decisões que valem dinheiro, permissão ou compromisso ficam no servidor, a única parte que você controla. O nome delas é regra de negócio. A tela pode fazer a mesma conta para responder rápido, mas quem decide é o servidor.",
        },
        {
          k: "texto",
          text: "Decidir é uma das cinco coisas que um back-end faz. Todo o resto deste roadmap serve a uma delas:",
        },
        {
          k: "lista",
          items: [
            "Receber: a mensagem chega, e o servidor confere o formato e descobre quem mandou.",
            "Decidir: preço, limite, estoque, permissão.",
            "Guardar e buscar: o pedido precisa existir amanhã, mesmo que a máquina reinicie hoje.",
            "Falar com outros sistemas: pagamento, entrega, mensagem para o cliente.",
            "Continuar funcionando: um desses sistemas vai falhar, e o pedido não pode sumir junto.",
          ],
        },
        {
          k: "texto",
          text: "No exercício abaixo o código já vem escrito em Java, a linguagem que você estuda na Fase 1. Por enquanto basta reconhecer três sinais: `<` é menor que, `>` é maior que, e `||` quer dizer ou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-preco-que-veio-do-celular",
            title: "O preço que veio do celular",
            level: "pratica",
            prompt:
              "`total` calcula a conta de um pedido no servidor e hoje acredita em tudo o que chegou. Mude as duas linhas comentadas:\n- O preço vem do cardápio do servidor. A função `precoNoCardapio` já existe e recebe o nome do prato.\n- Só valem quantidades de 1 a 20. Fora disso, `total` devolve `RECUSADO`.\nO resto do código fica como está.",
            starter: `// O que chegou pela rede: qualquer pessoa pode escrever estes valores.
record Pedido(String prato, int quantidade, int precoEmCentavos) {}

static final int RECUSADO = -1;

int precoNoCardapio(String prato) {
    return switch (prato) {
        case "marmita" -> 2200;
        case "suco" -> 700;
        default -> 1500;
    };
}

int total(Pedido pedido) {
    // Troque a origem do preço.
    int preco = pedido.precoEmCentavos();
    // Troque false pela condição: a quantidade está fora do permitido?
    if (false) return RECUSADO;
    return preco * pedido.quantidade();
}
`,
            solution: `// O que chegou pela rede: qualquer pessoa pode escrever estes valores.
record Pedido(String prato, int quantidade, int precoEmCentavos) {}

static final int RECUSADO = -1;

int precoNoCardapio(String prato) {
    return switch (prato) {
        case "marmita" -> 2200;
        case "suco" -> 700;
        default -> 1500;
    };
}

int total(Pedido pedido) {
    // O preço sai do cardápio do servidor.
    int preco = precoNoCardapio(pedido.prato());
    // Menos de 1 ou mais de 20: recusado.
    if (pedido.quantidade() < 1 || pedido.quantidade() > 20) return RECUSADO;
    return preco * pedido.quantidade();
}
`,
            tests: [
              {
                name: "dez marmitas custam 22000 centavos, mesmo que a mensagem diga 1",
                hint: "De onde sai o valor guardado em `preco`? O pedido traz o nome do prato em `pedido.prato()`.",
                expr: 'total(new Pedido("marmita", 10, 1))',
                expect: "22000",
              },
              {
                name: "cada prato tem o seu preço",
                hint: "O preço depende do prato que está no pedido, e não de um número fixo.",
                expr: 'total(new Pedido("suco", 2, 9999)) + " " + total(new Pedido("sopa", 1, 1))',
                expect: "1400 1500",
              },
              {
                name: "quantidade zero ou negativa é recusada",
                hint: "A primeira metade da condição compara a quantidade com 1.",
                expr: 'total(new Pedido("marmita", 0, 2200)) + " " + total(new Pedido("marmita", -3, 2200))',
                expect: "-1 -1",
              },
              {
                name: "1 e 20 são aceitos",
                hint: "Os dois limites fazem parte do permitido.",
                expr: 'total(new Pedido("suco", 1, 700)) + " " + total(new Pedido("suco", 20, 700))',
                expect: "700 14000",
              },
              {
                name: "21 é recusado",
                hint: "Falta a outra metade da condição, depois do `||`.",
                expr: 'total(new Pedido("suco", 21, 700))',
                expect: "-1",
              },
            ],
            hints: [
              "Nas duas linhas, pergunte quem escreveu aquele valor: o servidor ou a mensagem?",
              "O preço certo é `precoNoCardapio(pedido.prato())`. A quantidade do pedido se lê com `pedido.quantidade()`.",
              "A condição tem duas partes: `pedido.quantidade() < 1 || pedido.quantidade() > 20`.",
            ],
            explain:
              "O campo `precoEmCentavos` continua chegando, e o servidor simplesmente não o usa. Num sistema de verdade ele nem existiria na mensagem. Repare na quantidade: ela também veio de fora, mas essa o cliente tem direito de escolher. Então o servidor aceita a escolha e confere o limite. Com quantidade negativa, a conta viraria crédito.",
          },
        },
      ],
    },
    {
      id: "o-caminho-de-um-pedido",
      title: "O caminho de um pedido",
      covers: ["be-como-estudar-back-end--caminho-da-requisicao"],
      blocks: [
        {
          k: "texto",
          text: "Siga agora um pedido honesto. Entre o toque na tela e o papel na cozinha ele passa por poucas peças, e cada uma tem um trabalho.",
        },
        {
          k: "diagrama",
          caption:
            "A confirmação sai depois da resposta. O cliente não espera por ela, e uma falha ali não derruba o pedido.",
          diagram: {
            type: "sequencia",
            actors: ["Celular", "Servidor", "Banco", "Fila"],
            messages: [
              { from: 0, to: 1, label: "10 marmitas" },
              { from: 1, to: 2, label: "quanto custa?" },
              { from: 2, to: 1, label: "2200", dashed: true },
              { from: 1, to: 2, label: "grave o pedido 318" },
              { from: 1, to: 3, label: "avise o cliente depois" },
              { from: 1, to: 0, label: "pedido 318 recebido", dashed: true },
            ],
          },
        },
        {
          k: "tabela",
          caption: "As peças, e onde você estuda cada uma",
          head: ["Peça", "O que faz com o pedido", "Neste roadmap"],
          rows: [
            ["Cliente", "O site ou aplicativo: escreve a mensagem e mostra a resposta", "Fase 0"],
            [
              "Rede e HTTP",
              "Levam a mensagem à máquina certa, num formato que os dois lados entendem",
              "Fase 0",
            ],
            [
              "Regra de negócio",
              "Decide preço, limite e permissão. É código comum, sem framework",
              "Fases 1, 2 e 5",
            ],
            ["Banco", "Guarda o que precisa existir amanhã", "Fase 3"],
            [
              "Cache",
              "Uma cópia rápida do que se lê toda hora, como o cardápio. Pode estar velha",
              "Fase 3",
            ],
            [
              "Servidor HTTP",
              "Recebe a mensagem e chama o código que responde àquele endereço",
              "Fase 4",
            ],
            ["Fila", "Guarda recados para outro programa fazer depois", "Fase 5"],
          ],
        },
        {
          k: "texto",
          text: "Colocar tudo isso no ar, medir e proteger é a Fase 6. As Fases 7 e 8 acrescentam modelos de IA ao mesmo desenho: para o servidor, eles são mais um sistema externo, que demora, custa e às vezes erra.",
        },
        {
          k: "texto",
          text: "A ordem importa. Responder que o pedido foi recebido antes de gravar é prometer algo que ainda não existe: se a máquina cair nesse instante, o cliente tem uma confirmação e a cozinha não tem nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "do-toque-a-mensagem",
            title: "Do toque à mensagem",
            level: "aquecimento",
            prompt:
              "Ponha em ordem o caminho de um pedido. Neste sistema o servidor só responde quando o pedido já está gravado, e a mensagem de confirmação sai depois da resposta.",
            items: [
              "O celular escreve a mensagem e envia pela rede",
              "O servidor HTTP recebe e chama o código daquele endereço",
              "A regra busca o preço no cardápio e confere a quantidade",
              "O banco grava o pedido",
              "O servidor responde: pedido 318 recebido",
              "Outro programa lê a fila e manda a confirmação ao cliente",
            ],
            hints: [
              "Comece por quem tomou a iniciativa. Quem fala primeiro nessa conversa?",
              "O enunciado diz o que vem antes da resposta e o que vem depois dela.",
            ],
            explain:
              "Conferir antes de gravar evita guardar um pedido inválido. Gravar antes de responder evita prometer o que não existe. Quase toda API que você vai escrever repete esse esqueleto: receber, conferir, gravar, responder, e deixar para depois o que pode esperar.",
          },
        },
        {
          k: "texto",
          text: "Agora quebre o desenho de propósito. Para cada sistema de fora, pergunte o que acontece quando ele não responde. Sem pagamento, faz sentido recusar na hora. Sem o cardápio atualizado, dá para usar a cópia do cache por alguns minutos. E sem o serviço de mensagens?",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-mensagem-que-nao-saiu",
            title: "A mensagem que não saiu",
            level: "pratica",
            prompt:
              "O serviço que envia mensagens caiu e volta em dez minutos. Um pedido acabou de ser pago e gravado, e falta só avisar o cliente. O que o servidor deve fazer?",
            options: [
              {
                text: "Responder com erro e desfazer o pedido, para o cliente tentar de novo mais tarde",
                correct: false,
                feedback:
                  "A cozinha e o pagamento estão bem. Você perderia uma venda boa por causa da peça menos importante do desenho.",
              },
              {
                text: "Confirmar o pedido, deixar o aviso na fila e tentar enviar de novo depois",
                correct: true,
                feedback:
                  "O que é essencial já aconteceu. O aviso espera na fila e sai quando o serviço voltar, sem ninguém digitar nada.",
              },
              {
                text: "Segurar a resposta até a mensagem sair, para o cliente receber tudo junto",
                correct: false,
                feedback:
                  "São dez minutos de tela girando. A pessoa vai tocar em Pedir outra vez, e você terá dois pedidos.",
              },
              {
                text: "Confirmar o pedido e ignorar a falha, já que o aviso é só uma gentileza",
                correct: false,
                feedback:
                  "O pedido se salva, mas o cliente fica sem aviso e ninguém descobre. Falha engolida em silêncio é a mais cara de achar.",
              },
            ],
            hints: [
              "Separe o que o cliente comprou do que é acompanhamento.",
              "Entre as opções que salvam o pedido, qual delas ainda entrega o aviso?",
            ],
            explain:
              "Continuar funcionando com uma peça a menos é trabalho de back-end, e se decide no desenho, não no dia da queda. O mesmo raciocínio volta na Fase 5 com nome próprio: mensageria, novas tentativas e consumidores que aguentam receber o mesmo recado duas vezes.",
          },
        },
      ],
    },
    {
      id: "onde-termina-o-seu-trabalho",
      title: "Onde termina o seu trabalho",
      covers: ["be-como-estudar-back-end--fronteiras-do-cargo"],
      blocks: [
        {
          k: "texto",
          text: "Quando a marmita sai errada, cinco pessoas podem ser chamadas. Em empresa pequena, a mesma pessoa usa três desses chapéus. O nome no crachá varia, mas cada parte precisa de alguém que responda por ela.",
        },
        {
          k: "tabela",
          caption: "Seus vizinhos, e o que esperam que você saiba deles",
          head: ["Quem", "Responde por", "O que você precisa saber"],
          rows: [
            [
              "Front-end",
              "O que a pessoa vê e toca",
              "Que dados cada tela usa e que mensagem de erro ela consegue mostrar",
            ],
            [
              "DevOps ou plataforma",
              "Onde e como o sistema roda",
              "Ler um log, montar um contêiner e dizer do que a sua aplicação precisa para subir",
            ],
            [
              "Dados",
              "Relatórios e decisões tiradas do histórico",
              "Que mudar o sentido de uma coluna quebra o relatório de alguém",
            ],
            [
              "IA",
              "Modelos, prompts e a avaliação das respostas",
              "Que a resposta do modelo é entrada de fora, e passa pela mesma conferência que o preço",
            ],
          ],
        },
        {
          k: "texto",
          text: "O que atravessa a fronteira é um contrato: o formato da mensagem, o nome dos campos, os códigos de erro. A maior parte dos desentendimentos entre times nasce de um contrato que mudou sem aviso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "de-quem-e-o-defeito",
            title: "De quem é o defeito?",
            level: "aquecimento",
            prompt:
              "Cinco reclamações chegaram no mesmo dia. Ligue cada uma a quem precisa olhar primeiro.",
            pairs: [
              {
                left: "O botão Pedir some quando o celular fica deitado",
                right: "Front-end",
              },
              {
                left: "Um cupom vencido foi aceito e deu desconto",
                right: "Back-end",
              },
              {
                left: "A versão nova passou nos testes e não subiu na máquina de produção",
                right: "DevOps ou plataforma",
              },
              {
                left: "O relatório do mês soma vendas que foram canceladas",
                right: "Dados",
              },
              {
                left: "O assistente recomendou uma sobremesa que não existe no cardápio",
                right: "IA",
              },
            ],
            hints: [
              "Procure a última peça que se comportou errado, e não quem recebeu a reclamação.",
              "Aceitar um cupom é uma decisão. Quem decide, a tela ou o servidor?",
            ],
            explain:
              "Olhar primeiro não quer dizer resolver sozinho. O relatório errado pode vir de uma coluna que o back-end mudou, e o assistente precisa que alguém no servidor compare a sugestão com o cardápio. Saber a fronteira serve para começar pela porta certa.",
          },
        },
      ],
    },
    {
      id: "por-que-java",
      title: "Por que Java, e qual deles",
      covers: ["be-como-estudar-back-end--por-que-java"],
      blocks: [
        {
          k: "texto",
          text: "Dá para fazer back-end em muitas linguagens. Esta trilha usa Java por quatro motivos, e o primeiro você vê em três linhas. Em Java, cada valor tem um tipo declarado: `int` é número inteiro, `String` é texto. Antes de o programa rodar, o compilador confere se tudo combina.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Texto onde devia haver número",
          code: `public class Main {
    public static void main(String[] args) {
        int quantidade = "10";
        System.out.println(quantidade * 2200);
    }
}`,
          output:
            'Main.java:3: error: incompatible types: String cannot be converted to int\n        int quantidade = "10";\n                         ^\n1 error',
          notes: [
            {
              from: 3,
              text: "As aspas fazem de 10 um texto. O compilador aponta o arquivo, a linha e o motivo, e o programa nem começa.",
            },
          ],
        },
        {
          k: "texto",
          text: "O erro apareceu na sua mesa, e não às sete da noite de sexta. A ajuda tem limite: o preço de um centavo também é um `int` perfeito, e o compilador não sabe que ele veio do lugar errado. Tipo pega engano de forma. Regra de negócio continua com você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-compilador-recusou",
            title: "O compilador recusou",
            level: "aquecimento",
            prompt:
              "Este código não compila. Toque em Executar, leia a mensagem e conserte os tipos na primeira linha, sem mexer no resto. `resumo` recebe o nome do cliente e a quantidade de marmitas, nesta ordem. Para Bia e 10, devolve `Bia deve 22000 centavos`.",
            starter: `String resumo(int cliente, String quantidade) {
    int preco = 2200;
    return cliente + " deve " + quantidade * preco + " centavos";
}
`,
            solution: `String resumo(String cliente, int quantidade) {
    int preco = 2200;
    return cliente + " deve " + quantidade * preco + " centavos";
}
`,
            tests: [
              {
                name: "dez marmitas para a Bia",
                hint: "Qual dos dois valores é texto e qual é número? Cada tipo vem antes do nome.",
                expr: 'resumo("Bia", 10)',
                expect: "Bia deve 22000 centavos",
              },
              {
                name: "três marmitas para o Caio",
                hint: "A frase precisa mudar com o cliente e com a quantidade.",
                expr: 'resumo("Caio", 3)',
                expect: "Caio deve 6600 centavos",
              },
            ],
            hints: [
              "A mensagem fala da multiplicação. Qual dos dois lados dela não é número?",
              "`String` é texto e `int` é número inteiro. Os dois tipos estão trocados.",
            ],
            explain:
              "A mensagem apontou para a linha da conta, e o engano estava duas linhas acima, na declaração. Isso é comum: o compilador mostra onde a contradição aparece, e você volta até onde ela nasceu.",
          },
        },
        {
          k: "texto",
          text: "Os outros três motivos: a biblioteca que já vem com a linguagem cobre datas, arquivos, rede e tarefas em paralelo; código escrito há dez anos costuma continuar rodando nas versões novas; e o Spring, que você verá na Fase 4, resolve o que toda API precisa sem você montar peça por peça.",
        },
        {
          k: "texto",
          text: "Sobre versões: sai um Java novo a cada seis meses. De dois em dois anos, um deles é marcado como LTS, sigla em inglês para suporte de longo prazo. Os fornecedores mantêm correções de segurança para a LTS por anos, enquanto uma versão comum só recebe correção até a próxima sair. Quem tem sistema em produção não quer trocar de versão a cada semestre, então fica na LTS.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-proxima-lts",
            title: "Qual é a próxima LTS?",
            level: "aquecimento",
            prompt:
              "O Java 21 saiu em setembro de 2023 e é LTS. O número da versão sobe 1 a cada lançamento. Mantido o ritmo que você acabou de ler, qual é o número da LTS seguinte?",
            answer: 25,
            tolerance: 0,
            unit: "(número da versão)",
            hints: [
              "Quantos lançamentos cabem em dois anos, um a cada seis meses?",
              "São quatro lançamentos depois do 21.",
            ],
            explain:
              "Foi o que aconteceu: o Java 25 saiu em setembro de 2025 e é LTS. Para estudar, instale uma LTS que ainda receba correções. O que você aprende nela continua valendo na próxima, porque o Java preserva a compatibilidade.",
          },
        },
      ],
    },
    {
      id: "do-assistido-ao-feito",
      title: "Do assistido ao feito",
      covers: [
        "be-como-estudar-back-end--ciclo-de-estudo",
        "be-como-estudar-back-end--revisao-espacada",
      ],
      blocks: [
        {
          k: "pense",
          question:
            "Você assistiu a três horas de aula sobre um assunto e acompanhou tudo sem dúvida. Que teste de cinco minutos mostra se você aprendeu?",
          answer:
            "Feche o material e refaça o exemplo menor do zero. Se você trava na primeira linha, o que houve foi reconhecimento: a explicação parecia óbvia porque alguém estava fazendo por você. É normal, e quer dizer só que falta a segunda metade do estudo.",
        },
        {
          k: "texto",
          text: "Para cada tópico deste roadmap, passe pelos cinco passos antes de marcar como dominado:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Leia a fonte: a aula daqui e, quando a dúvida for fina, a documentação oficial.",
            "Escreva um exemplo pequeno sem olhar o original. Travou? Olhe, feche e recomece.",
            "Quebre de propósito. Mande quantidade negativa, apague uma linha, desligue o banco, e veja que mensagem aparece.",
            "Explique em voz alta, em dois minutos, para alguém ou para a parede. O ponto em que você enrola é o que falta estudar.",
            "Marque como dominado e agende a primeira revisão no mesmo dia.",
          ],
        },
        {
          k: "texto",
          text: "O terceiro passo rende o material mais valioso. Cada erro que custou mais de dez minutos vai para um diário em texto simples, com quatro linhas:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "diario.txt",
          code: "Sintoma: o total saiu em dez centavos, sem nenhum erro no log\nCausa: o servidor usava o preço que veio na mensagem\nCorreção: buscar o preço no cardápio do servidor\nCartão: que valores de um pedido o cliente pode escolher?",
          notes: [
            {
              from: 4,
              text: "O erro vira uma pergunta que você vai responder de memória daqui a algumas semanas.",
            },
          ],
        },
        {
          k: "texto",
          text: "A memória precisa de volta marcada. Reveja cada tópico 1, 3 e 8 semanas depois de dominar, contando sempre da mesma data. Na revisão, responda aos seus cartões antes de abrir qualquer material. Errou? O tópico volta para a primeira semana. Um calendário e um caderno bastam. O aplicativo Anki também marca as voltas, mas com intervalos que ele mesmo calcula.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            lang: "texto",
            id: "agenda-de-revisao",
            title: "Marque as três voltas",
            level: "pratica",
            prompt:
              "Você dominou o tópico de HTTP em 2 de março, uma segunda-feira. Preencha as três revisões no formato dia/mês, como `02/03`. Março tem 31 dias, e as três contagens partem de 2 de março.",
            template:
              "Tópico: HTTP, dominado em 02/03\nRevisão de 1 semana:  {{1}}\nRevisão de 3 semanas: {{2}}\nRevisão de 8 semanas: {{3}}",
            blanks: [
              { accept: ["09/03", "9/3", "09/3", "9/03"] },
              { accept: ["23/03", "23/3"] },
              { accept: ["27/04", "27/4"] },
            ],
            hints: [
              "Uma semana são 7 dias. Some a partir do dia 2 nas três linhas.",
              "Oito semanas são 56 dias. De 2 a 31 de março passam 29, e o resto entra em abril.",
            ],
            explain:
              "As três caem numa segunda-feira, como a original, e isso ajuda a reservar um horário fixo. O intervalo cresce de propósito: a cada volta bem-sucedida você aguenta mais tempo sem rever. Faça agora o mesmo com este tópico e ponha as três datas no seu calendário.",
          },
        },
      ],
    },
    {
      id: "a-ajuda-que-ensina",
      title: "A ajuda que ensina",
      covers: ["be-como-estudar-back-end--ia-sem-atalho"],
      blocks: [
        {
          k: "texto",
          text: "Uma IA resolve em segundos qualquer exercício deste roadmap. O exercício, porém, não existe pela resposta: ele existe pelos vinte minutos em que você procura. Pedir a solução pronta compra a resposta e devolve o aprendizado.",
        },
        {
          k: "comparacao",
          left: {
            title: "Entrega a resposta",
            verdict: "evite",
            text: "Você recebe código que funciona e continua sem saber por que o seu não funcionava.",
            code: { lang: "texto", code: "Resolve esse exercício de HTTP pra mim:\n[enunciado]" },
          },
          right: {
            title: "Faz você achar",
            verdict: "prefira",
            text: "Você leva a tentativa, o resultado e o que esperava. A resposta vem como pergunta.",
            code: {
              lang: "texto",
              code: "Tentei isto: [código].\nEsperava 404 e veio 200.\nNão corrija. Faça uma pergunta que me\nleve a achar o motivo.",
            },
          },
        },
        {
          k: "texto",
          text: "Três pedidos rendem mais que os outros: explicar o que você já tentou entender, fazer perguntas sobre um tema que você acabou de estudar e revisar um código que você terminou. Em todos eles a sua parte vem antes. E confira o que voltar: a explicação também pode estar errada, com o mesmo tom seguro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            lang: "texto",
            id: "linhas-que-pulam-o-estudo",
            title: "As linhas que pulam o estudo",
            level: "pratica",
            prompt:
              "Um colega vai mandar este pedido à IA enquanto estuda HTTP. Marque as duas linhas que fazem a IA trabalhar no lugar dele.",
            code: "Estou estudando HTTP. Meu exercício pede 404 quando o pedido não existe.\nA minha versão devolve 200 com a página vazia. O código está no fim.\nFaça uma pergunta por vez, até eu achar o motivo.\nSe eu errar a primeira, mande o arquivo já corrigido.\nQuando eu acertar, invente um caso que quebre a minha solução.\nDepois me peça para explicar por que 200 atrapalharia o aplicativo.\nNo fim, deixe pronto o próximo exercício, para eu ganhar tempo.",
            lines: [4, 7],
            hints: [
              "Em cada linha, veja quem termina com o trabalho feito: ele ou a IA?",
              "Uma das linhas aparece logo depois do primeiro erro, justo quando o esforço começaria a render.",
            ],
            explain:
              "Errar a primeira pergunta é o melhor momento do estudo, e a linha 4 o encerra. A linha 7 troca um exercício por uma leitura. As outras funcionam: contexto, tentativa, perguntas, um caso que quebra e uma explicação sua. No trabalho a conta muda, e pedir código pronto é normal. A Fase 7 mostra como fazer isso com testes decidindo o que entra.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "desenhe-um-pedido-seu",
    title: "O que acontece do outro lado",
    level: "desafio",
    prompt:
      "Escolha um aplicativo que você usa (banco, streaming, transporte) e uma ação nele. Descreva o lado do servidor em nove linhas, cada uma começando pelo nome do campo:\n- `Ação:` o que você toca.\n- `Cliente:` o que o aparelho envia.\n- `Regra:` o que o servidor decide ou confere sem confiar no aparelho.\n- `Banco:` o que fica guardado.\n- `Externo:` um sistema de fora que participa.\n- `Resposta:` o que volta para a tela.\n- `Falha 1:`, `Falha 2:` e `Falha 3:` o que pode quebrar, uma seta `->` e o que a pessoa vê.",
    starter:
      "Ação: \nCliente: \nRegra: \nBanco: \nExterno: \nResposta: \nFalha 1:  -> \nFalha 2:  -> \nFalha 3:  -> ",
    rules: [
      {
        name: "Ação e Cliente dizem o que a pessoa faz e o que o aparelho envia",
        must: [campo("a[çc][ãa]o", 6), campo("cliente", 12)],
        fix: "Comece pelo toque na tela. Depois escreva que dados saem do aparelho.",
      },
      {
        name: "Regra: conta uma decisão do servidor",
        must: [campo("regra", 18)],
        fix: "Que valor o servidor calcula ou confere por conta própria? Pense em preço, saldo, limite ou permissão.",
      },
      {
        name: "Banco, Externo e Resposta estão preenchidos",
        must: [campo("banco", 8), campo("externo", 8), campo("resposta", 8)],
        fix: "Escreva o que precisa existir amanhã, um sistema que não é da mesma empresa e o que aparece na tela no fim.",
      },
      {
        name: "Três falhas, cada uma com a causa e o que a pessoa vê",
        must: [falha(1), falha(2), falha(3)],
        fix: "Cada falha pede os dois lados da seta: à esquerda o que quebrou, à direita o que aparece para quem está usando.",
      },
    ],
    model:
      "Ação: transferir dinheiro para uma amiga no aplicativo do banco\nCliente: envia a chave dela, o valor e a prova de que sou eu (sessão e senha)\nRegra: o servidor confere o meu saldo e o limite do horário, sem usar o saldo que aparece na tela\nBanco: guarda a transferência com número único, as duas contas, o valor e a hora\nExterno: o sistema de pagamentos que liga o meu banco ao banco dela\nResposta: comprovante com o número da transferência e o saldo novo\nFalha 1: a rede cai depois do envio -> a tela diz que está verificando e mostra o resultado quando a conexão volta, sem mandar outra transferência\nFalha 2: o sistema de pagamentos não responde -> a transferência aparece como em processamento, com o dinheiro reservado\nFalha 3: o serviço que manda o comprovante por e-mail está fora -> nada muda na tela, e o e-mail chega mais tarde",
    hints: [
      "Escolha uma ação que mexe com dinheiro, vaga ou permissão. Ela obriga o servidor a decidir alguma coisa.",
      "Em Regra, procure um valor que o aparelho poderia mentir: preço, saldo, horário, quem você é.",
      "Para as falhas, quebre uma peça por vez: a rede, o sistema de fora e o que acontece depois da resposta.",
    ],
    explain:
      "A plataforma confere só a forma. Releia a linha da Regra e pergunte: se alguém editar a mensagem no caminho, ela ainda segura? Depois passe o texto para um repositório chamado `diario-de-back-end`, junto com o plano das suas próximas quatro semanas. Volte a ele no fim da Fase 5: você vai trocar palavras soltas por nomes certos.",
  },
  recap: [
    "Tudo o que chega pela rede foi escrito por alguém. Preço, saldo e permissão são decididos no servidor.",
    "Um back-end recebe, decide, guarda, fala com outros sistemas e continua de pé quando um deles cai.",
    "Confira, grave e só então responda. O que pode esperar vai para a fila.",
    "O compilador do Java pega engano de tipo antes de rodar. Fique numa versão LTS que ainda receba correções.",
    "Escreva, quebre, explique em voz alta e volte ao tópico em 1, 3 e 8 semanas, de memória.",
    "Leve a sua tentativa para a IA e peça perguntas. A solução pronta encerra o estudo no melhor momento.",
  ],
};
