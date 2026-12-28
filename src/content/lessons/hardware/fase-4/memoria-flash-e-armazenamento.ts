import type { Lesson } from "@/domain/lesson";

// Conferido em: ST RM0383 rev. 4 (sequências de apagar e programar, CPU parada), datasheets do STM32F411 e do
// STM32G071 (setores, páginas, tempos e ciclos), ST AN4894 (EEPROM emulada), ESP-IDF v6.1.1 (NVS, wear levelling,
// partition tables, SPI flash concurrency, file system considerations, sdmmc), Zephyr (NVS e ZMS), README e DESIGN
// do littlefs, documentação do UBIFS no kernel Linux e datasheet do MSP430FR5969 (ciclos de FRAM).
export const lesson: Lesson = {
  topicId: "memoria-flash-e-armazenamento",
  opening:
    "Toda segunda voltam alguns medidores com a configuração de fábrica. O cliente jura que ninguém mexeu. A planilha mostra o padrão: só acontece nas lojas que desligam o disjuntor à noite. O medidor salva os ajustes a cada 5 minutos, e às vezes a luz acaba no meio.",
  goal: "No fim você grava em flash respeitando o apagamento, distribui o desgaste, monta uma tabela de partições e escreve um salvamento que sobrevive a um corte de energia em qualquer ponto.",
  chapters: [
    {
      id: "so-sabe-escrever-zero",
      title: "Ela só sabe escrever zero",
      covers: ["memoria-flash-e-armazenamento--nor-nand-e-organizacao"],
      blocks: [
        {
          k: "texto",
          text: "Flash apagada é toda 1: cada byte vale `0xFF`. Programar baixa bits de 1 para 0. Para levar um único bit de volta a 1 é preciso apagar, e o apagamento pega um bloco inteiro. Grave `0x3C` por cima de `0x5A`, sem apagar, e você lê `0x18`: só sobra o 1 que estava nos dois.",
        },
        {
          k: "texto",
          text: "O tamanho desse bloco muda tudo. No STM32G071 a página tem 2 KB, e a escrita mínima é de 64 bits, com correção de erro junto: cada palavra se grava uma vez por apagamento. No STM32F411 os setores têm 16, 64 ou 128 KB, e a escrita pode ser byte a byte. Para trocar um byte ali, o jeito ingênuo apaga 16 KB. Abra o datasheet antes de desenhar o formato.",
        },
        {
          k: "texto",
          text: "A flash interna é NOR e guarda o programa. Quando falta espaço, entra um chip externo: NOR por SPI ou QSPI, que usa quatro linhas de dados, até alguns megabytes; daí para cima, NAND, quase sempre atrás de um controlador. Por dentro da NAND se grava por página e se apaga por bloco de muitas páginas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-memoria",
            title: "Cinco memórias, cinco papéis",
            level: "aquecimento",
            prompt: "Ligue cada memória ao que mais pesa na hora de escolher.",
            pairs: [
              {
                left: "NOR externa por SPI",
                right: "Leitura em qualquer endereço, e o código roda direto dela",
              },
              { left: "NAND crua", right: "Muito espaço, com blocos ruins e ECC por sua conta" },
              {
                left: "eMMC",
                right: "O mesmo tipo de célula, com um controlador que esconde os defeitos",
              },
              {
                left: "EEPROM serial",
                right: "Troca poucos bytes sem apagar um setor, e aguenta milhões de vezes",
              },
              { left: "FRAM", right: "Grava na velocidade da RAM e praticamente não se desgasta" },
            ],
            hints: [
              "Duas delas são o mesmo silício. Uma vem com quem cuide dele.",
              "O chip de flash ao lado de um ESP32 guarda o programa em execução.",
            ],
            explain:
              "FRAM parece ganhar sempre, e perde em capacidade e custo por byte. Ela brilha no contador que muda toda hora. Para imagens de firmware e arquivos, a NOR ou a eMMC fazem mais sentido.",
          },
        },
      ],
    },
    {
      id: "a-conta-do-desgaste",
      title: "A conta do desgaste",
      covers: ["memoria-flash-e-armazenamento--ciclos-e-retencao"],
      blocks: [
        {
          k: "tabela",
          caption: "Ciclos garantidos, segundo cada fabricante",
          head: ["Memória", "Ciclos", "Condição"],
          rows: [
            ["Flash do STM32F411 e do STM32G071", "10 mil", "Por setor ou página, até 105 °C"],
            ["NOR externa comum", "100 mil", "Por setor, valor típico citado no ESP-IDF"],
            ["EEPROM serial da ST", "4 milhões", "A 25 °C. Cai para 1,2 milhão a 85 °C"],
            ["FRAM do MSP430FR5969", "10¹⁵", "Leituras contam junto"],
          ],
        },
        {
          k: "texto",
          text: "O que gasta é apagar. O medidor salva 288 vezes por dia e apaga a página toda vez: 10 mil ciclos acabam em 35 dias. E o fim não é um erro bonito. O bloco começa a falhar às vezes, e a retenção encurta. No datasheet do STM32F411, um dado dura 30 anos a 85 °C depois de mil ciclos. Depois de dez mil, são 20 anos, e a 55 °C.",
        },
        {
          k: "texto",
          text: "Na NAND, blocos ruins já vêm de fábrica e outros surgem com o uso. Um código de correção, o ECC, conserta alguns bits por página, e o programa abandona o bloco quando os erros crescem. Isso é trabalho para um driver pronto. O seu trabalho é a conta: quantos bytes, de quanto em quanto tempo, por quantos anos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "vida-com-log",
            title: "De 35 dias para quanto?",
            level: "pratica",
            prompt:
              "Em vez de apagar a cada vez, o medidor grava registros de 16 bytes em sequência em duas páginas de 2 KB, e só apaga uma página quando precisa do lugar dela. São 288 registros por dia e 10 mil ciclos por página. Quantos anos até o limite? Arredonde para o inteiro mais próximo.",
            answer: 24,
            tolerance: 0.5,
            unit: "anos",
            hints: [
              "Quantos registros cabem em uma página? Cada apagamento paga por todos eles.",
              "São 128 por página, duas páginas, 10 mil vezes cada. Divida por 288 e por 365.",
            ],
            explain:
              "2 048 / 16 = 128 registros por apagamento. 128 × 2 × 10 000 = 2,56 milhões de gravações, ou 8 889 dias. O mesmo chip, os mesmos ciclos, 256 vezes mais vida. E ainda falta a melhoria mais barata: não gravar quando nada mudou.",
          },
        },
      ],
    },
    {
      id: "gravar-na-propria-casa",
      title: "Gravar na memória de onde você executa",
      covers: ["memoria-flash-e-armazenamento--escrita-na-flash-interna"],
      blocks: [
        {
          k: "texto",
          text: "Em chips com um só banco, o programa mora na memória que está sendo gravada. No STM32F411, ler a flash durante uma operação trava o barramento até ela terminar, e apagar um setor de 128 KB leva de 1 a 2 segundos com escrita de 32 bits. Nesse tempo, nada que venha da flash roda: nem interrupção, nem quem alimenta o watchdog.",
        },
        {
          k: "texto",
          text: "Por isso a gravação entra no projeto de tempo do firmware. Escolha a hora: nunca com o motor girando ou no meio de um quadro recebido. Avise as outras tarefas, confira se o watchdog aguenta o pior caso do datasheet, e não o típico, e apague com antecedência, para que salvar seja só programar. Chips com dois bancos executam de um enquanto gravam no outro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "apagar-e-programar",
            title: "A sequência do manual",
            level: "pratica",
            prompt:
              "Ponha em ordem a troca do conteúdo de um setor no STM32F411, do começo ao fim. A flash começa trancada e parada.",
            items: [
              "Escrever as duas chaves em `FLASH_KEYR`",
              "Ligar `SER`, escolher o setor em `SNB` e ligar `STRT`",
              "Esperar `BSY` cair: o setor virou tudo `0xFF`",
              "Desligar `SER`, ligar `PG` e escrever os dados no endereço",
              "Esperar `BSY` cair de novo e ler de volta para comparar",
              "Desligar `PG` e trancar com `LOCK`",
            ],
            hints: [
              "O registrador de controle ignora você até ser destrancado.",
              "Sem apagar antes, os dados novos se misturam com os velhos.",
            ],
            explain:
              "As chaves existem para que um ponteiro perdido não apague o seu programa. Trancar no fim tem o mesmo motivo. E a leitura de volta é o que descobre um setor no fim da vida, porque os bits de erro do registrador falam da sequência, e não do dado. Se o cache de dados está ligado, desligue-o e limpe-o antes de reler, senão a resposta pode vir dele.",
          },
        },
        {
          k: "texto",
          text: "No ESP32 a flash é externa e lida por um cache. Durante uma gravação o cache é desligado: as tarefas param, e só rodam interrupções registradas com `ESP_INTR_FLAG_IRAM`. Tudo o que elas tocam precisa estar na RAM interna, e é isso que `IRAM_ATTR` faz com uma função.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "isr-fora-da-ram",
            title: "Só quebra quando salva",
            level: "pratica",
            prompt:
              "O contador de pulsos funciona há semanas na bancada. No campo, às vezes ele reinicia com `Cache error`, sempre enquanto o medidor salva a configuração. Em qual linha falta o `IRAM_ATTR`?",
            lang: "c",
            code: `static volatile uint32_t pulsos;
static volatile bool meta;

bool bateu_meta(uint32_t n) {
    return n % 1000 == 0;
}

static void IRAM_ATTR ao_pulsar(void *arg) {
    pulsos++;
    if (bateu_meta(pulsos)) {
        meta = true;
    }
}

void app_main(void) {
    gpio_install_isr_service(ESP_INTR_FLAG_IRAM);
    gpio_isr_handler_add(GPIO_NUM_4, ao_pulsar, NULL);
}`,
            lines: [4],
            hints: [
              "A rotina de interrupção já está na RAM. E quem ela chama?",
              "`app_main` roda como tarefa: durante a gravação, ela só espera.",
            ],
            explain:
              "`bateu_meta` ficou na flash. O defeito aparece só quando um pulso cai dentro da janela de gravação, e some se o compilador embutir a função na rotina. Constantes têm o mesmo problema: tabela e texto usados ali pedem `DRAM_ATTR`.",
          },
        },
      ],
    },
    {
      id: "andar-pela-memoria",
      title: "Andar pela memória",
      covers: ["memoria-flash-e-armazenamento--wear-leveling"],
      blocks: [
        {
          k: "texto",
          text: "A saída para o desgaste é escrever sempre no próximo espaço livre, como um diário. O valor que vale é o último. Quando o espaço acaba, a coleta de lixo copia o que ainda vale para um bloco apagado e limpa o antigo. Espalhar só o que muda é nivelamento dinâmico. O estático também move, de vez em quando, os dados parados, para que os blocos deles entrem no rodízio.",
        },
        {
          k: "texto",
          text: "O FAT não faz isso: a tabela dele mora sempre nos mesmos setores, e cada arquivo gravado passa por ali. Em flash crua, esses setores morrem primeiro. No ESP-IDF, a camada `wear_levelling` entra no meio e gira os setores. Com setores de 512 bytes há dois modos. No rápido, um corte pode perder 4096 bytes. O seguro grava uma cópia antes. Confira qual está no `sdkconfig`, o arquivo de configuração do projeto.",
        },
        {
          k: "texto",
          text: "Todo rodízio cobra um pedágio. Se quase tudo no bloco ainda vale, a coleta copia muito para liberar pouco, e cada byte seu vira vários na flash. Por isso um log precisa de folga: pelo menos um bloco sempre vazio, e dados vivos bem abaixo do total. Partição apertada gasta depressa e fica lenta de repente, no dia em que a limpeza precisa rodar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "c",
            id: "diario-de-um-setor",
            title: "Um diário de oito linhas",
            level: "pratica",
            prompt:
              "Aqui a flash é simulada: um setor de 8 palavras de 32 bits, em que `grava(i, v)` só baixa bits e `apaga()` limpa tudo. Palavra apagada vale `VAZIO`. Depois de um reset, só sobra o que está no setor: procure nele a cada chamada. Escreva:\n- `ultimo(padrao)`: o valor gravado por último, ou `padrao` se o setor está vazio;\n- `salva(v)`: grava na próxima posição livre e devolve `true`. Se `v` já é o último, não toca na flash. Se o setor encheu, apaga e recomeça na posição 0. `VAZIO` não pode ser guardado: devolve `false`.",
            setup: `#include <stdbool.h>
#include <stdint.h>
#include <string.h>
#define N 8
#define VAZIO 0xFFFFFFFFu
static uint32_t t_f[N];
static int t_apagou, t_gravou;
static uint32_t le(int i) { return t_f[i]; }
static void grava(int i, uint32_t v) { t_f[i] &= v; t_gravou++; }
static void apaga(void) { memset(t_f, 0xFF, sizeof t_f); t_apagou++; }
static void t_zera(void) { memset(t_f, 0xFF, sizeof t_f); t_apagou = 0; t_gravou = 0; }
`,
            starter: `/* Já existem: N (8), VAZIO (0xFFFFFFFF), uint32_t le(int i),
   void grava(int i, uint32_t v) e void apaga(void) */

uint32_t ultimo(uint32_t padrao) {
    return le(0);
}

bool salva(uint32_t v) {
    apaga();                 // um ciclo de vida por gravação
    grava(0, v);
    return true;
}
`,
            solution: `static int usadas(void) {
    int i = 0;
    while (i < N && le(i) != VAZIO) {
        i++;
    }
    return i;
}

uint32_t ultimo(uint32_t padrao) {
    int n = usadas();
    return n == 0 ? padrao : le(n - 1);
}

bool salva(uint32_t v) {
    if (v == VAZIO) {
        return false;
    }
    int n = usadas();
    if (n > 0 && le(n - 1) == v) {
        return true;
    }
    if (n == N) {
        apaga();
        n = 0;
    }
    grava(n, v);
    return true;
}
`,
            tests: [
              {
                name: "setor novo devolve o padrão",
                expr: "({ t_zera(); ultimo(77); })",
                expect: "77",
              },
              {
                name: "o último vence, mesmo sendo menor",
                expr: "({ t_zera(); salva(900); salva(15); salva(300); salva(42); (int)ultimo(1); })",
                expect: "42",
              },
              {
                name: "quatro valores, nenhum apagamento",
                expr: "({ t_zera(); salva(900); salva(15); salva(300); salva(42); t_apagou * 10 + t_gravou; })",
                expect: "4",
                hint: "Ande para a próxima palavra que ainda vale `VAZIO`.",
              },
              {
                name: "valor repetido não gasta nada",
                expr: "({ t_zera(); bool a = salva(5); bool b = salva(5); a && b ? t_gravou : -1; })",
                expect: "1",
              },
              {
                name: "voltar a um valor antigo é uma mudança",
                expr: "({ t_zera(); salva(5); salva(6); salva(5); (int)ultimo(0) * 10 + t_gravou; })",
                expect: "53",
                hint: "Compare só com o último, e não com o setor inteiro.",
              },
              {
                name: "zero é um valor como outro",
                expr: "({ t_zera(); salva(8); salva(0); (int)ultimo(9); })",
                expect: "0",
                hint: "Livre é `VAZIO`, e não 0.",
              },
              {
                name: "cheio e sem mudança: não apaga",
                expr: "({ t_zera(); for (int i = 1; i <= 8; i++) salva(i); salva(8); t_apagou * 10 + (int)ultimo(0); })",
                expect: "8",
              },
              {
                name: "mil mudanças custam 124 apagamentos",
                expr: "({ t_zera(); int ok = 1; for (int i = 1; i <= 1000; i++) ok = ok && salva(i) && ultimo(0) == (uint32_t)i; ok ? t_apagou : -1; })",
                expect: "124",
                hint: "Um apagamento paga por oito gravações.",
              },
              {
                name: "`VAZIO` é recusado sem mexer na flash",
                expr: "({ t_zera(); salva(3); bool r = salva(VAZIO); !r && t_apagou == 0 && t_gravou == 1 && ultimo(0) == 3; })",
                expect: "1",
              },
              {
                name: "depois de um reset, continua de onde o setor parou",
                expr: "({ t_zera(); t_f[0] = 5; t_f[1] = 9; int a = (int)ultimo(0); salva(4); a * 1000 + (int)ultimo(0) * 100 + (int)t_f[2] * 10 + t_apagou; })",
                expect: "9440",
                hint: "O setor já tem 5 e 9 quando o programa começa. Uma variável com a posição voltaria a zero.",
              },
            ],
            hints: [
              "Uma função que conta as posições usadas serve às duas: a última ocupada e a primeira livre são vizinhas.",
              "Em `salva`, a ordem importa: recuse `VAZIO`, compare com o último e só então veja se encheu.",
            ],
            explain:
              "São oito vezes menos ciclos com o mesmo setor. E sobrou um buraco: entre `apaga()` e `grava(0, v)` não existe nenhuma cópia do valor. Se a luz acabar ali, o medidor volta com a configuração de fábrica. É exatamente o defeito das segundas-feiras.",
          },
        },
      ],
    },
    {
      id: "guardar-por-nome",
      title: "Guardar por nome",
      covers: ["memoria-flash-e-armazenamento--nvs-e-eeprom-emulada"],
      blocks: [
        {
          k: "texto",
          text: "Comece pelo dado, e a ferramenta aparece. Ajustes pequenos com nome pedem chave e valor. Um histórico que cresce pede arquivo. Um contador que muda a cada segundo pede FRAM, ou RAM com gravação só na queda. Imagem de firmware pede partição própria.",
        },
        {
          k: "texto",
          text: "Raramente você escreve esse diário do zero. A NVS do ESP-IDF guarda pares de chave e valor, com nomes de até 15 caracteres. No Zephyr, a NVS usa um id numérico, e a ZMS atende também às memórias que dispensam apagar. Nos STM32, a nota AN4894 traz uma EEPROM emulada. Todas são logs com coleta de lixo.",
        },
        {
          k: "codigo",
          lang: "c",
          title: "Ler com um padrão e gravar na NVS",
          code: `int32_t limite = 80;                       // vale se a chave não existir
esp_err_t e = nvs_get_i32(h, "limite", &limite);
if (e != ESP_OK && e != ESP_ERR_NVS_NOT_FOUND) {
    registra_falha(e);
}

ESP_ERROR_CHECK(nvs_set_i32(h, "limite", 95));
ESP_ERROR_CHECK(nvs_commit(h));`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "Chave ausente é normal na primeira partida: o padrão continua valendo.",
            },
            {
              from: 3,
              to: 5,
              text: "Qualquer outro erro merece registro. Tratar tudo como ausente esconde defeito.",
            },
            { from: 8, text: "Sem o `nvs_commit`, não há garantia de que o valor chegou à flash." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "apaga-tudo-e-segue",
            title: "O trecho que todo exemplo tem",
            level: "pratica",
            prompt:
              "O firmware copiou do exemplo oficial: se `nvs_flash_init` devolver `ESP_ERR_NVS_NO_FREE_PAGES`, chama `nvs_flash_erase` e inicia de novo. A calibração feita na fábrica fica na mesma partição. O que fazer?",
            options: [
              {
                text: "Mover a calibração para outra partição NVS, só de leitura",
                correct: true,
                feedback:
                  "O apagamento passa a custar só as preferências. A documentação do ESP-IDF recomenda isso para os dados de fábrica.",
              },
              {
                text: "Tirar a chamada de apagar e seguir com a NVS sem iniciar",
                correct: false,
                feedback:
                  "Aí toda leitura falha, e o aparelho nunca mais guarda nada. O erro continua lá.",
              },
              {
                text: "Repetir `nvs_flash_init` em laço até o erro sumir sozinho",
                correct: false,
                feedback:
                  "A partição continua igual a cada tentativa. O aparelho só fica preso na partida.",
              },
              {
                text: "Chamar `nvs_commit` antes de apagar, para salvar tudo",
                correct: false,
                feedback:
                  "O commit grava na partição que vai ser apagada em seguida. E, sem iniciar, nem há o que gravar.",
              },
            ],
            hints: [
              "`nvs_flash_erase` não escolhe: apaga a partição inteira.",
              "Preferência do usuário e calibração de fábrica têm o mesmo valor?",
            ],
            explain:
              "Separe o que se refaz do que não se refaz. E guarde junto dos dados um número de versão do formato. Quando o firmware novo encontrar a versão antiga, ele converte campo a campo e usa o padrão para o que não existia, em vez de ler bytes velhos com a struct nova.",
          },
        },
      ],
    },
    {
      id: "arquivos-e-particoes",
      title: "Arquivos e partições",
      covers: ["memoria-flash-e-armazenamento--sistemas-de-arquivos"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "FatFs",
            verdict: "neutro",
            text: "O computador lê direto, e por isso é a escolha para cartão. Não protege contra queda de energia e precisa de outra camada para nivelar o desgaste em flash.",
          },
          right: {
            title: "littlefs",
            verdict: "neutro",
            text: "Copia antes de trocar, nivela o desgaste e resiste ao corte. O arquivo só muda de fato no `sync` ou no `close`. O computador não o abre sem ferramenta.",
          },
        },
        {
          k: "texto",
          text: "No ESP-IDF, quem divide a flash é uma tabela em CSV. O fim de cada linha é o começo mais o tamanho. Os dados se alinham a 4 KB, e as partições `app`, a 64 KB (`0x10000`). O aparelho da rua não muda de tabela com facilidade: deixe folga e lugar para duas imagens desde a primeira versão.",
        },
        {
          k: "texto",
          text: "Separar também ajuda a investigar. Com o `parttool.py` você lê uma partição pelo nome, de um aparelho devolvido, e abre o conteúdo no computador antes de apagar qualquer coisa. Faça isso primeiro: a cópia da flash é a melhor testemunha do que aconteceu na loja.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "tabela-de-4-mega",
            title: "Fechar 4 MB",
            level: "pratica",
            prompt:
              "Complete a tabela de uma flash de 4 MB, que termina em `0x400000`. `otadata` diz ao bootloader qual imagem usar. As duas imagens têm o mesmo tamanho e ficam coladas uma na outra, e `dados` começa logo depois e vai até o fim da flash. Escreva endereços e tamanhos em hexadecimal, com `0x`.",
            lang: "texto",
            template: `# nome,   tipo, subtipo,  inicio,    tamanho
nvs,      data, nvs,      0x9000,    0x6000
otadata,  data, {{1}},      {{2}},    0x2000
ota_0,    app,  ota_0,    0x20000,   0x180000
ota_1,    app,  ota_1,    {{3}},  {{4}}
dados,    data, littlefs, 0x320000,  {{5}}`,
            blanks: [
              { accept: ["ota", "0x00", "0x0"], ignoreCase: true },
              { accept: ["0xF000", "0x00F000", "0x0F000"], ignoreCase: true },
              { accept: ["0x1A0000"], ignoreCase: true },
              { accept: ["0x180000"], ignoreCase: true },
              { accept: ["0xE0000", "0x0E0000"], ignoreCase: true },
            ],
            hints: [
              "O subtipo de `otadata` são as três letras do mecanismo de atualização, sem número.",
              "`0x9000` + `0x6000` dá `0xF000`. A mesma soma leva de `ota_0` a `ota_1`.",
              "O tamanho de `dados` é `0x400000` - `0x320000`.",
            ],
            explain:
              "Entre `0x11000` e `0x20000` ficou um vão, porque `app` exige múltiplo de 64 KB. Deixar a coluna de início vazia faz a ferramenta calcular tudo, e é o mais seguro. Fixe endereços só no que um aparelho antigo já tem gravado.",
          },
        },
      ],
    },
    {
      id: "a-luz-acaba-no-meio",
      title: "A luz acaba no meio",
      covers: ["memoria-flash-e-armazenamento--queda-de-energia"],
      blocks: [
        {
          k: "texto",
          text: "Uma regra resolve quase tudo: em nenhum instante a única cópia boa pode estar sendo mexida. Escreva a nova em outro lugar e só então faça com que ela passe a valer. Com duas cópias, A e B, cada uma leva um número de sequência e um CRC. Na partida, vale a de CRC certo com a maior sequência.",
        },
        {
          k: "diagrama",
          caption: "O que a partida encontra se a energia cair em cada etapa",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "Antes", text: "A vale, com sequência 7. B guarda a 6" },
              { label: "Apagando B", text: "B não passa no CRC. Vale A, 7" },
              { label: "Gravando B", text: "O CRC ainda não fecha. Vale A, 7" },
              { label: "CRC gravado", text: "B passa a valer, com a 8. A vira reserva" },
            ],
          },
        },
        {
          k: "texto",
          text: "Repare que não há um passo de marcar como válido: o CRC, gravado por último, faz esse papel. O journaling dos sistemas de arquivos segue a mesma ideia, anotando a intenção antes de mexer no original.",
        },
        {
          k: "texto",
          text: "O corte também não é um degrau limpo. A tensão desce devagar, e existe uma faixa em que a CPU ainda anda e a flash já não grava direito. O detector de brown-out segura o chip em reset nessa faixa. Confira se ele está ligado: no STM32F411, por exemplo, vem desligado de fábrica. E, antes de começar a gravar, veja se a tensão está boa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "capacitor-de-sustentacao",
            title: "Quarenta milissegundos de fôlego",
            level: "pratica",
            prompt:
              "Você quer terminar um apagamento de página que leva até 40 ms depois que a fonte cai. O circuito puxa 30 mA constantes por um regulador linear. O capacitor está antes dele, cai de 5 V e o regulador precisa de 3,8 V na entrada. Qual a capacitância mínima, em microfarads?",
            answer: 1000,
            tolerance: 1,
            unit: "µF",
            hints: [
              "Com corrente constante, a carga retirada é `I · t`, e ela é `C · ΔV`.",
              "0,030 × 0,040 dá 0,0012 coulomb, para uma queda de 1,2 V.",
            ],
            explain:
              "São 1000 µF no papel, e mais na prática, porque eletrolítico tem tolerância e envelhece. O capacitor só ajuda junto do detector de queda de tensão, que avisa a tempo de não começar outra gravação. E ele complementa as duas cópias, sem substituí-las: ninguém garante que toda queda seja comportada.",
          },
        },
      ],
    },
    {
      id: "o-cartao-tem-um-computador",
      title: "O cartão tem um computador dentro",
      covers: ["memoria-flash-e-armazenamento--cartao-sd-e-emmc"],
      blocks: [
        {
          k: "texto",
          text: "Cartão SD e eMMC são NAND com um controlador que traduz endereços, a FTL. Ela cuida de desgaste e blocos ruins, e você vê blocos de 512 bytes. Falta contar quando ela trabalha: um bloco pequeno pode levar o controlador a mover um pedaço muito maior, e um corte nessa hora pode estragar até dados que você não tocou.",
        },
        {
          k: "tabela",
          caption: "Duas maneiras de falar com um cartão",
          head: ["Aspecto", "SPI", "Barramento SD, de 1 ou 4 bits"],
          rows: [
            ["Pinos", "Os quatro do SPI", "Clock, comando e de 1 a 4 de dados"],
            ["Onde roda", "Qualquer chip com SPI", "Precisa de um controlador próprio"],
            ["Velocidade", "Menor", "Maior, com 4 linhas de dados"],
            ["eMMC", "Não atende", "Atende"],
          ],
        },
        {
          k: "pense",
          question:
            "Um registrador grava uma linha por segundo em um arquivo FAT, sempre aberto. Ao puxar o cartão, o arquivo aparece com tamanho zero. Para onde foram os dados?",
          answer:
            "Em parte para o cartão, sem ninguém que aponte para eles. O tamanho do arquivo fica no diretório, que só é atualizado no `f_sync` ou no `f_close`. Chamar `f_sync` a cada linha gasta o cartão e aumenta a chance de um corte na hora errada. O meio-termo é juntar um minuto na RAM, gravar em blocos inteiros, sincronizar e trocar de arquivo a cada hora. E dar um botão de ejetar, que fecha o arquivo e desmonta o volume.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "c",
    id: "duas-copias",
    title: "A segunda-feira sem devolução",
    level: "desafio",
    prompt:
      "Escreva o salvamento A/B do medidor sobre dois setores simulados. O teste corta a energia em cada passo de `salva`, até no meio de um byte, e liga de novo.\n- Um registro vale quando `crc` é o `crc16` dos 12 primeiros bytes: `seq` e `dados`.\n- `atual()`: 0 ou 1, o setor válido de maior `seq`. Se nenhum vale, -1.\n- `carrega(dados)`: copia os 8 bytes do atual e devolve `true`. Sem nenhum válido, devolve `false` e não mexe em `dados`.\n- `salva(dados)`: grava no setor que não é o atual, com a `seq` seguinte. O primeiro registro leva `seq` 1. Devolve `true` só se, lido de volta, o registro novo é o que vale.",
    setup: `#include <stdbool.h>
#include <stdint.h>
#include <string.h>
typedef struct { uint32_t seq; uint8_t dados[8]; uint16_t crc; } Registro;
static uint16_t crc16(const void *p, int n) {
    const uint8_t *b = p; uint16_t c = 0xFFFF;
    while (n--) { c ^= *b++; for (int i = 0; i < 8; i++) c = (c & 1) ? (c >> 1) ^ 0xA001 : c >> 1; }
    return c;
}
static union { Registro r; uint8_t b[16]; } t_s[2];
static int t_resta = -1, t_presa = -1, t_apagou[2];
static bool t_passo(uint8_t *b, uint8_t v) {
    if (t_resta == 0) { t_resta = -2; *b = (v == 0xFF) ? (*b | 0x55) : (uint8_t)(*b & (v | 0x0F)); }
    if (t_resta == -2) return false;
    if (t_resta > 0) t_resta--;
    return true;
}
static const Registro *setor(int s) { return &t_s[s].r; }
static void flash_apaga(int s) {
    t_apagou[s]++;
    for (int i = 0; i < 16; i++) if (t_passo(&t_s[s].b[i], 0xFF)) t_s[s].b[i] = 0xFF;
}
static void flash_grava(int s, const Registro *r) {
    const uint8_t *o = (const uint8_t *)r;
    for (int i = 0; i < 14; i++) if (t_passo(&t_s[s].b[i], o[i])) t_s[s].b[i] &= o[i];
    if (t_presa == s) t_s[s].b[6] &= 0xFE;
}
static void t_zera(void) { memset(t_s, 0xFF, sizeof t_s); t_resta = -1; t_presa = -1; t_apagou[0] = t_apagou[1] = 0; }
static void t_poe(int s, uint32_t seq, const char *d) {
    Registro r; memset(&r, 0xFF, sizeof r); r.seq = seq; memcpy(r.dados, d, 8); r.crc = crc16(&r, 12);
    memset(&t_s[s], 0xFF, 16); memcpy(&t_s[s], &r, 14);
}
#define T_D(s) ((const uint8_t *)(s))
`,
    starter: `/* Já existem:
   typedef struct { uint32_t seq; uint8_t dados[8]; uint16_t crc; } Registro;
   uint16_t crc16(const void *p, int n);
   const Registro *setor(int s);               lê o setor 0 ou 1
   void flash_apaga(int s);                    leva o setor todo a 0xFF
   void flash_grava(int s, const Registro *r); só baixa bits, e o crc vai por último */

int atual(void) {
    return 0;
}

bool carrega(uint8_t dados[8]) {
    memcpy(dados, setor(0)->dados, 8);
    return true;
}

bool salva(const uint8_t dados[8]) {
    Registro r = {.seq = 1};
    memcpy(r.dados, dados, 8);
    r.crc = crc16(&r, 12);
    flash_apaga(0);
    flash_grava(0, &r);
    return true;
}
`,
    solution: `static bool vale(int s) {
    return setor(s)->crc == crc16(setor(s), 12);
}

int atual(void) {
    bool a = vale(0);
    bool b = vale(1);
    if (a && b) {
        return setor(1)->seq > setor(0)->seq ? 1 : 0;
    }
    if (a) {
        return 0;
    }
    return b ? 1 : -1;
}

bool carrega(uint8_t dados[8]) {
    int s = atual();
    if (s < 0) {
        return false;
    }
    memcpy(dados, setor(s)->dados, 8);
    return true;
}

bool salva(const uint8_t dados[8]) {
    int velho = atual();
    int novo = velho == 0 ? 1 : 0;
    Registro r = {.seq = velho < 0 ? 1 : setor(velho)->seq + 1};
    memcpy(r.dados, dados, 8);
    r.crc = crc16(&r, 12);
    flash_apaga(novo);
    flash_grava(novo, &r);
    return atual() == novo && memcmp(setor(novo)->dados, dados, 8) == 0;
}
`,
    tests: [
      {
        name: "aparelho novo: nada vale, e `dados` fica como estava",
        expr: '({ t_zera(); uint8_t d[9] = "PADRAO.."; !carrega(d) && atual() == -1 && memcmp(d, "PADRAO..", 8) == 0; })',
        expect: "1",
      },
      {
        name: "salva, e a partida seguinte encontra",
        expr: '({ t_zera(); uint8_t d[8]; bool s = salva(T_D("limite80")); int i = atual(); s && i >= 0 && setor(i)->seq == 1 && carrega(d) && memcmp(d, "limite80", 8) == 0; })',
        expect: "1",
        hint: "O primeiro registro leva `seq` 1, em qualquer um dos setores.",
      },
      {
        name: "vale a maior sequência, no setor 0 ou no 1",
        expr: '({ t_zera(); t_poe(0, 41, "velhinho"); t_poe(1, 42, "novinho!"); int a = atual(); t_zera(); t_poe(0, 256, "novinho!"); t_poe(1, 255, "velhinho"); a * 10 + atual(); })',
        expect: "10",
      },
      {
        name: "o mais novo estragou: volta ao anterior",
        expr: '({ t_zera(); t_poe(0, 7, "anterior"); t_poe(1, 8, "recentes"); t_s[1].b[5] ^= 0x10; uint8_t d[8]; carrega(d) && memcmp(d, "anterior", 8) == 0; })',
        expect: "1",
        hint: "Confira o CRC antes de comparar as sequências.",
      },
      {
        name: "sequência estragada também é defeito",
        expr: '({ t_zera(); t_poe(0, 7, "anterior"); t_poe(1, 8, "recentes"); t_s[0].b[2] ^= 0x40; atual(); })',
        expect: "1",
        hint: "O CRC cobre os 12 primeiros bytes, com a `seq`.",
      },
      {
        name: "seis gravações se revezam entre os setores",
        expr: '({ t_zera(); char m[9] = "versao_0"; int ok = 1; for (int i = 1; i <= 6; i++) { m[7] = (char)(48 + i); uint8_t d[8]; ok = ok && salva(T_D(m)) && carrega(d) && memcmp(d, m, 8) == 0; } ok && setor(atual())->seq == 6 && t_apagou[0] == 3 && t_apagou[1] == 3; })',
        expect: "1",
      },
      {
        name: "corte em cada passo: sempre a nova ou a anterior",
        expr: '({ int ruins = 0; for (int k = 0; k <= 30; k++) for (int lado = 0; lado < 2; lado++) { t_zera(); t_poe(lado, 8, "anterior"); t_poe(1 - lado, 7, "maisvelh"); t_resta = k; salva(T_D("a_nova_!")); t_resta = -1; uint8_t d[8] = {0}; bool c = carrega(d); if (!c || (memcmp(d, "anterior", 8) && memcmp(d, "a_nova_!", 8))) ruins++; } ruins; })',
        expect: "0",
        hint: "O setor atual não pode ser tocado. Apague e grave só no outro.",
      },
      {
        name: "depois do corte, a gravação seguinte funciona",
        expr: '({ int ruins = 0; for (int k = 0; k <= 30; k++) { t_zera(); t_poe(1, 8, "anterior"); t_poe(0, 7, "maisvelh"); t_resta = k; salva(T_D("a_nova_!")); t_resta = -1; uint8_t d[8]; if (!salva(T_D("terceira")) || !carrega(d) || memcmp(d, "terceira", 8)) ruins++; } ruins; })',
        expect: "0",
      },
      {
        name: "célula gasta: avisa e preserva a anterior",
        expr: '({ t_zera(); t_poe(0, 8, "anterior"); t_presa = 1; uint8_t d[8]; bool s = salva(T_D("aaaaaaaa")); !s && carrega(d) && memcmp(d, "anterior", 8) == 0; })',
        expect: "1",
        hint: "Leia de volta antes de devolver `true`.",
      },
    ],
    hints: [
      "Uma função `vale(s)`, que confere o CRC de um setor, deixa as outras três curtas.",
      "Em `salva`, descubra o atual antes de tudo. Se for 0, escreva no 1; nos outros casos, no 0.",
      "Monte o registro inteiro na RAM, com o CRC, e só depois apague e grave.",
    ],
    explain:
      "O medidor pode perder a gravação que estava em andamento, e nunca a anterior. É a mesma ideia de uma atualização de firmware com duas imagens. O teste também fica: rodar os 31 cortes no computador leva um instante. No aparelho, um relé que desliga a fonte em horas sorteadas, por uma noite, procura o que o simulador não sabe imitar.",
  },
  recap: [
    "Programar só leva bits de 1 a 0. Voltar a 1 exige apagar o bloco inteiro.",
    "O que gasta é o apagamento: grave só o que mudou e ande pelo espaço livre antes de apagar.",
    "Durante a gravação a CPU pode parar. No ESP32, o que a interrupção usa precisa estar na RAM.",
    "Separe em partições o que se refaz do que não se refaz, e guarde a versão do formato.",
    "Escreva a cópia nova em outro lugar, com sequência e CRC, e nunca mexa na única cópia boa.",
    "Prove com cortes em todos os pontos, e não com argumento.",
  ],
};
