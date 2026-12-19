import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_08: Topic[] = [
  defineTopic("debug-profissional", {
    summary:
      "Depurar firmware como profissional: sonda SWD/JTAG, GDB com OpenOCD ou probe-rs, breakpoints e watchpoints por hardware, análise de HardFault pelos registradores de falha e rastreio com RTT, ITM e analisador lógico.",
    why: "Em firmware, `printf` e tentativa e erro não bastam: a falha acontece dentro de uma interrupção, depois de horas de operação ou só com o barramento carregado. Quem sabe parar o núcleo, ler a pilha empilhada pela exceção e transformar um endereço em linha de código resolve em minutos o que levaria dias. Defeitos que chegam ao campo custam caro em retrabalho e atualização remota, e boa parte deles é diagnosticável na bancada com as ferramentas deste tópico.",
    subtopics: [
      {
        id: "debug-profissional--swd-jtag-e-gdb",
        text: "Debug por hardware via SWD/JTAG: breakpoints, watchpoints, backtrace e registradores com GDB + OpenOCD",
        legacyRef: "t17#0",
      },
      {
        id: "debug-profissional--sondas-e-interfaces",
        text: "Sondas e interfaces: SWD (2 fios, `SWDIO`/`SWCLK`) × JTAG (`TCK`/`TMS`/`TDI`/`TDO`), CMSIS-DAP, ST-LINK e J-Link como exemplos; GND comum, `nRESET` e tensão de referência (`VTref`) da sonda",
      },
      {
        id: "debug-profissional--fluxo-gdb-openocd-probe-rs",
        text: "Fluxo de trabalho: `openocd -f interface/... -f target/...`, `arm-none-eabi-gdb firmware.elf`, `target extended-remote :3333`, `monitor reset halt`, `load`; alternativa em Rust/C com probe-rs (`probe-rs run`) e integração com VS Code via DAP",
      },
      {
        id: "debug-profissional--breakpoints-e-watchpoints-de-hardware",
        text: "Breakpoints e watchpoints por hardware (unidades FPB e DWT do Cortex-M): por que são poucos e limitados ao núcleo, `break`, `tbreak`, `watch`/`rwatch`/`awatch`, condições (`break x if n == 3`) e `x/16xw $sp` para inspecionar memória",
      },
      {
        id: "debug-profissional--analise-de-hardfault",
        text: "Análise de HardFault no Cortex-M: `EXC_RETURN` em `LR` (MSP ou PSP), quadro empilhado (`R0`–`R3`, `R12`, `LR`, `PC`, `xPSR`), stacked PC e `arm-none-eabi-addr2line -e firmware.elf 0x...` para achar a linha",
      },
      {
        id: "debug-profissional--registradores-de-falha",
        text: "Registradores de falha (ARMv7-M/ARMv8-M Mainline: M3/M4/M7/M33): `CFSR` (MMFSR, BFSR, UFSR), `HFSR` (bit `FORCED` = falha escalada), `MMFAR` e `BFAR` válidos só com o bit `...ARVALID`; no M0/M0+ só existe HardFault, sem esses registradores",
      },
      {
        id: "debug-profissional--rastreio-printf-rtt-itm",
        text: "Rastreio sem parar o núcleo: `printf` por UART (custo de tempo e bloqueio), RTT (buffer em RAM lido pela sonda), ITM/SWO (opcional na implementação, normalmente presente em M3/M4/M7/M33; ausente no M0/M0+) e logs binários compactos como `defmt`",
      },
      {
        id: "debug-profissional--analisador-logico-e-gpio-de-debug",
        text: "Analisador lógico e GPIO de debug: alternar um pino na entrada e saída de uma ISR para medir latência e jitter, decodificar UART/I2C/SPI no PulseView (sigrok) com analisador baseado em FX2 e firmware livre `fx2lafw`",
      },
      {
        id: "debug-profissional--bugs-classicos",
        text: "Bugs clássicos e como caçá-los: stack overflow (pintura de pilha, MPU como guarda), corrupção de memória (watchpoint no endereço corrompido), condição de corrida com ISR, otimização do compilador (`-Og` × `-O2`, `volatile` ausente) e falha só sem o depurador conectado",
      },
    ],
    tools: [
      "OpenOCD e Arm GNU Toolchain (`arm-none-eabi-gdb`, `addr2line`, `objdump`)",
      "probe-rs (CLI e extensão para VS Code)",
      "Sonda CMSIS-DAP (ex.: Raspberry Pi Debug Probe), ST-LINK ou J-Link",
      "Analisador lógico baseado em FX2 com firmware livre `fx2lafw` + sigrok/PulseView",
      "QEMU e Renode com servidor GDB para treinar sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do OpenOCD",
        url: "https://openocd.org/doc/html/index.html",
        free: true,
        lang: "en",
        note: "Configuração de interface e alvo, servidor GDB, RTT e comandos `monitor`.",
      },
      {
        kind: "documentacao",
        title: "Documentação do GDB",
        url: "https://sourceware.org/gdb/documentation/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "probe-rs: documentação",
        url: "https://probe.rs/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title:
          "Arm Developer: documentação dos núcleos Cortex-M (Architecture Reference Manual e Generic User Guide)",
        url: "https://developer.arm.com/documentation/",
        free: true,
        lang: "en",
        note: "Busque o Generic User Guide do seu núcleo: a seção de exceções e falhas descreve `CFSR`, `HFSR` e o quadro empilhado.",
      },
      {
        kind: "ferramenta",
        title: "PulseView (sigrok)",
        url: "https://sigrok.org/wiki/PulseView",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA os dados brutos do crash (valores de `CFSR`, `HFSR`, `MMFAR`/`BFAR`, quadro empilhado, trecho do `.map` e a função apontada pelo `addr2line`) e peça hipóteses ordenadas por probabilidade, cada uma com um teste que a confirme ou descarte. Confira o significado de cada bit no Generic User Guide do seu núcleo, não na resposta da IA, e só aceite uma causa depois de reproduzir e eliminar a falha.",
      prompt:
        "Atue como engenheiro de firmware sênior especialista em Cortex-M. Meu firmware cai em HardFault. Núcleo: [ex.: Cortex-M4F]. Dados capturados no handler: CFSR=0x..., HFSR=0x..., MMFAR=0x..., BFAR=0x..., EXC_RETURN=0x...; quadro empilhado: R0=..., R1=..., R2=..., R3=..., R12=..., LR=..., PC=..., xPSR=...; `addr2line` do PC aponta para [arquivo:linha] e o código é: [cole a função]. Faça: (1) decodifique bit a bit `CFSR` e `HFSR`, dizendo quais endereços de falha são válidos; (2) diga se a pilha usada era MSP ou PSP e por quê; (3) liste até 4 hipóteses de causa raiz em ordem de probabilidade; (4) para cada uma, proponha um experimento concreto no GDB (breakpoint, watchpoint, `x/` em endereço) que a confirme ou descarte. Se algum dado for insuficiente, diga qual falta em vez de supor.",
    },
    challenge:
      "Sem placa: compile um firmware mínimo para uma máquina Cortex-M emulada (ex.: QEMU `-M mps2-an385` ou uma plataforma do Renode), escreva um HardFault handler que copie o quadro empilhado e os registradores de falha para uma struct global e provoque três falhas diferentes (chamada por ponteiro de função nulo, acesso a endereço inválido e divisão por zero com o trap `DIV_0_TRP` habilitado). Conecte o GDB ao servidor do emulador, leia a struct, decodifique `CFSR` e use `addr2line` no stacked PC para apontar a linha exata de cada falha. Com placa, repita com OpenOCD ou probe-rs e confirme que o resultado bate.",
    mastery: [
      "Conecta uma sonda SWD a uma placa nova, inicia OpenOCD ou probe-rs e grava e depura o firmware sem tutorial.",
      "Usa breakpoint condicional e watchpoint de escrita para achar quem corrompe uma variável global.",
      "A partir de um HardFault, identifica MSP ou PSP pelo `EXC_RETURN`, extrai o stacked PC e chega à linha de código.",
      "Decodifica os campos de `CFSR` e `HFSR` e explica por que o M0/M0+ não oferece esse diagnóstico.",
      "Mede a latência de uma ISR com GPIO de debug e analisador lógico e escolhe entre `printf`, RTT e ITM conforme o custo.",
    ],
    selfCheck: [
      {
        question:
          "Por que um breakpoint de software não funciona do mesmo jeito em código que roda da flash interna?",
        answer:
          "Breakpoint de software substitui a instrução por uma instrução de parada (`BKPT`), o que exige escrever na memória do programa. Na flash isso significaria apagar e regravar setores a cada breakpoint, então o depurador usa os comparadores de hardware da unidade FPB, que são poucos (o número depende do núcleo). Por isso existe um limite de breakpoints simultâneos em código na flash.",
      },
      {
        question:
          "No handler de HardFault, como saber em que pilha está o quadro empilhado e onde está o PC da instrução que falhou?",
        answer:
          "O valor de `LR` na entrada do handler é um `EXC_RETURN`: o bit 2 indica a pilha usada antes da exceção (0 = MSP, 1 = PSP). Lê-se esse stack pointer e o quadro básico tem, em ordem, `R0`, `R1`, `R2`, `R3`, `R12`, `LR`, `PC` e `xPSR`; o sétimo word é o PC empilhado. Com FPU ativa e contexto de ponto flutuante, o quadro é estendido, mas os oito primeiros words mantêm essa ordem.",
      },
      {
        question:
          "`HFSR` mostra o bit `FORCED` ligado. O que isso significa e onde procurar a causa?",
        answer:
          "Significa que uma falha configurável (MemManage, BusFault ou UsageFault) ocorreu com o handler dela desabilitado ou sem poder executar, e foi escalada para HardFault. A causa real está em `CFSR`: veja qual subcampo (MMFSR, BFSR ou UFSR) tem bits ligados e, se `MMARVALID` ou `BFARVALID` estiver ativo, o endereço que causou a falha em `MMFAR` ou `BFAR`.",
      },
      {
        question:
          "O firmware só trava quando o depurador está desconectado. Cite causas prováveis.",
        answer:
          "Com o depurador conectado, alguns núcleos mantêm clocks de debug ativos e impedem modos de baixo consumo profundos, então um bug de despertar só aparece sem ele. Outras causas: semihosting ou `printf` por ITM que bloqueia sem sonda, watchdog congelado pelo debug (bits de freeze no modo de depuração) e diferenças de temporização que escondem uma condição de corrida. Logs em RAM preservada entre resets ou um pino de debug ajudam a investigar sem a sonda.",
      },
    ],
  }),

  defineTopic("testes-de-firmware", {
    summary:
      "Testar firmware sem depender da placa: testes unitários no PC com Unity, mocks gerados por CMock, orquestração com Ceedling, injeção de dependência para isolar o hardware, TDD e medição de cobertura.",
    why: "Firmware que só pode ser testado na placa é testado pouco e tarde. Separar a lógica (parsers, máquinas de estado, filtros, protocolos) do acesso a registradores permite rodar centenas de testes em segundos no PC e em cada commit. Isso pega regressões antes da bancada, documenta o comportamento esperado e é exatamente o que um pipeline de CI de firmware executa.",
    subtopics: [
      {
        id: "testes-de-firmware--testes-unitarios-no-host",
        text: "Testes unitários no host, sem hardware: Unity, Ceedling e mocks de periféricos (CMock)",
        legacyRef: "t17#1",
      },
      {
        id: "testes-de-firmware--unity-assercoes-e-fixtures",
        text: "Unity na prática: `setUp`/`tearDown`, `TEST_ASSERT_EQUAL_UINT8`, `TEST_ASSERT_EQUAL_HEX32`, `TEST_ASSERT_FLOAT_WITHIN`, `TEST_ASSERT_EQUAL_MEMORY` e um teste por comportamento",
      },
      {
        id: "testes-de-firmware--cmock-expectativas",
        text: "CMock: mocks gerados a partir do `.h` do driver, `_Expect`, `_ExpectAndReturn`, `_IgnoreAndReturn`, `_ReturnThruPtr` e verificação de ordem e quantidade de chamadas",
      },
      {
        id: "testes-de-firmware--injecao-de-dependencia-e-seams",
        text: "Injeção de dependência e seams em C: interface por struct de ponteiros de função, substituição na linkagem (link seam), `#ifdef TEST` só como último recurso; camada HAL fina e lógica pura testável",
      },
      {
        id: "testes-de-firmware--dubles-de-teste",
        text: "Dublês de teste: stub, fake (ex.: flash em RAM, relógio controlável), spy e mock, e quando cada um deixa o teste mais simples e menos frágil",
      },
      {
        id: "testes-de-firmware--tdd-ciclo",
        text: "TDD (Test-Driven Development): ciclo vermelho, verde, refatorar; começar pelo caso degenerado, avançar por exemplos e usar o teste como especificação de um driver ou parser",
      },
      {
        id: "testes-de-firmware--cobertura",
        text: "Cobertura de código com `gcov` e `gcovr`/`lcov` (`--coverage`): linhas × ramos, por que cobertura alta não prova ausência de bugs e onde mirar (lógica de decisão, tratamento de erro)",
      },
      {
        id: "testes-de-firmware--testes-no-alvo-e-frameworks-de-rtos",
        text: "Testes no alvo e frameworks de RTOS: Ztest e Twister no Zephyr (inclusive na plataforma `native_sim`), testes no MCU com saída por UART, e onde cada nível entra na pirâmide de testes",
      },
      {
        id: "testes-de-firmware--fuzzing-e-sanitizers",
        text: "Fuzzing e sanitizers no host: libFuzzer ou AFL++ em parsers de protocolo e `-fsanitize=address,undefined` nos testes para achar estouro de buffer e comportamento indefinido",
      },
    ],
    tools: [
      "Unity, CMock e Ceedling (ThrowTheSwitch)",
      "GCC/Clang no PC com `-fsanitize=address,undefined`",
      "gcov com gcovr ou lcov",
      "Zephyr Ztest e Twister",
      "CppUTest ou GoogleTest como alternativas",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Unity: framework de testes unitários para C",
        url: "https://www.throwtheswitch.org/unity",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "CMock: geração de mocks a partir de headers",
        url: "https://www.throwtheswitch.org/cmock",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Ceedling: build e execução de testes",
        url: "https://www.throwtheswitch.org/ceedling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do GCC: gcov",
        url: "https://gcc.gnu.org/onlinedocs/gcc/Gcov.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: Ztest",
        url: "https://docs.zephyrproject.org/latest/develop/test/ztest.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para listar casos de teste (fronteiras, erros, sequências inválidas) e para gerar o esqueleto repetitivo, mas escreva você as asserções que definem o comportamento. Rode os testes contra uma implementação propositalmente quebrada: um teste que não falha quando deveria não vale nada, não importa quem o escreveu.",
      prompt:
        "Atue como engenheiro de testes de firmware. Tenho o módulo C abaixo (lógica pura, sem acesso direto a registradores) e o header do driver que ele chama. Quero testes com Unity e mocks CMock rodando no PC via Ceedling. Faça: (1) liste os casos de teste em tabela (entrada, estado prévio, resultado esperado), cobrindo fronteiras, erros do driver e sequências inválidas; (2) escreva os testes usando `_ExpectAndReturn` e `_ReturnThruPtr` onde fizer sentido; (3) aponte trechos do módulo difíceis de testar e proponha uma refatoração com injeção de dependência; (4) indique quais ramos ainda ficariam sem cobertura. Não invente funções do driver que não estão no header.\n\n```c\n// módulo e header aqui\n```",
    },
    challenge:
      "Com TDD, desenvolva no PC um parser de comandos de linha serial (ex.: `SET LED 1`, `GET TEMP`) com buffer de tamanho fixo e uma função de envio injetada por ponteiro. Use Ceedling, mocke o driver de UART com CMock, cubra linha vazia, comando desconhecido, argumento fora da faixa e estouro do buffer. Entregue cobertura de ramos medida com gcovr e um commit por ciclo vermelho/verde/refatorar. Nenhum hardware é necessário.",
    mastery: [
      "Configura um projeto Ceedling do zero e roda testes de um módulo C no PC.",
      "Gera mocks com CMock e escreve expectativas de chamada, retorno e parâmetros de saída.",
      "Refatora um módulo acoplado a registradores para que a lógica seja testável por injeção de dependência.",
      "Mede cobertura de linhas e ramos e explica o que ela não garante.",
      "Escreve primeiro um teste que falha para reproduzir um bug antes de corrigi-lo.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença entre um fake e um mock?",
        answer:
          "Um fake é uma implementação funcional simplificada (por exemplo, uma flash simulada em um array na RAM) que o teste usa como se fosse a real, verificando depois o estado. Um mock vem com expectativas programadas: ele verifica se foi chamado com os argumentos certos, na ordem e quantidade certas, e falha o teste caso contrário. Fakes testam estado; mocks testam interação.",
      },
      {
        question: "Por que testar no host não substitui testar no alvo?",
        answer:
          "No host o compilador, o tamanho de `int`, o alinhamento, o endianness e a temporização podem ser diferentes, e não há periféricos, interrupções nem limites reais de RAM. Testes no host validam a lógica; testes no alvo e de integração (HIL) validam drivers, temporização e interação com o hardware. Os dois níveis se complementam.",
      },
      {
        question: "Um módulo lê diretamente `GPIOA->IDR`. Como torná-lo testável no PC?",
        answer:
          "Isole o acesso ao registrador numa função de HAL (`bool hal_button_read(void)`) declarada num header e faça o módulo chamar apenas essa função. No teste, gere um mock com CMock ou forneça um fake ligado na linkagem; no firmware, a implementação real lê o registrador. Alternativa: passar uma struct de ponteiros de função na inicialização do módulo.",
      },
    ],
  }),

  defineTopic("hil-e-automacao-de-testes", {
    summary:
      "Automatizar testes com o firmware rodando no hardware real (ou emulado): Python com pytest e pyserial, controle de instrumentos por SCPI/VISA, relés para ciclar energia e Renode para levar parte disso ao CI.",
    why: "Testes no host não pegam erros de temporização, de driver nem de integração elétrica. Uma bancada HIL (hardware-in-the-loop) repete o mesmo roteiro a cada versão, sem cansar, e registra evidência: tensões medidas, tempo de boot, respostas do protocolo. É também a base do trabalho de QA e validação de hardware nas empresas.",
    subtopics: [
      {
        id: "hil-e-automacao-de-testes--arquitetura-de-bancada",
        text: "Arquitetura de uma bancada HIL: DUT (dispositivo sob teste), PC controlador, interface serial/USB, fonte programável, relés, instrumentos e o firmware com modo de teste ou console de comandos",
      },
      {
        id: "hil-e-automacao-de-testes--pytest-e-pyserial",
        text: "pytest + pyserial: fixtures que abrem a porta e resetam o DUT, `readline()` com timeout, espera por padrão (regex) no log, parametrização (`@pytest.mark.parametrize`) e marcadores para testes lentos",
      },
      {
        id: "hil-e-automacao-de-testes--instrumentos-scpi-visa",
        text: "Instrumentos por SCPI/VISA (panorama): comandos como `*IDN?` e `MEAS:VOLT?`, PyVISA como biblioteca, conexão por USB-TMC, LAN ou GPIB; ler o manual de programação do instrumento",
      },
      {
        id: "hil-e-automacao-de-testes--reles-e-controle-de-energia",
        text: "Relés e controle de energia: power-cycle automático, simulação de queda de energia durante gravação de flash, acionamento de botões e chaves por GPIO/relé com isolação adequada",
      },
      {
        id: "hil-e-automacao-de-testes--renode-e-emulacao-no-ci",
        text: "Renode para CI: scripts `.resc`, plataformas `.repl`, UART e GPIO emulados, testes com Robot Framework (`renode-test`) e o que a emulação não reproduz (analógico, temporização exata)",
      },
      {
        id: "hil-e-automacao-de-testes--relatorios-e-evidencias",
        text: "Relatórios e evidências: saída JUnit XML (`--junitxml`), logs com timestamp, captura do analisador lógico (sigrok-cli) anexada ao resultado e rastreabilidade versão do firmware → resultado",
      },
      {
        id: "hil-e-automacao-de-testes--testes-flaky-e-robustez",
        text: "Testes instáveis (flaky): timeouts mal dimensionados, buffers seriais não drenados, estado residual entre testes; reset conhecido antes de cada caso e repetição para medir estabilidade",
      },
    ],
    tools: [
      "Python com pytest e pyserial",
      "PyVISA para instrumentos SCPI",
      "sigrok-cli para capturas automatizadas",
      "Renode (e Robot Framework)",
      "Placa de relés ou hub USB com controle de energia por porta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pytest: documentação",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pySerial: documentação",
        url: "https://pyserial.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Renode: framework de emulação para sistemas embarcados",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "sigrok: captura e decodificação (inclui sigrok-cli)",
        url: "https://sigrok.org/wiki/Main_Page",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA ajuda bem a montar fixtures, parsers de log e relatórios em Python. Já comandos SCPI e limites elétricos variam por instrumento: confira cada comando no manual de programação do modelo que você tem e nunca deixe um script gerado por IA acionar relés de potência sem revisar o estado inicial e os limites de corrente.",
      prompt:
        "Atue como engenheiro de automação de testes de hardware. Quero uma suíte pytest para um DUT que expõe um console serial (115200 8N1) com os comandos `VERSION`, `SELFTEST` e `SLEEP`. Gere: (1) um `conftest.py` com fixture de sessão que abre a porta via pyserial (porta vinda de `--port`), drena o buffer e reseta o DUT por um relé controlado por uma função `power_cycle()` que eu vou implementar; (2) testes parametrizados que enviam cada comando, aguardam a resposta por regex com timeout explícito e falham com mensagem útil; (3) um teste que mede o tempo de boot até o prompt; (4) saída JUnit XML. Explique cada timeout escolhido e não use `time.sleep` para esperar resposta.",
    },
    challenge:
      "Sem hardware: rode um firmware com console serial no Renode (ou no QEMU expondo a UART num socket/pty) e escreva uma suíte pytest que conecta à UART emulada, verifica a versão, executa um autoteste e mede o tempo até o prompt, gerando JUnit XML. Com hardware, aponte a mesma suíte para a porta real e acrescente um power-cycle por relé. Alerta: se o relé chavear tensão de rede elétrica, use módulo com isolação e invólucro adequados e não trabalhe com o circuito energizado; prefira chavear apenas a baixa tensão da placa.",
    mastery: [
      "Escreve fixtures pytest que deixam o DUT em estado conhecido antes de cada teste.",
      "Lê respostas seriais por padrão com timeout, sem `sleep` fixo, e diagnostica testes instáveis.",
      "Controla um instrumento por SCPI consultando o manual de programação.",
      "Roda a mesma suíte contra emulador (Renode/QEMU) e contra a placa real.",
      "Gera relatório JUnit XML ligado à versão exata do firmware testado.",
    ],
    selfCheck: [
      {
        question:
          "Por que esperar a resposta com `time.sleep(2)` é uma má prática em testes seriais?",
        answer:
          "Porque o tempo real varia: se a resposta demora mais, o teste falha aleatoriamente; se demora menos, o teste fica lento à toa. O correto é ler em laço até encontrar o padrão esperado ou estourar um timeout explícito, falhando com uma mensagem que mostre o que foi recebido.",
      },
      {
        question: "O que a emulação no Renode não substitui num teste HIL?",
        answer:
          "Comportamento analógico e elétrico (níveis de tensão, ruído, consumo), temporização exata de periféricos, interação com sensores reais e defeitos de montagem. O emulador valida lógica, drivers de alto nível e fluxo de boot; a bancada física valida o restante.",
      },
    ],
  }),

  defineTopic("ci-cd-para-firmware", {
    summary:
      "Pipeline de integração e entrega contínua para firmware: build reprodutível em contêiner, testes no host, análise estática, versão gravada no binário, artefatos e matriz de alvos no GitHub Actions.",
    why: "Sem CI, cada desenvolvedor compila com uma versão diferente do toolchain e ninguém sabe qual código gerou o binário que está no campo. Um pipeline que compila, testa e publica artefatos versionados a cada push torna as entregas repetíveis e auditáveis. É um dos itens mais visíveis num portfólio de firmware.",
    subtopics: [
      {
        id: "ci-cd-para-firmware--github-actions-basico",
        text: "GitHub Actions: workflow em `.github/workflows/*.yml`, gatilhos (`push`, `pull_request`, tags), jobs, steps, `actions/checkout`, `actions/cache` e permissões mínimas do token",
      },
      {
        id: "ci-cd-para-firmware--build-reprodutivel-em-conteiner",
        text: "Build reprodutível em contêiner: imagem Docker com toolchain fixado (referenciar a imagem por digest), job com `container:`, `SOURCE_DATE_EPOCH`, `-ffile-prefix-map` e comparar hashes de dois builds",
      },
      {
        id: "ci-cd-para-firmware--etapas-do-pipeline",
        text: "Etapas típicas: formatação (`clang-format --dry-run`), análise estática, testes no host com cobertura, build para cada alvo, `arm-none-eabi-size` com limite de flash/RAM e testes em emulador",
      },
      {
        id: "ci-cd-para-firmware--versao-no-binario",
        text: "Versão no binário: `git describe --tags --dirty` injetado via CMake (`-DFW_VERSION=...`) numa struct de metadados em seção própria, versionamento semântico e comando de console que a exibe",
      },
      {
        id: "ci-cd-para-firmware--artefatos-e-releases",
        text: "Artefatos e releases: `actions/upload-artifact` com `.elf`, `.bin`/`.hex`, `.map` e hashes SHA-256; release a partir de tag; reter o `.elf` com símbolos para depurar crashes de campo",
      },
      {
        id: "ci-cd-para-firmware--matriz-de-alvos",
        text: "Matriz (`strategy.matrix`): várias placas, configurações (debug/release) e compiladores no mesmo workflow; `fail-fast` e como manter o tempo do pipeline curto",
      },
      {
        id: "ci-cd-para-firmware--segredos-e-runners",
        text: "Segredos e runners: chaves de assinatura fora do repositório (secrets, environments com aprovação, idealmente HSM/KMS), runners auto-hospedados com hardware para HIL e o risco de usá-los em repositórios públicos",
      },
    ],
    tools: [
      "GitHub Actions (ou GitLab CI, Jenkins como alternativas)",
      "Docker",
      "CMake + Ninja",
      "gcovr, clang-format e cppcheck no pipeline",
      "Renode ou QEMU para testes emulados",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Actions: documentação oficial",
        url: "https://docs.github.com/en/actions",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: documentação oficial",
        url: "https://docs.docker.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CMake: documentação",
        url: "https://cmake.org/cmake/help/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Versionamento Semântico (em português)",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "A IA escreve YAML de workflow rapidamente, mas costuma usar versões antigas de actions, permissões amplas demais e caches incorretos. Confira cada action e sua versão vigente na documentação, defina `permissions:` mínimas e valide o pipeline com um commit que deveria falhar (teste quebrado, binário acima do limite).",
      prompt:
        "Atue como engenheiro de DevOps para firmware. Meu projeto usa CMake, toolchain `arm-none-eabi-gcc`, testes Unity/Ceedling no host e duas placas-alvo (`board_a`, `board_b`). Escreva um workflow do GitHub Actions que: (1) rode em `pull_request` e em tags `v*`; (2) use um contêiner Docker com o toolchain (deixe um placeholder para a imagem referenciada por digest); (3) execute testes no host com cobertura via gcovr e publique o relatório como artefato; (4) compile em matriz para as duas placas, injetando a versão de `git describe --tags --dirty`; (5) falhe se o `.bin` passar de um limite de bytes por placa; (6) publique `.elf`, `.bin`, `.map` e SHA-256 como artefatos e, em tags, crie uma release. Use `permissions` mínimas e explique cada uma. Indique onde eu devo conferir a versão vigente de cada action.",
    },
    challenge:
      "Monte um repositório com um firmware mínimo (pode ser para um alvo emulado) e um workflow que, em cada pull request, rode formatação, testes no host com cobertura, build para dois alvos em matriz e verificação de tamanho. Prove a reprodutibilidade: dois builds do mesmo commit, em execuções diferentes, devem gerar o mesmo SHA-256 do `.bin`, e o binário deve exibir a versão do `git describe`. Tudo roda sem hardware.",
    mastery: [
      "Escreve do zero um workflow com jobs, matriz, cache e artefatos.",
      "Produz builds bit a bit idênticos do mesmo commit e explica as fontes de não determinismo.",
      "Grava a versão do Git no binário e a recupera do dispositivo e do arquivo.",
      "Configura o pipeline para barrar pull requests com teste falhando ou binário acima do limite.",
      "Explica como proteger a chave de assinatura no CI e os riscos de runners auto-hospedados.",
    ],
    selfCheck: [
      {
        question:
          "Cite três fontes de não determinismo que impedem builds reprodutíveis de firmware.",
        answer:
          "Datas e horas embutidas (`__DATE__`, `__TIME__`, timestamps em arquivos), caminhos absolutos do diretório de build gravados em informações de debug ou em `__FILE__`, e versões diferentes do toolchain ou de bibliotecas. Mitigações: `SOURCE_DATE_EPOCH`, `-ffile-prefix-map`, contêiner com imagem fixada por digest e ordem determinística dos arquivos de entrada.",
      },
      {
        question: "Por que guardar o `.elf` de cada release se o dispositivo só recebe o `.bin`?",
        answer:
          "Porque o `.elf` contém os símbolos e as informações de debug. Quando um dispositivo de campo reporta um PC de falha, só o `.elf` exato daquela versão permite converter o endereço em função e linha com `addr2line` ou carregar o GDB com os símbolos certos.",
      },
    ],
  }),

  defineTopic("padroes-de-codigo-e-analise-estatica", {
    summary:
      "Escrever C mais seguro com padrões reconhecidos (MISRA C, SEI CERT C) e ferramentas de análise estática (avisos do compilador, clang-tidy, cppcheck, analisador do GCC) integradas ao fluxo de trabalho.",
    why: "Boa parte dos defeitos de firmware é de categorias conhecidas: conversões implícitas, estouro de buffer, comportamento indefinido, uso de variável não inicializada. Padrões de codificação transformam essas lições em regras verificáveis, e a análise estática as verifica a cada commit. Em setores regulados (automotivo, industrial, médico) seguir um padrão com processo de desvios documentado costuma ser exigência de projeto.",
    subtopics: [
      {
        id: "padroes-de-codigo-e-analise-estatica--misra-c-estrutura",
        text: "MISRA C: diretrizes pagas (o site oficial descreve escopo e edições), estrutura em diretivas e regras, categorias obrigatória/requerida/consultiva, regras decidíveis × indecidíveis e o processo formal de desvio (deviation)",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--cert-c",
        text: "SEI CERT C Coding Standard (gratuito, publicado pelo SEI da Carnegie Mellon): regras por área, como `INT32-C` (overflow com sinal), `ARR30-C` (acesso fora dos limites) e `EXP33-C` (leitura de memória não inicializada)",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--avisos-do-compilador",
        text: "Avisos do compilador como primeira linha: `-Wall -Wextra -Wconversion -Wshadow -Wcast-align -Wformat=2 -Werror` e o custo de ligar avisos num código legado",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--clang-tidy",
        text: "clang-tidy: `compile_commands.json` (`CMAKE_EXPORT_COMPILE_COMMANDS`), grupos de checagens (`bugprone-*`, `cert-*`, `misc-*`, `readability-*`), arquivo `.clang-tidy` e correções automáticas com revisão",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--cppcheck-e-gcc-analyzer",
        text: "cppcheck (inclusive o addon de MISRA, que exige o texto das regras obtido legalmente) e o analisador do GCC (`-fanalyzer`) para vazamentos, uso após liberação e dereferência nula",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--integracao-e-baseline",
        text: "Integração no fluxo: rodar no editor e no CI, baseline de achados existentes em código legado, bloquear só achados novos, supressões justificadas no código e revisão periódica",
      },
      {
        id: "padroes-de-codigo-e-analise-estatica--limites-e-ferramentas-comerciais",
        text: "Limites da análise estática: falsos positivos e falsos negativos, por que ela não substitui testes nem revisão; ferramentas comerciais de análise e verificação de conformidade existem e são usadas em setores regulados",
      },
    ],
    tools: [
      "GCC e Clang com avisos rigorosos",
      "clang-tidy",
      "cppcheck",
      "GCC `-fanalyzer` e Clang Static Analyzer (`scan-build`)",
      "clang-format para estilo consistente",
    ],
    resources: [
      {
        kind: "norma",
        title: "MISRA: site oficial das diretrizes MISRA C",
        url: "https://misra.org.uk/",
        free: false,
        lang: "en",
        note: "Documento das diretrizes é pago; o site oficial descreve o escopo e as edições vigentes.",
      },
      {
        kind: "ferramenta",
        title:
          "clang-tidy: lista de checagens (inclui as checagens `cert-*` baseadas no SEI CERT C)",
        url: "https://clang.llvm.org/extra/clang-tidy/checks/list.html",
        free: true,
        lang: "en",
        note: "O CERT C em si é gratuito no wiki do SEI (Carnegie Mellon); cada checagem `cert-*` cita a regra correspondente.",
      },
      {
        kind: "ferramenta",
        title: "Cppcheck",
        url: "https://cppcheck.sourceforge.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do GCC: opções do analisador estático (`-fanalyzer`)",
        url: "https://gcc.gnu.org/onlinedocs/gcc/Static-Analyzer-Options.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar um achado da ferramenta e propor correções alternativas, não para julgar conformidade com MISRA: ela não tem o texto oficial e costuma inventar números de regra. Valide cada correção recompilando e rodando o analisador de novo, e confira regras CERT no texto público do SEI.",
      prompt:
        "Atue como revisor de código C para firmware de segurança crítica. Abaixo estão o código e a saída do clang-tidy e do cppcheck. Para cada achado: (1) explique o risco concreto em uma ou duas frases; (2) diga se é provável falso positivo e por quê; (3) proponha a correção mínima; (4) se existir regra do SEI CERT C relacionada, cite o identificador e diga que devo conferir o texto no site do SEI. Não atribua números de regra MISRA: apenas descreva a categoria do problema (conversão implícita, efeito colateral, etc.).\n\n```c\n// código\n```\n\n```text\n// saída das ferramentas\n```",
    },
    challenge:
      "Pegue um projeto C seu (ou um driver de exemplo de um SDK) e configure clang-tidy com `bugprone-*` e `cert-*`, cppcheck e `-fanalyzer` via CMake com `compile_commands.json`. Registre a contagem inicial de achados, corrija ou suprima com justificativa cada um até zerar os novos, e coloque a verificação no CI para barrar regressões. Tudo roda no PC.",
    mastery: [
      "Explica a diferença entre diretiva e regra, e entre regras obrigatórias, requeridas e consultivas no MISRA C.",
      "Liga avisos rigorosos e analisadores num projeto CMake e interpreta os achados.",
      "Distingue falso positivo de problema real e documenta supressões com justificativa.",
      "Cita e aplica ao menos cinco regras do SEI CERT C sobre inteiros, arrays e memória.",
    ],
    selfCheck: [
      {
        question: "O que é um desvio (deviation) no contexto do MISRA C?",
        answer:
          "É o registro formal e aprovado de que o projeto viola uma regra específica num ponto específico (ou numa classe de situações), com justificativa técnica, análise de risco e medidas compensatórias. Regras obrigatórias não admitem desvio; requeridas admitem desvio documentado; consultivas são recomendações. Conformidade sem desvios não documentados é o objetivo.",
      },
      {
        question:
          "Por que `-Wconversion` costuma gerar muitos avisos em código de firmware e por que vale a pena tratá-los?",
        answer:
          "Porque em C as promoções inteiras transformam `uint8_t` e `uint16_t` em `int` nas operações, e atribuições de volta a tipos menores truncam valores silenciosamente. Cada aviso aponta uma conversão que pode perder dados ou mudar sinal; tratar com casts explícitos e conscientes ou com tipos adequados elimina uma classe inteira de bugs de overflow e truncamento.",
      },
    ],
  }),

  defineTopic("bootloaders-e-ota", {
    summary:
      "Como um bootloader valida e inicia a aplicação, como a flash é particionada para atualização e como fazer OTA que sobrevive a queda de energia, imagem corrompida e versão defeituosa, com rollback automático.",
    why: "Todo dispositivo conectado vai precisar de correções depois de vendido, e uma atualização mal feita pode inutilizar o aparelho no campo. Entender o bootloader, o layout de partições e a confirmação da nova imagem é o que permite corrigir bugs e vulnerabilidades com segurança. É um tema recorrente em entrevistas de firmware e IoT.",
    subtopics: [
      {
        id: "bootloaders-e-ota--bootloader-e-particoes",
        text: "Arquitetura de bootloader e tabela de partições (ex.: factory, ota_0 e ota_1 no ESP-IDF)",
        legacyRef: "t17#2",
      },
      {
        id: "bootloaders-e-ota--ota-segura-com-rollback",
        text: "Atualização OTA segura com verificação de integridade e rollback automático",
        legacyRef: "t17#3",
      },
      {
        id: "bootloaders-e-ota--salto-para-a-aplicacao",
        text: "Salto do bootloader para a aplicação no Cortex-M: desabilitar interrupções e periféricos, ajustar `VTOR`, carregar o MSP da posição 0 da tabela de vetores e saltar para o Reset_Handler da posição 1; linker scripts separados",
      },
      {
        id: "bootloaders-e-ota--bootloaders-de-rom",
        text: "Bootloaders de ROM do fabricante (ex.: modo de download do ESP32 via `esptool`, bootloader de sistema do STM32): para que servem, como entrar neles e por que não substituem um bootloader de atualização",
      },
      {
        id: "bootloaders-e-ota--estrategias-de-slot",
        text: "Estratégias de slot: A/B com duas cópias executáveis, slot único com área de download e recuperação, troca (swap) × cópia × execução direta; modos de upgrade do MCUboot como referência",
      },
      {
        id: "bootloaders-e-ota--formato-da-imagem",
        text: "Formato da imagem: cabeçalho com magic, versão, tamanho e hash (SHA-256), trailer com estado do slot, alinhamento à página de flash e compatibilidade de hardware",
      },
      {
        id: "bootloaders-e-ota--confirmacao-e-watchdog",
        text: "Boot de teste e confirmação: a nova imagem roda em modo provisório e só se marca como válida após autoteste (ex.: `esp_ota_mark_app_valid_cancel_rollback()` no ESP-IDF); watchdog garante o retorno se ela travar",
      },
      {
        id: "bootloaders-e-ota--transporte-e-protocolos",
        text: "Transporte da atualização: HTTPS com verificação de certificado, MQTT em blocos, BLE ou UART com protocolos como SMP/mcumgr (Zephyr); retomada de download, versões mínimas e atualização em lote com rollout gradual",
      },
    ],
    tools: [
      "MCUboot e `imgtool`",
      "ESP-IDF (`esp_ota_ops`, `esp_https_ota`, `idf.py partition-table`)",
      "mcumgr/SMP no Zephyr",
      "`esptool` e utilitários de gravação dos fabricantes",
      "QEMU ou Renode para testar o fluxo de boot sem placa",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MCUboot: documentação oficial (design, modos de upgrade, imgtool)",
        url: "https://docs.mcuboot.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: atualizações OTA (versão estável vigente)",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/ota.html",
        free: true,
        lang: "en",
        note: "Inclui rollback de aplicação e anti-rollback; troque `esp32` no caminho pelo seu chip.",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: tabelas de partição",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/partition-tables.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zephyr: Device Firmware Upgrade (DFU)",
        url: "https://docs.zephyrproject.org/latest/services/device_mgmt/dfu.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para desenhar a máquina de estados do processo de atualização e enumerar falhas (queda de energia em cada etapa, imagem truncada, versão incompatível). Confira APIs e opções de configuração na documentação da versão do SDK que você usa, porque nomes de funções e opções de Kconfig mudam entre versões, e teste cada cenário de falha de verdade.",
      prompt:
        "Atue como arquiteto de firmware especialista em atualização remota. Meu dispositivo tem [MCU, tamanho da flash, RAM] e recebe atualizações por [HTTPS/BLE/UART]. Proponha: (1) layout de partições com tamanhos e justificativa (A/B ou slot único com recuperação); (2) máquina de estados completa da atualização, do download à confirmação; (3) para cada estado, o que acontece se a energia cair ali e como o bootloader se recupera; (4) critérios de autoteste antes de confirmar a nova imagem; (5) como impedir instalação de imagem mais antiga ou de outro hardware. Indique quais partes dependem de recursos específicos do SDK e que eu devo conferir na documentação.",
    },
    challenge:
      "Implemente o fluxo OTA com rollback e prove que ele sobrevive a falhas: com placa (ex.: ESP32 com ESP-IDF ou uma placa suportada pelo MCUboot no Zephyr), grave a versão 1, atualize para uma versão 2 que trava de propósito antes de se confirmar e mostre o retorno automático à versão 1; depois corte a energia no meio do download e mostre que o aparelho continua bootando. Sem placa: rode Zephyr com MCUboot em QEMU ou Renode, ou simule o bootloader no PC com um arquivo representando a flash e testes que injetam queda de energia em cada etapa da máquina de estados.",
    mastery: [
      "Desenha um layout de partições A/B e justifica tamanhos e alinhamentos.",
      "Escreve o código de salto do bootloader para a aplicação num Cortex-M e explica cada passo.",
      "Implementa boot provisório com confirmação e rollback automático por watchdog.",
      "Enumera o que acontece com queda de energia em cada etapa da atualização e como o sistema se recupera.",
      "Explica a diferença entre verificar integridade (hash) e autenticidade (assinatura).",
    ],
    selfCheck: [
      {
        question: "Por que verificar o SHA-256 da imagem não basta para uma OTA segura?",
        answer:
          "O hash prova que a imagem não foi corrompida no caminho, mas qualquer um pode calcular o hash de uma imagem maliciosa e enviá-lo junto. Para autenticidade é preciso assinatura digital (ex.: ECDSA ou Ed25519) verificada com uma chave pública confiável gravada no dispositivo. Integridade e autenticidade são propriedades diferentes.",
      },
      {
        question:
          "Antes de saltar para a aplicação, por que o bootloader deve desabilitar interrupções e periféricos?",
        answer:
          "Porque a aplicação assume que começa de um estado de reset. Uma interrupção pendente de um periférico configurado pelo bootloader pode disparar antes de a aplicação instalar seus handlers (ou com o `VTOR` ainda apontando para a tabela do bootloader), e DMA ou timers ativos podem corromper memória. O bootloader deve deixar periféricos, SysTick e NVIC como no reset, ou documentar o que deixa ligado.",
      },
      {
        question: "Qual o papel do watchdog numa atualização com rollback?",
        answer:
          "Se a nova imagem travar antes de se confirmar como válida, o watchdog reinicia o sistema; o bootloader vê que a imagem provisória não foi confirmada e volta para a anterior. Sem watchdog, uma imagem que trava em laço infinito deixaria o aparelho parado até intervenção manual.",
      },
    ],
  }),

  defineTopic("seguranca-de-firmware", {
    summary:
      "Proteger o firmware e os segredos do dispositivo: raiz e cadeia de confiança, secure boot com assinatura, criptografia da flash, anti-rollback, bloqueio de depuração, armazenamento seguro de chaves e SBOM.",
    why: "Um dispositivo conectado sem proteção pode ter o firmware lido, clonado ou substituído por código malicioso, e as chaves extraídas viram acesso a toda a frota. Secure boot, flash criptografada e depuração bloqueada fecham os caminhos mais comuns. Regulações de cibersegurança para produtos conectados (como o Cyber Resilience Act europeu) tornam essas práticas exigência legal em alguns mercados.",
    subtopics: [
      {
        id: "seguranca-de-firmware--secure-boot-e-criptografia-de-flash",
        text: "Fundamentos: secure boot, criptografia da flash e assinatura de firmware",
        legacyRef: "t17#4",
      },
      {
        id: "seguranca-de-firmware--raiz-e-cadeia-de-confianca",
        text: "Raiz de confiança e cadeia de confiança: código imutável em ROM + hash da chave pública em OTP/eFuse, cada estágio (ROM → bootloader → aplicação) verifica a assinatura do seguinte antes de executá-lo",
      },
      {
        id: "seguranca-de-firmware--assinatura-ecdsa-ed25519",
        text: "Assinatura de imagens: ECDSA P-256 e Ed25519 (RSA em alguns chips), chave privada só no servidor de assinatura ou HSM, `imgtool keygen`/`imgtool sign` no MCUboot e rotação/revogação de chaves",
      },
      {
        id: "seguranca-de-firmware--criptografia-da-flash",
        text: "Criptografia da flash (ex.: AES-XTS nos chips Espressif mais recentes): protege a confidencialidade do conteúdo contra leitura física, mas não garante autenticidade; por isso combina-se com secure boot",
      },
      {
        id: "seguranca-de-firmware--anti-rollback",
        text: "Anti-rollback: contador de segurança em OTP/eFuse ou área protegida, impedindo instalar versão antiga com vulnerabilidade conhecida; diferença entre rollback funcional (voltar após falha) e de segurança",
      },
      {
        id: "seguranca-de-firmware--bloqueio-de-debug",
        text: "Bloqueio de depuração em produção: desabilitar JTAG/SWD por eFuse (Espressif) ou nível de proteção de leitura (RDP no STM32, cujo nível mais alto pode ser irreversível), console serial sem shell privilegiado e logs sem segredos",
      },
      {
        id: "seguranca-de-firmware--armazenamento-seguro",
        text: "Armazenamento seguro de chaves: chave única por dispositivo (nunca um segredo compartilhado pela frota), TrustZone-M com TF-M (PSA Internal Trusted Storage e Protected Storage), elementos seguros externos e periféricos de criptografia com chave não exportável",
      },
      {
        id: "seguranca-de-firmware--ataques-fisicos-panorama",
        text: "Panorama de ataques físicos: injeção de falhas (glitch de tensão e clock), canais laterais (consumo, tempo), leitura direta da flash externa; contramedidas como verificação dupla, comparação em tempo constante e detectores de brown-out",
      },
      {
        id: "seguranca-de-firmware--sbom-e-cadeia-de-suprimentos",
        text: "SBOM (lista de componentes de software) em SPDX ou CycloneDX, rastrear CVEs das bibliotecas usadas (RTOS, pilha TCP/IP, TLS) e processo de atualização de dependências",
      },
    ],
    tools: [
      "MCUboot com `imgtool`",
      "Trusted Firmware-M (TF-M) e Mbed TLS",
      "ESP-IDF (`espsecure.py`, `espefuse.py`)",
      "OpenSSL para gerar e inspecionar chaves",
      "Geradores de SBOM em SPDX ou CycloneDX",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ESP-IDF: Secure Boot v2",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/security/secure-boot-v2.html",
        free: true,
        lang: "en",
        note: "Leia antes de queimar eFuses: várias etapas são irreversíveis.",
      },
      {
        kind: "documentacao",
        title: "ESP-IDF: Flash Encryption",
        url: "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/security/flash-encryption.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Trusted Firmware-M (TF-M)",
        url: "https://www.trustedfirmware.org/projects/tf-m/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "NIST SP 800-193: Platform Firmware Resiliency Guidelines",
        url: "https://csrc.nist.gov/pubs/sp/800/193/final",
        free: true,
        lang: "en",
        note: "Princípios de proteção, detecção e recuperação de firmware; escrito para plataformas, útil como modelo mental.",
      },
      {
        kind: "especificacao",
        title: "CycloneDX: especificação de SBOM",
        url: "https://cyclonedx.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a arquitetura de segurança e listar caminhos de ataque que você não considerou. Nunca cole chaves privadas, dumps de eFuse ou segredos reais num prompt. Etapas de queima de eFuse e proteção de leitura são irreversíveis: siga a documentação oficial do chip passo a passo, primeiro numa placa de desenvolvimento descartável, e não um roteiro gerado por IA.",
      prompt:
        "Atue como especialista em segurança de sistemas embarcados. Descrevo a seguir a arquitetura do meu dispositivo: [MCU, bootloader, onde ficam chaves e certificados, como a atualização chega, interfaces físicas expostas como UART, SWD e USB]. Faça: (1) desenhe a cadeia de confiança atual e aponte onde ela se quebra; (2) liste ataques plausíveis por categoria (físico, remoto, cadeia de suprimentos) com impacto e esforço do atacante; (3) proponha contramedidas priorizadas, dizendo quais dependem de recursos de hardware que devo confirmar no reference manual; (4) indique quais passos são irreversíveis (eFuse, nível de proteção) e como validá-los antes em placa descartável. Não peça nem use chaves reais.",
    },
    challenge:
      "Sem queimar eFuses: com MCUboot (Zephyr em QEMU, Renode ou placa suportada), gere um par de chaves ECDSA P-256 ou Ed25519 com `imgtool`, assine uma aplicação e mostre que o bootloader recusa uma imagem alterada em um único byte e uma imagem assinada com outra chave. Configure o contador de segurança e mostre a recusa de uma versão mais antiga. Entregue também um SBOM em SPDX ou CycloneDX do projeto. Alternativa só no PC: escreva um verificador em C com Mbed TLS que valide cabeçalho, hash e assinatura de um arquivo de imagem.",
    mastery: [
      "Explica raiz de confiança e cadeia de confiança e onde ficam a chave pública e a privada.",
      "Assina uma imagem e demonstra a recusa de imagem adulterada e de versão antiga.",
      "Distingue o que secure boot, criptografia da flash e bloqueio de debug protegem, cada um.",
      "Justifica chaves únicas por dispositivo e descreve como armazená-las com o hardware disponível.",
      "Gera um SBOM e sabe consultar CVEs das dependências listadas.",
    ],
    selfCheck: [
      {
        question: "Se a flash está criptografada, por que ainda é preciso secure boot?",
        answer:
          "A criptografia da flash garante confidencialidade: quem lê o chip não entende o conteúdo. Sozinha, ela não garante que o código executado é o autorizado: se o caminho de gravação continuar aberto, alguém pode instalar outro firmware. O secure boot verifica a assinatura antes de executar e garante autenticidade e integridade. Os dois se complementam.",
      },
      {
        question: "Por que não usar a mesma chave simétrica em todos os dispositivos da frota?",
        answer:
          "Porque extrair a chave de um único aparelho (por ataque físico, por exemplo) compromete todos os outros: o atacante passa a se passar por qualquer dispositivo ou decifrar o tráfego de todos. Chaves ou certificados únicos por dispositivo limitam o dano a um aparelho e permitem revogá-lo individualmente.",
      },
      {
        question: "Qual a diferença entre rollback funcional e anti-rollback de segurança?",
        answer:
          "Rollback funcional é voltar automaticamente para a imagem anterior quando a nova falha ao iniciar. Anti-rollback de segurança é impedir que se instale uma versão mais antiga (mesmo assinada) que tenha vulnerabilidade conhecida, usando um contador monotônico em OTP/eFuse ou área protegida. Os dois coexistem: o rollback funcional só pode voltar para versões que o contador ainda aceita.",
      },
    ],
  }),

  defineTopic("modelagem-de-ameacas-e-criptografia", {
    summary:
      "Pensar como atacante antes de escrever código: modelagem de ameaças com STRIDE e diagramas de fluxo de dados, superfícies de ataque, CVE/CVSS, e os blocos de criptografia aplicada (simétrica, assimétrica, hash, MAC, AEAD, RNG e gestão de chaves).",
    why: "Segurança colocada no fim do projeto vira remendo caro. A modelagem de ameaças decide cedo o que proteger, de quem e com que mecanismo, e evita gastar esforço no lugar errado. Entender os primitivos criptográficos e seus usos corretos evita os erros que mais quebram produtos reais: reutilizar nonce, comparar MAC sem tempo constante, gerar chave com gerador previsível.",
    subtopics: [
      {
        id: "modelagem-de-ameacas-e-criptografia--processo-de-modelagem",
        text: "Processo de modelagem de ameaças: o que estamos construindo (DFD com fronteiras de confiança), o que pode dar errado, o que faremos a respeito e se fizemos um bom trabalho; ativos, atacantes e premissas",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--stride",
        text: "STRIDE: falsificação de identidade (Spoofing), adulteração (Tampering), repúdio (Repudiation), vazamento de informação (Information disclosure), negação de serviço (Denial of service) e elevação de privilégio (Elevation of privilege), aplicado a cada elemento do DFD",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--superficies-de-ataque-iot",
        text: "Superfícies de ataque de um dispositivo IoT: portas de debug e console UART, rádio (Wi-Fi, BLE), atualização OTA, flash externa, app de celular, API de nuvem, processo de fabricação e provisionamento",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--cve-cvss-cwe",
        text: "CVE (identificador público de vulnerabilidade), CWE (tipo de fraqueza) e CVSS (escore de severidade, não de risco): ler um aviso, avaliar se afeta seu produto e priorizar a correção",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--simetrica-e-assimetrica",
        text: "Criptografia simétrica (AES) × assimétrica (ECC com P-256 e Curve25519, RSA): troca de chaves (ECDH), assinatura (ECDSA, Ed25519) e por que sistemas reais combinam as duas",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--hash-mac-aead",
        text: "Hash (SHA-256), MAC (HMAC, CMAC) e AEAD (AES-GCM, AES-CCM, ChaCha20-Poly1305): o que cada um garante, nonce único por chave no GCM e comparação de tags em tempo constante",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--rng-e-derivacao",
        text: "Geração de números aleatórios: TRNG de hardware alimentando um DRBG (NIST SP 800-90A), por que `rand()` nunca serve para chaves e nonces, e derivação de chaves com HKDF",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--gestao-de-chaves",
        text: "Gestão de chaves: ciclo de vida (geração, provisionamento, armazenamento, uso, rotação, revogação, destruição), separação de chaves por finalidade e NIST SP 800-57 como referência",
      },
      {
        id: "modelagem-de-ameacas-e-criptografia--bibliotecas-e-nao-inventar",
        text: "Não invente criptografia: use bibliotecas mantidas (Mbed TLS, wolfSSL, libsodium, aceleradores do fabricante), APIs de alto nível (PSA Crypto) e modos autenticados por padrão",
      },
    ],
    tools: [
      "OWASP Threat Dragon ou Microsoft Threat Modeling Tool (exemplos)",
      "Mbed TLS / PSA Crypto API",
      "OpenSSL (linha de comando para experimentar)",
      "Python `cryptography` para protótipos no PC",
      "Base CVE (cve.org) e calculadora CVSS do FIRST",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP Threat Modeling Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CVE Program",
        url: "https://www.cve.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "FIRST: Common Vulnerability Scoring System (CVSS)",
        url: "https://www.first.org/cvss/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "NIST SP 800-57 Part 1: Recommendation for Key Management",
        url: "https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mbed TLS: documentação",
        url: "https://mbed-tls.readthedocs.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA é boa parceira de brainstorm para STRIDE: ela lembra categorias que você esqueceu. Mas código criptográfico gerado por IA erra detalhes fatais (nonce fixo, modo sem autenticação, comparação com `memcmp`). Exija uso de biblioteca mantida, confira cada parâmetro na documentação da biblioteca e teste com vetores de teste oficiais.",
      prompt:
        "Atue como especialista em segurança de produtos IoT. Meu sistema: [descreva dispositivo, conectividade, app, nuvem, como é provisionado na fábrica e atualizado]. Faça uma modelagem de ameaças: (1) descreva o DFD em texto com elementos, fluxos e fronteiras de confiança; (2) aplique STRIDE a cada elemento e fluxo, em tabela (ameaça, impacto, probabilidade, mitigação); (3) para cada mitigação criptográfica, diga o primitivo adequado (AEAD, assinatura, MAC, KDF) e o erro de uso mais comum dele; (4) liste as premissas que, se falsas, invalidam o modelo. Não recomende algoritmos obsoletos nem criptografia caseira.",
    },
    challenge:
      "Faça a modelagem de ameaças completa (DFD + tabela STRIDE + mitigações priorizadas) de um sensor Wi-Fi que publica em MQTT e recebe OTA. Depois, no PC, implemente com uma biblioteca mantida (Mbed TLS em C ou `cryptography` em Python) a cifragem AES-GCM de uma mensagem de telemetria com nonce gerado corretamente e a verificação de uma assinatura Ed25519 ou ECDSA P-256; valide com vetores de teste publicados e mostre que alterar um byte faz a verificação falhar.",
    mastery: [
      "Produz um DFD com fronteiras de confiança e uma tabela STRIDE para um dispositivo real.",
      "Escolhe corretamente entre hash, MAC, AEAD e assinatura para cada requisito de segurança.",
      "Explica por que reutilizar nonce no AES-GCM é catastrófico.",
      "Lê um aviso de CVE, interpreta o vetor CVSS e decide se o produto é afetado.",
      "Descreve o ciclo de vida das chaves de um produto, do provisionamento à revogação.",
    ],
    selfCheck: [
      {
        question:
          "Qual a diferença entre um hash e um MAC, e por que um hash sozinho não autentica uma mensagem?",
        answer:
          "Um hash (SHA-256) é público: qualquer pessoa pode alterar a mensagem e recalcular o hash. Um MAC (como HMAC-SHA256) depende de uma chave secreta compartilhada, então só quem tem a chave produz um MAC válido. Por isso o MAC garante integridade e autenticidade da origem entre as partes que compartilham a chave; o hash garante só integridade contra erros acidentais.",
      },
      {
        question:
          "O que acontece se o mesmo nonce for usado duas vezes com a mesma chave no AES-GCM?",
        answer:
          "O fluxo de cifra se repete, então o XOR dos dois textos cifrados revela o XOR dos textos claros, e o atacante consegue recuperar a subchave de autenticação do GHASH e forjar mensagens. Por isso o nonce precisa ser único por chave: contador persistente ou valor aleatório de tamanho adequado com controle de quantidade de mensagens.",
      },
      {
        question:
          "Um CVE com CVSS alto foi publicado para a pilha TCP/IP que você usa. Isso significa que seu produto está em risco alto?",
        answer:
          "Não necessariamente. O CVSS mede a severidade da vulnerabilidade em abstrato. É preciso verificar se a versão afetada é a sua, se a funcionalidade vulnerável está compilada e alcançável (ex.: um protocolo que você nem habilitou) e qual o contexto de exposição do produto. Só então se avalia o risco real e a prioridade da correção.",
      },
    ],
  }),

  defineTopic("normas-e-regulamentacao", {
    summary:
      "Panorama das normas e regulamentações que afetam produtos eletrônicos: montagem e solda (IPC), EMC, segurança elétrica, homologação Anatel, RoHS, MISRA C, segurança funcional (IEC 61508, ISO 26262) e cibersegurança (EU Cyber Resilience Act, ETSI EN 303 645).",
    why: "Um produto que funciona na bancada pode ser impedido de chegar ao mercado por não passar em ensaio de emissões, por não ter homologação ou por conter substância restrita. Conhecer o mapa dessas exigências desde o início evita refazer placa e firmware no fim. Este tópico é um panorama para saber o que existe e onde procurar: conformidade de verdade exige ler a norma vigente, laboratório acreditado e, muitas vezes, consultoria especializada.",
    subtopics: [
      {
        id: "normas-e-regulamentacao--ipc-montagem-e-solda",
        text: "IPC-A-610 (critérios de aceitabilidade de montagens eletrônicas) e IPC J-STD-001 (requisitos de processo de soldagem): classes de produto 1, 2 e 3 e por que a classe é definida em contrato",
      },
      {
        id: "normas-e-regulamentacao--emc",
        text: "EMC (compatibilidade eletromagnética): emissões conduzidas e irradiadas × imunidade (ESD, transientes rápidos, surto, campo irradiado, família IEC 61000-4); pré-conformidade com sonda de campo próximo e cuidados de layout",
      },
      {
        id: "normas-e-regulamentacao--seguranca-eletrica",
        text: "Segurança elétrica de produto: isolação, distâncias de escoamento e isolação no ar, ensaio de rigidez dielétrica (alta tensão, só com equipamento e treinamento adequados) e normas como IEC 62368-1 para equipamentos de TIC e áudio/vídeo",
      },
      {
        id: "normas-e-regulamentacao--homologacao-anatel",
        text: "Homologação Anatel: produtos de telecomunicações, inclusive com rádio Wi-Fi/BLE/LoRa, precisam de certificação por organismo designado e homologação para serem comercializados no Brasil; usar módulo já homologado ajuda, mas confirme na Anatel o que o produto final exige",
      },
      {
        id: "normas-e-regulamentacao--rohs-e-substancias",
        text: "RoHS (Diretiva 2011/65/UE e alterações): restrição de chumbo, mercúrio, cádmio e outras substâncias em equipamentos eletroeletrônicos; impacto na escolha de componentes e no processo de solda sem chumbo; REACH e descarte (WEEE) como temas vizinhos",
      },
      {
        id: "normas-e-regulamentacao--misra-e-seguranca-funcional",
        text: "Segurança funcional: IEC 61508 (genérica, níveis SIL), ISO 26262 (automotiva, níveis ASIL) e IEC 62304 (software de dispositivo médico) como exemplos; MISRA C como padrão de codificação frequentemente exigido nesses contextos",
      },
      {
        id: "normas-e-regulamentacao--cyber-resilience-act",
        text: "EU Cyber Resilience Act (Regulamento (UE) 2024/2847): requisitos de cibersegurança para produtos com elementos digitais vendidos na UE; obrigações de notificação de vulnerabilidades exploradas e incidentes desde 11/09/2026 e a maior parte das obrigações a partir de 11/12/2027",
      },
      {
        id: "normas-e-regulamentacao--etsi-en-303-645",
        text: "ETSI EN 303 645 (cibersegurança de IoT de consumo, documento gratuito): sem senhas padrão universais, política de divulgação de vulnerabilidades, software atualizável, armazenamento seguro de parâmetros sensíveis, comunicação segura, entre outras provisões",
      },
      {
        id: "normas-e-regulamentacao--como-ler-uma-norma",
        text: 'Como trabalhar com normas: escopo e definições primeiro, requisitos ("deve") × recomendações ("convém"), normas harmonizadas, laboratórios acreditados, edição vigente e por que um resumo (inclusive este) não substitui o texto oficial',
      },
    ],
    tools: [
      "Portal da Anatel (certificação e homologação de produtos)",
      "EUR-Lex para textos legais da União Europeia",
      "Sonda de campo próximo + analisador de espectro (pré-conformidade de EMC, panorama)",
      "Ferramentas de análise estática com suporte a verificação de padrões de codificação",
      "Planilha de rastreabilidade requisito → evidência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Anatel: portal oficial (certificação e homologação de produtos)",
        url: "https://www.gov.br/anatel/pt-br",
        free: true,
        lang: "pt-BR",
        note: "No portal, procure a área de certificação e homologação: regras vigentes, organismos designados e consulta de produtos homologados.",
      },
      {
        kind: "norma",
        title: "Regulamento (UE) 2024/2847: Cyber Resilience Act (EUR-Lex)",
        url: "https://eur-lex.europa.eu/eli/reg/2024/2847/oj",
        free: true,
        lang: "en",
        note: "Texto legal oficial; disponível também em português de Portugal no próprio EUR-Lex. A página da Comissão Europeia (digital-strategy.ec.europa.eu) resume prazos e guias.",
      },
      {
        kind: "norma",
        title: "ETSI EN 303 645: Cyber Security for Consumer Internet of Things",
        url: "https://www.etsi.org/deliver/etsi_en/303600_303699/303645/",
        free: true,
        lang: "en",
        note: "Normas ETSI são de download gratuito; escolha a versão mais recente da lista.",
      },
      {
        kind: "norma",
        title: "IEC: segurança funcional e IEC 61508",
        url: "https://www.iec.ch/functional-safety",
        free: false,
        lang: "en",
        note: "Norma paga; a página oficial descreve o escopo da família IEC 61508.",
      },
      {
        kind: "norma",
        title: "ISO 26262-1: Road vehicles, Functional safety, Part 1 (Vocabulary)",
        url: "https://www.iso.org/standard/68383.html",
        free: false,
        lang: "en",
        note: "Norma paga; a página oficial descreve o escopo e o estado de revisão da série.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar um mapa inicial de quais famílias de norma e regulamento podem se aplicar ao seu produto e quais perguntas levar a um laboratório. Não aceite números de norma, prazos ou requisitos sem conferir na página oficial (Anatel, EUR-Lex, ETSI, IEC, ISO): regulamentos mudam, a IA mistura edições e nunca é base para declarar conformidade.",
      prompt:
        "Atue como engenheiro de conformidade de produtos eletrônicos. Meu produto: [descrição, alimentação (bateria, USB ou rede elétrica), rádios usados, mercado (Brasil, UE), público (consumidor ou industrial)]. Monte um panorama, sem afirmar conformidade: (1) famílias de requisitos provavelmente aplicáveis (EMC, segurança elétrica, rádio/homologação, substâncias, cibersegurança, segurança funcional), cada uma com o órgão ou fonte oficial onde devo confirmar; (2) decisões de projeto de hardware e firmware que facilitam passar nesses requisitos; (3) perguntas para levar a um laboratório acreditado; (4) o que você não sabe ou pode estar desatualizado. Marque claramente tudo que eu devo verificar na fonte oficial.",
    },
    challenge:
      "Escolha um produto hipotético (ex.: tomada inteligente Wi-Fi para o Brasil e a UE) e produza uma matriz de conformidade de uma página: para cada família (EMC, segurança elétrica, homologação Anatel, RoHS, Cyber Resilience Act, ETSI EN 303 645), indique a fonte oficial consultada com link, os requisitos que afetam o projeto e uma decisão de hardware ou firmware tomada por causa dela. Depois, avalie o firmware de um projeto seu contra as provisões da ETSI EN 303 645 e liste lacunas. Trabalho apenas documental; não manipule a parte de rede elétrica de nenhum produto real.",
    mastery: [
      "Explica a diferença entre IPC-A-610 e J-STD-001 e o que são as classes de produto.",
      "Descreve o que é ensaiado em EMC (emissões e imunidade) e cita cuidados de layout que ajudam.",
      "Sabe onde consultar as regras de homologação da Anatel e explica por que um produto com rádio precisa dela.",
      "Resume o escopo e as datas principais do Cyber Resilience Act e as provisões centrais da ETSI EN 303 645.",
      "Diferencia SIL (IEC 61508) de ASIL (ISO 26262) em linhas gerais e sabe que isso é panorama, não conformidade.",
    ],
    selfCheck: [
      {
        question:
          "Usar um módulo Wi-Fi já homologado dispensa qualquer avaliação do produto final no Brasil?",
        answer:
          "Não se pode assumir isso. O módulo homologado simplifica muito o processo, mas as regras de quando o produto final precisa de certificação ou homologação própria, e de como identificar o módulo no produto, são definidas pela Anatel e podem mudar. A resposta certa é consultar a regulamentação vigente na página oficial da Anatel ou um organismo de certificação designado.",
      },
      {
        question:
          "Quais são as duas datas-chave do Cyber Resilience Act citadas neste tópico e o que começa em cada uma?",
        answer:
          "Desde 11/09/2026 valem as obrigações de notificação de vulnerabilidades ativamente exploradas e de incidentes graves; a partir de 11/12/2027 passa a valer a maior parte das obrigações, incluindo os requisitos essenciais de cibersegurança dos produtos. A fonte oficial é o Regulamento (UE) 2024/2847 no EUR-Lex.",
      },
      {
        question: "Qual a diferença entre emissão e imunidade em EMC?",
        answer:
          "Emissão é o quanto o produto gera de interferência eletromagnética, conduzida pelos cabos ou irradiada pelo ar, que pode atrapalhar outros equipamentos. Imunidade é a capacidade do produto de continuar funcionando quando submetido a perturbações externas, como descargas eletrostáticas, transientes e campos de RF. Normas de EMC estabelecem limites de emissão e níveis de ensaio de imunidade.",
      },
    ],
  }),
];
