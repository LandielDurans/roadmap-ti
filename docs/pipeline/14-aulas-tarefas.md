# 14 — Aulas, prática, mapas e Linux: tarefas da onda 1 (fundação)

Leia antes: `docs/adr/0011-aulas-sob-demanda-e-pratica.md` e os tipos em `src/domain/lesson.ts`. Papel: `.claude/agents/dev-executor.md`.

## Regras comuns
- Você trabalha numa **branch e numa pasta próprias** (git worktree). Confirme com `pwd` e `git branch --show-current` antes de escrever. Nunca escreva fora da sua pasta, nem na pasta principal do projeto.
- **Dono único:** edite só os seus arquivos. Precisa mudar um contrato (`src/domain/lesson.ts`, `src/application/practice/runner.ts`, `src/components/practice/types.ts`)? Não mude: relate o que falta.
- Faça commits pequenos na sua branch, em pt-BR, convencionais (`feat(motor-java): …`). Sem `push`, sem merge. Não inclua `AGENTS.md`.
- Texto de tela em português direto, sem emoji. Acessível: teclado, foco visível, contraste AA, alvo de 44px, nada abaixo de 13px, `prefers-reduced-motion` respeitado.
- Nada de `next/*` de navegação, `eval` ou `new Function` no código do site (o CSP proíbe). Animação só com CSS ou SVG, sem biblioteca nova.
- Dependência nova só se a sua tarefa autoriza. Versão fixa, licença MIT, BSD, Apache ou MPL.
- Portas 3000, 3210 a 3213 e 8095 são proibidas: sirva em porta aleatória. Pare só o que você iniciou, pelo PID.
- Temporários no diretório de rascunho que você recebeu, nunca em `/tmp` solto nem no repositório.
- Comando lento em segundo plano ou em paralelo; script de medição em até 1 minuto. A máquina tem 8 núcleos divididos entre vários agentes: rode só os testes dos seus arquivos e, no fim, a suíte inteira uma vez.
- **Prove na tela.** Interface se confere com captura (Playwright, 360, 768 e 1440 px), olhando a imagem, não só com teste.
- Aula-piloto: quem tem motor escreve uma aula completa, seguindo `15-guia-aulas.md`. Ela é o exemplo para os autores da onda 2.

## A1 · Página da aula · `feature/aula-pagina`
**Arquivos:** `src/components/lesson/**`, `src/app/styles/aula.css`, `src/components/App.tsx`, `src/components/topic/TopicDrawer.tsx` (remover quando a página o substituir), testes de tela que falam do painel, `src/content/lessons/frontend/fe-fase-00/fe-como-aprender-front-end-com-ia.ts` (piloto; confira o id do tópico no blueprint).

- `#topico-<id>` vira página inteira. Tudo o que o painel tinha continua acessível: status, subtópicos, ferramentas, recursos, prompt de IA, critérios de domínio, autoavaliação, pré-requisitos, o que libera e anotações. Mas a **aula vem primeiro**; esse material fica no fim, em "Para ir além", recolhido.
- Tópico sem aula ainda: a página mostra o guia atual bem apresentado, sem parecer quebrada.
- **Experiência:** a pessoa precisa querer rolar. Abertura forte com a situação (`opening`) em destaque e a arte da área; capítulos como cenas, com ritmo (texto, exemplo, figura, prática); trilho lateral que mostra onde a pessoa está, com o personagem da área (`Companion`) andando nele; código com anotação ligada à linha; diagramas desenhados na cor da área que se montam ao entrar na tela; transição clara para o desafio final; fechamento com o que foi aprendido e o próximo tópico. Modo foco que esconde o menu.
- Coluna de leitura de 60 a 72 caracteres. Bonito não é cheio: cada enfeite precisa guiar o olho. Nada de texto repetido, rótulo óbvio ou caixa dentro de caixa.
- Todos os blocos e todos os 8 diagramas de `Block` e `Diagram`, bons também em 360 px (diagrama largo se reorganiza; não vira miniatura ilegível).
- Exercício entra por `<ExerciseCard topicId exercise />` e progresso por `useLessonProgress(topicId)` (A2 está escrevendo; use os esqueletos).
- Carregando, erro de rede com "tentar de novo", foco no título ao abrir, título da aba, Voltar do navegador preservando a posição na lista.

