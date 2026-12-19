# 01 — Consultar (dev-consultar · somente leitura)

Data: 2026-12-18 · Branch: `feature/roadmap-nextjs` (único commit `5f77190`, `docs/` ainda não rastreado) · Agente 1/8.

## Resumo
🟢 O legado (`referencias/roadmap-v1-legado.html`, 2863 linhas) é um app de um único arquivo, em JS puro: 6 fases, 23 tópicos (600 h, 120 subtópicos), 5 projetos, 5 cargos, 7 itens ATS e 14 perguntas. O progresso fica em `localStorage["roadmap_ti_2026_state_v1"]`, com subtópicos guardados **por posição no array**. Por isso a v2 precisa de uma tabela índice→id para não perder dados.
🟡 Há bugs reais: o texto `<stdint.h>` some porque passa por `innerHTML`, a importação sem validação quebra o app de forma persistente, os cards não abrem pelo teclado e exportar/imprimir não funcionam em iframe sandbox. O conteúdo também traz afirmações datadas ou sem fonte e algumas imprecisões técnicas.
🟢 Ambiente: Node 26.15.0, npm 12.2.3, pnpm 12.23.0 e rede npm OK. Versões estáveis hoje: next 16.5.3, react 19.3.1, vitest 5.1.2, @testing-library/react 16.3.3.

---

## A. Legado `referencias/roadmap-v1-legado.html`

### A.1 Estrutura do app (✅ Confirmado)
| Parte | Onde |
|---|---|
| Tokens CSS (paleta slate + 5 cores de trilha, raios 6/10/14px) | `:11-47` |
| Header + dashboard (barra geral, contadores, ritmo 20/10 h) | `:1368-1430` |
| 3 abas (botões, sem hash) | `:1435-1452`, lógica `:2715-2723` |
| Aba Roadmap: busca + 3 filtros (trilha/prioridade/status) + banner de estimativa | `:1460-1495` |
| Aba Projetos | `:1498-1508` |
| Aba Vaga & Entrevistas (cargos, ATS, perguntas e respostas) | `:1511-1548` |
| Drawer do tópico (status, por quê, checklist, ferramentas, IA + copiar prompt, desafio, anotações) | `:1555-1626` |
| Modal de reset · toast | `:1631-1643` |
| Dados `TRACKS`/`PHASES`/`ROADMAP_TOPICS`/`PROJECTS_DATA`/`ROLES_DATA`/`ATS_CHECKLIST`/`INTERVIEW_QA` | `:1655-2263` |
| Estado/persistência | `:2268-2314` |
| `@media print` (imprime as 3 abas) | `:1305-1360` |

### A.2 Inventário de conteúdo (✅ contado com script Node sobre o próprio arquivo)
**Trilhas** (`:1655-1661`): `core` Core TI `#38bdf8` · `hw` Hardware & Eletrônica `#f59e0b` · `emb` Sistemas Embarcados `#10b981` · `ai` IA & Edge AI `#a855f7` · `career` Carreira & Vaga `#f43f5e`.

**Fases** (`:1666-1673`, campos `id, code, title, desc`; o `desc` **nunca é renderizado**, porque `:2463-2470` usa só `code` e `title`):
| Fase | Título | Tópicos | Horas |
|---|---|---|---|
| 0 | Fundamentos de TI, Linux & Engenharia Base | 5 | 115 |
| 1 | Eletrônica, Arquitetura de Hardware & Bancada | 4 | 100 |
| 2 | Programação Baixo Nível & Sistemas Embarcados Bare-Metal | 4 | 135 |
| 3 | RTOS, Embedded Linux, Qualidade & Segurança | 4 | 115 |
| 4 | Uso Profissional de IA na Engenharia + Edge AI / TinyML | 3 | 80 |
| 5 | Portfólio, Estratégia de Mercado & Conquista da Vaga | 3 | 55 |

