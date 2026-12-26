# Bancada de eletrônica: manual de quem escreve aula

Três tipos de exercício (`src/domain/lesson.ts`), três laboratórios. Contas em `src/engines/electronics/`, telas em `src/components/practice/{CircuitLab,SignalLab,RegisterLab}.tsx`.

| `kind` | A pessoa | Sai sabendo |
|---|---|---|
| `circuito` | Escolhe o componente na série comercial e vê corrente, tensão, potência e gráfico mudarem | Decidir um valor quando duas exigências se contradizem |
| `sinal` | Mede a onda com dois cursores e decodifica | Ler um barramento e reconhecer o defeito |
| `registrador` | Liga bits e lê o efeito de cada campo | Configurar um periférico sem estragar o resto |

**Teste antes de escrever:** alguém faria isto na bancada? Se a resposta sai da conta do capítulo sem mexer em nada, use `numero`. Se só cobra um nome, use outra coisa.

O enunciado, as dicas e a explicação são do cartão do exercício. O laboratório mostra esquema, medidas, metas e a causa do que falhou.

## Circuito

### Medidas

`measure` é o nome da primeira coluna de cada tabela. `unit` aceita qualquer prefixo da unidade indicada: `V`, `mV`, `A`, `mA`, `µA`, `W`, `mW`, `Ω`, `kΩ`, `Hz`, `kHz`, `ms`, `µs`, `ns`, `F`, `nF`, `dB` e `x` (razão). Medida que não existe ou unidade de outra grandeza derruba o teste.

**`divisor`**: `{ vin, loadOhms? }`, escolhe `r1` (em cima) e `r2` (embaixo), de 100 Ω a 1 MΩ.

| `measure` | O que é | Unidade |
|---|---|---|
| `vout` | Tensão na saída, já com a carga se houver | V |
| `vopen` | Saída sem a carga. Só existe com `loadOhms` | V |
| `current` | Corrente que sai da fonte | A |
| `rth` | R1 em paralelo com R2: a impedância que a entrada seguinte enxerga | Ω |
| `pr1`, `pr2` | Calor em cada resistor | W |

**`led`**: `{ vin, vf }`, escolhe `r`, de 10 Ω a 100 kΩ. Acima de 30 mA o LED queima no desenho.

| `measure` | O que é | Unidade |
|---|---|---|
| `current` | Corrente no LED | A |
| `vr` | Tensão sobre o resistor | V |
| `pr` | Calor no resistor | W |

**`rc-passa-baixa`**: `{ vin, probeHz }`, escolhe `r` (100 Ω a 1 MΩ) e `c` (100 pF a 100 µF). `probeHz` é a frequência do ruído.

| `measure` | O que é | Unidade |
|---|---|---|
| `gain` | Quanto do ruído passa. Atenuar 40 dB é `max: -40` | dB |
| `fc` | Frequência de corte | Hz |
| `tau` | Constante R·C | s |
| `settle` | Tempo até 99% depois de um degrau | s |
| `vprobe` | Amplitude do ruído na saída, com entrada de amplitude `vin` | V |
| `rout` | Resistência que o ADC enxerga (o próprio R) | Ω |

**`pull-up`**: `{ vdd, busPf, line? }` (`line` é o nome da linha no desenho; sem ele, `SDA ou SCL`), escolhe `r`, de 100 Ω a 100 kΩ.

| `measure` | O que é | Unidade |
|---|---|---|
| `riseTime` | Subida de 30% a 70%, 0,8473·R·C (UM10204) | s |
| `sink` | Corrente que o dispositivo puxa ao segurar a linha em 0,4 V (0,2·VDD até 2 V) | A |

**`transistor-chave`**: `{ vdrive, vcc, loadOhms, beta }`, NPN com carga no coletor, escolhe `rb`, de 100 Ω a 1 MΩ.

| `measure` | O que é | Unidade |
|---|---|---|
| `ic`, `ib` | Corrente da carga e da base | A |
| `vce` | 0,2 V é chave fechada; perto de VCC é aberta | V |
| `saturation` | Corrente de base sobre a mínima (IC / hFE). Peça 3 ou mais | x |
| `pq` | Calor no transistor. O desenho avisa acima de 625 mW (TO-92) | W |

### Regras
- **Metas que se contradizem.** Uma puxa o valor para cima, outra para baixo. Meta que passa com qualquer peça da gaveta reprova no teste.
- `solution` em Ω e F, com valor que existe: E24 para resistor, E12 para capacitor.
- **Confira a folga.** Depois de aprovar, a tela mostra o pior caso com resistor de 5% e capacitor de 10% e avisa se a meta escapa. Prefira limites em que a sua solução aguenta, ou use o aviso de propósito e fale dele no `explain`.
- O ponto de partida é da bancada e nunca passa. Não precisa escrever.
- O nome da meta diz a exigência em palavras ("Impedância que o ADC aceita"), sem o valor da resposta.