## A2 · Progresso e exercícios de resposta · `feature/aula-exercicios`
**Arquivos:** `src/application/progress/**`, `src/domain/state.ts`, `src/infrastructure/**`, `src/application/practice/grading.ts` (novo) e testes, `src/components/practice/ExerciseCard.tsx`, `src/components/practice/answers/**` (novo), `src/content/saved-ids.test.ts`.

- `lessons?: Record<TopicId, { solved: string[]; updatedAt: string }>` no estado v2. Validação na importação, prévia de perda, `orphaned` com volta automática, exportação. Arquivo antigo abre sem conversão. Leia os ADRs 0004, 0005, 0008 e 0010 antes.
- `useLessonProgress`: concluir capítulo marca os subtópicos que ele cobre (dado que já existe). Resolver o primeiro exercício põe o tópico "em andamento". Nunca desmarcar nada sozinho.
- Rascunhos em chave própria (`roadmap_ti_2026_rascunhos`), com teto por item e total, descartando os mais antigos. Armazenamento bloqueado não quebra nada.
- `grading.ts`: correção pura e testada de `quiz`, `lacunas`, `ordenar`, `prever`, `numero`, `associar`, `achar-linha` e `texto`. Generosa com espaço, maiúscula (onde `ignoreCase`), vírgula ou ponto decimal; exata no que importa. Embaralhamento determinístico pelo id, e nunca igual à ordem certa.
- `ExerciseCard`: moldura única. Enunciado, resposta, "Verificar", retorno que ensina (o que falhou e onde olhar), dicas uma por vez, "Ver solução" só depois de tentar ou abrir as dicas, explicação ao acertar, refazer. Laboratórios (`CodeLab`, `WebLab`, `TerminalLab`, `CircuitLab`, `SignalLab`, `RegisterLab`) entram por `import()` com `LabProps`.
- Tudo funciona por teclado e por toque: `ordenar` e `associar` têm botões além de arrastar. Certo e errado nunca só por cor. Retorno anunciado com `aria-live`.
- `saved-ids`: acrescente `exercises` (`<tópico>/<exercício>`), lendo as aulas pelos carregadores.

## B · Motor Java · `feature/motor-java`
**Arquivos:** `src/engines/java/**`, `docs/motores/java.md`, piloto `src/content/lessons/backend/be-fase-01/<tópico de coleções ou de métodos>.ts` (escolha no blueprint um tópico que mostre bem o motor).

- Analisador léxico, sintático, verificação de tipos e execução de um subconjunto de Java 21 em TypeScript, sem dependência. Alvo: o que as fases 1 a 3 de Back-end ensinam. Primitivos com largura certa (estouro de `int`, divisão inteira, `char`, `long`, `double`), `String` e seus métodos, arrays, controle de fluxo (inclusive `switch` com seta), classes, construtores, herança, interfaces, classes abstratas, `record`, `enum`, `sealed` e casamento de padrões, genéricos (apagados na execução, verificados no que der), lambdas, interfaces funcionais, `Stream` e `Collectors` comuns, `Optional`, `List`/`Set`/`Map`/`Deque`/`PriorityQueue` com ordem de iteração igual à do JDK, exceções com `try`/`catch`/`finally` e `try`-with-resources, `StringBuilder`, `Math`, `String.format`, `Scanner` da entrada padrão, `var`, blocos de texto, `equals`/`hashCode`/`toString`, `BigDecimal`, `LocalDate` básico.
- Aceite as formas: arquivo com `class Main { public static void main… }`, várias classes, `void main()` compacto, e só métodos ou classes sem `main` (testados por `expr`).
- **Erro de compilação de verdade:** tipo incompatível, variável não inicializada ou inexistente, `return` faltando, exceção verificada não tratada, atribuição a `final`. Mensagem em português, com linha, mais a original do `javac` em `original`.
- Exceção mostra tipo, mensagem e linha, como a JVM. Laço infinito e recursão sem fim terminam (limite de passos e de pilha) sem travar a aba.
- O que não simula (threads, arquivos, rede, reflexão, Spring) devolve `nao-suportado`, dizendo o quê. Nunca "erro".
- **Prova:** conjunto de programas rodado no JDK desta máquina (`java`/`javac` 21) e no motor, comparando a saída. Mínimo de 150 programas curtos cobrindo o subconjunto, mais 40 que não compilam, comparando a linha do erro. O script de comparação fica em `scripts/`, fora do `npm test`; as saídas gravadas viram teste do Vitest.

