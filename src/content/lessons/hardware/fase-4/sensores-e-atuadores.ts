import type { Lesson } from "@/domain/lesson";

// Conferido em: TI TMP117 rev. D, INA226, ADS1232, CSD13202Q2 e CSD18536KCS (datasheets), TI SBAA275A (RTD),
// SBAA274 (termopar) e SBAA532A (ponte), ST LSM6DSO e VL53L1X (datasheets) e datasheet do ESP32.
export const lesson: Lesson = {
  topicId: "sensores-e-atuadores",
  opening:
    "A chocadeira mostrou 37,50 °C por 21 dias, com duas casas depois da vírgula, e nenhum ovo vingou. Um termômetro de referência ao lado dos ovos marcava 35,6 °C. O firmware não tinha defeito e o número era estável. Quem prometeu que aquelas duas casas queriam dizer alguma coisa?",
  goal: "No fim você dá nome ao erro de um sensor, corrige esse erro com uma calibração, escolhe o MOSFET que aciona 12 V com um pino de 3,3 V e escreve um driver que admite quando não sabe a temperatura.",
  chapters: [
    {
      id: "numero-bonito",
      title: "Número bonito, número certo",
      covers: ["sensores-e-atuadores--caracteristicas-de-sensores"],
      blocks: [
        {
          k: "texto",
          text: "Resolução é o menor degrau que o sensor mostra. Exatidão é a distância até o valor verdadeiro. Precisão é quanto as leituras se repetem entre si. O sensor da chocadeira tinha degrau de 0,01 °C, repetia bem e errava quase 2 °C. Só uma dessas qualidades aparece no visor.",
        },
        {
          k: "tabela",
          caption: "O que a tabela do TMP117, um sensor digital da TI, promete",
          head: ["Linha do datasheet", "Valor", "Como ler"],
          rows: [
            ["Resolução", "0,0078 °C", "Um degrau do registrador de 16 bits"],
            [
              "Exatidão, de -20 a 50 °C",
              "±0,05 típico, ±0,1 °C máximo",
              "Projete com o máximo. O típico não é promessa",
            ],
            [
              "Exatidão, de -55 a 150 °C",
              "±0,3 °C máximo",
              "Fora da faixa boa, o mesmo sensor vale menos",
            ],
            ["Repetibilidade", "±1 degrau", "Com média de 8 leituras"],
            ["Deriva de longo prazo", "±0,03 °C", "Depois de 1000 horas a 150 °C"],
            ["Tempo de conversão", "15,5 ms típicos", "Ler antes disso devolve o valor velho"],
          ],
        },
        {
          k: "texto",
          text: "O erro costuma ter formato. Offset é um deslocamento igual em toda a faixa. Erro de ganho cresce junto com a medida. Não linearidade é a curva que sobra depois de tirar os dois. Histerese é responder diferente subindo e descendo. Ruído é o que muda de uma leitura para outra com tudo parado, e a média de várias leituras o reduz. Ela não tira nem um centésimo do offset.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "sintoma-e-nome",
            title: "O caderno da bancada",
            level: "aquecimento",
            prompt: "Alguém anotou cinco observações de sensores diferentes. Dê nome a cada uma.",
            pairs: [
              { left: "Mostra 2,0 a mais em 0 °C, em 50 °C e em 100 °C", right: "Offset" },
              { left: "Acerta em zero, erra 1 em 50 e erra 2 em 100", right: "Erro de ganho" },
              {
                left: "Com a peça parada, as leituras pulam entre 24,8 e 25,2",
                right: "Ruído",
              },
              {
                left: "Em 60 °C marca 59 quando está esquentando e 61 quando está esfriando",
                right: "Histerese",
              },
              {
                left: "Estava certo em janeiro e, em agosto, erra 0,5 no mesmo banho",
                right: "Deriva",
              },
            ],
            hints: [
              "Veja o que mudou entre as anotações: a grandeza, o sentido, a data ou nada.",
              "O erro que cresce na mesma proporção da medida tem nome próprio.",
            ],
            explain:
              "O nome diz o conserto. Offset e ganho saem com calibração. Ruído diminui com média ou filtro, ao custo de resposta mais lenta. Deriva pede verificação de tempos em tempos. Histerese quase sempre só melhora trocando o sensor ou o jeito de montar.",
          },
        },
      ],
    },
    {
      id: "quatro-termometros",
      title: "Quatro jeitos de medir calor",
      covers: ["sensores-e-atuadores--temperatura"],
      blocks: [
        {
          k: "tabela",
          caption: "O que cada sensor de temperatura exige do seu circuito",
          head: ["Sensor", "O que ele faz", "O que você precisa cuidar"],
          rows: [
            [
              "NTC",
              "A resistência cai muito quando esquenta",
              "Curva forte: divisor e equação Beta ou Steinhart-Hart, ou uma tabela",
            ],
            [
              "RTD (PT100, PT1000)",
              "Sobe perto de 0,385 Ω por °C para cada 100 Ω",
              "Corrente de excitação pequena, e a resistência dos fios entra na conta",
            ],
            [
              "Termopar tipo K",
              "Gera perto de 40 µV por °C de diferença entre as pontas",
              "Amplificar microvolts e medir a temperatura da outra ponta, a junta fria",
            ],
            [
              "Digital (I2C, 1-Wire)",
              "Entrega o número pronto",
              "Faixa menor, em geral até 125 ou 150 °C, e um barramento",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare no termopar: ele mede diferença. Se a placa está a 30 °C e a ponta a 200, a tensão conta 170. Você mede os 30 com outro sensor, colado ao conector, e compensa. Sem isso, o forno parece esfriar quando o ambiente esquenta.",
        },
        {
          k: "texto",
          text: "No RTD, o problema é o fio. Com dois fios, a resistência do cabo se soma à do sensor. Com três, você mede um dos fios e desconta, supondo que são iguais. Com quatro, dois levam a corrente e dois medem a tensão: pelos que medem quase não passa corrente, e a resistência deles some da conta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "fio-que-esquenta",
            title: "O cabo que parece calor",
            level: "pratica",
            prompt:
              "Um PT100, de 0,385 Ω por °C, está ligado por dois fios, e cada fio tem 0,5 Ω. Quantos graus a mais o firmware mostra, se ninguém descontar o cabo? Use uma casa decimal.",
            answer: 2.6,
            tolerance: 0.05,
            unit: "°C",
            hints: [
              "A corrente vai por um fio e volta pelo outro.",
              "Resistência a mais, dividida por quantos ohms valem um grau.",
            ],
            explain:
              "1 Ω a mais vira 2,6 °C. Com um PT1000 no mesmo cabo, um grau vale 3,85 Ω, e o erro cai para 0,26 °C sem nenhum fio novo. O circuito também precisa de pouca corrente: ela aquece o próprio sensor, e isso soma mais um erro que só cresce.",
          },
        },
      ],
    },
    {
      id: "dois-sensores-um-angulo",
      title: "Dois sensores ruins, um ângulo bom",
      covers: ["sensores-e-atuadores--imu-e-movimento"],
      blocks: [
        {
          k: "texto",
          text: "A chocadeira precisa inclinar os ovos 45° de hora em hora, e uma IMU na bandeja mede isso. O acelerômetro sente a gravidade e dá o ângulo absoluto, mas qualquer tranco entra junto. O giroscópio mede velocidade: somando, você tem um ângulo suave, que foge devagar por causa do offset. Um magnetômetro, quando há, faz pelo rumo o que a gravidade faz pela inclinação.",
        },
        {
          k: "texto",
          text: "Três escolhas vêm antes do cálculo. O fundo de escala: no LSM6DSO, da ST, ±250 graus por segundo dão 8,75 milésimos de grau por segundo em cada degrau, e ±2000 dão 70. A taxa de dados, ou ODR, precisa cobrir o movimento sem afogar o barramento. E o caminho dos dados: o sensor guarda as amostras em uma FIFO e avisa por um pino quando ela chega ao nível que você pediu. O processador lê em lotes e dorme entre eles.",
        },
        {
          k: "texto",
          text: "O filtro complementar junta os dois sensores em uma linha: `ângulo = a × (ângulo + giro × dt) + (1 - a) × ângulo_do_acelerômetro`. Com `a` de 0,98, o giroscópio manda no curto prazo e o acelerômetro corrige aos poucos. Antes, tire do giroscópio a média do que ele lê parado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "filtro-complementar",
            title: "A bandeja que não foge",
            level: "pratica",
            prompt:
              "Escreva duas funções:\n- `desvio(parado)`: recebe as leituras do giroscópio com a bandeja imóvel, em graus por segundo, e devolve a média.\n- `angulos(amostras, dt, a, d)`: cada amostra é `(giro, ax, az)`. Devolve a lista com o ângulo depois de cada amostra, em graus. `d` é o desvio, que se subtrai de cada `giro`.\nO ângulo do acelerômetro é `degrees(atan2(ax, az))`. A primeira amostra só define o ponto de partida: use nela o ângulo do acelerômetro puro. A partir da segunda, vale a fórmula do filtro.",
            starter: `from math import atan2, degrees


def desvio(parado):
    return 0


def angulos(amostras, dt, a, d):
    saida = []
    angulo = 0
    for giro, ax, az in amostras:
        angulo += giro * dt        # só o giroscópio: foge
        saida.append(angulo)
    return saida
`,
            solution: `from math import atan2, degrees


def desvio(parado):
    return sum(parado) / len(parado)


def angulos(amostras, dt, a, d):
    saida = []
    angulo = None
    for giro, ax, az in amostras:
        pela_gravidade = degrees(atan2(ax, az))
        if angulo is None:
            angulo = pela_gravidade
        else:
            previsto = angulo + (giro - d) * dt
            angulo = a * previsto + (1 - a) * pela_gravidade
        saida.append(angulo)
    return saida
`,
            tests: [
              {
                name: "desvio é a média das leituras paradas",
                expr: "round(desvio([1.4, 0.8, 1.1, 0.7]), 6)",
                expect: "1.0",
              },
              {
                name: "a partida vem do acelerômetro",
                expr: "[round(x, 3) for x in angulos([(5, 1.0, 1.0)], 0.01, 0.98, 0)]",
                expect: "[45.0]",
                hint: "Com `ax` igual a `az`, a bandeja está a 45°. Começar de 0 faria o filtro levar segundos para chegar.",
              },
              {
                name: "parada por 100 s, com o desvio descontado, não foge",
                expr: "round(angulos([(1.5, 0.5, 0.8660254)] * 10000, 0.01, 0.98, 1.5)[-1], 2)",
                expect: "30.0",
                hint: "O giroscópio lê 1,5 com tudo parado. Subtraia `d` antes de multiplicar pelo tempo.",
              },
              {
                name: "um tranco de uma amostra quase não aparece",
                expr: "round(angulos([(0, 0, 1), (0, 1, 1), (0, 0, 1)], 0.01, 0.98, 0)[1], 3)",
                expect: "0.9",
                hint: "O tranco parece 45°, e o filtro deixa passar 2% dele.",
              },
              {
                name: "segue o giro de verdade",
                expr: "[round(x, 3) for x in angulos([(0, 0, 1), (100, 0, 1), (100, 0, 1)], 0.01, 0.9, 0)]",
                expect: "[0.0, 0.9, 1.71]",
                hint: "Faça à mão: 0,9 × (0 + 1) + 0,1 × 0, e depois de novo a partir do resultado.",
              },
              {
                name: "inclinar para o outro lado dá ângulo negativo",
                expr: "round(angulos([(0, -1.0, 1.0)], 0.01, 0.98, 0)[0], 3)",
                expect: "-45.0",
              },
            ],
            hints: [
              "A cada amostra: calcule o ângulo pela gravidade, depois decida se é a primeira.",
              "Da segunda em diante: `previsto = angulo + (giro - d) * dt`, e misture os dois com `a` e `1 - a`.",
            ],
            explain:
              "Cada sensor cobre a falha do outro: o giroscópio esconde o tranco, e a gravidade desfaz a fuga. A constante de tempo é perto de `a × dt / (1 - a)`, aqui 0,49 s. Se mudar a ODR, mude `a`, senão o mesmo filtro passa a se comportar de outro jeito.",
          },
        },
      ],
    },
    {
      id: "distancia-forca-corrente",
      title: "Distância, força e corrente",
      covers: ["sensores-e-atuadores--distancia-forca-e-corrente"],
      blocks: [
        {
          k: "lista",
          items: [
            "Ultrassom: `d = v × t / 2`, porque o som vai e volta. A 20 °C, `v` é perto de 343 m/s e sobe uns 0,6 m/s por grau. A 35 °C, quem usa 343 lê 97 cm onde há 1 m.",
            "Tempo de voo óptico: mede o tempo da luz, sem depender do ar. O VL53L1X chega a 4 m no modo longo, e a luz do sol encurta esse alcance.",
            "Célula de carga: quatro extensômetros em ponte de Wheatstone. Com 2 mV/V e excitação de 5 V, o peso máximo dá só 10 mV. Por isso o ADC é de 24 bits, com ganho de 128 e taxa baixa.",
            "Corrente: um resistor pequeno em série, o shunt, e um amplificador que mede a queda nele. O sensor de efeito Hall mede pelo campo magnético, isolado do circuito, com mais offset.",
          ],
        },
        {
          k: "texto",
          text: "O shunt é um cabo de guerra. Maior, dá mais sinal. Menor, esquenta menos e rouba menos tensão da carga. O limite de cima vem do amplificador: o INA226, por exemplo, mede até 81,92 mV no shunt.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "shunt-do-aquecedor",
            title: "O shunt do aquecedor",
            level: "pratica",
            prompt:
              "O aquecedor da chocadeira puxa até 8 A em 12 V. Na gaveta há shunts de 5, 10, 15 e 20 mΩ. Escolha o maior que o INA226 ainda consegue medir em 8 A. Quantos watts ele dissipa nessa corrente?",
            answer: 0.64,
            tolerance: 0.005,
            unit: "W",
            hints: [
              "Primeiro a tensão: 8 A vezes cada resistência não pode passar de 81,92 mV.",
              "Depois a potência: corrente ao quadrado vezes a resistência escolhida.",
            ],
            explain:
              "Com 10 mΩ são 80 mV e 0,64 W; com 15 mΩ seriam 120 mV, fora da escala. Escolha um resistor de 1 W ou mais, porque um shunt quente muda de valor e a medida muda junto. No degrau de 2,5 µV do INA226, você enxerga 0,25 mA.",
          },
        },
      ],
    },
    {
      id: "comparar-com-quem-sabe",
      title: "Comparar com quem sabe",
      covers: ["sensores-e-atuadores--calibracao"],
      blocks: [
        {
          k: "texto",
          text: "Calibrar é medir a mesma coisa com o seu sensor e com um melhor, e anotar os pares. Com dois pontos, você acha a reta que corrige ganho e offset. Com vários, a regressão linear acha a reta que erra menos no conjunto, e o que sobra em cada ponto mostra se uma reta bastava. Se sobra uma barriga, use uma tabela com interpolação: ache os dois pontos vizinhos e ande em linha reta entre eles.",
        },
        {
          k: "texto",
          text: "Meça dentro da faixa em que vai usar. A chocadeira vive entre 35 e 40 °C; calibrar com gelo e água fervendo deixa o meio por conta da sorte. E fora dos pontos medidos a reta é palpite, então o firmware precisa saber até onde pode acreditar nela. Ganho, offset, faixa e data vão para a memória não volátil. Uma vez por ano, confira um ponto: se saiu do lugar, calibre de novo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "reta-de-calibracao",
            title: "A reta e os limites dela",
            level: "pratica",
            prompt:
              "Os pares são `(leitura, referencia)`, sem ordem nenhuma, com pelo menos duas leituras diferentes. Escreva:\n- `calibra(pares)`: devolve `(ganho, offset, menor, maior)`. Ganho e offset são da reta `referencia = ganho × leitura + offset`, por mínimos quadrados. `menor` e `maior` são a menor e a maior leitura dos pares.\n- `corrige(leitura, cal)`: recebe o que `calibra` devolveu e aplica a reta. Fora da faixa calibrada, devolve `None`; nos limites, ainda corrige.\nMínimos quadrados: `ganho = soma((x - mx) × (y - my)) / soma((x - mx)²)` e `offset = my - ganho × mx`, com `mx` e `my` sendo as médias.",
            starter: `def calibra(pares):
    # Dois pontos quaisquer: joga fora o resto das medidas.
    (x0, y0), (x1, y1) = pares[0], pares[1]
    ganho = (y1 - y0) / (x1 - x0)
    return ganho, y0 - ganho * x0, x0, x1


def corrige(leitura, cal):
    ganho, offset, menor, maior = cal
    return ganho * leitura + offset
`,
            solution: `def calibra(pares):
    xs = [x for x, _ in pares]
    ys = [y for _, y in pares]
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    cima = sum((x - mx) * (y - my) for x, y in pares)
    baixo = sum((x - mx) ** 2 for x in xs)
    ganho = cima / baixo
    return ganho, my - ganho * mx, min(xs), max(xs)


def corrige(leitura, cal):
    ganho, offset, menor, maior = cal
    if not menor <= leitura <= maior:
        return None
    return ganho * leitura + offset
`,
            tests: [
              {
                name: "dois pontos: a reta passa pelos dois",
                expr: "[round(v, 6) for v in calibra([(40, 38), (30, 29)])]",
                expect: "[0.9, 2.0, 30, 40]",
              },
              {
                name: "quatro pontos com ruído, fora de ordem",
                expr: "[round(v, 4) for v in calibra([(37.5, 35.6), (33.0, 31.5), (42.0, 39.9), (39.0, 36.8)])]",
                expect: "[0.9262, 0.8693, 33.0, 42.0]",
                hint: "Todos os pares entram nas somas, e a faixa não vem do primeiro nem do último.",
              },
              {
                name: "a leitura da abertura, corrigida",
                expr: "round(corrige(37.5, calibra([(37.5, 35.6), (33.0, 31.5), (42.0, 39.9), (39.0, 36.8)])), 1)",
                expect: "35.6",
              },
              {
                name: "nos limites ainda corrige",
                expr: "[round(corrige(x, (0.9, 2.0, 30, 40)), 6) for x in (30, 40)]",
                expect: "[29.0, 38.0]",
              },
              {
                name: "fora da faixa, admite que não sabe",
                expr: "[corrige(x, (0.9, 2.0, 30, 40)) for x in (29.9, 40.1, 200)]",
                expect: "[None, None, None]",
                hint: "Compare a leitura com `menor` e `maior` antes de usar a reta.",
              },
            ],
            hints: [
              "Separe as leituras e as referências em duas listas. As médias e a faixa saem delas.",
              "As duas somas andam pelos mesmos pares. Divida uma pela outra para ter o ganho.",
              "Em `corrige`, a primeira linha decide: se a leitura não está entre `menor` e `maior`, `return None`.",
            ],
            explain:
              "A chocadeira estava a 35,6 °C, e agora o firmware sabe. O sensor continua o mesmo; o que mudou foi alguém ter medido o erro dele. A calibração herda a exatidão da referência: comparar com outro termômetro barato só copia o erro do outro.",
          },
        },
      ],
    },
    {
      id: "a-porta-de-entrada",
      title: "Do sensor ao pino",
      covers: ["sensores-e-atuadores--interface-eletrica"],
      blocks: [
        {
          k: "texto",
          text: "Os pinos do ESP32 aceitam até 3,6 V, e leem 1 a partir de 75% da alimentação: 2,48 V em 3,3 V. Muitos módulos de ultrassom devolvem o eco em 5 V. Um divisor resolve esse sinal lento, de um sentido só. Para barramento rápido ou de dois sentidos, use um tradutor de nível. Alguns pinos do STM32 toleram 5 V, e a tabela de pinos do datasheet marca quais.",
        },
        {
          k: "texto",
          text: "Se o fio sai da caixa, alguém vai tocar nele de meia e casaco de lã. Ponha um TVS junto do conector, que desvia a descarga para o GND, e um resistor em série antes do pino. Na entrada do ADC, esse resistor e um capacitor formam o filtro RC, com corte acima do sinal e abaixo do ruído.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "eco-de-cinco-volts",
            title: "O eco de 5 V em um ESP32",
            level: "pratica",
            prompt:
              "Escolha o divisor entre a saída de eco, de 5 V, e o pino do ESP32. O nível alto precisa chegar com pelo menos 2,8 V, para sobrar margem sobre os 2,48 V, e com no máximo 3,3 V. O módulo entrega até 1 mA. A resistência vista pelo pino deve ficar em até 2 kΩ, para a borda continuar rápida.",
            circuit: { model: "divisor", vin: 5 },
            goals: [
              { name: "Nível alto com margem", measure: "vout", min: 2.8, max: 3.3, unit: "V" },
              { name: "O que o módulo entrega", measure: "current", max: 1, unit: "mA" },
              { name: "Borda rápida", measure: "rth", max: 2, unit: "kΩ" },
            ],
            solution: { r1: 2200, r2: 3300 },
            hints: [
              "A corrente pede R1 + R2 de pelo menos 5 kΩ. A borda pede valores baixos.",
              "R2 precisa ser entre 1,3 e 1,9 vez R1.",
            ],
            explain:
              "Com 2,2 kΩ e 3,3 kΩ saem 3,0 V, com 0,91 mA. O par famoso de 10 kΩ e 20 kΩ dá uma tensão boa e deixa a borda mais lenta. Aqui o tempo do eco é a medida, e cada 5,8 µs valem 1 mm.",
          },
        },
      ],
    },
    {
      id: "do-pino-ao-movimento",
      title: "Do pino ao mundo",
      covers: ["sensores-e-atuadores--acionando-cargas", "sensores-e-atuadores--atuadores-comuns"],
      blocks: [
        {
          k: "texto",
          text: "Um LED com resistor vai direto no pino. O resto precisa de um transistor. O MOSFET no lado baixo liga a carga ao GND, e quem decide se ele serve é uma linha do datasheet: `RDS(on)` para o `VGS` que você tem. O CSD13202Q2 da TI garante 10,4 mΩ com 3 V no gate. O CSD18536KCS é melhor no papel, com 2,2 mΩ, mas a primeira tensão garantida é 4,5 V. Em 3,3 V ninguém promete nada. `VGS(th)` não ajuda: é onde ele mal começa a conduzir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "mosfet-do-solenoide",
            title: "Qual MOSFET abre a trava?",
            level: "pratica",
            prompt:
              "Um pino de 3,3 V vai acionar um solenoide de 12 V e 2 A, com diodo de roda livre. A alimentação pode chegar a 14 V. Estes são os valores máximos garantidos de quatro MOSFETs. Qual você usa?",
            options: [
              {
                text: "`VDS` de 30 V; `RDS(on)` de 48 mΩ com `VGS` de 2,5 V",
                correct: true,
                feedback:
                  "É a pior resistência garantida da lista e a única escolha segura. São 0,19 W em 2 A, e o gate recebe mais do que os 2,5 V da garantia.",
              },
              {
                text: "`VDS` de 60 V; `RDS(on)` de 2,2 mΩ com `VGS` de 4,5 V",
                correct: false,
                feedback:
                  "O número excelente vale com 4,5 V no gate. Com 3,3 V ele pode ficar no meio do caminho, quente, e cada peça do lote se comporta de um jeito.",
              },
              {
                text: "`VDS` de 12 V; `RDS(on)` de 10,4 mΩ com `VGS` de 3 V",
                correct: false,
                feedback:
                  "O gate serve. O dreno, não: com o MOSFET desligado aparecem ali os 14 V da fonte e mais a queda do diodo, acima do limite.",
              },
              {
                text: "`VDS` de 55 V; `VGS(th)` de 1 a 2 V; 22 mΩ com 10 V",
                correct: false,
                feedback:
                  "Um `VGS(th)` baixo engana: nele a corrente é de microamperes. A resistência só foi garantida com 10 V.",
              },
            ],
            hints: [
              "Confira duas coisas em cada um: quanto aguenta desligado e o que garante com a tensão do seu pino.",
              "Desligado, o dreno vê a alimentação inteira.",
            ],
            explain:
              "Se nenhum MOSFET à mão garante o seu `VGS`, use um driver de gate. E o gate não pode ficar solto enquanto o chip acorda: um resistor de 10 kΩ para o GND mantém a carga desligada até o firmware assumir o pino.",
          },
        },
        {
          k: "tabela",
          caption: "Atuadores comuns e a pegadinha de cada um",
          head: ["Atuador", "Como acionar", "Cuidado"],
          rows: [
            [
              "Relé",
              "Bobina com transistor e diodo",
              "O contato aguenta menos corrente em CC que em CA, e gasta a cada manobra",
            ],
            [
              "Relé de estado sólido",
              "Entrada parecida com um LED",
              "Aquece ligado, vaza um pouco desligado e, quando falha, pode falhar ligado",
            ],
            [
              "Solenoide",
              "Transistor e diodo",
              "Muitos não aguentam ligados direto. Puxe com tudo e segure com PWM menor",
            ],
            [
              "Buzzer",
              "Ativo: basta ligar. Passivo: precisa de PWM na nota",
              "Passivo ligado em CC só dá um estalo",
            ],
            [
              "Servo de hobby",
              "Um pulso a cada 20 ms; a largura dá o ângulo",
              "Fonte separada, com GND comum. O tranco derruba a do chip",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "servo-da-bandeja",
            title: "O servo da bandeja",
            level: "aquecimento",
            prompt:
              "O timer conta de 1 em 1 µs. O datasheet deste servo pede um pulso a cada 20 ms, de 1000 µs em 0° a 2000 µs em 180°. Complete a configuração e a conta, que é toda com inteiros.",
            lang: "c",
            template: `TIM3->ARR = {{1}} - 1;               /* um período, em microssegundos */

void servo_vai(uint32_t graus) {
    if (graus > {{2}}) graus = {{3}};
    TIM3->CCR1 = {{4}} + graus * {{5}} / 180;
}
/* servo_vai(90) deixa CCR1 em {{6}} */`,
            blanks: [
              { accept: ["20000", "20000u", "20000U"] },
              { accept: ["180", "180u", "180U"] },
              { accept: ["180", "180u", "180U"] },
              { accept: ["1000", "1000u", "1000U"] },
              { accept: ["1000", "1000u", "1000U"] },
              { accept: ["1500", "1500u", "1500U"] },
            ],
            hints: [
              "20 ms são quantos microssegundos?",
              "Em 0° sobra só a primeira parcela. De 0 a 180° o pulso cresce quanto?",
            ],
            explain:
              "Muda-se o servo e mudam esses números: há modelos de 500 a 2500 µs, e mandar um pulso além do fim faz o motor forçar contra o batente e esquentar. Por isso o limite está no código, e não na boa vontade de quem chama.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Baixa tensão, sempre",
          text: "Tudo aqui é para cargas de até 24 V em corrente contínua. Relé comum em protoboard não é lugar para tensão da tomada: ela mata, e o projeto exige isolação, fusível e quem responda por ele. Aquecedor pede ainda um corte que não passe pelo firmware, como um fusível térmico. O seu código pode travar com ele ligado.",
        },
      ],
    },
    {
      id: "driver-que-admite",
      title: "Um driver que admite não saber",
      covers: ["sensores-e-atuadores--driver-de-sensor"],
      blocks: [
        {
          k: "texto",
          text: "Um driver próprio tem três partes. Na inicialização, ele confirma quem está do outro lado: quase todo sensor digital tem um registrador de identidade. Na leitura, junta os bytes na ordem do datasheet, respeita o sinal e converte para uma unidade de verdade. E em cada passo ele tem como dizer que não deu.",
        },
        {
          k: "tabela",
          caption: "TMP117: o que o driver do desafio precisa saber",
          head: ["Registrador", "Conteúdo"],
          rows: [
            [
              "`0x00`, temperatura",
              "16 bits com sinal, em complemento de 2. Cada unidade vale 7,8125 milésimos de grau",
            ],
            [
              "`0x0F`, identidade",
              "Os 12 bits de baixo valem `0x117`. Os 4 de cima são a revisão do chip e podem mudar",
            ],
            ["Qualquer um", "Dois bytes, o mais significativo primeiro. Endereço I2C `0x48`"],
          ],
        },
        {
          k: "texto",
          text: "Um detalhe do datasheet vale ouro: até terminar a primeira conversão, o registrador de temperatura lê `0x8000`, que convertido dá -256 °C. Um driver ingênuo entrega esse número, e um controlador ingênuo liga o aquecedor no máximo.",
        },
        {
          k: "texto",
          text: "Em ponto fixo, 7,8125 é 125 / 16. `bruto * 125 / 16` dá milésimos de grau exatos o bastante, sem `float`. E quem usa a temperatura decide com histerese: liga em um limite, desliga em outro mais alto e, entre os dois, deixa como está. Com um limite só, o ruído ligaria e desligaria o aquecedor várias vezes por segundo.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "driver-da-chocadeira",
    title: "O driver da chocadeira",
    level: "desafio",
    prompt:
      "Escreva o driver do TMP117 e a decisão do aquecedor. O I2C é simulado: `i2c_le(endereco, reg, dados, n)` devolve `false` se ninguém responde, e aí `dados` não vale nada.\n- `tmp117_inicia()`: `T_OK` se a identidade confere, em qualquer revisão; `T_AUSENTE` sem resposta; `T_OUTRO` se for outro chip.\n- `tmp117_le(&mc)`: põe em `mc` os milésimos de grau e devolve `T_OK`. Sem resposta, `T_AUSENTE`. Com `0x8000`, `T_SEM_DADO`. Abaixo de -55 000 ou acima de 150 000, `T_FORA`.\n- Em qualquer erro, `mc` fica como estava.\n- `aquecedor(ligado, r, mc)`: devolve se ele deve ficar ligado. Liga abaixo de 37 300, desliga acima de 37 700 e, no meio, mantém. Se `r` não é `T_OK`, desliga.",
    setup: `#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
typedef enum { T_OK, T_AUSENTE, T_OUTRO, T_SEM_DADO, T_FORA } Resultado;
static bool s_vivo = true;
static uint16_t s_temp, s_id = 0x0117;
static uint8_t s_end = 0x48;
bool i2c_le(uint8_t endereco, uint8_t reg, uint8_t *dados, size_t n) {
    if (!s_vivo || endereco != s_end) { for (size_t i = 0; i < n; i++) dados[i] = 0x12; return false; }
    uint16_t v = reg == 0x00 ? s_temp : reg == 0x0F ? s_id : 0xA5A5;
    if (n > 0) dados[0] = (uint8_t)(v >> 8);
    if (n > 1) dados[1] = (uint8_t)v;
    for (size_t i = 2; i < n; i++) dados[i] = 0xFF;
    return true;
}
Resultado tmp117_inicia(void);
Resultado tmp117_le(int32_t *mc);
bool aquecedor(bool ligado, Resultado r, int32_t mc);
static bool perto(int32_t a, int32_t b) { return a - b <= 1 && b - a <= 1; }
static bool le_da(uint16_t bruto, int32_t quer) {
    int32_t mc = 777777; s_temp = bruto;
    return tmp117_le(&mc) == T_OK && perto(mc, quer);
}
static int erro_com(uint16_t bruto) {
    int32_t mc = 777777; s_temp = bruto;
    int r = tmp117_le(&mc);
    return mc == 777777 ? r : -1;
}
`,
    starter: `/* Já existem: Resultado { T_OK, T_AUSENTE, T_OUTRO, T_SEM_DADO, T_FORA } e
   bool i2c_le(uint8_t endereco, uint8_t reg, uint8_t *dados, size_t n); */

#define TMP117 0x48

Resultado tmp117_inicia(void) {
    return T_OK;                       // acredita sem perguntar
}

Resultado tmp117_le(int32_t *mc) {
    uint8_t b[2];
    i2c_le(TMP117, 0x00, b, 2);
    *mc = (b[1] << 8 | b[0]) * 125 / 16;
    return T_OK;
}

bool aquecedor(bool ligado, Resultado r, int32_t mc) {
    return mc < 37500;
}
`,
    solution: `#define TMP117 0x48

static bool le16(uint8_t reg, uint16_t *valor) {
    uint8_t b[2];
    if (!i2c_le(TMP117, reg, b, 2)) {
        return false;
    }
    *valor = (uint16_t)(b[0] << 8 | b[1]);
    return true;
}

Resultado tmp117_inicia(void) {
    uint16_t id;
    if (!le16(0x0F, &id)) {
        return T_AUSENTE;
    }
    return (id & 0x0FFF) == 0x117 ? T_OK : T_OUTRO;
}

Resultado tmp117_le(int32_t *mc) {
    uint16_t bruto;
    if (!le16(0x00, &bruto)) {
        return T_AUSENTE;
    }
    if (bruto == 0x8000) {
        return T_SEM_DADO;
    }
    int32_t valor = (int32_t)(int16_t)bruto * 125 / 16;
    if (valor < -55000 || valor > 150000) {
        return T_FORA;
    }
    *mc = valor;
    return T_OK;
}

bool aquecedor(bool ligado, Resultado r, int32_t mc) {
    if (r != T_OK) {
        return false;
    }
    if (mc < 37300) {
        return true;
    }
    if (mc > 37700) {
        return false;
    }
    return ligado;
}
`,
    tests: [
      {
        name: "37,5 °C e 25 °C em milésimos de grau",
        expr: "le_da(4800, 37500) && le_da(3200, 25000) && le_da(4811, 37585)",
        expect: "1",
        hint: "O byte mais significativo vem primeiro. 4800 unidades de 7,8125 dão 37 500.",
      },
      {
        name: "abaixo de zero",
        expr: "le_da(0xFF80, -1000) && le_da(0xFFFF, -7) && le_da(0xE480, -55000)",
        expect: "1",
        hint: "Os 16 bits têm sinal. Passe por `int16_t` antes de multiplicar.",
      },
      {
        name: "reconhece o chip, inclusive de outra revisão",
        expr: "({ int a = tmp117_inicia(); s_id = 0x2117; a * 10 + tmp117_inicia(); })",
        expect: "0",
        hint: "Só os 12 bits de baixo identificam o modelo.",
      },
      {
        name: "outro chip no mesmo endereço",
        expr: "({ s_id = 0x0075; int a = tmp117_inicia(); s_id = 0x1117; s_id ^= 0x0100; a * 10 + tmp117_inicia(); })",
        expect: "22",
        hint: "O byte de baixo igual não basta.",
      },
      {
        name: "sensor desconectado, na partida e na leitura",
        expr: "({ s_vivo = false; tmp117_inicia() * 10 + erro_com(4800); })",
        expect: "11",
        hint: "`i2c_le` devolveu `false`. E `mc` não pode ter mudado.",
      },
      {
        name: "0x8000 é falta de dado, e não -256 °C",
        expr: "erro_com(0x8000)",
        expect: "3",
      },
      {
        name: "fora da faixa do sensor",
        expr: "erro_com(19300) * 10 + erro_com(0xE000)",
        expect: "44",
        hint: "Confira os dois lados: 150 000 e -55 000 milésimos.",
      },
      { name: "o limite da faixa ainda vale", expr: "le_da(19200, 150000)", expect: "1" },
      {
        name: "histerese: liga embaixo, desliga em cima, mantém no meio",
        expr: "aquecedor(false, T_OK, 37299) * 100000 + aquecedor(true, T_OK, 37701) * 10000 + aquecedor(true, T_OK, 37500) * 1000 + aquecedor(false, T_OK, 37500) * 100 + aquecedor(true, T_OK, 37700) * 10 + aquecedor(false, T_OK, 37300)",
        expect: "101010",
        hint: "Entre os dois limites, a resposta é o estado atual.",
      },
      {
        name: "sem leitura confiável, desligado",
        expr: "aquecedor(true, T_AUSENTE, 20000) + aquecedor(true, T_SEM_DADO, 20000) + aquecedor(true, T_FORA, 37500) + aquecedor(false, T_OUTRO, 0)",
        expect: "0",
        hint: "O `mc` que acompanha um erro é velho. Olhe `r` antes.",
      },
    ],
    hints: [
      "Escreva primeiro uma função que lê 16 bits e devolve se conseguiu. As outras duas ficam curtas.",
      "Na leitura, a ordem é: respondeu? é `0x8000`? converte com sinal; está na faixa? Só então escreva em `*mc`.",
      "Conversão: `(int32_t)(int16_t)bruto * 125 / 16`. Identidade: `(id & 0x0FFF) == 0x117`.",
    ],
    explain:
      "Este driver nunca entrega um número em que não acredita, e o aquecedor nunca liga por falta de notícia. O próximo passo é contar falhas seguidas e avisar alguém: chocadeira desligada em silêncio também perde os ovos. A mesma estrutura serve a qualquer sensor digital. Mudam o mapa de registradores e a constante da conversão.",
  },
  recap: [
    "Resolução é o degrau, exatidão é a distância da verdade. Projete com o valor máximo do datasheet.",
    "Offset e ganho saem com calibração; ruído, com média. Um não cura o outro.",
    "A calibração vale na faixa medida, e fora dela o firmware diz que não sabe.",
    "O MOSFET serve se o datasheet garante `RDS(on)` no `VGS` do seu pino e se o `VDS` tem folga.",
    "Carga com bobina leva diodo. Aquecedor leva um corte que não depende do firmware.",
    "Um driver confirma quem está no barramento, converte com sinal e devolve erro em vez de inventar um número.",
  ],
};
