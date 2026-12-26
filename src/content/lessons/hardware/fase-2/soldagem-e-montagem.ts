import type { Lesson } from "@/domain/lesson";

// Conferido em: TI SLUA271C (QFN: retrabalho, vazios, filete lateral), SPRABY1B (tabela de MSL) e
// SNOA549 (limites de soldagem), AIM NC257-2 SAC305 (perfil de refluxo e armazenagem), Kester 48
// (ponta do ferro), HSE INDG249 (fumaça de colofônia). O simulador não modela solda: a prática aqui
// é diagnóstico, ordem de procedimento e leitura de medida.
export const lesson: Lesson = {
  topicId: "soldagem-e-montagem",
  opening:
    "O aparelho voltou do cliente com um bilhete: só liga se apertar o canto do conector. Na sua bancada, ele funciona a tarde inteira. O firmware já foi revisado duas vezes. Com uma lupa, aparece um anel fino, escuro, em volta de um dos pinos do conector. O defeito nunca esteve no código.",
  goal: "No fim você solda e retrabalha sem se machucar nem cozinhar a placa, reconhece um defeito pela aparência, decide se uma placa montada pode receber energia e confere se um perfil de refluxo respeitou a pasta.",
  chapters: [
    {
      id: "antes-de-ligar-o-ferro",
      title: "Antes de ligar o ferro",
      covers: ["soldagem-e-montagem--seguranca-fumaca-esd-e-queimaduras"],
      blocks: [
        {
          k: "aviso",
          tone: "cuidado",
          title: "Quatro hábitos que não são opcionais",
          text: "Extrator de fumaça ligado e perto da junta: a fumaça do fluxo de colofônia é causa reconhecida de asma ocupacional, com ou sem chumbo na liga. Mãos lavadas depois de soldar, e nada de comer ou beber na bancada: o chumbo entra pela boca. Óculos ao cortar terminais, porque a ponta voa. Ferro sempre no suporte, desligado ao sair, e a placa sem alimentação.",
        },
        {
          k: "texto",
          text: "Se queimar, água corrente fria por vários minutos, sem gelo nem pomada. Se um ferro cair, deixe cair: a mão que tenta pegar encontra a ponta.",
        },
        {
          k: "texto",
          text: "O outro lado da segurança é o do componente. Seu corpo acumula carga ao andar, e a descarga que destrói a entrada de um chip pode ser fraca demais para você sentir. O dano nem sempre aparece na hora: a peça funciona e falha semanas depois. Trabalhe sobre manta dissipativa ligada ao mesmo ponto que a pulseira, e guarde chips em embalagem blindada. Plástico comum e fita adesiva longe da placa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "teste-da-pulseira",
            title: "Esta pulseira protege?",
            level: "aquecimento",
            prompt:
              "Antes do turno, você mede com o multímetro da placa de metal da pulseira até a garra que vai ao terra. Com qual leitura você começa a trabalhar?",
            options: [
              {
                text: "1,0 MΩ",
                correct: true,
                feedback:
                  "É o resistor que vem no cabo. A carga do corpo escoa em instantes, e se você tocar em tensão a corrente fica limitada.",
              },
              {
                text: "0,3 Ω",
                correct: false,
                feedback:
                  "Protege o chip e põe você em risco. Sem o resistor, a pulseira é um fio entre o seu braço e o terra: tocar em 220 V fecharia o caminho pelo corpo.",
              },
              {
                text: "Circuito aberto",
                correct: false,
                feedback:
                  "O cabo rompeu. A pulseira virou enfeite, e você só descobriria pelos chips mortos.",
              },
              {
                text: "Tanto faz, se a pulseira estiver bem apertada",
                correct: false,
                feedback:
                  "O contato com a pele é necessário e não basta. O defeito mais comum está no cabo, e ele não se vê.",
              },
            ],
            hints: [
              "A pulseira tem duas tarefas: escoar carga e limitar corrente se algo der errado.",
              "Com 1 MΩ, 220 V empurram 0,22 mA. Com 0,3 Ω, o que limita?",
            ],
            explain:
              "Meça todo dia: leva cinco segundos. Pela mesma razão, não improvise uma pulseira com fio comum amarrado ao terra da tomada.",
          },
        },
      ],
    },
    {
      id: "calor-na-peca",
      title: "Calor na peça, solda na junta",
      covers: ["soldagem-e-montagem--ferro-e-pontas", "soldagem-e-montagem--ligas-e-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "Solda boa não é cola. O estanho derretido reage com o cobre e forma uma camada fina de liga entre os dois, e isso só acontece se o cobre também estiver quente e limpo. Por isso a ponta encosta na ilha e no terminal ao mesmo tempo, espera um instante, e o fio de solda entra na junta. Derreter solda na ponta e levar até a peça queima o fluxo no caminho e deposita uma gota por cima do metal frio.",
        },
        {
          k: "comparacao",
          left: {
            title: "Sn63Pb37, com chumbo",
            verdict: "neutro",
            text: "Funde em 183 °C, passando direto de sólido a líquido. Molha fácil e a junta fica brilhante. Boa para aprender e para reparo de equipamento antigo. Exige cuidado com o chumbo.",
          },
          right: {
            title: "SAC305, sem chumbo",
            verdict: "neutro",
            text: "Funde perto de 217 °C, e a junta boa já é um pouco fosca. Pede mais calor, mais fluxo e desgasta a ponta. É o que a indústria usa, porque a diretiva europeia RoHS restringe o chumbo.",
          },
        },
        {
          k: "texto",
          text: "A ponta trabalha bem acima da fusão. Para liga sem chumbo, a Kester indica de 371 a 400 °C no fio 48; com chumbo, menos. Quando a junta demora, a tentação é subir a temperatura. Troque a ponta antes: uma chanfrada larga entrega calor pela área de contato, e uma cônica fina encosta em um pontinho e esfria. Um pino ligado ao plano de GND pede ponta grande, não ponta mais quente. Se passou de uns poucos segundos, pare, deixe esfriar e repense: a ilha descola.",
        },
        {
          k: "texto",
          text: "O fluxo limpa o óxido e faz a solda correr. O do tipo no-clean pode ficar na placa. O solúvel em água é agressivo e tem de ser lavado. Colofônia sai com álcool isopropílico. A ponta também se cuida: limpe na esponja úmida ou na lã de latão, e guarde com uma camada de solda por cima. Ponta preta não molha mais.",
        },
      ],
    },
    {
      id: "do-pino-grosso-ao-0402",
      title: "Do pino grosso ao grão de areia",
      covers: ["soldagem-e-montagem--tht-e-smd-a-mao"],
      blocks: [
        {
          k: "lista",
          items: [
            "Pino que atravessa a placa (THT): a solda sobe pelo furo e forma um cone côncavo dos dois lados.",
            "0805 e 0603: estanhe uma ilha só, encoste a peça com a pinça na solda derretida, solte o ferro, depois solde o outro lado.",
            "SOIC: prenda dois cantos opostos, confira o alinhamento, e só então faça os outros pinos.",
            "QFP por arraste: muito fluxo, pouca solda, ponta chanfrada passando pela fileira. A tensão superficial põe a solda onde há metal.",
            "Pad térmico embaixo do chip: o ferro não alcança. Precisa de ar quente, ou de furos na placa por onde aquecer.",
          ],
        },
        {
          k: "texto",
          text: "O exame começa pelo formato. Junta boa é côncava e encosta na ilha e no terminal com um ângulo suave. Formato de bola quer dizer que a solda não aderiu a alguma coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-a-lupa-mostra",
            title: "O que a lupa mostra",
            level: "pratica",
            prompt: "Ligue cada aparência à causa e ao conserto.",
            pairs: [
              {
                left: "Solda em bola no terminal, com a ilha visível em volta",
                right: "A ilha não esquentou ou estava oxidada: fluxo e calor nos dois metais",
              },
              {
                left: "Anel escuro e fino em volta do pino do conector",
                right: "Trinca por esforço mecânico: refaça a junta e fixe o corpo do conector",
              },
              {
                left: "Capacitor 0402 em pé, preso por uma ponta",
                right: "Um lado fundiu antes do outro: ilhas com massa térmica diferente",
              },
              {
                left: "Dois pinos do QFP unidos por estanho",
                right: "Solda demais: fluxo e ponta limpa, ou malha de cobre",
              },
            ],
            hints: [
              "Pergunte de cada um se faltou calor, sobrou solda, houve força ou houve desequilíbrio.",
              "O anel escuro é o caso da abertura: abre e fecha conforme alguém aperta.",
            ],
            explain:
              "O capacitor em pé (tombstone) nasce no projeto: uma ilha ligada direto a um plano de cobre esquenta depois da outra, e a solda que fundiu primeiro puxa a peça. O remédio é alívio térmico na ilha. E refazer a junta do conector sem prender o corpo dele só adia a próxima trinca.",
          },
        },
      ],
    },
    {
      id: "tirar-sem-arrancar",
      title: "Tirar um chip sem arrancar a ilha",
      covers: ["soldagem-e-montagem--retrabalho-com-ar-quente"],
      blocks: [
        {
          k: "texto",
          text: "Ilha arrancada é o acidente mais caro do retrabalho, e a causa é sempre a mesma: força antes de a solda fundir. O ar quente aquece todos os pinos de uma vez, e o chip sai quando está pronto. Empurre-o de leve com a pinça: se ele escorrega e volta sozinho para o lugar, a solda está líquida.",
        },
        {
          k: "texto",
          text: "Aquecer só por cima exige muito calor em um ponto, e a placa empena ou estufa. Uma mesa aquecedora leva tudo a uns 90 °C antes, e o ar só completa a diferença. O número do visor da estação é o do ar na saída, não o da junta: distância, vazão e bocal mudam tudo. A nota da TI para QFN usa ar de até 370 °C no fim, por cerca de um minuto, com a condição de o chip nunca passar do pico impresso na etiqueta dele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "troca-de-um-qfn",
            title: "Troque um QFN",
            level: "pratica",
            prompt:
              "Um QFN com pad térmico queimou, ao lado de um conector plástico e de capacitores 0402. Ponha a troca em ordem.",
            items: [
              "Secar em estufa a placa e o chip novo, se ficaram expostos à umidade",
              "Cobrir o conector e os vizinhos com fita de poliimida e pôr fluxo em volta do chip",
              "Aquecer a placa inteira por baixo, devagar",
              "Aplicar ar quente por cima até a solda fundir e levantar o chip sem força",
              "Limpar as ilhas com malha e fluxo, depois com álcool",
              "Aplicar pasta nova e alinhar o chip novo pelo pino 1",
              "Aquecer de novo até a pasta fundir e deixar esfriar sem encostar",
              "Inspecionar com lupa e medir curto entre os trilhos",
            ],
            hints: [
              "Umidade e proteção vêm antes de qualquer calor.",
              "A solda velha sai com as ilhas ainda sem o chip novo, e a medição de curto é a última coisa antes de energizar.",
            ],
            explain:
              "Não reaproveite o chip retirado: a solda que sobra nele o deixa torto, e ele já gastou um dos três ciclos de refluxo que costuma suportar. No pad térmico, cubra com pasta só de metade a 70% da área, em janelas. Pasta demais faz o chip flutuar e os pinos da borda ficam sem contato. Para conector plástico, o ar vem do lado oposto.",
          },
        },
        {
          k: "texto",
          text: "Conector e peça com muitos pinos THT pedem sugador ou malha, um pino por vez, com solda nova e fluxo antes para renovar a antiga. Em BGA as juntas ficam escondidas: sem estação própria e raio X, você troca sem saber se ficou bom.",
        },
      ],
    },
    {
      id: "uma-placa-inteira-de-uma-vez",
      title: "Uma placa inteira de uma vez",
      covers: ["soldagem-e-montagem--pasta-estencil-e-refluxo"],
      blocks: [
        {
          k: "texto",
          text: "Pasta de solda é pó de liga com fluxo. Um estêncil, chapa fina com uma janela por ilha, deposita a quantidade certa; as peças vão por cima, e um forno funde tudo junto. A pasta estraga: a NC257-2 da AIM dura seis meses entre 4 e 12 °C. Deixe o pote chegar à temperatura ambiente fechado, senão a água do ar condensa nela e ela espirra no forno.",
        },
        {
          k: "tabela",
          caption: "Perfil curto da pasta NC257-2 (SAC305), pelo datasheet da AIM",
          head: ["Etapa", "Limite", "Se errar"],
          rows: [
            ["Subida", "até 2 °C/s", "Bolinhas de solda e capacitor cerâmico trincado"],
            [
              "Imersão, 150 a 175 °C",
              "30 a 60 s",
              "Curta: placa desigual. Longa: o fluxo acaba antes",
            ],
            ["Acima de 217 °C", "30 a 60 s", "Curto: junta fria. Longo: liga quebradiça"],
            ["Pico", "230 a 245 °C", "Baixo: não molha. Alto: passa do limite dos chips"],
            ["Resfriamento", "até 4 °C/s", "Trinca por contração desigual"],
          ],
        },
        {
          k: "texto",
          text: "Duas folhas mandam: a da pasta diz o que ela precisa, e a de cada componente diz o que ele aguenta. O pico fica onde as duas concordam. E a temperatura que vale é a da junta, medida com um termopar preso na placa, porque o ar do forno chega bem antes.",
        },
        {
          k: "pense",
          question:
            "Um chip MSL 3 pode ficar 168 horas fora da embalagem selada, a até 30 °C e 60% de umidade. O pacote foi aberto na segunda às 8h e ficou na bancada. Na quarta da semana seguinte, às 14h, alguém vai montá-lo. Pode?",
          answer:
            "Não sem secar antes. São nove dias e seis horas, 222 horas, e o limite venceu na segunda seguinte às 8h. O encapsulamento absorveu água, e no forno ela vira vapor e descola o chip por dentro, às vezes com um estalo. A secagem em estufa segue tempo e temperatura da norma J-STD-033, e a fita plástica do rolo não aguenta a estufa quente. O remédio barato é anotar na embalagem a hora em que ela foi aberta.",
        },
        {
          k: "texto",
          text: "Para mandar montar fora vão três coisas: os arquivos de fabricação, a lista de materiais (BOM) e o arquivo de posições, com X, Y, lado e rotação de cada peça. Na BOM, escreva o código do fabricante. `10 µF 0603` deixa alguém escolher por você a tensão e o dielétrico. Peça a imagem de conferência da montadora e olhe o pino 1 de cada chip e a faixa de cada diodo: a rotação padrão da biblioteca dela pode ser diferente da sua.",
        },
      ],
    },
    {
      id: "antes-da-primeira-energia",
      title: "Antes da primeira energia",
      covers: [
        "soldagem-e-montagem--normas-ipc-panorama",
        "soldagem-e-montagem--inspecao-e-primeira-energizacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "O que é uma junta aceitável? A IPC-A-610 responde com fotos e critérios, em três classes: 1 para produto comum, 2 para o que precisa funcionar por muito tempo, 3 para o que não pode falhar, como equipamento médico de suporte à vida. A J-STD-001 trata do processo de soldar. São normas pagas. Em um protótipo ninguém as exige, mas o vocabulário delas aparece em contrato com montadora: diga a classe que você quer.",
        },
        {
          k: "texto",
          text: "Antes de ligar, três olhares: lupa em todas as juntas, orientação de tudo o que tem polaridade, e resistência entre cada trilho e o GND. Capacitores fazem a leitura começar baixa e subir, o que é normal. Valor baixo que não se mexe é curto. Alguns processadores grandes têm poucos ohms no trilho do núcleo: compare com uma placa boa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "pode-ligar-a-placa",
            title: "Pode ligar a placa 07?",
            level: "pratica",
            prompt:
              "Esta é a ficha de uma placa com entrada de 5 V e regulador de 3,3 V, conferida sem alimentação. Quatro linhas mandam a placa de volta para o ferro antes de receber energia. Marque as quatro.",
            lang: "texto",
            code: `J1 entrada: pino 1 em +5V, pino 2 em GND, igual ao esquema
D1 TVS: faixa do catodo no lado do +5V
+5V para GND: começa em 80 Ω e sobe até 12 kΩ
+3V3 para GND: 0,4 Ω, não muda
+5V para +3V3: 25 kΩ
U2 regulador: tensões conferidas com o código da peça
U3 microcontrolador QFN: sem filete de solda na lateral, alinhado
U4 memória SOIC: bolinha do pino 1 no lado oposto ao da serigrafia
C4 eletrolítico: faixa do negativo no lado do +5V
C7 0402, desacoplamento de U3: em pé, preso em uma ilha
Fonte: 5,0 V, limite de 50 mA, saída desligada`,
            lines: [4, 8, 9, 10],
            hints: [
              "Uma linha é curto, duas são peças viradas e uma é peça mal soldada.",
              "Resistência que sobe é capacitor carregando. Em QFN, o filete lateral pode não existir e a junta de baixo estar boa.",
            ],
            explain:
              "0,4 Ω fixo é ponte de solda ou peça em curto. A memória girada recebe a alimentação nos pinos errados. O eletrolítico invertido esquenta e pode estourar, então fique longe na primeira energização de qualquer placa que tenha um. C7 não queima nada, mas sem ele o microcontrolador reinicia sozinho, e você culparia o firmware.",
          },
        },
        {
          k: "texto",
          text: "Achou curto e não vê onde? Injete corrente limitada no trilho, com tensão baixa, e meça milivolts entre a entrada e pontos cada vez mais distantes. A tensão cresce enquanto há corrente na trilha e para de crescer depois do curto. A resistência do cobre converte milivolts em distância.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "distancia-ate-o-curto",
            title: "A que distância está o curto?",
            level: "pratica",
            prompt:
              "A fonte injeta 200 mA no trilho em curto. A trilha tem 0,5 mm de largura em cobre de 35 µm, cerca de 1 mΩ por milímetro. A partir do conector, a queda ao longo dela cresce até 9 mV e não aumenta mais. A quantos milímetros do conector está o curto?",
            answer: 45,
            tolerance: 1,
            unit: "mm",
            hints: [
              "Primeiro a resistência do trecho com corrente: `R = V / I`.",
              "9 mV / 200 mA = 45 mΩ.",
            ],
            explain:
              "São 45 mm: olhe com a lupa as peças que ficam nessa altura da trilha. Depois dela não passa corrente, e por isso a queda para. Mantenha a fonte em menos de 1 V, para não ligar os chips do trilho. Quem tem câmera térmica faz o mesmo olhando o ponto que esquenta.",
          },
        },
        {
          k: "texto",
          text: "Sem curto, energize com limite baixo e meça os trilhos antes de conectar qualquer outra coisa. Em um lote, faça isso placa a placa, com a mesma ficha: a segunda que falhar igual à primeira aponta para o projeto ou o processo, não para a sua mão.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "o-forno-respeitou-a-pasta",
    title: "O forno respeitou a pasta?",
    level: "desafio",
    prompt:
      "Um termopar na placa gravou pares `(segundos, °C)` durante o refluxo. Escreva `avalia(leituras)`, que confere os limites da NC257-2 e devolve a lista do que falhou, nesta ordem: `subida` se algum trecho sobe mais de 2 °C/s; `tempo` se o tempo acima de 217 °C não fica entre 30 e 60 s; `pico` se a maior temperatura não fica entre 230 e 245 °C; `resfriamento` se algum trecho desce mais de 4 °C/s. Entre duas leituras a temperatura varia em linha reta, então calcule o instante em que ela cruza 217 °C. Tudo certo devolve `[]`.",
    starter: `LIQUIDUS = 217

def avalia(leituras):
    falhas = []
    pico = max(c for t, c in leituras)
    if not 230 <= pico <= 245:
        falhas.append("pico")
    # Faltam a subida, o tempo acima de 217 e o resfriamento.
    return falhas


forno = [(0, 25), (60, 140), (75, 150), (120, 175), (140, 200),
         (160, 230), (190, 240), (210, 200), (240, 110)]
print(avalia(forno))
`,
    solution: `LIQUIDUS = 217

def segundos_acima(t1, c1, t2, c2):
    if c1 <= LIQUIDUS and c2 <= LIQUIDUS:
        return 0
    if c1 >= LIQUIDUS and c2 >= LIQUIDUS:
        return t2 - t1
    cruza = t1 + (LIQUIDUS - c1) * (t2 - t1) / (c2 - c1)
    return t2 - cruza if c2 > c1 else cruza - t1

def avalia(leituras):
    falhas = []
    trechos = list(zip(leituras, leituras[1:]))
    taxas = [(c2 - c1) / (t2 - t1) for (t1, c1), (t2, c2) in trechos]
    acima = sum(segundos_acima(*a, *b) for a, b in trechos)
    pico = max(c for t, c in leituras)
    if max(taxas) > 2:
        falhas.append("subida")
    if not 30 <= acima <= 60:
        falhas.append("tempo")
    if not 230 <= pico <= 245:
        falhas.append("pico")
    if min(taxas) < -4:
        falhas.append("resfriamento")
    return falhas


forno = [(0, 25), (60, 140), (75, 150), (120, 175), (140, 200),
         (160, 230), (190, 240), (210, 200), (240, 110)]
print(avalia(forno))
`,
    tests: [
      {
        name: "um perfil dentro de todos os limites",
        expr: "avalia([(0, 25), (60, 140), (75, 150), (120, 175), (140, 200), (160, 230), (190, 240), (210, 200), (240, 110)])",
        expect: "[]",
      },
      {
        name: "chapa quente ligada no máximo: sobe rápido demais",
        expr: "avalia([(0, 25), (40, 150), (90, 175), (120, 217), (140, 238), (165, 217), (200, 110)])",
        expect: "['subida']",
        hint: "Calcule (c2 - c1) / (t2 - t1) para cada par de leituras vizinhas.",
      },
      {
        name: "passou de 217, mas por pouco tempo e sem chegar ao pico",
        expr: "avalia([(0, 25), (70, 150), (120, 175), (150, 210), (165, 224), (180, 210), (210, 120)])",
        expect: "['tempo', 'pico']",
      },
      {
        name: "forno doméstico: pico certo, tempo longo demais",
        expr: "avalia([(0, 25), (90, 150), (140, 175), (180, 207), (220, 237), (260, 227), (300, 187), (360, 90)])",
        expect: "['tempo']",
        hint: "Conte só o tempo depois do cruzamento. De 207 a 237 °C em 40 s, os 217 passam a um terço do caminho.",
      },
      {
        name: "porta aberta logo depois do pico",
        expr: "avalia([(0, 25), (70, 150), (115, 175), (145, 217), (165, 238), (185, 225), (195, 170), (240, 60)])",
        expect: "['resfriamento']",
      },
      {
        name: "leituras espaçadas: contar pontos acima de 217 enganaria",
        expr: "avalia([(0, 25), (70, 150), (120, 175), (150, 200), (180, 236), (210, 200), (240, 110)])",
        expect: "[]",
        hint: "Só uma leitura passa de 217, e mesmo assim foram quase 32 s. Some os pedaços dos dois trechos em volta dela.",
      },
    ],
    hints: [
      "Trabalhe com pares vizinhos: `zip(leituras, leituras[1:])`. Cada par dá uma taxa e um pedaço de tempo acima de 217.",
      "Em cada trecho há três casos: todo abaixo (zero), todo acima (o trecho inteiro) ou cruzando.",
      "O cruzamento é `t1 + (217 - c1) * (t2 - t1) / (c2 - c1)`. Subindo, conta dali até `t2`; descendo, de `t1` até ali.",
    ],
    explain:
      "O caso do forno doméstico é o que mais engana, porque a junta sai brilhante: o excesso de tempo engrossa a camada de liga, e ela quebra depois. Use este código com um termopar de verdade e o datasheet da sua pasta. Falta conferir a imersão entre 150 e 175 °C e comparar o pico com o limite do componente mais sensível da placa.",
  },
  recap: [
    "Extração de fumaça, mãos lavadas, óculos, ferro no suporte. Pulseira com 1 MΩ medido.",
    "Aqueça ilha e terminal juntos. Se a junta demora, ponta maior e fluxo antes de mais temperatura.",
    "Junta em bola não aderiu. Anel escuro em volta do pino é trinca.",
    "Chip só sai quando a solda está líquida. Força arranca a ilha.",
    "O perfil de refluxo é o da pasta, limitado pelo componente mais sensível e medido na placa.",
    "Lupa, orientação e resistência dos trilhos antes da primeira energia, com limite de corrente.",
  ],
};