## C · Motor C com placa simulada · `feature/motor-c`
**Arquivos:** `src/engines/c/**`, `docs/motores/c.md`, piloto em `src/content/lessons/hardware/<fase>/` (um tópico de GPIO, bits ou ponteiros).

- Subconjunto de C11 em TypeScript: inteiros de largura fixa com promoção e estouro sem sinal corretos, `float`/`double`, ponteiros e aritmética, vetores, `struct`/`union`/`enum`/`typedef`, `const`/`volatile`/`static`, operadores de bit, ponteiro para função, `switch`, `#define` simples e com parâmetro, `#include` dos cabeçalhos comuns, `printf`/`snprintf`, `string.h`, `stdlib.h` básico (`malloc`/`free` com detecção de vazamento e uso depois de liberar).
- Comportamento indefinido vira aviso didático: índice fora, ponteiro nulo ou solto, estouro com sinal, variável não inicializada.
- **Placa:** tempo virtual, `BoardSpec`. Duas portas de entrada: funções no estilo Arduino (`pinMode`, `digitalWrite`, `digitalRead`, `analogRead`, `analogWrite`, `delay`, `millis`, `micros`, `attachInterrupt`, `Serial`) e registradores mapeados de um microcontrolador fictício documentado (`GPIOA->MODER`, `ODR`, `BSRR`, `IDR`, timer, UART), para ensinar os dois níveis. Devolve `pins` para o osciloscópio e corrige `PinCheck`.
- **Prova:** pelo menos 120 programas comparados com `gcc -std=c11 -fsanitize=address,undefined` desta máquina (sem a placa), saídas gravadas em teste. A placa tem testes próprios.

## C2 · Bancada de eletrônica · `feature/bancada`
**Arquivos:** `src/engines/electronics/**`, `src/components/practice/{CircuitLab,SignalLab,RegisterLab}.tsx`, `src/components/practice/bench/**`, `docs/motores/bancada.md`, piloto em `src/content/lessons/hardware/<fase>/` (divisor, LED ou barramentos).

- **Circuito:** esquema desenhado, componentes escolhidos em série comercial (E12/E24) por controle deslizante e campo, medidas recalculadas na hora em multímetro e gráfico, metas com verde ou vermelho e o porquê. O LED acende conforme a corrente e queima se passar do limite; resistor mostra a potência. Conta certa, com unidade e prefixo certos.
- **Sinal:** analisador lógico com UART (8N1, paridade), I2C (START, ACK/NACK, STOP) e SPI (4 modos): zoom, cursor com medida de tempo, e a pessoa decodifica. A onda sai do `signal`, nunca desenhada à mão.
- **Registrador:** bits clicáveis, campos nomeados, valor em hexadecimal e binário ao vivo, significado de cada campo.
- Fórmulas testadas contra valores calculados à parte, citando a referência em comentário.

## D · Terminal Linux · `feature/motor-terminal`
**Arquivos:** `src/engines/shell/**`, `src/components/practice/TerminalLab.tsx`, `src/components/practice/terminal/**`, `docs/motores/terminal.md`, piloto em `src/content/lessons/ciber/<fase>/` (tópico de Linux ou de análise de logs).