### Exemplo 1: bateria no ADC

O conflito: resistor alto poupa a bateria e atrapalha o ADC, resistor baixo faz o contrário.

```ts
const exemplo1: CircuitExercise = {
  kind: "circuito",
  id: "bateria-no-adc",
  title: "Medir a bateria sem gastá-la",
  level: "pratica",
  prompt:
    "Uma bateria de 12,6 V precisa ser lida por um ADC que vai até 3,3 V. O divisor fica ligado o tempo inteiro, e o ADC pede fonte de até 10 kΩ. Escolha R1 e R2.",
  circuit: { model: "divisor", vin: 12.6 },
  goals: [
    { name: "Usa a faixa do ADC sem passar dela", measure: "vout", min: 2.5, max: 3.3, unit: "V" },
    { name: "Consumo com o equipamento parado", measure: "current", max: 300, unit: "µA" },
    { name: "Impedância que o ADC aceita", measure: "rth", max: 10, unit: "kΩ" },
  ],
  solution: { r1: 39000, r2: 12000 },
  hints: [
    "A razão entre os resistores decide a tensão. A soma decide o consumo.",
    "Para 3 V de 12,6 V, R1 precisa ser umas 3,2 vezes R2.",
    "A soma tem de passar de 42 kΩ e o paralelo ficar em até 10 kΩ. Tente R2 = 12 kΩ.",
  ],
  explain:
    "Com 39 kΩ e 12 kΩ a saída fica em 2,96 V, o consumo em 247 µA e a impedância em 9,2 kΩ, e as três metas aguentam resistores de 5%. Se o consumo ainda incomoda, o passo seguinte é ligar o divisor só na hora de medir, com um transistor.",
};
```

## Sinal

| Barramento | Campos | O que a tela gera |
|---|---|---|
| `uart` | `baud`, `bytes`, `parity?` (`"par"` ou `"impar"`) | 8 bits de dados, 1 stop, bytes colados, bit 0 primeiro |
| `i2c` | `address` (7 bits), `read`, `bytes`, `nackAt?` | 100 kHz, uma transação de START a STOP |
| `spi` | `mode`, `mosi`, `miso` | 1 MHz, CS ativo em 0, bit 7 primeiro |

- **`nackAt`**: 0 é o endereço, 1 é o primeiro byte de dados. Depois do NACK vem STOP, e os bytes seguintes não saem. Em leitura, o último byte já recebe NACK do controlador, porque é assim que ela termina: não precisa declarar.
- **SPI**: `mosi` e `miso` com o mesmo tamanho. Preencha com `0x00` ou `0xff` o que não importa.
- I2C não tem START repetido: para mostrar "aponta o registrador e lê", use `ordenar` ou duas capturas.
- A pessoa liga a grade de bits (UART) ou os pontos de leitura (I2C e SPI) quando quiser. A decodificação só aparece depois de acertar. Em célula estreita ela usa as letras da norma do I2C: S (START), A (ACK), N (NACK) e P (STOP); aproximar mostra por extenso.

### Respostas (`accept`)
- Escreva número em hexadecimal como `"0x4F"`. Assim valem `4F`, `4fh`, `0b01001111` e `79`. Sem o `0x`, só vale o texto igual.
- Medida: `"8,68 µs"`. Aceita `8.68us` e `8,68`. O arredondamento não é adivinhado: liste os que a leitura do cursor pode dar (`"8,68 µs"`, `"8,681 µs"`, `"8,7 µs"`).
- Texto curto: caixa e espaço não contam. Liste os sinônimos (`"leitura"`, `"read"`).
- Ponha a unidade ou a base no `label`: "Duração de um bit, em µs".
- Erro comum ganha explicação sozinho: bits lidos ao contrário, endereço com o bit R/W junto, leitura deslocada um bit, níveis trocados. Não repita isso no enunciado.

### Exemplo 2: o NACK que não é defeito

```ts
const exemplo2: SignalExercise = {
  kind: "sinal",
  id: "eeprom-ocupada",
  title: "A memória parou de responder?",
  level: "pratica",
  prompt:
    "O firmware grava um byte em uma EEPROM no endereço `0x50` e, logo em seguida, tenta gravar outro. A primeira gravação funcionou. Esta é a captura da segunda tentativa.",
  signal: { bus: "i2c", address: 0x50, read: false, bytes: [0x01, 0xa5], nackAt: 0 },
  asks: [
    { label: "Endereço de 7 bits, em hexadecimal", accept: ["0x50"] },
    { label: "O nono bit é ACK ou NACK?", accept: ["NACK", "nak"] },
    { label: "Quantos bytes de dados foram enviados?", accept: ["0", "nenhum", "zero"] },
  ],
  hints: [
    "Marque a leitura na subida do SCL e conte nove pontos em SDA.",
    "No nono pulso, linha em 0 é ACK e linha em 1 é NACK. Veja o que vem depois dele.",
  ],
  explain:
    "O endereço está certo e a memória está viva: ela não responde enquanto grava a página por dentro, o que leva alguns milissegundos. O driver correto repete o endereço até receber ACK, com prazo. Trocar a peça ou o pull-up seria tempo perdido.",
};
```