**23 tópicos.** Campos: `id, phase, track, priority, hours, title` (com prefixo "N. "), `summary, why, subtopics[], tools[], aiStrategy, aiPrompt, challenge`.
| id | fase | trilha | prioridade | h | subt. | linha |
|---|---|---|---|---|---|---|
| t1 Lógica, Estruturas de Dados e Memória | 0 | core | Essencial | 30 | 5 | `:1678` |
| t2 Linux & Terminal na Prática | 0 | core | Essencial | 25 | 5 | `:1695` |
| t3 Git, GitHub & Engenharia Colaborativa | 0 | core | Essencial | 15 | 5 | `:1712` |
| t4 Redes, APIs & Bancos de Dados | 0 | core | Essencial | 25 | 5 | `:1729` |
| t5 Inglês Técnico & Leitura de Documentação | 0 | core | Essencial | 20 | 5 | `:1746` |
| t6 Eletrônica Analógica & Digital Essencial | 1 | hw | Essencial | 30 | 6 | `:1765` |
| t7 Arquitetura de Computadores & Microcontroladores | 1 | hw | Essencial | 25 | 6 | `:1783` |
| t8 Instrumentação & Diagnóstico de Hardware | 1 | hw | Essencial | 20 | 5 | `:1801` |
| t9 Leitura de Esquemáticos & PCB com KiCad | 1 | hw | Diferencial 2026 | 25 | 5 | `:1818` |
| t10 Linguagem C Moderna para Embarcados | 2 | emb | Essencial | 40 | 6 | `:1837` |
| t11 C++ Embarcado & Panorama Rust no_std | 2 | emb | Diferencial 2026 | 30 | 5 | `:1855` |
| t12 Microcontroladores na Prática (STM32, ESP32, RP2040) | 2 | emb | Essencial | 35 | 6 | `:1872` |
| t13 Protocolos de Comunicação Embarcada | 2 | emb | Essencial | 30 | 5 | `:1890` |
| t14 RTOS na Prática (FreeRTOS & Zephyr) | 3 | emb | Essencial | 30 | 6 | `:1909` |
| t15 Conectividade IoT & Telemetria Segura | 3 | emb | Essencial | 25 | 5 | `:1927` |
| t16 Embedded Linux (SBCs, Buildroot & Yocto) | 3 | emb | Diferencial 2026 | 35 | 5 | `:1944` |
| t17 Debugging Profissional, Testes & Firmware Seguro | 3 | emb | Diferencial 2026 | 25 | 5 | `:1961` |
| t18 IA como Copiloto de Engenharia (Sem Vibe Coding) | 4 | ai | Essencial | 20 | 5 | `:1979` |
| t19 Integração de IA & Automação com Sistemas | 4 | ai | Diferencial 2026 | 25 | 5 | `:1997` |
| t20 Edge AI & TinyML em Hardware Real | 4 | ai | Avançado | 35 | 5 | `:2014` |
| t21 Portfólio "Prova de Trabalho" | 5 | career | Essencial | 20 | 5 | `:2032` |
| t22 Posicionamento, Currículo ATS & LinkedIn Técnico | 5 | career | Essencial | 15 | 5 | `:2049` |
| t23 Simulação de Entrevistas Técnicas | 5 | career | Essencial | 20 | 5 | `:2066` |

Totais: **600 h** (30 semanas a 20 h/sem; 60 semanas a 10 h/sem) · **120 subtópicos** (5 tópicos com 6, 18 com 5) · por trilha: core 5, hw 4, emb 8, ai 3, career 3 · por prioridade: Essencial 17, Diferencial 2026 5, Avançado 1.

**5 projetos** (`:2088-2169`; campos `level, title, components[], simulated, architecture[], deliverables[], proof`; **sem `id`** e sem estado de progresso): (1) Controlador ambiental bare-metal com FSM `:2089` · (2) Driver I2C/SPI do zero + analisador lógico `:2105` · (3) Gateway IoT FreeRTOS + MQTT TLS + offline `:2121` · (4) Manutenção preditiva TinyML `:2137` · (5) Produto end-to-end PCB + OTA + IA `:2153`. Cada um tem 3–4 componentes, 3 itens de arquitetura e 2 entregáveis.

**5 cargos** (`:2174-2180`, campos `name, tag, desc`): Firmware Jr · Embarcados/IoT · Embedded Linux Jr · Edge AI/Visão · QA/HIL.

**Checklist ATS: 7 itens**, `ats1`…`ats7` (`:2182-2190`).

**14 perguntas** (`:2192-2263`, campos `cat, q, a`): C & Memória 4 (`:2195-2211`) · Hardware & Protocolos 4 (`:2215-2231`) · RTOS & Linux 4 (`:2235-2251`) · IA & Edge AI 2 (`:2255-2261`).

Contagens **escritas à mão no HTML**, que divergem se o conteúdo mudar: `countTodo` "23" `:1416`, "6 Fases • 23 Tópicos" `:1440`, "5 Projetos" `:1444`, "ATS + 14 Perguntas" `:1448`, "Todas (14)" `:1538`. As categorias das perguntas também estão fixas nos botões (`:1538-1542`).

### A.3 Contrato do estado em `localStorage` (✅ Confirmado; base da migração v1→v2)
- **Chave:** `'roadmap_ti_2026_state_v1'` (`:2268`). Não há campo de versão **dentro** do objeto, nem timestamps.
- **Formato** (`:2270-2276`):
  ```ts
  type V1State = {
    pace: number;                 // 20 | 10 na UI (:1419-1420); via import pode ser qualquer valor
    topics: Record<string /* 't1'..'t23' */, {
      status: 'todo' | 'doing' | 'done';  // via import: qualquer string
      subtopics: boolean[];       // POSICIONAL: índice i = ROADMAP_TOPICS[k].subtopics[i] da v1
      notes: string;              // texto livre do usuário (pode conter dados pessoais)
    }>;
    ats: Record<string /* 'ats1'..'ats7' */, boolean>; // false é gravado explicitamente ao desmarcar (:2677)
    // chaves desconhecidas vindas de import são preservadas e regravadas (Object.assign raso)
  };
  ```
