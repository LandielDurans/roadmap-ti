import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_01: Topic[] = [
  defineTopic("estruturas-de-dados-e-memoria", {
    summary:
      "Como dados viram bits e bytes na memória e como organizá-los: bases numéricas, complemento de dois, ponto flutuante e fixo, stack e heap, estruturas de dados essenciais e análise de complexidade.",
    why: "Firmware roda com poucos kilobytes de RAM e sem rede de proteção: entender como cada byte é representado e onde ele mora evita overflow silencioso, corrupção de stack e algoritmos lentos demais para um MCU. Ring buffers, filas e tabelas de busca estão em todo driver e protocolo. É também a base cobrada em entrevistas técnicas de qualquer área de software.",
    subtopics: [
      {
        id: "estruturas-de-dados-e-memoria--sistemas-numericos",
        text: "Sistemas numéricos: binário, hexadecimal, octal e conversão rápida (um dígito hexadecimal = 4 bits)",
        legacyRef: "t1#0",
      },
      {
        id: "estruturas-de-dados-e-memoria--complemento-de-dois-e-overflow",
        text: "Complemento de dois, inteiros com e sem sinal (`uint8_t`, `int32_t`) e overflow: aritmética modular bem definida em `unsigned`, comportamento indefinido em `signed`",
        legacyRef: "t1#1",
      },
      {
        id: "estruturas-de-dados-e-memoria--stack-heap-e-fragmentacao",
        text: "Stack × heap: alocação estática, automática e dinâmica, ciclo de vida das variáveis e fragmentação de memória",
        legacyRef: "t1#2",
      },
      {
        id: "estruturas-de-dados-e-memoria--estruturas-essenciais",
        text: "Estruturas essenciais: arrays, ring buffers (filas circulares), listas ligadas e tabelas hash",
        legacyRef: "t1#3",
      },
      {
        id: "estruturas-de-dados-e-memoria--complexidade-big-o",
        text: "Análise de complexidade de tempo e espaço (Big-O) aplicada a código real, incluindo o custo escondido de laços aninhados e cópias",
        legacyRef: "t1#4",
      },
      {
        id: "estruturas-de-dados-e-memoria--logica-de-programacao",
        text: "Lógica de programação: decomposição de problemas, pseudocódigo, condicionais, laços, funções, invariantes de laço e casos de borda",
      },
      {
        id: "estruturas-de-dados-e-memoria--bits-mascaras-e-endianness",
        text: "Bits, máscaras e deslocamentos, e endianness (little-endian × big-endian) ao montar um valor de 16 ou 32 bits a partir de bytes lidos de um sensor",
      },
      {
        id: "estruturas-de-dados-e-memoria--ponto-flutuante-e-ponto-fixo",
        text: "Ponto flutuante IEEE 754 (sinal, expoente, mantissa), erros de arredondamento, por que não comparar `float` com `==`, e ponto fixo (formato Q, ex.: Q15) para MCUs sem FPU",
      },
      {
        id: "estruturas-de-dados-e-memoria--mapa-de-memoria-de-um-programa",
        text: "Mapa de memória de um programa: `.text`, `.rodata`, `.data`, `.bss`, heap e stack; ponteiros como endereços e `sizeof`",
      },
      {
        id: "estruturas-de-dados-e-memoria--busca-e-ordenacao",
        text: "Busca linear e binária, ordenação (inserção, merge sort, quicksort) e por que a ordenação por inserção vence em vetores pequenos ou quase ordenados",
      },
      {
        id: "estruturas-de-dados-e-memoria--pilhas-filas-e-arvores",
        text: "Pilhas, filas, árvores binárias de busca e heap binário (fila de prioridade usada em agendadores e temporizadores de software)",
      },
    ],
    tools: [
      "GCC ou Clang com `-Wall -Wextra` e sanitizers (`-fsanitize=address,undefined`)",
      "Python Tutor para visualizar memória de programas em C e Python",
      "Compiler Explorer para ver o assembly gerado",
      "Valgrind para vazamentos de memória",
      "Python para prototipar algoritmos",
    ],
    resources: [
      {
        kind: "curso",
        title: "CS50x (Harvard): memória, ponteiros e estruturas de dados em C",
        url: "https://cs50.harvard.edu/x/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.006: Introduction to Algorithms",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Python Tutor: visualização de execução e memória",
        url: "https://pythontutor.com/",
        free: true,
        lang: "en",
        note: "Também aceita C e C++; mostra stack, heap e ponteiros passo a passo.",
      },
      {
        kind: "documentacao",
        title: "cppreference: tipos aritméticos e conversões em C",
        url: "https://en.cppreference.com/w/c",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente a estrutura você mesmo e use a IA como revisora de casos de borda e geradora de testes. Rode cada teste sugerido com sanitizers ligados; não aceite uma explicação de complexidade sem conseguir refazê-la contando operações.",
      prompt:
        "Implementei um ring buffer em C (código abaixo) para receber bytes de uma ISR de UART, com um único produtor (a ISR) e um único consumidor (o laço principal). Não reescreva o código. (1) Encontre bugs de índice (off-by-one, confusão entre cheio e vazio), overflow de contadores e casos de borda. (2) Diga se ele é seguro com produtor em ISR e consumidor no laço principal e explique por quê, lembrando que `volatile` não garante atomicidade. (3) Proponha 8 casos de teste unitário com entrada e saída esperada. (4) Informe a complexidade de tempo e espaço de cada operação.\n\n```c\n// cole seu código aqui\n```",
    },
    challenge:
      "Implemente em C, sem `malloc`, um ring buffer de bytes com capacidade potência de 2 (índice com máscara em vez de `%`) e as funções `rb_push`, `rb_pop` e `rb_count`. Teste no PC com pelo menos 10 asserts (vazio, cheio, volta dos índices, push recusado quando cheio, pop recusado quando vazio). Compile com `-std=c17 -Wall -Wextra -fsanitize=address,undefined` sem avisos. Extra: meça com `clock()` a diferença entre busca linear e binária num vetor ordenado de 1 milhão de inteiros e relacione o resultado com O(n) e O(log n).",
    mastery: [
      "Converte valores de 8 bits entre binário, hexadecimal e decimal de cabeça e sabe que −1 em complemento de dois de 8 bits é `0xFF`.",
      "Explica stack × heap e por que firmware costuma evitar alocação dinâmica depois da inicialização.",
      "Implementa e testa ring buffer, lista ligada e tabela hash simples em C.",
      "Estima a complexidade de um trecho de código e encontra um laço O(n²) escondido.",
      "Monta um `uint16_t` a partir de dois bytes respeitando a endianness indicada no datasheet.",
    ],
    selfCheck: [
      {
        question: "O que acontece em `uint8_t x = 250; x += 10;` e em `int8_t y = 127; y++;`?",
        answer:
          "`x` vira 4: a conta é feita em `int` (260) e a conversão para `uint8_t` é definida como módulo 256. Em `y`, o incremento também é feito em `int` (128), e converter 128 para `int8_t`, que não comporta o valor, tem resultado definido pela implementação (no GCC, −128). Já o overflow de uma operação feita diretamente em `int` é comportamento indefinido.",
      },
      {
        question: "Por que ring buffers costumam ter capacidade potência de 2?",
        answer:
          "Porque o índice pode ser calculado com `& (N − 1)` em vez de `% N`, o que é barato mesmo em MCUs sem divisão em hardware. Também permite usar contadores `unsigned` que correm livremente: a quantidade de elementos é `head − tail`, que continua correta quando os contadores dão a volta.",
      },
      {
        question: "O que acontece num estouro de stack num MCU sem MMU?",
        answer:
          "A stack cresce sobre a região vizinha (normalmente `.bss` ou heap) e sobrescreve dados em silêncio, sem falha de página como num PC. O sintoma aparece longe da causa: variáveis mudando sozinhas ou HardFault. Detecta-se com padrão de preenchimento (stack painting), canários, a MPU quando disponível e a análise de uso de stack do compilador (`-fstack-usage`).",
      },
    ],
  }),

  defineTopic("linux-e-terminal", {
    summary:
      "Usar Linux pelo terminal com confiança: sistema de arquivos e permissões, processos e systemd, Bash scripting, SSH, redes no dia a dia e acesso a dispositivos seriais e USB.",
    why: "Toolchains de embarcados, servidores, CI, placas com Embedded Linux e a maioria dos SDKs são mais fáceis (ou só funcionam bem) no terminal Linux. Automatizar tarefas repetitivas com scripts economiza horas toda semana, e diagnosticar uma placa remota por SSH é rotina da área. Quem domina o terminal depende menos de interfaces gráficas que mudam a cada versão.",
    subtopics: [
      {
        id: "linux-e-terminal--hierarquia-e-permissoes",
        text: "Hierarquia de diretórios (`/dev`, `/proc`, `/sys`, `/etc`), permissões (`chmod`/`chown`, notação octal e simbólica) e usuários e grupos",
        legacyRef: "t2#0",
      },
      {
        id: "linux-e-terminal--processos-e-systemd",
        text: "Processos (`ps`, `top`/`htop`, `kill` e sinais) e serviços com systemd (`systemctl`, unidades e timers, `journalctl`)",
        legacyRef: "t2#1",
      },
      {
        id: "linux-e-terminal--bash-scripting",
        text: "Bash scripting: pipes, redirecionamento, `grep`, `awk`, `sed`, códigos de saída, `set -euo pipefail` e automação de rotinas",
        legacyRef: "t2#2",
      },
      {
        id: "linux-e-terminal--ssh-e-acesso-remoto",
        text: "SSH, par de chaves pública/privada, `~/.ssh/config`, `scp`/`rsync` e acesso remoto a dispositivos",
        legacyRef: "t2#3",
      },
      {
        id: "linux-e-terminal--redes-na-pratica",
        text: "Redes na prática: IP, máscara, DNS, portas (`ss`), `ping`, `curl` e captura com `tcpdump`/Wireshark",
        legacyRef: "t2#4",
      },
      {
        id: "linux-e-terminal--ambiente-e-pacotes",
        text: "Ambiente de trabalho: distribuição em máquina física, VM ou WSL2 no Windows; gerenciadores de pacotes (`apt`, `dnf`, `pacman`) e atualização segura",
      },
      {
        id: "linux-e-terminal--navegacao-e-arquivos",
        text: "Navegação e arquivos: `ls`, `cd`, `find`, `cp`, `mv`, `rm` (sem lixeira e sem desfazer), links simbólicos, `tar`, curingas (globbing) e `less`",
      },
      {
        id: "linux-e-terminal--editores-de-terminal",
        text: "Editar no terminal: `nano` para começar e o básico de `vim` (modos, `:wq`, busca com `/`), porque placas e servidores remotos raramente têm editor gráfico",
      },
      {
        id: "linux-e-terminal--variaveis-de-ambiente-e-path",
        text: "Variáveis de ambiente, `PATH`, `export`, `~/.bashrc`, `which` e o diagnóstico de 'comando não encontrado' depois de instalar uma toolchain",
      },
      {
        id: "linux-e-terminal--dispositivos-seriais-e-usb",
        text: "Dispositivos seriais e USB: `/dev/ttyUSB*` e `/dev/ttyACM*`, grupo de acesso (como `dialout`, o nome varia por distribuição), `dmesg`, `lsusb`, regras `udev` e `picocom` ou `minicom`",
      },
      {
        id: "linux-e-terminal--produtividade",
        text: "Produtividade: `tmux` (sessões que sobrevivem à queda do SSH), busca no histórico com `Ctrl+R`, aliases e `man` ou `--help` como primeira fonte",
      },
    ],
    tools: [
      "Bash e utilitários GNU (`grep`, `awk`, `sed`, `find`)",
      "ShellCheck para revisar scripts",
      "tmux",
      "OpenSSH e rsync",
      "systemd (`systemctl`, `journalctl`)",
      "picocom ou minicom para consoles seriais",
    ],
    resources: [
      {
        kind: "curso",
        title: "The Missing Semester of Your CS Education (MIT): shell, scripts e ferramentas",
        url: "https://missing.csail.mit.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages (projeto oficial)",
        url: "https://man7.org/linux/man-pages/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Linux Foundation: Introduction to Linux (LFS101)",
        url: "https://training.linuxfoundation.org/training/introduction-to-linux/",
        free: true,
        lang: "en",
        note: "Curso introdutório gratuito; exige cadastro.",
      },
      {
        kind: "curso",
        title: "Ubuntu: The Linux command line for beginners",
        url: "https://ubuntu.com/tutorials/command-line-for-beginners",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft Learn: Subsistema do Windows para Linux (WSL)",
        url: "https://learn.microsoft.com/windows/wsl/",
        free: true,
        lang: "en",
        note: "Para quem usa Windows; a documentação tem versão em português.",
      },
    ],
    ai: {
      strategy:
        "Nunca rode um comando gerado por IA sem entender cada parte. Peça a explicação item a item, o que o comando altera e como testá-lo em modo seguro, e confirme as opções na página de manual (`man`). Desconfie de qualquer coisa com `sudo`, `rm -rf`, `dd` ou `curl ... | sh`.",
      prompt:
        "Sou iniciante em Linux. Vou colar um comando ou script que encontrei: [cole aqui]. Antes que eu rode: (1) explique cada parte (comando, opção, pipe, redirecionamento, variável); (2) diga exatamente o que ele altera no sistema e se há algo destrutivo, irreversível ou que exija `sudo`; (3) mostre como testá-lo de forma segura (ex.: trocar `rm` por `echo`, usar `rsync --dry-run`, rodar num diretório temporário); (4) indique a página de manual que confirma cada opção. Se houver jeito mais simples e seguro de fazer a mesma coisa, mostre.",
    },
    challenge:
      "Sem hardware (VM, WSL2 ou contêiner): escreva um script Bash `coleta.sh` que (a) recebe um diretório como argumento e valida que ele existe; (b) encontra os arquivos `.log` modificados nas últimas 24 horas; (c) extrai com `grep` e `awk` as linhas com `ERROR` e conta as ocorrências por tipo; (d) grava um relatório com a data no nome do arquivo; (e) termina com código de saída diferente de zero se encontrar erros. O script deve passar no ShellCheck sem avisos. Depois crie um serviço e um timer systemd de usuário que o executem a cada hora e confirme a execução com `journalctl --user`. Com hardware: conecte uma placa por USB, identifique a porta com `dmesg` e abra o console com `picocom`.",
    mastery: [
      "Navega, busca e manipula arquivos só pelo terminal e aplica permissões em notação octal (ex.: `chmod 640`).",
      "Escreve scripts Bash com validação de argumentos, `set -euo pipefail` e código de saída correto.",
      "Cria e depura um serviço systemd lendo `systemctl status` e `journalctl`.",
      "Acessa uma máquina remota por SSH com chave, sem senha, e sincroniza arquivos com `rsync`.",
      "Resolve 'permissão negada' numa porta serial ajustando grupos, sem rodar o programa como root.",
    ],
    selfCheck: [
      {
        question: "O que significa `chmod 754 script.sh`?",
        answer:
          "Cada dígito octal é a soma de leitura (4), escrita (2) e execução (1). O dono recebe 7 (`rwx`), o grupo 5 (`r-x`) e os demais 4 (`r--`). Ou seja: só o dono altera o arquivo, dono e grupo podem executá-lo e os demais só leem.",
      },
      {
        question: "Qual a diferença entre `>`, `>>` e `2>&1`?",
        answer:
          "`>` redireciona a saída padrão para um arquivo, sobrescrevendo-o; `>>` acrescenta ao final. `2>&1` faz a saída de erro (descritor 2) ir para o mesmo lugar da saída padrão (descritor 1). Em `cmd > log.txt 2>&1` tudo vai para o arquivo; a ordem importa, porque `2>&1 > log.txt` mandaria os erros para o terminal.",
      },
      {
        question:
          "Ao abrir `/dev/ttyUSB0` aparece 'Permission denied'. Como resolver corretamente?",
        answer:
          "Veja com `ls -l /dev/ttyUSB0` qual grupo é dono do dispositivo (comumente `dialout` ou `uucp`, conforme a distribuição), adicione seu usuário a ele com `sudo usermod -aG <grupo> $USER` e faça logout e login para o grupo valer. Rodar o terminal serial com `sudo` funciona, mas é má prática e mascara o problema.",
      },
    ],
  }),

  defineTopic("git-e-github", {
    summary:
      "Versionar, colaborar e automatizar com Git e GitHub: fluxo diário, modelo interno do Git, branches e pull requests, desfazer com segurança, padrões de mensagem e versão, `.gitignore` e CI com GitHub Actions.",
    why: "Todo time de software e firmware usa controle de versão, e um histórico limpo com PRs revisados é a principal evidência pública de como você trabalha. Entender o modelo interno do Git tira o medo de comandos como `rebase` e `reset` e permite recuperar trabalho que parecia perdido. CI desde o primeiro projeto cria o hábito de nunca integrar código que não compila nem passa nos testes.",
    subtopics: [
      {
        id: "git-e-github--fluxo-diario",
        text: "Fluxo diário: `add`, `commit`, `status`, `diff`, `log`, `stash` e resolução de conflitos",
        legacyRef: "t3#0",
      },
      {
        id: "git-e-github--branches-e-pull-requests",
        text: "Branches, pull requests, code review e diferença prática entre merge e rebase",
        legacyRef: "t3#1",
      },
      {
        id: "git-e-github--conventional-commits-e-semver",
        text: "Conventional Commits (`feat:`, `fix:`, `docs:`) e versionamento semântico (SemVer)",
        legacyRef: "t3#2",
      },
      {
        id: "git-e-github--gitignore-por-tipo-de-projeto",
        text: "`.gitignore` adequado para projetos C/C++ (build, objetos), KiCad (backups e arquivos locais) e Python (`.venv`, `__pycache__`)",
        legacyRef: "t3#3",
      },
      {
        id: "git-e-github--github-actions-ci",
        text: "GitHub Actions: workflow de CI que compila e roda os testes a cada push e pull request",
        legacyRef: "t3#4",
      },
      {
        id: "git-e-github--modelo-interno",
        text: "Modelo interno: commits como snapshots encadeados por hash, branches e tags como ponteiros, `HEAD`, área de staging e `git reflog` para recuperar o que parecia perdido",
      },
      {
        id: "git-e-github--desfazer-com-seguranca",
        text: "Desfazer com segurança: `git restore`, `git commit --amend`, `git revert` (histórico público) × `git reset` (histórico local) e não reescrever branch compartilhado sem combinar com o time",
      },
      {
        id: "git-e-github--commits-atomicos",
        text: "Commits pequenos e atômicos, mensagem no imperativo explicando o porquê, e `git add -p` para separar mudanças misturadas",
      },
      {
        id: "git-e-github--issues-e-revisao",
        text: "Issues e templates, revisão de código objetiva e respeitosa, proteção de branch e verificações obrigatórias antes do merge",
      },
      {
        id: "git-e-github--segredos-e-binarios",
        text: "Segredos e binários: nunca versionar chaves e tokens (se vazar, revogar primeiro e limpar depois), arquivo `.env` fora do repositório e Git LFS para binários grandes",
      },
      {
        id: "git-e-github--tags-bisect-e-blame",
        text: "Tags anotadas para releases, `git bisect` para achar o commit que introduziu um bug e `git blame` para entender o contexto de uma linha",
      },
    ],
    tools: [
      "Git (linha de comando)",
      "GitHub (ou GitLab, Forgejo)",
      "GitHub Actions",
      "GitHub CLI (`gh`)",
      "pre-commit para verificações antes do commit",
      "Ferramenta de diff e merge visual (ex.: Meld ou a do VS Code)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Pro Git (2ª edição), em português",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs em português",
        url: "https://docs.github.com/pt",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Conventional Commits 1.0.0 (português)",
        url: "https://www.conventionalcommits.org/pt-br/v1.0.0/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Versionamento Semântico (português)",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: documentação",
        url: "https://docs.github.com/en/actions",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para entender o estado do repositório e planejar operações delicadas (rebase, resolução de conflito, limpeza de histórico), sempre pedindo como desfazer cada passo. Antes de qualquer comando que reescreva histórico, crie um branch de backup.",
      prompt:
        "Vou colar a saída de `git status`, de `git log --oneline --graph --all -20` e a descrição do que quero fazer: [cole aqui]. Atue como mentor de Git. (1) Explique o estado atual do repositório (onde está o `HEAD`, quais branches divergem, o que está em staging). (2) Proponha a sequência de comandos mais segura, marcando quais reescrevem histórico. (3) Para cada passo, diga como desfazê-lo se der errado, incluindo o uso de `git reflog`. (4) Avise se algum passo afeta colegas que já baixaram o branch.",
    },
    challenge:
      "Crie um repositório com um pequeno projeto em C ou Python e entregue: (a) `.gitignore` adequado; (b) pelo menos 8 commits no padrão Conventional Commits; (c) um branch de feature com conflito proposital resolvido à mão; (d) a mesma integração feita uma vez com merge e outra com rebase (em clones separados), comparando `git log --graph`; (e) um workflow do GitHub Actions que compila e roda os testes a cada push e pull request, com o selo de status no README; (f) uma tag anotada `v0.1.0`. Verificação: o CI fica verde, fica vermelho quando você quebra um teste de propósito, e o PR que corrige o teste mostra a verificação passando.",
    mastery: [
      "Explica commit, branch, tag e `HEAD` em termos do modelo interno do Git.",
      "Resolve conflitos de merge e de rebase sem perder trabalho e recupera commits com `git reflog`.",
      "Abre pull requests pequenos, com descrição clara, e responde revisões.",
      "Mantém um workflow de CI que impede o merge com teste quebrado.",
      "Escolhe entre `revert` e `reset` conforme o histórico seja público ou local.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença prática entre merge e rebase?",
        answer:
          "Merge junta dois históricos criando um commit de merge e preserva exatamente o que aconteceu. Rebase reaplica seus commits sobre a nova base, gerando commits novos (hashes diferentes) e um histórico linear. Rebase é ótimo para atualizar um branch local antes do PR; em branch que outras pessoas já baixaram, ele reescreve o histórico delas e exige combinação prévia.",
      },
      {
        question:
          "Você fez push de um token de API para um repositório público. Qual a ordem correta de ação?",
        answer:
          "Primeiro revogar ou rotacionar o token no serviço, porque ele deve ser considerado comprometido no instante em que ficou público. Depois remover do histórico se necessário (por exemplo com `git filter-repo`) e forçar a atualização, avisando o time. Por fim, prevenir: segredos em variáveis de ambiente ou cofre, `.env` no `.gitignore` e varredura de segredos ativada.",
      },
      {
        question:
          "Pelo SemVer, partindo da versão 1.4.2, qual o próximo número para: uma correção compatível, uma funcionalidade nova compatível e uma mudança que quebra a API?",
        answer:
          "1.4.3 para a correção (PATCH), 1.5.0 para a funcionalidade compatível (MINOR, zerando o PATCH) e 2.0.0 para a quebra de compatibilidade (MAJOR). Versões 0.y.z indicam desenvolvimento inicial, em que a API pode mudar a qualquer momento.",
      },
    ],
  }),

  defineTopic("python-para-engenharia", {
    summary:
      "Python como ferramenta de trabalho do engenheiro: linguagem com ambientes virtuais, protocolos binários, comunicação serial com pyserial, análise com NumPy, pandas e Matplotlib, Jupyter, testes com pytest e scripts de bancada.",
    why: "Python é a linguagem mais usada para automatizar a bancada: coletar dados de uma placa pela serial, controlar instrumentos, gerar gráficos e relatórios, testar firmware de fora e prototipar algoritmos antes de portá-los para C. Também é a porta de entrada para machine learning e para ferramentas de teste hardware-in-the-loop. Um script bem feito transforma uma tarde de medições manuais em minutos reprodutíveis.",
    subtopics: [
      {
        id: "python-para-engenharia--fundamentos-da-linguagem",
        text: 'Fundamentos: tipos, listas, dicionários, tuplas, compreensões, funções, exceções, módulos, `pathlib` e o bloco `if __name__ == "__main__":`',
      },
      {
        id: "python-para-engenharia--ambientes-virtuais",
        text: "Ambientes virtuais com `venv` (`python -m venv .venv`), `pip`, `requirements.txt` ou `pyproject.toml`, e por que não instalar pacotes no Python do sistema",
      },
      {
        id: "python-para-engenharia--bytes-e-struct",
        text: "Bytes e protocolos binários: `bytes`, `bytearray`, `int.from_bytes`, módulo `struct` (endianness e formatos como `<HhI`) e cálculo de checksum ou CRC",
      },
      {
        id: "python-para-engenharia--pyserial",
        text: "Comunicação serial com `pyserial`: abrir porta, baud rate, `timeout`, `readline`, enquadramento de mensagens, `serial.tools.list_ports` e reconexão automática",
      },
      {
        id: "python-para-engenharia--numpy-e-matplotlib",
        text: "NumPy e Matplotlib: vetores e operações vetorizadas, estatística, FFT básica com `numpy.fft` e gráficos com eixos rotulados e unidades",
      },
      {
        id: "python-para-engenharia--dados-com-pandas",
        text: "Dados de bancada com `csv` e `pandas`: carimbo de tempo, limpeza, agrupamento, formatos (CSV, JSON, Parquet) e gráficos para relatório",
      },
      {
        id: "python-para-engenharia--jupyter",
        text: "Jupyter para exploração e relatórios reprodutíveis, e quando migrar o código do notebook para um módulo testável",
      },
      {
        id: "python-para-engenharia--pytest",
        text: "Testes com `pytest`: asserts, fixtures, parametrização, testes de parsers de protocolo e objetos falsos no lugar da porta serial",
      },
      {
        id: "python-para-engenharia--scripts-de-bancada",
        text: "Scripts de bancada: interface de linha de comando com `argparse`, `logging`, arquivo de configuração, coleta automatizada de N medições e geração de relatório",
      },
      {
        id: "python-para-engenharia--controle-de-instrumentos",
        text: "Controle de instrumentos por comandos SCPI via USB, serial ou rede (ex.: PyVISA) para automatizar fonte, multímetro e osciloscópio",
      },
      {
        id: "python-para-engenharia--qualidade-de-codigo",
        text: "Qualidade: type hints, formatador e linter (ex.: Ruff), verificação de tipos com `mypy` e estrutura de projeto com diretório `src/`",
      },
    ],
    tools: [
      "Python 3 (versão estável vigente; confira em docs.python.org) com `venv` e `pip`",
      "pyserial",
      "NumPy, pandas e Matplotlib",
      "Jupyter",
      "pytest",
      "`socat` para criar portas seriais virtuais no Linux",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Tutorial oficial do Python (português)",
        url: "https://docs.python.org/pt-br/3/tutorial/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Python: venv, criação de ambientes virtuais",
        url: "https://docs.python.org/3/library/venv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pyserial: documentação",
        url: "https://pyserial.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pytest: documentação",
        url: "https://docs.pytest.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy: guia do usuário",
        url: "https://numpy.org/doc/stable/user/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA acelera muito a escrita de scripts, mas costuma ignorar falhas reais de bancada (porta que some, linha corrompida, timeout). Peça revisão de robustez e testes sem hardware, rode tudo localmente e confira APIs na documentação oficial de cada biblioteca.",
      prompt:
        "Escrevi este script Python de bancada que lê um sensor pela serial e grava CSV (código abaixo). Revise como engenheiro de testes: (1) robustez: timeout, porta desconectada, linha corrompida ou incompleta, reconexão; (2) separação entre leitura, parsing e gravação para permitir testes; (3) escreva testes `pytest` para o parser com casos válidos e inválidos, sem hardware, usando um objeto falso no lugar de `serial.Serial`; (4) liste as dependências que deveriam estar no `requirements.txt`. Não troque de biblioteca nem reescreva o que já funciona.\n\n```python\n# cole seu código aqui\n```",
    },
    challenge:
      "Sem hardware: crie um par de portas seriais virtuais no Linux com `socat -d -d pty,raw,echo=0 pty,raw,echo=0`. Numa ponta, um simulador de sensor envia linhas `T=<valor>;H=<valor>;CRC=<hex>` a 10 Hz, corrompendo algumas de propósito. Na outra, um coletor com `pyserial` valida o CRC, grava CSV com carimbo de tempo, descarta as linhas inválidas contando quantas foram e gera um gráfico Matplotlib ao final. Cubra o parser com pelo menos 6 testes `pytest` e entregue tudo num repositório com `venv`, `requirements.txt` e README. Com hardware: substitua o simulador por um MCU real enviando o mesmo formato.",
    mastery: [
      "Recria o ambiente de qualquer projeto do zero com `venv` e o arquivo de dependências.",
      "Lê e escreve protocolos binários com `struct` sem errar a endianness.",
      "Escreve um coletor serial que sobrevive a desconexões e a dados corrompidos.",
      "Testa parsers com `pytest` sem precisar de hardware.",
      "Gera gráfico e relatório reprodutíveis a partir de um CSV de medições.",
    ],
    selfCheck: [
      {
        question: "O que `struct.unpack('<h', b'\\xff\\xfe')` retorna e por quê?",
        answer:
          "`(-257,)`. O `<` indica little-endian, então o primeiro byte é o menos significativo: o valor bruto é `0xFEFF` (65279). O formato `h` é inteiro de 16 bits com sinal, e 65279 em complemento de dois de 16 bits é 65279 − 65536 = −257.",
      },
      {
        question: "Por que usar um ambiente virtual por projeto?",
        answer:
          "Para isolar as dependências: cada projeto tem suas versões de bibliotecas sem conflitar com outros projetos nem com pacotes do sistema operacional, que pode depender do Python dele. Junto com um arquivo de dependências, o ambiente pode ser recriado em outra máquina ou no CI.",
      },
      {
        question: "Seu script trava para sempre em `ser.readline()`. Quais as causas prováveis?",
        answer:
          "A porta foi aberta sem `timeout` (o padrão `None` bloqueia indefinidamente) e o dispositivo não está enviando o terminador de linha `\\n`, ou não está enviando nada (baud rate errado, porta errada, placa em reset). Defina um `timeout`, trate o retorno vazio e confira baud rate e terminador.",
      },
    ],
  }),

  defineTopic("sistemas-operacionais-e-concorrencia", {
    summary:
      "Como um sistema operacional gerencia CPU, memória e E/S: processos e threads, escalonamento, memória virtual e MMU, condições de corrida, primitivas de sincronização, deadlock e noções de tempo real.",
    why: "RTOS, Embedded Linux, drivers e qualquer firmware com interrupções enfrentam os mesmos problemas de concorrência de um SO completo, só que com menos proteção. Bugs de corrida e deadlock são intermitentes e caros de achar; entender por que acontecem é o que permite evitá-los por construção. Esses conceitos aparecem com frequência em entrevistas de firmware e de sistemas.",
    subtopics: [
      {
        id: "sistemas-operacionais-e-concorrencia--kernel-e-chamadas-de-sistema",
        text: "Papel do SO: kernel × espaço de usuário, modos de privilégio da CPU, chamadas de sistema (`open`, `read`, `write`) e `strace` para observá-las",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--processos",
        text: "Processos: espaço de endereçamento próprio, `fork`, `exec` e `wait`, estados (pronto, executando, bloqueado), PID e sinais (`SIGINT`, `SIGTERM`, `SIGKILL`)",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--threads",
        text: "Threads: compartilham a memória do processo e têm stack própria; `pthread_create` e `pthread_join`; threads em Python e o GIL do CPython",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--escalonamento",
        text: "Escalonamento: preempção, fatia de tempo, troca de contexto, prioridades, round-robin, o escalonador padrão do Linux (EEVDF, sucessor do CFS) e classes de tempo real (`SCHED_FIFO`, `SCHED_RR`)",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--memoria-virtual-e-mmu",
        text: "Memória virtual e MMU: páginas, tabela de páginas, TLB, falta de página (page fault), proteção, copy-on-write e swap; contraste com MCUs sem MMU, que no máximo têm uma MPU",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--condicoes-de-corrida",
        text: "Condições de corrida e seção crítica: por que `contador++` não é atômico (ler, modificar, escrever) e como reproduzir o bug com um teste de estresse",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--sincronizacao",
        text: "Sincronização: mutex, semáforo binário e contador, variável de condição, spinlock e operações atômicas de C11 (`<stdatomic.h>`, `_Atomic`)",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--deadlock",
        text: "Deadlock: as quatro condições de Coffman (exclusão mútua, posse e espera, ausência de preempção, espera circular), ordem global de locks, timeouts, livelock e inanição (starvation)",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--inversao-de-prioridade",
        text: "Inversão de prioridade e herança de prioridade, com o caso clássico da sonda Mars Pathfinder, como ponte para o estudo de RTOS",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--e-s-e-arquivos",
        text: "E/S e arquivos: descritores de arquivo, E/S bloqueante × não bloqueante, `select`, `poll` e `epoll`, buffers e `fsync`",
      },
      {
        id: "sistemas-operacionais-e-concorrencia--tempo-real",
        text: "Tempo real: determinismo, latência e jitter, hard × soft real-time e por que um SO de propósito geral não garante prazos",
      },
    ],
    tools: [
      "Linux com `strace`, `htop` e `perf`",
      "GCC com `-pthread` e ThreadSanitizer (`-fsanitize=thread`)",
      "GDB (`info threads`, `thread apply all bt`)",
      "Python `threading` e `multiprocessing`",
      "Sistema de arquivos `/proc` para inspecionar processos",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Operating Systems: Three Easy Pieces (OSTEP)",
        url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        free: true,
        lang: "en",
        note: "Livro com capítulos gratuitos em PDF: virtualização, concorrência e persistência.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: pthreads(7)",
        url: "https://man7.org/linux/man-pages/man7/pthreads.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Documentação do kernel Linux: escalonador",
        url: "https://docs.kernel.org/scheduler/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 6.828: Operating System Engineering",
        url: "https://ocw.mit.edu/courses/6-828-operating-system-engineering-fall-2012/",
        free: true,
        lang: "en",
        note: "Mais avançado: kernel didático xv6; bom para depois do OSTEP.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar intercalações concretas que expliquem um bug e para propor correções alternativas, mas prove cada afirmação com ThreadSanitizer, GDB ou um teste de estresse. Explicações de concorrência que parecem convincentes podem estar erradas.",
      prompt:
        "Explique o bug de concorrência no código abaixo como se eu estivesse me preparando para uma entrevista de firmware. (1) Mostre uma intercalação (interleaving) concreta de instruções entre as threads que produz o resultado errado. (2) Diga se é condição de corrida, deadlock ou inversão de prioridade e, se for deadlock, quais condições de Coffman estão presentes. (3) Proponha duas correções diferentes (ex.: mutex × operação atômica) com prós e contras. (4) Diga como provar a correção com ThreadSanitizer ou com um teste de estresse. Não reescreva o programa inteiro.\n\n```c\n// cole seu código aqui\n```",
    },
    challenge:
      "Sem hardware, no Linux: (a) escreva em C um programa com 4 threads que incrementam um contador global 1 milhão de vezes cada; mostre o resultado errado, detecte a corrida com `-fsanitize=thread`, corrija uma vez com `pthread_mutex_t` e outra com `atomic_fetch_add`, e compare os tempos; (b) provoque um deadlock com dois mutexes adquiridos em ordem invertida, inspecione as threads travadas no GDB com `thread apply all bt` e corrija com ordem global de aquisição; (c) rode `strace -c ls` e explique as três chamadas de sistema mais frequentes.",
    mastery: [
      "Diferencia processo e thread pelo que compartilham e pelo custo de criação e de troca de contexto.",
      "Explica a tradução de endereço virtual para físico com páginas, tabela de páginas e TLB.",
      "Reproduz, detecta com ferramenta e corrige uma condição de corrida.",
      "Nomeia as quatro condições de deadlock e aplica uma estratégia de prevenção.",
      "Explica por que `volatile` não resolve corrida entre threads e o que usar no lugar.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença entre mutex e semáforo binário?",
        answer:
          "Mutex tem dono: só a thread que travou pode destravar, e em muitos RTOS ele implementa herança de prioridade para conter a inversão de prioridade. Semáforo é um mecanismo de sinalização sem dono: qualquer contexto pode sinalizá-lo, por exemplo uma ISR avisando uma task de que chegou dado. Use mutex para proteger recurso compartilhado e semáforo para sinalizar eventos.",
      },
      {
        question: "Toda falta de página (page fault) é um erro?",
        answer:
          "Não. A maioria é normal: carregar sob demanda páginas de um executável, alocar memória na primeira escrita, copy-on-write depois de `fork` ou trazer páginas do swap. Só quando o acesso é inválido (endereço não mapeado ou sem permissão) o kernel envia `SIGSEGV` ao processo.",
      },
      {
        question: "Por que marcar o contador como `volatile` não corrige a corrida entre threads?",
        answer:
          "`volatile` só obriga o compilador a realizar cada acesso à memória; não torna o `contador++` atômico (continua sendo ler, somar e escrever) nem impõe ordem de memória entre núcleos. Duas threads ainda podem ler o mesmo valor e uma sobrescrever o incremento da outra. A correção é um mutex ou uma operação atômica de C11 (`_Atomic`, `atomic_fetch_add`).",
      },
    ],
  }),

  defineTopic("redes-de-computadores", {
    summary:
      "Redes de computadores de baixo para cima: modelos OSI e TCP/IP, Ethernet e ARP, IPv4 e sub-redes, IPv6, roteamento, TCP × UDP, DNS, DHCP e NAT, sockets e análise de tráfego com Wireshark.",
    why: "Todo dispositivo IoT, gateway e placa com Embedded Linux conversa por rede, e a maior parte dos problemas de campo é de rede: DNS que não resolve, NAT que bloqueia conexões de entrada, MTU errado, retransmissões. Saber ler uma captura de pacotes transforma horas de tentativa e erro em minutos de diagnóstico. É também pré-requisito para MQTT, TLS e segurança de dispositivos.",
    subtopics: [
      {
        id: "redes-de-computadores--modelos-osi-e-tcp-ip",
        text: "Modelos OSI e TCP/IP: camadas, encapsulamento, cabeçalhos, nome da unidade em cada camada (quadro, pacote, segmento ou datagrama) e onde cada protocolo se encaixa",
      },
      {
        id: "redes-de-computadores--ethernet-e-arp",
        text: "Camada de enlace: Ethernet, endereço MAC, quadro, switch, VLAN (conceito), Wi-Fi como enlace e ARP para descobrir o MAC a partir do IP na rede local",
      },
      {
        id: "redes-de-computadores--ipv4-e-sub-redes",
        text: "IPv4 e sub-redes: notação CIDR (`/24`), máscara, endereço de rede e de broadcast, gateway padrão, faixas privadas da RFC 1918 e cálculo de sub-redes",
      },
      {
        id: "redes-de-computadores--ipv6",
        text: "IPv6: notação abreviada, endereço link-local, autoconfiguração (SLAAC) e convivência com IPv4 em redes de dispositivos",
      },
      {
        id: "redes-de-computadores--roteamento-e-icmp",
        text: "Roteamento e ICMP: tabela de rotas (`ip route`), TTL, `ping`, `traceroute`, MTU e fragmentação",
      },
      {
        id: "redes-de-computadores--tcp-x-udp",
        text: "TCP × UDP: handshake de três vias, números de sequência e confirmação, retransmissão, controle de fluxo e de congestionamento, portas; quando UDP é a escolha certa (DNS, mídia em tempo real, CoAP)",
      },
      {
        id: "redes-de-computadores--dns",
        text: "DNS: resolução recursiva, registros A, AAAA, CNAME, MX e TXT, TTL e cache; diagnóstico com `dig`",
      },
      {
        id: "redes-de-computadores--dhcp-e-nat",
        text: "DHCP (descoberta, oferta, requisição e confirmação) e NAT: por que um dispositivo atrás do roteador não recebe conexões de fora e por que IoT costuma abrir conexão de saída para um broker ou servidor",
      },
      {
        id: "redes-de-computadores--sockets",
        text: "Sockets de Berkeley: `socket`, `bind`, `listen`, `accept`, `connect`, `send` e `recv`; servidor TCP e cliente UDP em Python e em C",
      },
      {
        id: "redes-de-computadores--wireshark",
        text: "Wireshark e `tcpdump`: filtros de captura × filtros de exibição, seguir um fluxo TCP, ler handshake, DNS e ARP reais e identificar retransmissões",
      },
      {
        id: "redes-de-computadores--seguranca-basica-de-rede",
        text: "Segurança básica: portas abertas (`ss -tulpn`), firewall (`nftables` ou `ufw`), por que Telnet e HTTP sem TLS expõem dados e TLS como próximo passo",
      },
    ],
    tools: [
      "Wireshark",
      "tcpdump",
      "iproute2 (`ip`, `ss`)",
      "`dig`",
      "netcat (`nc`)",
      "Python `socket` e `ipaddress`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Wireshark User's Guide",
        url: "https://www.wireshark.org/docs/wsug_html_chunked/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9293: Transmission Control Protocol (TCP)",
        url: "https://www.rfc-editor.org/rfc/rfc9293",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 1918: endereços IPv4 privados",
        url: "https://www.rfc-editor.org/rfc/rfc1918",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python: Socket Programming HOWTO",
        url: "https://docs.python.org/3/howto/sockets.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: socket(7)",
        url: "https://man7.org/linux/man-pages/man7/socket.7.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como instrutora para interpretar capturas e configurações, pedindo hipóteses testáveis em vez de respostas definitivas. Confirme cada comportamento na RFC ou na documentação oficial e com um novo experimento no Wireshark.",
      prompt:
        "Vou colar um trecho de captura do Wireshark ou do tcpdump (ou a saída de `ip addr`, `ip route` e `ss -tulpn`): [cole aqui]. Atue como instrutor de redes. (1) Explique, pacote por pacote ou linha por linha, o que está acontecendo e em que camada. (2) Aponte anomalias (retransmissões, RST, DNS lento ou falhando, rota ou máscara errada). (3) Proponha três experimentos que eu possa rodar para confirmar ou descartar cada hipótese. (4) Indique a RFC ou a documentação oficial que descreve cada comportamento. Se não tiver certeza de algo, diga explicitamente.",
    },
    challenge:
      "Sem hardware, na sua máquina ou entre dois contêineres Docker: escreva em Python um servidor TCP de eco com seu cliente e um par emissor e receptor UDP. Capture tudo no Wireshark e identifique o handshake SYN, SYN-ACK e ACK, os números de sequência, o encerramento com FIN, a diferença no fio entre TCP e UDP e uma consulta DNS feita quando o cliente usa um nome em vez de IP. Calcule à mão rede, broadcast, faixa de hosts e máscara de 192.168.10.77/26 e confira com o módulo `ipaddress` do Python.",
    mastery: [
      "Desenha o encapsulamento de uma requisição HTTP desde a aplicação até o quadro Ethernet.",
      "Calcula rede, broadcast, faixa de hosts e máscara de qualquer prefixo IPv4.",
      "Explica handshake, retransmissão e controle de fluxo do TCP e sabe quando escolher UDP.",
      "Escreve cliente e servidor com sockets e depura a conversa no Wireshark.",
      "Explica por que NAT impede conexões de entrada e como dispositivos IoT contornam isso.",
    ],
    selfCheck: [
      {
        question:
          "Para 192.168.10.77/26, quais são a máscara, a rede, o broadcast e a faixa de hosts?",
        answer:
          "Máscara 255.255.255.192 (blocos de 64 endereços no último octeto). 77 cai no bloco 64–127: rede 192.168.10.64, broadcast 192.168.10.127 e hosts de .65 a .126, ou seja, 62 endereços utilizáveis.",
      },
      {
        question: "Como um computador descobre o endereço MAC para enviar um pacote a um IP?",
        answer:
          "Se o IP de destino está na mesma sub-rede, ele envia um pedido ARP em broadcast ('quem tem este IP?') e o dono responde com seu MAC, que fica no cache ARP. Se o destino está fora da sub-rede, o pacote vai para o gateway padrão, então o ARP é feito para o IP do gateway, e o IP de destino continua no cabeçalho IP.",
      },
      {
        question: "Por que o DNS usa UDP na maioria das consultas, e quando usa TCP?",
        answer:
          "Uma consulta típica cabe em um único datagrama, e UDP evita o custo do handshake; se a resposta não chega, o cliente simplesmente repete. TCP é usado quando a resposta é grande demais para o UDP (resposta truncada), em transferências de zona e no DNS sobre TLS. O DNS sobre HTTPS usa o transporte do HTTPS.",
      },
    ],
  }),

  defineTopic("apis-e-bancos-de-dados", {
    summary:
      "O lado servidor que recebe dados dos dispositivos: HTTP e REST, WebSockets e MQTT, serialização JSON e Protobuf, SQL com PostgreSQL e SQLite, contratos, idempotência e segurança de APIs de telemetria.",
    why: "Um dispositivo conectado só gera valor quando seus dados chegam, são guardados e podem ser consultados. Engenheiros de firmware precisam entender a API do outro lado para projetar reenvio, idempotência e formatos que não quebrem a frota quando o servidor mudar. Saber montar uma API simples e um banco bem indexado também permite construir o projeto ponta a ponta sozinho.",
    subtopics: [
      {
        id: "apis-e-bancos-de-dados--http-e-rest",
        text: "Modelo cliente-servidor, HTTP (métodos, códigos de status, cabeçalhos) e APIs REST",
        legacyRef: "t4#0",
      },
      {
        id: "apis-e-bancos-de-dados--websockets-e-mqtt",
        text: "Comunicação em tempo real: WebSockets e MQTT (broker, tópicos, QoS, retain e Last Will)",
        legacyRef: "t4#1",
      },
      {
        id: "apis-e-bancos-de-dados--serializacao-json-e-protobuf",
        text: "Serialização: JSON legível × Protocol Buffers compacto, e evolução de esquema sem quebrar dispositivos antigos",
        legacyRef: "t4#2",
      },
      {
        id: "apis-e-bancos-de-dados--sql-essencial",
        text: "SQL essencial: modelagem relacional, `SELECT`, `JOIN`, agregações e índices em PostgreSQL e SQLite",
        legacyRef: "t4#3",
      },
      {
        id: "apis-e-bancos-de-dados--api-de-telemetria",
        text: "API simples em Python (FastAPI) ou Node.js para receber telemetria",
        legacyRef: "t4#4",
      },
      {
        id: "apis-e-bancos-de-dados--contratos-e-validacao",
        text: "Contratos de API: OpenAPI, validação de entrada (ex.: Pydantic, JSON Schema), versionamento de rotas (`/v1/`) e respostas de erro consistentes",
      },
      {
        id: "apis-e-bancos-de-dados--idempotencia-e-reenvio",
        text: "Idempotência e reenvio: métodos idempotentes, identificador único por leitura, timeouts e backoff exponencial com jitter em dispositivos que perdem conexão",
      },
      {
        id: "apis-e-bancos-de-dados--seguranca-de-api",
        text: "Segurança de API: HTTPS obrigatório, autenticação por chave ou token por dispositivo, limitação de taxa, nada de segredo em log e o OWASP API Security Top 10",
      },
      {
        id: "apis-e-bancos-de-dados--transacoes-e-sql-injection",
        text: "Transações (ACID), restrições (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`), migrações de esquema e prevenção de SQL injection com consultas parametrizadas",
      },
      {
        id: "apis-e-bancos-de-dados--series-temporais",
        text: "Telemetria como série temporal: carimbo de tempo em UTC, índice por dispositivo e tempo, agregação por intervalo, retenção e quando considerar um banco especializado",
      },
    ],
    tools: [
      "`curl` ou HTTPie",
      "FastAPI com Uvicorn",
      "PostgreSQL (`psql`) e SQLite (`sqlite3`)",
      "Mosquitto como broker MQTT local em Docker",
      "Docker Compose",
      "DevTools do navegador (aba Rede)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: HTTP (português)",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/HTTP",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "FastAPI: tutorial (português)",
        url: "https://fastapi.tiangolo.com/pt/tutorial/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "MQTT: site oficial e especificações",
        url: "https://mqtt.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Protocol Buffers: documentação",
        url: "https://protobuf.dev/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar contratos, esquemas e consultas pensando em falhas reais de frota (reenvio, relógio errado, dispositivo antigo). Teste cada sugestão com `curl`, `pytest` e `EXPLAIN` no banco; não aceite código de autenticação sem entender cada linha.",
      prompt:
        "Projetei esta API de telemetria (rotas, modelos e esquema SQL abaixo). Revise como engenheiro de backend que já operou uma frota de dispositivos: (1) problemas de contrato (códigos de status, validação, versionamento); (2) o que acontece quando o dispositivo reenvia a mesma leitura depois de um timeout e como garantir idempotência; (3) índices que faltam para as consultas 'últimas N leituras do dispositivo X' e 'média por hora no último dia'; (4) riscos de segurança (autenticação, SQL injection, dados sensíveis em log). Responda em lista priorizada e mostre SQL ou código corrigido só onde for necessário.",
    },
    challenge:
      "Sem hardware: com Docker Compose, suba PostgreSQL e Mosquitto locais (broker público só para testes sem dado real, porque qualquer um pode ler). Escreva uma API FastAPI com `POST /v1/devices/{id}/readings` (validação com Pydantic e idempotência por `reading_id`) e `GET /v1/devices/{id}/readings?limit=N`, gravando no PostgreSQL com consultas parametrizadas e índice em `(device_id, ts)`. Um script Python simula 3 dispositivos publicando JSON via MQTT e um assinante repassa as leituras para a API. Prove com `curl` e com um teste `pytest` que reenviar a mesma leitura não duplica a linha, e compare o tamanho de uma mesma mensagem em JSON e em Protobuf.",
    mastery: [
      "Escolhe o código de status certo (201, 400, 401, 404, 409, 422, 500) e explica idempotência dos métodos HTTP.",
      "Modela tabelas com chaves e índices e escreve `JOIN` e agregação por intervalo de tempo.",
      "Constrói e testa uma API que valida a entrada e resiste a reenvio de dados.",
      "Explica QoS 0, 1 e 2 do MQTT e quando WebSocket é mais adequado.",
      "Compara JSON e Protobuf em tamanho, legibilidade e evolução de esquema.",
    ],
    selfCheck: [
      {
        question: "Qual a diferença entre POST e PUT em relação à idempotência?",
        answer:
          "PUT é idempotente: enviar a mesma requisição várias vezes deixa o recurso no mesmo estado que enviar uma vez (substitui o recurso naquele endereço). POST não é idempotente por definição e costuma criar um recurso novo a cada chamada. Para POST de telemetria seguro contra reenvio, o cliente envia um identificador único da leitura e o servidor ignora duplicatas, por exemplo com restrição `UNIQUE`.",
      },
      {
        question: "Como surge um SQL injection e como evitá-lo?",
        answer:
          "Surge ao montar a consulta concatenando texto vindo do usuário ou do dispositivo, permitindo que um valor como `'; DROP TABLE readings; --` vire comando SQL. Evita-se com consultas parametrizadas (placeholders), em que o driver envia os valores separados do comando, além de validação de entrada e usuário de banco com privilégios mínimos.",
      },
      {
        question: "O que garantem os níveis de QoS 0, 1 e 2 do MQTT?",
        answer:
          "QoS 0: no máximo uma vez, sem confirmação (pode perder). QoS 1: pelo menos uma vez, com confirmação e reenvio (pode duplicar, então o receptor deve tolerar duplicatas). QoS 2: exatamente uma vez, com troca de quatro mensagens, mais lenta e cara. A garantia vale em cada trecho separadamente (publicador até o broker e broker até o assinante).",
      },
    ],
  }),

  defineTopic("ingles-tecnico-e-datasheets", {
    summary:
      "Ler e escrever inglês técnico e extrair informação confiável da documentação de fabricantes: anatomia de datasheet, diferença para o reference manual, diagramas de tempo, erratas e notas de aplicação.",
    why: "Datasheets, reference manuals, SDKs, RFCs e a maior parte das discussões técnicas estão em inglês, e a fonte de verdade de um projeto é o documento do fabricante, não o tutorial. O datasheet descreve o componente por fora (limites elétricos, pinagem, encapsulamento, características); o reference manual descreve o funcionamento interno e os registradores dos periféricos e costuma ser muito mais longo que o datasheet. Saber qual abrir e como ler cada um poupa horas e evita queimar componentes.",
    subtopics: [
      {
        id: "ingles-tecnico-e-datasheets--anatomia-de-um-datasheet",
        text: "Anatomia de um datasheet: Absolute Maximum Ratings, Electrical Characteristics e pinagem",
        legacyRef: "t5#0",
      },
      {
        id: "ingles-tecnico-e-datasheets--datasheet-x-reference-manual",
        text: "Datasheet (elétrico e físico: limites, características, pinagem, encapsulamento) × reference manual (funcionamento interno, registradores e periféricos), sabendo que alguns fabricantes juntam os dois num documento só",
        legacyRef: "t5#1",
      },
      {
        id: "ingles-tecnico-e-datasheets--diagramas-de-tempo",
        text: "Leitura de diagramas de tempo (timing diagrams) de barramentos digitais: bordas de referência, tempos de setup e hold, largura mínima de pulso e frequência máxima",
        legacyRef: "t5#2",
      },
      {
        id: "ingles-tecnico-e-datasheets--erratas",
        text: "Consulta a erratas: bugs de hardware conhecidos e documentados pelo fabricante, por revisão do silício, com seus workarounds",
        legacyRef: "t5#3",
      },
      {
        id: "ingles-tecnico-e-datasheets--vocabulario-tecnico-em-ingles",
        text: "Vocabulário técnico em inglês para ler e escrever issues e pull requests",
        legacyRef: "t5#4",
      },
      {
        id: "ingles-tecnico-e-datasheets--ordem-de-leitura",
        text: "Ordem de leitura de um datasheet: features e descrição, diagrama de blocos, pinagem, Absolute Maximum Ratings, Recommended Operating Conditions, Electrical Characteristics, circuito de aplicação, recomendações de layout e encapsulamento",
      },
      {
        id: "ingles-tecnico-e-datasheets--limites-e-condicoes",
        text: "Absolute Maximum Ratings (limites de dano, sem garantia de funcionamento) × Recommended Operating Conditions (onde as especificações valem), e colunas min, typ e max com suas condições de teste",
      },
      {
        id: "ingles-tecnico-e-datasheets--graficos-caracteristicos",
        text: "Gráficos característicos (curvas por temperatura, tensão e frequência), notas de rodapé e condições de teste; desconfiar de valor típico sem condição informada",
      },
      {
        id: "ingles-tecnico-e-datasheets--familia-de-documentos",
        text: "Família de documentos de um MCU: datasheet, reference manual (ou technical reference manual), errata, notas de aplicação (application notes), manual de programação do núcleo e guia de projeto de hardware",
      },
      {
        id: "ingles-tecnico-e-datasheets--tabelas-de-registradores",
        text: "Tabelas de registradores: endereço base mais offset, campos de bits, tipo de acesso (RW, RO, W1C) e valor após reset",
      },
      {
        id: "ingles-tecnico-e-datasheets--escrita-tecnica",
        text: "Escrita técnica em inglês: issue com passos para reproduzir, descrição de PR e mensagens de commit; falsos cognatos comuns (actually = na verdade, eventually = por fim, sensible = sensato, assume = supor)",
      },
      {
        id: "ingles-tecnico-e-datasheets--estrategias-de-leitura",
        text: "Estratégias de leitura: glossário pessoal em flashcards, leitura em duas passadas (varredura e detalhe) e tradução automática só para trechos, sempre conferindo os termos no original",
      },
    ],
    tools: [
      "Leitor de PDF com busca, marcadores e anotações",
      "Anki para vocabulário técnico",
      "Planilha para registrar parâmetros (min, typ, max, condição e página)",
      "Tradutor automático apenas para conferir trechos",
      "PulseView para comparar um diagrama de tempo com o sinal capturado",
    ],
    resources: [
      {
        kind: "datasheet-manual",
        title: "Espressif: ESP32 Series Datasheet",
        url: "https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf",
        free: true,
        lang: "en",
        note: "Exemplo de datasheet: características elétricas, pinagem e encapsulamento.",
      },
      {
        kind: "datasheet-manual",
        title: "Espressif: ESP32 Technical Reference Manual",
        url: "https://www.espressif.com/sites/default/files/documentation/esp32_technical_reference_manual_en.pdf",
        free: true,
        lang: "en",
        note: "Exemplo de reference manual: periféricos e registradores do mesmo chip.",
      },
      {
        kind: "datasheet-manual",
        title: "Espressif: ESP32 Series SoC Errata",
        url: "https://www.espressif.com/sites/default/files/documentation/esp32_errata_en.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "datasheet-manual",
        title: "Raspberry Pi: RP2040 Datasheet",
        url: "https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf",
        free: true,
        lang: "en",
        note: "Exemplo de fabricante que reúne parte elétrica e registradores num único documento; a divisão varia por fabricante.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir e explicar trechos que você colou, nunca para 'lembrar' valores de um componente: modelos inventam números de datasheet com facilidade. Cada valor que entrar no projeto precisa ter página e tabela de origem no documento oficial da revisão certa.",
      prompt:
        "Vou colar um trecho de datasheet ou reference manual em inglês (tabela ou parágrafo): [cole aqui]. (1) Traduza preservando os termos técnicos consagrados entre parênteses. (2) Explique cada parâmetro, sob quais condições de teste ele vale e qual valor (min ou max, não typ) devo usar num cálculo de pior caso. (3) Liste as dúvidas que este trecho não responde e em que seção do documento eu deveria procurar. (4) Crie 5 flashcards de vocabulário no formato 'termo;significado'. Não invente valores que não estejam no trecho colado.",
    },
    challenge:
      "Escolha um MCU (ex.: ESP32 ou RP2040) e um sensor I2C simples. Sem hardware: (a) monte uma ficha de uma página com tensão de operação recomendada, Absolute Maximum Ratings de alimentação e de I/O, corrente máxima por GPIO, níveis lógicos VIH e VIL e faixa de temperatura, cada valor com página e tabela de origem; (b) no reference manual, encontre o registrador que seleciona a função de um pino (pin mux) e descreva seus campos; (c) na errata, escolha um problema e resuma em inglês, em três frases, o defeito e o workaround; (d) no diagrama de tempo I2C do sensor, identifique os tempos de setup e hold e a frequência máxima de clock suportada. Verificação: um colega encontra cada valor só pela referência de página.",
    mastery: [
      "Abre o documento certo (datasheet, reference manual, errata ou nota de aplicação) para cada tipo de dúvida.",
      "Usa valores min e max com suas condições de teste, e não o típico, em contas de projeto.",
      "Extrai setup, hold, largura de pulso e relação entre bordas de um diagrama de tempo.",
      "Descreve um registrador (endereço, campos, acesso, valor de reset) a partir do reference manual.",
      "Escreve uma issue em inglês com passos para reproduzir, esperado × obtido e ambiente.",
    ],
    selfCheck: [
      {
        question:
          "Num datasheet hipotético, a alimentação tem máximo absoluto de 3,6 V e faixa recomendada de 1,8 V a 3,3 V. Posso projetar a placa para 3,6 V?",
        answer:
          "Não. 3,6 V está fora das Recommended Operating Conditions, onde as características elétricas são garantidas, e coincide com o limite de dano, sem margem para ripple, transientes e tolerância do regulador. Absolute Maximum Ratings dizem apenas até onde o componente sobrevive, e operar perto deles pode degradá-lo. Projete dentro da faixa recomendada, com margem.",
      },
      {
        question: "Por que ler a errata antes de começar o firmware de um periférico?",
        answer:
          "Porque ela documenta defeitos conhecidos do silício, por revisão do chip, com os workarounds recomendados. Sem lê-la, você pode passar dias depurando um comportamento que é falha de hardware já descrita. Confira também qual revisão do chip você tem, pela marcação no encapsulamento ou por um registrador de identificação.",
      },
      {
        question: "O que significa um bit marcado como W1C numa tabela de registradores?",
        answer:
          "Write 1 to Clear: escrever 1 nesse bit limpa a flag e escrever 0 não tem efeito. É comum em flags de interrupção. Cuidado com leitura-modificação-escrita (`REG |= MASK`): ela reescreve 1 em todas as flags que estavam ativas e as limpa sem querer; o correto é escrever só a máscara do bit desejado.",
      },
    ],
  }),
];
