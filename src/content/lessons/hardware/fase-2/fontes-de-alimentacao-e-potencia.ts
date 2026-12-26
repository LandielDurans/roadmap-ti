import type { Lesson } from "@/domain/lesson";

// Folhas de dados usadas: TI LM1117, TPS63001 e INA219, Microchip MCP1700 e MCP73831, Samsung
// INR18650-35E, Energizer CR2032 (folha e ficha de segurança), A123 ANR26650, AOS AO3401A, Bourns
// MF-R050, ST STM32F411 (BOR e PDR) e RM0383 (tempos e modo de gravação da flash por tensão).
// θJA: nota de aplicação SPRA953 da TI.
export const lesson: Lesson = {
  topicId: "fontes-de-alimentacao-e-potencia",
  opening:
    "O sensor de porta usa uma pilha CR2032 e funcionou três meses. Agora ele reinicia toda vez que transmite. O técnico tira a pilha, mede 2,95 V, diz que está quase nova e troca a placa. A placa nova faz a mesma coisa. A medição está certa, e a conclusão, errada.",
  goal: "No fim você descobre se uma pilha ainda aguenta o pico, escolhe entre LDO e chaveado com a conta na mão, calcula quanta corrente um regulador entrega sem cozinhar, ajusta o carregador de uma célula de lítio, prevê a autonomia de um dispositivo e configura o medidor que a confere.",
  chapters: [
    {
      id: "a-pilha-mede-bem-e-entrega-mal",
      title: "A pilha que mede bem e entrega mal",
      covers: [
        "fontes-de-alimentacao-e-potencia--baterias",
        "fontes-de-alimentacao-e-potencia--brownout-e-sequenciamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "O multímetro quase não puxa corrente, então ele mede a pilha descansando. Por dentro, toda bateria tem uma resistência em série, e a tensão que chega à placa é `V = Vaberto - I × Rint`. Em uma célula 18650 são algumas dezenas de miliohms. Em uma CR2032 são dezenas de ohms, e esse número cresce conforme ela se gasta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "teste-da-pilha",
            title: "O teste que o técnico não fez",
            level: "aquecimento",
            prompt:
              "A pilha mede 2,95 V sem nada ligado. Com um resistor de 150 Ω entre os terminais por um instante, ela cai para 2,41 V. O rádio puxa 20 mA ao transmitir. A que tensão a placa chega nesse momento, em volts?",
            answer: 2.28,
            tolerance: 0.02,
            unit: "V",
            hints: [
              "Com o resistor passam 2,41 V / 150 Ω, uns 16 mA. A queda de 0,54 V aconteceu dentro da pilha.",
              "A resistência interna é 0,54 V / 16,07 mA = 33,6 Ω. Multiplique por 20 mA e desconte de 2,95 V.",
            ],
            explain:
              "São 2,28 V. Medir com carga é o único teste de pilha que vale, e um resistor basta. Faça rápido: 16 mA é muito para uma CR2032, feita para décimos de miliampère.",
          },
        },
        {
          k: "texto",
          text: "Por que 2,28 V reinicia a placa? Porque o microcontrolador tem um vigia, o detector de brown-out (BOR), que segura o chip em reset abaixo de um limite. No STM32F411 há três níveis, perto de 2,2, 2,5 e 2,8 V na descida, e ele vem desligado de fábrica. Desligado é pior: sobra só o reset de último recurso, o PDR, perto de 1,7 V. Entre os dois o chip continua rodando, com a flash lida e gravada em tempos ajustados para 3,3 V, e pode corromper dados.",
        },
        {
          k: "texto",
          text: "O mesmo vale ao ligar. A tensão sobe em rampa, e chips com mais de um trilho exigem uma ordem, escrita no datasheet, com frequência o núcleo antes da entrada e saída. Reguladores com pino `power good` fazem a fila: um só libera o próximo quando chegou. Um supervisor de reset externo segura tudo até o último trilho estabilizar.",
        },
        {
          k: "tabela",
          caption: "O que muda entre as químicas",
          head: ["Química", "Tensão", "O que lembrar"],
          rows: [
            [
              "Li-ion e LiPo",
              "4,2 V cheia, corte perto de 2,7 V",
              "Muita energia, e exige proteção e carregador próprio",
            ],
            [
              "LiFePO4",
              "perto de 3,3 V, quase plana",
              "Outra tensão de carga: não serve carregador de Li-ion",
            ],
            ["NiMH", "1,2 V", "Curva plana, autodescarga maior"],
            [
              "Alcalina",
              "1,5 V nova, descendo sempre",
              "Não é recarregável, e cai com corrente alta",
            ],
            ["CR2032", "3,0 V", "235 mAh, só para corrente baixa. Não é recarregável"],
          ],
        },
        {
          k: "texto",
          text: "Compare baterias em Wh, não em mAh. 2000 mAh em 3,6 V são 7,2 Wh; em 1,2 V, 2,4 Wh. E leia em que corrente e até que tensão a capacidade foi medida: os 235 mAh da CR2032 valem para 0,2 mA, até 2,0 V.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Módulo de relógio que carrega a pilha",
          text: "Uma CR2032 que recebe corrente de carga pode vazar ou romper. Muitos módulos baratos com DS3231 trazem um diodo e um resistor que ligam a alimentação ao suporte da pilha, para uma célula recarregável de mesmo tamanho, a LIR2032. Antes de pôr uma CR2032, siga essa trilha no módulo e remova o resistor.",
        },
      ],
    },
    {
      id: "gastar-ou-converter",
      title: "Gastar a sobra ou converter",
      covers: [
        "fontes-de-alimentacao-e-potencia--ldo-x-chaveado",
        "fontes-de-alimentacao-e-potencia--buck-boost-e-buck-boost",
      ],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "Linear (LDO)",
            verdict: "neutro",
            text: "Um transistor que segura a sobra de tensão e a transforma em calor. A eficiência é perto de `Vout / Vin`: de 5 para 3,3 V, 66%. Barato, silencioso, sem indutor. Precisa de alguma sobra, o dropout, para regular.",
          },
          right: {
            title: "Chaveado",
            verdict: "neutro",
            text: "Uma chave enche um indutor de energia e a despeja na saída, centenas de milhares de vezes por segundo. A eficiência costuma ficar entre 80% e 95%, mesmo com diferença grande. Em troca, gera ondulação na saída e ruído, e depende do desenho da placa.",
          },
        },
        {
          k: "texto",
          text: "O indutor não gosta de mudar de corrente, e é isso que permite converter. O buck corta a entrada em fatias e a média sai menor. O boost carrega o indutor contra o GND e soma a tensão dele à da entrada: sai maior. O buck-boost faz os dois e atende uma bateria que começa acima e termina abaixo da saída. Trocar o diodo por um segundo transistor, a retificação síncrona, tira a maior perda.",
        },
        {
          k: "texto",
          text: "Do LDO, leia quatro linhas. O dropout é quanto a entrada precisa ficar acima da saída: um LM1117 pede 1,1 V, um MCP1700, menos de 0,35 V. A corrente quiescente é o que ele gasta para existir: 5 mA no primeiro, 1,6 µA no segundo. O PSRR diz quanto da ondulação da entrada ele segura. E a corrente máxima só vale se o calor permitir, assunto do próximo capítulo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "qual-conversor",
            title: "Linear ou chaveado, com a conta na mão",
            level: "pratica",
            prompt:
              'Escreva `conversor(vin_min, vin_max, vout, ma)`, que escolhe o regulador pelos extremos da entrada, em volts, e pela corrente da carga, em mA. Devolva a primeira resposta que servir, nesta ordem:\n1. `"boost"`, se até a entrada máxima fica abaixo da saída.\n2. `"buck-boost"`, se a entrada mínima não fica pelo menos 0,5 V acima da saída.\n3. `"ldo"`, se o calor de um linear no pior caso é de até 0,5 W.\n4. `"buck"`, no que sobrar.',
            starter: `def conversor(vin_min, vin_max, vout, ma):
    # Regra de quem decide de ouvido: pouca corrente, linear.
    return "ldo" if ma < 300 else "buck"


# Fonte de 12 V para um modulo de 3,3 V e 1 A
print(conversor(12, 12, 3.3, 1000))
`,
            solution: `def conversor(vin_min, vin_max, vout, ma):
    if vin_max < vout:
        return "boost"
    if vin_min < vout + 0.5:
        return "buck-boost"
    calor = (vin_max - vout) * ma / 1000  # em watts
    if calor <= 0.5:
        return "ldo"
    return "buck"


# Fonte de 12 V para um modulo de 3,3 V e 1 A
print(conversor(12, 12, 3.3, 1000))
`,
            tests: [
              {
                name: "3,3 V e 1 A a partir de uma fonte de 12 V",
                expr: "conversor(12, 12, 3.3, 1000)",
                expect: "'buck'",
              },
              {
                name: "3,3 V e 50 mA a partir dos 5 V da USB",
                expr: "conversor(5, 5, 3.3, 50)",
                expect: "'ldo'",
                hint: "O calor é a sobra de tensão vezes a corrente: 1,7 V × 0,05 A.",
              },
              {
                name: "3,3 V para Wi-Fi com uma célula Li-ion, de 3,0 a 4,2 V",
                expr: "conversor(3.0, 4.2, 3.3, 300)",
                expect: "'buck-boost'",
                hint: "A célula cheia está acima da saída, e a gasta, abaixo.",
              },
              {
                name: "3,3 V a partir de duas pilhas AA, de 1,8 a 3,2 V",
                expr: "conversor(1.8, 3.2, 3.3, 50)",
                expect: "'boost'",
              },
              {
                name: "3,3 V e 60 mA em um carro, de 7 a 14 V: o calor se conta com 14 V",
                expr: "conversor(7, 14, 3.3, 60)",
                expect: "'buck'",
                hint: "No pior caso a entrada está no máximo.",
              },
              {
                name: "nos limites: 0,5 V de sobra e 0,5 W ainda servem para o linear",
                expr: "[conversor(3.0, 4.5, 2.5, 250), conversor(3.0, 4.5, 2.5, 260)]",
                expect: "['ldo', 'buck']",
              },
              {
                name: "com 0,4 V de sobra na entrada mínima o linear perde a regulação",
                expr: "conversor(2.9, 4.5, 2.5, 10)",
                expect: "'buck-boost'",
              },
            ],
            hints: [
              "As duas primeiras perguntas são só de tensão. Cada uma usa um extremo da entrada.",
              "O calor é `(vin_max - vout) * ma / 1000`, em watts.",
              'São três `if` com `return`, na ordem do enunciado, e `return "buck"` no fim.',
            ],
            explain:
              "Na fonte de 12 V, um linear dissiparia 8,7 W. Os 0,5 V de sobra cobrem o dropout de um LDO moderno, e 0,5 W é o que um encapsulamento pequeno solta sem esquentar demais: troque os dois pelos números da sua peça. Falta o que a função não vê, o ruído. Por isso é comum um buck fazer a queda grande e um LDO pequeno limpar a alimentação do ADC.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Dois detalhes do chaveado que só aparecem na placa",
          text: "O laço formado pelo capacitor de entrada, a chave e o GND carrega corrente que liga e desliga a cada ciclo: ele precisa ser o menor da placa, e na protoboard não é. E em carga baixa muitos conversores pulam ciclos (modo PFM) para economizar. A ondulação cresce e muda de frequência, o que confunde quem procura o defeito.",
        },
      ],
    },
    {
      id: "oitocentos-miliamperes-no-papel",
      title: "Oitocentos miliampères no papel",
      covers: [
        "fontes-de-alimentacao-e-potencia--dissipacao-e-termica",
        "fontes-de-alimentacao-e-potencia--capacitores-de-fonte",
      ],
      blocks: [
        {
          k: "texto",
          text: "O linear dissipa `P = (Vin - Vout) × I`, e a temperatura do silício é `TJ = TA + P × θJA`. TA é o ar em volta do chip, que dentro de uma caixa passa fácil dos 40 °C. θJA, em °C/W, é quanto a junção esquenta por watt. O máximo de TJ está no datasheet, em geral 125 °C, e projetar encostado nele encurta a vida da peça.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "corrente-que-o-calor-permite",
            title: "Quanto o LM1117 entrega de verdade?",
            level: "pratica",
            prompt:
              "Um LM1117-3.3, anunciado como regulador de 800 mA, recebe 12 V dentro de uma caixa a 45 °C. No SOT-223, o datasheet dá θJA de 61,6 °C/W. Você quer a junção em no máximo 110 °C. Quantos miliampères ele pode entregar?",
            answer: 121,
            tolerance: 2,
            unit: "mA",
            hints: [
              "Quantos graus a junção pode subir? Divida por θJA e você tem os watts permitidos.",
              "65 °C / 61,6 °C/W = 1,055 W. Agora divida pela sobra de tensão, 12 V - 3,3 V.",
            ],
            explain:
              "São 121 mA dos 800 da primeira página. Os 800 mA existem com pouca sobra de tensão. Se a carga passa disso, reduza a entrada, por exemplo com um buck para 5 V antes dele, ou troque de topologia. Dissipador resolve menos do que parece em SOT-223: o calor sai pela placa.",
          },
        },
        {
          k: "texto",
          text: "Esse θJA vale para a placa de teste do fabricante. A maior parte do calor sai pelos pinos e pelo cobre em volta, então a mesma peça em uma trilha fina esquenta muito mais. Use o número para comparar e descartar, deixe margem e meça na placa pronta. Se o encapsulamento tem uma aba, ligue-a a uma área grande de cobre, com vias até o outro lado.",
        },
        {
          k: "texto",
          text: "Os capacitores também têm letra miúda. Alguns LDOs antigos dependem da resistência interna do capacitor de saída, o ESR, para não oscilar: o LM1117 quer entre 0,3 e 22 Ω, valor de tântalo. Um cerâmico tem alguns miliohms, e com ele a saída pode virar um oscilador. Reguladores novos costumam dizer `stable with ceramic capacitors`.",
        },
        {
          k: "texto",
          text: "O cerâmico, por sua vez, encolhe com tensão. Um X5R de 10 µF e 6,3 V trabalhando em 5 V pode entregar perto da metade do que está escrito. O fabricante publica a curva de cada peça. Compre com folga de tensão e em um tamanho maior, prefira X5R ou X7R e fuja de Y5V.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "reserva-para-o-radio",
            title: "Uma reserva para o rádio",
            level: "pratica",
            prompt:
              "De volta ao sensor de porta. O rádio puxa 20 mA por 4 ms, e a tensão não pode cair mais que 0,3 V. Suponha o pior caso, em que a pilha não ajuda e um capacitor em paralelo entrega tudo. Quantos microfarads ele precisa ter?",
            answer: 267,
            tolerance: 5,
            unit: "µF",
            hints: [
              "Um capacitor que entrega corrente constante cai em linha reta: `I × t = C × ΔV`.",
              "0,02 A × 0,004 s / 0,3 V.",
            ],
            explain:
              "Dá 267 µF: use 330 µF. Entre um pico e outro a pilha o recarrega devagar, com corrente que ela suporta. Confira a corrente de fuga no datasheet do capacitor: alguns microampères contínuos podem gastar mais que o microcontrolador dormindo.",
          },
        },
      ],
    },
    {
      id: "litio-primeiro-a-seguranca",
      title: "Lítio: primeiro a segurança",
      covers: ["fontes-de-alimentacao-e-potencia--carregadores-e-seguranca-de-litio"],
      blocks: [
        {
          k: "aviso",
          tone: "cuidado",
          title: "Uma célula de lítio pode pegar fogo",
          text: "Só carregue com carregador feito para a química e a tensão da célula, em cima de superfície que não queima e com alguém por perto. Não perfure, não dobre, não esmague, não solde direto na célula e não una os terminais. Célula estufada, amassada ou que caiu de tensão além do corte não se recupera: isole os terminais com fita e leve a um ponto de coleta. Para aprender, use célula com circuito de proteção.",
        },
        {
          k: "texto",
          text: "A carga tem duas fases. Primeiro corrente constante (CC), enquanto a tensão sobe. Ao chegar em 4,20 V, tensão constante (CV), e a corrente cai sozinha. Quando ela chega a uma fração da inicial, o carregador desliga. Passar de 4,2 V deposita lítio metálico dentro da célula, e é por isso que o carregador acerta essa tensão com erro menor que 1%. Uma fonte de bancada ajustada no olho não é carregador.",
        },
        {
          k: "diagrama",
          caption: "O que um CI carregador como o MCP73831 faz, do começo ao fim.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              {
                id: "pre",
                label: "Pré-carga",
                hint: "célula abaixo de uns 2,8 V: um décimo da corrente",
              },
              { id: "cc", label: "Corrente constante", hint: "a tensão sobe", accent: true },
              { id: "cv", label: "Tensão constante", hint: "4,20 V, a corrente cai" },
              { id: "fim", label: "Fim", hint: "corrente baixa: desliga" },
            ],
            edges: [
              { from: "pre", to: "cc" },
              { from: "cc", to: "cv" },
              { from: "cv", to: "fim" },
            ],
          },
        },
        {
          k: "texto",
          text: "Carregador e proteção são circuitos diferentes, e você precisa dos dois. A proteção fica junto da célula e a desconecta em sobretensão, subtensão, sobrecorrente e curto. Um termistor (NTC) encostado na célula completa: a maioria só aceita carga entre 0 e 45 °C, e carregar congelada a estraga por dentro sem aviso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "resistor-de-carga",
            title: "O resistor que protege a célula pequena",
            level: "pratica",
            prompt:
              "Um módulo com MCP73831 vem ajustado para 500 mA. A sua célula é de 400 mAh, e o datasheet dela manda carregar a no máximo 0,5C, metade da capacidade por hora. A corrente do chip é `1000 V / RPROG`. Qual é o menor resistor da série E24, em kΩ, que respeita a célula?",
            answer: 5.1,
            tolerance: 0.01,
            unit: "kΩ",
            hints: [
              "0,5C em uma célula de 400 mAh são 200 mA.",
              "1000 / 0,2 dá 5,0 kΩ, que não existe na E24. Arredonde para o lado que reduz a corrente.",
            ],
            explain:
              "5,1 kΩ dão 196 mA. O valor vizinho de baixo, 4,7 kΩ, já passaria do limite. Com o ajuste de fábrica, a célula receberia mais que o dobro do permitido: funcionaria, esquentaria e perderia capacidade depressa. Trocar esse resistor é a primeira coisa a fazer ao usar um módulo pronto com célula pequena.",
          },
        },
      ],
    },
    {
      id: "o-que-vem-de-fora",
      title: "O que vem de fora",
      covers: [
        "fontes-de-alimentacao-e-potencia--polaridade-reversa",
        "fontes-de-alimentacao-e-potencia--fusivel-efuse-e-surtos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Alguém vai ligar a fonte ao contrário. Um diodo em série resolve e cobra pedágio: 0,7 V no comum, uns 0,4 V no Schottky, o tempo todo. Um MOSFET canal P no positivo faz o mesmo com uma queda de milivolts. Com gate no GND e a fonte certa, ele liga; invertida, desliga. Também dá para pôr um canal N no retorno, e um controlador de diodo ideal faz isso para correntes altas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mosfet-de-costas",
            title: "De que lado fica o dreno?",
            level: "pratica",
            prompt:
              "Você vai usar um AO3401A (canal P, `VGS` máximo de 12 V) para proteger uma entrada de 5 V, com o gate ligado ao GND por um resistor. Todo canal P tem um diodo interno do dreno para a fonte. Como ele entra no circuito?",
            options: [
              {
                text: "Dreno na entrada, fonte na carga",
                correct: true,
                feedback:
                  "Com 5 V certos, o diodo interno conduz primeiro, a carga sobe, o gate fica 5 V abaixo da fonte e o canal abre caminho. Invertida, o diodo bloqueia e o canal não liga.",
              },
              {
                text: "Fonte na entrada, dreno na carga, como em uma chave comum",
                correct: false,
                feedback:
                  "Funciona com a polaridade certa, e o teste rápido engana. Invertida, o diodo interno conduz da carga para a entrada, e a placa recebe a tensão ao contrário.",
              },
              {
                text: "Tanto faz: o canal conduz nos dois sentidos",
                correct: false,
                feedback:
                  "O canal, sim. O diodo interno tem um sentido só, e com o canal desligado é ele que decide se a carga está protegida.",
              },
              {
                text: "Dreno na entrada, com o gate também na entrada",
                correct: false,
                feedback:
                  "Sem diferença entre gate e fonte o canal nunca liga. Sobra o diodo interno, com 0,7 V de queda: você comprou um diodo ruim.",
              },
            ],
            hints: [
              "Desenhe só o diodo interno, do dreno para a fonte, e inverta a alimentação. Ele conduz?",
              "Na ligação certa o diodo aponta no sentido da corrente normal.",
            ],
            explain:
              "É o contrário da posição em que o canal P costuma aparecer como chave, e por isso tanta placa sai errada. Teste com a fonte limitada em 50 mA e a polaridade trocada antes de confiar. Em 24 V, o gate passaria dos 12 V permitidos: acrescente um zener entre gate e fonte.",
          },
        },
        {
          k: "lista",
          items: [
            "Fusível abre e acabou. O rápido protege semicondutor; o retardado tolera o pico de partida de motor e de capacitor grande.",
            "PTC rearmável esquenta, sobe de resistência e volta quando esfria. Um de 0,5 A conduz 0,5 A sem desarmar, a 23 °C, e só garante desarmar em 1,0 A. No meio, ninguém promete nada.",
            "eFuse é um chip: limita a corrente em microssegundos, desliga por temperatura e avisa o firmware.",
            "Diodo TVS na entrada desvia picos rápidos, como o de plugar um cabo longo. Ele não aguenta sobretensão contínua.",
          ],
        },
        {
          k: "texto",
          text: "A ordem na entrada é fusível, TVS, proteção de polaridade, capacitores, regulador. O fusível vem antes do TVS para abrir caso o TVS entre em curto, que é como ele costuma morrer.",
        },
      ],
    },
    {
      id: "o-orcamento-de-energia",
      title: "O orçamento de energia",
      covers: ["fontes-de-alimentacao-e-potencia--medicao-de-consumo"],
      blocks: [
        {
          k: "texto",
          text: "Um dispositivo a bateria passa quase todo o tempo dormindo. A corrente média é a soma de cada corrente vezes o tempo dela, dividida pelo período. A autonomia é a capacidade dividida pela média. Escreva isso antes de escolher a bateria, porque a conta mostra onde vale a pena mexer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "autonomia-do-no",
            title: "Quantos dias o nó dura?",
            level: "pratica",
            prompt:
              "Um nó de 3,3 V com regulador linear usa quatro pilhas NiMH em série: 4,8 V e 2000 mAh. Escreva `autonomia(estados, periodo_ms, sono_ma, regulador_ma, bateria_mah)`, em dias, com uma casa.\n- `estados` é uma lista de pares `(corrente em mA, duração em ms)`. Cada um acontece uma vez por período.\n- No resto do período o nó dorme e gasta `sono_ma`.\n- O regulador gasta `regulador_ma` o tempo todo, além do resto.\n- A bateria entrega `bateria_mah` por inteiro.",
            starter: `def autonomia(estados, periodo_ms, sono_ma, regulador_ma, bateria_mah):
    soma = sum(ma for ma, ms in estados)  # Falta pesar pelo tempo.
    media = soma / len(estados)
    return round(bateria_mah / media / 24, 1)


wifi = [(300, 50), (20, 200)]  # transmite, depois processa
print(autonomia(wifi, 10000, 0.010, 5, 2000))
`,
            solution: `def autonomia(estados, periodo_ms, sono_ma, regulador_ma, bateria_mah):
    acordado_ms = sum(ms for ma, ms in estados)
    carga = sum(ma * ms for ma, ms in estados)
    carga += sono_ma * (periodo_ms - acordado_ms)
    media = carga / periodo_ms + regulador_ma
    return round(bateria_mah / media / 24, 1)


wifi = [(300, 50), (20, 200)]  # transmite, depois processa
print(autonomia(wifi, 10000, 0.010, 5, 2000))
`,
            tests: [
              {
                name: "com LM1117, que gasta 5 mA parado",
                expr: "autonomia([(300, 50), (20, 200)], 10000, 0.010, 5, 2000)",
                expect: "12.1",
                hint: "Some corrente × tempo dos estados e do sono, divida pelo período e só então some o regulador.",
              },
              {
                name: "com MCP1700, que gasta 1,6 µA",
                expr: "autonomia([(300, 50), (20, 200)], 10000, 0.010, 0.0016, 2000)",
                expect: "43.6",
              },
              {
                name: "transmitindo uma vez por minuto",
                expr: "autonomia([(300, 50), (20, 200)], 60000, 0.010, 0.0016, 2000)",
                expect: "253.9",
              },
              {
                name: "o período inteiro acordado, sem sono nenhum",
                expr: "autonomia([(40, 600), (10, 400)], 1000, 7, 0, 2000)",
                expect: "3.0",
                hint: "O sono só ocupa o que sobra do período. Aqui não sobra nada.",
              },
              {
                name: "outra bateria, de 900 mAh, e um sensor que não desliga e gasta 2 mA no sono",
                expr: "autonomia([(80, 100)], 2000, 2.0, 0.0016, 900)",
                expect: "6.4",
              },
              {
                name: "sem acordar nunca, com o LM1117",
                expr: "autonomia([], 1000, 0.010, 5, 2000)",
                expect: "16.6",
                hint: "Lista vazia não pode quebrar a conta: o período inteiro é sono.",
              },
            ],
            hints: [
              "O tempo dormindo é `periodo_ms` menos a soma das durações.",
              "`media = (soma de ma × ms + sono_ma × tempo dormindo) / periodo_ms + regulador_ma`.",
            ],
            explain:
              "Olhe o último teste: com um LM1117, um nó que nunca acorda ainda esgota a bateria em 17 dias. Trocar o regulador rendeu mais que qualquer otimização de código. O MCP1700, porém, só dá 250 mA, menos que o pico de 300: aqui entraria outro LDO econômico ou um capacitor de reserva. E a pilha NiMH comum perde carga sozinha em poucos meses, então os 254 dias são otimistas. A conta em mAh só vale com regulador linear, em que a corrente que entra é a que sai.",
          },
        },
        {
          k: "texto",
          text: "Depois, meça. O multímetro em série mede corrente pela queda em um resistor interno, a burden voltage. Na escala de microampères esse resistor é grande: quando o chip acorda, a queda derruba a alimentação e ele reinicia por causa do medidor. E o visor mostra uma média lenta, sem os picos. Para ver o perfil, use um shunt pequeno com amplificador ou um medidor próprio, que troca de escala sozinho.",
        },
      ],
    },
  ],
  challenge: {
    kind: "registrador",
    id: "medidor-de-consumo-ina219",
    title: "Configure o medidor de consumo",
    level: "desafio",
    prompt:
      "Você vai conferir o orçamento com um INA219 em um shunt de 0,1 Ω, no positivo de uma célula Li-ion de até 4,2 V. O modem do nó puxa picos de 1,2 A.\n- Na tensão, use a menor faixa que cobre a célula.\n- No shunt, use a faixa mais sensível que não satura no pico.\n- Mantenha a tensão em 12 bits, sem média, e a medição contínua das duas grandezas.\n- No shunt, use a maior média que ainda permita um par completo, shunt e tensão, em menos de 10 ms.",
    register: {
      name: "INA219 Configuration (0x00)",
      bits: 16,
      initial: 0x399f,
      fields: [
        {
          name: "RST",
          high: 15,
          low: 15,
          values: { "0": "operação normal", "1": "reinicia o chip" },
          text: "Reset por software.",
        },
        {
          name: "BRNG",
          high: 13,
          low: 13,
          values: { "0": "até 16 V", "1": "até 32 V" },
          text: "Faixa da medida de tensão.",
        },
        {
          name: "PG",
          high: 12,
          low: 11,
          values: { "0b00": "±40 mV", "0b01": "±80 mV", "0b10": "±160 mV", "0b11": "±320 mV" },
          text: "Faixa da tensão no shunt.",
        },
        {
          name: "BADC",
          high: 10,
          low: 7,
          values: {
            "0b0011": "12 bits, 0,53 ms",
            "0b1010": "média de 4, 2,13 ms",
            "0b1100": "média de 16, 8,51 ms",
          },
          text: "Resolução e média da tensão.",
        },
        {
          name: "SADC",
          high: 6,
          low: 3,
          values: {
            "0b0011": "12 bits, 0,53 ms",
            "0b1010": "média de 4, 2,13 ms",
            "0b1011": "média de 8, 4,26 ms",
            "0b1100": "média de 16, 8,51 ms",
            "0b1101": "média de 32, 17,02 ms",
          },
          text: "Resolução e média do shunt.",
        },
        {
          name: "MODE",
          high: 2,
          low: 0,
          values: {
            "0b000": "desligado",
            "0b101": "só shunt, contínuo",
            "0b111": "shunt e tensão, contínuo",
          },
          text: "O que é medido e quando.",
        },
      ],
    },
    target: 0x11e7,
    hints: [
      "Calcule a tensão no shunt com 1,2 A. Qual é a primeira faixa que a contém?",
      "120 mV não cabem em ±80 mV. Para o tempo, o chip mede uma grandeza depois da outra: some 0,53 ms da tensão à média do shunt.",
      "`BRNG` em 0, `PG` em 10, `BADC` como está, `SADC` em 1100 e `MODE` como está.",
    ],
    explain:
      "O valor é `0x11E7`. Um par sai a cada 9,0 ms, e com isso você vê a transmissão de 50 ms com vários pontos. Agora o limite do instrumento: cada passo do shunt vale 10 µV, ou 0,1 mA. O sono de 10 µA é dez vezes menor que um passo, e este medidor vai mostrar zero. Meça o sono com outro aparelho, ou com um shunt bem maior enquanto o nó só dorme. O INA219 lê a tensão do lado da carga, depois do shunt: os 120 mV do pico também saem do que chega ao nó.",
  },
  recap: [
    "Teste pilha com carga. Sem carga você mede só a tensão em repouso.",
    "LDO para pouca sobra e pouco ruído. Buck, boost ou buck-boost quando a diferença ou a corrente crescem.",
    "`TJ = TA + (Vin - Vout) × I × θJA`: o calor limita a corrente antes do número da primeira página.",
    "Lítio pede carregador próprio, proteção na célula e alguém por perto. Célula estufada vai para a coleta.",
    "Contra polaridade invertida, canal P com o dreno na entrada.",
    "Em nó a bateria, o consumo parado do regulador pode decidir a autonomia.",
  ],
};