- **Carga** (`:2278-2287`): `JSON.parse` + `Object.assign(default, parsed)` raso. Um erro de parse cai no default **em silêncio** e o próximo `saveState` sobrescreve o dado corrompido.
- **Criação preguiçosa** (`:2301-2314`): `getTopicState` cria a entrada `{status:'todo', subtopics:[false…], notes:''}` durante o **render** (`renderDashboard` passa pelos 23, `:2358`). O estado em memória fica completo, mas **só é gravado na próxima ação**. Consequência: no storage pode haver 0 a 23 entradas, e arrays `subtopics` podem estar mais curtos (completa com `false`, nunca trunca).
- **Gravação** (`:2293-2299`): a cada clique de status, subtópico, ATS e ritmo, e **a cada tecla** nas anotações (`:2774-2780`). Se falhar, mostra um toast a cada tecla.
- **Status automático** (`:2584-2591`): todos os subtópicos marcados → `done`; algum marcado com status `todo` → `doing`; nenhum marcado com status `done` → `doing`. O status manual (`:2760-2771`) não mexe nos subtópicos. Status e checklist podem ficar inconsistentes (ex.: `done` com 4/5 marcados).
- **Progresso geral** = `done/23` (`:2372`); os subtópicos não entram no cálculo.
- **Exportar** (`:2794-2805`): `Blob` + `<a download="roadmap-ti-2026-progresso.json">`, `JSON.stringify(state, null, 2)` com o mesmo formato acima, já com os 23 tópicos preenchidos.
- **Importar** (`:2808-2832`): `<input type=file accept=.json>`. A única validação é `typeof === 'object' && imported.topics` truthy (`:2817`). O estado é **substituído** (sem merge), gravado e renderizado.
- **Reset** (`:2835-2847`): grava o default por cima da chave (não chama `removeItem`).
- **Não persistidos:** aba ativa, filtros, busca, categoria de pergunta, itens abertos.
- **Implicações para a migração** (insumo do dev-mudanca):
  1. Mapear `t1..t23` e cada índice v1 para ids estáveis na v2, ancorando no **texto** dos subtópicos da v1 (linhas da tabela acima).
  2. Aceitar entradas ausentes, arrays curtos ou longos e status/pace fora do domínio.
  3. Preservar `notes` e `ats`.
  4. Não apagar a chave v1 (permite rollback).
  5. A v2 também deve importar **arquivos exportados pela v1**, que os amigos podem ter como backup.

### A.4 Bugs, riscos e lacunas do app (detalhe na tabela final)
- ✅ **`innerHTML` com dados.** O subtópico de t10 `'Tipos de tamanho fixo (<stdint.h>: …) e <stdbool.h>'` (`:1842`) entra por `innerHTML` (`:2568-2576`). O parser HTML trata `<stdint.h>` e `<stdbool.h>` como tags e o texto some na tela (bug visível). Hoje não há XSS explorável, porque os dados são constantes e o JSON importado nunca vira HTML (status passa por `getStatusChip`, notas usam `.value`). Mas qualquer conteúdo com `<` ou `&` quebra a tela (risco latente). Na v2: só texto via React, sem `dangerouslySetInnerHTML`.
- ✅ **Importação sem validação persiste estado quebrado.** Ex.: `{"topics":{"t1":{}}}` ou `{"topics":1}` passam em `:2817`, são gravados (`:2821`) e o render lança erro (`getTopicState` lê `.subtopics.length` em `:2310`, ou cria propriedade num primitivo em strict mode). Como `loadState` relê o mesmo dado, **cada recarga quebra de novo**. O botão Reset ainda funciona porque `initEvents` roda antes (`:2854`), mas apaga tudo. 🔍 `{"__proto__":{…}}` troca o protótipo do objeto `state` via `Object.assign` (impacto baixo).
- ✅ **`document.execCommand('copy')` obsoleto** (`:2337`). O retorno é ignorado e o toast diz "copiado" mesmo quando falha. Não usa `navigator.clipboard`.
- ✅ **Iframe sandbox:** `window.print()` (`:2789-2791`) e `<a download>` (`:2797-2802`) são bloqueados e não existe alternativa "Copiar JSON". `<input type=file>` funciona.
- ✅ **Acessibilidade:**
  - Cards de tópico são `<article>` só com `click` (`:2478`, `:2512-2514`), sem `tabindex`, papel ou tecla: **dá para abrir o drawer pelo teclado? não.**
  - Drawer (`:1556`) sem `role="dialog"`/`aria-modal`/`aria-labelledby`, sem mover o foco, sem prender o foco e sem devolvê-lo.
  - Fechado, o drawer só sai com `transform` (`:1029-1048`): o conteúdo continua **focável com `aria-hidden="true"`**.
  - Modal de reset (`:1631`) sem papel de diálogo nem foco, e o Esc só fecha o drawer (`:2755-2757`).
  - Abas sem `role=tab`/`aria-selected` (`:1438-1449`). Perguntas sem `aria-expanded` (`:2692`). Toast sem `aria-live` (`:1643`).
  - Inputs com `outline:none` e só borda no foco (`:457`, `:483`, `:1204`). Nenhum `:focus-visible`, nenhum `prefers-reduced-motion`.
  - **22 tamanhos de fonte abaixo de 13px** (0.7–0.8rem): `:127,282,315,349,418,535,552,609,634,680,744,774,807,866,930,976,1089,1112,1161,1185,1561,1621`.
  - Alvos de toque pequenos (ex.: `.pace-btn` com padding 5×10 e 0.76rem, `:310-320`).
  - Emojis/caracteres usados como ícone: 🎯 ✅ 🧠 `:1521,1528,1536`, ☑ `:2489`, ✕ `:1563`, ● `:1373`.
