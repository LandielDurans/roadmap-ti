import type { Lesson } from "@/domain/lesson";

// Folhas de dados usadas: TI LM358B, TLV9002, INA333, INA180 e TLV3201, Microchip MCP6001, Vishay
// NTCLE100E3103 e BPW34, ST STM32F411 (tabela do ADC). Circuitos conferidos em ngspice 47.
export const lesson: Lesson = {
  topicId: "amplificadores-operacionais-e-condicionamento",
  opening:
    "O sensor de vibração entrega ±1 V, e o ADC só aceita de 0 a 3,3 V. No simulador, com o amplificador ideal, a senoide subia para o meio da faixa e cabia inteira. Na placa, com um LM358 alimentado em 3,3 V, toda crista sai cortada em uma linha reta perto de 1,9 V. O esquema é o mesmo. O que o simulador não contou?",
  goal: "No fim você calcula ganho e referência para levar qualquer sensor à faixa de um ADC, descobre qual limite do amplificador chega primeiro, dimensiona o filtro que vem antes da amostragem e reconhece, com o multímetro, um estágio saturado.",
  chapters: [
    {
      id: "a-saida-persegue-a-igualdade",
      title: "A saída persegue a igualdade",
      covers: [
        "amplificadores-operacionais-e-condicionamento--modelo-ideal-e-realimentacao",
        "amplificadores-operacionais-e-condicionamento--configuracoes-basicas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um amplificador operacional multiplica a diferença entre as entradas, `V+` menos `V-`, por um número enorme, cem mil ou mais. Sozinho ele é quase inútil para medir: 1 mV de diferença já joga a saída contra a alimentação. O truque é ligar a saída de volta à entrada `V-`. Se a saída sobe demais, `V-` sobe junto e a freia. O circuito para no ponto em que as duas entradas estão praticamente iguais.",
        },
        {
          k: "texto",
          text: "Daí saem as duas regras que resolvem quase tudo. Com realimentação negativa, `V+` é igual a `V-`: é o curto-circuito virtual, igualdade sem fio nenhum entre elas. E nenhuma corrente entra pelas entradas. O ganho passa a depender só dos resistores.",
        },
        {
          k: "tabela",
          caption: "As ligações que você vai encontrar em esquemas",
          head: ["Ligação", "Saída", "Serve para"],
          rows: [
            ["Seguidor", "`VIN`", "Repetir a tensão com força para alimentar uma carga"],
            ["Não inversor", "`VIN × (1 + Rf/Rg)`", "Amplificar sem carregar o sensor"],
            ["Inversor", "`-VIN × Rf/Rin`", "Amplificar ou reduzir, com o sinal virado"],
            ["Somador", "`-Rf × (V1/R1 + V2/R2)`", "Misturar sinais ou somar um deslocamento"],
            ["Diferencial", "`(VA - VB) × R2/R1 + VREF`", "Medir entre dois fios e deslocar"],
            [
              "Integrador",
              "rampa de inclinação `-VIN/(R × C)`",
              "Acumular; com entrada parada, satura",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "entradas-que-discordam",
            title: "Três leituras com o multímetro",
            level: "pratica",
            prompt:
              "Um amplificador não inversor tem `Rf` de 47 kΩ e `Rg` de 10 kΩ, com um MCP6001 em 3,3 V. Você mede 0,70 V em `V+`, 0,58 V em `V-` e 3,29 V na saída. O que está acontecendo?",
            options: [
              {
                text: "A saída bateu no teto da alimentação",
                correct: true,
                feedback:
                  "0,70 × 5,7 dá 3,99 V, e a alimentação só tem 3,3 V. A saída parou em 3,29 V, e os resistores devolvem 0,58 V a `V-`. As entradas discordam porque a saída não consegue mais corrigir.",
              },
              {
                text: "O amplificador queimou, porque as entradas deveriam ser iguais",
                correct: false,
                feedback:
                  "A igualdade vale enquanto a saída tem para onde ir. Aqui 3,29 V dividido por 5,7 dá exatamente 0,58 V: os resistores e o chip estão obedecendo.",
              },
              {
                text: "`V+` e `V-` estão trocados na placa",
                correct: false,
                feedback:
                  "Com as entradas trocadas a realimentação seria positiva, e a saída ficaria presa em um dos extremos com qualquer entrada. Baixe `V+` para 0,3 V e meça: se a saída for para 1,71 V, a ligação está certa.",
              },
              {
                text: "O resistor `Rf` está aberto",
                correct: false,
                feedback:
                  "Com `Rf` aberto nada chegaria a `V-`, e `Rg` o deixaria em 0 V. Você mediu 0,58 V, então o caminho de volta existe.",
              },
            ],
            hints: [
              "Calcule a saída que o ganho pediria com 0,70 V na entrada.",
              "O ganho é 1 + 47/10 = 5,7. Compare o resultado com a alimentação.",
            ],
            explain:
              "Medir as duas entradas é o primeiro teste em qualquer estágio com amplificador. Iguais, a malha está fechada e o problema está antes ou depois. Diferentes, a saída saturou ou o caminho de volta se rompeu, e a tensão de saída diz qual dos dois.",
          },
        },
      ],
    },
    {
      id: "mais-e-menos-um-em-zero-a-tres",
      title: "Pôr ±1 V dentro de 0 a 3,3 V",
      covers: ["amplificadores-operacionais-e-condicionamento--alimentacao-unica-e-referencia"],
      blocks: [
        {
          k: "texto",
          text: "Com alimentação única não existe tensão negativa, então o zero do sensor precisa ir para outro lugar. São duas contas. O ganho é a largura que você quer dividida pela largura que você tem: para ocupar de 0,15 a 3,15 V com um sinal de -1 a 1 V, `3,0 / 2,0 = 1,5`. A referência é a saída desejada quando a entrada é zero: `0,15 + 1 × 1,5 = 1,65 V`, o meio da alimentação.",
        },
        {
          k: "texto",
          text: "O amplificador diferencial faz as duas de uma vez. O sensor entra por R1 de 10 kΩ em `V+`, a referência entra por R2 de 15 kΩ no mesmo ponto, e um par igual liga `V-` ao GND do sensor e à saída. Os 0,15 V de folga em cada ponta existem porque nenhuma saída encosta de verdade na alimentação.",
        },
        {
          k: "texto",
          text: "A referência sai de um divisor, mas não direto. A resistência do divisor entraria em série com R2 e estragaria o ganho e a rejeição de ruído. Ponha um capacitor no divisor e um seguidor depois dele. O sinal nem sempre é simétrico, e aí meia alimentação deixa de ser a resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "referencia-deslocada",
            title: "Um sinal que não é simétrico",
            level: "pratica",
            prompt:
              "Um sensor vai de -0,5 V a 1,5 V, e o ganho é 1,5. A saída do amplificador precisa ficar entre 0,05 V e 3,25 V. Escolha o divisor de 3,3 V que gera a referência, antes do seguidor. A placa usa bateria, e resistência alta no divisor capta ruído.",
            circuit: { model: "divisor", vin: 3.3 },
            goals: [
              {
                name: "Referência que mantém o sinal na faixa",
                measure: "vout",
                min: 0.8,
                max: 1,
                unit: "V",
              },
              { name: "Gasto permanente da bateria", measure: "current", max: 200, unit: "µA" },
              { name: "Resistência vista pelo seguidor", measure: "rth", max: 10, unit: "kΩ" },
            ],
            solution: { r1: 20000, r2: 7500 },
            hints: [
              "Com a entrada em -0,5 V a saída vale a referência menos 0,75 V. Com 1,5 V, a referência mais 2,25 V.",
              "O alvo é 0,9 V, então R1 é cerca de 2,7 vezes R2. A soma dos dois decide o consumo: 200 µA pedem mais de 16,5 kΩ.",
            ],
            explain:
              "Com 20 kΩ e 7,5 kΩ a referência é 0,90 V e o divisor gasta 120 µA. Quem repetiu 1,65 V por hábito mandaria a crista para 3,9 V, e ela sairia cortada. A tolerância dos resistores move a referência alguns centésimos: a saída continua na faixa, e o zero se corrige em firmware, lendo o ADC com o sensor parado.",
          },
        },
      ],
    },
    {
      id: "o-que-o-ideal-escondeu",
      title: "O que o modelo ideal escondeu",
      covers: ["amplificadores-operacionais-e-condicionamento--parametros-reais"],
      blocks: [
        {
          k: "tabela",
          caption: "Três amplificadores alimentados em 3,3 V, pelos limites do datasheet",
          head: ["Limite", "LM358B", "MCP6001", "TLV9002"],
          rows: [
            ["Entrada aceita", "0 a 1,8 V", "-0,3 a 3,6 V", "-0,1 a 3,4 V"],
            ["Saída alcança no alto", "cerca de 1,9 V", "3,27 V", "3,28 V"],
            ["Ganho-banda", "1,2 MHz", "1 MHz", "1 MHz"],
            ["Slew rate", "0,5 V/µs", "0,6 V/µs", "2 V/µs"],
            ["Offset máximo a 25 °C", "±3 mV", "±4,5 mV", "±1,6 mV"],
          ],
        },
        {
          k: "texto",
          text: "A primeira coluna responde à abertura. A saída do LM358 para cerca de 1,4 V abaixo da alimentação, qualquer que seja ela. Em 12 V ninguém percebe. Em 3,3 V, sobra pouco mais da metade. Procure `rail-to-rail input/output`, confirme a alimentação mínima e leia a condição: a saída chega a 20 mV do trilho com carga leve, e a mais de 50 mV com 2 kΩ.",
        },
        {
          k: "texto",
          text: "O offset é uma diferença de alguns milivolts entre as entradas que o chip traz de fábrica, e ela é multiplicada junto com o sinal. Com ganho 100, 4,5 mV viram 0,45 V na saída. O CMRR diz quanto do que é comum às duas entradas vaza para a saída. A corrente de polarização, de picoampères em CMOS, só importa quando o sensor tem resistência de megaohms. O ruído cresce com a banda e com o valor dos resistores.",
        },
        {
          k: "texto",
          text: "Dois limites de velocidade competem. O ganho-banda reparte: com 1 MHz e ganho 10, sobram 100 kHz. O slew rate é a inclinação máxima da saída, e uma senoide de pico `Vp` precisa de `2π × f × Vp`. O primeiro vale para sinal pequeno, o segundo para sinal grande. Manda o menor.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "limite-de-velocidade",
            title: "Qual limite chega primeiro?",
            level: "pratica",
            prompt:
              "Um MCP6001 tem ganho 10 e entrega na saída uma senoide de 3 V pico a pico. Até que frequência, em kHz, ele a reproduz sem que nenhum dos dois limites atrapalhe?",
            answer: 63.7,
            tolerance: 1,
            unit: "kHz",
            hints: [
              "Calcule os dois limites. O ganho-banda dá 1 MHz / 10.",
              "No slew rate, o pico é 1,5 V: `f = 0,6 V/µs / (2π × 1,5 V)`.",
            ],
            explain:
              "O ganho-banda permitiria 100 kHz, mas o slew rate para em 64 kHz. Passando dele, a senoide vira triângulo no osciloscópio, e esse formato é o diagnóstico. Trocar por um TLV9002 empurra o slew para mais de 200 kHz, e o limite volta a ser o ganho-banda.",
          },
        },
      ],
    },
    {
      id: "milivolts-sobre-volts",
      title: "Milivolts em cima de volts",
      covers: [
        "amplificadores-operacionais-e-condicionamento--amplificador-de-instrumentacao-e-ponte",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma célula de carga é uma ponte de Wheatstone: dois divisores lado a lado, em que o peso estica uns resistores e comprime outros. Sem peso, os dois meios ficam em metade da alimentação. Com peso, eles se afastam alguns milivolts. O sinal é a diferença, `sensibilidade × alimentação`: uma célula de 2 mV/V em 3,3 V dá 6,6 mV no fundo de escala, em cima de 1,65 V que não interessam.",
        },
        {
          k: "texto",
          text: "O amplificador diferencial de quatro resistores falha aqui por dois motivos. Ele carrega a ponte, e a rejeição ao que é comum depende de os resistores casarem: com peças de 1%, até 1 parte em 60 do que é comum vaza. O amplificador de instrumentação põe entradas de alta impedância e resistores casados dentro do chip, e um resistor externo define o ganho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "resistor-da-balanca",
            title: "Um resistor para a balança",
            level: "pratica",
            prompt:
              "A célula de 2 mV/V está em 3,3 V e vai para um INA333, em que `G = 1 + 100 kΩ / RG`. No fundo de escala a saída deve subir 3,0 V. Qual é o valor de `RG`, em ohms?",
            answer: 220.5,
            tolerance: 1.5,
            unit: "Ω",
            hints: [
              "O fundo de escala da célula é 2 mV/V × 3,3 V. O ganho é 3,0 V dividido por isso.",
              "O ganho dá 454,5. Tire 1 e divida 100 kΩ pelo resultado.",
            ],
            explain:
              "O valor comercial é 220 Ω, com ganho 455. O offset do INA333, de até 25 µV, vira 11 mV na saída: some com a tara, pesando o prato vazio. Alimente a ponte e a referência do ADC pela mesma tensão. Se ela oscilar, o sinal e a régua oscilam juntos, e a leitura não muda.",
          },
        },
      ],
    },
    {
      id: "antes-de-amostrar",
      title: "Antes de amostrar",
      covers: [
        "amplificadores-operacionais-e-condicionamento--filtros-ativos-e-anti-aliasing",
        "amplificadores-operacionais-e-condicionamento--interface-com-adc",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um ADC que amostra 1000 vezes por segundo só distingue frequências até 500 Hz, a metade. O que estiver acima não some: aparece disfarçado de frequência baixa. É o aliasing, e depois de amostrado não há código que separe o disfarce do sinal. O filtro tem de vir antes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "pico-que-nao-existe",
            title: "O pico que não existe",
            level: "pratica",
            prompt:
              "Um medidor de vibração amostra a 1 kHz, sem filtro na entrada. Ao lado, um motor é acionado por PWM de 20,05 kHz. No espectro aparece um pico firme que some quando o motor para. Em que frequência, em Hz, ele aparece?",
            answer: 50,
            tolerance: 0.5,
            unit: "Hz",
            hints: [
              "Uma frequência igual a um múltiplo exato da amostragem apareceria parada, em 0 Hz.",
              "Encontre o múltiplo de 1 kHz mais próximo de 20,05 kHz. O pico aparece na diferença.",
            ],
            explain:
              "São 50 Hz, e muita gente culparia a rede elétrica. Só que a rede no Brasil é de 60 Hz. O teste é mudar a taxa de amostragem: um pico verdadeiro fica no lugar, e um disfarçado anda. Com 1010 Hz, este iria para 150 Hz.",
          },
        },
        {
          k: "texto",
          text: "Um RC simples corta devagar: dez vezes acima do corte, ainda passa um décimo. Cada ordem a mais multiplica essa queda por dez. O Sallen-Key faz segunda ordem com um amplificador, dois resistores e dois capacitores. Com 10 kΩ, 10 kΩ, 22 nF e 10 nF, o corte fica em 1,07 kHz. A realimentação múltipla é a outra topologia comum: inverte o sinal e segura melhor as frequências muito altas, em que o amplificador já perdeu o ganho.",
        },
        {
          k: "texto",
          text: "Onde cortar? Acima da banda útil e bem abaixo da metade da amostragem. Para um sinal até 500 Hz amostrado a 10 kHz, cortar em 1 kHz deixa quase uma década até 9,5 kHz, a primeira frequência que cairia sobre o sinal. Amostrar mais rápido costuma sair mais barato que um filtro de ordem alta.",
        },
        {
          k: "texto",
          text: "Depois do filtro vem a entrada do ADC, que carrega um capacitor de poucos picofarads em cada leitura. No STM32F411, com clock de 21 MHz e 15 ciclos de amostragem, a fonte pode ter uns 4 kΩ. Um divisor de 100 kΩ ligado direto lê errado, e o erro muda conforme o canal lido antes. As saídas são aumentar os ciclos, pôr um capacitor de alguns nanofarads no pino, que entrega a carga na hora, ou usar um seguidor. E a leitura nunca é melhor que a referência: 1% de erro nela é 1% em tudo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "filtro-antes-do-adc",
            title: "O filtro que some com o pico falso",
            level: "pratica",
            prompt:
              "Um sensor de vibração lento interessa até 100 Hz. O STM32F411 passou a amostrar a 10 kHz, com 15 ciclos por leitura. A primeira frequência que cairia sobre o sinal é 10 kHz - 100 Hz = 9,9 kHz, e nela há 200 mV de ruído. Escolha R e C de um RC ligado direto ao pino:\n- O corte fica em pelo menos 200 Hz, para os 100 Hz passarem quase inteiros.\n- O ruído de 9,9 kHz cai 30 dB ou mais.\n- O ADC enxerga no máximo 4 kΩ.",
            circuit: { model: "rc-passa-baixa", vin: 0.2, probeHz: 9900 },
            goals: [
              { name: "Deixa passar a banda útil", measure: "fc", min: 200, unit: "Hz" },
              { name: "Derruba o que viraria aliasing", measure: "gain", max: -30, unit: "dB" },
              { name: "Fonte que o ADC aceita", measure: "rout", max: 4, unit: "kΩ" },
            ],
            solution: { r: 3000, c: 2.2e-7 },
            hints: [
              "30 dB são cerca de 32 vezes. Em um RC de primeira ordem, o corte fica 32 vezes abaixo da frequência do ruído.",
              "Isso põe o corte entre 200 e 313 Hz. Com `fc = 1/(2πRC)`, o produto R × C fica entre 0,51 e 0,80 ms.",
              "Escolha R abaixo de 4 kΩ e calcule C. Com 3 kΩ, C fica entre 170 e 265 nF.",
            ],
            explain:
              "Com 3 kΩ e 220 nF o corte fica em 241 Hz e sobram 5 mV do ruído. Com a amostragem antiga, de 1 kHz, a frequência perigosa seria 900 Hz, e o mesmo filtro só a derrubaria uns 12 dB. Subir a taxa de amostragem foi o que deixou um resistor e um capacitor darem conta. Se nem assim coubesse, viria o Sallen-Key.",
          },
        },
      ],
    },
    {
      id: "decidir-sem-tremer",
      title: "Decidir sem tremer",
      covers: ["amplificadores-operacionais-e-condicionamento--comparadores-e-histerese"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes você não quer o valor, só saber se passou do limite. Aí o ganho enorme sem realimentação negativa serve: é um comparador. O problema é o ruído. Quando um sinal lento cruza o limiar, cada tremida cruza de volta, e o relé bate como uma campainha.",
        },
        {
          k: "texto",
          text: "A histerese resolve com dois limiares. Um resistor da saída para `V+` empurra a entrada no sentido em que ela acabou de ir, e o sinal precisa voltar bastante para desfazer a decisão. Com o sinal entrando por R1 e o retorno por R2, a distância entre os limiares é `VDD × R1 / R2`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "resistor-de-histerese",
            title: "O relé que bate",
            level: "pratica",
            prompt:
              "O sinal de um nível de água tem 60 mV pico a pico de ruído. O comparador trabalha em 3,3 V, com saída que chega aos trilhos, e R1 é de 10 kΩ. Você quer uma histerese de pelo menos o dobro do ruído. Qual é o maior R2, em kΩ?",
            answer: 275,
            tolerance: 3,
            unit: "kΩ",
            hints: [
              "O dobro do ruído são 120 mV. Isole R2 em `VDD × R1 / R2`.",
              "3,3 V × 10 kΩ / 0,12 V.",
            ],
            explain:
              "Dá 275 kΩ: use 270 kΩ, que deixa 122 mV. Exagerar também custa, porque a histerese é uma zona em que o circuito não reage. Com R2 de 33 kΩ ela teria 1 V, e a bomba só desligaria com o nível muito longe de onde ligou.",
          },
        },
        {
          k: "texto",
          text: "Um amplificador operacional sobrando no chip serve de comparador para nível de água ou temperatura. Para velocidade, não. O MCP6001 leva mais de 5 µs só para atravessar 3,3 V, e um TLV3201, que é comparador, responde em 40 ns. Alguns amplificadores ainda têm diodos entre as entradas e não toleram que elas fiquem afastadas. Confira a tensão diferencial máxima antes de aproveitar.",
        },
      ],
    },
    {
      id: "tres-sensores",
      title: "Três sensores, três cuidados",
      covers: ["amplificadores-operacionais-e-condicionamento--sensores-tipicos"],
      blocks: [
        {
          k: "texto",
          text: "O termistor NTC é um resistor que cai com o calor: 10 kΩ a 25 °C, uns 3,6 kΩ a 50 °C. Um divisor com um resistor fixo de 10 kΩ basta, sem amplificador. A curva é torta, e o firmware a endireita. Aproveite para detectar o que sempre acontece em campo: o fio do sensor rompe ou entra em curto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ntc-com-fio-rompido",
            title: "Temperatura, ou sensor com defeito",
            level: "pratica",
            prompt:
              "Um resistor de 10 kΩ liga 3,3 V ao pino do ADC de 12 bits, e o NTC liga o pino ao GND. Escreva `temperatura(leitura)`, que recebe um inteiro de 0 a 4095:\n- Devolva a temperatura em °C, com uma casa.\n- O NTC tem 10 kΩ a 25 °C (298,15 K) e B de 3977: `1/T = 1/298,15 + ln(R/10000)/B`, com T em kelvin.\n- Leitura abaixo de 20 ou acima de 4075 é defeito na fiação: devolva `None`.",
            starter: `from math import log

def temperatura(leitura):
    r = 10000 * leitura / (4096 - leitura)
    # Falta converter r em temperatura e recusar leitura de fio rompido.
    return round(r, 1)


print(temperatura(2048))
`,
            solution: `from math import log

def temperatura(leitura):
    if leitura < 20 or leitura > 4075:
        return None
    r = 10000 * leitura / (4096 - leitura)
    kelvin = 1 / (1 / 298.15 + log(r / 10000) / 3977)
    return round(kelvin - 273.15, 1)


print(temperatura(2048))
`,
            tests: [
              {
                name: "meio da escala são 25 °C",
                expr: "temperatura(2048)",
                expect: "25.0",
                hint: "Leitura 2048 significa NTC igual ao resistor fixo. O logaritmo de 1 é 0.",
              },
              {
                name: "leitura baixa é quente",
                expr: "temperatura(1024)",
                expect: "51.8",
              },
              {
                name: "leitura alta é frio, e abaixo de zero funciona",
                expr: "temperatura(3600)",
                expect: "-13.6",
              },
              {
                name: "fio rompido lê 4095, o topo da escala",
                expr: "temperatura(4095)",
                expect: "None",
              },
              {
                name: "curto no cabo lê 0",
                expr: "temperatura(0)",
                expect: "None",
                hint: "Teste os limites antes da conta: com 0 a resistência é zero, e zero não tem logaritmo.",
              },
              {
                name: "4076 já é defeito, e 4075 ainda é temperatura",
                expr: "[temperatura(4076), temperatura(4075)]",
                expect: "[None, -59.4]",
                hint: "Defeito é acima de 4075. O próprio 4075 ainda vale.",
              },
              {
                name: "19 já é defeito, e 20 ainda é temperatura",
                expr: "[temperatura(19), temperatura(20)]",
                expect: "[None, 222.6]",
                hint: "Defeito é abaixo de 20. O próprio 20 ainda vale.",
              },
            ],
            hints: [
              "Comece pelo `if` dos dois limites, antes de calcular `r`.",
              "`kelvin = 1 / (1 / 298.15 + log(r / 10000) / 3977)`. Depois tire 273,15.",
            ],
            explain:
              "Sem o teste, um fio rompido parece um frio polar, e o aquecedor liga para sempre. É assim que uma falha de sensor vira acidente. A equação com B erra mais longe da faixa de 25 a 85 °C em que ele foi medido: para precisão fora dela, use a tabela do fabricante.",
          },
        },
        {
          k: "texto",
          text: "O fotodiodo entrega corrente, não tensão: um BPW34 dá uns 47 µA sob 1 mW/cm² de infravermelho. O amplificador de transimpedância a converte com um resistor só, `V = I × Rf`: 62 kΩ levam aqueles 47 µA a 2,9 V. Ponha alguns picofarads em paralelo com `Rf`, porque a capacitância do fotodiodo faz o circuito oscilar.",
        },
        {
          k: "texto",
          text: "Para corrente, um resistor de miliohms, o shunt. No lado do GND é simples, mas o terra da carga sobe junto com a corrente e um curto para o chassi passa despercebido. No lado da alimentação ele vê tudo, e o amplificador precisa aceitar entradas acima da própria alimentação. O INA180 aceita até 26 V alimentado em 3,3.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ganho-do-shunt",
            title: "Qual INA180 comprar?",
            level: "pratica",
            prompt:
              "Um motor de 12 V puxa até 3 A. O shunt é de 10 mΩ, no lado da alimentação, e o ADC vai de 0 a 3,3 V. O INA180 é vendido com quatro ganhos fixos. Qual você compra?",
            options: [
              {
                text: "A1, ganho 20",
                correct: false,
                feedback:
                  "3 A dão 30 mV no shunt e 0,6 V na saída. Funciona e joga fora quatro quintos da resolução do ADC.",
              },
              {
                text: "A2, ganho 50",
                correct: false,
                feedback:
                  "A saída chegaria a 1,5 V, menos da metade da escala. Seria a escolha se o motor pudesse passar de 3 A na partida.",
              },
              {
                text: "A3, ganho 100",
                correct: true,
                feedback:
                  "30 mV × 100 dá 3,0 V, dentro dos 3,27 V que a saída garante. O shunt dissipa 90 mW.",
              },
              {
                text: "A4, ganho 200",
                correct: false,
                feedback:
                  "A saída satura em 1,6 A, e daí para cima o firmware lê sempre o mesmo número.",
              },
            ],
            hints: [
              "Primeiro a tensão no shunt com a corrente máxima. Depois multiplique por cada ganho.",
              "A saída não passa de 3,27 V. Escolha o maior ganho que ainda cabe.",
            ],
            explain:
              "Shunt e ganho se escolhem juntos. Um shunt maior dá sinal maior e mais calor, porque a potência cresce com o quadrado da corrente. Ligue as entradas do amplificador nas duas pontas do resistor, por trilhas próprias: alguns milímetros de trilha com a corrente do motor já somam miliohms à medida.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "qualquer-sensor-no-adc",
    title: "Uma calculadora para qualquer sensor",
    level: "desafio",
    prompt:
      "O circuito é o amplificador diferencial da aula, em 3,3 V: `saída = VIN × R2/10000 + VREF`. Escreva `condiciona(vmin, vmax)` para um sensor que vai de `vmin` a `vmax`. Escolha o maior R2 da lista `VALORES` que cumpra as duas condições:\n- A saída varia no máximo 3,0 V.\n- A referência que põe o centro do sinal em 1,65 V fica de 0,1 a 3,2 V, para o seguidor alcançá-la.\nDevolva `(R2, VREF)`, com a referência arredondada em duas casas.",
    starter: `E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30,
       33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]
VALORES = [n * 10 ** d for d in range(1, 5) for n in E24]  # 100 ohms a 910 k

def condiciona(vmin, vmax):
    ganho = 3.0 / (vmax - vmin)
    r2 = 10000 * ganho  # Este resistor existe na loja?
    return (r2, 1.65)   # E se o sinal nao for simetrico?


print(condiciona(-1, 1))
`,
    solution: `E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30,
       33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91]
VALORES = [n * 10 ** d for d in range(1, 5) for n in E24]  # 100 ohms a 910 k

def condiciona(vmin, vmax):
    centro = (vmin + vmax) / 2
    folga = 1e-9  # Ponto flutuante pode errar no ultimo digito.
    for r2 in reversed(VALORES):
        ganho = r2 / 10000
        vref = 1.65 - centro * ganho
        cabe = (vmax - vmin) * ganho <= 3.0 + folga
        alcanca = 0.1 - folga <= vref <= 3.2 + folga
        if cabe and alcanca:
            return (r2, round(vref, 2))
    return None


print(condiciona(-1, 1))
`,
    tests: [
      {
        name: "o sensor da abertura: ganho 1,5 e meia alimentação",
        expr: "condiciona(-1, 1)",
        expect: "(15000, 1.65)",
      },
      {
        name: "sinal assimétrico muda a referência",
        expr: "condiciona(-0.5, 1.5)",
        expect: "(15000, 0.9)",
        hint: "A referência é 1,65 V menos o centro do sinal vezes o ganho.",
      },
      {
        name: "um sensor de 0 a 5 V precisa ser reduzido",
        expr: "condiciona(0, 5)",
        expect: "(5600, 0.25)",
        hint: "O ideal seria 6 kΩ, que não existe na série. 6,2 kΩ estoura a faixa.",
      },
      {
        name: "±10 V de um equipamento industrial",
        expr: "condiciona(-10, 10)",
        expect: "(1500, 1.65)",
      },
      {
        name: "±100 mV pede ganho 15",
        expr: "condiciona(-0.1, 0.1)",
        expect: "(150000, 1.65)",
        hint: "Para sinal pequeno o ganho passa de 1, e R2 fica maior que os 10 kΩ de R1. A lista vai até 910 kΩ.",
      },
      {
        name: "de 1 a 3 V, a referência limita o ganho",
        expr: "condiciona(1, 3)",
        expect: "(7500, 0.15)",
        hint: "Com 15 kΩ a referência teria de ser -1,35 V. Reduza R2 até ela caber.",
      },
      {
        name: "um sinal todo negativo também cabe",
        expr: "condiciona(-5, -0.8)",
        expect: "(5100, 3.13)",
        hint: "Com 5,6 kΩ a referência seria 3,27 V, acima do que o seguidor alcança.",
      },
    ],
    hints: [
      "Não calcule R2: teste. Percorra `VALORES` do maior para o menor e devolva o primeiro que cumpre as duas condições.",
      "Para cada candidato, `ganho = r2 / 10000` e `vref = 1.65 - centro * ganho`, em que `centro` é a média de `vmin` e `vmax`.",
      "Arredonde a referência só no `return`: arredondar antes muda a comparação com os limites.",
    ],
    explain:
      "O caso de 1 a 3 V é o mais instrutivo: a conta do ganho estava certa e o circuito não existia, porque pedia uma referência negativa. Lá se perde metade da escala, e quem precisa dela usa outra topologia. O próximo passo é o desafio do tópico: simular este estágio com o modelo SPICE do fabricante e ver se a saída inteira passa sem cortar.",
  },
  recap: [
    "Com realimentação negativa as entradas ficam iguais. Se o multímetro mostra diferença, a saída saturou ou a malha abriu.",
    "Ganho é largura desejada sobre largura disponível. Referência é a saída com entrada zero.",
    "Em 3,3 V, exija entrada e saída rail-to-rail e leia a condição de carga.",
    "Entre ganho-banda e slew rate, manda o que chega primeiro.",
    "Filtro anti-aliasing vem antes do ADC. Depois de amostrar, o disfarce é permanente.",
    "Histerese maior que o ruído, e leitura de sensor fora da faixa tratada como defeito.",
  ],
};
