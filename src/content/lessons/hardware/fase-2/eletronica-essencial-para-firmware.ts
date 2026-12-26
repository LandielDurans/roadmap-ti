import type { Lesson } from "@/domain/lesson";

// Folhas de dados usadas: ST STM32F411 (tabelas 11, 12, 53 e 54) e RM0383 (GPIOx_PUPDR), Infineon
// IRF520N e IRLZ44N, onsemi 2N7000 e 2N3904, AOS AO3400A, Diotec BC337, Kingbright WP7113ID,
// Songle SRD-05VDC, Omron G5LE, Sharp PC817, TI SN74HC04 e SN74HCT04, onsemi 1N4148, 1N5817 e
// 1N4007. Pinos FT e TT: nota de aplicação AN4899 da ST.
export const lesson: Lesson = {
  topicId: "eletronica-essencial-para-firmware",
  opening:
    "O módulo com um IRF520 ligava a fita de LED de 12 V sem reclamar quando o pino era de um Arduino de 5 V. Você trocou a placa por uma de 3,3 V e manteve o código. Agora a fita acende fraca, e o transistor queima o dedo em um minuto. Uma linha do datasheet já avisava, e é provável que você tenha lido a linha errada.",
  goal: "No fim você dimensiona o resistor de um LED e de uma base, escolhe um MOSFET pela linha certa do datasheet, escolhe o diodo que protege uma bobina, decide com números como ligar 5 V com 3,3 V e revisa um esquema antes de energizar.",
  chapters: [
    {
      id: "o-pino-tem-limite",
      title: "O pino tem um limite",
      covers: [
        "eletronica-essencial-para-firmware--gpio-por-dentro",
        "eletronica-essencial-para-firmware--leds-e-resistor-limitador",
      ],
      blocks: [
        {
          k: "texto",
          text: "Dentro de um pino de saída há dois transistores: um liga o pino à alimentação, o outro ao GND. Escrever 1 ou 0 no registrador escolhe qual conduz. Eles têm resistência: quanto mais corrente você pede, mais o nível se afasta do ideal.",
        },
        {
          k: "comparacao",
          left: {
            title: "Push-pull",
            verdict: "neutro",
            text: "Os dois transistores trabalham. O pino empurra para 3,3 V e puxa para 0. Serve para LED, gate e sinal rápido. Duas saídas assim no mesmo fio, uma em 1 e outra em 0, são um curto.",
          },
          right: {
            title: "Open-drain",
            verdict: "neutro",
            text: "Só o transistor de baixo trabalha: o pino puxa para 0 ou solta o fio. O 1 vem de um resistor externo, na tensão que esse resistor usar. Vários pinos podem dividir a linha, como no I2C.",
          },
        },
        {
          k: "texto",
          text: "O datasheet do STM32F411 traz dois números de corrente. Nas condições de operação, um pino comum garante 8 mA com o nível a até 0,4 V do ideal. Em `absolute maximum ratings` aparece 25 mA por pino e 120 mA somando todos. Passou do segundo, o fabricante não promete que o chip sobrevive. Projete pelo primeiro.",
        },
        {
          k: "texto",
          text: "Cada pino tem ainda uma proteção interna, feita para um pico de estática. Ela não segura uma ligação errada permanente. E não conte com um diodo do pino até o `VDD`: nos pinos `FT` e `TT` do STM32 ele não existe, e a ST recomenda um externo quando a tensão pode passar do limite.",
        },
        {
          k: "texto",
          text: "O LED é o primeiro cliente do pino. Abaixo de uma tensão, `VF`, ele quase não conduz, e acima dela a corrente dispara. Quem limita é o resistor em série, `R = (VCC - VF) / I`. Os LEDs vermelhos comuns ficam perto de 1,9 V, e 5 mA já dão um indicador visível. Azul e branco pedem uns 3 V, e em um pino de 3,3 V sobra pouco para o resistor trabalhar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "led-no-painel",
            title: "Um LED em um painel de 24 V",
            level: "aquecimento",
            prompt:
              "Um LED vermelho (`VF` de 1,9 V) vai indicar que o painel de 24 V está ligado. Ele precisa de pelo menos 4 mA para ser visto de longe. O resistor disponível é de 1/4 W, e a regra da casa é usar no máximo metade da potência nominal. Escolha R.",
            circuit: { model: "led", vin: 24, vf: 1.9 },
            goals: [
              { name: "Visível de longe", measure: "current", min: 4, unit: "mA" },
              { name: "Metade da potência do resistor", measure: "pr", max: 125, unit: "mW" },
            ],
            solution: { r: 4700 },
            hints: [
              "Quase toda a tensão sobra para o resistor. Mais corrente dá mais luz e mais calor nele.",
              "Com 22,1 V sobre R, 4 mA pedem até 5,5 kΩ. E `22,1² / R` fica em 125 mW com 3,91 kΩ: o valor comercial de 3,9 kΩ passa por um triz.",
            ],
            explain:
              "Com 4,7 kΩ passam 4,7 mA e o resistor dissipa 104 mW. O LED usa 9 mW dos 113 mW que saem da fonte: o resto é calor. Em 3,3 V ninguém pensa na potência do resistor; em 24 V ela decide a peça. Para fita ou LED de potência, a corrente passa do que qualquer pino entrega, e aí entra um transistor.",
          },
        },
      ],
    },
    {
      id: "entrada-solta-e-antena",
      title: "Entrada solta é antena",
      covers: ["eletronica-essencial-para-firmware--pull-up-pull-down-e-debounce"],
      blocks: [
        {
          k: "texto",
          text: "Uma entrada quase não consome corrente, então qualquer campo elétrico decide o nível dela. Um botão aberto deixa o fio solto. O resistor de pull-up segura o pino em 1 enquanto o botão está aberto, e o botão ganha dele quando liga o pino ao GND. Se o botão liga à alimentação, o papel é do pull-down, e o repouso fica em 0.",
        },
        {
          k: "texto",
          text: "Quase todo microcontrolador traz os dois resistores dentro do pino. No STM32F411 eles têm 40 kΩ típicos, podendo ir de 30 a 50. Bastam para um botão na placa. Com um metro de fio perto de um motor, use um externo de 4,7 kΩ ou menos: quanto menor, mais corrente o ruído precisa para mover a linha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "pull-de-cada-botao",
            title: "Dois botões, duas ligações",
            level: "pratica",
            prompt:
              "Em um STM32F411, o botão de PA0 liga o pino ao GND quando apertado, e o de PA1 liga o pino a 3,3 V. Não há resistor na placa. Ative em cada pino o resistor interno que dá um repouso definido, sem mudar os pinos que o depurador usa.",
            register: {
              name: "GPIOA->PUPDR",
              bits: 32,
              initial: 0x64000000,
              fields: [
                {
                  name: "PUPDR15",
                  high: 31,
                  low: 30,
                  values: { "0b00": "nenhum", "0b01": "pull-up", "0b10": "pull-down" },
                  text: "PA15, do depurador JTAG.",
                },
                {
                  name: "PUPDR14",
                  high: 29,
                  low: 28,
                  values: { "0b00": "nenhum", "0b01": "pull-up", "0b10": "pull-down" },
                  text: "PA14, o SWCLK do depurador.",
                },
                {
                  name: "PUPDR13",
                  high: 27,
                  low: 26,
                  values: { "0b00": "nenhum", "0b01": "pull-up", "0b10": "pull-down" },
                  text: "PA13, o SWDIO do depurador.",
                },
                {
                  name: "PUPDR1",
                  high: 3,
                  low: 2,
                  values: { "0b00": "nenhum", "0b01": "pull-up", "0b10": "pull-down" },
                  text: "Resistor interno de PA1.",
                },
                {
                  name: "PUPDR0",
                  high: 1,
                  low: 0,
                  values: { "0b00": "nenhum", "0b01": "pull-up", "0b10": "pull-down" },
                  text: "Resistor interno de PA0.",
                },
              ],
            },
            target: 0x64000009,
            hints: [
              "Pergunte de cada botão: quando ele está aberto, que nível eu quero? O resistor puxa para o lado contrário do botão.",
              "PA0 vai ao GND, então o repouso é 1: pull-up. PA1 vai a 3,3 V, então o repouso é 0: pull-down.",
            ],
            explain:
              "O valor final é `0x64000009`. No código, o botão de PA0 lê 0 quando apertado e o de PA1 lê 1: trocar isso é um defeito que parece de lógica. Pull-up no botão ligado a 3,3 V também compila e roda, mas o pino leria 1 apertado ou solto.",
          },
        },
        {
          k: "texto",
          text: "Resolvido o repouso, falta o contato. Uma lâmina de metal quica por alguns milissegundos ao fechar, e o pino vê uma rajada de bordas. Em software, só aceite um nível que ficou parado por uns 20 ms. Em hardware, um RC alisa a rajada, mas entrega uma borda lenta, que atravessa a zona proibida da entrada devagar e pode gerar outra rajada. Por isso o RC pede uma entrada Schmitt trigger, que tem um limiar para subir e outro, mais baixo, para descer.",
        },
      ],
    },
    {
      id: "a-linha-certa-do-datasheet",
      title: "A linha certa do datasheet",
      covers: [
        "eletronica-essencial-para-firmware--transistores-como-chave",
        "eletronica-essencial-para-firmware--lendo-datasheet-de-componente",
      ],
      blocks: [
        {
          k: "texto",
          text: "O MOSFET de canal N fica entre a carga e o GND, o lado baixo. Com tensão no gate, ele vira um resistor pequeno, o `RDS(on)`; sem tensão, abre. O canal P faz o mesmo entre a alimentação e a carga, o lado alto, e liga quando o gate está abaixo da fonte.",
        },
        {
          k: "texto",
          text: "Quem compra pelo `VGS(th)` compra errado. Ele é a tensão em que o transistor começa a conduzir, medida com 250 µA. No IRF520 vai de 2 a 4 V. A linha que interessa é a do `RDS(on)`, e nela a coluna das condições de teste. Se a menor tensão de gate que aparece ali for maior que a do seu pino, o fabricante não garante nada.",
        },
        {
          k: "tabela",
          caption: "O que cada fabricante garante, a 25 °C",
          head: ["Peça", "VGS(th)", "RDS(on) máximo", "Medido com VGS de"],
          rows: [
            ["IRF520N", "2 a 4 V", "200 mΩ", "10 V"],
            ["2N7000", "0,8 a 3 V", "5,3 Ω", "4,5 V (e só 75 mA)"],
            ["IRLZ44N", "1 a 2 V", "35 mΩ", "4,0 V"],
            ["AO3400A", "0,65 a 1,45 V", "48 mΩ", "2,5 V"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mosfet-para-3v3",
            title: "Qual peça troca o IRF520?",
            level: "pratica",
            prompt:
              "A fita da abertura puxa 1,5 A em 12 V, e o pino entrega 3,3 V, ou uns 2,9 V no pior caso. Usando a tabela, qual peça você põe no lugar?",
            options: [
              {
                text: "AO3400A",
                correct: true,
                feedback:
                  "É a única com `RDS(on)` garantido abaixo da tensão do pino. Os 30 V de dreno e os 5,7 A dela também cobrem a fita.",
              },
              {
                text: "IRLZ44N, porque é logic level e o limiar é de até 2 V",
                correct: false,
                feedback:
                  "Logic level aqui quer dizer 4 ou 5 V. Abaixo de 4,0 V o datasheet não garante resistência nenhuma. Costuma funcionar na bancada, e é isso que engana.",
              },
              {
                text: "2N7000, porque o limiar pode ser de 0,8 V",
                correct: false,
                feedback:
                  "O limiar também pode ser de 3 V. E, com 5,3 Ω, 1,5 A dissipariam 12 W em uma peça do tamanho de uma ervilha.",
              },
              {
                text: "O próprio IRF520 com um dissipador",
                correct: false,
                feedback:
                  "O dissipador trata o sintoma. O transistor continua meio aberto, a fita continua fraca, e a bateria paga o calor.",
              },
            ],
            hints: [
              "Ignore a coluna do limiar. Compare a última coluna com a tensão que o pino garante.",
              "2,9 V precisa ser igual ou maior que a tensão de teste do `RDS(on)`.",
            ],
            explain:
              "Procure sempre a condição de teste: um número de datasheet sem ela não quer dizer nada. Use também a coluna do máximo, nunca a do típico. O típico descreve a peça média, e a sua placa vai receber a peça que vier.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "calor-do-ao3400a",
            title: "E quanto ele esquenta?",
            level: "pratica",
            prompt:
              "O AO3400A conduz a fita de 1,5 A com `RDS(on)` máximo de 48 mΩ. Quente, a resistência de um MOSFET sobe: use 1,5 vez o valor. Quantos miliwatts ele dissipa?",
            answer: 162,
            tolerance: 3,
            unit: "mW",
            hints: [
              "Ligado, ele é um resistor: `P = I² × R`.",
              "R quente é 72 mΩ, e 1,5 ao quadrado é 2,25.",
            ],
            explain:
              "São 162 mW, morno ao toque. A corrente entra ao quadrado: a mesma peça com 4 A dissiparia 1,15 W, perto do limite do encapsulamento. No IRF520 meio aberto, metade da tensão da fita pode ficar nele, e a conta vira vários watts.",
          },
        },
        {
          k: "texto",
          text: "Dois resistores acompanham o gate. Um de 100 Ω em série limita o pico de corrente que carrega a capacitância do gate. Outro, de 100 kΩ, do gate ao GND, mantém o transistor desligado no boot, enquanto o pino ainda é entrada. Sem ele, a carga pisca toda vez que a placa liga.",
        },
        {
          k: "texto",
          text: "O transistor bipolar (BJT) é controlado por corrente, e a base pede `Ic / hFE`. Também aqui a condição manda: o 2N3904 anunciado com ganho 300 garante só 30 com 100 mA. Para usá-lo como chave, dê à base 3 vezes ou mais a corrente mínima. Isso é saturar: o coletor desce para uns 0,2 V e o transistor quase não esquenta.",
        },
      ],
    },
    {
      id: "o-que-a-bobina-devolve",
      title: "O que a bobina devolve",
      covers: ["eletronica-essencial-para-firmware--reles-opto-e-isolamento"],
      blocks: [
        {
          k: "aviso",
          tone: "cuidado",
          title: "Do outro lado do relé pode haver tomada",
          text: "Pratique relé só com carga de baixa tensão. Rede elétrica mata, e protoboard e fio jumper não foram feitos para ela. Circuito de rede exige distância entre trilhas, caixa fechada, fusível e alguém habilitado. Nesta aula, o contato do relé liga no máximo 12 V.",
        },
        {
          k: "texto",
          text: "O relé são dois circuitos separados: uma bobina que puxa uma lâmina e um contato que a lâmina fecha. A bobina de 5 V de um relé comum tem 70 Ω e consome 71 mA, muito para um pino. O contato tem outro número, e ele depende da carga: um Omron G5LE liga 10 A em carga resistiva e só 5 A em carga indutiva, porque a faísca de um motor desgasta mais.",
        },
        {
          k: "texto",
          text: "Quando o transistor corta a corrente da bobina, ela reage e empurra a tensão do coletor para dezenas ou centenas de volts. O remédio é um diodo em paralelo com a bobina: catodo no positivo, anodo no coletor. Com o transistor ligado, ele não faz nada. No corte, dá à corrente um caminho em círculo até ela acabar. É o diodo de retorno, ou flyback. Em PWM rápido, use um Schottky.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "diodo-do-solenoide",
            title: "Um diodo para o solenoide",
            level: "pratica",
            prompt:
              "Um solenoide de 24 V e 48 Ω vai do `+24V` ao `DRENO` de um AO3400A, que aguenta 30 V. Preencha a ficha de projeto do diodo de retorno. Na gaveta há três:\n- 1N4148: 100 V de tensão reversa e 300 mA contínuos.\n- 1N5817: 20 V de tensão reversa e 1 A.\n- 1N4007: 1000 V de tensão reversa e 1 A.\nPara a última linha, conte 1 V de queda no diodo conduzindo. Nas ligações, use os nomes `+24V`, `DRENO` e `GND`.",
            lang: "texto",
            template:
              "corrente que o diodo\nassume no corte, em mA: {{1}}\n\ntensao reversa nele com o\ntransistor ligado, em V: {{2}}\n\npeca escolhida: {{3}}\nanodo em:       {{4}}\ncatodo em:      {{5}}\n\ntensao no DRENO logo\napos o corte, em V: {{6}}",
            blanks: [
              { accept: ["500", "500 mA", "500mA", "0,5 A", "0.5 A"], ignoreCase: true },
              { accept: ["24", "24 V", "24V"], ignoreCase: true },
              { accept: ["1N4007", "1N 4007", "4007"], ignoreCase: true },
              { accept: ["DRENO"], ignoreCase: true },
              { accept: ["+24V", "+24 V", "24V", "24 V"], ignoreCase: true },
              { accept: ["25", "25 V", "25V"], ignoreCase: true },
            ],
            hints: [
              "A corrente de uma bobina não salta: no instante do corte, o diodo recebe a mesma que ela já tinha, 24 V / 48 Ω.",
              "Com o transistor ligado, o dreno está perto de 0 V e o catodo em 24 V. O diodo precisa segurar isso sem conduzir, o que elimina uma peça. A corrente elimina outra.",
              "O anodo fica no `DRENO`. No corte, o dreno sobe até o diodo conduzir: 24 V mais a queda dele.",
            ],
            explain:
              "O 1N4148 cai pela corrente, e o 1N5817, pela tensão: 20 V não seguram 24 V, e ele conduziria com o transistor ligado. Com o 1N4007 o dreno para em 25 V, dentro dos 30 V do AO3400A. Sem diodo, ele subiria até o transistor romper. É a mesma ficha para relé, motor e válvula.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "base-do-rele",
            title: "Um pino, um BC337 e um relé",
            level: "pratica",
            prompt:
              "Uma placa aciona oito relés de 5 V e 70 Ω, um BC337-16 para cada. O datasheet garante `hFE` de 100 em 100 mA. Para o chip não passar do limite somado de corrente, cada pino de 3,3 V pode dar até 4 mA. Escolha o resistor de base.",
            circuit: { model: "transistor-chave", vdrive: 3.3, vcc: 5, loadOhms: 70, beta: 100 },
            goals: [
              { name: "Folga para fechar de verdade", measure: "saturation", min: 3, unit: "x" },
              { name: "O que cada pino pode dar", measure: "ib", max: 4, unit: "mA" },
            ],
            solution: { rb: 1000 },
            hints: [
              "A bobina puxa quase 69 mA. Com ganho 100, a base precisa de 0,69 mA para mal fechar, e você quer 3 vezes isso.",
              "Sobre o resistor ficam 3,3 V - 0,7 V = 2,6 V. Divida pela corrente que você quer: entre 2,1 e 4 mA.",
            ],
            explain:
              "Com 1 kΩ a base recebe 2,6 mA, folga de 3,8 vezes, e os oito pinos juntos dão 21 mA. Sem a folga, um relé que arma na bancada pode falhar no frio, quando o ganho cai. O laboratório usa carga resistiva: na placa, o diodo de retorno é obrigatório.",
          },
        },
        {
          k: "texto",
          text: "O optoacoplador leva um sinal por luz: um LED de um lado, um fototransistor do outro, nenhum fio entre eles. Ele só isola se os dois lados tiverem fontes e GNDs separados. Muito módulo de relé vem com um jumper que une as alimentações, e com ele no lugar o opto está lá e a isolação não. A corrente que sai é uma fração da que entra, o `CTR`, com tolerância enorme: no PC817, de 50% a 400%, medido com 5 mA no LED e 5 V sobre a saída. Esse número diz quanta corrente passa. Para saber se a saída desce até um 0 de verdade, a linha é outra, a `VCE(sat)`: até 0,2 V, com 20 mA no LED e 1 mA no coletor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "pull-up-do-opto",
            title: "O opto que não chega a zero",
            level: "pratica",
            prompt:
              "Uma saída de painel de 24 V acende o LED de um PC817 com 20 mA. Do outro lado, a saída do opto tem um pull-up para 3,3 V e precisa descer a 0,2 V ou menos. Qual é o menor pull-up, em kΩ, com que a folha de dados ainda garante isso?",
            answer: 3.1,
            tolerance: 0.03,
            unit: "kΩ",
            hints: [
              "A garantia de 0,2 V tem duas condições. O LED já cumpre a dele; veja quanto o coletor pode puxar.",
              "O resistor fica com 3,3 V - 0,2 V, e por ele pode passar até 1 mA.",
            ],
            explain:
              "São 3,1 kΩ. Quem usa os 50% do `CTR` conclui que o coletor puxa 10 mA e aceita um pull-up de 330 Ω, mas aquele teste foi feito com 5 V sobre o transistor, longe de um 0. Na prática use 4,7 kΩ ou 10 kΩ, porque o LED do opto enfraquece com a idade e com o calor.",
          },
        },
      ],
    },
    {
      id: "cinco-encontra-tres",
      title: "Quando 5 V encontra 3,3 V",
      covers: [
        "eletronica-essencial-para-firmware--diodos-de-protecao-e-niveis-logicos",
        "eletronica-essencial-para-firmware--ohm-kirchhoff-e-divisores",
      ],
      blocks: [
        {
          k: "texto",
          text: "Para uma entrada, 1 é qualquer tensão acima de `VIH`, e 0, qualquer uma abaixo de `VIL`. Entre os dois ela decide como quiser. Um 74HC alimentado em 5 V pede cerca de 3,5 V para ler 1, e um pino de 3,3 V não chega lá. Funciona na sua mesa e falha em outro lote. O 74HCT foi feito para isso: mesma função, `VIH` de 2,0 V.",
        },
        {
          k: "texto",
          text: "No outro sentido, 5 V em um pino de 3,3 V, procure `FT` ou `5 V tolerant` na tabela de pinos. A tolerância vale para o pino como entrada digital, sem função analógica e com os resistores internos desligados. No STM32F411 o máximo desses pinos é `VDD + 4,0 V`. Com o chip desligado, `VDD` é 0 e o limite cai para 4 V: um módulo de 5 V que continua ligado enquanto a placa está sem energia passa do limite de um pino tolerante.",
        },
        {
          k: "texto",
          text: "Se o pino não tolera, um divisor resolve sinais em um sentido só. Com 1,8 kΩ em cima e 3,3 kΩ embaixo, 5 V viram 3,2 V, e a potência é desprezível: `P = V² / R` dá 5 mW no caminho inteiro. Resistores muito altos também dividem, mas formam um RC com a capacitância do pino e arredondam o sinal.",
        },
        {
          k: "texto",
          text: "Em `SDA` e `SCL` o sinal anda nos dois sentidos, e um divisor ou buffer comum quebraria a volta. Ali vai um MOSFET por linha, com pull-up dos dois lados. E no conector em que alguém encosta a mão, um diodo TVS do sinal ao GND: ele conduz acima da tensão dele e desvia a descarga, desde que esteja junto ao conector.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "interface-de-nivel",
            title: "O que vai entre uma saída e uma entrada",
            level: "pratica",
            prompt:
              'Escreva `ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax)`, que decide como ligar uma saída a uma entrada. Os três primeiros são da saída: a menor e a maior tensão do 1, e a maior tensão do 0. Os outros são da entrada. Tudo em volts. Devolva a primeira resposta que servir, nesta ordem:\n1. `"divisor"`, se a saída pode passar de `vmax`, o máximo que a entrada aguenta.\n2. `"buffer"`, se o 1 pode ficar abaixo de `vih` ou o 0 pode ficar acima de `vil`.\n3. `"direto"`, nos outros casos. Um valor igual ao limite ainda serve.',
            starter: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    # Compara so as tensoes nominais, como muita gente faz.
    return "direto" if alto_max <= 3.3 else "divisor"


# Pino de 3,3 V em um 74HC alimentado em 4,5 V
print(ligacao(2.9, 3.3, 0.4, 3.15, 1.35, 5.0))
`,
            solution: `def ligacao(alto_min, alto_max, baixo_max, vih, vil, vmax):
    if alto_max > vmax:
        return "divisor"
    if alto_min < vih or baixo_max > vil:
        return "buffer"
    return "direto"


# Pino de 3,3 V em um 74HC alimentado em 4,5 V
print(ligacao(2.9, 3.3, 0.4, 3.15, 1.35, 5.0))
`,
            tests: [
              {
                name: "pino de 3,3 V em um 74HC a 4,5 V, com VIH de 3,15 V: o 1 garantido é só 2,9 V",
                expr: "ligacao(2.9, 3.3, 0.4, 3.15, 1.35, 5.0)",
                expect: "'buffer'",
                hint: "Compare a menor tensão do 1 com `vih`.",
              },
              {
                name: "o mesmo pino em um 74HCT, com VIH de 2,0 V",
                expr: "ligacao(2.9, 3.3, 0.4, 2.0, 0.8, 5.5)",
                expect: "'direto'",
              },
              {
                name: "saída de 5 V em um pino que aguenta 3,6 V",
                expr: "ligacao(4.5, 5.0, 0.4, 2.3, 1.0, 3.6)",
                expect: "'divisor'",
                hint: "Compare a maior tensão do 1 com `vmax`.",
              },
              {
                name: "saída de 5 V em um pino FT com a placa ligada: aguenta 7,3 V",
                expr: "ligacao(4.5, 5.0, 0.4, 2.3, 1.0, 7.3)",
                expect: "'direto'",
              },
              {
                name: "o mesmo pino FT com a placa desligada: aguenta 4,0 V",
                expr: "ligacao(4.5, 5.0, 0.4, 2.3, 1.0, 4.0)",
                expect: "'divisor'",
              },
              {
                name: "um 0 que só desce a 1,0 V não é lido como 0",
                expr: "ligacao(2.9, 3.3, 1.0, 2.0, 0.8, 5.5)",
                expect: "'buffer'",
                hint: "O 0 também tem limite: compare `baixo_max` com `vil`.",
              },
              {
                name: "queima e não lê ao mesmo tempo: o que queima vem primeiro",
                expr: "ligacao(2.4, 5.0, 0.4, 3.0, 1.0, 3.6)",
                expect: "'divisor'",
                hint: "A ordem dos testes na função é a ordem do enunciado.",
              },
              {
                name: "tudo exatamente no limite ainda serve",
                expr: "ligacao(2.0, 3.6, 0.8, 2.0, 0.8, 3.6)",
                expect: "'direto'",
                hint: "Use `>` e `<`, sem o igual.",
              },
            ],
            hints: [
              "São três comparações, cada uma com o pior caso da saída: o 1 mais alto queima, o 1 mais baixo e o 0 mais alto confundem.",
              'Comece por `if alto_max > vmax: return "divisor"`.',
              'Depois, `if alto_min < vih or baixo_max > vil: return "buffer"`. O que sobrar é `"direto"`.',
            ],
            explain:
              "Os seis números saem de dois datasheets, sempre na coluna do pior caso. Compare os testes do pino `FT`: a mesma ligação muda de resposta quando a placa perde energia. Se a resposta for divisor, refaça a conta com os níveis já divididos, porque o 1 também encolheu.",
          },
        },
      ],
    },
    {
      id: "a-alimentacao-tambem-e-sinal",
      title: "A alimentação também é sinal",
      covers: ["eletronica-essencial-para-firmware--desacoplamento-e-filtro-rc"],
      blocks: [
        {
          k: "texto",
          text: "A cada borda de clock, o chip pede um pico de corrente de nanossegundos. A trilha até a fonte é um indutor: a corrente não chega a tempo, e a tensão no pino afunda. O capacitor de desacoplamento é um estoque ao lado do chip. Um de 100 nF por pino cobre os picos rápidos, e um de alguns microfarads por placa repõe os de 100 nF.",
        },
        {
          k: "texto",
          text: "A distância importa mais que o valor. O capacitor a dois centímetros, com uma trilha fina até o GND, já virou outro indutor. Coloque-o colado ao pino, com o caminho do GND curto. Desenhar todos em um canto do esquema e esquecer de espalhá-los na placa é um erro comum de primeiro projeto.",
        },
        {
          k: "pense",
          question:
            "A placa reinicia toda vez que o relé arma, mas só quando os dois usam a mesma fonte de 5 V. O que você mede primeiro, e com quê?",
          answer:
            "A tensão no pino `VDD` do microcontrolador no instante em que o relé arma, com osciloscópio em captura única. O multímetro mostra a média e esconde o degrau. Se há um degrau para baixo, falta reserva perto do chip ou o relé divide a mesma trilha fina. Se não há, procure o diodo de retorno da bobina.",
        },
        {
          k: "texto",
          text: "O filtro RC da aula de circuitos volta em dois lugares: na entrada analógica, para tirar ruído, e na alimentação analógica, com um ferrite no lugar do resistor para não perder tensão.",
        },
      ],
    },
    {
      id: "volts-viram-numero",
      title: "Volts viram número, e número vira volts",
      covers: ["eletronica-essencial-para-firmware--adc-dac-e-pwm"],
      blocks: [
        {
          k: "texto",
          text: "O conversor analógico-digital (ADC) compara a entrada com uma referência e devolve um inteiro. Com 12 bits e 3,3 V são 4096 degraus de 0,806 mV: `LSB = VREF / 2^N`. A tensão é `leitura × VREF / 4096`. Se a referência é a alimentação e ela está em 3,2 V, toda leitura erra 3%.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "do-numero-a-bateria",
            title: "Do número à bateria",
            level: "pratica",
            prompt:
              "Um ADC de 12 bits com referência de 3,3 V devolve 1861. A entrada vem de um divisor com 39 kΩ em cima e 12 kΩ embaixo, ligado a uma bateria. Qual é a tensão da bateria, em volts?",
            answer: 6.37,
            tolerance: 0.03,
            unit: "V",
            hints: [
              "Primeiro a tensão no pino: 1861 × 3,3 / 4096.",
              "Dá 1,50 V. O divisor entregou 12/51 da bateria: desfaça essa fração.",
            ],
            explain:
              "São 6,37 V, uma bateria de 6 V de chumbo carregada. Em firmware, multiplique antes de dividir e use inteiros em milivolts, para não perder casas. E calibre com um multímetro: resistores de 5% sozinhos já deslocam o resultado em vários pontos percentuais.",
          },
        },
        {
          k: "texto",
          text: "O ADC enche um capacitor minúsculo por um tempo curto antes de converter. Fonte de alta impedância não o enche a tempo, e a leitura sai baixa ou contaminada pelo canal anterior. Aumente o tempo de amostragem ou baixe os resistores.",
        },
        {
          k: "texto",
          text: "No caminho de volta há dois jeitos. O DAC gera a tensão direto. O PWM alterna 0 e 3,3 V depressa, e a média é o ciclo de trabalho vezes 3,3 V: com 25%, 0,825 V, depois de um RC. A frequência e a resolução saem do mesmo relógio. Um temporizador de 84 MHz com PWM de 20 kHz conta até 4200, uns 12 bits. A 200 kHz sobram 420 passos, menos de 9 bits.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Que frequência de PWM usar",
          text: "LED: algumas centenas de hertz, para o olho não ver. Motor: perto de 20 kHz, para o ouvido não escutar. Com RC: a mais alta que a resolução permitir, e o corte do filtro cem vezes abaixo.",
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revisao-do-esquema",
    title: "Revise antes de mandar fabricar",
    level: "desafio",
    prompt:
      "Esta é a lista de ligações de uma placa com microcontrolador de 3,3 V. Cada pino garante 8 mA. Quatro linhas têm um erro que vai esquentar, queimar ou falhar às vezes. Marque as quatro, e só elas.",
    lang: "texto",
    code: `R1   PA5 -> 270 Ω -> LED vermelho (VF 1,9 V) -> GND
SW1  PA0 -> botão -> GND, com pull-up interno ligado
SW2  PA1 -> botão -> 3V3, sem resistor nenhum
C1   100 nF colado em cada pino VDD
Q1   AO3400A: gate em PB6, dreno na fita de 12 V, fonte no GND
R2   gate de Q1 -> 100 kΩ -> GND
Q2   IRF520: gate em PB7, dreno na bomba de 12 V e 1 A, fonte no GND
D1   1N5819: catodo em +12V, anodo no dreno de Q2
Q3   BC337: base em PB8 por 1 kΩ, coletor no relé de 5 V, emissor no GND
D2   1N4007: catodo no coletor de Q3, anodo em +5V
U2   TX do GPS de 5 V -> PB1 (tabela de pinos: não tolera 5 V)
U3   74HCT125 em 5 V: entrada em PB9, saída na fita endereçável`,
    lines: [3, 7, 10, 11],
    hints: [
      "Passe linha por linha com uma pergunta: o que acontece neste ponto quando a placa acabou de ligar e nenhum código rodou?",
      "Um erro está em cada grupo: uma entrada, um transistor, um diodo e um nível de tensão.",
      "Compare D1 com D2: em qual lado do diodo está a alimentação positiva?",
    ],
    explain:
      "SW2 deixa PA1 solto quando o botão está aberto: falta o pull-down. O IRF520 só tem `RDS(on)` garantido com 10 V no gate, e com 3,3 V vira aquecedor. D2 está invertido: quando Q3 liga, o diodo conduz de +5 V direto para o transistor, sem a bobina no meio, e um dos dois queima no primeiro acionamento. E PB1 recebe 5 V sem tolerar. Trocar isso no papel leva minutos; na placa pronta, uma nova fabricação.",
  },
  recap: [
    "Projete pelas condições de operação. `Absolute maximum` é o limite de sobrevivência, não o de uso.",
    "MOSFET se escolhe pelo `RDS(on)` na tensão que o seu pino entrega, nunca pelo `VGS(th)`.",
    "BJT como chave: 3 vezes ou mais a corrente de base mínima, com o `hFE` mínimo na corrente da carga.",
    "Toda bobina tem um diodo: catodo no positivo, anodo no transistor.",
    "Toda entrada tem um repouso definido, e todo encontro de 5 V com 3,3 V se confere nos dois datasheets.",
    "`LSB = VREF / 2^N`: referência ruim estraga a leitura antes do código.",
  ],
};