- ✅ **Índice das perguntas após filtro:** `data-qa-idx` usa o índice da lista **filtrada** (`:2690-2691`). Hoje não é lido, mas se a v2 persistir abertas/estudadas por índice, vai errar. O estado de "aberto" também se perde ao trocar o filtro (re-render).
- ✅ Outros:
  - Selects disparam `input` e `change` → render duplo (`:2737-2740`).
  - Drawer com `height:100vh` (`:1035`), problema com a barra do navegador no celular.
  - Sem rotas por hash e sem link direto para tópico.
  - Todo o conteúdo depende de JS (sem `<noscript>`).
  - As respostas das perguntas exibem crases literais `` `volatile` `` (não há markdown) (`:2196` etc.).
  - `body{overflow-x:hidden}` (`:65`) **esconde** vazamentos horizontais em vez de evitá-los.

### A.5 Erros/imprecisões e afirmações datadas no CONTEÚDO
✅ = erro verificável no próprio texto · 🔍 = depende de fonte externa (validar na documentação oficial antes de escrever a v2).
| Onde | Problema | Correção sugerida |
|---|---|---|
| t5 why `:1749` | ✅ "Datasheets… têm 500 a 1500 páginas" mistura datasheet com reference manual, e o próprio subtópico `:1752` separa os dois | Datasheet: dezenas a poucas centenas de páginas; reference manual: milhares. Sem números exatos sem fonte |
| t10 summary `:1839` | ✅ "C Moderna: C99/C11" ignora C17 e C23 (ISO/IEC 9899:2024) | Citar C11/C17 como base e C23 como atual |
| t10 why `:1840` | ✅ "90% dos testes técnicos…" é estatística sem fonte | Remover o número |
| Pergunta volatile `:2196` | ✅ Sugere `volatile` para comunicação entre **threads**. Em C11, `volatile` não garante atomicidade nem ordem de memória | Thread/ISR multi-byte: `_Atomic`/seção crítica; `volatile` = acesso a MMIO e flag de ISR de tamanho atômico |
| Pergunta stack/heap `:2201` | ✅ "sem MMU causa fragmentação" é impreciso: há fragmentação com ou sem MMU | "heap fragmenta; sem MMU não há como remapear e o OOM é fatal" |
| Pergunta UART/I2C/SPI `:2221` | ✅ I2C "100–400 kHz" omite Fm+ 1 MHz, Hs 3,4 MHz e UFm; "2 fios" sem citar GND comum; termos mestre/escravo | Citar os modos; GND comum; termos atuais controlador/alvo (NXP UM10204) e SDO/SDI/CS em SPI |
| Pergunta quantização `:2256` | ✅ "perda <1–2%" sem fonte, e SIMD inteiro só existe em Cortex-M com extensão DSP (M4/M7/M33/M55), não no M0/M0+ | "perda geralmente pequena, medir sempre"; citar o requisito DSP |
| t7 subtópico `:1788` | ✅ Harvard vs Von Neumann sem nuance: M3/M4/M7 têm barramentos separados num mapa unificado ("Harvard modificada"); M0/M0+ é Von Neumann | Explicar a nuance |
| t7 `:1793` | ✅ Mistura nomes de baixo consumo de fabricantes diferentes (Stop = ST; Deep-sleep = Espressif) | Separar por fabricante |
| t6 prompt `:1779` | ✅ "MOSFET logic-level" com gate de 3,3 V: muitos têm RDS(on) especificado só a 4,5 V | Exigir RDS(on) especificado em VGS ≤ 2,5–3,3 V ou usar driver de gate |
| t20 prompt `:2027` | ✅ Vibração de motor a **100 Hz** dá Nyquist de 50 Hz, abaixo da frequência de rotação de motores de 3000–3600 rpm e muito abaixo de falhas de rolamento | ≥ 1–3,2 kHz (MPU6050 até 1 kHz, ADXL345 até 3,2 kHz) e explicar aliasing |
| t8 `:1803` | ✅ "Saleae clone" incentiva uso de clone com software proprietário | "analisador baseado em FX2 com firmware livre (fx2lafw) + PulseView" |
| t16 why `:1947` · t20 why `:2017` · t18 why `:1983` · t15 why `:1930` · t11 why `:1858` · t22 why `:2053` | ✅ Afirmações de mercado e salário sem fonte ("pagam acima da média", "mais aquecidas de 2026", "grande parte das vagas", "eliminados por robôs ATS") | Reescrever como orientação, sem números nem promessas |
| t17 why `:1964` | ✅ "recalls milionários", hipérbole | Tom factual |
| Projeto 3 `:2125` | 🔍 "100% gratuito": acessar um backend **local** a partir do Wokwi exige o Private IoT Gateway, que parece ser recurso pago. Broker público (`test.mosquitto.org`) expõe dados | Conferir em docs.wokwi.com; alertar que broker público não serve para dados reais |
| t9 `:1829` | 🔍 "KiCad 8/9": pode já existir KiCad 10 em dez/2026 | Conferir kicad.org; evitar versão fixa |
| t12 `:1885-1886` | 🔍 "ESP-IDF v5.x": pode existir v6 | Conferir docs.espressif.com; citar a versão estável vigente |
| t20 `:2016,2021` | 🔍 Nome atual de "LiteRT for Microcontrollers" / tflite-micro | Conferir ai.google.dev/edge/litert |
| t23 tools `:2078` | 🔍 "Pramp" parece ter sido absorvido por outro serviço | Conferir ou remover |
| Cabeçalho `:1373` "Edição 2026" e prioridade "Diferencial 2026" | Rótulos datados | Rótulo sem ano ou data de revisão do conteúdo |

