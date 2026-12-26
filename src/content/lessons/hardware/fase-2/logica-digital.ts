import type { Lesson } from "@/domain/lesson";

// Conferido em: TI SN74HC04, SN74HC74, SN74HC595 (níveis e tempos a 4,5 V, faixa SN74), datasheet do
// DS3231 (registrador de horas, 02h), Icarus Verilog 13 (módulo e testbench executados), manual do
// Cortex-M4 (só as instruções com sufixo S, como ADDS, atualizam C e V).
export const lesson: Lesson = {
  topicId: "logica-digital",
  opening:
    "Um contador de 8 bits soma as peças que passam na esteira, e outro circuito lê esse número por oito fios. Uma vez a cada poucos dias o registro pula de 127 para 255 e, na leitura seguinte, volta para 128. Ninguém contou 255 peças. Nenhum dos dois circuitos tem defeito, e trocar as placas não resolve.",
  goal: "No fim você lê bits como número, BCD ou sinais de controle, transforma uma regra em portas NAND, calcula até que clock um circuito aguenta, acha em Verilog o sinal externo que entrou sem sincronizador e escreve uma máquina de estados que passa em todos os vetores de teste.",
  chapters: [
    {
      id: "os-mesmos-oito-bits",
      title: "Os mesmos oito bits",
      covers: ["logica-digital--sistemas-de-numeracao"],
      blocks: [
        {
          k: "texto",
          text: "Oito fios em 1001 1000 não dizem o que significam. Isso é um acordo entre quem escreve e quem lê. Sem sinal, valem 152. Em complemento de dois, o bit da esquerda pesa -128 em vez de 128, e o mesmo padrão vale -104. Em BCD, cada grupo de quatro bits é um dígito decimal: 98.",
        },
        {
          k: "tabela",
          caption: "O padrão `0x98` conforme o acordo",
          head: ["Leitura", "Conta", "Valor"],
          rows: [
            ["Sem sinal", "128 + 16 + 8", "152"],
            ["Complemento de dois", "-128 + 16 + 8", "-104"],
            ["BCD", "9 e 8", "98"],
          ],
        },
        {
          k: "texto",
          text: "A soma tem duas maneiras de estourar. O carry avisa que passou de 255, e só importa para quem lê sem sinal. O overflow avisa que dois números de mesmo sinal deram resultado de sinal trocado, e só importa para quem lê com sinal. 127 + 1 dá overflow sem carry. 255 + 1 dá carry sem overflow, porque com sinal é só -1 + 1.",
        },
        {
          k: "texto",
          text: "BCD parece antiquado até você ligar um relógio de tempo real. O DS3231 guarda segundos, minutos e horas assim, e o byte de horas ainda mistura dígitos com dois bits de controle.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "hora-em-bcd",
            title: "Sete da noite, em 24 horas",
            level: "aquecimento",
            prompt:
              "O DS3231 está em formato de 12 horas e marca 7 da noite. O firmware novo só entende 24 horas. Escreva no registrador o mesmo horário no outro formato. Em 24 horas, o bit 5 deixa de ser AM/PM e passa a valer 20 horas.",
            register: {
              name: "DS3231 Hours (0x02)",
              bits: 8,
              initial: 0x67,
              fields: [
                {
                  name: "12/24",
                  high: 6,
                  low: 6,
                  values: { "0": "formato de 24 horas", "1": "formato de 12 horas" },
                  text: "Escolhe o formato e muda o sentido do bit 5.",
                },
                {
                  name: "PM ou 20h",
                  high: 5,
                  low: 5,
                  values: { "0": "AM, ou nada a somar", "1": "PM, ou mais 20 horas" },
                  text: "Em 12 horas é AM/PM. Em 24 horas soma 20.",
                },
                {
                  name: "10h",
                  high: 4,
                  low: 4,
                  values: { "0": "nada a somar", "1": "mais 10 horas" },
                  text: "Dezena da hora.",
                },
                {
                  name: "Unidade",
                  high: 3,
                  low: 0,
                  values: { "0b0111": "7", "0b1001": "9" },
                  text: "Unidade da hora, de 0 a 9.",
                },
              ],
            },
            target: 0x19,
            hints: [
              "Sete da noite são 19 horas. Escreva os dígitos 1 e 9, cada um no seu campo.",
              "Formato em 0, bit 5 em 0, dezena em 1 e unidade 1001.",
            ],
            explain:
              "O resultado é `0x19`: em BCD, o hexadecimal se lê como decimal. Quem grava 19 em binário puro escreve `0x13`, e o relógio mostra 13 horas. É um erro que passa em todos os testes feitos antes das dez da manhã.",
          },
        },
      ],
    },
    {
      id: "da-frase-ao-circuito",
      title: "Da frase ao circuito",
      covers: [
        "logica-digital--algebra-booleana-e-simplificacao",
        "logica-digital--circuitos-combinacionais",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma regra em português vira uma tabela-verdade: todas as combinações de entrada, uma saída para cada. Da tabela sai uma expressão, juntando com OU as linhas em que a saída é 1 (soma de produtos). O caminho contrário, juntar com E as linhas em que é 0, dá o produto de somas. A primeira versão funciona e quase sempre desperdiça portas.",
        },
        {
          k: "texto",
          text: "O mapa de Karnaugh é a mesma tabela dobrada para que casas vizinhas mudem um bit só. Grupos de 1, 2, 4 ou 8 casas com valor 1 viram um termo, e o bit que muda dentro do grupo desaparece. As bordas se tocam. Veja o segmento inferior esquerdo de um display, que acende em 0, 2, 6 e 8, com o dígito nos bits A (8), B (4), C (2) e D (1). De 10 a 15 não há dígito, e o X pode valer o que ajudar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Mapa do segmento e",
          code: `   CD  00  01  11  10
AB=00   1   0   0   1
AB=01   0   0   0   1
AB=11   X   X   X   X
AB=10   1   0   X   X`,
        },
        {
          k: "texto",
          text: "A coluna 10 inteira pode ser 1 e vira C e não D. Os quatro cantos se tocam e viram não B e não D. Sobra `e = !D & (C | !B)`: uma porta E, uma OU e dois inversores, no lugar de quatro termos com quatro variáveis cada. A outra ferramenta é De Morgan: negar um E é o OU das negações, `!(A & B) = !A | !B`. Dela sai um truque de bancada: uma soma de produtos vira NAND de NANDs, `(A & B) | (C & D) = !(!(A & B) & !(C & D))`. E uma NAND com as duas entradas no mesmo fio é um inversor. Por isso só com NAND se monta qualquer circuito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "porta-que-sobrou",
            title: "Um alarme em um 74HC00",
            level: "pratica",
            prompt:
              "Na placa há um 74HC00 livre: quatro portas NAND de duas entradas. Monte com elas o alarme, escrevendo `alarme(armado, porta_n, fumaca_n)`. A saída é 1 para tocar. A regra é:\n- Fumaça sempre toca, armado ou não.\n- Porta aberta só toca com o alarme armado.\n- `armado` vale 1 quando ligado. `porta_n` e `fumaca_n` são ativos em 0: valem 0 quando a porta abre e quando há fumaça.\n- Cada chamada de `nand(a, b)`, que já existe, gasta uma porta do chip. Use até quatro, e nenhum `if`, `and`, `or` ou `not`: aqui os sinais são fios.",
            setup: `class _Fio:
    def __init__(self, v):
        self._v = v

    def _nao(self, *_):
        raise TypeError("sinal é um fio: ele só pode entrar em nand(a, b)")

    __bool__ = __eq__ = __ne__ = __lt__ = __gt__ = __int__ = __index__ = _nao
    __and__ = __or__ = __xor__ = __invert__ = __rand__ = __ror__ = __rxor__ = _nao
    __add__ = __radd__ = __sub__ = __rsub__ = __mul__ = __rmul__ = _nao


_gastas = [0]


def nand(a, b):
    _gastas[0] += 1
    va, vb = (x._v if isinstance(x, _Fio) else x for x in (a, b))
    if va not in (0, 1) or vb not in (0, 1):
        raise TypeError("nand(a, b) recebe dois sinais")
    return _Fio(1 - va * vb)


def _mede(*entradas):
    _gastas[0] = 0
    saida = alarme(*(_Fio(e) for e in entradas))
    if not isinstance(saida, _Fio):
        raise TypeError("devolva a saída de uma nand(a, b)")
    return saida._v, _gastas[0]
`,
            starter: `# Entradas: armado (1 = ligado), porta_n e fumaca_n (0 = disparou).
def alarme(armado, porta_n, fumaca_n):
    # Uma porta so: toca com qualquer sensor, ate com o alarme desligado.
    return nand(porta_n, fumaca_n)
`,
            solution: `# Entradas: armado (1 = ligado), porta_n e fumaca_n (0 = disparou).
def alarme(armado, porta_n, fumaca_n):
    porta = nand(porta_n, porta_n)
    invadiu_n = nand(armado, porta)
    return nand(fumaca_n, invadiu_n)
`,
            tests: [
              {
                name: "armado e em repouso (armado 1, porta 1, fumaça 1): silêncio",
                expr: "_mede(1, 1, 1)[0]",
                expect: "0",
              },
              {
                name: "armado e a porta abriu (1, 0, 1): toca",
                expr: "_mede(1, 0, 1)[0]",
                expect: "1",
              },
              {
                name: "desarmado e a porta abriu (0, 0, 1): silêncio",
                expr: "_mede(0, 0, 1)[0]",
                expect: "0",
                hint: "A porta precisa passar por uma NAND junto com `armado`. Mas `porta_n` é ativo em 0: inverta antes.",
              },
              {
                name: "desarmado e com fumaça (0, 1, 0): toca",
                expr: "_mede(0, 1, 0)[0]",
                expect: "1",
                hint: "`fumaca_n` em 0 precisa forçar a saída para 1, seja qual for o resto. Que porta faz isso?",
              },
              {
                name: "as oito linhas da tabela-verdade, de 0, 0, 0 a 1, 1, 1",
                expr: "[_mede(a, p, f)[0] for a in (0, 1) for p in (0, 1) for f in (0, 1)]",
                expect: "[1, 0, 1, 0, 1, 1, 1, 0]",
              },
              {
                name: "cabe em um 74HC00",
                expr: "_mede(1, 1, 1)[1] <= 4",
                expect: "True",
                hint: "Conte as chamadas de `nand`. Três bastam.",
              },
            ],
            hints: [
              "Escreva a regra com os sinais positivos: `fumaça | (armado & porta)`. É uma soma de produtos, e vira NAND de NANDs.",
              "`nand(porta_n, porta_n)` dá a porta em nível positivo. `nand(armado, isso)` vale 0 só quando houve invasão.",
              "A última NAND recebe `fumaca_n` e o resultado anterior: qualquer um dos dois em 0 põe a saída em 1.",
            ],
            explain:
              "Três portas, e `fumaca_n` entra direto na última. Sinal ativo em 0 é comum porque um fio com pull-up fica em repouso, e o `_N` no nome é o aviso. Quem lê a palavra OU e compra um 74HC32 monta um alarme que toca em repouso. As duas entradas da porta que sobrou vão ao GND ou à alimentação.",
          },
        },
        {
          k: "lista",
          items: [
            "Multiplexador: escolhe uma de várias entradas. Demultiplexador: manda uma entrada para uma de várias saídas.",
            "Decodificador: um número de N bits acende uma de 2^N linhas. É ele que escolhe qual memória responde a um endereço.",
            "Codificador de prioridade: diz o número da entrada ativa mais importante. O controlador de interrupções tem um dentro.",
            "Meio-somador soma dois bits; o somador completo aceita também o vem-um. Oito em fila somam um byte.",
            "Comparador: subtraia e olhe os bits de controle.",
          ],
        },
        {
          k: "texto",
          text: "Junte somador, portas e um multiplexador que escolhe o resultado e você tem uma ULA, a parte da CPU que faz contas. Ela não sabe se os seus números têm sinal: entrega o resultado e os dois avisos, `C` e `V`, e o programa consulta o que lhe interessa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "soma-com-flags",
            title: "O somador e seus dois avisos",
            level: "pratica",
            prompt:
              "Escreva `soma8(a, b)`, o somador de uma ULA de 8 bits. As entradas são padrões de 0 a 255. Devolva a tupla `(r, c, v)`:\n- `r`: os 8 bits do resultado, também de 0 a 255.\n- `c`: 1 se a soma sem sinal passou de 255, senão 0.\n- `v`: 1 se a soma dos mesmos padrões, lidos em complemento de dois, saiu da faixa de -128 a 127, senão 0.",
            starter: `def soma8(a, b):
    total = a + b
    c = int(total > 255)
    v = int(total > 127)  # Funciona para 127 + 1. E para 200 + 0?
    return total, c, v


print(soma8(127, 1))
`,
            solution: `def soma8(a, b):
    total = a + b
    r = total & 0xFF
    c = int(total > 255)
    # Entradas com o mesmo sinal e resultado com o sinal trocado.
    v = int((a ^ r) & (b ^ r) & 0x80 != 0)
    return r, c, v


print(soma8(127, 1))
`,
            tests: [
              {
                name: "127 + 1: overflow, sem carry",
                expr: "[int(x) for x in soma8(127, 1)]",
                expect: "[128, 0, 1]",
              },
              {
                name: "255 + 1: carry, sem overflow",
                expr: "[int(x) for x in soma8(255, 1)]",
                expect: "[0, 1, 0]",
                hint: "O resultado tem 8 bits. E, com sinal, 255 é -1: a conta -1 + 1 cabe com folga.",
              },
              {
                name: "0x80 + 0x80, ou -128 + -128: os dois avisos",
                expr: "[int(x) for x in soma8(0x80, 0x80)]",
                expect: "[0, 1, 1]",
              },
              {
                name: "200 + 0, ou -56 + 0: nenhum",
                expr: "[int(x) for x in soma8(200, 0)]",
                expect: "[200, 0, 0]",
                hint: "Compare o bit 7 do resultado com o bit 7 das entradas, e não o valor com 127.",
              },
              {
                name: "100 + 156, ou 100 + -100: sinais diferentes nunca dão overflow",
                expr: "[int(x) for x in soma8(100, 156)]",
                expect: "[0, 1, 0]",
              },
              {
                name: "nos limites: 200 + 55 dá 255, e 100 + 27 dá 127, sem aviso nenhum",
                expr: "[[int(x) for x in soma8(200, 55)], [int(x) for x in soma8(100, 27)]]",
                expect: "[[255, 0, 0], [127, 0, 0]]",
              },
              {
                name: "nos limites de baixo: -100 + -28 dá -128 e cabe; com -29 já não cabe",
                expr: "[[int(x) for x in soma8(156, 228)], [int(x) for x in soma8(156, 227)]]",
                expect: "[[128, 1, 0], [127, 1, 1]]",
                hint: "A faixa também estoura para baixo de -128.",
              },
            ],
            hints: [
              "`total & 0xFF` guarda só os 8 bits de baixo.",
              "Um caminho é converter: padrão a partir de 128 vale ele menos 256. Some os dois convertidos e veja se saiu da faixa.",
              "O caminho do hardware olha o bit 7: `(a ^ r) & (b ^ r) & 0x80` só é diferente de zero quando as duas entradas discordam do resultado.",
            ],
            explain:
              "Um Cortex-M guarda esses avisos nos bits `C` e `V`, mas só nas instruções que pedem: `ADDS` atualiza, `ADD` não. Depois, a decisão consulta um ou outro conforme os números tenham sinal. Misturar os dois tipos em uma comparação, comum em C, é consultar o aviso errado.",
          },
        },
      ],
    },
    {
      id: "o-que-conta-como-um",
      title: "O que conta como 1",
      covers: ["logica-digital--familias-logicas-e-saidas"],
      blocks: [
        {
          k: "texto",
          text: "Na placa, 0 e 1 são faixas de tensão. Um 74HC04 em 4,5 V promete na saída pelo menos 4,4 V para 1 (`VOH`) e aceita como 1 tudo acima de 3,15 V (`VIH`). A diferença, 1,25 V, é a margem de ruído: quanto a linha pode ser perturbada sem mudar de valor. Do lado do zero, a saída fica abaixo de 0,1 V e a entrada aceita até 1,35 V, de novo 1,25 V.",
        },
        {
          k: "lista",
          items: [
            "CMOS (74HC) põe o limiar em proporção à alimentação. TTL e os compatíveis (74HCT) usam 0,8 V e 2,0 V fixos.",
            "Fan-out é quantas entradas uma saída sustenta. Em CMOS a corrente é quase zero, e o limite vem da capacitância: cada entrada a mais deixa a borda mais lenta.",
            "Entrada CMOS solta oscila e aquece o chip, porque os dois transistores de dentro conduzem juntos. Ligue as que sobram ao GND ou à alimentação.",
            "Borda lenta em entrada comum gera várias trocas. Schmitt trigger (74HC14) usa dois limiares e troca uma vez só.",
            "Tri-state: a saída tem um terceiro estado, desligada. Vários chips dividem um barramento desde que só um esteja ligado.",
          ],
        },
        {
          k: "texto",
          text: "Saídas open-drain dividem a linha sem combinar nada: qualquer uma puxa para 0, e o resistor devolve o 1. A linha só fica em 1 quando todas soltam, um E feito de fio (wired-AND). É assim que vários sensores pedem atenção em um único pino de interrupção.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "linha-de-interrupcao",
            title: "Quatro sensores, um pino de interrupção",
            level: "pratica",
            prompt:
              "Quatro sensores a bateria dividem a linha `INT`, open-drain, em 3,3 V. As trilhas e pinos somam 150 pF. O firmware atende um sensor e confere a linha 1,5 µs depois. Para ela já ser lida como 1, a subida de 30% a 70% da alimentação tem de levar no máximo 1 µs. Um sensor pode segurar a linha por minutos, então ela pode gastar até 0,5 mA. Escolha o pull-up.",
            circuit: { model: "pull-up", vdd: 3.3, busPf: 150, line: "INT" },
            goals: [
              {
                name: "Subida rápida o bastante",
                measure: "riseTime",
                max: 1,
                unit: "µs",
              },
              { name: "Gasto com a linha presa em 0", measure: "sink", max: 0.5, unit: "mA" },
            ],
            solution: { r: 6800 },
            hints: [
              "Resistor baixo sobe rápido e gasta bateria enquanto alguém segura a linha.",
              "Piso: (3,3 V - 0,4 V) / 0,5 mA. Teto: 1 µs / (0,8473 × 150 pF).",
            ],
            explain:
              "A faixa vai de 5,8 a 7,9 kΩ, e 6,8 kΩ cabe com tolerância. Do zero até 70% a linha leva 1,4 vez a subida medida, uns 1,2 µs, e por isso o firmware espera 1,5. Com 100 kΩ a economia seria enorme e o defeito, curioso: a linha ainda estaria subindo quando o firmware olha, ele acharia que há outro sensor chamando e entraria na interrupção de novo, à toa.",
          },
        },
      ],
    },
    {
      id: "guardar-e-esperar-a-borda",
      title: "Guardar um bit, e a hora de olhar",
      covers: [
        "logica-digital--latches-flip-flops-e-metaestabilidade",
        "logica-digital--temporizacao-e-glitches",
      ],
      blocks: [
        {
          k: "texto",
          text: "Duas portas realimentadas lembram um bit: é o latch SR, com uma entrada que põe 1 e outra que põe 0. O latch D copia a entrada enquanto a habilitação está em 1, e deixa passar tudo o que acontecer nesse tempo. O flip-flop D copia só no instante da borda do clock. JK e T são variações que também sabem inverter; o T inverte a cada borda.",
        },
        {
          k: "texto",
          text: "Olhar só na borda resolve um problema das portas: elas demoram. Um sinal que passa por um caminho curto e outro por um caminho longo chegam em tempos diferentes, e no meio a saída dá um pulso falso, o glitch. Em um projeto síncrono ninguém liga para ele, porque todos esperam a poeira baixar e só olham na próxima borda. O intervalo entre bordas precisa caber o caminho mais lento, o caminho crítico.",
        },
        {
          k: "texto",
          text: "O flip-flop também impõe condições. O dado precisa estar parado um tempo antes da borda (setup) e um tempo depois (hold). O período mínimo é a soma: o tempo de o primeiro flip-flop soltar o dado, o atraso das portas no caminho e o setup do segundo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "clock-maximo",
            title: "Até que clock ele aguenta?",
            level: "pratica",
            prompt:
              "Em 4,5 V, entre dois flip-flops 74HC74 há dois inversores 74HC04 em série. Pior caso dos datasheets: 44 ns do clock à saída do flip-flop, 24 ns por inversor e 25 ns de setup. Qual é a frequência máxima, em MHz?",
            answer: 8.55,
            tolerance: 0.06,
            unit: "MHz",
            hints: [
              "Some tudo o que precisa acontecer entre uma borda e a seguinte.",
              "44 + 24 + 24 + 25 = 117 ns. A frequência é o inverso disso.",
            ],
            explain:
              "São 8,5 MHz, embora o flip-flop sozinho aceite 25 MHz. Com os valores típicos a conta daria perto do dobro, e a placa funcionaria na bancada até esquentar. Quando o clock não fecha, corte o caminho: um flip-flop no meio, e o resultado sai um ciclo depois.",
          },
        },
        {
          k: "texto",
          text: "E um sinal que vem de fora e muda quando quer? Cedo ou tarde ele muda dentro da janela de setup e hold. O flip-flop pode ficar por um tempo sem decidir, nem 0 nem 1. É a metaestabilidade. Não dá para impedir, só para esperar: passe o sinal por dois flip-flops em série e use a saída do segundo. O primeiro tem um ciclo inteiro para se decidir longe dos olhos do resto do circuito.",
        },
        {
          k: "diagrama",
          caption:
            "Sincronizador de dois flip-flops. `Q1` é a saída que pode hesitar (z); `Q2` só a copia na borda seguinte, já decidida.",
          diagram: {
            type: "onda",
            signals: [
              { name: "CLK", bits: "0101010101" },
              { name: "SENSOR", bits: "0001111111" },
              { name: "Q1", bits: "000z111111" },
              { name: "Q2", bits: "0000011111" },
            ],
          },
        },
        {
          k: "pense",
          question:
            "Volte ao contador da abertura. De 127 para 128 os bits vão de 0111 1111 para 1000 0000. O outro circuito lê os oito fios em um instante qualquer. Como aparece 255?",
          answer:
            "Os oito bits mudam juntos no papel, mas não no fio. Se a leitura cai no meio da troca, com o bit 7 já em 1 e os outros ainda em 1, sai 1111 1111. Oito sincronizadores não resolvem, porque cada bit pode atrasar um ciclo sozinho. Resolve congelar o contador em um registrador antes de ler, ler duas vezes até repetir, ou contar em código Gray, em que só um bit muda por vez.",
        },
      ],
    },
    {
      id: "flip-flops-em-fila",
      title: "Flip-flops em fila",
      covers: ["logica-digital--registradores-e-contadores"],
      blocks: [
        {
          k: "texto",
          text: "Oito flip-flops com o mesmo clock são um registrador. Ligue a saída de cada um na entrada do seguinte e os bits andam uma casa por borda: um registrador de deslocamento. O 74HC595 é isso com uma segunda fileira que guarda as saídas. Três fios do microcontrolador viram oito saídas, e encadeando outro chip, dezesseis.",
        },
        {
          k: "texto",
          text: "Ele combina com o SPI: `MOSI` em `SER`, `SCLK` em `SRCLK` e `CS` em `RCLK`. A cada subida do clock um bit entra na casa de `QA` e os outros andam para a de `QB`, a de `QC` e assim por diante. Quando `CS` sobe, tudo aparece nas saídas de uma vez.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "sinal",
            id: "leds-ao-contrario",
            title: "Os LEDs acenderam do lado errado",
            level: "pratica",
            prompt:
              "O firmware escreve `0x07` para acender os LEDs de `QA`, `QB` e `QC` de um 74HC595. Acenderam `QF`, `QG` e `QH`. O modo é 0. Leia a captura na ordem em que os bits saíram, o primeiro como bit 7.",
            signal: { bus: "spi", mode: 0, mosi: [0xe0], miso: [0xff] },
            asks: [
              { label: "Byte lido em MOSI, em hexadecimal", accept: ["0xE0"] },
              {
                label: "Depois dos 8 pulsos, em que saída está o primeiro bit enviado?",
                accept: ["QH", "H"],
              },
              {
                label: "O firmware manda primeiro o bit 7 ou o bit 0 de `0x07`?",
                accept: ["bit 0", "0", "o bit 0", "bit0", "lsb", "menos significativo"],
              },
            ],
            hints: [
              "Marque a leitura na subida de `SCLK` e anote os oito níveis de `MOSI`.",
              "Cada bit novo empurra os anteriores. O primeiro a entrar anda sete vezes.",
              "`0x07` é 0000 0111. No fio apareceu 1110 0000: a ordem está invertida.",
            ],
            explain:
              "O primeiro bit para em `QH` e o último em `QA`. Para o bit 0 cair em `QA`, o byte precisa sair do bit 7 ao bit 0. O SPI do firmware está configurado com o menos significativo primeiro. A correção é um bit de configuração, e trocar a fiação dos LEDs só esconderia o defeito até alguém reutilizar o código.",
          },
        },
        {
          k: "texto",
          text: "Um flip-flop que inverte a cada borda divide a frequência por 2. Em fila, cada um com o clock no anterior, formam um contador assíncrono: simples, e com os bits mudando em cascata, um atrás do outro. No contador síncrono todos recebem o mesmo clock e mudam juntos. Os temporizadores de um microcontrolador são contadores síncronos com um divisor na frente, o prescaler, e um comparador atrás.",
        },
      ],
    },
    {
      id: "circuitos-com-memoria-de-etapa",
      title: "Circuitos que sabem em que etapa estão",
      covers: ["logica-digital--maquinas-de-estado-moore-mealy"],
      blocks: [
        {
          k: "texto",
          text: "Um registrador que guarda a etapa atual, mais uma lógica que calcula a próxima a partir dela e das entradas, forma uma máquina de estados. Na de Moore, a saída depende só do estado: muda na borda, junto com ele, e não tem glitch vindo da entrada. Na de Mealy, a saída depende também da entrada: responde no mesmo ciclo, com menos estados, e deixa passar o ruído dela.",
        },
        {
          k: "diagrama",
          caption:
            "Semáforo com botão de pedestre. O pedido feito no verde fica guardado e só é consultado no fim do vermelho. Depois da travessia, sempre verde.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "v", label: "Verde", hint: "5 pulsos, aceita pedido", accent: true },
              { id: "a", label: "Amarelo", hint: "2 pulsos" },
              { id: "r", label: "Vermelho", hint: "3 pulsos" },
              { id: "t", label: "Travessia", hint: "4 pulsos" },
            ],
            edges: [
              { from: "v", to: "a" },
              { from: "a", to: "r" },
              { from: "r", to: "t", label: "com pedido" },
              { from: "r", to: "v", label: "sem pedido" },
              { from: "t", to: "v" },
            ],
          },
        },
        {
          k: "texto",
          text: "Para guardar quatro estados há duas escolhas comuns. Em binário bastam dois flip-flops, e a lógica precisa decodificar. Em one-hot são quatro, um por estado, com um único em 1: mais flip-flops, lógica mais curta e clock mais alto. Em FPGA, onde flip-flop sobra, one-hot costuma ganhar.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Estados que ninguém desenhou",
          text: "Cinco estados em três flip-flops deixam três combinações sobrando. Um pico na alimentação pode cair em uma delas, e a máquina fica presa para sempre. Dê um destino a todas, normalmente o estado inicial.",
        },
        {
          k: "texto",
          text: "O diagrama vira tabela antes de virar circuito ou programa: uma linha por estado, com a saída e o próximo estado para cada valor da entrada. Preencher a tabela obriga a responder perguntas que o desenho deixa passar, como o que acontece se o botão continuar apertado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "um-toque-uma-troca",
            title: "Um toque, uma troca",
            level: "pratica",
            prompt:
              "Um botão deve trocar o LED uma vez por toque, por mais tempo que fique apertado. A entrada, já sem trepidação, vale 1 com o botão apertado, e a máquina a lê em cada pulso de clock. Complete a tabela: a saída e o próximo estado para cada valor da entrada. Os estados são:\n- `A`: apagado, botão solto.\n- `B`: acabou de acender, botão ainda apertado.\n- `C`: aceso, botão solto.\n- `D`: acabou de apagar, botão ainda apertado.",
            lang: "texto",
            template:
              "estado A, LED 0\n  solto    -> A\n  apertado -> {{1}}\n\nestado B, LED {{2}}\n  solto    -> {{3}}\n  apertado -> {{4}}\n\nestado C, LED 1\n  solto    -> {{5}}\n  apertado -> {{6}}\n\nestado D, LED 0\n  solto    -> {{7}}\n  apertado -> {{8}}",
            blanks: [
              { accept: ["B"], ignoreCase: true },
              { accept: ["1"] },
              { accept: ["C"], ignoreCase: true },
              { accept: ["B"], ignoreCase: true },
              { accept: ["C"], ignoreCase: true },
              { accept: ["D"], ignoreCase: true },
              { accept: ["A"], ignoreCase: true },
              { accept: ["D"], ignoreCase: true },
            ],
            hints: [
              "Percorra um toque inteiro: solto, apertado por muitos pulsos, solto. O LED troca só na primeira passagem de 0 para 1.",
              "Enquanto o botão está apertado, a máquina não sai do lugar: `B` com 1 volta a `B`, e `D` com 1 volta a `D`.",
              "Quem está em `B` espera soltar para chegar a `C`. O toque seguinte leva de `C` a `D`, e soltar leva de `D` a `A`.",
            ],
            explain:
              "Com dois estados, aceso e apagado, o LED trocaria a cada pulso enquanto o dedo estivesse no botão. `B` e `D` existem só para lembrar que aquele toque já foi atendido. É uma máquina de Moore: o LED depende do estado e não olha o botão. Em firmware, a mesma tabela resolve qualquer botão de liga e desliga.",
          },
        },
      ],
    },
    {
      id: "descrever-hardware",
      title: "Descrever hardware com texto",
      covers: ["logica-digital--hdl-e-fpga-panorama"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém desenha milhares de portas. Em Verilog ou VHDL você descreve registradores e o que acontece em cada borda, e uma ferramenta escolhe as portas. Um FPGA é um chip com milhares de tabelas-verdade e flip-flops que essa ferramenta configura. O texto lembra um programa, mas todas as linhas acontecem ao mesmo tempo: dentro de `always @(posedge clk)`, o `<=` calcula tudo com os valores de antes da borda e troca tudo junto.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Contador de peças em Verilog",
          code: `module conta_pecas (
    input  wire       clk,
    input  wire       zera,
    input  wire       sensor,
    output reg  [7:0] total
);
    reg [2:0] s;
    always @(posedge clk) begin
        s <= {s[1:0], sensor};
        if (zera)
            total <= 0;
        else if (s[1] & ~s[2])
            total <= total + 1;
    end
endmodule`,
          notes: [
            {
              from: 9,
              text: "Três flip-flops em fila. `s[0]` e `s[1]` são o sincronizador; `s[2]` guarda o valor anterior.",
            },
            { from: 12, text: "Subiu agora: está em 1 e no ciclo passado estava em 0." },
          ],
        },
        {
          k: "terminal",
          title: "Simulação com um testbench que gera três peças",
          lines: [
            { cmd: "iverilog -g2012 -o teste conta.v teste.v" },
            { cmd: "vvp teste" },
            { out: "total = 3" },
          ],
        },
        {
          k: "texto",
          text: "O testbench é outro módulo, que não vira circuito: ele mexe nas entradas e confere as saídas. Acrescente `$dumpfile` e `$dumpvars` e as ondas abrem no GTKWave. A simulação, porém, trata cada flip-flop como perfeito. Metaestabilidade não aparece nela, e o defeito do próximo exercício passa em todos os testes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "sensor-direto-na-logica",
            title: "Passa na simulação, erra na esteira",
            level: "pratica",
            prompt:
              "Esta versão usa menos flip-flops e também conta 3 no testbench. Na placa, de vez em quando o total dá um salto absurdo. `sensor` vem de fora e `zera` já é síncrono com `clk`. Marque a linha em que um sinal de fora decide o valor de vários flip-flops ao mesmo tempo.",
            lang: "texto",
            code: `module conta_pecas (
    input  wire       clk,
    input  wire       zera,
    input  wire       sensor,
    output reg  [7:0] total
);
    reg anterior;
    always @(posedge clk) begin
        anterior <= sensor;
        if (zera)
            total <= 0;
        else if (sensor & ~anterior)
            total <= total + 1;
    end
endmodule`,
            lines: [12],
            hints: [
              "Capturar `sensor` em um flip-flop só é aceitável: ele decide 0 ou 1. O problema é quem usa o valor cru.",
              "A condição do `else if` chega aos oito bits de `total` por caminhos diferentes.",
            ],
            explain:
              "Se `sensor` muda junto da borda, alguns bits de `total` veem a condição verdadeira e outros não: de 127, uns trocam e outros ficam. É o primo do defeito da abertura. A versão anterior só usa `s[1]` e `s[2]`, que já estão decididos. A regra vale em qualquer projeto: sinal externo entra por um sincronizador e nunca aparece cru em outra linha.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "semaforo-com-pedestre",
    title: "O semáforo, com os vetores de teste",
    level: "desafio",
    prompt:
      'Escreva `semaforo(botoes)`, a máquina de Moore do diagrama. `botoes` é um texto com um caractere por pulso de clock: `"1"` com o botão apertado e `"0"` com ele solto. Devolva um texto do mesmo tamanho, com a letra do estado durante cada pulso.\n- Cada chamada começa no verde, sem pedido guardado.\n- Durações: `V` 5 pulsos, `A` 2, `R` 3 e `T` 4.\n- O botão só vale no verde, inclusive no último pulso dele, e o pedido fica guardado.\n- No fim do vermelho, com pedido, vem a travessia, e o pedido é apagado. Sem pedido, volta ao verde.\n- Depois da travessia, sempre verde.',
    starter: `def semaforo(botoes):
    estado = "V"
    resta = 5  # pulsos que faltam neste estado
    pedido = False
    saida = ""
    for botao in botoes:
        saida += estado
        # Falta guardar o pedido, contar os pulsos e trocar de estado.
    return saida


print(semaforo("0010000000000000000"))
`,
    solution: `# estado: (duracao, proximo sem pedido, proximo com pedido)
TABELA = {
    "V": (5, "A", "A"),
    "A": (2, "R", "R"),
    "R": (3, "V", "T"),
    "T": (4, "V", "V"),
}


def semaforo(botoes):
    estado = "V"
    resta = 5  # pulsos que faltam neste estado
    pedido = False
    saida = ""
    for botao in botoes:
        saida += estado
        if estado == "V" and botao == "1":
            pedido = True
        resta -= 1
        if resta == 0:
            _, sem_pedido, com_pedido = TABELA[estado]
            estado = com_pedido if pedido else sem_pedido
            resta = TABELA[estado][0]
            if estado == "T":
                pedido = False
    return saida


print(semaforo("0010000000000000000"))
`,
    tests: [
      {
        name: "sem botão, o ciclo é verde, amarelo e vermelho",
        expr: 'semaforo("00000000000000000000")',
        expect: "'VVVVVAARRRVVVVVAARRR'",
        hint: "Conte os pulsos de cada estado. O pulso em que o estado troca ainda pertence ao estado antigo.",
      },
      {
        name: "pedido no verde leva à travessia depois do vermelho",
        expr: 'semaforo("0010000000000000000")',
        expect: "'VVVVVAARRRTTTTVVVVV'",
        hint: "O botão já foi solto quando o vermelho acaba. Quem lembra do pedido?",
      },
      {
        name: "o último pulso do verde ainda aceita o botão",
        expr: 'semaforo("000010000000000")',
        expect: "'VVVVVAARRRTTTTV'",
        hint: "Leia o botão antes de decidir a troca de estado.",
      },
      {
        name: "botão no amarelo e no vermelho é ignorado",
        expr: 'semaforo("000001111100000")',
        expect: "'VVVVVAARRRVVVVV'",
      },
      {
        name: "um pedido dá uma travessia só, mesmo com o botão apertado durante ela",
        expr: 'semaforo("11111000001111000000000000")',
        expect: "'VVVVVAARRRTTTTVVVVVAARRRVV'",
        hint: "Apague o pedido ao entrar na travessia. E durante ela o botão também não vale.",
      },
      {
        name: "um pedido no segundo verde é atendido no segundo vermelho",
        expr: 'semaforo("000000000010000000000000")',
        expect: "'VVVVVAARRRVVVVVAARRRTTTT'",
      },
      {
        name: "cada chamada recomeça no verde, sem lembrar da anterior",
        expr: '[semaforo("1"), semaforo("00000000000")]',
        expect: "['V', 'VVVVVAARRRV']",
        hint: "Guarde estado, contagem e pedido em variáveis de dentro da função.",
      },
    ],
    hints: [
      "Uma tabela com duração e próximo estado deixa a função com poucas linhas. O pedido só muda o próximo estado do vermelho.",
      "Ordem dentro do pulso: anote a letra atual, registre o botão se estiver no verde, desconte um pulso e, se acabou, troque de estado e recarregue a duração.",
      "Ao entrar em `T`, faça `pedido = False`. A letra anotada é a do estado em que o pulso começou.",
    ],
    explain:
      "Cada linha da tabela é uma seta do diagrama, e os testes são os vetores que você usaria no circuito: uma sequência de entradas e a saída esperada em cada pulso. O próximo passo é montar a mesma máquina no Logisim-evolution, com dois flip-flops para o estado, um para o pedido e um contador, e aplicar os mesmos vetores. Se as duas saídas baterem, você tem duas implementações que se conferem.",
  },
  recap: [
    "Os bits não dizem o que são. Carry vale para quem lê sem sinal; overflow, para quem lê com sinal.",
    "Escreva a tabela-verdade antes da expressão, com cuidado extra quando o sinal é ativo em 0.",
    "Período mínimo do clock: saída do flip-flop, caminho mais lento e setup do próximo.",
    "Sinal de fora entra por dois flip-flops em série, e um grupo de bits nunca se lê solto.",
    "No 74HC595 o primeiro bit enviado termina em `QH`.",
    "Moore: a saída depende só do estado. Todo estado possível precisa de um destino.",
  ],
};
