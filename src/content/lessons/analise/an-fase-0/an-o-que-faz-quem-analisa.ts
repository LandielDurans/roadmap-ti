import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

/** Aceita “a betoneira”, aspas e maiúscula; devolve o que foi escrito quando não acha uma só. */
const ESCOLHA = `
def escolha(muda=None):
    t = _simples(valor("B7", muda) or "nada escrito")
    achadas = [f for f in ("furadeira", "escada", "betoneira", "lixadeira") if re.search(rf"(?<![a-z]){f}s?(?![a-z])", t)]
    return achadas[0] if len(achadas) == 1 else t
`;

export const lesson: Lesson = {
  topicId: "an-o-que-faz-quem-analisa",
  opening:
    "Depois do último mutirão sobrou dinheiro para uma ferramenta, e só uma. No mural há três bilhetes: “Comprem furadeira, é a que mais pedem”, “Falta escada, já fui embora sem duas vezes” e “A betoneira nunca está”. Ninguém mentiu. Como escolher sem dar razão a quem reclama mais alto?",
  goal: "No fim você separa registro, número e decisão num relato, põe em ordem as etapas de uma análise e calcula, numa planilha, qual ferramenta a rede deve comprar.",
  chapters: [
    {
      id: "a-rede-e-o-mural",
      title: "A rede e o mural",
      covers: ["an-o-que-faz-quem-analisa--a-rede-inventada"],
      blocks: [
        {
          k: "texto",
          text: "O caso desta área é uma rede de casas de ferramentas. Vizinhos se associam e pegam emprestado o que não vale a pena comprar: furadeira, escada, betoneira. São cinco casas: Centro, Barra, Mirante, Ilha e Serra. O empréstimo dura sete dias, devolver no sétimo ainda é no prazo, e cada dia depois disso tem multa. A rede é inventada, e todos os números também. Assim você pode refazer cada conta sem depender do arquivo de ninguém.",
        },
        {
          k: "texto",
          text: "Volte ao mural. Cada bilhete conta uma coisa que aconteceu com uma pessoa, e juntos eles puxam para três lados. Quem analisa não escolhe o bilhete mais convincente. Pergunta outra coisa: o que eu precisaria ver para dizer sim a um e não aos outros dois?",
        },
        {
          k: "pense",
          question:
            "Você pode pedir um único papel à rede antes de decidir a compra. Qual destes ajuda mais: a lista de ferramentas de cada casa, o caderno em que se anota cada pedido ou uma votação entre os sócios?",
          answer:
            "O caderno de pedidos, se ele disser quem saiu sem a ferramenta. A lista mostra o que existe, e não o que falta. A votação mostra o que as pessoas gostariam de ter, inclusive o que usariam uma vez na vida. O caderno mostra quantas vezes alguém precisou e não levou, que é o que a compra pode resolver.",
        },
        {
          k: "texto",
          text: "Há um segundo cuidado, e ele vem antes de abrir o caderno: combinar a regra. “Compramos a que mais deixou gente na mão, em proporção aos pedidos” é uma regra. Dita antes, ela protege todo mundo, inclusive você, da tentação de achar um motivo para a ferramenta de que já gostava. Dita depois, qualquer resultado encontra defensor.",
        },
      ],
    },
    {
      id: "registro-numero-decisao",
      title: "Registro, número, decisão",
      covers: ["an-o-que-faz-quem-analisa--dado-numero-decisao"],
      blocks: [
        {
          k: "texto",
          text: "Três palavras vão aparecer o tempo todo, e trocá-las de lugar custa caro. Dado, ou registro, é a anotação de algo que aconteceu uma vez: em 4 de março, na Barra, Bento pediu a escada e ficou sem. Número é o resultado de uma conta sobre muitos registros: em março, 3 de cada 10 pedidos de escada ficaram sem. Decisão é o que alguém vai fazer: levar uma escada do Centro para a Barra.",
        },
        {
          k: "texto",
          text: "O número não decide sozinho. “3 de cada 10 ficaram sem” serve para comprar outra escada, se quem ficou sem desistiu da obra. Serve também para não comprar, se todos voltaram no dia seguinte e levaram. A mesma conta sustenta as duas decisões, e a diferença está em algo que ela não mediu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quais-ja-sao-numero",
            title: "Quais já são número?",
            level: "aquecimento",
            prompt:
              "Alguém misturou tudo na mesma folha. Marque só as linhas que são número, no sentido desta aula: o resultado de uma conta sobre vários registros.",
            lang: "texto",
            code: `4 de março, Barra: Ana pediu a escada e levou
4 de março, Barra: Bento pediu a escada e ficou sem
Em março, 7 de cada 10 pedidos de escada foram atendidos
Levar uma escada do Centro para a Barra até o fim de abril
5 de março, Ilha: Caio devolveu a lixadeira depois de 3 dias
Uma lixadeira fica fora, em média, 4 dias
Avisar no mural que a escada nova chega na sexta
12 sócios pediram alguma ferramenta em 5 de março`,
            lines: [3, 6, 8],
            hints: [
              "Ter um algarismo não basta. Pergunte: esta linha fala de uma vez só ou resume várias?",
              "Três dias de Caio é um registro. “Em média, 4 dias” precisou de muitos empréstimos.",
            ],
            explain:
              "As linhas 1, 2 e 5 contam um acontecimento cada uma, mesmo a que tem um 3 dentro. As linhas 4 e 7 são providências. As outras três só existem porque alguém somou, dividiu ou contou, e por isso podem estar erradas mesmo que cada registro esteja certo.",
          },
        },
      ],
    },
    {
      id: "um-caso-em-dez-passos",
      title: "Um caso do começo ao fim",
      covers: ["an-o-que-faz-quem-analisa--caso-em-dez-linhas"],
      blocks: [
        {
          k: "texto",
          text: "A casa da Ilha diz que vive sem extensão elétrica e pede mais duas. Veja o caminho inteiro, em dez linhas:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "A Ilha reclama que falta extensão.",
            "A direção quer saber se compra duas.",
            "A reclamação vira pergunta: em março, de cada pedido de extensão, quantos ficaram sem?",
            "Procura-se onde isso está anotado: no caderno de pedidos de cada casa.",
            "Cada pedido diz a casa, a ferramenta, o dia e se foi atendido.",
            "Na Ilha houve 60 pedidos de extensão em março.",
            "Desses, 9 ficaram sem.",
            "São 15 em cada 100. Nas outras quatro casas juntas, 12 de 240, ou 5 em cada 100.",
            "O caderno não mostra quem nem chegou a pedir porque já sabia que não havia.",
            "A resposta vai para a direção com o número, o mês, a comparação e essa ressalva.",
          ],
        },
        {
          k: "texto",
          text: "Dessas dez linhas, só três são conta. As três primeiras acertam a pergunta, as duas seguintes acham o registro, e as duas últimas cuidam de quem vai ler. A Ilha ainda não ganhou as extensões: a direção pode comprar, pode mandar duas do Centro ou pode esperar abril. O que mudou é que agora ela discute um fato, e não uma impressão.",
        },
        {
          k: "texto",
          text: "Repare na oitava linha. Em quantidade, as outras casas recusaram mais: 12 contra 9. Só que receberam quatro vezes mais pedidos. Dividir pelo total de pedidos põe todas na mesma régua, e aí a Ilha aparece com o triplo da falta. Achar a régua certa antes de comparar é um cuidado que volta em toda a área.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-regua-do-centro",
            title: "A régua do Centro",
            level: "aquecimento",
            prompt:
              "Na casa do Centro, em março, houve 125 pedidos de carrinho de mão, e 10 ficaram sem. De cada 100 pedidos, quantos ficaram sem?",
            answer: 8,
            tolerance: 0,
            unit: "em cada 100",
            hints: [
              "Divida os que ficaram sem pelo total de pedidos. O resultado é a parte de um pedido só.",
              "10 dividido por 125 dá 0,08. Agora multiplique por 100.",
            ],
            explain:
              "Com 8 em cada 100, o Centro pode ser comparado com a Ilha, que tem 15, sem que o tamanho das casas atrapalhe. Quem divide ao contrário, 125 por 10, acha 12,5, que é outra coisa: quantos pedidos houve para cada recusa.",
          },
        },
      ],
    },
    {
      id: "onde-a-conta-se-perde",
      title: "Onde a conta se perde",
      covers: ["an-o-que-faz-quem-analisa--as-etapas"],
      blocks: [
        {
          k: "texto",
          text: "Os dez passos se juntam em sete etapas, e cada uma tem um jeito próprio de dar errado:",
        },
        {
          k: "tabela",
          caption: "As etapas de uma análise e um tropeço de cada uma",
          head: ["Etapa", "O que se faz", "Um tropeço"],
          rows: [
            [
              "Entender",
              "Descobrir o que a pessoa vai decidir",
              "Responder a uma pergunta que ninguém fez",
            ],
            ["Achar", "Encontrar o registro que mede o assunto", "Usar o que está à mão"],
            [
              "Conferir",
              "Tirar repetidos, testes e linhas estragadas",
              "Contar o mesmo pedido duas vezes",
            ],
            ["Calcular", "Contar, somar, dividir", "Dividir pelo total errado"],
            [
              "Comparar",
              "Pôr ao lado de outro mês ou outra casa",
              "Quantidade de casa grande contra casa pequena",
            ],
            [
              "Contar",
              "Escrever a resposta para quem pediu",
              "Esquecer o período ou o que ficou de fora",
            ],
            ["Acompanhar", "Voltar depois para ver o efeito", "Comprar e nunca mais olhar"],
          ],
        },
        {
          k: "texto",
          text: "Um erro na primeira etapa passa por todas as outras sem barulho, porque a conta continua saindo. Um programa reclama de uma divisão por zero. De uma pergunta trocada, não reclama nunca.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "abrir-aos-sabados",
            title: "Abrir mais cedo aos sábados?",
            level: "pratica",
            prompt:
              "A casa da Serra pensa em abrir uma hora mais cedo aos sábados, porque “forma fila”. Ponha em ordem o trabalho de quem vai analisar o pedido.",
            items: [
              "Perguntar à coordenação que tamanho de fila faria mudar o horário",
              "Localizar o caderno em que se anota a hora de chegada e a de atendimento",
              "Tirar as linhas de teste e as pessoas anotadas duas vezes",
              "Dividir quem esperou mais de meia hora por todos os que vieram",
              "Pôr o resultado dos sábados ao lado do resultado dos outros dias",
              "Escrever à coordenação o número, o período e o que o caderno não mostra",
              "Olhar o caderno de novo dois meses depois da mudança",
            ],
            hints: [
              "Antes de procurar qualquer caderno, é preciso saber o que será decidido com ele.",
              "Limpar vem antes de dividir, e comparar vem depois.",
            ],
            explain:
              "A primeira linha é fácil de pular, porque não parece trabalho. Sem ela, você entrega “12 em cada 100 esperam mais de meia hora” e a coordenação responde: isso é muito?",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "em-que-etapa-foi",
            title: "Em que etapa foi?",
            level: "pratica",
            prompt:
              "Cinco análises saíram erradas. Ligue cada relato à etapa em que o erro entrou, e não àquela em que alguém o notou.",
            pairs: [
              {
                left: "Disseram “subiu” e ninguém soube dizer desde quando",
                right: "Contar a resposta",
              },
              {
                left: "Das 96 visitas do mês, 4 eram de quem testava o programa novo",
                right: "Conferir o registro",
              },
              {
                left: "As recusas foram divididas pela quantidade de furadeiras da casa",
                right: "Calcular",
              },
              {
                left: "Queriam saber quem deixou de vir, e receberam a lista de quem entrou",
                right: "Entender o pedido",
              },
              {
                left: "Uma casa de 120 sócios foi chamada de pior que uma de 40, pelo número de recusas",
                right: "Comparar",
              },
            ],
            hints: [
              "Comece pela que entregou a informação errada para a pergunta certa.",
              "A conta de duas casas pode estar certa e, ainda assim, não servir para pôr uma ao lado da outra.",
            ],
            explain:
              "Saber a etapa diz o que refazer. Se o erro foi dividir pelo total errado, basta a conta. Se foi entender o pedido, nada do que veio depois se aproveita.",
          },
        },
      ],
    },
    {
      id: "quem-faz-e-com-que",
      title: "Quem faz, e com que ferramenta",
      covers: [
        "an-o-que-faz-quem-analisa--quem-faz-o-que",
        "an-o-que-faz-quem-analisa--planilha-basta",
      ],
      blocks: [
        {
          k: "texto",
          text: "Numa organização grande, o caminho passa por várias mãos. Quem cuida do banco de dados, o programa que guarda os registros, garante que eles não se percam. Quem faz engenharia de dados leva os registros de um lugar para outro em hora marcada. Quem faz ciência de dados tenta prever o que ainda não aconteceu. Quem analisa pega o que existe e responde à pergunta de outra pessoa. Numa rede de cinco casas, é comum ser a mesma pessoa, na mesma tarde.",
        },
        {
          k: "texto",
          text: "A ferramenta desta fase é a planilha: a grade de linhas e colunas de programas como Google Planilhas e LibreOffice Calc, ambos com uso gratuito. Para os 60 pedidos da Ilha ela sobra. Conta, divide, e a direção abre o arquivo e confere. Ela começa a doer quando muita gente digita ao mesmo tempo, quando o mesmo conserto se repete todo mês ou quando o arquivo já custa a abrir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "sinal-de-que-nao-basta",
            title: "A planilha ainda basta?",
            level: "aquecimento",
            prompt:
              "Quatro situações da rede chegam a você como motivo para trocar a planilha por um programa maior. Qual delas é mesmo um sinal de que ela deixou de bastar?",
            options: [
              {
                text: "As cinco casas digitam juntas, e toda segunda alguém refaz o mesmo conserto",
                correct: true,
                feedback:
                  "São dois sinais de uma vez: muita gente escrevendo no mesmo lugar e uma limpeza que se repete. É o tipo de trabalho que um banco e um programa fazem melhor.",
              },
              {
                text: "São 300 linhas, e um trabalho sério pede um programa mais profissional",
                correct: false,
                feedback:
                  "Trezentas linhas são pouco para uma planilha. Trocar agora só tiraria a conta do alcance de quem decide.",
              },
              {
                text: "Um total foi digitado à mão, e ninguém lembra mais de onde ele saiu",
                correct: false,
                feedback:
                  "É um problema de verdade, mas de quem digitou. Num programa maior o número sem origem continuaria sem origem.",
              },
              {
                text: "A direção pediu um gráfico colorido para pôr no mural todo mês",
                correct: false,
                feedback: "Uma planilha faz gráfico. O pedido é de aparência, e não de capacidade.",
              },
            ],
            hints: [
              "Procure o problema que continuaria igual em qualquer ferramenta, e descarte-o.",
              "Os sinais do texto são três: gente demais escrevendo, conserto repetido e arquivo que custa a abrir.",
            ],
            explain:
              "Trocar de ferramenta tem preço: aprender, migrar, explicar a quem confere. Vale quando o motivo é um dos três sinais, e não a vontade de parecer mais sério.",
          },
        },
      ],
    },
    {
      id: "a-primeira-conta",
      title: "Sua primeira conta",
      covers: ["an-o-que-faz-quem-analisa--o-que-o-dado-nao-responde"],
      blocks: [
        {
          k: "texto",
          text: "Uma aula inteira sobre fórmulas vem daqui a três tópicos. Para fechar este caso bastam duas ideias. A primeira: cada quadradinho da grade tem um endereço, a letra da coluna e o número da linha. A segunda: o que começa com o sinal de igual é uma conta, e pode usar endereços no lugar de números.",
        },
        {
          k: "tabela",
          caption: "Quantos sócios foram ao mutirão? As letras são as colunas da planilha",
          head: ["Linha", "A", "B", "C", "D"],
          rows: [
            ["1", "casa", "sócios", "foram", "parte que foi"],
            ["2", "Centro", "120", "18", "0,15"],
            ["3", "Ilha", "40", "14", "(vazia)"],
          ],
        },
        {
          k: "texto",
          text: "Em `D2` foi escrito `=C2/B2`, que é 18 dividido por 120. A barra faz a divisão, e 0,15 quer dizer 15 em cada 100. As letras e os números da borda são endereços, e não fazem parte dos dados.",
        },
        {
          k: "texto",
          text: "Nos exercícios desta página você escreve uma linha por célula: o endereço, dois-pontos e o que vai nela. A primeira e a última linha do editor são a moldura, e ficam como estão. Na primeira vez, o programa que faz as contas leva alguns segundos para ligar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-parte-da-ilha",
            title: "A parte da Ilha",
            level: "aquecimento",
            prompt:
              "A tabela é a do mutirão, logo acima, e a conta do Centro já está em `D2`. Escreva em `D3` a conta da Ilha: quem foi, dividido pelos sócios. Use endereços, e não os números, porque a lista ainda pode mudar.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["casa", "sócios", "foram", "parte que foi"], ["Centro", 120, 18], ["Ilha", 40, 14])}`,
            ),
            starter: formulas("D2: =C2/B2\nD3: "),
            solution: formulas("D2: =C2/B2\nD3: =C3/B3"),
            tests: [
              {
                name: "a Ilha teve 35 em cada 100",
                hint: "Os dados da Ilha estão na linha 3. Em que células estão quem foi e quantos são?",
                expr: `fracoes("D2 D3", (0.15, 0.35))`,
                expect: "'D2 = 0,15; D3 = 0,35'",
              },
              {
                name: "a conta acompanha quando a lista muda",
                hint: "Aqui a Ilha passa a ter 50 sócios, e 10 vão ao mutirão. Se o resultado não mudou, há número digitado no lugar de um endereço.",
                expr: `fracoes("D2 D3", (0.15, 0.2), {"B3": 50, "C3": 10})`,
                expect: "'D2 = 0,15; D3 = 0,2'",
              },
            ],
            hints: [
              "Copie a conta do Centro e troque o número da linha nos dois endereços.",
              "`D3: =C3/B3`",
            ],
            explain:
              "Foram 18 pessoas do Centro e 14 da Ilha, e mesmo assim a Ilha compareceu mais: 35 em cada 100 contra 15. É a mesma régua do caso das extensões, agora feita pela planilha.",
          },
        },
        {
          k: "texto",
          text: "Falta a parte que nenhuma conta resolve. O caderno de pedidos tem quatro informações: casa, ferramenta, dia e se foi atendido. Ele não sabe por que a escada estava fora, se a pessoa recusada comprou a própria ou desistiu da obra, nem quem parou de pedir. Quando falta muito, parte da falta some do registro: quem já espera um não deixa de perguntar.",
        },
        {
          k: "texto",
          text: "Há duas saídas honestas. Perguntar a alguém agora, ou passar a anotar daqui para a frente. Enquanto isso, a lista do que ficou sem resposta segue junto com o número, para que ninguém leia “9 pedidos recusados” como “só 9 pessoas precisaram”.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-o-caderno-nao-sabe",
            title: "O que o caderno não sabe",
            level: "pratica",
            prompt:
              "O caderno anota, para cada pedido: casa, ferramenta, dia e se foi atendido. Marque todas as perguntas que ele não consegue responder.",
            options: [
              {
                text: "Quantas pessoas diferentes pediram a escada em março?",
                correct: true,
                feedback:
                  "Dez pedidos podem ser de dez pessoas ou de uma só. Não há coluna com quem pediu.",
              },
              {
                text: "Em que dia da semana a escada é mais pedida?",
                correct: false,
                feedback: "Dá para tirar do dia anotado em cada pedido.",
              },
              {
                text: "Quantos desistiram de ir à casa porque da última vez não havia escada?",
                correct: true,
                feedback: "Quem não foi não gerou linha nenhuma. É preciso perguntar.",
              },
              {
                text: "Que casa recusou a maior parte dos pedidos de escada que recebeu?",
                correct: false,
                feedback: "Casa, ferramenta e se foi atendido estão todos ali: é contar e dividir.",
              },
              {
                text: "O que faz a escada demorar a voltar?",
                correct: true,
                feedback:
                  "O motivo não está anotado. O caderno mostra que ela faltou, e não por quê.",
              },
            ],
            hints: [
              "Para cada pergunta, aponte a coluna que a responderia.",
              "São três as que não têm coluna. Uma delas pede saber quem fez o pedido.",
            ],
            explain:
              "A primeira engana, porque parece uma contagem simples. Acrescentar uma coluna com o número do sócio resolveria dali em diante, mas não para trás. Decidir o que anotar hoje é decidir que perguntas serão possíveis no ano que vem.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "a-ferramenta-que-falta",
    title: "A ferramenta que falta",
    level: "desafio",
    prompt:
      "O mural tinha três bilhetes, e aqui está o caderno de março. A direção combinou a regra antes de ver os números: compra-se a ferramenta em que a maior fração dos pedidos foi recusada por falta.\n- Em `E2`, `E3`, `E4` e `E5`, escreva a parte recusada de cada ferramenta: recusados divididos por pedidos.\n- Em `B7`, escreva o nome da ferramenta a comprar.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["ferramenta", "na casa", "pedidos", "recusados", "parte recusada"], ["furadeira", 6, 90, 9], ["escada", 4, 40, 10], ["betoneira", 1, 12, 6], ["lixadeira", 2, 8, 0]) | {"A7": "comprar"}}${ESCOLHA}`,
    ),
    starter: formulas("E2: =D2/B2\nE3: \nE4: \nE5: \nB7: furadeira"),
    solution: formulas("E2: =D2/C2\nE3: =D3/C3\nE4: =D4/C4\nE5: =D5/C5\nB7: betoneira"),
    tests: [
      {
        name: "cada parte é recusados divididos por pedidos",
        hint: "A pergunta é: de cada pedido feito, quantos ficaram sem ferramenta? Veja o que há nas colunas B, C e D.",
        expr: `fracoes("E2 E3 E4 E5", (0.1, 0.25, 0.5, 0))`,
        expect: "'E2 = 0,1; E3 = 0,25; E4 = 0,5; E5 = 0'",
      },
      {
        name: "as contas acompanham quando os números de abril chegam",
        hint: "Escreva as contas com os endereços das células, e não o resultado.",
        expr: `fracoes("E2 E3 E4 E5", (0.2, 0.1, 0.25, 0.5), {"C2": 60, "D2": 12, "C3": 50, "D3": 5, "C4": 8, "D4": 2, "C5": 10, "D5": 5})`,
        expect: "'E2 = 0,2; E3 = 0,1; E4 = 0,25; E5 = 0,5'",
      },
      {
        name: "a escolha segue a regra combinada",
        hint: "A mais pedida, a mais recusada em quantidade e a de maior parte recusada podem ser três ferramentas diferentes.",
        expr: "escolha()",
        expect: "'betoneira'",
      },
    ],
    hints: [
      "Dos três bilhetes, um fala da mais pedida. A regra da direção não é essa.",
      "Na linha da furadeira, a conta certa usa a coluna C, a dos pedidos, embaixo: `=D2/C2`.",
      "Repita trocando o número da linha até `E5: =D5/C5`. Depois leia a coluna E e escreva em `B7` a ferramenta do maior valor.",
    ],
    explain:
      "A furadeira é a mais pedida e a escada é a mais recusada em quantidade. A betoneira perde nas duas contas e ganha na que foi combinada: metade de quem pediu saiu sem. São só 12 pedidos, e isso vai junto na resposta: com base tão pequena, duas ou três pessoas mudariam o quadro.",
  },
  recap: [
    "Registro é o que aconteceu uma vez; número resume muitos registros; decisão é o que alguém faz com ele.",
    "Antes de comparar casas ou ferramentas, divida pelo total certo: a parte, e não a quantidade.",
    "Um erro numa etapa passa para as seguintes em silêncio, e um erro na primeira, entender o pedido, perde o resto.",
    "Combine a regra da decisão antes de ver os números.",
    "O que o registro não consegue responder vai escrito junto com a resposta.",
  ],
};