### A.6 Lacunas de conteúdo para um roadmap "absurdamente completo"
O que falta (o iniciante sentiria falta):
1. **Fase de pré-requisitos:** matemática (álgebra, trigonometria, números complexos, logaritmos/dB, noções de cálculo, estatística) e física (carga, tensão, corrente, potência, energia, campo).
2. **Sinais e sistemas e DSP:** amostragem/Nyquist/aliasing, filtros FIR/IIR, FFT, janelamento. Hoje só aparecem soltos em t20.
3. **Controle:** malha aberta/fechada, PID, controle de motores DC/passo/BLDC, encoders.
4. **Eletrônica de potência e fontes:** LDO vs buck/boost, dissipação térmica, baterias Li-ion e carregadores, proteção contra polaridade reversa.
5. **Python como linguagem de trabalho:** scripts de bancada, pyserial, automação de testes, Jupyter. Hoje só aparece como ferramenta.
6. **Sistemas operacionais e concorrência em geral** (processos/threads, memória virtual) e **redes de base** (modelo OSI/TCP-IP).
7. **Segurança como trilha própria:** modelagem de ameaças, criptografia básica, gestão de segredos, CVEs, regras de cibersegurança para produtos (ex.: EU Cyber Resilience Act; 🔍 conferir) e ETSI EN 303 645 para IoT de consumo.
8. **Normas e regulamentação:** IPC (soldagem/PCB), compatibilidade eletromagnética (EMC), segurança elétrica, homologação Anatel para rádio no Brasil, RoHS, MISRA C, IEC 61508 e ISO 26262 (só como panorama).
9. **Segurança de bancada:** ESD, tensão de rede, baterias de lítio e ferro de solda. Hoje só "cuidados contra ESD".
10. **Kit de bancada mínimo e alternativas sem hardware** (sem preços). Hoje só "simulado".
11. **Glossário** (centenas de siglas: GPIO, ISR, DMA, MMIO, LWT, OTA…) e **pré-requisitos por tópico** (grafo de dependências).
12. **Plano semanal:** cronograma por ritmo, revisão espaçada, metas por semana e marcos.
13. **Recursos canônicos por tópico** (documentação oficial: Arm, ST, Espressif, Raspberry Pi, FreeRTOS.org, Zephyr, kernel.org, Bootlin docs livres, KiCad docs, MQTT.org, TensorFlow/LiteRT, Edge Impulse docs).
14. **Comunidades e ética de colaboração** (fóruns oficiais dos fabricantes, open source, como pedir ajuda com um exemplo mínimo).
15. **Autoavaliação:** critérios de "dominado" por tópico, quizzes ou flashcards.
16. **Mais perguntas de entrevista:** hoje são 14, só 2 de IA, nenhuma de eletrônica analógica, Git, Linux de usuário, redes, segurança ou comportamental.
17. **Trilha de IA mais completa:** fundamentos de ML (regressão, classificação, overfitting, métricas), dados, ética e privacidade (LGPD) no uso de LLM, avaliação.
18. **Carreira no Brasil:** estágio/trainee, editais, como ler uma vaga, portfólio sem experiência. Sem números salariais.

---

## B. Inspirações visuais (✅ imagens abertas; hex amostrados por pixel, aproximados)
**Referência 1, landing "Roadmap"** (`referencias/inspiracao-1-landing-roadmap.png`, 1024×768):
- Moldura externa em gradiente lilás→rosa (`#aa92bf` → `#cb97b8`). Cartão principal quase preto (`#0f0e17`–`#14121c`), com raio grande (~16–20px).
- **Brilho difuso** no topo esquerdo: azul profundo `#0d3062`/`#132561` fundindo com vermelho/terracota `#6c3632`–`#773930`, como mesh gradient com blur forte. Saturação baixa, nada neon.
- Nav fina e centralizada em maiúsculas monoespaçadas e espaçadas (FEATURES/PRICING/…), botão "SIGN IN" com contorno de gradiente iridescente. Linha divisória sutil.
- Título "Roadmap" grande em sans geométrica (estilo Sora/Space Grotesk/Manrope, peso semibold), branco esverdeado (`#f3fbf6`/`#d2f0ed`). Subtítulo centralizado ~18px. CTA branco pequeno com **canto chanfrado**, texto mono em maiúsculas.
- Ilustração isométrica central (computador retrô roxo `#915cdb`, teal `#318db0`/`#4d8c9e`, menta, laranja `#dd744f`; pixel art, joystick) dentro de uma "janela" com borda fina iridescente.
- Elementos flutuantes de vidro: barra de ícones (casa, documento, busca, +) em pílula translúcida `#382b36` com blur; card de notificação `#221f30` com raio ~12px; campo "AI is generating" em pílula escura `#0e0c18` com spinner. Pequenas esferas decorativas (verde, roxa).
- Para a v2: usar a mesma linguagem (escuro + brilho difuso + vidro + bordas iridescentes), com ilustração **original de hardware** (placa/MCU/osciloscópio) no lugar do computador retrô, e sem a marca.

