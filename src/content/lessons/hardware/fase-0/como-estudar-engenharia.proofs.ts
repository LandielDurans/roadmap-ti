import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "palpite-e-medida": {
    accept: [{ answer: { r: 270 } }, { answer: { r: 330 } }, { answer: { r: 360 } }],
    reject: [
      { why: "resistor baixo demais, passa de 12 mA", answer: { r: 220 } },
      { why: "o resistor do teste 1: 3 mA, fraco", answer: { r: 1000 } },
      { why: "fica logo abaixo dos 8 mA", answer: { r: 390 } },
    ],
  },
  "a-entrada-de-terca": {
    accept: [{ answer: ["8", "6", "7"] }],
    reject: [
      { why: "não viu que 9 está sem unidade", answer: ["6", "8"] },
      { why: "acha que 'funcionou' diz alguma coisa", answer: ["6", "7"] },
      { why: "marca o teste 1, que tem valor, unidade e resultado", answer: ["5", "6", "7", "8"] },
    ],
  },
  "quando-acaba-a-fase": {
    accept: [{ answer: "25" }, { answer: "25,0" }],
    reject: [
      { why: "esqueceu a revisão: 83 / 4", answer: "21" },
      { why: "arredondou para baixo", answer: "24" },
      { why: "deixou a semana quebrada", answer: "24,4" },
    ],
  },
  "corte-ate-sobrar-o-defeito": {
    accept: [
      // Deixou comentário e linha em branco: não atrapalha ninguém.
      {
        answer: `# esperado: media 25.0

leituras = [24, 26, 25, 25]
soma = sum(leituras)
media = soma / 5
print("media", media)
`,
      },
    ],
    reject: [
      {
        why: "consertou a conta: o defeito sumiu do exemplo",
        swap: [["soma / 5", "soma / 4"]],
      },
      {
        why: "escreveu a saída à mão, sem o programa",
        answer: `print("media 20.0")
`,
      },
      {
        why: "escreveu a média à mão, sem a conta errada",
        answer: `leituras = [24, 26, 25, 25]
media = 20.0
print("media", media)
`,
      },
      {
        why: "trocou as leituras para dar o mesmo número",
        swap: [["[24, 26, 25, 25]", "[100]"]],
      },
      {
        why: "esvaziou o laço em vez de apagá-lo",
        swap: [["soma = sum(leituras)", "soma = sum(leituras)\nfor valor in leituras:\n    pass"]],
      },
      {
        why: "deixou a rede",
        answer: `ligar_wifi("bancada")
leituras = [24, 26, 25, 25]
soma = sum(leituras)
media = soma / 5
print("media", media)
`,
      },
      {
        why: "tirou a primeira chamada da tela e esqueceu a segunda",
        answer: `leituras = [24, 26, 25, 25]
maior = max(leituras)
soma = sum(leituras)
media = soma / 5
mostrar_na_tela(maior)
print("media", media)
`,
      },
      {
        why: "deixou o laço do cartão",
        answer: `leituras = [24, 26, 25, 25]
soma = sum(leituras)
for valor in leituras:
    gravar_no_cartao(valor)
media = soma / 5
print("media", media)
`,
      },
      {
        why: "deixou uma variável que ninguém usa",
        answer: `cidade = "Recife"
leituras = [24, 26, 25, 25]
soma = sum(leituras)
media = soma / 5
print("media", media)
`,
      },
    ],
  },
  "a-mensagem-para-a-ia": {
    accept: [{ answer: ["5", "6", "7"] }],
    reject: [
      { why: "deixa a senha passar", answer: ["5", "6"] },
      { why: "deixa a IA escrever o relatório", answer: ["6", "7"] },
      { why: "corta o raciocínio, que é o que permite a correção", answer: ["3", "5", "6", "7"] },
    ],
  },
  "o-pedido-que-se-responde": {
    accept: [
      {
        answer:
          "Leitura de temperatura travada em 85.0 (DS18B20 + Pico)\n\nEsperava algo perto de vinte e cinco graus, que é a temperatura da sala. Aparece 85.0 em todas as leituras.\nHardware: Raspberry Pi Pico. Firmware: MicroPython v1.24.\nO menor código que repete o problema tem seis linhas e está abaixo.\nTestei com outro jumper e em outra porta: igual.",
      },
      {
        answer:
          "Sensor DS18B20 retorna 85.0 em vez de 25\n- placa: pico\n- micropython 1.24\n- esperado: 25; obtido: 85.0\n- cortei de 140 para 6 linhas e continua\n- troquei cabo e pino",
      },
      {
        answer:
          "Por que meu termômetro marca sempre 85?\n\nOi, pessoal. O ambiente está a 25 °C e o DS18B20 só devolve 85.0, sem erro nenhum. Uso um Pico com MicroPython 1.24. Tirei Wi-Fi e tela e fiquei com um programa de 6 linhas, que cola aqui embaixo, e o número não muda. Mudei o fio e o pino, sem efeito.",
      },
      // Frases que a auditoria achou reprovadas: versão antes do nome, "fiação" e "GPIO".
      {
        answer:
          "DS18B20 preso em 85.0 no Pico\n\nA sala tem 25 °C e a leitura é 85.0, sempre.\nRaspberry Pi Pico com a versão 1.24 do MicroPython.\nO programa caiu de 140 linhas para 6 e nada mudou.\nMudei fiação e testei em outro GPIO.",
      },
      {
        answer:
          "Sensor de temperatura só mostra 85\n\nDeveria mostrar uns 25 graus e mostra 85.0.\nPlaca: Pico\nMicroPython, firmware na versão 1.24\nCom seis linhas de código o defeito continua.\nJá refiz o cabeamento e mudei a pinagem.",
      },
    ],
    reject: [
      {
        why: "diz a versão, mas não de quê",
        swap: [["MicroPython 1.24", "versão 1.24"]],
      },
      {
        why: "só conta uma das duas trocas",
        swap: [["o fio e o pino do sensor", "o fio do sensor"]],
      },
      {
        why: "o título não diz o sintoma",
        swap: [["DS18B20 no Raspberry Pi Pico sempre lê 85.0", "Meu sensor não funciona"]],
      },
      {
        why: "não diz quanto esperava",
        swap: [["da sala, que está perto de 25 °C", "da sala"]],
      },
      { why: "não diz a versão", swap: [["MicroPython 1.24", "MicroPython"]] },
      {
        why: "não conta que reduziu o programa",
        swap: [
          [
            "Reduzi o programa de 140 para 6 linhas, sem Wi-Fi e sem tela, e o resultado é o mesmo.",
            "O programa usa Wi-Fi e tela.",
          ],
        ],
      },
      {
        why: "não conta o que já tentou",
        swap: [["Já troquei o fio e o pino do sensor. Nada mudou.", "Já tentei de tudo."]],
      },
    ],
  },
};
