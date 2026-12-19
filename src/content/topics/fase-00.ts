import type { Topic } from "@/domain/content";
import { defineTopic } from "../defineTopic";

export const FASE_00: Topic[] = [
  defineTopic("como-estudar-engenharia", {
    summary:
      "Método para aprender engenharia de forma duradoura (prática deliberada, recuperação ativa, revisão espaçada e caderno de engenharia) e como tirar proveito deste roadmap: trilhas, prioridades, plano semanal e progresso salvo no navegador.",
    why: "Embarcados mistura eletrônica, física, software e muita documentação em inglês; quem só assiste a vídeos tem a sensação de entender e trava na primeira bancada. Um método de estudo explícito transforma horas em habilidade verificável, e saber pedir ajuda com um exemplo mínimo reproduzível faz comunidades e colegas responderem em vez de ignorarem. Este tópico também explica como o roadmap foi organizado, para você escolher o caminho certo em vez de tentar estudar tudo ao mesmo tempo.",
    subtopics: [
      {
        id: "como-estudar-engenharia--usar-este-roadmap",
        text: "Como usar este roadmap: fases em ordem sugerida, trilhas temáticas (fundamentos, computação, hardware, embarcados, sinais e controle, segurança, IA e carreira), pré-requisitos de cada tópico e o que cada tópico libera",
      },
      {
        id: "como-estudar-engenharia--prioridades",
        text: "Prioridades: essencial (base exigida pelos tópicos seguintes), diferencial (amplia o repertório e o portfólio) e avançado (especialização para depois da base); comece pelas essenciais e use os filtros por fase, trilha e prioridade",
      },
      {
        id: "como-estudar-engenharia--plano-semanal",
        text: "Plano semanal: escolher ritmo (horas por semana), escopo (só essenciais, essenciais e diferenciais, ou tudo) e data de início; o gerador respeita os pré-requisitos, limita tópicos simultâneos e reserva parte do tempo para revisão espaçada",
      },
      {
        id: "como-estudar-engenharia--progresso-no-navegador",
        text: "Progresso salvo no navegador (`localStorage`): status, subtópicos marcados e anotações ficam só naquele navegador e perfil, não sincronizam entre dispositivos e somem se os dados do site forem apagados; exporte o JSON com frequência como backup",
      },
      {
        id: "como-estudar-engenharia--pratica-deliberada",
        text: "Prática deliberada: metas pequenas e mensuráveis, dificuldade logo acima do confortável, feedback imediato (compilador, teste automatizado, instrumento de medida) e repetição com correção do erro",
      },
      {
        id: "como-estudar-engenharia--recuperacao-ativa-e-revisao-espacada",
        text: "Recuperação ativa (testar-se antes de reler) e revisão espaçada com flashcards (ex.: Anki) em intervalos crescentes; um card por fato, escrito com suas palavras",
      },
      {
        id: "como-estudar-engenharia--explicar-para-aprender",
        text: "Explicar para aprender: escrever ou falar o conceito em linguagem simples, desenhar diagramas de blocos e de tempo, e voltar à fonte exatamente onde a explicação travou",
      },
      {
        id: "como-estudar-engenharia--caderno-de-engenharia",
        text: "Caderno de engenharia (lab notebook): data, objetivo, hipótese, montagem ou código, medições com unidades, resultado, conclusão e próximo passo; em papel ou em Markdown versionado no Git",
      },
      {
        id: "como-estudar-engenharia--exemplo-minimo-reproduzivel",
        text: "Pedir ajuda com exemplo mínimo reproduzível: o que você esperava, o que aconteceu, mensagem de erro completa, versões de ferramentas e placa, o menor código ou circuito que reproduz o problema e o que você já tentou",
      },
      {
        id: "como-estudar-engenharia--ia-como-tutor",
        text: "IA como tutor, não como atalho: pedir explicações, perguntas de diagnóstico e revisão do seu código; escrever você a primeira versão, conferir tudo na documentação oficial e nunca colar segredos ou código de empresa",
      },
      {
        id: "como-estudar-engenharia--rotina-sustentavel",
        text: "Rotina sustentável: blocos de foco com pausas, sessões curtas e frequentes em vez de maratonas, sono como parte do aprendizado e um plano para retomar depois de semanas paradas",
      },
    ],
    tools: [
      "Anki (repetição espaçada)",
      "Editor de Markdown (VS Code, Obsidian ou similar) com o caderno versionado no Git",
      "Plano semanal e exportação de progresso deste site",
      "Temporizador para blocos de foco",
      "GitHub Issues ou fóruns oficiais para registrar dúvidas com exemplo mínimo",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Anki: flashcards com repetição espaçada",
        url: "https://apps.ankiweb.net/",
        free: true,
        lang: "en",
        note: "Gratuito no computador e no Android; a interface tem tradução para português.",
      },
      {
        kind: "curso",
        title: "CS50x (Harvard): introdução à ciência da computação",
        url: "https://cs50.harvard.edu/x/",
        free: true,
        lang: "en",
        note: "Bom modelo de estudo com exercícios verificáveis e correção automática.",
      },
      {
        kind: "curso",
        title: "The Missing Semester of Your CS Education (MIT)",
        url: "https://missing.csail.mit.edu/",
        free: true,
        lang: "en",
        note: "Ferramentas do dia a dia (terminal, Git, editor, depuração) que aceleram todo o resto.",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs: issues (como relatar problemas)",
        url: "https://docs.github.com/en/issues",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como tutor socrático: peça diagnóstico do que você já sabe, explicações com exemplos de bancada, exercícios sem resposta e correção do seu raciocínio. Toda afirmação técnica precisa ser conferida numa fonte oficial (documentação, datasheet, livro) antes de entrar no caderno ou nos flashcards; a IA erra com confiança.",
      prompt:
        "Sou iniciante e estou estudando o tema [TEMA] num roadmap de sistemas embarcados. Não me dê respostas prontas. Faça assim: (1) me faça 5 perguntas de diagnóstico, uma por vez, para descobrir o que eu já sei; (2) com base nas minhas respostas, explique só o que falta, com um exemplo concreto de bancada ou de código; (3) proponha 3 exercícios em dificuldade crescente, sem gabarito; (4) depois que eu responder, aponte o passo exato em que errei; (5) ao final, gere 10 flashcards no formato 'pergunta;resposta' para importar no Anki e indique em que documentação oficial devo conferir cada um.",
    },
    challenge:
      "Monte seu sistema de estudo em uma semana: configure o plano semanal deste site (ritmo, escopo e data de início); crie um repositório Git `caderno-de-engenharia` com um modelo de entrada (data, objetivo, hipótese, procedimento, resultado, próximo passo) e registre 3 sessões reais; crie 20 flashcards no Anki com o que aprendeu; escreva um pedido de ajuda no formato de exemplo mínimo reproduzível sobre um erro real (ou provocado de propósito num programa pequeno). Verificação: 3 commits datados no caderno, revisões do deck em pelo menos 3 dias diferentes e um arquivo JSON de progresso exportado do site.",
    mastery: [
      "Tem um plano semanal configurado e ajusta o ritmo quando não consegue cumpri-lo, em vez de abandonar.",
      "Revisa flashcards com regularidade e cria cards novos ao concluir cada tópico.",
      "Mantém um caderno de engenharia em que outra pessoa consegue repetir o experimento só lendo a entrada.",
      "Escreve pedidos de ajuda que alguém consegue reproduzir sem fazer perguntas adicionais.",
      "Usa IA para perguntas e revisão e cita a fonte oficial que confirmou cada resposta.",
    ],
    selfCheck: [
      {
        question: "Por que reler o material dá a sensação de aprendizado sem que ele aconteça?",
        answer:
          "Reler gera fluência de reconhecimento: o texto parece familiar e isso é confundido com domínio. Mas numa entrevista, prova ou bancada você precisa recuperar a informação sem o texto na frente. Testar-se (flashcards, resolver o problema sem olhar, explicar em voz alta) força essa recuperação e expõe as lacunas, e espaçar as revisões combate o esquecimento.",
      },
      {
        question: "Onde fica o seu progresso neste site e como não perdê-lo?",
        answer:
          "No `localStorage` do navegador, apenas naquele navegador e perfil. Ele não sincroniza entre dispositivos, não existe em janela anônima depois de fechada e é apagado se você limpar os dados do site. Para não perder, exporte o JSON periodicamente e importe-o no outro dispositivo quando trocar de máquina.",
      },
      {
        question: "O que torna um pedido de ajuda técnico fácil de responder?",
        answer:
          "Ser um exemplo mínimo reproduzível: objetivo, comportamento esperado e obtido, mensagem de erro completa (texto, não foto), versões da ferramenta, sistema e placa, o menor código ou circuito que ainda mostra o problema e o que já foi tentado. Reduzir o exemplo muitas vezes revela a causa antes mesmo de enviar a pergunta.",
      },
      {
        question: "Qual a diferença prática entre tópicos essenciais, diferenciais e avançados?",
        answer:
          "Essenciais formam a base exigida pelos tópicos seguintes e devem vir primeiro. Diferenciais ampliam o repertório e dão material para portfólio depois da base. Avançados são especializações que só rendem com a base sólida. O plano semanal permite escolher o escopo e sempre inclui os pré-requisitos ainda não concluídos.",
      },
    ],
  }),

  defineTopic("matematica-para-engenharia", {
    summary:
      "A matemática que aparece todo dia em eletrônica e firmware: álgebra com prefixos SI, funções, trigonometria, exponencial, logaritmo e decibéis, números complexos, noções de derivada e integral, vetores e matrizes.",
    why: "Constante de tempo de um filtro RC, ganho em decibéis, impedância de um capacitor, frequência de amostragem e calibração de sensor são contas, não decoreba. Sem essa base, datasheets e notas de aplicação viram fórmulas mágicas copiadas sem entender as condições. O objetivo aqui não é o rigor de um curso de cálculo, e sim fluência para modelar, estimar e conferir resultados.",
    subtopics: [
      {
        id: "matematica-para-engenharia--algebra-e-prefixos-si",
        text: "Álgebra: frações, potências, notação científica e prefixos SI (p, n, µ, m, k, M, G), isolar variáveis, equações de 1º e 2º grau e sistemas lineares pequenos",
      },
      {
        id: "matematica-para-engenharia--funcoes-e-graficos",
        text: "Funções e gráficos: linear, quadrática, inversa (`1/x`), exponencial e logarítmica; inclinação, interseções e leitura de gráficos em escala logarítmica como os de datasheets",
      },
      {
        id: "matematica-para-engenharia--trigonometria",
        text: "Trigonometria: radianos e graus, seno, cosseno e tangente, círculo unitário, identidades básicas e sinais senoidais `A·sin(2πft + φ)` (amplitude, frequência e fase)",
      },
      {
        id: "matematica-para-engenharia--exponencial-log-e-db",
        text: "Exponencial e logaritmo: carga de capacitor `1 − e^(−t/τ)` com τ = RC, logaritmos na base 10 e natural, decibéis (`20·log10` para razão de tensão, `10·log10` para razão de potência) e dBm",
      },
      {
        id: "matematica-para-engenharia--numeros-complexos",
        text: "Números complexos: forma retangular e polar, módulo e fase, conjugado, fórmula de Euler `e^(jθ) = cos θ + j·sin θ`, o `j` da engenharia elétrica e fasores para análise CA",
      },
      {
        id: "matematica-para-engenharia--nocoes-de-derivada",
        text: "Noções de derivada: taxa de variação e inclinação, regras básicas, máximos e mínimos e as relações `i = C·dv/dt` e `v = L·di/dt`",
      },
      {
        id: "matematica-para-engenharia--nocoes-de-integral",
        text: "Noções de integral: área sob a curva, carga como integral da corrente, energia como integral da potência, valor médio e valor eficaz (RMS) de um sinal",
      },
      {
        id: "matematica-para-engenharia--vetores-e-matrizes",
        text: "Vetores e matrizes: soma, produto escalar, multiplicação de matrizes, solução de sistemas lineares (base da análise nodal) e rotações aplicadas a dados de acelerômetro",
      },
      {
        id: "matematica-para-engenharia--matematica-discreta",
        text: "Matemática discreta para computação: lógica booleana, potências de 2, aritmética modular (contadores que dão a volta e índices de buffer circular)",
      },
      {
        id: "matematica-para-engenharia--estimativa-e-unidades",
        text: "Estimativa e análise dimensional: conferir unidades em cada passo, calcular a ordem de grandeza antes da conta exata e usar algarismos significativos coerentes com a medição",
      },
      {
        id: "matematica-para-engenharia--verificacao-com-python",
        text: "Verificação numérica com Python: `numpy` e `matplotlib` para plotar funções, `cmath` para complexos e `numpy.linalg.solve` para conferir contas feitas à mão",
      },
    ],
    tools: [
      "Python com NumPy e Matplotlib",
      "Jupyter para cadernos de exercícios",
      "GeoGebra para visualizar funções",
      "Calculadora científica com modo de números complexos",
      "Khan Academy para exercícios com correção automática",
    ],
    resources: [
      {
        kind: "curso",
        title: "Khan Academy em português: matemática do básico ao cálculo",
        url: "https://pt.khanacademy.org/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 18.01SC: Single Variable Calculus",
        url: "https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/",
        free: true,
        lang: "en",
        note: "Aulas, exercícios e soluções; use só as noções de derivada e integral nesta fase.",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 18.06: Linear Algebra",
        url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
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
        "Peça à IA exercícios contextualizados em circuitos e sinais, resolva à mão e use-a para localizar o passo errado. Para qualquer resultado numérico, exija um script curto em Python que você roda para conferir: modelos de linguagem erram aritmética e sinais com frequência.",
      prompt:
        "Atue como professor de matemática para engenharia elétrica. Tema: [ex.: decibéis e logaritmos]. (1) Explique o conceito com um exemplo de circuito real (filtro RC, ganho de amplificador, atenuação de cabo). (2) Proponha 6 exercícios em dificuldade crescente, com unidades SI e vírgula decimal, SEM as respostas. (3) Quando eu enviar minhas respostas, corrija apontando o passo exato de cada erro. (4) Para cada resposta numérica, forneça um script Python de até 5 linhas que eu possa rodar para conferir. Não arredonde no meio da conta.",
    },
    challenge:
      "Sem hardware, num notebook Jupyter: (a) plote a tensão de carga de um capacitor de 100 nF por um resistor de 10 kΩ alimentado por 3,3 V de 0 a 5τ e marque os pontos em 1τ (cerca de 63,2% da tensão final) e 5τ (acima de 99%); (b) calcule `20·log10(0,707)` e confirme que dá cerca de −3 dB; (c) converta Z = 100 + j100 Ω para a forma polar com `cmath` (módulo de cerca de 141,4 Ω e fase de 45°); (d) resolva com `numpy.linalg.solve` um sistema 3×3 de análise nodal que você montou à mão. Faça todas as contas primeiro no papel e explique qualquer diferença em relação ao Python.",
    mastery: [
      "Converte prefixos SI e notação científica sem errar a ordem de grandeza (ex.: 4,7 µF × 2,2 kΩ = 10,34 ms).",
      "Calcula decibéis de tensão e de potência e sabe que −3 dB em tensão corresponde a metade da potência.",
      "Converte números complexos entre as formas retangular e polar e multiplica e divide na forma polar.",
      "Explica derivada e integral como taxa de variação e área e as aplica em `i = C·dv/dt` e no valor médio de um sinal.",
      "Resolve um sistema linear 3×3 à mão e confere com NumPy.",
    ],
    selfCheck: [
      {
        question:
          "Um sinal cai de 1 V para 0,1 V. Quantos decibéis isso representa? E se a potência cair para um décimo?",
        answer:
          "Para tensão: `20·log10(0,1)` = −20 dB. Para potência: `10·log10(0,1)` = −10 dB. O fator 20 para tensão vem do fato de a potência ser proporcional ao quadrado da tensão (sobre a mesma resistência): `10·log10(V²)` = `20·log10(V)`.",
      },
      {
        question: "Quanto tempo um capacitor leva para carregar quase totalmente num circuito RC?",
        answer:
          "Na prática, cerca de 5τ, com τ = R·C. Em 1τ ele atinge cerca de 63,2% da tensão final (`1 − e^−1`) e em 5τ passa de 99% (`1 − e^−5` ≈ 0,993). Com 10 kΩ e 100 nF, τ = 1 ms e a carga fica praticamente completa em 5 ms.",
      },
      {
        question:
          "Qual é o valor eficaz (RMS) de uma senoide de amplitude de pico Vp e de onde ele vem?",
        answer:
          "Vp/√2, cerca de 0,707·Vp. O RMS é a raiz da média do quadrado do sinal num período: é o valor de tensão contínua que dissiparia a mesma potência média num resistor. Para outras formas de onda (quadrada, triangular) a relação é diferente.",
      },
      {
        question:
          "Por que engenheiros eletricistas escrevem `j` e não `i` para a unidade imaginária?",
        answer:
          "Porque `i` (ou `i(t)`) já é o símbolo de corrente. O significado é o mesmo: `j² = −1`. Multiplicar por `j` gira um fasor de 90°, o que explica a defasagem entre tensão e corrente em capacitores e indutores.",
      },
    ],
  }),

  defineTopic("fisica-da-eletricidade", {
    summary:
      "Os conceitos físicos por trás de todo circuito: carga, campo, tensão, corrente, resistência, potência e energia, capacitância, magnetismo e indutância, corrente alternada e a física do choque elétrico.",
    why: "Quem entende o que tensão e corrente são fisicamente consegue prever por que um fio esquenta, por que um relé gera pico de tensão ao desligar ou por que uma bateria de mAh altos não diz quanta energia tem. Essa intuição evita componentes queimados e é a base de análise de circuitos, fontes de alimentação, motores e segurança de bancada.",
    subtopics: [
      {
        id: "fisica-da-eletricidade--carga-e-campo",
        text: "Carga elétrica (coulomb), lei de Coulomb, campo elétrico, condutores, isolantes e semicondutores",
      },
      {
        id: "fisica-da-eletricidade--tensao-e-potencial",
        text: "Tensão como diferença de potencial (energia por unidade de carga, J/C), referência (GND) e por que toda tensão é medida entre dois pontos",
      },
      {
        id: "fisica-da-eletricidade--corrente",
        text: "Corrente elétrica (C/s), sentido convencional × fluxo de elétrons, corrente contínua e alternada, e aquecimento de fios e trilhas conforme a seção",
      },
      {
        id: "fisica-da-eletricidade--resistencia-e-lei-de-ohm",
        text: "Resistência e resistividade (material, comprimento, seção, temperatura), lei de Ohm `V = R·I` e seus limites: diodos, LEDs e lâmpadas não são ôhmicos",
      },
      {
        id: "fisica-da-eletricidade--potencia-e-energia",
        text: "Potência `P = V·I = I²·R = V²/R`, energia (J e Wh), capacidade de bateria (mAh só vira energia multiplicada pela tensão) e efeito Joule",
      },
      {
        id: "fisica-da-eletricidade--leis-de-kirchhoff",
        text: "Leis de Kirchhoff como conservação: de carga nos nós (correntes) e de energia nas malhas (tensões)",
      },
      {
        id: "fisica-da-eletricidade--capacitancia",
        text: "Capacitância: energia no campo elétrico (`E = ½·C·V²`), dielétricos, tensão nominal e a relação `i = C·dv/dt` (capacitor se opõe a variações bruscas de tensão)",
      },
      {
        id: "fisica-da-eletricidade--magnetismo-e-indutancia",
        text: "Magnetismo e indutância: campo gerado por corrente, lei de Faraday, indutor (`v = L·di/dt`, `E = ½·L·I²`), transformador e força contraeletromotriz em motores e relés",
      },
      {
        id: "fisica-da-eletricidade--corrente-alternada",
        text: "Corrente alternada: frequência, período, valores de pico, pico a pico e eficaz (RMS); por que a tensão da rede elétrica é especificada em valor eficaz",
      },
      {
        id: "fisica-da-eletricidade--fisica-do-choque",
        text: "Física do choque elétrico: é a corrente pelo corpo que fere, a resistência da pele varia com umidade e área de contato, e a tensão de rede pode ser letal",
      },
    ],
    tools: [
      "Falstad Circuit Simulator (no navegador)",
      "Simulações PhET (Universidade do Colorado)",
      "Python para cálculos e gráficos",
      "Multímetro, quando tiver o kit de bancada",
    ],
    resources: [
      {
        kind: "curso",
        title: "Khan Academy: física (eletricidade e magnetismo)",
        url: "https://www.khanacademy.org/science/physics",
        free: true,
        lang: "en",
        note: "Parte do conteúdo tem versão em português em pt.khanacademy.org.",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 8.02: Electricity and Magnetism",
        url: "https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
        note: "Mostra corrente e tensão animadas; ótimo para criar intuição antes da bancada.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar analogias e, principalmente, para listar onde cada analogia falha (a analogia da água engana em capacitores e indutores). Valide fórmulas e unidades num livro ou curso aberto e confirme previsões no simulador.",
      prompt:
        "Explique [CONCEITO, ex.: indutância] para um estudante que vai trabalhar com eletrônica embarcada. (1) Dê uma analogia física e liste explicitamente onde ela deixa de valer. (2) Escreva as equações principais com unidades SI. (3) Descreva 3 situações de bancada (ex.: relé desligando, LED com resistor, fio esquentando) e me pergunte o que acontece fisicamente em cada uma, sem dar a resposta. (4) Depois da minha resposta, corrija e indique um circuito que eu possa montar no simulador Falstad para confirmar.",
    },
    challenge:
      "Sem hardware, no Falstad: (a) monte uma fonte de 5 V com resistores de 1 kΩ e 2,2 kΩ em série; preveja à mão a corrente (cerca de 1,56 mA), a tensão em cada resistor (cerca de 1,56 V e 3,44 V) e a potência dissipada em cada um, e confira; (b) monte um RC com 10 kΩ e 10 µF chaveado e confirme τ = 0,1 s na curva; (c) monte um indutor de 10 mH com uma chave que abre e observe o pico de tensão, depois adicione um diodo em antiparalelo (roda-livre, flyback) e compare. Registre previsão × simulado no caderno de engenharia.",
    mastery: [
      "Explica tensão, corrente, resistência, potência e energia com as unidades corretas.",
      "Converte a capacidade de uma bateria em mAh para energia em Wh usando a tensão nominal.",
      "Prevê corrente e potência em circuitos resistivos simples e confere no simulador.",
      "Explica por que interromper a corrente de um indutor gera um pico de tensão e como o diodo de roda-livre resolve.",
      "Diferencia valores de pico, pico a pico e eficaz de uma senoide.",
    ],
    selfCheck: [
      {
        question: "Uma bateria de 3,7 V e 2000 mAh armazena quanta energia?",
        answer:
          "3,7 V × 2 Ah = 7,4 Wh, ou cerca de 26,6 kJ (7,4 × 3600 J). É um valor nominal: a energia útil depende da corrente de descarga, da temperatura e da tensão de corte do circuito.",
      },
      {
        question: "Por que um resistor de 1/4 W ligado a 12 V com 100 Ω queima?",
        answer:
          "A potência dissipada é `P = V²/R` = 144/100 = 1,44 W, quase seis vezes a potência nominal. O resistor aquece até se danificar. Sempre calcule a potência e escolha um componente com margem (o dobro é uma regra prática comum).",
      },
      {
        question: "No choque elétrico, o que fere: a tensão ou a corrente?",
        answer:
          "A corrente que atravessa o corpo, sobretudo se passa pelo coração. Mas a corrente depende da tensão aplicada e da resistência do caminho, que cai muito com pele úmida ou ferida e maior área de contato. Por isso a tensão de rede é perigosa e não existe tensão segura em todas as condições; projetos de estudo devem usar baixa tensão de fontes certificadas.",
      },
    ],
  }),

  defineTopic("estatistica-e-probabilidade-aplicadas", {
    summary:
      "Estatística e probabilidade para quem mede, testa e treina modelos: estatística descritiva, distribuições, Bayes, ruído e incerteza de medição, médias, regressão para calibração e o básico de avaliação em testes e ML.",
    why: "Toda medição tem ruído e todo sensor tem erro; sem estatística não dá para dizer se uma mudança no firmware melhorou algo ou se foi acaso. Calibração de sensores, testes intermitentes, taxa de falha, detecção de anomalia e machine learning dependem dessas ferramentas. Também é o que permite desconfiar de conclusões tiradas de poucas amostras.",
    subtopics: [
      {
        id: "estatistica-e-probabilidade-aplicadas--estatistica-descritiva",
        text: "Estatística descritiva: média, mediana, moda, variância, desvio-padrão, percentis e quando a mediana representa melhor (latências com picos raros)",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--distribuicoes",
        text: "Histogramas e distribuições: uniforme (erro de quantização), normal (ruído térmico somado), binomial (peças defeituosas num lote) e Poisson (eventos por intervalo, como pacotes ou falhas)",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--probabilidade-e-bayes",
        text: "Probabilidade: eventos independentes e dependentes, probabilidade condicional e teorema de Bayes aplicado a alarmes e detectores com falsos positivos",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--incerteza-de-medicao",
        text: "Incerteza de medição: erro sistemático × aleatório, exatidão × precisão, resolução de ADC e como ler a especificação de um instrumento (± % da leitura + dígitos)",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--media-de-amostras",
        text: "Média de N amostras e média móvel: o desvio-padrão do ruído aleatório independente cai com √N, mas o erro sistemático (offset) continua lá",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--correlacao-e-regressao",
        text: "Correlação × causalidade e regressão linear por mínimos quadrados para calibrar sensores (ganho e offset) e medir o erro residual",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--amostras-e-confianca",
        text: "Tamanho de amostra e intervalo de confiança: quantas repetições fazer antes de concluir que uma mudança teve efeito",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--outliers",
        text: "Outliers e dados sujos: identificar com boxplot e intervalo interquartil, investigar a causa antes de descartar e registrar o critério usado",
      },
      {
        id: "estatistica-e-probabilidade-aplicadas--testes-e-ml",
        text: "Estatística em testes e ML: taxa de falha, testes intermitentes (flaky), matriz de confusão, sobreajuste (overfitting) e separação entre dados de treino e de teste",
      },
    ],
    tools: [
      "Python com `statistics`, NumPy e pandas",
      "Matplotlib para histogramas e boxplots",
      "Jupyter para análises reprodutíveis",
      "Planilha (LibreOffice Calc ou similar) para conferências rápidas",
    ],
    resources: [
      {
        kind: "curso",
        title: "Khan Academy: estatística e probabilidade",
        url: "https://www.khanacademy.org/math/statistics-probability",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OpenCourseWare 18.05: Introduction to Probability and Statistics",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "NIST/SEMATECH e-Handbook of Statistical Methods",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
        note: "Referência aberta do NIST voltada a medição, calibração e controle de processo.",
      },
      {
        kind: "documentacao",
        title: "Python: módulo statistics",
        url: "https://docs.python.org/3/library/statistics.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para escolher análises e gerar código de gráficos, mas exija que ela pergunte primeiro como os dados foram coletados e que liste o que os dados não permitem concluir. Rode o código você mesmo e confira os números com uma segunda ferramenta (planilha ou cálculo manual de um caso).",
      prompt:
        "Tenho este conjunto de medições [cole o CSV ou descreva as colunas]. Antes de qualquer cálculo, pergunte como os dados foram coletados (instrumento, resolução, taxa de amostragem, condições). Depois: (1) sugira as estatísticas e gráficos adequados e justifique cada um; (2) gere código Python com pandas e matplotlib, com eixos rotulados e unidades; (3) aponte possíveis erros sistemáticos, outliers e o que devo investigar; (4) liste explicitamente as conclusões que estes dados NÃO permitem tirar.",
    },
    challenge:
      "Sem hardware: gere em Python 1000 leituras simuladas de um sensor de temperatura com valor real de 25,0 °C, offset de +0,4 °C e ruído gaussiano de desvio-padrão 0,2 °C, quantizadas em passos de 0,0625 °C. Calcule média, mediana e desvio-padrão e plote o histograma. Mostre que a média de blocos de 16 amostras tem desvio-padrão cerca de 4 vezes menor e que o offset não diminui. Depois, com 5 pontos de referência simulados, ajuste ganho e offset com `numpy.polyfit` e reporte o erro residual. Com hardware: repita com um sensor real em temperatura estável e compare com um termômetro de referência.",
    mastery: [
      "Escolhe entre média e mediana para um conjunto de dados e justifica a escolha.",
      "Diferencia exatidão e precisão e explica por que fazer média não remove offset.",
      "Aplica o teorema de Bayes a um alarme com falsos positivos e prevalência baixa.",
      "Calibra um sensor por regressão linear e reporta o erro residual com unidade.",
    ],
    selfCheck: [
      {
        question:
          "Um detector acusa 99% das peças defeituosas e dá falso alarme em 2% das peças boas. Se 1 em cada 1000 peças é defeituosa e o alarme tocou, qual a chance de a peça ser realmente defeituosa?",
        answer:
          "Cerca de 4,7%. Pelo teorema de Bayes: P(defeito | alarme) = (0,99 × 0,001) / (0,99 × 0,001 + 0,02 × 0,999) = 0,00099 / 0,02097 ≈ 0,047. Como a falha é rara, a maioria dos alarmes vem das muitas peças boas; por isso a taxa de falso positivo importa tanto quanto a sensibilidade.",
      },
      {
        question:
          "Por que a média de 16 leituras reduz o ruído cerca de 4 vezes, e quando isso não funciona?",
        answer:
          "Para N amostras independentes com desvio-padrão σ, o desvio-padrão da média é σ/√N; com N = 16, σ/4. Não funciona para erro sistemático (offset, ganho errado), para ruído correlacionado entre amostras (interferência de 60 Hz amostrada em sincronia, deriva lenta) e não melhora a resolução abaixo da quantização se não houver ruído suficiente para variar as leituras.",
      },
      {
        question: "Qual a diferença entre exatidão e precisão?",
        answer:
          "Exatidão é a proximidade do valor real (afetada por erro sistemático); precisão é a repetibilidade das leituras (afetada por erro aleatório). Um sensor pode ser muito preciso e pouco exato: leituras quase idênticas, todas 0,4 °C acima do real. Calibração corrige a exatidão; média e filtragem melhoram a precisão.",
      },
    ],
  }),

  defineTopic("seguranca-de-bancada", {
    summary:
      "Como trabalhar na bancada sem se machucar nem destruir componentes: ESD, tensão de rede, osciloscópio e transformador isolador, capacitores carregados, baterias de lítio, ferro de solda e fumaça de fluxo, alta corrente e incêndio.",
    why: "Eletrônica de baixa tensão é segura na maior parte do tempo, e justamente por isso os acidentes acontecem quando alguém pula para a rede elétrica, carrega uma LiPo sem proteção ou mede com o osciloscópio do jeito errado. Uma descarga eletrostática invisível também pode danificar um MCU sem sinal aparente. Hábitos de segurança aprendidos no começo protegem você, a bancada e o projeto.",
    subtopics: [
      {
        id: "seguranca-de-bancada--esd",
        text: "Descarga eletrostática (ESD): pulseira aterrada com resistor em série (tipicamente da ordem de 1 MΩ), manta dissipativa, embalagens antiestáticas e manusear placas pelas bordas; dano por ESD pode ser latente e aparecer só depois",
      },
      {
        id: "seguranca-de-bancada--tensao-de-rede",
        text: "Tensão de rede (127 V ou 220 V CA, conforme a região): alerta, pode matar. Não trabalhar em circuito energizado, desligar e confirmar ausência de tensão antes de tocar, nunca com bancada ou mãos molhadas; iniciantes ficam em baixa tensão de fonte certificada",
      },
      {
        id: "seguranca-de-bancada--osciloscopio-e-isolamento",
        text: "Osciloscópio e transformador isolador: o jacaré de terra da ponta é ligado ao terra da rede; em circuito não isolado ele cria curto. Use transformador isolador no circuito sob teste ou ponta diferencial, e nunca remova o pino de terra do osciloscópio",
      },
      {
        id: "seguranca-de-bancada--capacitores-carregados",
        text: "Capacitores de fontes e de barramento podem manter tensão perigosa depois de desligados: aguardar, medir e descarregar com resistor adequado, nunca em curto direto; não abrir fontes ligadas à rede",
      },
      {
        id: "seguranca-de-bancada--baterias-de-litio",
        text: "Baterias de lítio (Li-ion e LiPo): alerta de incêndio. Nunca curto-circuitar, perfurar ou carregar sem circuito de proteção e carregador próprio; carregar sob supervisão sobre superfície não inflamável; célula estufada sai de uso e vai para ponto de coleta",
      },
      {
        id: "seguranca-de-bancada--ferro-de-solda-e-fumaca",
        text: "Ferro de solda e fumaça: suporte próprio, desligar ao sair, óculos contra respingos e pontas de terminal cortadas; a fumaça de fluxo irrita e pode sensibilizar as vias respiratórias, então use exaustão ou extrator com filtro; lave as mãos após manusear solda com chumbo",
      },
      {
        id: "seguranca-de-bancada--primeira-energizacao",
        text: "Primeira energização: conferir polaridade e curtos com o multímetro, fonte com limite de corrente ajustado baixo, observar corrente, cheiro e aquecimento anormal, e desligar ao primeiro sinal de problema",
      },
      {
        id: "seguranca-de-bancada--alta-corrente-e-cargas-indutivas",
        text: "Alta corrente e cargas indutivas: fios e conectores dimensionados, fusível próximo à bateria, diodo de roda-livre em relés, motores e solenoides, e atenção a partes móveis",
      },
      {
        id: "seguranca-de-bancada--incendio-e-emergencia",
        text: "Incêndio e emergência: desenergizar primeiro, extintor adequado para equipamento elétrico (classe C no Brasil, como pó químico ou CO2) ao alcance, nada de água em equipamento ligado; bateria de lítio em chamas pode reacender e soltar gases tóxicos: afaste-se e ligue para os Bombeiros (193)",
      },
      {
        id: "seguranca-de-bancada--organizacao-e-epi",
        text: "Organização e EPI: bancada limpa e seca, boa iluminação e ventilação, sem anéis ou pulseiras metálicas perto de circuitos de alta corrente, óculos de proteção e um procedimento escrito para começar e encerrar o trabalho",
      },
    ],
    tools: [
      "Pulseira antiestática com cabo de aterramento e manta dissipativa",
      "Fonte de bancada com limite de corrente",
      "Extrator de fumaça com filtro ou exaustão",
      "Óculos de proteção",
      "Extintor adequado para equipamento elétrico",
      "Falstad para estudar circuitos perigosos só em simulação",
    ],
    resources: [
      {
        kind: "norma",
        title:
          "NR-10: segurança em instalações e serviços em eletricidade (Ministério do Trabalho e Emprego)",
        url: "https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/norma-regulamentadora-no-10-nr-10",
        free: true,
        lang: "pt-BR",
        note: "Obrigatória para trabalho profissional com eletricidade; leia para entender desenergização e bloqueio, não como autorização para mexer na rede.",
      },
      {
        kind: "documentacao",
        title: "Texas Instruments: Electrostatic Discharge (ESD), nota SSYA010A",
        url: "https://www.ti.com/lit/an/ssya010a/ssya010a.pdf",
        free: true,
        lang: "en",
        note: "Modelos de teste, modos de falha e procedimentos de proteção contra ESD.",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
        note: "Estude retificadores e circuitos de rede no simulador, nunca na bancada como iniciante.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar análises de risco e checklists a partir da descrição do seu experimento, mas a palavra final é do manual do equipamento, do datasheet da bateria e das normas. Nunca peça nem siga instruções de IA para trabalhar em circuito de rede energizado.",
      prompt:
        "Vou fazer este experimento na bancada: [descreva tensões, correntes, fontes, baterias, ferramentas e instrumentos]. Atue como responsável de segurança de um laboratório de eletrônica. Liste: (1) cada risco (choque, queimadura, incêndio, fumaça, ESD, dano ao equipamento) com probabilidade e gravidade; (2) uma medida de controle concreta para cada risco; (3) o checklist do que deve estar pronto antes de energizar; (4) critérios objetivos para abortar. Se houver tensão de rede envolvida, diga claramente que não é atividade para iniciante e proponha uma alternativa em baixa tensão ou em simulador.",
    },
    challenge:
      "Escreva no caderno de engenharia o seu procedimento de bancada em uma página: checklist antes de energizar, durante o trabalho e ao encerrar; um croqui da bancada com tomadas, extintor e rota de saída; e o plano para baterias de lítio (carregar, guardar, descartar). Sem hardware: no Falstad, simule uma bobina de relé (indutor) acionada por transistor, com e sem diodo de roda-livre, e registre o pico de tensão no coletor em cada caso. Verificação: um colega segue o checklist sem precisar perguntar nada.",
    mastery: [
      "Segue um checklist de primeira energização (polaridade, curtos, limite de corrente, observação) sem pular etapas.",
      "Explica por que o terra do osciloscópio não pode ser removido e quais são as alternativas seguras.",
      "Carrega, armazena e descarta baterias de lítio corretamente e reconhece uma célula estufada.",
      "Liga exaustão e EPI antes de soldar e mantém o ferro sempre no suporte.",
      "Sabe qual extintor usar em equipamento elétrico e quando simplesmente sair e chamar os bombeiros.",
    ],
    selfCheck: [
      {
        question:
          "Por que ligar o jacaré de terra da ponta do osciloscópio num circuito ligado direto à rede pode ser catastrófico?",
        answer:
          "O jacaré de terra está ligado ao terra de proteção da instalação pelo cabo de força do osciloscópio. Num circuito não isolado, vários pontos estão em potencial diferente do terra; encostar o jacaré cria um curto através da ponta, que pode vaporizar trilhas, danificar o osciloscópio e ferir quem está perto. Use transformador isolador no circuito sob teste ou ponta diferencial. Remover o terra do osciloscópio deixa a carcaça potencialmente energizada: nunca faça isso.",
      },
      {
        question: "Por que a pulseira antiestática tem um resistor de alto valor em série?",
        answer:
          "Para escoar a carga estática de forma controlada e, principalmente, limitar a corrente pelo corpo caso a pessoa encoste numa tensão perigosa. Uma ligação direta ao terra, de baixa impedância, tornaria o corpo um caminho fácil para a corrente de falha.",
      },
      {
        question: "Sua bateria LiPo estufou. O que fazer?",
        answer:
          "Parar de usar e de carregar imediatamente, não perfurar nem amassar, guardar em local ventilado sobre superfície não inflamável e longe de materiais combustíveis, e levar a um ponto de coleta de pilhas e baterias. O estufamento indica gás gerado por degradação interna e risco aumentado de incêndio.",
      },
    ],
  }),

  defineTopic("kit-de-bancada-e-simuladores", {
    summary:
      "O que é realmente necessário para começar (multímetro, fonte com limite de corrente, protoboard, placa de desenvolvimento e analisador lógico com firmware livre) e como estudar sem hardware com Wokwi, Falstad, ngspice, Renode e QEMU.",
    why: "Dá para aprender boa parte do roadmap sem gastar com equipamento, e simuladores permitem errar sem queimar nada. Quando chegar a hora da bancada, saber quais especificações importam evita comprar instrumento inadequado ou inseguro. Simulador e bancada se complementam: o primeiro dá velocidade e repetibilidade, a segunda mostra ruído, mau contato e tolerâncias reais.",
    subtopics: [
      {
        id: "kit-de-bancada-e-simuladores--multimetro",
        text: "Multímetro digital: tensão CC e CA, corrente (borne separado e com fusível), resistência, continuidade e teste de diodo; categoria de segurança (CAT II, CAT III) compatível com o uso",
      },
      {
        id: "kit-de-bancada-e-simuladores--fonte-com-limite-de-corrente",
        text: "Fonte de bancada ajustável com limite de corrente: modos tensão constante (CV) e corrente constante (CC) e por que ela protege a placa na primeira energização",
      },
      {
        id: "kit-de-bancada-e-simuladores--protoboard-e-componentes",
        text: "Protoboard, jumpers e componentes básicos: resistores da série E12, capacitores cerâmicos e eletrolíticos, LEDs, botões, diodos e transistores; limites da protoboard (mau contato, capacitância parasita, pouca corrente)",
      },
      {
        id: "kit-de-bancada-e-simuladores--placa-de-desenvolvimento",
        text: "Placa de desenvolvimento com gravador ou depurador embutido (ex.: famílias STM32 Nucleo, ESP32 DevKit ou Raspberry Pi Pico) e um cabo USB que transmite dados, não só carga",
      },
      {
        id: "kit-de-bancada-e-simuladores--analisador-logico",
        text: "Analisador lógico baseado em FX2 com firmware livre `fx2lafw` + sigrok/PulseView: decodificação de UART, I2C e SPI, limites de taxa de amostragem e de tensão de entrada",
      },
      {
        id: "kit-de-bancada-e-simuladores--osciloscopio",
        text: "Osciloscópio: quando ele passa a ser necessário (sinais analógicos, ruído, tempos de subida, ripple), largura de banda e taxa de amostragem; até lá, analisador lógico e simuladores cobrem o início",
      },
      {
        id: "kit-de-bancada-e-simuladores--ferramentas-de-mao",
        text: "Ferramentas de mão: alicate de corte rente, desencapador, pinça, chaves de precisão e, quando for soldar, ferro com controle de temperatura e extração de fumaça",
      },
      {
        id: "kit-de-bancada-e-simuladores--wokwi",
        text: "Wokwi: simulação no navegador ou no VS Code de placas como ESP32, Raspberry Pi Pico e Arduino, com sensores, displays e analisador lógico virtual que exporta arquivo VCD",
      },
      {
        id: "kit-de-bancada-e-simuladores--falstad-e-ngspice",
        text: "Falstad (circuitos animados no navegador, para intuição) e ngspice (SPICE em linha de comando, análises `.op`, `.tran` e `.ac`, modelos de fabricante)",
      },
      {
        id: "kit-de-bancada-e-simuladores--renode-e-qemu",
        text: "Renode e QEMU: emulação de MCUs e SoCs inteiros para rodar firmware ou Linux sem placa, inclusive em integração contínua",
      },
    ],
    tools: ["Wokwi", "Falstad", "ngspice", "Renode", "QEMU", "sigrok/PulseView"],
    resources: [
      {
        kind: "documentacao",
        title: "Wokwi: documentação",
        url: "https://docs.wokwi.com/",
        free: true,
        lang: "en",
        note: "O plano gratuito cobre os exercícios básicos; alguns recursos, como acessar serviços na sua própria máquina, são de planos pagos. Confira a documentação.",
      },
      {
        kind: "ferramenta",
        title: "Falstad Circuit Simulator",
        url: "https://www.falstad.com/circuit/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "ngspice: simulador SPICE de código aberto",
        url: "https://ngspice.sourceforge.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "sigrok: firmware livre fx2lafw para analisadores baseados em FX2",
        url: "https://sigrok.org/wiki/Fx2lafw",
        free: true,
        lang: "en",
        note: "Lista hardware compatível; o PulseView é a interface gráfica do sigrok.",
      },
      {
        kind: "ferramenta",
        title: "Renode: framework de simulação de sistemas embarcados",
        url: "https://renode.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para entender quais especificações importam em cada instrumento e para planejar o que comprar primeiro, sempre conferindo no manual do instrumento. Não aceite recomendação de marca nem de loja; peça critérios.",
      prompt:
        "Quero montar uma bancada mínima para estudar sistemas embarcados. Meu foco inicial é [ESP32, STM32 ou RP2040] e tenho [descreva espaço e restrições]. Liste em ordem de prioridade os itens essenciais e os que posso adiar. Para cada item, diga as especificações mínimas que importam (ex.: categoria CAT do multímetro, faixa e limite de corrente da fonte, taxa de amostragem e tensão máxima de entrada do analisador lógico) e por quê. Não cite preços nem recomende marcas ou lojas. Para cada item, indique qual simulador substitui enquanto eu não tiver o equipamento.",
    },
    challenge:
      "Sem hardware: no Wokwi, faça um ESP32 ou Raspberry Pi Pico piscar um LED e enviar 'ok' pela UART a cada segundo; adicione o analisador lógico virtual, exporte o VCD e decodifique a UART no PulseView. No ngspice, simule um divisor de tensão com `.op` e um filtro RC com `.tran`; abra o mesmo RC no Falstad e compare a constante de tempo. Com hardware: meça o mesmo divisor com o multímetro, capture a UART da placa real com o analisador lógico e registre no caderno as diferenças entre simulado e medido.",
    mastery: [
      "Explica a função e as especificações mínimas de cada item do kit e o que pode ser adiado.",
      "Mede tensão, resistência e continuidade com segurança e sabe que corrente se mede em série.",
      "Ajusta o limite de corrente da fonte antes de ligar uma placa nova.",
      "Roda o mesmo exercício em Wokwi, Falstad e ngspice e sabe qual usar para cada pergunta.",
      "Decodifica UART ou I2C no PulseView a partir de captura real ou de arquivo VCD.",
    ],
    selfCheck: [
      {
        question:
          "Por que colocar o multímetro no modo de corrente em paralelo com uma fonte é um erro grave?",
        answer:
          "No modo de corrente o multímetro tem resistência interna muito baixa (um shunt), quase um curto. Em paralelo com a fonte ele drena uma corrente enorme e queima o fusível ou, se não houver fusível adequado, danifica o instrumento e pode causar arco. Corrente se mede em série, abrindo o circuito, com a ponta no borne de corrente.",
      },
      {
        question: "Qual a diferença entre os modos CV e CC de uma fonte de bancada?",
        answer:
          "Em CV (tensão constante) a fonte mantém a tensão ajustada enquanto a carga consome menos que o limite de corrente. Se a carga tenta puxar mais, a fonte entra em CC (corrente constante) e reduz a tensão para manter a corrente no limite. Se houver curto na placa, a corrente fica limitada e o dano é evitado ou reduzido.",
      },
      {
        question: "O que um analisador lógico mostra que um osciloscópio não mostra, e vice-versa?",
        answer:
          "O analisador lógico registra muitos canais como 0 ou 1 por longos períodos e decodifica protocolos (UART, I2C, SPI), ótimo para ver a sequência de bytes. O osciloscópio mostra a forma de onda analógica real em poucos canais: níveis de tensão, overshoot, ruído, tempos de subida e ripple. Um I2C com pull-up fraco pode parecer correto no analisador e estar com bordas lentas no osciloscópio.",
      },
    ],
  }),
];