## Registrador

- `bits`: 8, 16 ou 32. `initial` é o valor de reset do manual de referência, e não zero por hábito.
- `fields`: `high` e `low` como no manual, sem sobreposição. `values` usa o valor do campo como chave: `"0b01"`, `"0x3"` ou `"1"`. Descreva pelo menos o valor certo e o de partida.
- Bit fora de campo também é editável. Com `target` cheio, mexer nele reprova: é assim que se ensina a preservar o que não é seu. Use `mask` só quando o valor dos outros bits não importa mesmo.
- `target` precisa ser diferente de `initial` nos bits da máscara.
- A pessoa trabalha por bit, por campo ou digitando o hexadecimal, e a tela escreve a linha de C que leva do valor inicial ao atual.
- Enunciado diz o comportamento, não os bits: "PA5 como saída", e nunca "ponha 01 nos bits 11 e 10".

### Exemplo 3: ligar o LED sem perder o depurador

```ts
const exemplo3: RegisterExercise = {
  kind: "registrador",
  id: "pa5-saida",
  title: "O LED e o depurador",
  level: "pratica",
  prompt:
    "Configure o pino PA5 do STM32F4 como saída. O registrador já nasce com PA13 e PA14 em função alternativa: são os pinos do depurador, e precisam continuar assim.",
  register: {
    name: "GPIOA->MODER",
    bits: 32,
    initial: 0xa8000000,
    fields: [
      {
        name: "MODER14",
        high: 29,
        low: 28,
        values: { "0b00": "entrada", "0b01": "saída", "0b10": "função alternativa", "0b11": "analógico" },
        text: "Modo de PA14, o SWCLK do depurador.",
      },
      {
        name: "MODER13",
        high: 27,
        low: 26,
        values: { "0b00": "entrada", "0b01": "saída", "0b10": "função alternativa", "0b11": "analógico" },
        text: "Modo de PA13, o SWDIO do depurador.",
      },
      {
        name: "MODER5",
        high: 11,
        low: 10,
        values: { "0b00": "entrada", "0b01": "saída", "0b10": "função alternativa", "0b11": "analógico" },
        text: "Modo de PA5.",
      },
    ],
  },
  target: 0xa8000400,
  hints: [
    "Cada pino ocupa dois bits: o pino N usa os bits 2N+1 e 2N.",
    "Para PA5 são os bits 11 e 10, e saída é 01.",
    "Ligue só o bit 10. O resto fica como nasceu.",
  ],
  explain:
    "Só o bit 10 muda. Escrever `GPIOA->MODER = 0x400` também deixaria PA5 como saída, e desligaria o SWD no mesmo instante: o gravador só entraria de novo com a placa presa em reset. Por isso o código usa `|=` com máscara em vez de `=`.",
};
```

## O que os modelos deixam de fora

Cada laboratório diz o seu limite na tela. Não peça conclusão que dependa disto:

| Laboratório | Fora do modelo |
|---|---|
| Circuito | Resistência da fonte e do pino, temperatura, componente real fora do valor nominal (só o pior caso de tolerância), consumo da entrada do ADC |
| LED | VF que varia com corrente e cor |
| Transistor | VBE e hFE variáveis, tempo de comutação, carga indutiva. Fale do diodo de retorno no texto |
| Pull-up | Pull-ups internos ou de outros módulos em paralelo, resistência do cabo |
| Sinal | Ruído, bordas inclinadas, clock stretching, erro de baud, tempo entre bytes |
| Registrador | Bit só de leitura, bit que se apaga escrevendo 1, ordem de escrita entre registradores, bit travado com o periférico ligado |

## Conferir

```sh
TOPIC=<id-do-tópico> npx vitest run src/content/lessons/hardware.test.ts   # a solução passa
npx vitest run src/engines/electronics/lessons.test.ts                     # o exercício é bom de bancada
```

O segundo cobra peça comercial, meta que faz diferença, ponto de partida que não passa, MOSI e MISO do mesmo tamanho, hexadecimal com `0x` e campos sem sobreposição.

Fontes das contas: NXP UM10204 (pull-up e tempos do I2C), TI SLVA689 (conferência do pull-up), IEC 60063 (séries E), ST RM0383 (registradores do STM32F4), folhas de dados Kingbright WP7113 (LED de 5 mm) e BC337 (TO-92).