- Bash o bastante para ensinar de verdade: aspas, escape, expansão (`$VAR`, `${VAR:-x}`, `$(…)`, `$((…))`, `~`, curingas, chaves), pipes, `>`, `>>`, `<`, `2>&1`, `<<EOF`, `&&`, `||`, `;`, `if`/`for`/`while`/`case`, funções, `$?`, `$1`, scripts com `bash x.sh` e com `chmod +x`, histórico, Tab.
- Utilitários com as opções que as aulas usam: navegação e arquivos, `cat`/`less`/`head`/`tail`/`wc`/`sort`/`uniq`/`cut`/`tr`/`grep`/`sed`/`awk` (comum)/`find`/`xargs`/`diff`/`tar`/`gzip`, permissões (`chmod`, `chown`, `umask`, SUID, `sudo`, usuários e grupos), processos (`ps`, `kill`, `jobs`, `top` parado), serviços (`systemctl`, `journalctl`), rede (`ip`, `ss`, `ping`, `curl` e `dig` com respostas da máquina simulada), pacotes (`apt` simulado), disco (`df`, `du`, `mount`, `lsblk`), `crontab`, `ssh-keygen` simulado, `man` resumido em português e um editor (`nano` simples em tela).
- **Permissão vale:** usuário comum não lê `/etc/shadow` nem escreve em `/etc`. Mensagens de erro iguais às do sistema real.
- Comando que existe e não é simulado: `unsupported`, com o que ele faz em uma linha.
- A tela parece um terminal de verdade, com objetivos ao lado que se cumprem sozinhos, histórico com seta, Ctrl+C, Ctrl+L, Tab, colar várias linhas, e teclas auxiliares no celular (Tab, `|`, `/`, `-`, `~`, setas). Leitor de tela recebe a saída.
- **Prova:** pelo menos 250 linhas de comando comparadas com o `bash` real e os utilitários desta máquina, dentro de uma pasta temporária sua, sem `sudo` e sem tocar em nada fora dela. Saídas gravadas em teste.

## E · Editor, Web, JS, Python e SQL · `feature/motor-web`
**Arquivos:** `src/engines/{web,js,python,sql}/**`, `src/components/practice/{CodeLab,WebLab}.tsx`, `src/components/practice/editor/**`, `scripts/verify-web-lessons.mjs` e o que o build precisar para publicar o Pyodide e o sql.js, `scripts/serve-out.mjs` (CSP), `docs/motores/web-python-sql.md`, `docker/nginx.conf` (tipo e compressão do `.wasm`), pilotos: um em `frontend/fe-fase-01`, um em `ia/` (Python: similaridade de cosseno ou BM25) e um em `backend/` (SQL).
**Dependências autorizadas:** `codemirror` e pacotes `@codemirror/*` de linguagem, `pyodide`, `sql.js` (e `@types/sql.js` se preciso).

- **CodeLab** serve todos os motores de `CodeRuntime`: editor de verdade (realce, indentação, Tab que não prende o teclado, desfazer), "Executar" e "Verificar", console, lista de testes com esperado e recebido, erro marcado na linha, osciloscópio quando vier `pins`, tabela quando vier `tables`, restaurar o início, comparar com a solução. Na primeira execução de Python, avise o tamanho do download e mostre o andamento.
- **WebLab:** abas HTML, CSS e JS, prévia ao vivo com larguras de celular, tablet e computador, testes dentro da página, console. Iframe `sandbox="allow-scripts"` sem `allow-same-origin`. `fetch` externo bloqueado.
- Laço infinito em qualquer motor não pode travar a aba da pessoa: prove com teste.
- Python: `Worker`, CPython do Pyodide servido do próprio site com caminho relativo (nada de CDN), fora do pacote inicial. SQL: dado novo a cada teste, para resposta decorada não passar.
- `npm run verify:web`: roda no Chromium a solução (passa) e o começo (falha) de todas as aulas com exercício `web`. Entra no `npm run check`.
- Funciona em subcaminho e com CSP. Em iframe sandbox, o que não der fica "indisponível", com explicação.

## F · Mapas das áreas · `feature/mapas`
**Arquivos:** `src/components/map/**` (novo), `src/components/area/{PhaseTimeline,Companion,identity}.tsx?`, `src/components/views/{RoadmapView,HomeView,TracksView}.tsx`, `src/components/topic/{TopicCard,TopicTable}.tsx`, `src/components/illustrations/**`, `src/app/styles/mapa.css` e testes dessas telas. Ao tirar estilo antigo de `globals.css`, mexa só nos blocos `phase-*` e `strip-*`.

O dono do site: mapas "mais bonitos visualmente e menos poluídos, para que o usuário não tenha que ler textos desnecessários", cada um com a própria experiência.

