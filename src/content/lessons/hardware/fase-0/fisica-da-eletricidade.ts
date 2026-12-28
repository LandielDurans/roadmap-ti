import type { Lesson } from "@/domain/lesson";

// Conferido em: NIOSH 98-131 (efeitos da corrente de 60 Hz pelo tórax e resistência da pele a 120 V),
// NIST Handbook 100 (cobre recozido: 0,017241 Ω·mm²/m a 20 °C e 0,00393 por °C), CODATA (carga do
// elétron), manual do simulador Falstad (cores e pontos). Velocidade dos elétrons calculada para
// 1 A em 1 mm² de cobre, com um elétron livre por átomo.
export const lesson: Lesson = {
  topicId: "fisica-da-eletricidade",
  opening:
    "O carregador portátil promete 10.000 mAh em letra grande. Ao lado da saída, em letra miúda, está escrito 5 V e 6.000 mAh. O seu celular tem bateria de 5.000 mAh, e você quer saber quantas cargas leva na mochila: duas ou uma? Nenhuma das duas etiquetas mente.",
  goal: "No fim você compara baterias pela energia, calcula quanto um fio rouba da tensão, acha uma medida impossível com Kirchhoff, prevê o pico de uma bobina que desliga e escolhe dois resistores que aquecem na medida sem esvaziar a bateria.",
  chapters: [
    {
      id: "duas-etiquetas-nenhuma-mentira",
      title: "Duas etiquetas, nenhuma mentira",
      covers: [
        "fisica-da-eletricidade--tensao-e-potencial",
        "fisica-da-eletricidade--potencia-e-energia",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Pense numa escada. O que cansa não é a altura do degrau onde você está, e sim quanto você subiu. Tensão é a altura elétrica entre dois pontos: quanta energia cada porção de carga ganha ou perde ao ir de um para o outro. Um volt é um joule por coulomb. Por isso não existe tensão "num ponto": quando alguém diz que um fio está em 5 V, está comparando com a referência que escolheu, o GND.',
        },
        {
          k: "texto",
          text: "Corrente, em ampères, é quanta carga passa por segundo. Multiplique as duas e aparece quanta energia passa por segundo, a potência: `P = V × I`, em watts. Potência vezes tempo é energia. Um joule é um watt durante um segundo; um watt-hora (Wh) são 3.600 joules.",
        },
        {
          k: "texto",
          text: "Agora leia as etiquetas. Miliampère-hora conta carga, e não energia: falta dizer a que tensão ela sai. A célula de lítio lá dentro trabalha em 3,7 V, e 10 Ah × 3,7 V dão 37 Wh. Na saída, 6 Ah × 5 V dão 30 Wh. Quase a mesma energia, contada em alturas diferentes. A maior parte dos 7 Wh que faltam vira calor no circuito que sobe 3,7 para 5 V.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "quantas-cargas-na-mochila",
            title: "Quantas cargas na mochila?",
            level: "pratica",
            prompt:
              "Complete as duas contas, trocando só o que vem depois de cada `return`.\n- `energia_wh(mah, volts)`: energia em watt-hora de uma bateria.\n- `cargas(saida_mah, saida_v, celular_mah, celular_v)`: quantas cargas do celular a saída do carregador rende. Pode dar número quebrado. O celular aproveita 80% da energia que recebe.\nUse a primeira função dentro da segunda. Não arredonde.",
            starter: `def energia_wh(mah, volts):
    return mah


def cargas(saida_mah, saida_v, celular_mah, celular_v):
    # O engano da etiqueta: compara mAh com mAh.
    return saida_mah / celular_mah


print(cargas(6000, 5, 5000, 3.85))
`,
            solution: `def energia_wh(mah, volts):
    return mah / 1000 * volts


def cargas(saida_mah, saida_v, celular_mah, celular_v):
    recebida = energia_wh(saida_mah, saida_v) * 0.8
    return recebida / energia_wh(celular_mah, celular_v)


print(cargas(6000, 5, 5000, 3.85))
`,
            tests: [
              {
                name: "10.000 mAh em 3,7 V são 37 Wh",
                expr: "round(energia_wh(10000, 3.7), 6)",
                expect: "37.0",
                hint: "Passe de mAh para Ah antes de multiplicar pela tensão.",
              },
              {
                name: "uma bateria de drone, 2.200 mAh em 11,1 V, guarda 24,42 Wh",
                expr: "round(energia_wh(2200, 11.1), 6)",
                expect: "24.42",
              },
              {
                name: "a saída da abertura rende 1,25 carga",
                expr: "round(cargas(6000, 5, 5000, 3.85), 2)",
                expect: "1.25",
                hint: "Divida energia por energia. E desconte os 20% que o celular não aproveita.",
              },
              {
                name: "saída em 9 V com os mesmos mAh rende mais",
                expr: "round(cargas(6000, 9, 5000, 3.85), 2)",
                expect: "2.24",
                hint: "A tensão da saída entra na conta.",
              },
              {
                name: "nenhuma das duas funções arredonda",
                expr: "[round(energia_wh(1234, 3.7), 6), round(cargas(6000, 5, 5000, 3.85), 5)]",
                expect: "[4.5658, 1.24675]",
                hint: "Devolva o resultado da divisão como ele sai. Quem arredonda é quem mostra.",
              },
              {
                name: "bateria menor, outra tensão",
                expr: "round(cargas(3000, 5, 1000, 3.7), 2)",
                expect: "3.24",
              },
            ],
            hints: [
              "Wh é Ah vezes V, e um Ah são 1.000 mAh.",
              "Cargas é energia que chega dividida pela energia que cabe.",
              "`return energia_wh(saida_mah, saida_v) * 0.8 / energia_wh(celular_mah, celular_v)`",
            ],
            explain:
              "Uma carga e um quarto, e não duas. Repare que o drone guarda 24 Wh com 2.200 mAh, mais que o celular com 5.000: comparar baterias de tensões diferentes por mAh não diz nada. Todo número de bateria é nominal. No frio, com corrente alta ou com a bateria velha, sai menos.",
          },
        },
      ],
    },
    {
      id: "o-que-anda-no-fio",
      title: "O que anda no fio",
      covers: ["fisica-da-eletricidade--carga-e-campo"],
      blocks: [
        {
          k: "texto",
          text: "A matéria é feita de cargas positivas e negativas em quantidades quase iguais. Quando uma parte sobra de um lado, aparece força: cargas iguais se repelem, opostas se atraem, e a força cai com o quadrado da distância (lei de Coulomb). O jeito prático de pensar é o campo elétrico: uma carga muda o espaço em volta, e qualquer outra que passe por ali é empurrada.",
        },
        {
          k: "texto",
          text: "Carga se mede em coulombs. Um elétron tem tão pouca que 1 C são 6,24 × 10¹⁸ deles. No metal, parte dos elétrons anda solta: é um condutor. No plástico e no vidro, ficam presos: isolantes. O silício fica no meio do caminho, e uma pitada de outro elemento decide quanto ele conduz. É esse controle que faz do semicondutor a matéria-prima de todo chip.",
        },
        {
          k: "pense",
          question:
            "Num fio de cobre de 1 mm² com 1 A, os elétrons avançam em média 0,07 mm por segundo. Por que a lâmpada acende na hora?",
          answer:
            "Porque o fio já está cheio deles. Ao fechar o circuito, o campo se espalha pelo fio quase à velocidade da luz e todos começam a andar juntos, inclusive os que já estavam na lâmpada. É como abrir a torneira de uma mangueira cheia: a água que sai primeiro é a que estava na ponta.",
        },
      ],
    },
    {
      id: "o-caminho-resiste",
      title: "O caminho resiste",
      covers: [
        "fisica-da-eletricidade--corrente",
        "fisica-da-eletricidade--resistencia-e-lei-de-ohm",
      ],
      blocks: [
        {
          k: "texto",
          text: "Por convenção, a corrente sai do positivo e volta pelo negativo. Os elétrons vão ao contrário, porque a carga deles é negativa, mas a conta dá o mesmo resultado e todo desenho usa a seta convencional. Se o sentido não muda, é corrente contínua (CC): pilha, USB, placa. Se vai e volta, é alternada (CA): a tomada.",
        },
        {
          k: "texto",
          text: "Os elétrons esbarram nos átomos do caminho, e cada esbarrão vira calor. Resistência mede isso. Em boa parte dos materiais ela é uma constante, e vale a lei de Ohm: `V = R × I`. Dobre a tensão, dobra a corrente. O calor é `P = I² × R`, ou `V² / R`: dobrar a corrente quadruplica o calor.",
        },
        {
          k: "texto",
          text: "Um fio também é resistor: `R = ρ × comprimento / seção`. No cobre a 20 °C, `ρ` vale 0,0172 Ω para cada metro de um fio de 1 mm², e sobe 0,4% por grau. Fio longo resiste mais, fio grosso resiste menos. É por isso que um cabo fino esquenta com corrente alta, e que uma trilha de placa, muito mais fina que um fio, precisa de largura.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-fita-que-chega-fraca",
            title: "A fita que chega fraca",
            level: "pratica",
            prompt:
              "Uma fita de LED de 12 V puxa 3 A e fica a 5 metros da fonte. O cabo é de cobre, com dois fios de 0,5 mm². Use `ρ` = 0,0172 Ω·mm²/m. Quantos volts chegam à fita? Uma casa decimal.",
            answer: 10.97,
            tolerance: 0.06,
            unit: "V",
            hints: [
              "Quantos metros de cobre a corrente percorre, da fonte até a fita e de volta?",
              "São 10 metros: `R = 0,0172 × 10 / 0,5`. A tensão que fica no fio é `R × I`.",
              "0,344 Ω com 3 A seguram 1,03 V.",
            ],
            explain:
              "Chegam 11,0 V, e 3,1 W viram calor no cabo. Quem esquece o fio de volta acha 11,5 V. Com fio de 2,5 mm², a perda cai para 0,2 V. A mesma conta explica o cabo USB comprido que faz a placa reiniciar quando o rádio liga.",
          },
        },
        {
          k: "pense",
          question:
            "Um chuveiro de 5.500 W existe em 127 e em 220 V. A água sai igual. Em qual dos dois o fio da parede precisa ser mais grosso?",
          answer:
            "No de 127 V. Ele puxa 43 A, contra 25 A no de 220. No mesmo fio, isso seria três vezes mais calor, porque a corrente entra ao quadrado. É conta para entender a bitola, e não convite: instalação de chuveiro é serviço de eletricista.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Nem tudo obedece a Ohm",
          text: "LED e diodo quase não conduzem até uma certa tensão e, dali em diante, disparam: dobrar a tensão num LED não dobra a corrente, queima o LED. Lâmpada de filamento tem resistência baixa quando fria e muito mais alta quando acesa. Para esses, use a curva do datasheet, e não `V / I` medido num ponto só.",
        },
      ],
    },
    {
      id: "o-que-entra-sai",
      title: "O que entra, sai",
      covers: ["fisica-da-eletricidade--leis-de-kirchhoff"],
      blocks: [
        {
          k: "texto",
          text: "As duas leis de Kirchhoff são contabilidade. Carga não some nem se acumula num fio: num ponto em que três fios se encontram, a corrente que chega é igual à que sai. Energia também não some: dando a volta completa num circuito, tudo o que a fonte subiu as peças desceram. A soma das quedas é igual à tensão da fonte.",
        },
        {
          k: "texto",
          text: "Um exemplo que cabe na cabeça: 5 V com 1 kΩ e 2,2 kΩ em série. É um caminho só, então a corrente é a mesma nos dois: 5 V / 3,2 kΩ = 1,56 mA. As quedas são 1,56 V e 3,44 V, e somam 5. Faça essa soma sempre. Ela acusa medida errada antes de você culpar a peça.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-medida-impossivel",
            title: "A medida impossível",
            level: "pratica",
            prompt:
              "Dois ramos saem da mesma fonte de 5 V e voltam para ela. O ramo A tem um resistor de 1,5 kΩ e um LED. O ramo B tem dois resistores, de 1 kΩ e de 2,2 kΩ. Alguém anotou as medidas, e uma delas não pode ser verdade. Marque só a linha errada.",
            lang: "texto",
            code: `Fonte: 5,00 V, fornecendo 3,56 mA
Ramo A, resistor de 1,5 kohm: 3,00 V e 2,00 mA
Ramo A, LED: 2,00 V e 2,00 mA
Ramo B, resistor de 1 kohm: 1,56 V e 1,56 mA
Ramo B, resistor de 2,2 kohm: 2,44 V e 1,56 mA`,
            lines: [5],
            hints: [
              "Some as quedas de cada ramo. Os dois estão ligados à mesma fonte: quanto cada soma precisa dar?",
              "O ramo B não fecha. Qual dos dois resistores dele obedece à lei de Ohm com a corrente anotada?",
            ],
            explain:
              "O ramo B soma 4,00 V, e faltam 1,00. No resistor de 1 kΩ, 1,56 mA pedem 1,56 V: confere. No de 2,2 kΩ pediriam 3,44 V, então o 2 foi um 3 mal lido. As correntes fecham no nó: 2,00 + 1,56 = 3,56 mA. Duas leis bastaram para apontar o dígito, sem medir de novo.",
          },
        },
      ],
    },
    {
      id: "guardar-num-campo",
      title: "Guardar energia num campo",
      covers: ["fisica-da-eletricidade--capacitancia"],
      blocks: [
        {
          k: "texto",
          text: "Ponha duas placas de metal frente a frente, separadas por um isolante fino, o dielétrico. Carga se junta de um lado, falta do outro, e o campo entre elas guarda energia: `E = ½ × C × V²`. Isso é um capacitor, e C, em farads, diz quanta carga cabe por volt. A tensão impressa nele é o limite do isolante. Passou dela, o isolante fura.",
        },
        {
          k: "texto",
          text: "Como a tensão está ao quadrado, ela manda. Um capacitor de 220 µF guarda 2,75 mJ em 5 V. Em 311 V, os mesmos 220 µF guardam 10,6 J, quase quatro mil vezes mais. É a diferença entre uma peça de placa e o que há dentro de uma fonte de tomada, e o motivo de não se abrir uma.",
        },
        {
          k: "texto",
          text: "Para a tensão mudar, a carga precisa chegar, e isso leva tempo: `i = C × dv/dt`. O capacitor resiste a mudança brusca. Um simulador como o Falstad resolve isso em passos pequenos: calcula a corrente de agora, vê quanto a tensão sobe em um instante e repete. No desenho dele, verde é tensão positiva, cinza é o GND e os pontos amarelos são a corrente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-simulador-por-dentro",
            title: "O simulador por dentro",
            level: "pratica",
            prompt:
              "Este é um simulador de três passos. Uma fonte de 5 V carrega um capacitor de 1000 µF por um resistor de 1 kΩ, e cada passo vale meio segundo. As três linhas recuadas se repetem 3 vezes, e `round(v, 3)` arredonda `v` em 3 casas. O que ele escreve? Um número por linha.",
            lang: "python",
            code: `v = 0
for passo in range(3):
    i = (5 - v) / 1000
    v = v + i / 0.001 * 0.5
    print(round(v, 3))`,
            accept: ["2.5\n3.75\n4.375", "2,5\n3,75\n4,375"],
            hints: [
              "A linha do `i` é a lei de Ohm: o resistor fica com o que falta para 5 V. Comece com `v` = 0.",
              "No primeiro passo, `i` é 0,005 A e `v` sobe 0,005 / 0,001 × 0,5 = 2,5 V.",
              "Cada passo some metade do que faltava para 5.",
            ],
            explain:
              "A corrente cai porque a tensão que falta diminui, e a carga vai ficando mais lenta. É a exponencial nascendo de duas regras simples. A curva de verdade daria 1,97 V no primeiro meio segundo: com passos de 0,5 s o erro é grande, e com passos mil vezes menores ele some. Simulador também arredonda.",
          },
        },
      ],
    },
    {
      id: "a-bobina-nao-gosta-de-parar",
      title: "A bobina não gosta de parar",
      covers: ["fisica-da-eletricidade--magnetismo-e-indutancia"],
      blocks: [
        {
          k: "texto",
          text: "Corrente num fio cria um campo magnético em volta; enrole o fio e o campo se concentra. O contrário também acontece: campo magnético que muda empurra corrente num fio próximo (lei de Faraday). Um transformador são as duas coisas juntas: corrente alternada numa bobina, campo que muda, tensão na bobina vizinha. Com corrente contínua o campo fica parado, e nada passa.",
        },
        {
          k: "texto",
          text: "O campo de uma bobina guarda energia, `E = ½ × L × I²`, e ela só devolve essa energia mantendo a corrente andando. Quem mede essa teimosia é a indutância L, em henrys: `v = L × di/dt`. Se a corrente muda devagar, a tensão é pequena. Se você abre a chave, a corrente tem microssegundos para sumir, e a bobina cria a tensão que for preciso para continuar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-pico-do-rele",
            title: "O pico do relé",
            level: "pratica",
            prompt:
              "Uma bobina de 10 mH conduz 0,5 A em um circuito de 12 V. A chave abre, e a corrente vai a zero em 10 µs. Que tensão a bobina cria nesse instante, em volts? Responda sem o sinal.",
            answer: 500,
            tolerance: 1,
            unit: "V",
            hints: [
              "A tensão da fonte não entra na conta. Só a indutância e a velocidade da mudança.",
              "`di/dt` é 0,5 A em 10 × 10⁻⁶ s, ou 50.000 A/s.",
            ],
            explain:
              "Quinhentos volts num circuito de 12. É a faísca que se vê ao desligar um motor, e o que mata o transistor que aciona um relé. Um diodo ao lado da bobina dá à corrente um caminho em círculo: ela some devagar, a mudança fica lenta e o pico desaparece. É o diodo de roda-livre. Monte os dois casos no Falstad e compare.",
          },
        },
        {
          k: "texto",
          text: "Motor girando também é bobina em campo que muda, e gera uma tensão contra a que o alimenta, a força contraeletromotriz. Na partida ela é zero, e a corrente dispara. Motor travado fica nesse estado até queimar. É também por isso que motor soltando a carga devolve energia para a fonte.",
        },
      ],
    },
    {
      id: "a-tomada-vai-e-volta",
      title: "A tomada vai e volta",
      covers: ["fisica-da-eletricidade--corrente-alternada"],
      blocks: [
        {
          k: "texto",
          text: "Na tomada a tensão sobe, desce, inverte e volta, 60 vezes por segundo. Se ela muda o tempo todo, o que quer dizer 220 V? Quer dizer o valor que esquenta igual a 220 V contínuos: o eficaz. Para uma senoide, o pico é o eficaz vezes `√2`. Fabricante de lâmpada, disjuntor e chuveiro pensa em calor, e por isso a rede se especifica assim, 127 ou 220 V conforme a região.",
        },
        {
          k: "texto",
          text: "Por que complicar, se toda placa quer corrente contínua? Porque só corrente que muda atravessa um transformador, e é ele que permite mandar energia longe. Mil watts em 100 V são 10 A; em 10.000 V, um décimo de ampère. Como o calor no cabo vai com o quadrado da corrente, sobe-se a tensão na saída da usina e baixa-se de novo perto da sua casa.",
        },
        {
          k: "texto",
          text: "O carregador do celular faz o caminho de volta. Quatro diodos viram a metade negativa da onda para cima, um capacitor enche os vales entre um pico e outro, e um circuito baixa o resultado para 5 V contínuos. Esse capacitor fica carregado com o pico da rede, e não some no instante em que você tira da tomada. É um dos motivos de a caixa vir selada, e assim ela fica.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "os-numeros-da-tomada",
            title: "Os números da tomada",
            level: "aquecimento",
            prompt:
              "No papel, sem medir nada: a rede é uma senoide de 220 V e 60 Hz. Ligue cada valor ao nome dele.",
            pairs: [
              { left: "220 V", right: "Eficaz: a que esquentaria igual, se fosse contínua" },
              { left: "311 V", right: "Pico: a maior distância até o zero" },
              { left: "622 V", right: "Pico a pico: do fundo até o topo" },
              { left: "0 V", right: "Média ao longo de um ciclo inteiro" },
              { left: "16,7 ms", right: "Período: o tempo de uma volta completa" },
            ],
            hints: [
              "Multiplique 220 por 1,414. E dobre.",
              "A onda passa tanto tempo acima do zero quanto abaixo.",
            ],
            explain:
              "O que vem depois do retificador precisa aguentar os 311, e não os 220: um capacitor para 250 V contínuos ali estoura. A média zero explica por que um multímetro em tensão contínua marca quase nada numa tomada viva. O visor zerado, na função errada, é uma das formas de alguém se machucar.",
          },
        },
      ],
    },
    {
      id: "o-corpo-tambem-conduz",
      title: "O corpo também conduz",
      covers: ["fisica-da-eletricidade--fisica-do-choque"],
      blocks: [
        {
          k: "texto",
          text: "Quem fere é a corrente que atravessa o corpo, e pouca basta, porque ela imita os sinais que comandam músculos e coração. A tabela vem do NIOSH, o instituto americano de saúde ocupacional, e vale para corrente alternada de 60 Hz passando pelo tórax.",
        },
        {
          k: "tabela",
          caption: "Efeitos estimados da corrente de 60 Hz pelo tórax (NIOSH 98-131)",
          head: ["Corrente", "Efeito"],
          rows: [
            ["1 mA", "Mal se percebe"],
            ["16 mA", "Limite em que um homem adulto médio ainda consegue soltar"],
            ["20 mA", "Paralisia dos músculos da respiração"],
            ["100 mA", "Início da fibrilação: o coração treme e não bombeia"],
          ],
        },
        {
          k: "texto",
          text: "Quem decide a corrente é a tensão dividida pela resistência do caminho. No mesmo documento, a pele seca chega a 100.000 Ω, e a molhada ou ferida cai para 1.000 Ω. Em 120 V, isso separa 1 mA de 120 mA. Suor, área de contato, um corte no dedo: nada disso você controla. Por isso não existe tomada segura, nem em 127 V. Os seus projetos ficam na tensão pequena que sai de uma fonte pronta e certificada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ja-tomei-e-nao-foi-nada",
            title: "Já tomei e não foi nada",
            level: "pratica",
            prompt:
              'Um colega já encostou num fio de 127 V, com a mão seca, e só levou um susto. Agora quer trocar uma peça com a tomada ligada, porque "127 não mata". Que resposta explica o erro dele?',
            options: [
              {
                text: "Ele tem razão em 127 V. O risco começa em 220 V, onde a tensão passa do limite do corpo",
                correct: false,
                feedback:
                  "Não há limite de tensão do corpo. Com pele molhada, 127 V passam de 100 mA, a faixa em que o coração para de bombear.",
              },
              {
                text: "Foi sorte da pele seca. Com suor, a mesma tomada faz passar muito mais corrente",
                correct: true,
                feedback:
                  "A tensão era a mesma. O que o salvou foi a resistência do caminho, que pode mudar cem vezes de um dia para o outro.",
              },
              {
                text: "O corpo se acostuma, então a segunda vez é menos perigosa do que a primeira",
                correct: false,
                feedback:
                  "Coração não cria tolerância a corrente. Cada contato é um sorteio novo, com outra pele e outro caminho.",
              },
              {
                text: "Basta usar uma mão só, porque assim a corrente não encontra caminho pelo corpo",
                correct: false,
                feedback:
                  "O caminho pode ser da mão para o pé. O hábito de uma mão só não torna seguro trabalhar em rede ligada.",
              },
            ],
            hints: [
              "Na lei de Ohm, o que mudou entre um dia e o outro: V ou R?",
              "Compare 127 V sobre 100.000 Ω e sobre 1.000 Ω.",
            ],
            explain:
              "127 V sobre 1.000 Ω são 127 mA. A conta não serve para achar uma situação segura; serve para mostrar que ela não existe. Desligar, tirar da tomada e conferir é o único plano, e quem mexe na instalação da casa é profissional habilitado.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "circuito",
    id: "a-lente-que-nao-pode-embacar",
    title: "A lente que não pode embaçar",
    level: "desafio",
    prompt:
      "Uma câmera fica ao relento, e a lente embaça de madrugada. Você tem uma bateria de 9 V e 500 mAh e dois resistores em série: R1, encostado na lente, esquenta; R2 embaixo dele dá a tensão que avisa o circuito de que o aquecedor está ligado.\n- A lente precisa de pelo menos 0,16 W em R1.\n- O aviso, a tensão sobre R2, fica entre 2,75 e 3,25 V.\n- A bateria precisa durar 15 horas: descubra a corrente máxima.\nFaça a conta no papel e depois escolha R1 e R2.",
    circuit: { model: "divisor", vin: 9 },
    goals: [
      { name: "Calor para a lente", measure: "pr1", min: 160, unit: "mW" },
      { name: "Tensão do aviso", measure: "vout", min: 2.75, max: 3.25, unit: "V" },
      { name: "A bateria chega ao amanhecer", measure: "current", max: 33.3, unit: "mA" },
    ],
    solution: { r1: 200, r2: 100 },
    hints: [
      "Comece pela bateria: 500 mAh em 15 horas dão que corrente? Isso fixa o menor valor de R1 + R2.",
      "O aviso pede que R2 fique com um terço da tensão. Que relação entre R1 e R2 faz isso?",
      "R1 é o dobro de R2. R1 fica com 6 V: escolha um valor em que `6² / R1` passe de 0,16 W e a soma dos dois não desça de 270 Ω.",
    ],
    explain:
      "Com 200 Ω e 100 Ω passam 30 mA, R1 solta 0,18 W e o aviso fica em 3,0 V. Energia, Kirchhoff e Ohm entraram na mesma decisão: a bateria limitou a soma, o aviso fixou a razão, o calor limitou por cima. Na bancada, R1 seria de 1/2 W, porque 0,18 W num resistor de 1/4 W é viver perto do limite. E a bateria real entrega menos no frio da madrugada: teste antes de confiar.",
  },
  recap: [
    "Tensão é diferença entre dois pontos, energia por carga. Corrente é carga por segundo.",
    "mAh só vira energia multiplicado pela tensão. Compare baterias em Wh.",
    "O fio também é resistor, e a corrente passa por ele na ida e na volta.",
    "Some correntes no nó e quedas na volta. Se não fecha, há uma medida errada ou uma peça esquecida.",
    "Capacitor resiste a mudar de tensão; bobina, a mudar de corrente. Interrompida, ela cria o pico.",
    "Quem fere é a corrente, e ela depende de uma pele que você não controla. Projeto de estudo fica depois de uma fonte pronta e certificada.",
  ],
};
