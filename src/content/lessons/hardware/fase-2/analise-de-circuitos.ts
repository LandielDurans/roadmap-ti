import type { Lesson } from "@/domain/lesson";

// Números conferidos em ngspice 47 e NumPy; pull-up do NRST na folha de dados do STM32F411
// (tabela de características do pino NRST); sufixos de escala e análises no manual do ngspice.
export const lesson: Lesson = {
  topicId: "analise-de-circuitos",
  opening:
    "Uma bateria de 4,2 V alimenta dois resistores de 1 MΩ em série. No meio deles deveria haver 2,1 V. Um multímetro marca 2,00 V. Outro, mais barato, marca 1,40 V no mesmo ponto. Os dois estão calibrados e a bateria não mudou. Qual deles está certo?",
  goal: "No fim você calcula a tensão de qualquer nó de um circuito com resistores, prevê quanto uma entrada derruba um divisor, escolhe R e C de um filtro para um conversor e escreve a netlist com que o ngspice confere a sua conta.",
  chapters: [
    {
      id: "dois-pontos",
      title: "Toda tensão tem dois pontos",
      covers: [
        "analise-de-circuitos--grandezas-e-convencoes",
        "analise-de-circuitos--ohm-kirchhoff-e-associacoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Tensão é diferença entre dois pontos. Quando alguém diz que um pino está em 3,3 V, falta metade da frase: em relação ao terra, o nó que você escolheu como zero. O multímetro só subtrai, ponta vermelha menos ponta preta. Inverta as pontas e o sinal inverte.",
        },
        {
          k: "texto",
          text: "A corrente ganha sentido do mesmo jeito: escolha uma seta e calcule. Se der negativo, ela anda ao contrário da seta. Por convenção, quando a corrente entra pelo terminal positivo de um componente, a potência `P = V × I` é positiva e ele consome energia. Resistor sempre consome. Bateria consome ao carregar e fornece ao alimentar a placa.",
        },
        {
          k: "lista",
          items: [
            "Ohm: `V = R × I`, em que V é a tensão entre as duas pontas do resistor.",
            "Kirchhoff nos nós: tudo o que entra em um nó sai dele. Corrente não se acumula em fio.",
            "Kirchhoff nas malhas: dê uma volta completa no circuito somando subidas e quedas e o total é zero.",
            "Em série a corrente é a mesma e as resistências somam. Em paralelo a tensão é a mesma e `R = R1 × R2 / (R1 + R2)`, sempre menor que o menor dos dois.",
          ],
        },
        {
          k: "texto",
          text: "O divisor sai dessas regras. Com dois resistores em série, a corrente é `VIN / (R1 + R2)`, e a tensão sobre o de baixo é `VIN × R2 / (R1 + R2)`. O divisor de corrente é o espelho: com dois resistores em paralelo, passa mais pelo menor, e a parte de R1 é `I × R2 / (R1 + R2)`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Antes de encostar as pontas",
          text: "Tudo nesta aula é circuito de até 12 V, com fonte limitada em corrente. Nada aqui se mede na tomada. E o multímetro em modo de corrente é quase um fio: em paralelo com uma fonte ou bateria, ele vira um curto. Meça corrente pela tensão sobre um resistor conhecido, como no exercício abaixo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "corrente-sem-abrir",
            title: "Corrente sem abrir a trilha",
            level: "aquecimento",
            prompt:
              "Um resistor de 47 Ω fica em série com a alimentação de um módulo de rádio. Com a ponta preta no GND, você mede 3,30 V de um lado do resistor e 3,02 V do outro. Quanta corrente o módulo puxa, em mA?",
            answer: 5.96,
            tolerance: 0.05,
            unit: "mA",
            hints: [
              "A lei de Ohm quer a tensão entre as pontas do resistor. As duas leituras são em relação ao GND.",
              "3,30 V - 3,02 V = 0,28 V. Divida por 47 Ω.",
            ],
            explain:
              "São 5,96 mA. Usar 3,30 V na conta daria 70 mA, o erro mais comum aqui. Na bancada, medir direto sobre o resistor é melhor que subtrair duas leituras: os erros de cada uma somam, e a diferença é pequena.",
          },
        },
      ],
    },
    {
      id: "a-carga-muda-o-circuito",
      title: "Medir muda o circuito",
      covers: ["analise-de-circuitos--thevenin-norton-e-superposicao"],
      blocks: [
        {
          k: "texto",
          text: "O multímetro da abertura tem resistência interna: 10 MΩ no primeiro, 1 MΩ no segundo. Ligado no meio do divisor, ele fica em paralelo com o resistor de baixo. No aparelho barato, 1 MΩ com 1 MΩ dá 500 kΩ, e o divisor passa a ser de 1 MΩ com 500 kΩ: 1,40 V. Os dois leram certo. Cada um mediu um circuito diferente do seu.",
        },
        {
          k: "texto",
          text: "O teorema de Thévenin resolve para qualquer aparelho de uma vez: visto por dois terminais, qualquer circuito de fontes e resistores se comporta como uma fonte só, `Vth`, em série com um resistor só, `Rth`. `Vth` é a tensão com nada ligado. `Rth` é a resistência que se vê ali com as fontes de tensão trocadas por fio. Em um divisor, é R1 em paralelo com R2.",
        },
        {
          k: "diagrama",
          caption:
            "O divisor da abertura visto pelo medidor: 2,1 V atrás de 500 kΩ. Com 10 MΩ a leitura é 2,1 × 10 / 10,5 = 2,00 V; com 1 MΩ, 2,1 × 1 / 1,5 = 1,40 V.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "vth", label: "Vth", hint: "2,1 V" },
              { id: "rth", label: "Rth", hint: "500 kΩ", accent: true },
              { id: "no", label: "Ponto medido" },
              { id: "carga", label: "Medidor", hint: "1 ou 10 MΩ até o GND" },
            ],
            edges: [
              { from: "vth", to: "rth" },
              { from: "rth", to: "no" },
              { from: "no", to: "carga" },
            ],
          },
        },
        {
          k: "texto",
          text: "Vale para qualquer saída ligada em qualquer entrada. O `Rth` do sensor aparece no datasheet como impedância de saída; o conversor tem a de entrada. O erro de carga é perto de `Rth / Rentrada`: para errar menos de 1%, a entrada precisa ser umas 100 vezes maior que a saída. Se não for, ponha um buffer no meio ou baixe os resistores.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "impedancia-do-sensor",
            title: "O sensor sem datasheet",
            level: "pratica",
            prompt:
              "Um sensor sem manual entrega 2,50 V medidos com um multímetro de 10 MΩ. Com um resistor de 10 kΩ entre a saída e o GND, a leitura cai para 2,00 V. Qual é a impedância de saída do sensor, em kΩ? Pode desprezar o multímetro.",
            answer: 2.5,
            tolerance: 0.03,
            unit: "kΩ",
            hints: [
              "Sem carga você leu `Vth`. Com o resistor, a corrente que passa é 2,00 V / 10 kΩ.",
              "Essa corrente, 0,2 mA, derruba 0,50 V dentro do sensor. Quem derruba é `Rth`.",
            ],
            explain:
              "0,50 V / 0,2 mA = 2,5 kΩ. Duas leituras e um resistor bastam para caracterizar uma saída desconhecida. Comece com um resistor alto e vá baixando: em curto, muita saída queima.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "sinal-de-dez-volts",
            title: "Um sinal de 10 V em uma entrada de 3,3 V",
            level: "pratica",
            prompt:
              "Um transmissor de pressão tem saída de 0 a 10 V e entrega até 2,5 mA. O módulo de aquisição aceita 0 a 3,3 V e tem 20 kΩ de entrada, que já aparecem no esquema como carga. Escolha R1 e R2 para o fundo de escala de 10 V.",
            circuit: { model: "divisor", vin: 10, loadOhms: 20000 },
            goals: [
              {
                name: "Usa a faixa sem passar dela",
                measure: "vout",
                min: 2.7,
                max: 3.3,
                unit: "V",
              },
              {
                name: "O que o transmissor consegue entregar",
                measure: "current",
                max: 2.5,
                unit: "mA",
              },
              {
                name: "Saída firme perto da entrada de 20 kΩ",
                measure: "rth",
                max: 1.2,
                unit: "kΩ",
              },
            ],
            solution: { r1: 3300, r2: 1500 },
            hints: [
              "Resistores altos poupam o transmissor e deixam a saída fraca. Os baixos fazem o contrário.",
              "Para uns 3 V de 10 V, R1 fica perto de 2,2 vezes R2.",
              "O caminho todo precisa de pelo menos 4 kΩ, e o paralelo, de até 1,2 kΩ. Comece com R2 = 1,5 kΩ.",
            ],
            explain:
              "Com 3,3 kΩ e 1,5 kΩ a entrada vê 2,97 V e o transmissor entrega 2,1 mA. Solte a carga e compare com `VOUT` sem carga: 3,13 V. Os 5% de diferença são fixos e saem na calibração, desde que o módulo seja sempre o mesmo. Trocou o módulo, calibre de novo.",
          },
        },
        {
          k: "texto",
          text: "Duas variações para reconhecer nos livros. Norton é o mesmo circuito desenhado como fonte de corrente `Vth / Rth` em paralelo com `Rth`. E a carga recebe a maior potência quando é igual a `Rth`, situação boa para antenas e ruim para fontes: metade da energia vira calor do lado de dentro.",
        },
      ],
    },
    {
      id: "nos-e-matriz",
      title: "Vários caminhos no mesmo nó",
      covers: ["analise-de-circuitos--analise-nodal-e-de-malhas"],
      blocks: [
        {
          k: "texto",
          text: "Dois módulos I2C dividem o fio `SDA`. Um tem pull-up de 4,7 kΩ para 5 V; o outro, de 10 kΩ para 3,3 V. Em repouso, quanto há no fio? Não é série nem paralelo, então some as correntes que chegam ao nó e iguale a zero.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma equação por nó desconhecido",
          code: "(5 - V) / 4,7k  +  (3,3 - V) / 10k  =  0\n\nV × (1/4,7k + 1/10k)  =  5/4,7k + 3,3/10k\nV  =  1,394 mA / 0,3128 mS  =  4,46 V",
          notes: [
            {
              from: 1,
              text: "Cada termo é a corrente que vem de um lado: tensão de lá menos a do nó, sobre a resistência.",
            },
            {
              from: 4,
              text: "O pino de 3,3 V está recebendo 4,46 V. Se ele não for tolerante a 5 V, está sendo danificado em silêncio.",
            },
          ],
        },
        {
          k: "texto",
          text: "Isso é análise nodal. Repare que a resposta é uma soma em que cada fonte contribui com a sua parte. É a superposição: dá para calcular uma fonte de cada vez, com as outras de tensão trocadas por fio, e somar no fim. Só não some potências assim, porque elas dependem do quadrado da corrente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "tensao-de-um-no",
            title: "Uma calculadora para qualquer nó",
            level: "pratica",
            prompt:
              "Escreva `tensao_no(ligacoes)`, que devolve a tensão de um nó em volts.\n- Cada item da lista é um par `(tensão, resistência)`: um resistor, em ohms, que liga o nó a uma tensão conhecida.\n- O GND entra como tensão 0, e uma tensão pode ser negativa.\n- Lista vazia é um nó flutuando: devolva `None`.",
            starter: `def tensao_no(ligacoes):
    # Media simples das tensoes: ignora os resistores.
    return sum(v for v, r in ligacoes) / len(ligacoes)


print(tensao_no([(5, 4700), (3.3, 10000)]))
`,
            solution: `def tensao_no(ligacoes):
    if not ligacoes:
        return None
    corrente = sum(v / r for v, r in ligacoes)
    condutancia = sum(1 / r for v, r in ligacoes)
    return corrente / condutancia


print(tensao_no([(5, 4700), (3.3, 10000)]))
`,
            tests: [
              {
                name: "dois pull-ups em tensões diferentes dão 4,46 V",
                expr: "round(tensao_no([(5, 4700), (3.3, 10000)]), 2)",
                expect: "4.46",
                hint: "O resistor menor puxa mais. Divida cada tensão pela resistência dela antes de somar.",
              },
              {
                name: "um divisor comum também é um nó",
                expr: "round(tensao_no([(4.2, 1e6), (0, 1e6)]), 3)",
                expect: "2.1",
              },
              {
                name: "o medidor de 1 MΩ entra como mais um resistor para o GND",
                expr: "round(tensao_no([(4.2, 1e6), (0, 1e6), (0, 1e6)]), 3)",
                expect: "1.4",
                hint: "Quem liga ao GND não soma corrente, mas conta no denominador.",
              },
              {
                name: "nó ligado só ao GND está em 0 V, e não flutuando",
                expr: "tensao_no([(0, 10000)]) == 0",
                expect: "True",
                hint: "Soma de correntes igual a zero é uma resposta. O que decide o `None` é a lista estar vazia.",
              },
              {
                name: "aceita tensão negativa",
                expr: "round(tensao_no([(5, 10000), (-12, 20000)]), 2)",
                expect: "-0.67",
              },
              {
                name: "nó sem ligação devolve None",
                expr: "tensao_no([])",
                expect: "None",
                hint: "Lista vazia divide por zero.",
              },
            ],
            hints: [
              "O numerador é a soma de `v / r`. O denominador é a soma de `1 / r`.",
              "Trate a lista vazia antes: `if not ligacoes: return None`.",
            ],
            explain:
              "Esta função resolve qualquer nó cercado de tensões conhecidas: conflito de pull-up, divisor com carga, chave com resistores em cada posição. O que ela não faz é achar dois nós desconhecidos que dependem um do outro. Para isso vem a matriz.",
          },
        },
        {
          k: "texto",
          text: "Com dois nós desconhecidos, saem duas equações. Em vez de resolver à mão, monte a matriz olhando o desenho. Na diagonal entra a soma de `1/R` de tudo o que toca o nó. Fora dela, menos `1/R` do que liga um nó ao outro. À direita, a corrente que as fontes empurram para cada nó.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "5 V e 3,3 V, cinco resistores, dois nós",
          code: `import numpy as np

# 5 V -1k- A -2k2- GND    A -470- B    3,3 V -1k- B -3k3- GND
G = np.array([
    [1/1000 + 1/2200 + 1/470, -1/470],
    [-1/470, 1/1000 + 1/3300 + 1/470],
])
I = np.array([5/1000, 3.3/1000])
print(np.linalg.solve(G, I).round(3))`,
          notes: [
            {
              from: 5,
              to: 6,
              text: "A matriz é simétrica quando só há resistores. Se a sua não ficou, algum termo está errado.",
            },
          ],
          output: "[3.114 2.893]",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O NumPy roda no seu computador",
          text: "O Python desta página não traz NumPy. Instale com `pip install numpy` e rode este trecho aí, primeiro com estes valores e depois com os do seu circuito.",
        },
        {
          k: "texto",
          text: "Uma fonte de tensão entre dois nós atrapalha, porque ninguém sabe a corrente dela. A saída é cercar os dois nós e a fonte em uma bolha só, o supernó: some as correntes que cruzam a borda e acrescente a equação da fonte. Um diodo conduzindo se comporta quase assim, com 0,7 V fixos. Já a análise de malhas usa correntes de volta como incógnitas e tem o truque irmão, a supermalha, para fonte de corrente entre duas voltas. Fonte dependente, como o transistor com `Ic = hFE × Ib`, entra como mais um termo na linha do nó.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "supernode-com-diodo",
            title: "O diodo no meio do caminho",
            level: "pratica",
            prompt:
              "Um nó A recebe 5 V por 1 kΩ e tem 10 kΩ para o GND. De A sai um diodo que conduz com 0,7 V de queda até o nó B, e B tem 2,2 kΩ para o GND. Quanto o multímetro marca em A, em volts?",
            answer: 3.42,
            tolerance: 0.02,
            unit: "V",
            hints: [
              "Cerque A, o diodo e B. Entra corrente só pelo resistor de 1 kΩ e sai pelos de 10 kΩ e 2,2 kΩ.",
              "Troque B por A - 0,7: `(5 - A)/1 = A/10 + (A - 0,7)/2,2`, com tudo em kΩ.",
              "Junte os termos: `A × (1 + 0,1 + 0,4545) = 5 + 0,318`.",
            ],
            explain:
              "A fica em 3,42 V e B em 2,72 V. Confira pela outra lei: chegam 1,58 mA pelo resistor de 1 kΩ, saem 0,34 mA e 1,24 mA pelos outros dois, e a conta fecha. Conferir por Kirchhoff leva dez segundos e pega erro de sinal na hora.",
          },
        },
      ],
    },
    {
      id: "o-tempo-entra-na-conta",
      title: "Quando o tempo entra na conta",
      covers: ["analise-de-circuitos--capacitores-indutores-e-transitorios"],
      blocks: [
        {
          k: "texto",
          text: "Um capacitor guarda carga, e a tensão dele não salta: para mudar, precisa de corrente e de tempo, `i = C × dv/dt`. Um exemplo de placa: o chip puxa 50 mA a mais durante 1 µs e só há 100 nF ao lado dele. A tensão cai `I × t / C`, ou 0,5 V. É por isso que ao lado dos 100 nF, bons para picos curtos, vai um capacitor maior.",
        },
        {
          k: "texto",
          text: "O indutor é o oposto: quem não salta é a corrente, e `v = L × di/dt`. Interrompa de repente a corrente de uma bobina e a tensão sobe até achar um caminho, quase sempre por dentro do transistor que a desligou. A energia guardada é `C × V² / 2` em um e `L × I² / 2` no outro. Parados em corrente contínua, o capacitor vira circuito aberto e o indutor vira fio.",
        },
        {
          k: "tabela",
          caption:
            "Carga de um capacitor por um resistor: `V = Vfinal × (1 - e^(-t/τ))`, com τ = R × C",
          head: ["Tempo", "Chegou a", "Para que serve"],
          rows: [
            ["1 τ", "63,2%", "Achar τ no osciloscópio"],
            ["2 τ", "86,5%", "Estimativa rápida"],
            ["4,6 τ", "99,0%", "Leitura com 1% de erro"],
            ["5 τ", "99,3%", "Considerar terminado"],
          ],
        },
        {
          k: "texto",
          text: "Com resistor e indutor a curva é a mesma, mas quem sobe é a corrente e τ vale `L / R`. Para achar o instante em que o sinal cruza um limite, inverta a fórmula: `t = -τ × ln(1 - V/Vfinal)`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quanto-dura-o-reset",
            title: "O gravador apressado",
            level: "pratica",
            prompt:
              "O pino de reset de um STM32F411 tem pull-up interno de 40 kΩ (valor típico) e a placa põe 100 nF dele ao GND. O gravador solta o reset e espera 2 ms antes de falar com o chip, e às vezes falha. O chip só lê 1 quando a tensão passa de 70% da alimentação. Quantos milissegundos depois de solto isso acontece?",
            answer: 4.82,
            tolerance: 0.06,
            unit: "ms",
            hints: [
              "Primeiro τ: 40 kΩ × 100 nF.",
              "Com τ = 4 ms, falta achar `t` em `0,7 = 1 - e^(-t/τ)`.",
              "`t = -4 ms × ln(0,3)`, e `ln(0,3)` é -1,204.",
            ],
            explain:
              "São 4,8 ms, mais que o dobro da espera. E o pull-up interno varia de 30 a 50 kΩ de um chip para outro, então o pior caso passa de 6 ms: é a receita de um defeito que aparece em uma placa e não na vizinha. Aumente a espera ou reduza o capacitor.",
          },
        },
      ],
    },
    {
      id: "a-frequencia-entra-na-conta",
      title: "O que passa e o que fica",
      covers: [
        "analise-de-circuitos--fasores-e-impedancia",
        "analise-de-circuitos--resposta-em-frequencia-e-bode",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um capacitor segura variação lenta e deixa passar a rápida. Com sinal senoidal, dá para tratar isso como uma resistência que depende da frequência, a impedância. A do resistor é `R`, a do capacitor é `1/(jωC)`, a do indutor é `jωL`, com `ω = 2πf`. O `j` guarda o atraso: em um capacitor, a tensão chega um quarto de ciclo depois da corrente. A parte sem resistência se chama reatância.",
        },
        {
          k: "texto",
          text: "A senoide escrita como número complexo, com amplitude e fase, se chama fasor. Com ele, Ohm, Kirchhoff, divisor e Thévenin continuam valendo. O filtro RC é um divisor em que o resistor de baixo é o capacitor.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Filtro de 10 kΩ e 10 nF em três frequências",
          code: `import cmath, math

R, C = 10e3, 10e-9
fc = 1 / (2 * math.pi * R * C)
print(f"corte: {fc:.0f} Hz")
for f in (fc / 10, fc, fc * 10):
    zc = 1 / (2j * math.pi * f * C)
    h = zc / (R + zc)
    db = 20 * math.log10(abs(h))
    print(f"{f:6.0f} Hz  {abs(h):.3f}  {db:6.1f} dB  {math.degrees(cmath.phase(h)):5.1f} graus")`,
          notes: [
            { from: 8, text: "A mesma conta do divisor: o de baixo sobre a soma dos dois." },
            {
              from: 9,
              text: "Decibel de tensão: 20 dB é um fator de 10, 40 dB é 100, e 3 dB é cerca de 0,707.",
            },
          ],
          output:
            "corte: 1592 Hz\n   159 Hz  0.995    -0.0 dB   -5.7 graus\n  1592 Hz  0.707    -3.0 dB  -45.0 graus\n 15915 Hz  0.100   -20.0 dB  -84.3 graus",
        },
        {
          k: "texto",
          text: "O gráfico disso em escala logarítmica é o diagrama de Bode, e o do RC se desenha de cabeça: reto até o corte, 3 dB abaixo nele, e depois caindo 20 dB a cada década. O corte é `fc = 1/(2πRC)`. Troque R e C de lugar e você tem um passa-alta: mesmo corte, mas bloqueia o nível contínuo e deixa a variação passar.",
        },
        {
          k: "pense",
          question:
            "Um ruído de 200 mV em 100 kHz entra em um filtro com corte em 1 kHz. Quanto sai, sem calculadora?",
          answer:
            "De 1 kHz a 100 kHz são duas décadas, ou seja, 40 dB, que é dividir por 100. Sobram 2 mV.",
        },
        {
          k: "texto",
          text: "Em potência, a defasagem cobra a conta. Valor eficaz (RMS) é o valor contínuo que esquentaria o mesmo resistor: para uma senoide, o pico dividido por 1,414. Um motor pequeno que puxa 2 A de 24 V eficazes, com 37° de atraso, tem 48 VA de potência aparente e só 38 W de ativa, a que faz trabalho. A reativa, 29 var, vai e volta pelo cabo. As duas não somam direto: são os lados de um triângulo retângulo, e `38² + 29²` dá perto de `48²`.",
        },
      ],
    },
    {
      id: "quando-o-circuito-balanca",
      title: "Quando o circuito balança",
      covers: ["analise-de-circuitos--ressonancia-e-segunda-ordem"],
      blocks: [
        {
          k: "texto",
          text: "Com indutor e capacitor juntos, a energia vai de um para o outro, como em um balanço. A frequência desse vaivém é `f0 = 1/(2π√(LC))`. O que o faz parar é a resistência, e o fator Q mede quanto ele insiste: Q baixo, um solavanco; Q alto, muitas oscilações. Em série, `Q = √(L/C) / R`. No RLC paralelo a frequência é a mesma e a fórmula inverte: `Q = R / √(L/C)`. Abaixo de 0,5 não há oscilação.",
        },
        {
          k: "texto",
          text: "Você nunca comprou esse indutor, mas ele está lá. Um metro de cabo tem algo da ordem de 1 µH. Ligue um cabo de 5 V já energizado em uma placa com 10 µF cerâmicos e 0,1 Ω no caminho: `√(L/C)` dá 0,32 Ω, Q fica em 3,2, e a simulação mostra um pico de 8,0 V dez microssegundos depois do contato. Um regulador com máximo de 6 V morre ali, e o multímetro marca 5 V antes e depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "pico-ao-plugar",
            title: "O regulador que morre ao plugar",
            level: "pratica",
            prompt:
              "Três placas voltaram com o regulador de entrada queimado, sempre ao conectar o cabo com a fonte já ligada. Na entrada há só um cerâmico de 10 µF. O que você muda na placa?",
            options: [
              {
                text: "Um eletrolítico de 47 µF em paralelo com o cerâmico",
                correct: true,
                feedback:
                  "A resistência interna do eletrolítico (ESR), que costuma ser um defeito, aqui amortece. Com 0,5 Ω de ESR, o pico simulado cai de 8,0 V para 5,5 V. É a correção clássica para cabo que se conecta energizado.",
              },
              {
                text: "Trocar o cerâmico por outro de 22 µF, que segura mais",
                correct: false,
                feedback:
                  "Mais capacitância baixa `√(L/C)` e a frequência, mas a resistência continua quase zero. Na simulação o pico ainda chega a 7,3 V.",
              },
              {
                text: "Tirar o capacitor de entrada, já que é ele que oscila",
                correct: false,
                feedback:
                  "Sem ele o regulador perde a reserva de corrente e pode oscilar sozinho. O indutor do cabo continua lá, e a capacitância que sobra também.",
              },
              {
                text: "Um fusível de 1 A na entrada",
                correct: false,
                feedback:
                  "Fusível responde a calor, em milissegundos ou mais. O pico de tensão dura microssegundos e já matou o regulador.",
              },
            ],
            hints: [
              "O que tira energia de um balanço é o atrito. Qual opção acrescenta atrito?",
              "Procure a que aumenta a resistência em série com a capacitância.",
            ],
            explain:
              "O nome em inglês é ringing, e ele também aparece nas bordas de clock em fio comprido, em que um resistor de algumas dezenas de ohms perto de quem transmite faz o papel de atrito. Um diodo TVS na entrada é o reforço usual quando o cabo é longo.",
          },
        },
      ],
    },
    {
      id: "conferir-no-ngspice",
      title: "Deixe o simulador conferir você",
      covers: ["analise-de-circuitos--simulacao-spice"],
      blocks: [
        {
          k: "texto",
          text: "No SPICE o circuito é um texto, a netlist. A primeira linha é o título. Depois vem um componente por linha: a letra diz o tipo (`R`, `C`, `L`, `V`), seguem os nós que ele liga e o valor. O nó `0` é o terra e é obrigatório. As linhas com ponto dizem o que calcular.",
        },
        {
          k: "terminal",
          title: "O divisor da abertura, com o medidor barato",
          lines: [
            { cmd: "cat bateria.cir" },
            {
              out: "Divisor com medidor de 1 mega\nVBAT bat 0 4.2\nR1 bat meio 1Meg\nR2 meio 0 1Meg\nRM meio 0 1Meg\n.op\n.end",
            },
            { cmd: "ngspice -b bateria.cir" },
            {
              out: "        meio                             1.400000e+00\n        bat                              4.200000e+00\n        vbat#branch                      -2.80000e-06",
            },
          ],
        },
        {
          k: "lista",
          items: [
            "`.op`: tensões em repouso. Compare com a sua análise nodal.",
            "`.tran 10u 5m`: a forma de onda no tempo, com passo de 10 µs até 5 ms. É o osciloscópio.",
            "`.ac dec 20 10 100k`: varre de 10 Hz a 100 kHz, 20 pontos por década. É o Bode. A fonte precisa de `AC 1`.",
          ],
        },
        {
          k: "texto",
          text: "O simulador responde com seis casas a qualquer pergunta, inclusive à errada. Antes de rodar, estime a tensão e a corrente da fonte. A corrente aparece negativa quando a fonte fornece, pela convenção do primeiro capítulo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "netlist-dos-dois-pull-ups",
            title: "Os dois pull-ups, agora em netlist",
            level: "pratica",
            prompt:
              "Confira no ngspice os 4,46 V do fio `SDA`, já com um multímetro de 10 MΩ ligado nele. A fonte de 5 V e o primeiro resistor estão prontos. Escreva as linhas que faltam, na ordem dos comentários.\n- A fonte `V3`: 3,3 V entre o nó `v3` e o terra.\n- O resistor `R2`: 10 kΩ entre `v3` e `sda`.\n- O resistor `RM`, que é o multímetro: 10 MΩ entre `sda` e o terra.\n- O pedido das tensões em repouso.",
            lang: "texto",
            template:
              "Dois pull-ups no mesmo SDA\nV5 v5 0 5\nR1 v5 sda 4.7k\n* a fonte V3\n{{1}}\n* o resistor R2\n{{2}}\n* o multimetro RM\n{{3}}\n* o que calcular\n{{4}}\n.end",
            blanks: [
              {
                accept: ["V3 v3 0 3.3", "V3 v3 0 DC 3.3", "V3 v3 0 3.3V", "V3 v3 0 DC 3.3V"],
                ignoreCase: true,
              },
              {
                accept: [
                  "R2 v3 sda 10k",
                  "R2 sda v3 10k",
                  "R2 v3 sda 10000",
                  "R2 sda v3 10000",
                  "R2 v3 sda 10e3",
                  "R2 sda v3 10e3",
                ],
                ignoreCase: true,
              },
              {
                accept: [
                  "RM sda 0 10Meg",
                  "RM 0 sda 10Meg",
                  "RM sda 0 10000k",
                  "RM 0 sda 10000k",
                  "RM sda 0 10e6",
                  "RM 0 sda 10e6",
                  "RM sda 0 1e7",
                  "RM 0 sda 1e7",
                  "RM sda 0 10000000",
                  "RM 0 sda 10000000",
                ],
                ignoreCase: true,
              },
              { accept: [".op"], ignoreCase: true },
            ],
            hints: [
              "Cada linha é nome, primeiro nó, segundo nó e valor. O terra é o nó `0`, e o decimal se escreve com ponto.",
              "Na fonte, o primeiro nó é o positivo: `V3 v3 0` e o valor.",
              "Para o SPICE, `10M` são 10 mili. Mega se escreve `Meg`. A última é uma das três análises da lista acima.",
            ],
            explain:
              "O ngspice responde `sda = 4.455038`: a sua conta, menos 1,4 mV do multímetro. A surpresa está em `v3#branch = 1.155038e-04`. O sinal positivo diz que a fonte de 3,3 V está recebendo 0,12 mA em vez de fornecer. Se o regulador de 3,3 V não tiver outro consumo, essa corrente empurra a linha dele para cima.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "mega-virou-mili",
            title: "2100 A saindo de uma bateria",
            level: "pratica",
            prompt:
              "Um colega simulou o divisor de dois resistores de 1 MΩ com um capacitor de 100 nF. A tensão do meio deu 2,1 V, como esperado, e ele aprovou. A corrente da bateria, porém, saiu 2100 A. Marque todas as linhas erradas.",
            lang: "texto",
            code: `Entrada de bateria com filtro
VBAT bat 0 DC 4.2 AC 1
R1 bat meio 1M
R2 meio 0 1M
C1 meio 0 100n
.op
.end`,
            lines: [3, 4],
            hints: [
              "Que resistência total daria 2100 A com 4,2 V?",
              "São 2 mΩ. O SPICE não diferencia maiúsculas de minúsculas: o que `m` significa?",
            ],
            explain:
              "`M` no SPICE é mili, igual a `m`. Mega se escreve `Meg`. Como os dois resistores erraram juntos, a razão ficou certa e a tensão também, e só a corrente denunciou. Olhar uma grandeza que você não estava procurando é o melhor teste de uma simulação.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "circuito",
    id: "filtro-entre-sensor-e-adc",
    title: "Limpe o sinal sem perder a leitura",
    level: "desafio",
    prompt:
      "Um sensor de força lento divide a bancada com um motor acionado por PWM de 20 kHz, e esse ruído chega ao fio com 330 mV de amplitude. O firmware liga o sensor e lê 6 ms depois, com erro de até 1%. O conversor pede fonte de até 10 kΩ. Escolha R e C do filtro.",
    circuit: { model: "rc-passa-baixa", vin: 0.33, probeHz: 20000 },
    goals: [
      { name: "Atenuação do ruído do motor", measure: "gain", max: -40, unit: "dB" },
      { name: "Pronto quando o firmware lê", measure: "settle", max: 6, unit: "ms" },
      { name: "Impedância que o conversor aceita", measure: "rout", max: 10, unit: "kΩ" },
    ],
    solution: { r: 4700, c: 2.2e-7 },
    hints: [
      "Duas metas brigam pelo produto R × C: atenuar pede produto grande, acomodar pede pequeno. Ache as duas pontas da faixa.",
      "40 dB são duas décadas: o corte precisa ficar em até 200 Hz, e isso dá τ de 0,8 ms ou mais. Para 1% em 6 ms, τ é de até 1,3 ms.",
      "Mire em τ de 1 ms com folga dos dois lados e escolha um R abaixo de 10 kΩ. Com 4,7 kΩ, C fica perto de 220 nF.",
    ],
    explain:
      "Com 4,7 kΩ e 220 nF, τ é 1,03 ms, o corte fica em 154 Hz, o ruído cai 42 dB (de 330 mV para 2,5 mV) e a leitura estabiliza em 4,8 ms. As três metas aguentam a tolerância dos componentes. Dois cuidados na placa real: a impedância de saída do sensor soma com R, então desconte-a, e o filtro só funciona com o capacitor perto do pino do conversor. Rode `.ac` com estes valores e compare os 154 Hz com a sua conta.",
  },
  recap: [
    "Toda tensão é entre dois pontos. Para a lei de Ohm, use a que está sobre o resistor.",
    "Qualquer saída é uma fonte atrás de `Rth`. A entrada que você liga forma um divisor com ele.",
    "Em um nó, a soma das correntes é zero: some `V/R` de um lado e `1/R` do outro.",
    "Um RC chega a 63% em 1 τ e a 99% em 4,6 τ; em frequência, corta em `1/(2πRC)` e cai 20 dB por década.",
    "Cabo com capacitor cerâmico oscila. Resistência em série amortece.",
    "Antes de acreditar no simulador, estime a tensão e a corrente. E mega se escreve `Meg`.",
  ],
};
