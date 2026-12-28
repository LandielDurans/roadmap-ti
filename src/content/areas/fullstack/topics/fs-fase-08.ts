import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_08: Topic[] = [
  defineTopic("fs-qual-teste-para-qual-medo", {
    summary:
      "Começar pela lista do que não pode dar errado no produto e, para cada medo, escolher a prova mais barata que o pegaria: tipo, regra pura, ação com banco ou fluxo no navegador.",
    why: "O produto já tem moradores usando e nenhum teste. Alguém mexe no texto do lembrete e, dois dias depois, descobre que ninguém do Bloco B consegue reservar. O impulso é testar tudo, ou instalar uma ferramenta e perseguir um número de cobertura. Os dois cansam antes de proteger alguém. Uma lista de dez medos, em português, diz mais: metade se resolve com uma restrição no banco ou com um tipo, e a outra metade vira uma dúzia de testes que valem o tempo que custam.",
    subtopics: [
      {
        id: "fs-qual-teste-para-qual-medo--lista-de-medos",
        text: "Escreva o medo como frase de quem usa: “reservei e chego lá com outra pessoa na máquina”, “o vizinho viu meu telefone”, “paguei a ficha e ela sumiu”. Dê a cada um duas notas, o tamanho do estrago e a chance de alguém mexer ali este mês, e comece pelas linhas altas nas duas",
      },
      {
        id: "fs-qual-teste-para-qual-medo--quatro-provas",
        text: "Quatro lugares para provar, do mais barato ao mais caro: regra pura (entra valor, sai valor), ação com banco (chama a mesma função que a tela chama), rota ou resposta (código, cabeçalho e corpo) e fluxo no navegador; o mesmo medo só sobe de lugar quando o de baixo não consegue enxergá-lo",
      },
      {
        id: "fs-qual-teste-para-qual-medo--regra-pura",
        text: "Regra pura pede fronteira, e não caminho feliz: se cancelar é permitido até duas horas antes, teste exatamente duas horas, um milissegundo a menos e uma reserva que já começou; para isso a função recebe a hora como argumento, em vez de perguntar ao relógio lá dentro",
      },
      {
        id: "fs-qual-teste-para-qual-medo--o-que-o-tipo-ja-prova",
        text: "O tipo já garante que a ação foi chamada com os campos certos dentro do repositório, então não escreva teste para isso; ele não garante nada sobre o que veio do formulário, da linha do banco ou do aviso de pagamento, e é nessas entradas que o teste do esquema paga",
      },
      {
        id: "fs-qual-teste-para-qual-medo--o-que-nao-testar",
        text: "Deixe sem teste o que é da biblioteca, o texto da tela, a configuração copiada da documentação e a função de uma linha; antes de testar uma regra, pergunte se uma restrição `UNIQUE` ou `EXCLUDE` não tornaria o defeito impossível, porque aí basta um teste que confirme a recusa",
      },
      {
        id: "fs-qual-teste-para-qual-medo--quebra-com-a-regra",
        text: "Um teste bom quebra quando a regra quebra e fica quieto quando só a forma mudou: confira o que a pessoa ou a tabela veria, não quantas vezes uma função interna foi chamada; a prova do teste é estragar a regra de propósito (`>=` vira `>`) e ver qual deles acende",
      },
      {
        id: "fs-qual-teste-para-qual-medo--tempo-que-se-aceita",
        text: "Combine o tempo antes de crescer: o que roda a cada gravação de arquivo precisa responder em poucos segundos, e o conjunto inteiro cabe no intervalo em que você ainda está olhando para a mudança; quando passar, tire do navegador o que a ação com banco já prova",
      },
      {
        id: "fs-qual-teste-para-qual-medo--produto-sem-teste",
        text: "Em produto sem teste nenhum, comece por um fluxo no navegador que atravesse a parte que dá mais medo, porque ele não exige mexer no código; depois, cada defeito consertado ganha um teste que falha antes do conserto, e só então separe regras puras de dentro das ações",
      },
    ],
    tools: [
      "Vitest, para regra e ação",
      "Executor embutido do Node (`node --test`), quando você não quer instalar nada",
      "Playwright, para os poucos fluxos de navegador",
      "Uma planilha com medo, estrago, chance, lugar da prova e nome do teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Martin Fowler: a pirâmide de testes na prática",
        url: "https://martinfowler.com/articles/practical-test-pyramid.html",
        free: true,
        lang: "en",
        note: "Leia as partes sobre teste de integração e sobre não repetir a mesma prova em dois andares.",
      },
      {
        kind: "documentacao",
        title: "Vitest: guia de início",
        url: "https://vitest.dev/guide/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Node.js: executor de testes",
        url: "https://nodejs.org/docs/latest/api/test.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: boas práticas",
        url: "https://playwright.dev/docs/best-practices",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva os medos sozinho: só você sabe o que faria o síndico ligar no domingo. Depois use o assistente para contestar o lugar da prova, procurando o medo que subiu ao navegador sem precisar. Não peça “testes para este arquivo”: a resposta natural é um teste por função, e nenhum por medo.",
      prompt:
        "Vou te dar uma lista de medos sobre um produto pequeno e quero que você seja econômico com a minha tarde.\n\nProduto em duas frases: [ex.: reservas de lavanderia compartilhada, dois prédios]\nMedos, um por linha, com estrago (1 a 5) e chance de alguém mexer (1 a 5):\n[cole]\nO que já existe: [restrições do banco, tipos, testes atuais]\n\nPara cada medo, responda em uma linha:\nmedo | prova mais barata que o pegaria (tipo, restrição do banco, regra pura, ação com banco, resposta HTTP, navegador) | o que essa prova NÃO enxerga | o defeito que eu devo plantar para ver o teste falhar.\n\nRegras:\n- Só escolha navegador se explicar, com uma frase, o que a ação com banco deixaria passar.\n- Se dois medos caem no mesmo teste, junte e diga.\n- Se uma restrição no banco elimina o medo, escreva a restrição e proponha só o teste da recusa.\n- Marque com SEM PROVA o que nenhum teste cobre bem, como texto confuso ou demora no subsolo.\n\nTermine com os cinco primeiros testes, na ordem em que eu deveria escrevê-los, e pare aí. Não escreva o código.",
    },
    challenge:
      "Pegue o produto que você construiu até aqui e escreva dez medos com as duas notas. Preencha a planilha com o lugar da prova de cada um e escreva os cinco primeiros testes. Agora plante cinco defeitos, um por ramo do Git: troque `>=` por `>` no prazo, tire o filtro do prédio de uma consulta, remova uma restrição, inverta um código de resposta e apague uma linha da ação. Rode tudo contra cada ramo. Entregue a tabela de defeito por teste, com o que escapou e a decisão sobre cada fuga: novo teste, restrição no banco ou risco aceito por escrito.",
    mastery: [
      "Traduz um medo em uma frase para o teste mais barato que o pegaria.",
      "Aponta um teste que não quebra quando a regra quebra e o corrige.",
      "Defende por escrito três coisas que decidiu não testar.",
      "Roda os testes de regra e de ação em um tempo que aceita esperar a cada mudança.",
    ],
    selfCheck: [
      {
        question:
          "A cobertura do projeto está alta e mesmo assim a reserva cruzada passou. Como isso acontece?",
        answer:
          "Cobertura conta linhas executadas, não perguntas feitas. Um teste que reserva uma vez executa a linha da conferência e fica verde, sem nunca tentar o segundo pedido no mesmo horário. O número serve para achar arquivo que ninguém toca. Para saber se a regra está protegida, estrague a regra e veja se algum teste reclama.",
      },
      {
        question: "Vale testar que `z.email()` recusa um texto sem arroba?",
        answer:
          "Não por si. Isso é da biblioteca, que tem os próprios testes. O que é seu é a decisão de usar o esquema naquela porta: mande um convite com e-mail torto para a ação e confira que ela recusa, aponta o campo certo e não grava convite nenhum. Se alguém tirar o esquema da ação, esse teste cai.",
      },
      {
        question: "Você só tem uma tarde e um produto sem testes. O que faz?",
        answer:
          "Um fluxo no navegador que entre, reserve e veja a reserva na lista, porque ele pega de uma vez tela, rota, banco e configuração, sem mudar o código. Depois, um teste de ação com banco para a regra que mais machuca, a do horário cruzado. O resto entra junto com cada mudança: mexeu numa regra, deixou um teste.",
      },
    ],
  }),

  defineTopic("fs-testar-a-acao-com-banco", {
    summary:
      "Rodar a mesma ação que a tela chama contra um PostgreSQL de verdade, com o esquema das migrações, dados mínimos, relógio na mão e isolamento que não atrasa a suíte.",
    why: "A ação de reservar passa em todos os testes, com um banco de mentira que devolve o que você mandou. No ar, o nome de uma coluna mudou, a restrição recusa e o erro vira tela branca. Quem simula o banco testa a própria imaginação. Só que usar o banco verdadeiro traz outra dor: um teste deixa uma reserva para trás e o seguinte falha, mas só às vezes, e só quando rodam juntos. Aqui você resolve os dois lados.",
    subtopics: [
      {
        id: "fs-testar-a-acao-com-banco--o-mesmo-banco",
        text: "Use o mesmo produto e a mesma versão principal que estarão no ar, com as mesmas extensões; quem aplica as tabelas são as migrações do repositório, e não um arquivo de esquema à parte, porque assim cada execução também prova que as migrações rodam num banco vazio",
      },
      {
        id: "fs-testar-a-acao-com-banco--conteiner-ou-embutido",
        text: "Dois jeitos de ter o banco: contêiner (um `docker compose up` ou o Testcontainers, que sobe e apaga sozinho) ou PGlite, o PostgreSQL compilado para rodar dentro do Node, sem Docker; o segundo serve bem a quem não pode instalar, mas tem uma conexão só, e isso muda o que ele consegue provar",
      },
      {
        id: "fs-testar-a-acao-com-banco--migrar-uma-vez",
        text: "Migre uma vez para um banco `modelo` e copie para cada processo de teste com `CREATE DATABASE teste_1 TEMPLATE modelo`; a cópia exige que ninguém esteja conectado ao modelo. No Vitest, isso mora em `globalSetup`, e `VITEST_POOL_ID` diz a cada processo qual banco é o seu",
      },
      {
        id: "fs-testar-a-acao-com-banco--isolar-com-desfazer",
        text: "Isole abrindo uma transação antes de cada teste e dando `ROLLBACK` no fim: rápido e sem faxina. Dois limites: a ação precisa aceitar a conexão recebida, e depois da primeira recusa do banco a transação fica abortada (`25P02`), então o teste que segue consultando após a recusa precisa de um ponto de retorno (`SAVEPOINT`) ou do outro método",
      },
      {
        id: "fs-testar-a-acao-com-banco--isolar-com-limpeza",
        text: "Quando a ação abre a própria transação, limpe em vez de desfazer: um prédio novo por teste já separa os dados sem apagar nada, e `TRUNCATE ... CASCADE` antes do teste (não depois) garante o começo limpo mesmo se o anterior morreu no meio. Antes do `TRUNCATE`, a mesma trava do `banco:refazer` e mais uma: o endereço é local e o nome do banco, perguntado na própria conexão com `SELECT current_database()`, começa com `teste_`; senão o programa para, porque uma variável trocada esvaziaria o banco de estudo ou o de verdade",
      },
      {
        id: "fs-testar-a-acao-com-banco--fabrica-com-o-que-importa",
        text: "Fábrica de dados cria o mínimo válido e deixa à vista só o que o teste discute: `umaReserva({ inicio: '10:00' })` inventa prédio, máquina e apartamento; se o leitor precisa abrir a fábrica para entender por que o teste passa, falta um valor na chamada",
      },
      {
        id: "fs-testar-a-acao-com-banco--relogio-e-id",
        text: "Controle o tempo pelas duas pontas: `vi.setSystemTime` muda o `new Date()` da aplicação, mas o `now()` do PostgreSQL continua no dia de verdade; regra com prazo recebe a hora como parâmetro até a consulta. Para id sorteado, confira a forma e a ligação entre as linhas, não o valor",
      },
      {
        id: "fs-testar-a-acao-com-banco--corrida-e-borda",
        text: "Corrida se prova com vinte `Promise.all` e contagem de linhas, com várias conexões: na nossa medida, a ação que consulta e depois grava deixou passar vinte reservas com vinte conexões e só uma quando o grupo tinha uma conexão, o que parecia acerto. Serviço de fora é trocado na borda, por uma função que você escreveu, e nunca no meio da regra",
      },
    ],
    tools: [
      "PostgreSQL 19 em contêiner, com a porta presa em 127.0.0.1",
      "PGlite, para rodar sem Docker",
      "Vitest com `globalSetup` e `vi.setSystemTime`",
      "`pg`, com `Pool` de várias conexões no teste de corrida",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Vitest: contexto de teste e preparação",
        url: "https://vitest.dev/guide/test-context",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: bancos usados como modelo",
        url: "https://www.postgresql.org/docs/current/manage-ag-templatedbs.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Testcontainers para Node: PostgreSQL",
        url: "https://node.testcontainers.org/modules/postgresql/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PGlite: começar",
        url: "https://pglite.dev/docs/",
        free: true,
        lang: "en",
        note: "A página diz que há uma única conexão: guarde essa frase para o teste de corrida.",
      },
      {
        kind: "documentacao",
        title: "Vitest: relógio falso",
        url: "https://vitest.dev/guide/mocking/timers",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente escreve fábricas e preparação com rapidez, e costuma propor um banco simulado quando a conexão atrapalha. Recuse essa troca. Use-o para desenhar o isolamento e, depois, para tentar explicar por que um teste passa sozinho e falha acompanhado. A corrida, prove você: rode com uma e com vinte conexões e compare as linhas.",
      prompt:
        "Minha suíte usa PostgreSQL de verdade e um teste às vezes falha. Quero achar o vazamento, não esconder.\n\nPreparação atual:\n[cole globalSetup, beforeEach e afterEach]\nA ação sob teste, com o ponto em que a transação abre e fecha:\n[cole]\nDois testes que se atrapalham:\n[cole]\nQuantos processos rodam ao mesmo tempo: [n]. Quantas conexões por grupo: [n].\n\nResponda nesta ordem:\n1. Liste tudo o que sobrevive ao fim de um teste aqui: linhas, sequências, conexões presas, relógio falso, variável de módulo, tarefa ainda rodando.\n2. Para cada item, diga se o segundo teste poderia enxergá-lo e por qual consulta.\n3. Proponha a ordem de execução que faria a falha acontecer sempre. É isso que eu vou rodar primeiro.\n4. Só depois sugira o conserto, escolhendo entre desfazer a transação, um prédio novo por teste ou banco por processo, com o motivo.\n\nProibido: aumentar tempo de espera, repetir o teste até passar, rodar tudo em fila ou trocar o banco por uma simulação. Se faltar informação para o passo 3, peça a informação e pare.",
    },
    challenge:
      "Monte a preparação com banco `modelo` copiado para dois processos e escreva seis testes da ação de reservar: caminho certo, horário cruzado, reserva que encosta na outra (fim às 11h, início às 11h), máquina de outro prédio, prazo de cancelamento na fronteira e vinte pedidos juntos. Rode a corrida em duas versões da ação, com e sem restrição no banco, e em dois tamanhos de grupo de conexões, 1 e 20. Entregue a tabela das quatro medidas em linhas gravadas e a prova de que os testes passam em ordem embaralhada (`--sequence.shuffle`) três vezes seguidas.",
    mastery: [
      "Sobe banco, migra e roda os testes com um comando em máquina limpa.",
      "Mostra a corrida acontecer sem a restrição e deixar de acontecer com ela.",
      "Explica por que uma conexão só esconde o defeito.",
      "Roda a suíte em ordem embaralhada sem falha.",
    ],
    selfCheck: [
      {
        question:
          "O teste cria uma reserva, muda o relógio para 2030 e confere `criada_em`. A coluna usa `DEFAULT now()`. O que ele encontra?",
        answer:
          "A data de hoje. O relógio falso vale dentro do processo do Node, e o padrão da coluna é calculado no servidor do banco. Se a regra depende dessa hora, passe o valor na gravação, vindo do mesmo lugar que o teste controla. Se não depende, não confira a data exata: confira só que existe.",
      },
      {
        question: "Por que um teste de corrida com PGlite pode dar verde para um código errado?",
        answer:
          "Ele tem uma conexão. Quando a ação roda dentro de uma transação, as outras esperam a vez, e a sequência perigosa (dois leem “livre”, dois gravam) não chega a acontecer. A restrição do banco funciona nele e pode ser testada, com a recusa `23P01`. Já a prova de que a corrida existe pede um servidor com várias conexões.",
      },
      {
        question: "Desfazer a transação no fim é tão prático. Quando não serve?",
        answer:
          "Quando a ação confirma por conta própria, quando ela precisa ser vista por outra conexão, como na corrida ou no trabalhador da fila, e quando o efeito só sai na confirmação, como o `NOTIFY`. Nesses casos, dê ao teste um prédio só dele ou um banco só dele, e deixe a transação de verdade acontecer.",
      },
    ],
  }),

  defineTopic("fs-fluxo-no-navegador", {
    summary:
      "Escolher de três a cinco caminhos que não podem parar, percorrê-los num navegador de verdade com dado preparado, sessão pronta e relógio controlado, e tratar a falha intermitente como defeito.",
    why: "Na sexta, o botão de reservar existia, a ação passava nos testes e ninguém conseguia reservar: um aviso novo cobria o botão no celular. Só um navegador veria. Mas a suíte de navegador que cresce sem critério vira outra coisa: vinte minutos de espera, uma falha que some quando se roda de novo e um time que aprende a apertar “repetir”. Poucos fluxos, com causa conhecida para cada falha, protegem mais que cinquenta que ninguém respeita.",
    subtopics: [
      {
        id: "fs-fluxo-no-navegador--escolher-os-fluxos",
        text: "Escolha pelo prejuízo de parar uma noite inteira: entrar, reservar, cancelar, aceitar convite e pagar ficha de teste. Variação de campo, mensagem de erro e papel diferente já foram provados na ação com banco; aqui se prova que as peças estão ligadas",
      },
      {
        id: "fs-fluxo-no-navegador--sessao-reaproveitada",
        text: "Entre uma vez e guarde a sessão: um projeto de preparação faz o login e grava `storageState` num arquivo por papel, e os fluxos começam dentro do produto; só o fluxo de entrar passa pela tela. O arquivo contém o cookie, então a pasta vai para o `.gitignore`",
      },
      {
        id: "fs-fluxo-no-navegador--dado-pela-api",
        text: "Prepare o dado por uma rota ou função do servidor, não clicando: criar prédio, máquina e duas reservas pela tela gasta tempo e faz este fluxo falhar por defeito de outro. Cada teste cria o próprio prédio, com nome sorteado, e assim dois podem rodar juntos",
      },
      {
        id: "fs-fluxo-no-navegador--duas-pessoas",
        text: "Duas pessoas no mesmo teste são dois contextos do navegador, cada um com sua sessão: a moradora do 12 e o do 31 abrem o mesmo horário, os dois tocam em reservar, e o teste confere que um vê a reserva e o outro lê uma recusa que ajuda. Essa costura nenhum teste de uma pessoa só enxerga",
      },
      {
        id: "fs-fluxo-no-navegador--servico-de-teste",
        text: "E-mail, arquivo e pagamento entram no fluxo em versão de estudo: leia o link do convite na caixa de mentira pela API dela, envie um arquivo pequeno guardado no repositório e use só o ambiente de teste do provedor; o que estiver fora do seu controle é respondido por `page.route`",
      },
      {
        id: "fs-fluxo-no-navegador--relogio-da-pagina",
        text: "Contagem de dez minutos não espera dez minutos: `page.clock.install()` antes de abrir a página e `page.clock.fastForward('10:00')` depois. Isso adianta só o navegador; se o servidor também decide pelo tempo, ele precisa de um relógio que o ambiente de teste consiga ajustar",
      },
      {
        id: "fs-fluxo-no-navegador--esperar-pelo-que-se-ve",
        text: "Espere por algo que a pessoa veria, com `await expect(localizador).toBeVisible()`, que tenta de novo até o prazo; `waitForTimeout` é um chute que falha na máquina lenta e desperdiça na rápida, e `expect(await x.isVisible())` pergunta uma vez só",
      },
      {
        id: "fs-fluxo-no-navegador--rastro-da-falha",
        text: "Ligue o rastro (`trace: 'retain-on-failure'`): o arquivo guarda cada passo com a tela, a rede e o console, e abre com `npx playwright show-trace`; na esteira, publique-o como anexo da execução, por poucos dias, porque ele também carrega cookies e respostas",
      },
      {
        id: "fs-fluxo-no-navegador--falha-as-vezes",
        text: "Falha intermitente tem quatro suspeitos: relógio, ordem, espera e dado dividido. Rode só aquele com `--repeat-each=20 --workers=4` até ela aparecer, descubra qual é e conserte; repetição automática (`retries`) pode ficar ligada para coletar o rastro, desde que o teste marcado como `flaky` vire tarefa com dono",
      },
    ],
    tools: [
      "Playwright Test, com os navegadores instalados por `npx playwright install`",
      "Visualizador de rastro do Playwright",
      "Caixa de e-mail de estudo na própria máquina",
      "Comando `--repeat-each`, para provocar a falha intermitente",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Playwright: autenticação e sessão reaproveitada",
        url: "https://playwright.dev/docs/auth",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: relógio",
        url: "https://playwright.dev/docs/clock",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: visualizador de rastro",
        url: "https://playwright.dev/docs/trace-viewer-intro",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: repetição e testes instáveis",
        url: "https://playwright.dev/docs/test-retries",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Playwright: boas práticas",
        url: "https://playwright.dev/docs/best-practices",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Grave o primeiro rascunho com `npx playwright codegen` e peça ao assistente para enxugar: menos passos pela tela, espera pelo que se vê, dado criado pela API. Quando um teste falhar às vezes, dê a ele o rastro e a sua hipótese, e cobre um experimento que a confirme. “Aumentei o prazo” não é diagnóstico.",
      prompt:
        "Um teste de navegador passa quase todas as vezes e falha algumas. Me ajude a encontrar a causa, sem maquiar.\n\nTeste: [cole]\nComo o dado é criado e quem mais usa o mesmo dado: [descreva]\nTexto do erro e último passo do rastro: [cole, sem cookie nem e-mail real]\nFrequência: [ex.: 3 falhas em 40 execuções com 4 processos; 0 em 40 com 1 processo]\n\nTrabalhe com quatro suspeitos: relógio, ordem de execução, espera por algo que ainda não existe e dado dividido com outro teste.\nPara cada um, escreva:\n- a evidência a favor e a evidência contra, só com o que eu colei;\n- um experimento de um comando ou de uma linha que faria a falha acontecer sempre, se este fosse o culpado;\n- o que eu veria se ele fosse inocente.\n\nDepois ordene os experimentos do mais rápido ao mais demorado.\nNão proponha `waitForTimeout`, prazo maior nem repetição automática como conserto. Se a evidência não separa dois suspeitos, diga qual dado falta no rastro.",
    },
    challenge:
      "Automatize três fluxos da lavanderia: entrar, reservar com duas pessoas disputando o mesmo horário e perder a vez depois de dez minutos sem confirmar. Cada um cria o próprio prédio pela API, e só o primeiro usa a tela de entrada. Depois introduza de propósito uma falha intermitente, como dois testes que usam a mesma máquina, meça a frequência com `--repeat-each=20` e conserte pela causa. Entregue o tempo total, a frequência antes e depois e o rastro da falha com uma legenda dizendo em qual passo a história se perdeu.",
    mastery: [
      "Justifica cada fluxo pelo que aconteceria se ele parasse numa noite.",
      "Escreve um teste com duas sessões em que uma pessoa ganha e a outra entende a recusa.",
      "Faz uma falha intermitente acontecer sempre antes de consertá-la.",
      "Lê um rastro e aponta o pedido de rede que explica a falha.",
    ],
    selfCheck: [
      {
        question:
          "O teste de duas pessoas passa na sua máquina e falha na esteira, onde outros rodam junto. Qual o primeiro suspeito?",
        answer:
          "Dado dividido. Se os testes usam a mesma máquina ou o mesmo horário, a ordem decide quem encontra a vaga. Na sua máquina rodava um por vez. Confirme repetindo com vários processos e dê a cada teste o próprio prédio. Colocar tudo em fila faz a falha sumir e deixa a suíte mais lenta a cada fluxo novo.",
      },
      {
        question: "Se a sessão é reaproveitada, o login fica sem teste?",
        answer:
          "Não: um fluxo continua entrando pela tela, com e-mail e senha de uma conta inventada. Os outros começam com o cookie já pronto porque a pergunta deles é outra. O ganho é duplo: menos tempo, e uma falha no login derruba um teste com nome claro, em vez de derrubar todos com mensagens diferentes.",
      },
      {
        question:
          "Você adiantou o relógio da página em dez minutos e o servidor ainda aceita a confirmação. O teste está errado?",
        answer:
          "Ele revelou onde mora a regra. `page.clock` mexe no navegador; o servidor compara com a hora dele. A tela dizer “sua vez passou” é cortesia, e quem precisa recusar é o servidor. Dê ao ambiente de teste um jeito de ajustar o vencimento da vez, por exemplo gravando a linha já vencida, e confira a recusa.",
      },
    ],
  }),

  defineTopic("fs-provar-quem-nao-pode", {
    summary:
      "Transformar a tabela de permissões em dado do repositório e gerar um teste para cada célula, com as recusas em primeiro lugar e uma pessoa do outro prédio tentando tudo.",
    why: "A tabela de quem pode o quê existe num documento, e está certa. O código é que mudou: na semana passada entrou um botão de exportar a lista de reservas, e a consulta esqueceu de olhar o prédio. O síndico do Bloco A baixou os nomes do Bloco B. Ninguém percebeu, porque todo teste escrito até ali verificava que alguém conseguia. Permissão se prova pelo contrário: por quem tenta e não consegue, em cada porta, inclusive na que abriu ontem.",
    subtopics: [
      {
        id: "fs-provar-quem-nao-pode--tabela-como-dado",
        text: "A tabela vira um objeto em TypeScript: uma linha por ação (`reserva:cancelar`), uma coluna por papel (morador, zelador, síndico, síndico de outro prédio, sem sessão) e, na célula, a resposta esperada: `sim`, `403` ou `404`; quem decide o produto lê esse arquivo sem ler o resto do código",
      },
      {
        id: "fs-provar-quem-nao-pode--um-teste-por-celula",
        text: "Gere os testes a partir dela com `test.each`, com nome que se explica na falha: “zelador, reserva:cancelar: 403”; cada um chama a ação de verdade, com sessão de verdade e banco de verdade, e não só a função `pode`, porque o defeito comum é a ação que não a chama",
      },
      {
        id: "fs-provar-quem-nao-pode--sem-efeito-na-recusa",
        text: "Recusa tem duas partes: o código certo e nada mudado. Depois de cada célula negada, conte as linhas ou releia o registro: uma ação que grava e só depois responde 403 passa no teste que olha apenas a resposta",
      },
      {
        id: "fs-provar-quem-nao-pode--vizinho-em-tudo",
        text: "Ponha a pessoa do outro prédio em toda leitura e em toda escrita, com o papel mais forte que existe lá; ela usa um id verdadeiro do prédio A, e não um inventado, porque id que não existe dá 404 mesmo com a conferência esquecida e deixaria o teste verde pelo motivo errado",
      },
      {
        id: "fs-provar-quem-nao-pode--linha-que-falta",
        text: "Ação nova sem linha na tabela precisa reprovar sozinha: compare a lista de ações exportadas pelo código com as chaves da tabela num teste só; sem ele, a cobertura encolhe em silêncio justamente quando o produto cresce",
      },
      {
        id: "fs-provar-quem-nao-pode--consulta-esquecida",
        text: "Para a consulta sem filtro, some duas redes: a lista do prédio A nunca contém linha do B, conferida com os dois prédios cheios, e uma consulta ao catálogo do PostgreSQL que lista toda tabela com `predio_id` e sem segurança por linha ligada",
      },
      {
        id: "fs-provar-quem-nao-pode--papel-certo-no-banco",
        text: "Teste a segurança por linha com o mesmo usuário de banco da aplicação: dono da tabela e superusuário passam por cima da política; na nossa medida, a mesma consulta devolveu dois prédios para o dono, um para a aplicação com `app.predio` definido e nenhum sem ele",
      },
      {
        id: "fs-provar-quem-nao-pode--arquivo-e-tempo-real",
        text: "As portas que ninguém lembra entram na mesma tabela: endereço do comprovante, canal de avisos, exportação, tarefa da fila e página de impressão; endereço assinado que já foi entregue continua valendo até vencer, então a célula dele confere quem consegue pedir um novo",
      },
    ],
    tools: [
      "Vitest, com `test.each` e nomes gerados",
      "PostgreSQL com usuário próprio da aplicação, sem ser dono das tabelas",
      "Consulta aos catálogos `pg_class` e `pg_attribute`",
      "A tabela de permissões num arquivo do repositório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: automatizar o teste de autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Testing_Automation_Cheat_Sheet.html",
        free: true,
        lang: "en",
        note: "O exemplo é em Java com XML; o que interessa é a matriz como fonte dos testes.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: segurança por linha",
        url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: referência direta insegura a objeto",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Quem preenche a tabela é gente, porque ela é decisão de produto; um modelo completaria as células com o que parece razoável, e você passaria a testar um palpite. Use-o para o que cansa: varrer o código atrás de portas que não estão na lista e propor a tentativa que cada célula precisa fazer.",
      prompt:
        "Quero descobrir portas do meu sistema que não aparecem na tabela de permissões.\n\nTabela atual (ação por papel, com sim, 403 ou 404):\n[cole o arquivo]\nLista de arquivos com ações, rotas, tarefas da fila, canais de aviso e geração de arquivo:\n[cole os caminhos e as assinaturas, sem dado de pessoa]\n\nParte A. Inventário. Para cada porta: nome | o que lê ou grava | de onde sai o id do registro | linha correspondente na tabela, ou FORA DA TABELA.\nConsidere porta tudo o que alguém consegue acionar de fora: exportação, impressão, imagem de prévia, endereço assinado, descadastro de e-mail, aviso que chega de outro serviço.\n\nParte B. Para as portas FORA DA TABELA, não invente a permissão. Escreva a pergunta que eu preciso levar a quem decide, com as duas respostas possíveis e o risco de cada uma.\n\nParte C. Escolha as cinco células negadas mais perigosas e descreva a tentativa: quem está logado, qual id verdadeiro usa, o que confere na resposta e o que confere no banco depois.\n\nNão diga que uma porta está segura: você só viu os trechos que eu colei.",
    },
    challenge:
      "Escreva a tabela com pelo menos seis ações e cinco colunas, contando a pessoa sem sessão e o síndico do outro prédio. Gere os testes e confira a resposta e o banco em cada recusa. Agora faça três estragos, um por vez: tire a chamada de `pode` de uma ação, apague o filtro do prédio numa lista e crie uma ação nova sem linha na tabela. Entregue o nome dos testes que caíram em cada estrago. Se algum estrago passou, complete a tabela e repita. Feche com a consulta ao catálogo mostrando quais tabelas com `predio_id` ainda estão sem a segunda trava.",
    mastery: [
      "Gera um teste por célula e lê na falha qual papel atravessou qual porta.",
      "Reprova uma ação nova que ninguém colocou na tabela.",
      "Prova que a recusa não deixou nada gravado.",
      "Explica por que rodar o teste como dono da tabela esconde a falha.",
    ],
    selfCheck: [
      {
        question: "O teste do vizinho usa o id 999999 e recebe 404. O que ele provou?",
        answer:
          "Que registro inexistente não é encontrado. Se a ação esquecer de comparar o prédio, a resposta para 999999 será a mesma, e o teste continua verde. Crie uma reserva no prédio A, entre como síndico do B e use o id dela. Agora 404 só sai se alguém comparou o prédio, e a conferência no banco mostra que a reserva continua lá.",
      },
      {
        question: "Por que não testar só a função `pode`, que já concentra a regra?",
        answer:
          "Ela merece testes, e são baratos. Mas o defeito que vaza dado costuma ser outro: a ação que não chama a função, ou chama com o registro errado. A célula gerada passa pela porta inteira, com sessão, ação e consulta. Fique com os dois: muitos casos finos na função, um por célula na porta.",
      },
      {
        question:
          "A segurança por linha está ligada e o teste mostra todas as linhas mesmo assim. O banco falhou?",
        answer:
          "Veja com qual usuário o teste entrou. A documentação do PostgreSQL diz que superusuário sempre passa por cima da política, e o dono da tabela normalmente também. A preparação costuma usar um dos dois para migrar. Crie um usuário para a aplicação, dê a ele só os comandos necessários e rode as células com ele.",
      },
    ],
  }),

  defineTopic("fs-revisao-de-seguranca", {
    summary:
      "Reservar uma tarde por fatia para percorrer dado, entradas e donos com uma lista curta tirada de uma norma aberta, anotar a prova de cada item e escrever o risco que você decidiu aceitar.",
    why: "A fatia de trocar de máquina com um vizinho está pronta. Os testes passam, a tabela de permissões também, e ainda assim ninguém perguntou o que acontece se a pessoa pedir a troca de uma reserva já iniciada, ou se o texto do pedido carregar um link. Revisão sem lista vira passeio pelo código em que tudo parece bom, porque foi você quem escreveu. Com lista e com a exigência de prova, a mesma tarde encontra dois ou três buracos pequenos, antes de alguém encontrá-los por você.",
    subtopics: [
      {
        id: "fs-revisao-de-seguranca--desenho-antes-da-lista",
        text: "Vinte minutos de desenho antes de abrir qualquer lista: por onde o dado entra, por quais funções passa, onde dorme, para quem sai e quem é dono em cada parada; marque com um círculo cada seta que cruza de um lugar em que você confia menos para um em que confia mais",
      },
      {
        id: "fs-revisao-de-seguranca--recorte-da-norma",
        text: "Recorte a ASVS 5.0, a lista aberta de requisitos da OWASP: são 345, e 70 formam o nível 1. Para uma fatia, dez ou quinze bastam. Guarde o número com a versão, como `v5.0.0-8.2.2`, porque a numeração pode mudar entre versões",
      },
      {
        id: "fs-revisao-de-seguranca--dez-que-servem",
        text: "Um recorte para começar: validação no servidor (2.2.2), vaga que não se vende duas vezes (2.3.4), acesso por registro (8.2.2), separação entre clientes (8.4.1), resposta só com os campos necessários (15.3.1), sessões encerradas ao desativar a conta (7.4.2), conteúdo do arquivo conferido (5.2.2) e erro sem detalhe interno (16.5.1)",
      },
      {
        id: "fs-revisao-de-seguranca--prova-e-nao-ok",
        text: "Cada linha termina em prova: o nome do teste, o pedido feito e a resposta, ou a consulta e o resultado; “ok” e “o framework cuida” não contam. Se a prova demora mais de quinze minutos, a linha fica ABERTA com data, que é um resultado honesto",
      },
      {
        id: "fs-revisao-de-seguranca--tentar-de-verdade",
        text: "Faça o papel de quem abusa, na sua própria máquina: repita o pedido com outro id, pule a etapa da confirmação, mande quantidade negativa, reenvie o de ontem, abra o endereço do arquivo sem sessão; um `curl` ou a opção de editar e reenviar do navegador já bastam",
      },
      {
        id: "fs-revisao-de-seguranca--maquina-e-leitura",
        text: "Ferramenta acha o que tem assinatura: pacote com aviso publicado, segredo no Git, cabeçalho ausente, consulta montada com texto. Só a leitura acha regra de negócio torta: troca aceita depois do prazo, convite que serve para dois, valor calculado na tela. Rode a primeira sempre, e guarde a tarde para a segunda",
      },
      {
        id: "fs-revisao-de-seguranca--risco-aceito",
        text: "Risco aceito é uma decisão com quatro campos: o que pode acontecer, por que não será corrigido agora, quem aceitou e em que data se olha de novo; sem isso, a linha volta a cada revisão, ou some sem ninguém ter decidido",
      },
      {
        id: "fs-revisao-de-seguranca--chamar-de-fora",
        text: "Chame alguém de fora antes de guardar dado sensível ou de criança, mexer com dinheiro de verdade, vender para quem exige relatório ou depois de uma invasão; sua lista não substitui teste de invasão, e o dela não substitui sua tarde a cada fatia",
      },
    ],
    tools: [
      "ASVS 5.0 em planilha (o projeto publica em CSV)",
      "`curl` ou a opção de reenviar pedido do navegador",
      "`npm audit` e um verificador de segredos no repositório",
      "Uma página de revisão por fatia, guardada junto do código",
    ],
    resources: [
      {
        kind: "norma",
        title: "OWASP ASVS: requisitos de verificação",
        url: "https://asvs.owasp.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: guia de teste de segurança web",
        url: "https://owasp.org/projects/web-security-testing-guide",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10:2025",
        url: "https://top10.owasp.org/2025/",
        free: true,
        lang: "en",
        note: "Lista de conscientização: serve para lembrar de temas, não para marcar como conferida.",
      },
      {
        kind: "curso",
        title: "PortSwigger: Web Security Academy",
        url: "https://portswigger.net/web-security",
        free: true,
        lang: "en",
        note: "Laboratórios gratuitos, próprios para treinar ataque sem tocar no sistema dos outros.",
      },
    ],
    ai: {
      strategy:
        "Peça a lista de tentativas ao assistente e faça as tentativas você. Um modelo lendo código aprova por escrito o que parece completo, e a conclusão dele não é prova de nada. O melhor uso é o de advogado do contra: dado o desenho da fatia, que promessa ela faz e como eu a quebraria com um navegador e dez minutos.",
      prompt:
        'Você vai ler o desenho de uma funcionalidade minha e duvidar dela. O sistema é meu e roda na minha máquina.\n\nFuncionalidade: [ex.: morador pede para trocar de horário com outro apartamento]\nCaminho do dado: [entrada > ação > tabelas > saída > quem recebe]\nPapéis e o que cada um pode: [cole]\nRequisitos que escolhi: [cole as linhas da ASVS 5.0, com o número completo]\n\n1. Escreva as promessas que essa funcionalidade faz sem dizer, uma por linha. Exemplo: "a troca só vale se os dois aceitarem".\n2. Para cada promessa, a tentativa mais simples de quebrá-la usando só o navegador ou um pedido HTTP repetido. Diga o estado inicial, o passo e o que eu veria se desse certo.\n3. Separe em duas colunas: tentativa que uma ferramenta automática encontraria e tentativa que só alguém que conhece a regra encontraria.\n4. Diga quais dos meus requisitos nenhuma tentativa exercita.\n\nLimites: nada que derrube o serviço, nada contra sistema de terceiros, nada de código pronto de ataque. Não atribua nota nem diga que está seguro. Se citar um requisito que eu não colei, marque como "conferir na norma".',
    },
    challenge:
      "Escolha uma fatia sua e marque três horas no relógio. Faça o desenho com as setas que cruzam confiança, escolha doze requisitos da ASVS 5.0 com número e versão e preencha a coluna de prova de cada um. Reserve a última hora para dez tentativas de abuso à mão. Entregue a página da revisão com: os doze itens e suas provas, o que foi encontrado, um teste para cada buraco consertado, os itens ABERTOS com data e pelo menos um risco aceito com os quatro campos. Se não achou nada, refaça a última hora em cima da regra de negócio, e não do código.",
    mastery: [
      "Anexa a cada item uma prova que outra pessoa consegue repetir.",
      "Encontra uma falha de regra de negócio que a ferramenta automática não viu.",
      "Escreve um risco aceito com consequência, motivo, responsável e data.",
      "Diz em que situação a própria revisão não basta.",
    ],
    selfCheck: [
      {
        question:
          "Você marcou “acesso por registro” como conferido porque o código chama `pode`. O que falta?",
        answer:
          "A tentativa. Ler o código mostra a intenção; a prova é entrar como uma pessoa e pedir o registro de outra. Anote o teste que faz isso ou o pedido com a resposta recebida. A diferença aparece quando a chamada existe, mas recebe o registro que veio do formulário, e não o que está no banco.",
      },
      {
        question: "Por que não percorrer os 345 requisitos de uma vez?",
        answer:
          "Porque ninguém termina, e lista que não termina vira carimbo. Muitos tratam de coisas que a fatia não tem, como chamada de vídeo ou emissão de tokens próprios. Escolha os que tocam o dado que passa ali e anote quais ficaram fora e por quê. Uma vez por trimestre, releia o nível 1 inteiro, olhando para o produto todo.",
      },
      {
        question: "O verificador automático não apontou nada. Dá para pular a tarde de leitura?",
        answer:
          "Não. Ele compara o seu código com padrões conhecidos, e “aceitar troca de reserva que já começou” não é um padrão: é uma regra que só o produto conhece. O silêncio da ferramenta diz que você não tem aqueles problemas. Sobre os outros, ela não disse nada.",
      },
    ],
  }),
];
