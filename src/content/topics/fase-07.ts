import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_07: Topic[] = [
  defineTopic("embedded-linux", {
    summary:
      "Como um Linux sobe e roda numa placa: cadeia de boot (boot ROM, SPL/U-Boot, kernel, init/systemd), toolchain cruzada, kernel e device tree, root filesystem e acesso a hardware pelo user space.",
    why: "Quando o produto precisa de rede completa, interface gráfica, câmera ou processamento pesado, a solução costuma ser um processador de aplicação com Linux em vez de um MCU. Isso muda tudo: o boot tem várias etapas, o hardware é descrito em device tree e o acesso a GPIO e barramentos passa pelo kernel. Entender cada peça é o que permite diagnosticar uma placa que não dá boot, em vez de depender de uma imagem pronta que ninguém sabe reconstruir.",
    subtopics: [
      {
        id: "embedded-linux--quatro-pilares",
        text: "Os 4 pilares do Linux embarcado: toolchain, bootloader (U-Boot), kernel Linux e root filesystem, e como cada um é construído e atualizado",
        legacyRef: "t16#0",
      },
      {
        id: "embedded-linux--compilacao-cruzada",
        text: "Compilação cruzada: do PC x86_64 para Arm (aarch64/armhf), prefixo da toolchain (`aarch64-linux-gnu-gcc`), sysroot, `--host` no autotools e arquivo de toolchain no CMake",
        legacyRef: "t16#1",
      },
      {
        id: "embedded-linux--device-tree",
        text: "Device Tree (`.dts`/`.dtb`): como o hardware é descrito para o kernel e quem carrega o `.dtb` no boot",
        legacyRef: "t16#2",
      },
      {
        id: "embedded-linux--hardware-em-user-space",
        text: "Hardware em user space: libgpiod e `/dev/gpiochipN` (`gpiodetect`, `gpioinfo`, `gpioset`, `gpiomon`) no lugar do sysfs legado, spidev e i2c-dev (`i2cdetect`, `i2ctransfer`)",
        legacyRef: "t16#3",
      },
      {
        id: "embedded-linux--buildroot-e-yocto-introducao",
        text: "Introdução prática ao Buildroot e conceitos do Yocto Project (recipes, layers), aprofundados no tópico de Buildroot e Yocto",
        legacyRef: "t16#4",
      },
      {
        id: "embedded-linux--cadeia-de-boot",
        text: "Cadeia de boot: boot ROM do SoC, SPL (carrega e inicializa a DRAM), U-Boot, kernel (`Image`/`zImage` + `.dtb` + initramfs opcional) e init (BusyBox init ou systemd); exceções como a cadeia própria do Raspberry Pi",
      },
      {
        id: "embedded-linux--u-boot-na-pratica",
        text: "U-Boot na prática: console serial, variáveis de ambiente (`bootcmd`, `bootargs`), `printenv`/`setenv`/`saveenv`, boot por TFTP e rootfs por NFS durante o desenvolvimento",
      },
      {
        id: "embedded-linux--kernel-configuracao-e-modulos",
        text: "Kernel: `defconfig`, `make menuconfig`, `ARCH` e `CROSS_COMPILE`, imagem × módulos, linha de comando do kernel (`console=`, `root=`) e leitura do `dmesg` no boot",
      },
      {
        id: "embedded-linux--rootfs-e-init",
        text: "Root filesystem: hierarquia de diretórios, BusyBox, bibliotecas C (glibc, musl), `/dev` via devtmpfs/udev, serviços de init e o mínimo necessário para dar boot",
      },
      {
        id: "embedded-linux--sbcs-e-console-serial",
        text: "Trabalho com SBCs e SoMs: console serial (UART 3,3 V, 115200 8N1), gravação de cartão SD/eMMC, documentação do SoC e ausência de BIOS/ACPI na maioria das placas Arm",
      },
    ],
    tools: [
      "QEMU (`qemu-system-aarch64 -M virt`) para dar boot sem placa",
      "Toolchain cruzada (Arm GNU Toolchain ou toolchains pré-compiladas da Bootlin)",
      "U-Boot e kernel Linux compilados do código-fonte",
      "Raspberry Pi, BeagleBone ou placa com SoC i.MX/STM32MP como exemplos de hardware",
      "Adaptador USB-serial de 3,3 V e `picocom`/`minicom`",
      "libgpiod e i2c-tools",
    ],
    resources: [
      {
        kind: "curso",
        title: "Bootlin: Embedded Linux system development (slides e laboratórios livres)",
        url: "https://bootlin.com/training/embedded-linux/",
        free: true,
        lang: "en",
        note: "Material de treinamento sob licença livre, com laboratórios passo a passo.",
      },
      {
        kind: "documentacao",
        title: "U-Boot: documentação oficial",
        url: "https://docs.u-boot.org/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: interface i2c-dev para user space",
        url: "https://docs.kernel.org/i2c/dev-interface.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "libgpiod: biblioteca e ferramentas de GPIO pelo dispositivo de caractere",
        url: "https://git.kernel.org/pub/scm/libs/libgpiod/libgpiod.git/",
        free: true,
        lang: "en",
        note: "A API mudou entre versões maiores; confira a versão instalada antes de seguir exemplos.",
      },
      {
        kind: "documentacao",
        title: "Raspberry Pi: documentação oficial",
        url: "https://www.raspberrypi.com/documentation/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Logs de boot são longos e a IA é boa em achar a linha que importa. Cole o log serial completo, do boot ROM ao prompt, e peça para localizar a etapa que falhou e as hipóteses; teste uma de cada vez. Confira nomes de variáveis do U-Boot e opções do kernel na documentação da versão que você usa, e nunca aceite instrução que use o sysfs de GPIO legado em projeto novo.",
      prompt:
        "Atue como engenheiro de Linux embarcado. Minha placa (descreva SoC e placa) não termina o boot. Abaixo está o log completo do console serial, da primeira linha ao travamento, e as variáveis `bootcmd` e `bootargs` do U-Boot. Faça: (1) identifique em que etapa da cadeia (boot ROM, SPL, U-Boot, kernel, init) o boot para; (2) liste as três causas mais prováveis, em ordem, com a evidência no log; (3) diga que comando ou alteração testa cada hipótese; (4) aponte qualquer opção de `bootargs` incoerente (console, root, rootfstype, rootwait). Não invente nomes de arquivos de device tree: se precisar, peça que eu liste a partição de boot. Log: (cole aqui)",
    },
    challenge:
      "Sem placa: compile um kernel para `qemu-system-aarch64 -M virt` com uma toolchain cruzada, crie um initramfs mínimo com BusyBox e dê boot até um shell, mostrando o `dmesg` e o `/proc/cpuinfo`. Depois compile em modo cruzado um programa em C que use a libgpiod e o simulador de GPIO do kernel (`gpio-sim`) dentro do QEMU para ler e alternar uma linha. Com placa, repita o programa num SBC real acionando um LED com resistor, e documente a cadeia de boot da placa a partir do log serial.",
    mastery: [
      "Descreve a cadeia de boot de uma placa concreta e localiza num log serial em que etapa uma falha ocorreu.",
      "Compila em modo cruzado um programa e confirma a arquitetura do binário com `file` e `readelf`.",
      "Dá boot de um kernel próprio em QEMU com rootfs mínimo.",
      "Acessa GPIO pela libgpiod e um dispositivo I2C pelo i2c-dev, sem usar o sysfs de GPIO legado.",
    ],
    selfCheck: [
      {
        question: "Por que existe o SPL antes do U-Boot em muitos SoCs?",
        answer:
          "Logo após o reset, o boot ROM só dispõe da SRAM interna, pequena demais para o U-Boot completo, e a DRAM externa ainda não foi inicializada. O SPL é uma versão reduzida que cabe na SRAM, configura clocks e a controladora de DRAM e então carrega o U-Boot completo (ou diretamente o kernel, em configurações enxutas) para a DRAM.",
      },
      {
        question: "Por que usar libgpiod em vez de escrever em `/sys/class/gpio`?",
        answer:
          "A interface sysfs de GPIO é obsoleta no kernel: usa numeração global instável, não libera linhas quando o processo morre e não oferece leitura de eventos com timestamp de forma adequada. O dispositivo de caractere `/dev/gpiochipN`, usado pela libgpiod, identifica linhas por chip e offset, associa a linha ao processo que a requisitou e oferece eventos de borda, polarização e configuração atômica de várias linhas.",
      },
      {
        question:
          "O que acontece se `bootargs` indica `console=ttyS0` mas a placa usa outra UART como console?",
        answer:
          "O kernel continua o boot, mas as mensagens e o login vão para uma UART que ninguém está lendo, e o console parece travado logo após o U-Boot passar o controle. Corrige-se apontando `console=` para o dispositivo e a velocidade corretos (por exemplo `ttyAMA0` ou `ttymxc0`, conforme o SoC) ou usando o `stdout-path` do device tree.",
      },
    ],
  }),

  defineTopic("programacao-de-sistemas-linux", {
    summary:
      "Programação em C contra a interface do kernel Linux: arquivos e descritores, processos com fork/exec, sinais, pipes, sockets, multiplexação com epoll, threads POSIX, mmap e timers.",
    why: "Num Linux embarcado, a aplicação do produto é um conjunto de processos que conversam entre si e com o hardware por chamadas de sistema. Erros clássicos (processos zumbis, sinal que interrompe uma leitura, descritor vazando, condição de corrida entre threads) só se resolvem entendendo a interface POSIX e Linux. É também a base para ler código de daemons, drivers em user space e serviços de rede.",
    subtopics: [
      {
        id: "programacao-de-sistemas-linux--descritores-e-io",
        text: "Descritores e E/S: `open`, `read`, `write`, `close`, `errno`, leituras e escritas parciais, `O_NONBLOCK`, `O_CLOEXEC` e acompanhamento com `strace`",
      },
      {
        id: "programacao-de-sistemas-linux--processos-fork-exec-wait",
        text: "Processos: `fork`, família `exec`, `waitpid`, processos zumbis e órfãos, códigos de saída, ambiente e `dup2` para redirecionar entrada e saída",
      },
      {
        id: "programacao-de-sistemas-linux--sinais",
        text: "Sinais: `sigaction` em vez de `signal`, máscaras, funções async-signal-safe, `EINTR` e `SA_RESTART`, `signalfd` e o padrão de self-pipe para tratar sinais num laço de eventos",
      },
      {
        id: "programacao-de-sistemas-linux--pipes-fifos-e-ipc",
        text: "IPC: pipes e FIFOs, sockets de domínio Unix, filas de mensagens e memória compartilhada POSIX (`shm_open`) com semáforos; quando usar cada um",
      },
      {
        id: "programacao-de-sistemas-linux--sockets-tcp-udp",
        text: "Sockets TCP e UDP: `socket`, `bind`, `listen`, `accept`, `connect`, `getaddrinfo`, ordem de bytes de rede, `SO_REUSEADDR` e tratamento de conexões encerradas",
      },
      {
        id: "programacao-de-sistemas-linux--epoll-e-laco-de-eventos",
        text: "Multiplexação: `select`, `poll` e `epoll` (disparo por nível × por borda), descritores não bloqueantes e laço de eventos com `timerfd`, `eventfd` e `signalfd`",
      },
      {
        id: "programacao-de-sistemas-linux--threads-posix",
        text: "Threads POSIX: `pthread_create`/`pthread_join`, mutexes, variáveis de condição (sempre em laço contra despertar espúrio), atômicos de C11 e detecção de corridas com ThreadSanitizer",
      },
      {
        id: "programacao-de-sistemas-linux--mmap-e-memoria",
        text: "`mmap`: mapeamento de arquivos, memória anônima e compartilhada, `msync`, e o acesso a registradores por `/dev/mem` (e por que evitá-lo em produto)",
      },
      {
        id: "programacao-de-sistemas-linux--tempo-e-timers",
        text: "Tempo: `clock_gettime` com `CLOCK_MONOTONIC` × `CLOCK_REALTIME`, `clock_nanosleep` com tempo absoluto e `timerfd` para eventos periódicos",
      },
      {
        id: "programacao-de-sistemas-linux--daemons-serial-e-systemd",
        text: "Serviços de produto: porta serial com `termios`, daemon como unidade systemd (`Restart=`, logs no journal) em vez de daemonizar à mão",
      },
    ],
    tools: [
      "GCC ou Clang com `-Wall -Wextra` e sanitizers (`-fsanitize=address,undefined,thread`)",
      "`strace` e `ltrace`",
      "GDB",
      "Valgrind",
      "`ss`, `lsof` e `nc` para inspecionar sockets e descritores",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux man-pages (projeto oficial)",
        url: "https://man7.org/linux/man-pages/",
        free: true,
        lang: "en",
        note: "Seções 2 (chamadas de sistema), 3 (biblioteca) e 7 (visões gerais como `epoll`, `signal`, `socket`).",
      },
      {
        kind: "documentacao",
        title: "epoll(7): visão geral da interface",
        url: "https://man7.org/linux/man-pages/man7/epoll.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "POSIX.1 (The Open Group Base Specifications)",
        url: "https://pubs.opengroup.org/onlinepubs/9699919799/",
        free: true,
        lang: "en",
        note: "Edição publicada de livre consulta; confira no site se há edição mais recente.",
      },
      {
        kind: "documentacao",
        title: "Manual da GNU C Library",
        url: "https://www.gnu.org/software/libc/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Operating Systems: Three Easy Pieces",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar tratamento de erros e de recursos, que é onde código de sistemas costuma falhar. Exija que cada afirmação venha com a página de manual correspondente e confira no man7.org. Valide com `strace`, ThreadSanitizer e Valgrind: se a ferramenta não mostra o problema apontado, questione a resposta.",
      prompt:
        "Atue como revisor de código de sistemas Linux em C. Revise o servidor abaixo (laço com `epoll`, sockets TCP não bloqueantes, uma thread de trabalho e tratamento de `SIGTERM`). Liste, em ordem de gravidade: (1) chamadas cujo retorno não é verificado ou que ignoram `EINTR`, `EAGAIN` e escritas parciais; (2) descritores ou memória que vazam em caminhos de erro; (3) uso de funções não async-signal-safe em handler de sinal; (4) corridas de dados entre as threads; (5) problemas com disparo por borda no `epoll`. Para cada item cite a página de manual (ex.: `epoll(7)`, `signal-safety(7)`) e proponha a correção mínima. Código: (cole aqui)",
    },
    challenge:
      "Escreva em C, no PC, um servidor TCP de telemetria com um único laço `epoll` que atende vários clientes ao mesmo tempo, usa `timerfd` para publicar um resumo a cada segundo, `signalfd` para encerrar limpo com `SIGTERM` e um socket de domínio Unix para comandos locais (`status`, `reset`). Teste com vários `nc` simultâneos, prove com `strace -f` que não há chamadas bloqueantes no laço, rode sob Valgrind sem vazamentos e sob ThreadSanitizer se usar threads. Depois compile em modo cruzado e rode no QEMU ou num SBC.",
    mastery: [
      "Escreve código que trata `EINTR`, `EAGAIN` e escritas parciais sem consultar exemplo.",
      "Implementa um laço de eventos com `epoll` que integra sockets, timers e sinais.",
      "Explica a diferença entre processo e thread em memória, descritores e sinais, e escolhe o modelo para um serviço.",
      "Diagnostica um problema real com `strace` e com sanitizers.",
      "Empacota o serviço como unidade systemd com reinício automático e logs no journal.",
    ],
    selfCheck: [
      {
        question: "Por que não se deve chamar `printf` dentro de um handler de sinal?",
        answer:
          "`printf` não é async-signal-safe: ele usa buffers internos e travas. Se o sinal chegar enquanto o programa principal está dentro de `printf` ou `malloc`, o handler pode corromper o estado ou travar em deadlock. Num handler use apenas funções da lista de `signal-safety(7)`, como `write`, ou só altere uma variável `volatile sig_atomic_t` e trate o evento no laço principal (ou use `signalfd`).",
      },
      {
        question: "O que acontece com um processo filho que termina e cujo pai nunca chama `wait`?",
        answer:
          "Ele vira zumbi: já não executa, mas a entrada na tabela de processos com o código de saída fica guardada até o pai coletá-la com `wait`/`waitpid`. Muitos zumbis esgotam PIDs. Se o pai morrer, o filho é adotado pelo init (ou por um subreaper), que faz a coleta.",
      },
      {
        question:
          "Com `epoll` em modo por borda (`EPOLLET`), por que é obrigatório ler até receber `EAGAIN`?",
        answer:
          "No modo por borda o kernel só notifica quando o estado muda de não pronto para pronto. Se a aplicação lê só parte dos dados disponíveis e volta a esperar, não haverá nova notificação até chegarem mais dados, e o que sobrou no buffer fica parado. Por isso se usa descritor não bloqueante e se lê (ou escreve) em laço até `EAGAIN`.",
      },
    ],
  }),

  defineTopic("buildroot-e-yocto", {
    summary:
      "Como gerar uma imagem Linux reprodutível para o produto: Buildroot para sistemas enxutos e diretos, Yocto Project para distribuições customizadas em escala, com pacotes próprios, camadas e controle de licenças.",
    why: "Instalar pacotes à mão numa placa e copiar o cartão SD não é um processo de engenharia: ninguém consegue reconstruir aquela imagem, corrigir uma vulnerabilidade ou provar quais licenças estão dentro. Sistemas de build geram toolchain, bootloader, kernel e rootfs a partir de configuração versionada. Buildroot e Yocto resolvem isso com filosofias diferentes, e saber quando usar cada um é tão importante quanto saber usá-los.",
    subtopics: [
      {
        id: "buildroot-e-yocto--buildroot-fluxo-basico",
        text: "Buildroot: `make list-defconfigs`, `make <placa>_defconfig`, `make menuconfig`, `make savedefconfig`, o diretório `output/images` e rebuild limpo quando a configuração muda",
      },
      {
        id: "buildroot-e-yocto--buildroot-personalizacao",
        text: "Buildroot sob medida: árvore externa (`BR2_EXTERNAL`), pacote próprio (`Config.in` + `.mk` com `generic-package` ou `cmake-package`), rootfs overlay, scripts post-build e post-image",
      },
      {
        id: "buildroot-e-yocto--yocto-conceitos",
        text: "Yocto Project: BitBake, distribuição de referência Poky, camadas (`meta-*`), `MACHINE`, `DISTRO` e imagem; `local.conf` e `bblayers.conf`",
      },
      {
        id: "buildroot-e-yocto--yocto-receitas-e-camadas",
        text: "Receitas `.bb` e `.bbappend`, classes, tarefas (`do_fetch`, `do_compile`, `do_install`), criação de camada própria e uso do `devtool` para modificar e criar receitas",
      },
      {
        id: "buildroot-e-yocto--cache-sdk-e-reprodutibilidade",
        text: "Builds reprodutíveis: versões travadas das camadas, sstate cache e downloads compartilhados, SDK gerado (`populate_sdk`) para a equipe de aplicação",
      },
      {
        id: "buildroot-e-yocto--licencas-sbom-e-cve",
        text: "Licenças e segurança: `make legal-info` no Buildroot, manifesto de licenças e SPDX no Yocto, verificação de CVEs e política de atualização das camadas",
      },
      {
        id: "buildroot-e-yocto--buildroot-ou-yocto",
        text: "Buildroot × Yocto: tamanho da equipe, gerenciador de pacotes, tempo de build, curva de aprendizado e suporte do fabricante do SoC (BSPs geralmente publicados como camadas Yocto)",
      },
    ],
    tools: [
      "Buildroot (versão estável ou LTS vigente)",
      "Yocto Project com BitBake e `devtool`",
      "QEMU (defconfigs e máquinas `qemu*` prontas nos dois sistemas)",
      "Docker ou contêiner com distribuição suportada para builds estáveis",
      "Git para versionar configuração e camadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do Buildroot",
        url: "https://buildroot.org/downloads/manual/manual.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Yocto Project: documentação oficial",
        url: "https://docs.yoctoproject.org/",
        free: true,
        lang: "en",
        note: "Comece pelo Quick Build da versão vigente; a forma recomendada de obter as camadas mudou em versões recentes.",
      },
      {
        kind: "curso",
        title: "Bootlin: treinamento de Buildroot (slides e laboratórios livres)",
        url: "https://bootlin.com/training/buildroot/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Bootlin: treinamento de Yocto Project (slides e laboratórios livres)",
        url: "https://bootlin.com/training/yocto/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Erros de build do Yocto e do Buildroot são verbosos; a IA ajuda a ler o log de tarefa e a sugerir a variável certa. Sempre informe a versão exata das camadas, porque sintaxe e nomes mudam entre versões (a sintaxe de override do Yocto, por exemplo, mudou). Confira cada variável sugerida na documentação de referência da versão em uso.",
      prompt:
        "Atue como engenheiro de build de Linux embarcado. Uso (Buildroot ou Yocto, com a versão exata) para a máquina (nome). Quero adicionar meu serviço em C, que tem um `CMakeLists.txt`, depende da libgpiod e deve iniciar como unidade systemd. Escreva: (1) o pacote ou receita mínima, explicando cada variável; (2) onde colocar a unidade systemd e como habilitá-la na imagem; (3) como garantir que a licença do meu código e das dependências apareça no manifesto; (4) como iterar rápido sem rebuild completo. Diga explicitamente quais nomes de variáveis eu devo conferir na documentação da minha versão.",
    },
    challenge:
      "Com o Buildroot, gere uma imagem para `qemu_aarch64_virt_defconfig`, adicione por `BR2_EXTERNAL` um pacote próprio em C (o servidor do tópico de programação de sistemas) e um rootfs overlay com configuração, dê boot no QEMU e mostre o serviço rodando. Rode `make legal-info` e liste as licenças da imagem. Opcionalmente, faça o mesmo com o Yocto para uma máquina QEMU, criando uma camada própria com a receita do serviço, e compare tempo de build, tamanho da imagem e esforço.",
    mastery: [
      "Gera do zero uma imagem Buildroot para QEMU a partir de configuração versionada e dá boot.",
      "Escreve um pacote Buildroot e uma receita Yocto para um programa próprio.",
      "Explica camadas, receitas, bbappend e sstate cache no Yocto.",
      "Produz o relatório de licenças da imagem e explica como acompanhar CVEs dos pacotes.",
    ],
    selfCheck: [
      {
        question: "Por que mudar uma opção de toolchain no Buildroot exige rebuild completo?",
        answer:
          "O Buildroot não rastreia quais pacotes são afetados por cada opção: ele constrói cada pacote uma vez e marca como feito. Mudanças em toolchain, arquitetura ou biblioteca C afetam todos os binários, então é preciso `make clean all` para não misturar objetos incompatíveis. Mudanças locais num pacote podem ser refeitas com `make <pacote>-rebuild`.",
      },
      {
        question: "Para que serve um arquivo `.bbappend` no Yocto?",
        answer:
          "Ele estende uma receita existente de outra camada sem copiá-la: adiciona patches, arquivos de configuração, dependências ou altera variáveis. Assim a sua camada personaliza o pacote e continua recebendo atualizações da receita original quando a camada de origem é atualizada.",
      },
    ],
  }),

  defineTopic("device-tree-e-drivers-de-kernel", {
    summary:
      "Descrever hardware em device tree (`.dts`, `.dtsi`, overlays) e escrever drivers de kernel: módulos, platform drivers ligados por `compatible`, recursos gerenciados, interrupções, dispositivos de caractere e interfaces em sysfs e `/dev`.",
    why: "Placas customizadas sempre trazem algum periférico que o kernel não conhece ou que está ligado de outro jeito, e a solução passa por ajustar o device tree e, às vezes, escrever ou adaptar um driver. Saber reaproveitar os subsistemas existentes (GPIO, I2C, IIO, regmap) evita drivers enormes e difíceis de manter. Mesmo quem não escreve drivers precisa ler device trees para integrar hardware.",
    subtopics: [
      {
        id: "device-tree-e-drivers-de-kernel--sintaxe-dts-e-dtsi",
        text: "Sintaxe: nós e propriedades, `reg` com `#address-cells`/`#size-cells`, `interrupts`, phandles e rótulos, `status`, inclusão de `.dtsi` do SoC e `.dts` da placa, compilação com `dtc`",
      },
      {
        id: "device-tree-e-drivers-de-kernel--compatible-e-bindings",
        text: "`compatible` e casamento com o driver (`of_match_table`), bindings em YAML (dt-schema) e validação com `make dt_binding_check` e `make dtbs_check`",
      },
      {
        id: "device-tree-e-drivers-de-kernel--overlays",
        text: "Overlays (`.dtbo`): fragmentos que alteram a árvore base, aplicação pelo U-Boot ou pelo firmware da placa (ex.: `dtoverlay=` no Raspberry Pi) e inspeção da árvore viva em `/proc/device-tree`",
      },
      {
        id: "device-tree-e-drivers-de-kernel--modulos-do-kernel",
        text: "Módulos: `module_init`/`module_exit`, `MODULE_LICENSE`, Makefile Kbuild fora da árvore, `insmod`, `modprobe`, `rmmod`, `modinfo`, `dmesg` e assinatura de módulos com Secure Boot",
      },
      {
        id: "device-tree-e-drivers-de-kernel--platform-driver",
        text: "Platform driver: `struct platform_driver`, `probe`/`remove`, recursos gerenciados `devm_*`, mapeamento de registradores (`devm_platform_ioremap_resource`) e leitura de propriedades do nó",
      },
      {
        id: "device-tree-e-drivers-de-kernel--interrupcoes-e-concorrencia",
        text: "Interrupções e concorrência no kernel: `devm_request_irq`, IRQ em thread, contexto atômico (não dormir com spinlock), spinlock × mutex e filas de trabalho",
      },
      {
        id: "device-tree-e-drivers-de-kernel--character-device",
        text: "Dispositivo de caractere: `misc_register` ou `alloc_chrdev_region` + `cdev_add`, `file_operations`, `copy_to_user`/`copy_from_user`, `ioctl` e criação do nó em `/dev` pelo udev",
      },
      {
        id: "device-tree-e-drivers-de-kernel--sysfs-e-subsistemas",
        text: "Atributos em sysfs (`DEVICE_ATTR_RW`) e preferência pelos subsistemas existentes: drivers de cliente I2C/SPI, GPIO, IIO para sensores, regmap para registradores",
      },
      {
        id: "device-tree-e-drivers-de-kernel--depuracao-no-kernel",
        text: "Depuração: `dev_info`/`dev_dbg` com dynamic debug, ftrace, leitura de oops e uso do Elixir Cross Referencer para navegar no código do kernel",
      },
    ],
    tools: [
      "QEMU com kernel próprio (nunca teste módulo novo no kernel da sua máquina de trabalho)",
      "`dtc` e `fdtdump`",
      "Elixir Cross Referencer (elixir.bootlin.com)",
      "Kbuild e cabeçalhos do kernel alvo",
      "`dmesg`, ftrace e `trace-cmd`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kernel Linux: Device Tree usage model",
        url: "https://docs.kernel.org/devicetree/usage-model.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: como escrever bindings em schema",
        url: "https://docs.kernel.org/devicetree/bindings/writing-schema.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: Driver API",
        url: "https://docs.kernel.org/driver-api/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Bootlin: Linux kernel and driver development (slides e laboratórios livres)",
        url: "https://bootlin.com/training/kernel/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Elixir Cross Referencer: código do kernel navegável",
        url: "https://elixir.bootlin.com/linux/latest/source",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "APIs internas do kernel mudam a cada versão e a IA costuma sugerir funções renomeadas ou removidas. Peça explicações de conceito e revisão de padrões (uso de `devm_*`, contexto atômico, caminhos de erro), mas confira cada função no Elixir para a versão exata do seu kernel e compile com avisos ligados. Teste sempre em QEMU.",
      prompt:
        "Atue como mantenedor de drivers do kernel Linux. Abaixo está meu platform driver (para a versão de kernel que informo), o nó do device tree e o binding YAML. Revise: (1) se o `compatible` do nó casa com a `of_match_table` e se o binding descreve todas as propriedades usadas; (2) recursos não gerenciados que vazam em caminhos de erro do `probe` e onde `devm_*` resolve; (3) chamadas que podem dormir em contexto atômico (handler de IRQ, seção com spinlock); (4) cópias entre user e kernel space sem verificação; (5) se algum subsistema existente (IIO, regmap, misc) tornaria o driver menor. Para cada função citada, diga que devo conferir a assinatura no Elixir para minha versão. Código: (cole aqui)",
    },
    challenge:
      "Em QEMU (`-M virt`, kernel próprio), escreva um módulo fora da árvore que registre um platform driver casado por `compatible` com um nó que você adiciona ao device tree (extraia a árvore com `-machine dumpdtb`, edite, recompile com `dtc` e passe com `-dtb`). No `probe`, leia uma propriedade própria do nó e crie um misc device `/dev/meudev` com `read`, `write` e um `ioctl` de reset sobre um buffer interno, mais um atributo sysfs com o contador de escritas. Prove o funcionamento com um programa em user space e mostre `rmmod` sem vazamentos nem avisos no `dmesg`.",
    mastery: [
      "Lê e modifica um device tree de placa, incluindo overlays, e explica cada propriedade usada.",
      "Escreve um platform driver com `probe`/`remove` corretos e recursos `devm_*`.",
      "Implementa um dispositivo de caractere com `read`, `write` e `ioctl` seguros.",
      "Identifica quando usar um subsistema existente em vez de um dispositivo de caractere próprio.",
      "Depura um driver com mensagens dinâmicas e ftrace, e interpreta um oops.",
    ],
    selfCheck: [
      {
        question: "Como o kernel decide que driver usar para um nó do device tree?",
        answer:
          "Na inicialização, nós com `compatible` viram dispositivos (por exemplo platform devices ou clientes I2C/SPI no barramento pai). Cada driver registra uma tabela `of_match_table` com strings compatíveis; o núcleo do modelo de drivers compara as strings do nó, da mais específica para a mais genérica, com as tabelas registradas e chama o `probe` do driver que casar. Nós com `status` diferente de `okay` são ignorados.",
      },
      {
        question:
          "Por que não se pode chamar `copy_from_user` ou `kmalloc(..., GFP_KERNEL)` segurando um spinlock?",
        answer:
          "Essas funções podem dormir: `copy_from_user` pode provocar falta de página e `GFP_KERNEL` pode esperar por memória. Segurando um spinlock o código está em contexto atômico, com preempção desabilitada; dormir ali pode travar o processador ou causar deadlock, e o kernel reporta o erro de dormir em contexto atômico. Use mutex quando a seção pode dormir, ou faça a cópia fora da trava.",
      },
      {
        question: "O que os recursos `devm_*` resolvem num driver?",
        answer:
          "Eles associam o recurso (memória, mapeamento de registradores, IRQ, clocks) ao dispositivo e o liberam automaticamente quando o `probe` falha ou o driver é desvinculado, na ordem inversa da aquisição. Isso elimina a maior parte dos caminhos de erro manuais e dos vazamentos em `probe` e `remove`.",
      },
    ],
  }),

  defineTopic("atualizacao-e-operacao-de-linux-embarcado", {
    summary:
      "Manter uma frota de Linux embarcado viva em campo: atualização A/B com rollback automático, rootfs somente leitura, sistemas de arquivos resistentes a queda de energia, watchdog e logs remotos.",
    why: "Um dispositivo em campo vai receber atualizações de segurança por anos, e cada atualização é uma chance de transformar o produto em peso de papel se a energia cair no meio ou a nova versão não subir. Um esquema de atualização atômica com rollback, um rootfs que não se corrompe e um watchdog que realmente detecta travamentos são o que separa um protótipo de um produto operável.",
    subtopics: [
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--estrategias-a-b-e-recovery",
        text: "Estratégias: A/B (duas cópias do sistema, troca atômica de slot) × cópia única com sistema de recuperação, atualização de imagem inteira × por arquivo × delta",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--rollback-e-bootcount",
        text: "Rollback automático: contador de boot no bootloader (`bootcount`, `bootlimit`, `altbootcmd` no U-Boot), marcar o slot como bom só depois de verificações de saúde",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--ferramentas-de-atualizacao",
        text: "Ferramentas de atualização como exemplos: RAUC, SWUpdate e Mender; pacotes assinados, verificação antes de instalar e integração com Buildroot e Yocto",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--rootfs-somente-leitura",
        text: "Rootfs somente leitura (squashfs ou ext4 montado `ro`), overlayfs ou tmpfs para o que precisa mudar, partição de dados separada e configuração que sobrevive à atualização",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--armazenamento-e-energia",
        text: "Armazenamento: eMMC e cartão SD (ext4, desgaste, gerenciamento interno) × NAND bruta (UBI/UBIFS), escrita atômica de arquivos (escrever, `fsync`, renomear) e queda de energia",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--watchdog",
        text: "Watchdog: hardware via `/dev/watchdog`, `RuntimeWatchdogSec` do systemd e watchdog por serviço (`WatchdogSec` com `sd_notify`), cobrindo travamentos de aplicação e de kernel",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--logs-e-telemetria-remota",
        text: "Logs e observabilidade: journald persistente ou volátil, limites de tamanho, envio remoto (`systemd-journal-upload`, rsyslog), métricas de saúde e causa do último reboot",
      },
      {
        id: "atualizacao-e-operacao-de-linux-embarcado--seguranca-operacional",
        text: "Operação segura: sem senha padrão nem SSH aberto em produção, acesso de manutenção controlado, acompanhamento de CVEs e SBOM da imagem para decidir quando atualizar",
      },
    ],
    tools: [
      "RAUC (ou SWUpdate/Mender como alternativas)",
      "U-Boot com `bootcount` habilitado",
      "systemd (watchdog, journald, unidades de verificação de saúde)",
      "Buildroot ou Yocto para gerar as imagens e os pacotes de atualização",
      "QEMU para testar falhas de atualização sem risco",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "RAUC: documentação oficial",
        url: "https://rauc.readthedocs.io/",
        free: true,
        lang: "en",
        note: "A seção de conceitos explica slots, A/B e integração com bootloaders, útil mesmo para quem usar outra ferramenta.",
      },
      {
        kind: "documentacao",
        title: "U-Boot: documentação oficial (bootcount e variáveis de boot)",
        url: "https://docs.u-boot.org/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel Linux: Watchdog API",
        url: "https://docs.kernel.org/watchdog/watchdog-api.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "systemd: manuais (systemd.service, journald.conf, systemd-system.conf)",
        url: "https://www.freedesktop.org/software/systemd/man/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Yocto Project: documentação (rootfs somente leitura, gestão de CVEs)",
        url: "https://docs.yoctoproject.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como advogada do diabo do seu esquema de atualização: descreva a sequência de passos e peça para ela cortar a energia em cada um. Para cada ponto de falha apontado, escreva um teste em QEMU. Confira variáveis do U-Boot e opções do systemd na documentação da versão em uso.",
      prompt:
        "Atue como engenheiro de confiabilidade de Linux embarcado. Descrevo abaixo meu esquema de atualização: layout de partições, passos do instalador, como o bootloader escolhe o slot, quando o slot é marcado como bom e como o watchdog está configurado. Para cada passo, responda: (1) o que acontece se a energia cair exatamente ali; (2) o que acontece se a nova versão der boot mas a aplicação travar; (3) o que acontece se a nova versão não montar a partição de dados; (4) se há algum caminho em que o dispositivo fica sem sistema bootável. Proponha a correção mínima para cada falha e um teste reproduzível em QEMU. Esquema: (cole aqui)",
    },
    challenge:
      "Em QEMU, monte com Buildroot (partindo de `qemu_aarch64_virt_defconfig`) uma imagem com U-Boot, duas partições de rootfs somente leitura e uma partição de dados gravável. Implemente a escolha de slot com `bootcount`/`bootlimit`/`altbootcmd` e um serviço systemd que marca o slot como bom só se a aplicação responder. Prove três cenários com logs: atualização bem-sucedida, imagem nova que trava e volta sozinha para o slot anterior após o limite de tentativas, e serviço travado reiniciado pelo `WatchdogSec`. Alternativa mais leve: implemente a lógica de decisão A/B como máquina de estados em C ou Python com testes que cobrem cada ponto de queda de energia.",
    mastery: [
      "Desenha um esquema A/B com rollback e explica o comportamento em cada ponto de queda de energia.",
      "Configura rootfs somente leitura com dados persistentes separados e configuração preservada entre atualizações.",
      "Configura watchdog de hardware e por serviço e demonstra a recuperação de um travamento.",
      "Define o que é registrado, onde fica e como chega ao servidor, com limite de uso de armazenamento.",
    ],
    selfCheck: [
      {
        question:
          "Por que o slot novo só deve ser marcado como bom depois que a aplicação confirma que está saudável, e não logo após o kernel subir?",
        answer:
          "Porque o kernel subir não prova que o produto funciona: a aplicação pode travar, não achar a partição de dados ou não conectar ao servidor. Se o slot for marcado cedo, o bootloader nunca mais volta para a versão anterior e o dispositivo fica preso numa versão quebrada. Marcando só depois das verificações de saúde, um travamento leva a reinicializações (por watchdog) que esgotam o contador e disparam o rollback.",
      },
      {
        question:
          "Como gravar um arquivo de configuração de forma que uma queda de energia não deixe o arquivo pela metade?",
        answer:
          "Escreve-se o conteúdo num arquivo temporário no mesmo sistema de arquivos, chama-se `fsync` nele, renomeia-se o temporário sobre o original com `rename` (atômico no mesmo sistema de arquivos) e, para garantir a renomeação, chama-se `fsync` no diretório. Assim, após a queda existe ou o arquivo antigo inteiro ou o novo inteiro.",
      },
    ],
  }),

  defineTopic("linux-de-tempo-real-e-desempenho", {
    summary:
      "Quando e como usar Linux com requisitos de tempo: fontes de latência, o PREEMPT_RT (hoje incorporado ao kernel principal), políticas de escalonamento de tempo real, medição com cyclictest, isolamento de CPU e análise de desempenho.",
    why: "Linux comum é otimizado para vazão média, não para o pior caso, e uma aplicação de controle ou aquisição que perde um prazo de vez em quando pode ser pior que uma lenta. Com o kernel certo, prioridades corretas, memória travada e CPUs isoladas, Linux atende muitos requisitos de tempo real brando e firme. Saber medir a latência de pior caso, e reconhecer quando um MCU dedicado ainda é a resposta, evita decisões de arquitetura caras.",
    subtopics: [
      {
        id: "linux-de-tempo-real-e-desempenho--fontes-de-latencia",
        text: "Fontes de latência: seções com interrupções ou preempção desabilitadas, interrupções de gerenciamento do firmware, estados de economia de energia da CPU, escalonamento de frequência, faltas de página e efeitos de cache",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--modelos-de-preempcao-e-preempt-rt",
        text: "Modelos de preempção do kernel e o PREEMPT_RT, hoje incorporado ao kernel principal para as arquiteturas suportadas: interrupções em threads, spinlocks que dormem (rt_mutex) e herança de prioridade",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--politicas-de-escalonamento",
        text: "Políticas de escalonamento: `SCHED_OTHER`, `SCHED_FIFO`, `SCHED_RR` (prioridades 1 a 99) e `SCHED_DEADLINE`; `chrt`, `sched_setattr` e o limite de throttling de tarefas RT (`sched_rt_runtime_us`)",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--medicao-com-cyclictest",
        text: "Medição de latência: `cyclictest` (pacote rt-tests) com histograma, sob carga (`stress-ng`, `hackbench`), duração longa e comparação entre kernels; rastreadores `timerlat` e `osnoise` com `rtla`",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--isolamento-de-cpu",
        text: "Isolamento de CPU: `isolcpus`, `nohz_full`, `rcu_nocbs`, afinidade de IRQ (`/proc/irq/*/smp_affinity`), cpusets e `taskset` para dedicar núcleos à tarefa crítica",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--aplicacao-de-tempo-real",
        text: "Aplicação de tempo real: `mlockall(MCL_CURRENT | MCL_FUTURE)`, pré-alocação e pré-falta de pilha e heap, laço com `clock_nanosleep` e `TIMER_ABSTIME`, mutex com `PTHREAD_PRIO_INHERIT` e nada de E/S bloqueante no caminho crítico",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--analise-de-desempenho",
        text: "Análise de desempenho: `perf stat`/`perf record`, ftrace e `trace-cmd` com KernelShark, e como ler um rastro para achar a origem de um pico de latência",
      },
      {
        id: "linux-de-tempo-real-e-desempenho--linux-mais-mcu",
        text: "Arquiteturas híbridas: SoC com núcleo Cortex-A e Cortex-M (remoteproc e RPMsg) ou MCU externo para o laço de controle, deixando o Linux com rede e interface",
      },
    ],
    tools: [
      "rt-tests (`cyclictest`, `hackbench`)",
      "`rtla` com os rastreadores `timerlat` e `osnoise`",
      "`stress-ng` para gerar carga",
      "`perf`, ftrace, `trace-cmd` e KernelShark",
      "`chrt` e `taskset`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Linux Foundation: wiki do projeto Real-Time Linux",
        url: "https://wiki.linuxfoundation.org/realtime/start",
        free: true,
        lang: "en",
        note: "Guias de configuração, de aplicação de tempo real e das ferramentas rt-tests.",
      },
      {
        kind: "documentacao",
        title: "sched(7): políticas e prioridades de escalonamento",
        url: "https://man7.org/linux/man-pages/man7/sched.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Documentação do kernel Linux (rastreadores, rtla e escalonador)",
        url: "https://docs.kernel.org/",
        free: true,
        lang: "en",
        note: "Procure por timerlat, osnoise, rtla e sched-deadline na versão do seu kernel.",
      },
      {
        kind: "ferramenta",
        title: "rt-tests: código-fonte do cyclictest e ferramentas relacionadas",
        url: "https://git.kernel.org/pub/scm/utils/rt-tests/rt-tests.git/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para interpretar histogramas e rastros e para revisar o código do laço de tempo real, mas nunca aceite um número de latência como meta sem medir no seu hardware, sob carga e por tempo longo. Confira opções de kernel e de linha de comando na documentação da sua versão: nomes e padrões mudaram ao longo da incorporação do PREEMPT_RT.",
      prompt:
        "Atue como engenheiro de Linux de tempo real. Tenho um laço de controle de 1 kHz numa placa (descreva SoC, número de núcleos e kernel com o modelo de preempção). Abaixo estão o código do laço, a linha de comando do kernel e o resultado do `cyclictest` (latência mínima, média, máxima e histograma) com e sem carga de `stress-ng`. Analise: (1) se a latência máxima é compatível com o período e qual margem resta; (2) erros no código que podem causar picos (falta de `mlockall`, alocação ou E/S no laço, `clock_nanosleep` relativo, mutex sem herança); (3) que isolamento de CPU e afinidade de IRQ aplicar e como verificar; (4) como usar `rtla timerlat` ou ftrace para achar a causa do pior pico. Indique o que eu preciso medir para confirmar cada hipótese. Dados: (cole aqui)",
    },
    challenge:
      "Num PC, VM ou SBC, meça com `cyclictest` (por pelo menos 30 minutos, com histograma) a latência de um kernel com preempção padrão e de um kernel com PREEMPT_RT habilitado, primeiro sem carga e depois com `stress-ng` em todos os núcleos. Em seguida, isole um núcleo (`isolcpus`, `nohz_full`, afinidade de IRQ), rode lá um laço periódico em C com `SCHED_FIFO`, `mlockall` e `clock_nanosleep` absoluto, registre o atraso de cada ciclo e apresente uma tabela comparando latência máxima nos cenários. Em VM os números absolutos não valem para hardware real: registre essa limitação.",
    mastery: [
      "Explica o que o PREEMPT_RT muda no kernel e por que isso reduz a latência de pior caso.",
      "Mede latência com `cyclictest` sob carga e interpreta o histograma, focando no máximo.",
      "Escreve um laço periódico de tempo real em C com política, prioridade, memória travada e tempo absoluto corretos.",
      "Isola um núcleo para a tarefa crítica e demonstra a melhora com medição.",
      "Decide, com dados, quando o requisito pede um MCU dedicado em vez de Linux.",
    ],
    selfCheck: [
      {
        question: "Por que olhar a latência média do `cyclictest` é enganoso para tempo real?",
        answer:
          "Tempo real é sobre o pior caso: um prazo perdido raramente pode bastar para falhar o sistema. A média pode ser excelente enquanto picos raros, causados por interrupções, faltas de página ou gerenciamento de energia, estouram o período. Por isso se analisa a latência máxima e a cauda do histograma, em testes longos e sob carga representativa.",
      },
      {
        question:
          "Para que serve `mlockall(MCL_CURRENT | MCL_FUTURE)` numa aplicação de tempo real?",
        answer:
          "Ele trava na RAM todas as páginas atuais e futuras do processo, impedindo que sejam enviadas para swap ou descartadas. Assim o caminho crítico não sofre faltas de página maiores, que podem levar muito tempo. Combina-se com pré-alocação e com tocar a pilha e os buffers antes de entrar no laço, para que as páginas já existam fisicamente.",
      },
      {
        question:
          "Uma tarefa `SCHED_FIFO` de prioridade 99 em laço infinito sem bloquear pode travar o sistema?",
        answer:
          "Pode deixar o núcleo onde roda inutilizável para tarefas de prioridade menor, porque `SCHED_FIFO` não tem fatia de tempo: ela só cede a CPU ao bloquear, ceder explicitamente ou ser preemptada por prioridade maior. O mecanismo de throttling de tarefas RT do kernel reserva por padrão uma pequena parcela de tempo para as demais, mas não se deve depender disso; o laço deve bloquear a cada período, por exemplo com `clock_nanosleep`.",
      },
    ],
  }),
];
