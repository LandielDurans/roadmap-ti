import type { Lesson } from "@/domain/lesson";

// Conferido em: ST RM0383 rev. 4 e datasheet do STM32F411 (Stop e Standby), datasheet do ESP32 v5.3 (consumo por
// modo), ESP-IDF v6.1.1 (sleep_modes.rst e esp_sleep.h), RP2040 Datasheet (SLEEP e DORMANT), Zephyr (System OFF
// nos chips da Nordic), TI TPS7A02 e LM1117 (corrente quiescente) e FreeRTOS (configUSE_TICKLESS_IDLE).
export const lesson: Lesson = {
  topicId: "baixo-consumo-de-energia",
  opening:
    "A planilha prometia quatro anos de bateria. O sensor da câmara fria morreu em cinco semanas. O firmware estava certo: acordava uma vez por hora, mandava a temperatura em 2 segundos e voltava a dormir com 10 µA. Quem gastou o resto, se o processador estava dormindo?",
  goal: "No fim você calcula a corrente média a partir de uma medição, configura o sono de um chip bit a bit, decide o que fazer em cada despertar e escreve um laudo que diz qual peça tirar primeiro.",
  chapters: [
    {
      id: "a-media-e-de-quem-nao-dorme",
      title: "A média é de quem não dorme",
      covers: ["baixo-consumo-de-energia--corrente-media-e-perfil"],
      blocks: [
        {
          k: "texto",
          text: "A bateria não vê picos nem pausas: vê carga saindo. Some, para cada fase, corrente vezes duração, e divida pelo período. O sensor da abertura fica 2 s a 80 mA e o resto da hora a 10 µA. Dá 44 µA de média pela parte acordada e mais 10 pelo sono, 54 no total.",
        },
        {
          k: "texto",
          text: "Repare no que essa conta diz sobre picos. Os 80 mA assustam no osciloscópio e valem menos que uma lâmpada esquecida, porque duram pouco. Para comparar duas coisas de um circuito a bateria, multiplique sempre pelo tempo que cada uma fica ligada em um ciclo inteiro.",
        },
        {
          k: "tabela",
          caption: "O que a planilha esqueceu, medido na placa dormindo",
          head: ["Consumidor", "Corrente", "Fatia da média real"],
          rows: [
            ["Regulador de tensão antigo", "1100 µA", "48%"],
            ["LED de placa ligada", "900 µA", "39%"],
            ["Divisor que mede a bateria", "180 µA", "8%"],
            ["Sensor sem modo de espera", "50 µA", "2%"],
            ["O chip, somando sono e trabalho", "54 µA", "2%"],
          ],
        },
        {
          k: "texto",
          text: "A soma é 2284 µA, e a planilha tinha só a última linha. Um LED de 0,9 mA que fica aceso a hora inteira gasta vinte vezes mais que um rádio de 80 mA que fala por 2 segundos. O que nunca dorme manda na conta. E 1920 mAh úteis divididos por 2,284 mA dão 840 horas, exatamente as cinco semanas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "perfil-medido",
            title: "Do perfil à média",
            level: "pratica",
            prompt:
              "Um medidor gravou o perfil de um ciclo como uma lista de `(t_ms, ua)`: a partir do instante `t_ms`, a corrente passou a ser `ua` microamperes, até o próximo item. O último item só marca o fim do ciclo. Os intervalos não são iguais. Escreva `resume(perfil, limite)`, que devolve uma tupla:\n- a corrente média, em µA;\n- a maior corrente que de fato durou algum tempo;\n- a fração da carga gasta com a corrente acima de `limite`, de 0 a 1.",
            starter: `def resume(perfil, limite):
    correntes = [ua for t, ua in perfil]
    media = sum(correntes) / len(correntes)      # ignora quanto cada uma durou
    return media, max(correntes), 0
`,
            solution: `def resume(perfil, limite):
    total = 0
    alta = 0
    pico = 0
    for (t0, ua), (t1, _) in zip(perfil, perfil[1:]):
        carga = ua * (t1 - t0)
        total += carga
        if t1 > t0:
            pico = max(pico, ua)
        if ua > limite:
            alta += carga
    duracao = perfil[-1][0] - perfil[0][0]
    return total / duracao, pico, alta / total
`,
            tests: [
              {
                name: "o ciclo da planilha: 2 s a 80 mA em uma hora",
                expr: "tuple(round(x, 2) for x in resume([(0, 80000), (2000, 10), (3600000, 0)], 1000))",
                expect: "(54.44, 80000, 0.82)",
                hint: "Cada corrente pesa pelo tempo que durou.",
              },
              {
                name: "a mesma hora na placa de verdade",
                expr: "tuple(round(x, 2) for x in resume([(0, 82230), (2000, 2240), (3600000, 0)], 5000))",
                expect: "(2284.44, 82230, 0.02)",
              },
              {
                name: "intervalos desiguais e começo fora do zero",
                expr: "tuple(round(x, 4) for x in resume([(500, 100), (510, 4000), (515, 100), (600, 100)], 100))",
                expect: "(295.0, 4000, 0.678)",
                hint: "A duração do ciclo é o último instante menos o primeiro.",
              },
              {
                name: "o último item não é consumo",
                expr: "tuple(round(x, 4) for x in resume([(0, 10), (100, 99999)], 1000))",
                expect: "(10.0, 10, 0.0)",
                hint: "Ele só diz quando o ciclo acabou.",
              },
              {
                name: "igual ao limite não está acima dele",
                expr: "round(resume([(0, 50), (10, 100), (20, 0)], 50)[2], 4)",
                expect: "0.6667",
              },
              {
                name: "corrente que não durou nada não é pico",
                expr: "tuple(round(x, 4) for x in resume([(0, 10), (5, 90000), (5, 20), (10, 0)], 1000))",
                expect: "(15.0, 20, 0.0)",
                hint: "Dois itens com o mesmo instante: o primeiro durou zero.",
              },
            ],
            hints: [
              "Ande de par em par: cada item com o seguinte. `zip(perfil, perfil[1:])` faz isso.",
              "Carga é `ua * (t1 - t0)`. Some tudo, e some à parte o que passou do limite.",
            ],
            explain:
              "Na planilha, 82% da carga era do rádio, e valeria a pena mexer nele. Na placa, o rádio responde por 2%. O mesmo programa, com dados de verdade, aponta para outro lugar. É por isso que se mede antes de otimizar.",
          },
        },
      ],
    },
    {
      id: "medir-doze-mil-vezes",
      title: "Medir de 10 µA a 120 mA",
      covers: ["baixo-consumo-de-energia--instrumentos-de-medicao"],
      blocks: [
        {
          k: "texto",
          text: "O multímetro mostra uma média lenta, e nos picos o shunt dele rouba tensão e pode reiniciar a placa. Um shunt de valor único com osciloscópio mostra a forma do pico, mas quem enxerga 120 mA não enxerga 10 µA na mesma escala.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "bits-para-as-duas-pontas",
            title: "Um ADC só para tudo?",
            level: "aquecimento",
            prompt:
              "Você quer medir de 10 µA a 120 mA com um shunt e um ADC, sem trocar de escala, aceitando que um degrau do ADC valha 10 µA. Quantos bits ele precisa ter, no mínimo?",
            answer: 14,
            tolerance: 0,
            unit: "bits",
            hints: [
              "Quantos degraus de 10 µA cabem em 120 mA?",
              "São 12 000 degraus. Qual potência de 2 passa disso?",
            ],
            explain:
              "2¹⁴ são 16 384. E isso ainda é pouco: com um degrau de 10 µA, a corrente de sono é um número que pula entre 0 e 1. Para ler o sono com 1% de erro seriam uns 7 bits a mais, com ruído abaixo de cada degrau. Por isso os medidores de perfil trocam de shunt sozinhos.",
          },
        },
        {
          k: "diagrama",
          caption: "Um ciclo do sensor. A última fase dura 1799 vezes mais que as outras juntas.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "0 s", text: "O timer chama. Clock e memória voltam" },
              { label: "0,3 s", text: "Alimenta o sensor, espera e lê: poucos miliamperes" },
              { label: "1 s", text: "Rádio: os picos mais altos" },
              { label: "2 s", text: "Dorme até completar 1 hora: microamperes" },
            ],
          },
        },
        {
          k: "texto",
          text: "Instrumentos como o Power Profiler Kit II, da Nordic, e o Joulescope trocam de faixa sozinhos e gravam as duas pontas na mesma curva. Sem um deles, faça por partes: o osciloscópio com shunt pequeno para o tempo acordado, e o multímetro em microamperes só depois que a placa dormiu. O osciloscópio também conta a duração, e metade das surpresas está ali.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Comece com a placa vazia",
          text: "Desligue o depurador antes de medir: em muitos chips ele impede o sono profundo ou alimenta a placa pelos pinos. Depois tire uma peça por vez e anote a diferença. É lento e não falha.",
        },
      ],
    },
    {
      id: "quanto-esquecer",
      title: "Quanto você aceita esquecer",
      covers: ["baixo-consumo-de-energia--modos-de-sono-por-fabricante"],
      blocks: [
        {
          k: "texto",
          text: "Cada degrau de sono desliga mais coisas e cobra na volta. Os nomes não se traduzem entre fabricantes. A pergunta que vale para todos é esta: a RAM continua lá, e o programa segue da linha seguinte ou recomeça do reset?",
        },
        {
          k: "tabela",
          caption: "Consumo típico do chip sozinho, a 25 °C, segundo o datasheet",
          head: ["Modo", "Consumo", "Guarda a RAM?", "Ao acordar"],
          rows: [
            [
              "STM32F411, Stop",
              "10 a 114 µA, conforme os bits",
              "Sim",
              "Segue da linha seguinte, com o clock no oscilador interno",
            ],
            ["STM32F411, Standby com RTC", "2,8 µA", "Não", "Reset"],
            ["ESP32, Light-sleep", "0,8 mA", "Sim", "Segue da linha seguinte"],
            [
              "ESP32, Deep-sleep com timer",
              "10 µA",
              "Só a memória do RTC",
              "Reset, com a causa registrada",
            ],
            [
              "RP2040, DORMANT",
              "Veja o datasheet",
              "Sim",
              "Segue, por um pino ou pelo RTC com clock externo",
            ],
            ["nRF52, System OFF", "Veja o datasheet", "Só os blocos que você pedir", "Reset"],
          ],
        },
        {
          k: "texto",
          text: "Repare na primeira linha. O mesmo modo Stop vai de 114 a 10 µA, e quem decide são quatro bits de um registrador. Pelo mesmo datasheet, os 10 µA são típicos: o máximo é 30 a 25 °C e passa de 200 a 85 °C. Um aparelho ao sol não consome o que a bancada mostrou.",
        },
        {
          k: "texto",
          text: "Dormir mais fundo nem sempre compensa. Quem volta pelo reset paga de novo a partida: relógios, bibliotecas, sensor, rede. Se o ciclo é de um segundo, um sono raso com a RAM viva costuma gastar menos. Se é de uma hora, o profundo ganha. A conta é a mesma do capítulo anterior, com a partida contada como uma fase.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "registrador",
            id: "stop-de-verdade",
            title: "De 114 para 10 µA",
            level: "pratica",
            prompt:
              "O firmware do STM32F411 põe o chip em Standby e perde a RAM a cada sono. Ajuste `PWR->CR` para que ele entre em Stop com o menor consumo: regulador de baixa potência em baixa tensão e flash desligada. Não mude a escala de tensão, em `VOS`.",
            register: {
              name: "PWR->CR",
              bits: 32,
              initial: 0x8002,
              fields: [
                {
                  name: "VOS",
                  high: 15,
                  low: 14,
                  values: {
                    "0b01": "escala 3, até 64 MHz",
                    "0b10": "escala 2, até 84 MHz",
                    "0b11": "escala 1, até 100 MHz",
                  },
                  text: "Tensão interna com o chip acordado.",
                },
                {
                  name: "MRLVDS",
                  high: 11,
                  low: 11,
                  values: { "0b0": "normal", "0b1": "baixa tensão" },
                  text: "Tensão do regulador principal durante o Stop.",
                },
                {
                  name: "LPLVDS",
                  high: 10,
                  low: 10,
                  values: { "0b0": "normal", "0b1": "baixa tensão" },
                  text: "Tensão do regulador de baixa potência durante o Stop.",
                },
                {
                  name: "FPDS",
                  high: 9,
                  low: 9,
                  values: { "0b0": "flash em Stop", "0b1": "flash desligada" },
                  text: "O que a flash faz durante o Stop. Desligada, demora mais para voltar.",
                },
                {
                  name: "PDDS",
                  high: 1,
                  low: 1,
                  values: { "0b0": "Stop", "0b1": "Standby" },
                  text: "Em que modo o chip entra no sono profundo.",
                },
                {
                  name: "LPDS",
                  high: 0,
                  low: 0,
                  values: { "0b0": "regulador principal", "0b1": "regulador de baixa potência" },
                  text: "Qual regulador fica ligado durante o Stop.",
                },
              ],
            },
            target: 0x8601,
            mask: 0xc603,
            hints: [
              "Um dos bits que já estão ligados escolhe o modo errado.",
              "Há um bit que escolhe o regulador e outro que baixa a tensão desse mesmo regulador.",
            ],
            explain:
              "Falta a parte da CPU: ligar `SLEEPDEEP` em `SCB->SCR` e executar `__WFI()`. Na volta, o clock é o oscilador interno de 16 MHz. Quem usava a PLL precisa ligá-la de novo, senão a UART sai na velocidade errada, e o primeiro sintoma parece defeito no cabo.",
          },
        },
      ],
    },
    {
      id: "por-que-acordei",
      title: "Por que eu acordei?",
      covers: ["baixo-consumo-de-energia--rtc-e-fontes-de-wakeup"],
      blocks: [
        {
          k: "texto",
          text: "Quem acorda o chip precisa ficar ligado, e por isso a lista é curta: o alarme do RTC, um timer de baixo consumo, um pino, um comparador, uma UART preparada para isso. Alguns ESP32 têm ainda o ULP, um processador minúsculo que lê o sensor e só chama o principal se o valor mudou.",
        },
        {
          k: "texto",
          text: "Nos modos que voltam pelo reset, o `main` começa sempre igual, e você precisa perguntar o que houve. No ESP-IDF, `esp_reset_reason()` diz se foi o sono. `esp_sleep_get_wakeup_causes()` devolve um mapa de bits com todas as fontes. A antiga, `esp_sleep_get_wakeup_cause()`, conta uma só e pode perder a outra; a versão 6.0 a marcou como obsoleta. No 5.5, a nova chegou na 5.5.2: se o compilador não a encontrar, atualize o ESP-IDF. Variáveis com `RTC_DATA_ATTR` atravessam o sono.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Um ciclo com Deep-sleep no ESP32",
          code: `RTC_DATA_ATTR static uint32_t ciclos;

void app_main(void) {
    ciclos++;
    mede_e_guarda();
    esp_sleep_enable_timer_wakeup(3600ULL * 1000000ULL);
    esp_sleep_enable_ext0_wakeup(GPIO_NUM_33, 0);
    esp_deep_sleep_start();
}`,
          notes: [
            {
              from: 1,
              text: "Continua valendo depois do sono. Uma variável comum voltaria a zero.",
            },
            { from: 6, text: "O tempo vai em microssegundos, em 64 bits." },
            {
              from: 7,
              text: "O botão no pino 33, com pull-up externo, acorda quando o nível é 0.",
            },
            {
              from: 8,
              text: "Esta função não retorna. O próximo despertar começa no topo do `app_main`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "depois-do-sono",
            title: "Ligou agora ou só acordou?",
            level: "pratica",
            prompt:
              "`Retido` fica na RAM que sobrevive ao sono. Quando a placa é ligada, essa memória tem lixo. Escreva:\n- `acorda(do_sono, causas, r)`: se não veio do sono, ou se `r->selo` não é `SELO`, zera tudo, grava o selo e devolve `LIGOU`. Senão, soma 1 em `r->ciclos` e devolve `BOTAO` se esse bit está em `causas`, mesmo junto com o timer; `ROTINA` se só o timer; `ESTRANHO` nos outros casos.\n- `guarda(r, leitura)`: põe a leitura no fim da lista e devolve `true` quando há 6, hora de transmitir. Se já havia 6, porque o envio falhou, joga fora a mais antiga, empurra as outras e guarda a nova.",
            setup: `#include <stdbool.h>
#include <stdint.h>
#include <string.h>
#define SELO 0x50C0CAFEu
#define CAUSA_TIMER (1u << 0)
#define CAUSA_BOTAO (1u << 1)
typedef enum { LIGOU, ROTINA, BOTAO, ESTRANHO } Partida;
typedef struct { uint32_t selo; uint32_t ciclos; int16_t leituras[6]; uint8_t n; } Retido;
static Retido t_r;
static void t_lixo(void) { memset(&t_r, 0xA5, sizeof t_r); }
static void t_bom(void) { memset(&t_r, 0, sizeof t_r); t_r.selo = SELO; t_r.ciclos = 41; }
`,
            starter: `/* Já existem: SELO, CAUSA_TIMER (bit 0), CAUSA_BOTAO (bit 1),
   Partida { LIGOU, ROTINA, BOTAO, ESTRANHO } e
   Retido { uint32_t selo; uint32_t ciclos; int16_t leituras[6]; uint8_t n; } */

Partida acorda(bool do_sono, uint32_t causas, Retido *r) {
    r->ciclos++;
    return causas == CAUSA_BOTAO ? BOTAO : ROTINA;
}

bool guarda(Retido *r, int16_t leitura) {
    r->leituras[r->n++] = leitura;
    return true;                      // transmite sempre
}
`,
            solution: `Partida acorda(bool do_sono, uint32_t causas, Retido *r) {
    if (!do_sono || r->selo != SELO) {
        memset(r, 0, sizeof *r);
        r->selo = SELO;
        return LIGOU;
    }
    r->ciclos++;
    if (causas & CAUSA_BOTAO) {
        return BOTAO;
    }
    return causas == CAUSA_TIMER ? ROTINA : ESTRANHO;
}

bool guarda(Retido *r, int16_t leitura) {
    if (r->n >= 6) {
        memmove(r->leituras, r->leituras + 1, 5 * sizeof r->leituras[0]);
        r->n = 5;
    }
    r->leituras[r->n] = leitura;
    r->n++;
    return r->n == 6;
}
`,
            tests: [
              {
                name: "placa recém-ligada: limpa o lixo",
                expr: "({ t_lixo(); Partida p = acorda(false, 0, &t_r); p == LIGOU && t_r.selo == SELO && t_r.ciclos == 0 && t_r.n == 0 && t_r.leituras[0] == 0 && t_r.leituras[5] == 0; })",
                expect: "1",
              },
              {
                name: "veio do sono, e a memória não sobreviveu",
                expr: "({ t_lixo(); Partida p = acorda(true, CAUSA_TIMER, &t_r); p == LIGOU && t_r.ciclos == 0 && t_r.n == 0; })",
                expect: "1",
                hint: "O selo existe para esse caso.",
              },
              {
                name: "reset sem sono apaga o que estava guardado",
                expr: "({ t_bom(); Partida p = acorda(false, CAUSA_TIMER, &t_r); p * 100 + t_r.ciclos; })",
                expect: "0",
              },
              {
                name: "timer é rotina, e o ciclo é contado",
                expr: "({ t_bom(); Partida p = acorda(true, CAUSA_TIMER, &t_r); p * 100 + t_r.ciclos; })",
                expect: "142",
              },
              {
                name: "botão e timer juntos: o botão ganha",
                expr: "({ t_bom(); int a = acorda(true, CAUSA_BOTAO | CAUSA_TIMER, &t_r); a * 10 + acorda(true, CAUSA_BOTAO, &t_r); })",
                expect: "22",
                hint: "`causas` é um mapa de bits. Teste com `&`, e não com `==`.",
              },
              {
                name: "causa que ninguém configurou",
                expr: "({ t_bom(); int a = acorda(true, 1u << 5, &t_r); a = a * 10 + acorda(true, 0, &t_r); a * 10 + acorda(true, CAUSA_TIMER | 1u << 5, &t_r); })",
                expect: "333",
                hint: "O último caso é o timer junto com um bit desconhecido: já não é só o timer.",
              },
              {
                name: "transmite só na sexta leitura",
                expr: "({ t_bom(); int s = 0; for (int i = 1; i <= 6; i++) s = s * 10 + guarda(&t_r, (int16_t)i); s * 10 + t_r.n; })",
                expect: "16",
                hint: "As cinco primeiras devolvem `false`.",
              },
              {
                name: "envio falhou: a sétima empurra a primeira",
                expr: "({ t_bom(); for (int i = 1; i <= 6; i++) guarda(&t_r, (int16_t)i); bool v = guarda(&t_r, 7); int s = 0; for (int i = 0; i < 6; i++) s = s * 10 + t_r.leituras[i]; v && t_r.n == 6 ? s : -1; })",
                expect: "234567",
              },
              {
                name: "não escreve fora da lista",
                expr: "({ t_bom(); for (int i = 0; i < 40; i++) guarda(&t_r, -5); t_r.selo == SELO && t_r.ciclos == 41 && t_r.n == 6; })",
                expect: "1",
              },
            ],
            hints: [
              "Em `acorda`, resolva primeiro o caso em que nada do que está em `r` vale.",
              "Depois: some o ciclo, teste o bit do botão com `&` e só então o timer.",
              "Em `guarda`, se `n` já é 6, desloque com `memmove` e ponha `n` em 5. O resto é igual para os dois casos.",
            ],
            explain:
              "A segunda função já é estratégia. Ligar o rádio custa caro, e o custo quase não muda se ele leva uma leitura ou seis. E o caso estranho merece um registro no log: pino flutuando que acorda o chip de madrugada aparece assim, muito antes de aparecer na bateria.",
          },
        },
      ],
    },
    {
      id: "os-que-ficam-acesos",
      title: "Os que ficam acesos",
      covers: ["baixo-consumo-de-energia--consumos-parasitas"],
      blocks: [
        {
          k: "lista",
          items: [
            "Regulador: gasta mesmo sem carga, a corrente quiescente. O LM1117, comum em placas baratas, gasta 5 mA típicos; o TPS7A02, também da TI, 25 nA.",
            "Divisor de medir a bateria: ligado direto, conduz o dia todo. Ponha um transistor que só o liga na hora da medida.",
            "Pull-up com a linha em 0: a corrente atravessa o resistor enquanto durar o nível. Um sensor que descansa com a saída em 0 faz isso a noite inteira.",
            "Entrada flutuando: a tensão fica no meio e o circuito de entrada conduz. Em modo analógico, ele se desliga.",
            "Sensores e memórias sem comando de espera. Corte a alimentação deles com um pino ou um transistor e solte as linhas de dados, senão eles se alimentam por elas.",
            "O detector de brown-out e o LED de placa ligada.",
          ],
        },
        {
          k: "texto",
          text: "O divisor da bateria mostra bem o cuidado na volta. Aumentar os resistores para megaohms corta a corrente e estraga a leitura, porque o ADC não consegue carregar o capacitor de entrada por eles. Com um transistor, a ordem é ligar, esperar a tensão assentar, ler e desligar. Alguns milissegundos por hora, em vez da hora inteira.",
        },
        {
          k: "texto",
          text: "Os pinos têm a mesma lógica. Antes de dormir, percorra a lista de todos eles, inclusive os que não foram usados, e decida um a um: que nível cada um mantém e quem está do outro lado do fio. Um 3,3 V de saída contra um pull-down externo é uma corrente que ninguém pediu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "chave-fechada",
            title: "O sensor da porta",
            level: "pratica",
            prompt:
              "Um contato magnético liga o pino ao GND enquanto a porta está fechada, e o pull-up é de 10 kΩ para 3,3 V. A porta da câmara fria fica fechada 90% do tempo. Quantos microamperes, em média, esse pull-up gasta?",
            answer: 297,
            tolerance: 1,
            unit: "µA",
            hints: [
              "Com o contato fechado, os 3,3 V inteiros ficam no resistor.",
              "São 330 µA durante 90% do tempo.",
            ],
            explain:
              "São 297 µA: mais que cinco vezes a planilha inteira. Um pull-up de 1 MΩ leva a 3 µA, com um capacitor pequeno contra ruído. Outra saída é um contato que fique aberto com a porta fechada. Ou ligar o pull-up só na hora de ler, se ninguém precisa acordar por ele.",
          },
        },
      ],
    },
    {
      id: "correr-para-dormir",
      title: "Correr para dormir",
      covers: ["baixo-consumo-de-energia--estrategias-de-firmware"],
      blocks: [
        {
          k: "texto",
          text: "Com os parasitas fora, o tempo acordado volta a importar. Baixar o clock parece economia, e muitas vezes não é: uma parte da corrente não depende da frequência, e a tarefa demora mais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "rapido-ou-devagar",
            title: "Oito milhões de ciclos",
            level: "pratica",
            prompt:
              "O chip gasta 2 mA fixos e mais 0,1 mA por MHz. A tarefa leva 8 milhões de ciclos, e o resto do segundo ele dorme. Calcule e escreva as duas linhas.",
            lang: "python",
            code: `def carga_uc(mhz):
    segundos = 8 / mhz
    acordado_ma = 2 + 0.1 * mhz
    return round(acordado_ma * segundos * 1000)      # em microcoulombs


for mhz in (80, 10):
    print(mhz, carga_uc(mhz))`,
            accept: ["80 1000\n10 2400"],
            hints: [
              "A 80 MHz a tarefa leva 0,1 s, com 10 mA.",
              "A 10 MHz leva 0,8 s, com 3 mA. Carga é corrente vezes tempo.",
            ],
            explain:
              "Rápido gastou menos da metade, porque os 2 mA fixos foram pagos por menos tempo. A conta muda se a tarefa espera em vez de calcular: esperar o sensor a 80 MHz é jogar corrente fora. Nessa hora, durma e deixe um pino ou um timer chamar.",
          },
        },
        {
          k: "texto",
          text: "Agrupar rende mais ainda. Um envio por rádio tem uma parte fixa, de ligar, sincronizar e esperar a confirmação, e uma parte pequena, os seus bytes. Se a fixa custa 55 mA.s e cada leitura custa 1, mandar seis de uma vez sai por 61, contra 336 em seis envios. O preço é a notícia velha: um alarme de temperatura não espera a sexta leitura.",
        },
        {
          k: "texto",
          text: "Desligue também o clock de cada periférico que terminou, e ponha os pinos sem uso em modo analógico. E olhe o RTOS. O tick de 1 ms acorda a CPU mil vezes por segundo para nada. No FreeRTOS, `configUSE_TICKLESS_IDLE` em 1 deixa o sistema dormir até a próxima tarefa, onde o porte suporta. No Zephyr, a gerência de energia escolhe o modo pelo tempo livre.",
        },
      ],
    },
    {
      id: "a-bateria-tambem-gasta",
      title: "A bateria também se gasta sozinha",
      covers: [
        "baixo-consumo-de-energia--calculo-de-autonomia",
        "baixo-consumo-de-energia--seguranca-de-baterias",
      ],
      blocks: [
        {
          k: "texto",
          text: "O número da etiqueta vale em um ensaio lento e morno. O seu circuito para em alguma tensão de corte com carga sobrando, o frio reduz o que sai, e um pico do rádio afunda a tensão antes da hora. Por isso se trabalha com a capacidade útil: aqui, 1920 dos 2400 mAh. Autonomia é capacidade útil dividida pela corrente média, e a média inclui a autodescarga.",
        },
        {
          k: "texto",
          text: "Desconfie de resultado grande. Se a conta dá doze anos, quem decide já não é o seu firmware: são a idade da célula, a fuga dos capacitores e a temperatura do lugar. Escreva a faixa, e não um número só: o caso bom com os valores típicos, o ruim com os máximos do datasheet na temperatura de uso. E projete a troca. Um aparelho que mede a própria bateria e avisa com um mês de antecedência vale mais que uma promessa de seis anos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "autodescarga-em-microamperes",
            title: "Quanto vale não fazer nada",
            level: "pratica",
            prompt:
              "Uma bateria recarregável de 2400 mAh perde 3% da capacidade por mês, parada na gaveta. Isso equivale a uma corrente contínua de quantos microamperes? Use um mês de 720 horas.",
            answer: 100,
            tolerance: 1,
            unit: "µA",
            hints: ["3% de 2400 mAh somem em 720 horas.", "72 mAh / 720 h, em microamperes."],
            explain:
              "São 100 µA, quase o dobro do que o firmware gastaria. Com essa química, baixar o sono de 10 para 5 µA não muda nada. A saída é outra: uma célula primária, de autodescarga muito menor, ou um painel que reponha a perda. Confira o número no datasheet da sua bateria, porque ele varia com a química e cresce com o calor.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Lítio não perdoa",
          text: "Use célula com proteção contra curto, sobrecarga e descarga profunda, e um carregador feito para aquela química, dentro da faixa de temperatura do datasheet. Não perfure, não aqueça, não solde direto na célula e não recarregue uma primária. Se ela inchou ou esquentou sozinha, pare de usar, deixe longe do que queima e leve a um ponto de coleta.",
        },
        {
          k: "texto",
          text: "O firmware também participa dessa segurança. Abaixo da tensão mínima da célula, ele para de transmitir, desliga o que puder e dorme de vez, em vez de reiniciar em laço até esvaziá-la. A proteção do pack é a última barreira, e não a primeira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "pico-que-reinicia",
            title: "Só reinicia no frio",
            level: "pratica",
            prompt:
              "O sensor refeito funciona meses na bancada. Na câmara a -20 °C, ele reinicia toda vez que o rádio transmite, com a bateria ainda pela metade. Qual é a causa mais provável?",
            options: [
              {
                text: "A resistência interna sobe no frio, e o pico derruba a tensão",
                correct: true,
                feedback:
                  "A carga está lá e não consegue sair depressa. Um capacitor de baixa fuga ao lado do rádio entrega o pico, e a bateria o repõe devagar.",
              },
              {
                text: "A autodescarga aumenta no frio, e a bateria já está vazia",
                correct: false,
                feedback:
                  "O frio diminui a autodescarga. E uma bateria vazia não aguentaria o resto do ciclo.",
              },
              {
                text: "O consumo do sono cresce no frio e esgota a célula à noite",
                correct: false,
                feedback:
                  "A corrente de sono de um chip costuma crescer no calor, e não no frio. O reset também acontece só na transmissão.",
              },
              {
                text: "O cristal do RTC para de oscilar, e o chip perde a hora de acordar",
                correct: false,
                feedback:
                  "Então ele deixaria de acordar. Aqui ele acorda, transmite e só aí reinicia.",
              },
            ],
            hints: [
              "O que há de diferente no instante da transmissão?",
              "Pense na bateria como uma fonte com um resistor em série.",
            ],
            explain:
              "Meça a tensão da bateria durante o pico, e não em repouso: é essa a leitura que diz quanto falta para o fim. E registre a causa do reset. Brown-out no log, sempre na mesma etapa, resolve em um minuto o que parece um defeito aleatório.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "laudo-da-camara-fria",
    title: "O laudo da câmara fria",
    level: "desafio",
    prompt:
      "A segunda versão da placa trocou o regulador e tirou o LED. Você mediu um ciclo de 1 hora e escreve o laudo. Em cada lacuna vai um número inteiro, sem a unidade, ou uma palavra.\n- `mA.s` é corrente vezes tempo: 1 mA durante 1 s.\n- Na média, some a parte acordada e a parte dormindo.\n- Para os dias, arredonde para baixo.\n- Nas perguntas de escolha, copie uma das palavras entre parênteses.",
    lang: "texto",
    template: `MEDIDO, UMA VEZ POR HORA
partida      40 mA por 0,5 s
medida       10 mA por 1 s
rádio       120 mA por 0,5 s

MEDIDO, DORMINDO
chip         10 uA
divisor      36 uA
regulador     1 uA

LAUDO
Carga acordado, por ciclo:                {{1}} mA.s
Média da parte acordada:                  {{2}} uA
Média total:                              {{3}} uA
Autonomia com 1920 mAh úteis:             {{4}} dias
Primeira peça a mudar
  (chip, divisor, regulador, rádio):      {{5}}
Média total com ela desligada no sono:    {{6}} uA
Depois disso, quem manda na conta
  (acordado, dormindo):                   {{7}}
E a próxima fase a encurtar ou agrupar
  (partida, medida, rádio):               {{8}}`,
    blanks: [
      { accept: ["90"] },
      { accept: ["25"] },
      { accept: ["72"] },
      { accept: ["1111", "1.111", "1 111"] },
      { accept: ["divisor", "o divisor"], ignoreCase: true },
      { accept: ["36"] },
      { accept: ["acordado"], ignoreCase: true },
      { accept: ["rádio", "radio", "o rádio"], ignoreCase: true },
    ],
    hints: [
      "Some corrente vezes tempo das três fases. Depois divida pelos 3600 s do ciclo e passe para microamperes.",
      "Dormindo são 47 µA. As horas são 1920 mAh divididos pela média em mA; divida por 24 para ter os dias.",
      "Sem o divisor sobram 11 µA dormindo. Compare com a parte acordada, e olhe qual fase tem mais `mA.s`.",
    ],
    explain:
      "São 20 + 10 + 60 = 90 mA.s, 25 µA de média, e 72 µA no total: 1111 dias, uns três anos. Com o divisor desligado no sono, a média cai para 36 µA, e a conta passa de seis anos. A partir daí o sono já não é o problema, e quem merece trabalho é o rádio: transmitir seis leituras de cada vez vale mais que caçar mais 1 µA. No papel. Seis anos dependem também da autodescarga e do frio, e o laudo honesto diz isso ao lado do número.",
  },
  recap: [
    "Corrente média é carga por ciclo dividida pelo período. O que fica ligado o tempo todo costuma ganhar.",
    "Meça a placa inteira dormindo, sem depurador, e tire uma peça por vez.",
    "Ao escolher o sono, pergunte o que ele guarda, quem o acorda e se o programa recomeça do reset.",
    "No despertar, confira a causa e o selo antes de acreditar na memória.",
    "Faça a tarefa depressa e durma; na espera, durma também. Agrupe o que usa o rádio.",
    "Autonomia sai da capacidade útil, com autodescarga e temperatura na conta.",
  ],
};
