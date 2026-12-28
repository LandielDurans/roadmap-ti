import type { Lesson } from "@/domain/lesson";

// Contas conferidas à parte em Python 3 com NumPy 2.5 (sistema 3×3, fases, RMS, decibéis, carga do
// capacitor). Prefixos conforme a brochura do SI (BIPM).
export const lesson: Lesson = {
  topicId: "matematica-para-engenharia",
  opening:
    "O catálogo avisa: este cabo de antena perde 3 dB a cada 10 metros. Você precisa de 30 metros, soma 9 e pensa em 9 por cento. Na outra ponta chega um oitavo da potência. A soma estava certa. O que esse 9 quer dizer?",
  goal: "No fim você leva uma conta do papel ao número certo com a unidade certa, traduz decibéis, acha a fase de um número complexo, descobre o passo errado de uma solução à mão e usa o Python como calculadora para conferir.",
  chapters: [
    {
      id: "dez-o-que",
      title: "Dez o quê?",
      covers: [
        "matematica-para-engenharia--algebra-e-prefixos-si",
        "matematica-para-engenharia--estimativa-e-unidades",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um resistor de 2,2 kΩ carrega um capacitor de 4,7 µF. O tempo característico dessa dupla é o produto dos dois, `τ = R × C`. A calculadora diz 10,34. Dez o quê? Metade dos erros de quem começa mora aí, e não na multiplicação.",
        },
        {
          k: "tabela",
          caption: "Prefixos que você vai ler todo dia",
          head: ["Prefixo", "Vale", "Onde aparece"],
          rows: [
            ["p (pico)", "10⁻¹²", "capacitor pequeno, pF"],
            ["n (nano)", "10⁻⁹", "capacitor comum, nF"],
            ["µ (micro)", "10⁻⁶", "capacitor grande, µF; corrente de chip dormindo, µA"],
            ["m (mili)", "10⁻³", "corrente de LED, mA; tempo, ms"],
            ["k (quilo)", "10³", "resistor, kΩ; som, kHz"],
            ["M (mega)", "10⁶", "resistor alto, MΩ; clock, MHz"],
            ["G (giga)", "10⁹", "rádio, GHz"],
          ],
        },
        {
          k: "texto",
          text: "Separe os números dos prefixos. 2,2 × 4,7 dá 10,34. Quilo vezes micro é `10³ × 10⁻⁶`, e em potências de dez a multiplicação soma os expoentes: `10⁻³`, mili. Resposta: 10,34 ms. Decore três atalhos e poupe tempo: k × µ dá m, k × n dá µ, e volt dividido por kΩ dá mA.",
        },
        {
          k: "texto",
          text: "Faça duas perguntas antes de aceitar qualquer resultado. A unidade fecha? Ohm vezes farad dá segundo, então τ pode mesmo ser um tempo. O tamanho faz sentido? 2 vezes 5 dá 10, então 10,34 é possível e 103,4 não. E não escreva 10,3400: se o capacitor pode errar 10%, só os primeiros algarismos dizem alguma coisa.",
        },
        {
          k: "texto",
          text: "Isolar uma letra é desfazer o que foi feito a ela, dos dois lados. De `τ = R × C`, dividindo por C, sai `R = τ / C`. Quando a letra está ao quadrado, como em `P = V² / R`, o desfazer é a raiz: `V = √(P × R)`. A equação de 2º grau tem até duas respostas, e a física costuma descartar uma: tempo negativo não serve.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-resistor-que-falta",
            title: "O resistor que falta",
            level: "aquecimento",
            prompt:
              "Você quer τ de 50 ms e só tem um capacitor de 4,7 µF. Que resistor completa a dupla? Responda em kΩ, com uma casa decimal.",
            answer: 10.638,
            tolerance: 0.06,
            unit: "kΩ",
            hints: [
              "Isole R antes de pôr número. Depois resolva os prefixos separados dos algarismos.",
              "`R = τ / C`. Mili dividido por micro é `10⁻³ / 10⁻⁶`.",
              "50 / 4,7 dá 10,6, e mili sobre micro dá quilo.",
            ],
            explain:
              "São 10,6 kΩ. Confira de volta: 10,6 kΩ × 4,7 µF dá 49,8 ms. Refazer a conta no sentido contrário custa dez segundos e pega erro de prefixo. Na gaveta existe 10 kΩ, que daria 47 ms, e quase sempre isso serve.",
          },
        },
      ],
    },
    {
      id: "a-calculadora-que-guarda-a-conta",
      title: "A calculadora que guarda a conta",
      covers: ["matematica-para-engenharia--verificacao-com-python"],
      blocks: [
        {
          k: "texto",
          text: "Calculadora comum esquece o que você digitou. O Python guarda a conta inteira, com nomes, e você acha o erro relendo. Dá para usá-lo sem saber programar: um nome, o sinal de igual e um valor; depois `print` mostra o resultado.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O tau do começo, conferido",
          code: `r = 2.2e3     # 2,2 kohm
c = 4.7e-6    # 4,7 uF
print(r * c)`,
          notes: [
            {
              from: 1,
              text: "`e3` é o prefixo escrito como expoente: `2.2e3` são 2,2 × 10³. O decimal é ponto. Depois de `#` é comentário, e o Python ignora.",
            },
          ],
          output: "0.01034",
        },
        {
          k: "texto",
          text: "A resposta sai em segundos: 0,01034 s, ou 10,34 ms. Potência se escreve com dois asteriscos, `V**2`. Raiz, seno e logaritmo moram num módulo chamado `math`. E quando a conta se repete, dê um nome a ela com `def`: entre parênteses, o que entra; depois de `return`, o que sai.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma conta com nome",
          code: `import math

def tensao(potencia, resistencia):
    return math.sqrt(potencia * resistencia)

print(tensao(0.25, 100))`,
          notes: [
            {
              from: 3,
              to: 4,
              text: "O recuo de quatro espaços diz que a segunda linha pertence à conta.",
            },
            { from: 6, text: "Um quarto de watt em 100 Ω aparece com 5 V." },
          ],
          output: "5.0",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "tau-em-milissegundos",
            title: "Entra em kΩ e nF, sai em ms",
            level: "pratica",
            prompt:
              "Na bancada você lê resistor em kΩ e capacitor em nF, e quer o tempo em ms. Complete `tau_em_ms(r_kohm, c_nf)`, trocando só a linha do `return`. Exemplo: 10 kΩ com 100 nF dão 1 ms.",
            starter: `def tau_em_ms(r_kohm, c_nf):
    # Falta acertar os prefixos.
    return r_kohm * c_nf


print(tau_em_ms(10, 100))
`,
            solution: `def tau_em_ms(r_kohm, c_nf):
    # quilo x nano = micro; de micro para mili, divide por mil
    return r_kohm * c_nf / 1000


print(tau_em_ms(10, 100))
`,
            tests: [
              {
                name: "10 kΩ com 100 nF dão 1 ms",
                expr: "round(tau_em_ms(10, 100), 6)",
                expect: "1.0",
                hint: "O produto dos algarismos dá 1000. Mil o quê?",
              },
              {
                name: "2,2 kΩ com 4700 nF dão 10,34 ms",
                expr: "round(tau_em_ms(2.2, 4700), 6)",
                expect: "10.34",
              },
              {
                name: "1 MΩ (1000 kΩ) com 1 nF também dá 1 ms",
                expr: "round(tau_em_ms(1000, 1), 6)",
                expect: "1.0",
              },
              {
                name: "0,1 kΩ com 10 nF dão um milésimo de ms",
                expr: "round(tau_em_ms(0.1, 10), 6)",
                expect: "0.001",
                hint: "A conta vale para número quebrado também: não arredonde no `return`.",
              },
            ],
            hints: [
              "Quilo vezes nano é `10³ × 10⁻⁹`. Que prefixo é esse?",
              "O produto sai em µs. Quantos µs cabem em 1 ms?",
            ],
            explain:
              "Função com a unidade no nome dos argumentos é um hábito que salva projeto: `c_nf` não deixa ninguém passar microfarads sem perceber. O outro caminho, converter tudo para ohm e farad e devolver em segundos vezes mil, chega no mesmo lugar.",
          },
        },
        {
          k: "texto",
          text: "No seu computador vale instalar duas bibliotecas que esta página não tem: o NumPy, para listas de números e sistemas de equações, e o Matplotlib, para gráficos. A regra de uso é sempre a mesma: primeiro o papel, depois o programa. Se os dois discordam, você tem um erro para achar, e isso é ótimo.",
        },
      ],
    },
    {
      id: "a-forma-da-relacao",
      title: "A forma da relação",
      covers: ["matematica-para-engenharia--funcoes-e-graficos"],
      blocks: [
        {
          k: "texto",
          text: "Uma função responde à pergunta: se eu mexo aqui, quanto muda ali? Na linear, `y = a·x + b`, cada passo em x acrescenta sempre o mesmo em y. O `a` é a inclinação, e o `b` é onde a reta cruza o eixo vertical. Um sensor que dá 10 mV por grau e 500 mV a 0 °C é uma reta com `a` de 10 mV/°C e `b` de 500 mV.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-forma-tem",
            title: "Que forma tem?",
            level: "aquecimento",
            prompt:
              "Ligue cada comportamento observado na bancada à família de função que o descreve.",
            pairs: [
              { left: "Cada grau a mais acrescenta 10 mV à saída", right: "Linear" },
              {
                left: "Com o dobro de resistência, passa metade da corrente",
                right: "Inversa, 1/x",
              },
              {
                left: "Com o dobro da tensão, o resistor esquenta quatro vezes mais",
                right: "Quadrática",
              },
              { left: "A cada milissegundo some metade do que restava", right: "Exponencial" },
              {
                left: "Cada vez que a luz fica dez vezes mais forte, a leitura sobe 1",
                right: "Logarítmica",
              },
            ],
            hints: [
              "Teste com números: comece em 1 e aplique a regra três vezes. A saída sobe em passos iguais, dobra, cai pela metade?",
              "Exponencial e logarítmica são uma o avesso da outra: numa a saída é multiplicada a cada passo; na outra é a entrada que é multiplicada.",
            ],
            explain:
              'Reconhecer a forma vem antes da conta. Se dobrar a tensão quadruplica o calor, subir de 5 para 12 V num resistor não é "pouco mais que o dobro": são quase seis vezes mais calor.',
          },
        },
        {
          k: "texto",
          text: "Datasheet adora escala logarítmica. Nela, andar uma mesma distância multiplica por um mesmo fator: de 1 a 10 é tão longe quanto de 1.000 a 10.000. Serve para caber um miliampère e dez ampères no mesmo desenho. A armadilha é ler o meio do caminho como se fosse régua.",
        },
        {
          k: "pense",
          question:
            "Num eixo logarítmico, um ponto está exatamente na metade entre as marcas de 1 kHz e 10 kHz. Que frequência é essa?",
          answer:
            "Cerca de 3,2 kHz, e não 5,5. Metade do caminho é a metade do expoente: `10^0,5` dá 3,16. O 5 fica bem mais perto do 10 do que parece.",
        },
      ],
    },
    {
      id: "somar-em-vez-de-multiplicar",
      title: "Somar em vez de multiplicar",
      covers: ["matematica-para-engenharia--exponencial-log-e-db"],
      blocks: [
        {
          k: "texto",
          text: "O logaritmo na base 10 responde: dez elevado a quanto dá este número? `log10(1000)` é 3. Ele troca multiplicação por soma, e é por isso que o decibel existe. Cada trecho de 10 metros do cabo multiplica a potência por meio. Três trechos: 1/2 × 1/2 × 1/2, um oitavo. Em decibéis, −3 −3 −3 = −9. O 9 da abertura são três cortes pela metade, de 3 dB cada.",
        },
        {
          k: "lista",
          items: [
            "Razão entre potências: `10 × log10(P2 / P1)`. Metade dá −3 dB, dez vezes mais dá +10 dB.",
            "Razão entre tensões: `20 × log10(V2 / V1)`. O 20 vem de a potência ir com o quadrado da tensão, e o quadrado sai do logaritmo como um 2 na frente.",
            "Por isso −3 dB é metade da potência e 0,707 da tensão ao mesmo tempo.",
            "dBm é potência de verdade, comparada com 1 mW: 0 dBm é 1 mW, 20 dBm são 100 mW.",
            "De volta: `P2 / P1 = 10^(dB / 10)`.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "do-radio-ate-a-antena",
            title: "Do rádio até o ar",
            level: "pratica",
            prompt:
              "Um rádio entrega 20 dBm. O cabo de 30 metros tira 9 dB, e a antena acrescenta 5 dB na direção certa. Quantos miliwatts isso equivale na saída? Uma casa decimal.",
            answer: 39.81,
            tolerance: 0.35,
            unit: "mW",
            hints: [
              "Em decibéis, ganho soma e perda subtrai. Só converta no fim.",
              "20 − 9 + 5 = 16 dBm. Agora desfaça o logaritmo.",
              "`10^(16/10)` mW.",
            ],
            explain:
              "São 16 dBm, uns 40 mW. De cabeça: 16 é 10 + 3 + 3, ou seja, 1 mW × 10 × 2 × 2. Com 10 e 3 você estima quase qualquer decibel sem calculadora, e percebe na hora quando alguém confundiu 10 com 20 na fórmula.",
          },
        },
        {
          k: "texto",
          text: "A exponencial descreve o que muda em proporção ao que falta. Um capacitor carregando por um resistor segue `V = Vfinal × (1 − e^(−t/τ))`, em que `e` vale 2,718. A cada τ some 63% da diferença que restava: primeiro 63%, depois 86%, depois 95%. Ele nunca chega de fato, mas em 5τ passou de 99%, e ninguém mede a diferença. O logaritmo que desfaz o `e` é o natural, `ln`: `t = −τ × ln(1 − V/Vfinal)`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-capacitor-sem-etiqueta",
            title: "O capacitor sem etiqueta",
            level: "pratica",
            prompt:
              "A etiqueta de um capacitor apagou, só dá para ler o lado negativo, e o seu multímetro não mede capacitância. Ele começa vazio e carrega por um resistor de 100 kΩ, ligado em 5 V. O multímetro marca 2 V depois de 2,4 segundos. Quanto vale o capacitor, em µF? Uma casa decimal.",
            answer: 46.98,
            tolerance: 0.35,
            unit: "µF",
            hints: [
              "Você sabe o tempo e quer τ. Isole τ na fórmula do logaritmo antes de pôr número.",
              "`τ = −t / ln(1 − 2/5)`. Na calculadora, `ln(0,6)` dá −0,511. A tecla é `ln`, e não `log`.",
              "τ é 4,70 s, e `C = τ / R`: 4,70 / 100.000 dá 0,000047 F. Quantos µF são?",
            ],
            explain:
              "São 47 µF, medidos com um relógio. Quem usa regra de três acha 60: 2 V em 2,4 s dariam 5 V em 6 s, e ele toma esses 6 s por τ. Só que a carga vai cansando. Em 6 s ela chegou a 3,6 V, e em um τ chega a 63% do total, não a 5 V. Repare no caminho: o relógio mede tempo, a fórmula troca tempo por τ, e o resistor conhecido troca τ por capacitância.",
          },
        },
      ],
    },
    {
      id: "um-ponto-que-gira",
      title: "Um ponto que gira",
      covers: [
        "matematica-para-engenharia--trigonometria",
        "matematica-para-engenharia--numeros-complexos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Pinte um ponto na borda de uma roda de raio 1 e gire. A altura dele é o seno do ângulo; a distância para o lado é o cosseno. Pelo teorema de Pitágoras, `sen² + cos² = 1` sempre. A tangente é a altura dividida pela distância: a inclinação do raio. Anote a altura ao longo do tempo e aparece a onda da tomada, do som e do rádio: `A × sen(2πft + φ)`.",
        },
        {
          k: "texto",
          text: "O `A` é a amplitude, a altura máxima. O `f` é quantas voltas por segundo, em hertz. O `φ` é a fase, quanto o ponto já tinha girado quando você começou a contar. O `2π` aparece porque ângulo em programa se mede em radianos: uma volta de 360° são 2π, cerca de 6,28. Esquecer essa conversão é o erro clássico: `math.sin(90)` não dá 1.",
        },
        {
          k: "texto",
          text: "Número complexo é só um jeito de guardar esse ponto em um número só: `100 + j100` quer dizer 100 para o lado e 100 para cima. O `j` é a unidade com `j² = −1`; em matemática é `i`, mas aqui `i` já é corrente. O mesmo ponto pode ser dito por tamanho e ângulo, a forma polar. O módulo é `√(a² + b²)` e a fase é o ângulo cuja tangente é `b / a`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "De retangular para polar",
          code: `import cmath, math

z = 100 + 100j
modulo, fase = cmath.polar(z)
print(round(modulo, 1), round(math.degrees(fase), 1))`,
          notes: [
            { from: 3, text: "No Python o `j` vem grudado no número, depois dele." },
            { from: 5, text: "`cmath` devolve radianos. `math.degrees` converte." },
          ],
          output: "141.4 45.0",
        },
        {
          k: "texto",
          text: "Para somar, use a forma retangular: lado com lado, altura com altura. Para multiplicar, use a polar: multiplique os módulos e some os ângulos. Multiplicar por `j` é girar 90°, e fazer isso duas vezes vira a seta ao contrário: daí o `j² = −1`. A fórmula de Euler, `e^(jθ) = cos θ + j·sen θ`, diz isso em uma linha. Fasor é a onda descrita por esse ponto: tamanho e fase, com a frequência combinada à parte. Trocar o sinal do `j` dá o conjugado, o mesmo ponto refletido para baixo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "para-que-lado-a-fase",
            title: "Para que lado?",
            level: "pratica",
            prompt:
              "Uma associação de resistor e capacitor tem `Z = 30 − j40` ohms numa certa frequência. O módulo sai de cabeça. Qual é a fase, em graus, com uma casa decimal? O sinal conta.",
            answer: -53.13,
            tolerance: 0.15,
            unit: "graus",
            hints: [
              "Desenhe: 30 para o lado, 40 para baixo. O ângulo é positivo ou negativo?",
              "A fase é o arco cuja tangente é −40 / 30. Na calculadora, `tan⁻¹` ou `atan`, em modo grau.",
            ],
            explain:
              "Módulo 50 Ω, fase −53,1°. O sinal negativo é a assinatura do capacitor: a tensão vem atrasada em relação à corrente. Com um indutor no lugar, o `j` seria positivo. No papel, desenhe sempre o ponto antes de apertar a tecla: ele entrega o sinal e pega a calculadora esquecida em radianos, que diria −0,93.",
          },
        },
      ],
    },
    {
      id: "inclinacao-e-area",
      title: "Inclinação e área",
      covers: [
        "matematica-para-engenharia--nocoes-de-derivada",
        "matematica-para-engenharia--nocoes-de-integral",
      ],
      blocks: [
        {
          k: "texto",
          text: "Derivada é a inclinação da curva em um ponto: quanto a saída muda por unidade da entrada, ali. No capacitor, `i = C × dv/dt`: a corrente é proporcional à velocidade com que a tensão muda. Se 100 µF sobem 5 V em 10 ms, a inclinação é 500 V/s e a corrente é 50 mA. Tensão parada, corrente zero. No indutor é o espelho, `v = L × di/dt`.",
        },
        {
          k: "texto",
          text: "Três regras cobrem quase tudo aqui: a derivada de `t²` é `2t`; a de `sen(ωt)` é `ω·cos(ωt)`; a de uma constante é zero. E no topo e no fundo de uma curva suave a inclinação também é zero: é assim que se acham picos.",
        },
        {
          k: "texto",
          text: "Integral é o contrário: a área embaixo da curva, a soma do que foi passando. Área da corrente no tempo é carga; área da potência é energia. Um sensor puxa 80 mA por 0,2 s e dorme 59,8 s com 0,02 mA. A área é 16 + 1,2 = 17,2 mA·s. Dividida pelos 60 s, dá a média: 0,29 mA. O pico assusta, e quem decide a bateria é a área.",
        },
        {
          k: "texto",
          text: "Média engana quando o assunto é calor. O calor vai com o quadrado da tensão, então a conta certa é: eleve ao quadrado, tire a média, volte com a raiz. É o valor eficaz, ou RMS: a tensão contínua que esquentaria igual. Para uma senoide dá o pico dividido por `√2`. Para outras formas, faça a conta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-aquecedor-que-pisca",
            title: "O aquecedor que pisca",
            level: "pratica",
            prompt:
              "Um aquecedor resistivo recebe 12 V durante 1 segundo e fica desligado durante 3, sem parar. A tensão média é 3 V. Qual é a tensão eficaz, em volts?",
            answer: 6,
            tolerance: 0.05,
            unit: "V",
            hints: [
              "Trabalhe com o quadrado da tensão ao longo dos 4 segundos, e não com a tensão.",
              "O quadrado vale 144 em 1 s e zero em 3 s. Tire a média e depois a raiz.",
            ],
            explain:
              "Média do quadrado: 144 / 4 = 36. Raiz: 6 V, o dobro da média. Ele esquenta um quarto do que esquentaria ligado direto, como você esperaria de quem trabalha um quarto do tempo. Usar os 3 V da média daria um dezesseis avos, quatro vezes menos calor do que existe de verdade.",
          },
        },
      ],
    },
    {
      id: "varias-incognitas-de-uma-vez",
      title: "Várias incógnitas de uma vez",
      covers: ["matematica-para-engenharia--vetores-e-matrizes"],
      blocks: [
        {
          k: "texto",
          text: "Vetor é uma lista de números que andam juntos, como as três leituras de um acelerômetro. O produto escalar multiplica posição com posição e soma, e mede quanto dois vetores apontam para o mesmo lado: zero quer dizer perpendiculares. Matriz é uma tabela que transforma um vetor em outro: cada linha dela faz um produto escalar com ele.",
        },
        {
          k: "texto",
          text: "Montou o acelerômetro torto na placa? Uma matriz de rotação endireita as leituras: no plano, `x' = x·cos θ − y·sen θ` e `y' = x·sen θ + y·cos θ`. E o sistema de equações de um circuito com três pontos desconhecidos também é uma matriz vezes um vetor. À mão se resolve por substituição: isole uma letra, troque nas outras equações, repita. É fácil errar e, felizmente, mais fácil ainda conferir.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-conta-que-nao-fecha",
            title: "A conta que não fecha",
            level: "pratica",
            prompt:
              "Um colega resolveu à mão este sistema:\n1. `2x + y − z = 3`\n2. `x − y + 2z = 5`\n3. `3x + 2y + z = 10`\nEle isolou x na equação 2 e trocou nas outras. No fim, o resultado fecha nas equações 1 e 2 e não fecha na 3. Marque a única linha em que o erro entra, e não as que só herdaram o número errado.",
            lang: "texto",
            code: `x = 5 + y - 2z
2(5 + y - 2z) + y - z = 3
10 + 3y - 5z = 3
3y - 5z = -7
3(5 + y - 2z) + 2y + z = 10
15 + 5y - z = 10
5y - z = -5
z = 5y + 5
3y - 5(5y + 5) = -7
-22y = 18
y = -0,82    z = 0,91    x = 2,36`,
            lines: [6],
            hints: [
              "A equação 3 é a que não fecha. Em que linhas ela entrou na conta?",
              "Refaça o passo da linha 5 para a 6. O 3 multiplica quantos termos?",
            ],
            explain:
              "O 3 multiplica o parêntese inteiro: `3 × (−2z)` é −6z, e com o +z sobra −5z. A linha certa é `15 + 5y − 5z = 10`, e daí saem x = 2, y = 1, z = 2. Troque os valores finais nas três equações originais sempre: a que não fecha diz em que trecho procurar.",
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "No seu computador, com NumPy",
          code: `import numpy as np

A = np.array([[2, 1, -1], [1, -1, 2], [3, 2, 1]])
b = np.array([3, 5, 10])
print(np.linalg.solve(A, b))`,
          notes: [
            {
              from: 3,
              text: "Uma linha da matriz por equação, na ordem x, y, z. Letra que não aparece vale 0, e não pode ser pulada.",
            },
          ],
          output: "[2. 1. 2.]",
        },
      ],
    },
    {
      id: "contar-com-o-que-da-a-volta",
      title: "Contar com o que dá a volta",
      covers: ["matematica-para-engenharia--matematica-discreta"],
      blocks: [
        {
          k: "texto",
          text: "Dentro do chip não existe número infinito. Com n bits há `2^n` valores: 8 bits contam de 0 a 255, 10 bits de 0 a 1023. Decore até `2^10`, que é 1024, quase mil. O próximo depois do último é zero, como no relógio: 10 horas mais 5 dá 3. O resto da divisão faz essa conta, e em programa se escreve `%`: `(250 + 10) % 256` é 4.",
        },
        {
          k: "texto",
          text: 'A mesma volta serve para guardar as últimas leituras num espaço fixo, o buffer circular: chegou ao fim, a próxima posição é a 0. E as decisões do chip são contas com dois valores, verdadeiro e falso. `E` exige as duas condições, `OU` se contenta com uma, `NÃO` inverte. Cuidado ao negar uma frase: o contrário de "quente e ligado" é "frio ou desligado".',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-posicao-depois-da-ultima",
            title: "A posição depois da última",
            level: "aquecimento",
            prompt:
              "Um buffer guarda 8 leituras, nas posições 0 a 7, e a próxima vai para a 6. O `for` repete quatro vezes as duas linhas recuadas. O que este programa escreve? Um número por linha.",
            lang: "python",
            code: `TAMANHO = 8
pos = 6
for vez in range(4):
    print(pos)
    pos = (pos + 1) % TAMANHO`,
            accept: ["6\n7\n0\n1"],
            hints: [
              "Anote `pos` num papel e siga linha por linha. O `print` vem antes da soma.",
              "Quando `pos` é 7, a conta é `8 % 8`. Quanto sobra?",
            ],
            explain:
              "O 8 nunca aparece: 8 dividido por 8 dá resto 0, e a escrita volta para o começo, por cima da leitura mais velha. Escrever numa posição 8 que não existe é um dos defeitos mais caros em C, e esta conta de uma linha o evita.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "quantos-metros-cabem",
    title: "Quantos metros de cabo cabem?",
    level: "desafio",
    prompt:
      "Volte ao cabo da abertura. Escreva a conta das duas funções, em papel primeiro.\n- `potencia_no_fim(p_mw, metros, perda_10m)`: potência que chega, em mW. Entram a potência de saída em mW, o comprimento em metros e a perda em dB a cada 10 metros.\n- `metros_maximos(p_mw, minimo_uw, perda_10m)`: o maior comprimento, em metros, em que ainda chega o mínimo. O mínimo vem em µW, e nunca é maior que a potência de saída.\nNão arredonde. Use `math.log10(x)` para o logaritmo e `10 ** x` para a potência de dez.",
    starter: `import math


def potencia_no_fim(p_mw, metros, perda_10m):
    # Engano da abertura: trata decibel como porcentagem.
    perda = perda_10m * metros / 10
    return p_mw * (1 - perda / 100)


def metros_maximos(p_mw, minimo_uw, perda_10m):
    return 0


print(potencia_no_fim(100, 30, 3))
print(metros_maximos(100, 100, 3))
`,
    solution: `import math


def potencia_no_fim(p_mw, metros, perda_10m):
    perda_db = perda_10m * metros / 10
    return p_mw * 10 ** (-perda_db / 10)


def metros_maximos(p_mw, minimo_uw, perda_10m):
    minimo_mw = minimo_uw / 1000
    folga_db = 10 * math.log10(p_mw / minimo_mw)
    return folga_db / perda_10m * 10


print(potencia_no_fim(100, 30, 3))
print(metros_maximos(100, 100, 3))
`,
    tests: [
      {
        name: "30 metros a 3 dB por 10 m: de 100 mW chegam 12,6 mW",
        expr: "round(potencia_no_fim(100, 30, 3), 2)",
        expect: "12.59",
        hint: "Some os decibéis do cabo todo e só então desfaça o logaritmo, com `10 ** (-perda / 10)`.",
      },
      {
        name: "sem cabo, chega tudo",
        expr: "round(potencia_no_fim(50, 0, 3), 6) == 50",
        expect: "True",
      },
      {
        name: "15 metros contam como um trecho e meio",
        expr: "round(potencia_no_fim(10, 15, 2), 3)",
        expect: "5.012",
        hint: "Divida os metros por 10 sem arredondar para trechos inteiros.",
      },
      {
        name: "de 100 mW até 100 µW há 30 dB: cabem 100 metros",
        expr: "round(metros_maximos(100, 100, 3), 3)",
        expect: "100.0",
        hint: "As duas potências precisam estar na mesma unidade antes da divisão.",
      },
      {
        name: "outro cabo, outros números",
        expr: "round(metros_maximos(20, 500, 2), 2)",
        expect: "80.1",
      },
      {
        name: "nenhuma das duas funções arredonda",
        expr: "[round(potencia_no_fim(100, 30, 3), 6), round(metros_maximos(20, 500, 2), 5)]",
        expect: "[12.589254, 80.103]",
        hint: "Tire o `round` do `return`. Quem arredonda é quem mostra o número.",
      },
      {
        name: "se já sai no mínimo, não cabe cabo nenhum",
        expr: "abs(metros_maximos(1, 1000, 3)) < 1e-9",
        expect: "True",
      },
      {
        name: "uma função desfaz a outra",
        expr: "round(potencia_no_fim(25, metros_maximos(25, 40, 1.7), 1.7), 6)",
        expect: "0.04",
        hint: "No comprimento máximo, a potência que chega é o próprio mínimo.",
      },
    ],
    hints: [
      "Primeira função: quantos dB o cabo inteiro perde? Isole a razão de potências em `dB = 10 × log10(razão)`.",
      "Segunda função: calcule quantos dB separam a saída do mínimo, com os dois em mW. Depois veja quantos trechos de 10 metros gastam isso.",
      "`folga = 10 * math.log10(p_mw / (minimo_uw / 1000))`, e os metros são `folga / perda_10m * 10`.",
    ],
    explain:
      "A segunda função é a primeira com o metro isolado. O teste que liga as duas é o que você deve inventar sempre: calcule a ida, calcule a volta e veja se chega onde saiu. Em projeto de rádio esta conta se chama orçamento de enlace, e quem a faz com porcentagem compra o cabo errado.",
  },
  recap: [
    "Separe algarismos de prefixos: quilo vezes micro é mili, quilo vezes nano é micro.",
    "Estime a ordem de grandeza e confira a unidade antes de acreditar na calculadora.",
    "Decibel soma o que a potência multiplica. −3 dB é metade da potência; para tensão, o fator é 20.",
    "Número complexo é um ponto: some na forma retangular, multiplique na polar, e desenhe antes de calcular a fase.",
    "Derivada é inclinação, integral é área. Calor pede valor eficaz, não média.",
    "Papel primeiro, programa depois. Troque a resposta na equação original para conferir.",
  ],
};