- **O mapa vira a tela do roadmap.** Em repouso: rota, estações (número e título curto), personagem e estado. Mais nada. Abrir uma estação mostra os tópicos dela como paradas da rota, e um painel curto com título, uma frase e "Continuar". Horas, prioridade, resultados e filtros ficam a um clique, fechados por padrão. Quem prefere lista tem o modo lista.
- **Uma cena por área**, desenhada em SVG e CSS, com rota e estações próprias, não a mesma tela pintada de outra cor:
  - `hardware`: placa de circuito; a rota é uma trilha de cobre entre componentes, um pulso percorre até onde a pessoa chegou, e o componente da fase concluída acende.
  - `backend`: tráfego de requisições; um pacote passa por serviços, filas e bancos; estação concluída fica saudável.
  - `frontend`: tela de criação; a rota é uma curva de caneta com pontos de ancoragem, e cada fase concluída troca o rascunho cinza por forma e cor. A mais bonita e agradável de olhar.
  - `ia`: rede que acende; sinais percorrem as ligações, três profundidades para as três camadas.
  - `ciber`: rota de rede com um **vírus** no caminho, sempre logo à frente de onde a pessoa está. Concluir fase o empurra para trás; no fim ele fica contido.
  - `linux` (a área está sendo criada em outra branch; deixe a cena pronta e registrada por texto): travessia de gelo à noite com aurora, e um pinguim original, que não seja cópia do Tux, pulando de placa em placa.
- `Companion`: o personagem de cada área (faísca, pacote, caneta, neurônio, vírus, pinguim), com os três estados, legível de 28 a 120 px. A página da aula também usa.
- Celular: rota vertical, polegar alcança, sem rolagem horizontal. Teclado: setas ou Tab entre estações, Enter abre, Esc fecha. Leitor de tela recebe uma lista com o mesmo conteúdo. 60 quadros por segundo: anime só `transform` e `opacity`, e pare o que está fora da tela.
- A página inicial da área usa o mesmo mapa, compacto, e perde o que for repetido.

## G · Área Linux · `feature/linux`
**Arquivos:** `src/content/areas/linux/**`, registro da área (`src/domain/ids.ts`, `src/domain/content.ts`, `src/content/index.ts`, `src/content/linkPolicy.ts`, `src/content/meta.ts`, `src/content/areas/areas.test.ts`, `src/content/lessons/linux.test.ts`, `src/components/area/{identity.ts,AreaArt.tsx}`, `src/components/ui/icons.tsx`, `src/components/illustrations/HeroLinux.tsx`, tema em `src/app/globals.css`, `src/app/layout.tsx`, descrições em `package.json` e `Dockerfile`), testes que contam cinco áreas.

- Área `linux`, prefixo `lx-`, "Do zero a administrar e automatizar servidores". Roteiro no ADR 0010, seção Consequências. Tema noite glacial com amarelo como cor principal (as outras já usam violeta, laranja, rosa, ciano e verde), AA conferido.
- **Primeira entrega, em commit próprio e avisada no relatório:** o esqueleto com `blueprint.ts` (10 ou 11 fases, 56 a 64 tópicos, pré-requisitos), `phases.ts`, `tracks.ts`, `categories.ts`, `domains.ts` e `area.ts`. Cubra: primeiros passos e terminal; arquivos e texto; permissões e usuários; shell script; processos e systemd; pacotes; disco, LVM, sistemas de arquivos e backup; rede, DNS, SSH e firewall; servidores web, TLS e banco; segurança e endurecimento, SELinux e AppArmor; logs, observabilidade e desempenho; boot, kernel e recuperação; contêineres por dentro (namespaces, cgroups), Ansible e nuvem; preparação para LPIC-1 e RHCSA. Áreas vizinhas já têm tópicos parecidos: não copie, aprofunde.
- Depois: `projects.ts` (8), `questions.ts` (36 a 42), `glossary.ts` (80 a 100), `roles.ts`, `checklist.ts`, `courses.ts` (12 a 20, conferidos na página oficial). Os textos dos tópicos (`topics/`) são dos autores da onda 2: deixe os arquivos no esqueleto.
- Guia de conteúdo: `09-guia-conteudo-areas.md` e ADR 0007.