**Referência 2, dashboard** (`referencias/inspiracao-2-dashboard.png`):
- Fundo externo lavanda `#cfc1dc`. App preto `#050505`–`#050709`. Cards `#120e1a`/`#15111e` (preto-violeta) com raio ~18–20px, sem bordas fortes (contraste tonal mínimo) e brilho roxo interno no rodapé de alguns cards (`#4d2774`).
- **Sidebar de ícones** estreita (~48px) em pílula vertical `#120e1a`. Item ativo é um círculo roxo `#8541ca`; ícones de linha finos; configurações no pé.
- Topo: "Welcome, …" em sans grande e leve. **Busca em pílula** `#18141f` com ícone à direita. Toggle de tema em pílula com o ativo em roxo claro `#db9fff`. Sino com ponto rosa. Botões-pílula ("Add task", cronômetro com ícone roxo).
- **Timeline/Gantt** com eixo de datas à esquerda e sprints embaixo, linhas tracejadas verticais. Barras `#2b203d`/`#251c36` com **faixa colorida de 3–4px à esquerda** (roxo/magenta `#9c39a6`, verde `#196a46`) e avatares.
- **Anéis de progresso concêntricos** (3 anéis: azul `#4c74f4`, magenta `#ee5bea`, roxo `#a14cef`) com valor central "76%" e legenda com dot + nome + dias + %.
- **Tabela de tarefas** limpa: cabeçalho cinza pequeno, linhas com divisória sutil, mini barras de progresso (verde `#4ac58e`, laranja `#fd9e61`, vermelho-salmão), ícones de clipe/comentário e chevron em círculo.
- Card "AI Predictions": ícone em círculo com gradiente roxo→rosa (`#c474e3`), número grande "76%" e barra de gradiente `#b54df4`→`#e64ef3`. Card de resultados com sparkline roxa sobre área em gradiente e "12/23" com o denominador esmaecido.
- Botões de ação: ícone em círculo com contorno fino (↗, ⋮).
- Tipografia: sans geométrica/humanista leve (estilo Inter/Manrope). Títulos de card ~18px regular, números grandes e leves, rótulos ~11–12px. **Na v2 o mínimo é 13px.**

**Paleta-síntese sugerida (🔍 decisão do arquiteto):** fundo `#07060b`/`#0b0a12`; superfície `#120e1a`; superfície elevada `#1a1526`; roxo primário `#8b5cf6`–`#a14cef`; magenta `#ee5bea`; azul `#4c74f4`; texto `#f3f1f7`/`#a59fb3`; sucesso `#4ac58e`; alerta `#fd9e61`. Raios 12/16/20px + pílula 999px; vidro `rgba(255,255,255,.04–.06)` + `backdrop-filter: blur(12–20px)` + borda `rgba(255,255,255,.08)`. Checar contraste AA (o cinza de rótulo da referência provavelmente reprova).

---

## C. Convenções locais de Next.js (✅ lido em `package.json`, configs e `node_modules`)
Projetos Next encontrados: `projeto-irmão-A`, `projeto-irmão-B`, `projeto-irmão-C`, `projeto-irmão-D/web`, `projeto-irmão-E/frontend`, `projeto-irmão-F/frontend`, `POO-UNDB/frontend` (legado: Next 14/React 18/Tailwind 3). **`projeto-irmão-G` não usa Next**: é Vite + React 19 + Hono, mas é a melhor referência de testes.

| Projeto | next (instalado) | react | TS | Lint/format | Testes | CSS | PM |
|---|---|---|---|---|---|---|---|
| projeto-irmão-A | 16.4.6 | 19.3.0 | 5.9.3 | **Biome 2.5.15** (`biome.json`: 2 espaços, 100 col, aspas duplas, `;`, domínios react/next) | — (CI: lint+typecheck+build, `.github/workflows/quality.yml`) | Tailwind 4 (`@tailwindcss/postcss`) | npm (lock) |
| projeto-irmão-D/web | 16.5.1 | 19.3.1 | **7.0.2** | — | **Vitest 5.1.2** (`vitest.config.mts`, env node, `src/**/*.test.ts`) | Tailwind 4.3.5 | npm |
| aurora / clinica | 16.4.5 | 19.3.1 | 7.0.2 | `lint` = `tsc --noEmit` | — | Tailwind 4 + framer-motion + lucide-react; `next/font/google` (aurora `src/app/layout.tsx:2`) | npm |
| projeto-irmão-E/frontend | 15.5.29 | 19.1.0 | 5.9.3 | ESLint 9 + eslint-config-next | — | Tailwind 4; CSP estrita em `next.config.ts` | npm |
| projeto-irmão-F/frontend | 15.5.28 (declarado) | 19.3.1 | 5.9.3 | — | Vitest 5.0.5 | Tailwind 4 | npm |
| projeto-irmão-G (Vite) | — | 19 | — | ESLint + Prettier (`semi:false, singleQuote, printWidth 100`) | Vitest (projetos unit/web com **jsdom**) + @testing-library/react 16.3.3 + jest-dom 8 + user-event 14 + Playwright 1.66 | Tailwind 4 | **pnpm 12.23.0** (`packageManager`) |

Padrões recorrentes:
- `src/app` (App Router), `src/components/{ui,layout,…}`, `src/lib`, `src/data` ou `src/config` (aurora); alias `@/* → ./src/*`.
- `tsconfig` `strict: true`, `moduleResolution: bundler`, `jsx: react-jsx`; projeto-irmão-D acrescenta `noUncheckedIndexedAccess` (recomendado aqui).
- Scripts `dev/build/start/typecheck/lint/test`.
- `reactStrictMode: true`, `poweredByHeader: false`.
- **Nenhum projeto usa `output: 'export'`** (busca sem resultado).
- Porta: projeto-irmão-D usa 3000 e projeto-irmão-F usa 3300, o que confirma usar outra (ex.: 3210).
- `AGENTS.md` gerado pelo próprio `next dev` (projeto-irmão-A) avisa: "This is NOT the Next.js you know… leia `node_modules/next/dist/docs/`". Os docs ficam em `node_modules/next/dist/docs/app/guides/static-exports.md`.
- 🔍 Risco para o arquiteto: `next build` com export emite `/_next/...` **absoluto**. A doc do `assetPrefix` (`…/next-config-js/assetPrefix.md`) só fala de CDN/URL absoluta, e `basePath` exige caminho conhecido. Servir num **subcaminho desconhecido** provavelmente exige pós-processar `out/` (reescrever para caminhos relativos) ou uma solução equivalente. Validar com `next build` + servir `out/` num subdiretório qualquer.

## D. Ambiente (✅ comandos executados)
- `node -v` v26.15.0 · `npm -v` 12.2.3 · `pnpm -v` 12.23.0 · bun e yarn ausentes.
- Rede para o registro npm: **OK** (`npm view next version` → 16.5.3).
- Versões estáveis (`npm view <pkg> version`, 2026-12-18):

| Pacote | Versão |
|---|---|
| next | 16.5.3 (engines node ≥20.9.0; peer react `^18.2 ‖ ^19`) |
| react / react-dom | 19.3.1 |
| typescript | 7.1.2 |
| vitest | 5.1.2 |
| @testing-library/react | 16.3.3 |
| @testing-library/jest-dom | 8.0.0 |
| @testing-library/user-event | 14.6.15 |
| jsdom | 31.3.0 |
| @vitejs/plugin-react | 6.3.1 |
| @biomejs/biome | 2.6.11 |
| eslint / eslint-config-next | 10.17.0 / 16.5.3 |
| tailwindcss | 4.3.5 |
| @playwright/test | 1.66.1 |

- Armadilhas já registradas no Livro de Ocorrências e relevantes aqui:
  - `typescript-eslint-peer-ts7`: typescript-eslint 8 não aceita TS 7. Argumento a favor de Biome ou de travar TS 5.9.
  - `pnpm12-ignored-builds`: `ERR_PNPM_IGNORED_BUILDS`.
  - `testing-library-cleanup-sem-globals`.
  - `keyframe-escala-encolhe-alvo`, `input-oculto-alvo-pequeno`, `playwright-mobile-innerwidth-overflow`, `fullpage-vidro-translucido` e `playwright-colorscheme-padrao-claro`.
- Memória local: a porta 3000 está ocupada e o jsdom usa `localhost:3000` por padrão, então é preciso conferir mocks/URL do ambiente de teste.

## E. Vault (`<vault Obsidian>`)
- **Notas técnicas úteis:**
  - [[MOC - Wiki Tecnica]] em `02 - Areas/` (trilhas Backend, Linux/Redes, Arquitetura & IA; sem `atualizado:`).
  - [[App Web Offline em Arquivo Unico]] em `03 - Recursos/` (atualizado 2026-12-16): build modular → HTML único. Relevante como alternativa ou complemento ao destino estático.
  - [[Documentacao Tecnica como Codigo]] e [[Custos e Otimizacao de Agentes de IA]] em `03 - Recursos/`.
  - [[Aprendizado de redes]] em `02 - Areas/Estudos/` (triagem, quase vazio).
  - **Não existe** nota de embarcados, eletrônica, RTOS ou TinyML no vault (grep por ESP32/FreeRTOS/TinyML/STM32/eletrônica sem resultado de conteúdo). O conteúdo novo deve vir de fontes oficiais.
- **Notas de projeto:** `01 - Projetos/<Nome>.md`. Template em `99 - Meta/Templates/Projeto.md` (frontmatter `tipo: projeto, status, prioridade, repo, criado`). Exemplo completo em `01 - Projetos/Controle Financeiro.md`, que acrescenta `caminho_local`, `atualizado`, `situacao: rascunho` e `tags`, e aponta para decisões e runbook **no repositório**, sem copiar. Índice: [[MOC - Projetos Dev]] (Base `99 - Meta/Bases/Projetos.base`).
- **Livro de Ocorrências:** `03 - Recursos/Livro de Ocorrencias - Engenharia.md` (atualizado 2026-12-18; índice com colunas Chave | Stack | Recorrência | Última vez | Resumo; regras em [[Modo - Dev Colheita e Ocorrencias]]).
- **Runbooks:** não há pasta de runbooks no vault. A convenção é `docs/RUNBOOK.md` (ou `docs/runbook.md`) no repositório, citado na nota do projeto. A estrutura padrão está em `03 - Recursos/Modos-Dev/Modo - Dev Runbook.md:27+`. Playbooks ficam em `02 - Areas/Trabalho/Playbooks/` (template `99 - Meta/Templates/Playbook.md`).

---

## Tabela de divergências / bugs
| # | Sev. | Item | Onde | Estado |
|---|---|---|---|---|
| 1 | 🔴 | Importação sem validação grava estado inválido; o app quebra a cada recarga (só o Reset recupera, apagando tudo) | `:2817-2824`, `:2310` | ✅ |
| 2 | 🔴 | Subtópicos guardados por índice posicional: reordenar ou editar o conteúdo na v2 atribui o progresso ao item errado | `:2273`, `:2305-2312`, `:2581` | ✅ |
| 3 | 🔴 | Cards de tópico inacessíveis por teclado | `:2478`, `:2512` | ✅ |
| 4 | 🟡 | `<stdint.h>`/`<stdbool.h>` somem da tela (innerHTML); padrão `innerHTML` com dados (XSS latente) | `:1842`, `:2568-2576` (+ `:2387`, `:2412`, `:2509`, `:2542`, `:2615`, `:2653`, `:2665`, `:2690`) | ✅ |
| 5 | 🟡 | Drawer/modal sem semântica de diálogo nem gestão de foco; drawer fechado ainda focável com `aria-hidden` | `:1556`, `:1029-1048`, `:1631`, `:2755` | ✅ |
| 6 | 🟡 | Imprimir e Exportar (download) bloqueados em iframe sandbox, sem "Copiar JSON" | `:2789`, `:2794-2805` | ✅ |
| 7 | 🟡 | `execCommand('copy')` obsoleto e com sucesso falso | `:2328-2343` | ✅ |
| 8 | 🟡 | Status e checklist podem divergir (ex.: `done` com subtópicos desmarcados); % ignora subtópicos | `:2584-2591`, `:2765`, `:2372` | ✅ |
| 9 | 🟡 | 22 fontes < 13px, sem `:focus-visible`, sem `prefers-reduced-motion`, alvos < 44px, emojis como ícones | ver A.4 | ✅ |
| 10 | 🟡 | Conteúdo: imprecisões técnicas (volatile/threads, 100 Hz em vibração, Harvard, I2C, logic-level) e afirmações sem fonte | ver A.5 | ✅ / 🔍 |
| 11 | ⚪ | Contagens fixas no HTML; `phase.desc` nunca exibido; `data-qa-idx` filtrado; render duplo nos selects; `100vh` | `:1416,1440,1444,1448,1538`; `:1667-1672`; `:2690`; `:2737`; `:1035` | ✅ |
| 12 | ⚪ | Gravação a cada tecla nas anotações; toast repetido se o storage falhar | `:2774-2780`, `:2297` | ✅ |
| 13 | ⚪ | Briefing × código: contagens do briefing (6/23/5/14, chave v1) **conferem** com o código | `00-briefing.md` | ✅ |

## Limitações / não conferido
- Não abri o legado num navegador: os efeitos de render (sumiço do `<stdint.h>`, crash pós-import) foram deduzidos lendo o código e as regras do parser HTML. Para validar: abrir o HTML, entrar em t10, e importar `{"topics":{"t1":{}}}`.
- Itens 🔍 de conteúdo (Wokwi gateway pago, KiCad 10, ESP-IDF v6, nome LiteRT Micro, Pramp, CRA/ETSI) **não** foram checados na web. O executor deve confirmar nas fontes oficiais antes de escrever.
- Hex das inspirações são amostras de pixel em JPEG/PNG comprimido (±5%). Fontes das imagens identificadas só por semelhança.
- Não verifiquei na prática se Next 16.5 + `output: 'export'` gera caminhos relativos nem se suporta TS 7.1. O projeto-irmão-D compila com TS 7.0.2 + Next 16.5.1, segundo o que está instalado, mas não rodei o build.
- Não li arquivos `.env*` (projeto-irmão-D tem `.env.local`; ignorado por regra).
- Escritas fora do relatório: um script temporário em `/tmp/consultar-roadmap/` (fora do projeto) para contar o conteúdo, já removido. Nada mais foi criado ou alterado.
