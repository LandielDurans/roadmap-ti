import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_11: Topic[] = [
  defineTopic("fs-pasta-por-funcionalidade", {
    summary:
      "Organizar o repositório por assunto do produto, com uma porta por pasta e uma regra que a ferramenta confere, para uma mudança caber num lugar e você saber quando separar de verdade.",
    why: "O síndico pediu uma coisa pequena: cada bloco terá o próprio horário de silêncio. Você abriu `components`, `hooks`, `services`, `utils`, `types` e `validators`, mexeu em onze arquivos e esqueceu um, o do trabalhador, que continuou mandando lembrete às seis da manhã. O repositório estava arrumado, só que por tipo de arquivo, e o pedido chega por assunto. Quando a pasta tem o nome do assunto, a pergunta “onde mexo?” tem uma resposta, e o que ficou de fora salta aos olhos.",
    subtopics: [
      {
        id: "fs-pasta-por-funcionalidade--por-assunto",
        text: "Pasta com nome de assunto (`reserva`, `convite`, `cobranca`) guarda tela, regra, consulta, esquema e teste daquilo. A pasta de rotas do framework fica fina, só chamando. Teste do nome: quem nunca viu o código, lendo só as pastas, deveria adivinhar que o produto cuida de uma lavanderia",
      },
      {
        id: "fs-pasta-por-funcionalidade--uma-porta-por-pasta",
        text: "Cada pasta tem um arquivo de entrada com o que os outros podem usar, e o resto é assunto interno: `reserva` oferece `reservar`, `cancelar` e `reservasDaSemana`, e não a consulta SQL. No `package.json`, o campo `imports` dá apelido à porta, como `#reserva`, e o Node entende sem ferramenta extra",
      },
      {
        id: "fs-pasta-por-funcionalidade--regra-sem-framework",
        text: "A regra fica no meio, sem conhecer quem a chama: `podeReservar(pedido, reservas, agora)` recebe dados e devolve decisão, sem importar React, Next.js nem banco. É o que deixa a página, a API e o trabalhador das seis usarem a mesma, e o teste rodar em milissegundos",
      },
      {
        id: "fs-pasta-por-funcionalidade--ferramenta-confere",
        text: "Combinado só no texto dura até a primeira pressa: escreva a proibição no lint. A regra `no-restricted-imports` do ESLint aceita um padrão e reprova `../reserva/sql.js` vindo de outra pasta, com uma mensagem que ensina o caminho certo. Repita para “regra não importa banco”",
      },
      {
        id: "fs-pasta-por-funcionalidade--repetir-antes-de-juntar",
        text: "Duas telas com oito linhas parecidas ainda não pedem função comum: junte quando a terceira aparecer e quando as três mudarem pelo mesmo motivo. A pasta `utils` cresce por medo de repetir, e uma função com quatro parâmetros de liga e desliga custa mais que três cópias curtas",
      },
      {
        id: "fs-pasta-por-funcionalidade--um-repositorio-varias-entradas",
        text: "Página, trabalhador e contrato da API moram no mesmo repositório e saem na mesma imagem: uma mudança de formato aparece como erro de tipo nos três ao mesmo tempo. Dê a cada programa seu arquivo de partida e deixe-os chamar as mesmas portas",
      },
      {
        id: "fs-pasta-por-funcionalidade--dependencia-que-aponta",
        text: "Desenhe setas entre as pastas: `cobranca` pode usar `reserva`; se `reserva` também usar `cobranca`, as duas viraram uma só. Desfaça o nó passando um dado em vez de chamar a outra, ou anunciando o que aconteceu, `reserva.confirmada`, numa tabela que a cobrança lê",
      },
      {
        id: "fs-pasta-por-funcionalidade--quando-separar",
        text: "Separe em outro serviço por um motivo que se mede: carga muito diferente, linguagem que a biblioteca exige, outro time com outro ritmo, ou isolamento de um dado sensível. “Ficou grande” não é motivo. Martin Fowler defende começar com uma aplicação só, porque a fronteira certa aparece depois; pasta com porta é o ensaio barato dela",
      },
    ],
    tools: [
      "Campo `imports` do `package.json`, para o apelido das portas",
      "`no-restricted-imports`, do ESLint",
      "Uma folha com as pastas e as setas entre elas",
      "`git log --stat`, para ver quantas pastas cada mudança toca",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: estrutura do projeto",
        url: "https://nextjs.org/docs/app/getting-started/project-structure",
        free: true,
        lang: "en",
        note: "O guia diz que não impõe organização e mostra onde os arquivos podem ficar sem virar rota.",
      },
      {
        kind: "documentacao",
        title: "Node.js: pacotes e apelidos internos",
        url: "https://nodejs.org/docs/latest/api/packages.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: monólito primeiro",
        url: "https://martinfowler.com/bliki/MonolithFirst.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: teste do YAGNI",
        url: "https://martinfowler.com/bliki/Yagni.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um mapa do que existe, e não uma arquitetura nova: quais arquivos mudam juntos no histórico, que setas formam nó. Diante de repositório bagunçado, ele gosta de propor cinco camadas com nomes elegantes. Pergunte quantos arquivos o último pedido real tocaria na proposta dele; se não diminuir, a proposta é enfeite.",
      prompt:
        'Quero que os meus pedidos caibam em menos lugares. Use o histórico, não a teoria.\n\nÁrvore de pastas: [cole]\nÚltimos dez pedidos entregues e os arquivos que cada um tocou: [cole a saída de `git log --stat`, sem nomes de autores]\nProgramas que partem deste repositório: [página, trabalhador, API]\n\nParte A. Agrupe os arquivos que costumam mudar juntos e dê a cada grupo um nome que o síndico reconheceria.\nParte B. Para cada grupo, escreva a porta: no máximo cinco funções que os outros precisam, com entrada e saída. O que não está na porta é interno.\nParte C. Liste as setas entre grupos. Marque NÓ onde duas se apontam e proponha como desfazer sem criar um grupo "comum".\nParte D. Refaça a conta: com essa divisão, em quantas pastas cada um dos dez pedidos mexeria? Mostre a tabela antes e depois.\nParte E. Dê a ordem da mudança em passos que cabem num pull request pequeno cada, começando pelo grupo com menos setas.\n\nNão proponha serviço separado, camada com nome de padrão famoso nem biblioteca de injeção. Se a tabela da parte D não melhorar, diga que não vale a pena mexer.',
    },
    challenge:
      "Pegue os três últimos pedidos do seu produto e conte em quantas pastas cada um mexeu. Reorganize dois assuntos em pastas com porta, sem mudar comportamento, e escreva duas proibições no lint: ninguém importa o interior de outra pasta, e regra não importa banco nem framework. Prove cada proibição com uma violação de propósito. Depois implemente um pedido novo, “horário de silêncio por bloco”, valendo na tela, na API e no trabalhador. Entregue a contagem antes e depois, o desenho das setas e a saída do lint reprovando.",
    mastery: [
      "Diz em que pasta mexer ao ouvir um pedido novo.",
      "Mostra o lint barrando uma importação proibida.",
      "Usa a mesma regra na página, na API e no trabalhador sem copiar.",
      "Cita um motivo medido para separar um serviço, ou a falta dele.",
    ],
    selfCheck: [
      {
        question:
          "Você criou uma pasta por assunto, mas `reserva` e `cobranca` importam uma à outra. O que fazer?",
        answer:
          "Descobrir quem precisa saber de quem. A cobrança existe por causa da reserva, então essa seta fica. A outra costuma ser um aviso disfarçado: a reserva chama a cobrança para “avisar que confirmou”. Grave o acontecimento na mesma transação e deixe a cobrança reagir a ele. Se as duas mudam sempre juntas mesmo assim, talvez sejam um assunto só.",
      },
      {
        question: "Onde fica um botão usado em seis pastas?",
        answer:
          "Numa pasta de peças de tela que não conhece assunto nenhum. O botão não sabe o que é reserva: recebe texto, estado e o que fazer ao tocar. O critério é a direção da seta: os assuntos usam as peças, e as peças não importam assunto. Se o botão ganhou uma condição “se for cobrança”, ele voltou a ser da cobrança.",
      },
      {
        question: "O repositório demora para construir. Hora de dividir em serviços?",
        answer:
          "Ainda não. Veja o que demora: instalação sem cache, testes de navegador em excesso, imagem reconstruída do zero. Dividir troca uma construção lenta por duas publicações que precisam combinar, chamadas pela rede e um defeito a mais para perseguir entre as duas. Se o motivo for só o relógio, o conserto está na esteira.",
      },
    ],
  }),

  defineTopic("fs-dependencias-em-dia", {
    summary:
      "Tratar pacote de terceiros como código que você mantém: trava de versões, atualização pequena e frequente, aviso de segurança lido com critério e a pergunta “preciso mesmo?” antes de instalar.",
    why: "O relatório de segurança do repositório mostra 31 avisos em vermelho. Você roda o conserto forçado, a biblioteca de datas pula duas versões principais, e a agenda do prédio passa a começar no domingo. Desfaz tudo e não olha mais o relatório por oito meses. Aí aparece um aviso que atinge mesmo a porta de entrada, e atualizar virou um projeto de duas semanas. Dependência não dá trabalho pelo tamanho: dá trabalho por acumular. Um pouco por semana, com critério, cabe numa manhã.",
    subtopics: [
      {
        id: "fs-dependencias-em-dia--o-que-a-trava-garante",
        text: "O `package.json` diz o que você aceita; o `package-lock.json` diz exatamente o que foi instalado, com a conferência de cada arquivo. Em qualquer máquina que não a sua, use `npm ci`: ele apaga `node_modules`, instala o que está na trava e para com erro se os dois discordarem, em vez de resolver do jeito dele",
      },
      {
        id: "fs-dependencias-em-dia--pouco-toda-semana",
        text: "Marque um horário por semana para as atualizações pequenas, uma por pull request ou em grupos que fazem sentido, com os testes decidindo. Um robô pode abrir os pedidos; espere alguns dias depois da publicação de uma versão, porque pacote adulterado costuma ser descoberto cedo. O npm tem `min-release-age`, em dias, para isso",
      },
      {
        id: "fs-dependencias-em-dia--ler-o-aviso",
        text: "Aviso de segurança se lê com quatro perguntas: o pacote vai para o ar ou é só de desenvolvimento? a função com defeito é chamada por mim? dado de fora chega até ela? há versão corrigida? `npm explain nome` conta quem o trouxe, e `npm audit --omit=dev` tira do caminho o que não vai para o ar",
      },
      {
        id: "fs-dependencias-em-dia--nao-forcar",
        text: "`npm audit fix --force` aceita trocar versão principal para zerar a lista, e isso é uma mudança grande disfarçada de limpeza. Se o aviso é num pacote indireto, tente atualizar quem o trouxe. Se não atinge você, anote o motivo e a data de reler, em vez de fingir que não viu",
      },
      {
        id: "fs-dependencias-em-dia--mudanca-grande",
        text: "Versão principal nova pede ramo próprio, guia oficial aberto ao lado e uma lista do que você usa entre o que mudou. Se houver ferramenta de conversão automática, rode e leia o resultado inteiro. Suba uma de cada vez: framework e biblioteca de teste juntos deixam você sem saber quem quebrou",
      },
      {
        id: "fs-dependencias-em-dia--preciso-mesmo",
        text: "Antes de instalar, cinco minutos: a plataforma já faz (`Intl`, `fetch`, `crypto`, `node:test`)? quantos pacotes ele traz junto? quem mantém, e quando foi a última versão? como eu tiro depois? Para vinte linhas que você entende, escreva; para criptografia, data com fuso e leitura de arquivo estranho, use o que é bem cuidado",
      },
      {
        id: "fs-dependencias-em-dia--nome-parecido-e-script",
        text: "Copie o nome do pacote da página oficial do projeto, nunca de memória nem de sugestão de IA: nome trocado por uma letra é armadilha conhecida, e nome inventado pode ter sido registrado por alguém. Desde a versão 12, o npm não roda por padrão o roteiro de instalação das dependências; libere só o que você entendeu, com `npm approve-scripts`",
      },
      {
        id: "fs-dependencias-em-dia--o-resto-tambem-vence",
        text: "Node, PostgreSQL, imagem de base e sistema também têm data para acabar: cada versão principal do PostgreSQL recebe correção por cinco anos, e a 19 vai até novembro de 2031 (consulta em 28/12/2026). Ponha as datas numa tabela no repositório e comece a troca um semestre antes, com a prévia rodando na versão nova",
      },
    ],
    tools: [
      "`npm ci`, `npm outdated`, `npm explain` e `npm audit`",
      "Robô de atualização do repositório, com espera e agrupamento",
      "Tabela de datas de fim de suporte",
      "Notas de versão, lidas na fonte",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "npm: npm ci",
        url: "https://docs.npmjs.com/cli/v12/commands/npm-ci",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "npm: npm audit",
        url: "https://docs.npmjs.com/cli/v12/commands/npm-audit",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: proteger a cadeia de dependências",
        url: "https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: guias de atualização",
        url: "https://nextjs.org/docs/app/guides/upgrading",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: política de versões",
        url: "https://www.postgresql.org/support/versioning/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente resume notas de versão compridas e cruza com o que o seu código usa, e isso poupa uma tarde. Ele também cita opção que não existe e versão que nunca saiu, então cada afirmação precisa do trecho da nota ao lado. Antes de instalar um pacote que ele sugeriu, abra a página oficial do projeto e confira nome, dono e data da última versão.",
      prompt:
        "Vou decidir o que fazer com avisos e atualizações desta semana. Tenho duas horas.\n\nSaída de `npm audit --omit=dev`: [cole]\nSaída de `npm outdated`: [cole]\nComo cada pacote citado entrou (`npm explain`): [cole]\nOnde meu código recebe dado de fora: [formulários, envio de arquivo, webhook]\n\nMonte duas filas.\n\nFila de avisos. Para cada um: qual função tem o defeito | meu código chega nela? (cite o arquivo, ou diga NÃO SEI) | dado de fora chega? | decisão: hoje, esta semana, anotar com data. Não use só a cor ou a nota de gravidade para decidir.\n\nFila de atualizações. Separe em: pequenas que posso juntar | versões principais que pedem ramo próprio | pacotes que eu poderia tirar porque a plataforma já faz. Para os últimos, mostre a troca em até vinte linhas.\n\nDepois encaixe nas duas horas, na ordem, com o teste que me deixaria seguro em cada passo.\n\nRegras: não proponha `--force`; não cite número de versão que não esteja na saída que colei; quando depender da nota de versão, escreva ABRIR A NOTA e a pergunta que devo responder lendo.",
    },
    challenge:
      "Faça a faxina do seu repositório em três pull requests: atualizações pequenas em grupo, uma versão principal sozinha e a retirada de um pacote que a plataforma já substitui. Classifique cada aviso do `npm audit` com as quatro perguntas, inclusive os que não atingem você. Prove que a trava funciona: mude a faixa de versão de um pacote no `package.json` sem atualizar a trava e veja o `npm ci` parar. Entregue a tabela de avisos com decisão e data, a contagem de pacotes instalados antes e depois e a tabela de fim de suporte de Node, PostgreSQL e framework.",
    mastery: [
      "Explica por que um aviso atinge, ou não, o produto, citando o arquivo.",
      "Reproduz a instalação idêntica em outra máquina.",
      "Retira um pacote sem perder função.",
      "Sabe a data em que o banco e o Node do produto deixam de receber correção.",
    ],
    selfCheck: [
      {
        question:
          "O `npm audit` acusa gravidade crítica num pacote usado só pela ferramenta de teste. Você para tudo?",
        answer:
          "Não por reflexo. Ele não vai na imagem, então nenhum visitante chega até ele. Ainda assim roda na sua máquina e na esteira, onde há segredos: veja se o defeito dispara só com entrada maliciosa ou na simples instalação. No primeiro caso, entra na fila da semana. No segundo, é hoje, e as credenciais que passaram por ali precisam ser trocadas.",
      },
      {
        question: "Por que esperar alguns dias para instalar uma versão recém-publicada?",
        answer:
          "Porque conta de mantenedor invadida publica versão ruim, e é comum que ela seja descoberta e retirada em pouco tempo. Esperar deixa os outros encontrarem o problema. A exceção é a correção de segurança que atinge você: ali a pressa vale, e você lê a mudança antes de instalar.",
      },
      {
        question: "O pacote de datas está parado há três anos, mas funciona. Trocar?",
        answer:
          "Parado não é o mesmo que abandonado: código pequeno e pronto pode não precisar de versão nova. Pergunte o que aconteceria se surgisse um defeito amanhã: alguém responde? dá para você corrigir uma cópia? a plataforma já cobre? Se a resposta for não nas três, planeje a saída com calma, enquanto nada está pegando fogo.",
      },
    ],
  }),

  defineTopic("fs-ligar-para-poucos", {
    summary:
      "Publicar o código desligado, ligar para você, depois para um prédio e depois para todos, desligar em segundos e retirar a chave no dia combinado.",
    why: "A fila de espera ficou pronta na sexta. Publicá-la para os três prédios de uma vez dá medo; segurar o ramo por duas semanas dá conflito. Você publica com uma condição no meio do código: só o Bloco A vê. Funciona bem, e um defeito aparece logo no sábado, com um prédio e não com três. Oito meses depois, a condição continua lá, junto de outras quatorze, e ninguém sabe se dá para tirar. A chave é uma ótima ferramenta de entrada e uma péssima moradora.",
    subtopics: [
      {
        id: "fs-ligar-para-poucos--publicar-nao-e-liberar",
        text: "Publicar é pôr o código no ar; liberar é deixar alguém usar. Separadas, a publicação fica sem emoção e pode ser à tarde, e a liberação acontece quando o zelador já foi avisado. A chave é só uma pergunta com nome, `filaDeEspera`, cuja resposta muda sem publicar de novo",
      },
      {
        id: "fs-ligar-para-poucos--decidir-no-servidor",
        text: "Decida no servidor, num lugar só, e passe o resultado à tela. Se a tela decide sozinha, a pessoa vê o botão velho piscar, e quem abre o DevTools liga o que quiser. A ação confere a chave de novo: esconder o botão não impede ninguém de chamar o endereço",
      },
      {
        id: "fs-ligar-para-poucos--circulos",
        text: "Vá por círculos: você, um prédio amigo que sabe que é novidade, todos. Uma tabela `chave(nome, predio_id, ligada)` com uma linha geral, de `predio_id` nulo, resolve, com `UNIQUE NULLS NOT DISTINCT (nome, predio_id)`, senão cabem duas linhas gerais que se contradizem; escreva antes qual sinal autoriza o próximo círculo, por exemplo dois dias sem erro novo e dez entradas na fila",
      },
      {
        id: "fs-ligar-para-poucos--mesmo-lado",
        text: "A mesma pessoa fica sempre do mesmo lado: use o prédio como unidade, porque dois vizinhos comparando telas diferentes geram um chamado. Leia a chave uma vez por pedido e use o valor até o fim; se ela virar no meio, metade do pedido segue uma regra e metade segue outra",
      },
      {
        id: "fs-ligar-para-poucos--desligar-em-segundos",
        text: "Desligar precisa ser mais rápido que publicar: uma linha no banco, com quem mudou, quando e por quê. Escolha o que acontece quando a consulta da chave falha (o caminho velho, em geral) e quanto tempo o valor fica guardado em memória, porque trinta segundos de cache são trinta segundos de defeito",
      },
      {
        id: "fs-ligar-para-poucos--o-que-ja-gravou",
        text: "Desligar não desfaz: enquanto ligada, a novidade gravou linhas, mandou avisos e criou tarefas. Antes de ligar, responda o que o caminho velho faz com isso: ignora, mostra ou quebra? A fila com doze pessoas e a chave desligada precisa de um destino, nem que seja uma mensagem honesta para as doze",
      },
      {
        id: "fs-ligar-para-poucos--testar-dois-lados",
        text: "Teste os dois lados, ligada e desligada, só para a chave da vez; cruzar todas dá um número absurdo de combinações. Se uma chave só faz sentido com outra, junte as duas. E faça a tela de atendimento mostrar quais estão ligadas naquele prédio, ou você vai procurar um defeito que na sua conta não existe",
      },
      {
        id: "fs-ligar-para-poucos--dia-de-sair",
        text: "Chave nasce com dono e data de saída escritos na mesma linha, e um teste que falha quando a data passa. Sair é um pull request pequeno: apaga a condição, o caminho velho e a linha. As que ficam de propósito, como parar os e-mails numa pane ou recurso por contrato, ganham outro nome e outro lugar, porque não são temporárias",
      },
    ],
    tools: [
      "Tabela `chave` no próprio banco",
      "Teste que reprova chave vencida",
      "OpenFeature, para o dia em que o fornecedor mudar",
      "Lista de chaves ligadas, visível no atendimento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Martin Fowler: chaves de funcionalidade",
        url: "https://martinfowler.com/articles/feature-toggles.html",
        free: true,
        lang: "en",
        note: "Leia a separação por tipos: a de lançamento dura dias ou semanas, e a de permissão pode ficar anos.",
      },
      {
        kind: "especificacao",
        title: "OpenFeature: introdução",
        url: "https://openfeature.dev/docs/reference/intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Versionamento semântico",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "O que esquecemos é o meio do caminho, então use o assistente para percorrer estados: chave desligada com dado já gravado, virada no meio do pedido, consulta que falha. Ele tende a sugerir uma plataforma inteira de chaves. Para três prédios, uma tabela basta; peça que ele justifique qualquer peça a mais com um problema que você já teve.",
      prompt:
        'Vou lançar [ex.: fila de espera] para poucos e quero pensar no caminho de volta antes do de ida.\n\nO que muda para a pessoa: [descreva]\nO que a novidade grava, envia ou agenda: [liste]\nQuem existe: [ex.: 3 prédios, 1 deles topa testar]\nComo leio a chave hoje: [cole o trecho, ou "ainda não existe"]\n\nPercorra estes momentos como se fosse um filme e diga o que a pessoa vê e o que fica no banco:\na) desligada, ninguém usou ainda;\nb) ligada para um prédio, e alguém desse prédio também mora em outro;\nc) desligada às pressas com [12] pessoas já na fila;\nd) virada entre a tela abrir e a pessoa confirmar;\ne) a consulta da chave falhou;\nf) ligada para todos há um mês, com a condição ainda no código.\n\nOnde a resposta for ruim, proponha a menor mudança.\n\nDepois escreva a ficha da chave em seis linhas: nome, dono, o que liga, sinal para o próximo círculo, sinal para desligar, data de saída.\nTermine com a lista exata do que apagar no dia de sair.\n\nNão sugira serviço de chaves nem sorteio por porcentagem: com três prédios, porcentagem não diz nada.',
    },
    challenge:
      "Lance uma novidade do seu produto em três círculos. Antes de ligar o segundo, desligue de propósito com dados já gravados e registre em quantos segundos a tela voltou ao caminho antigo e o que aconteceu com quem estava na fila. Prove que a ação recusa quem não tem a chave, mesmo chamada direto. Faça a consulta da chave falhar e mostre o produto seguindo pelo caminho combinado. Por fim, retire tudo. Entregue a ficha da chave, os tempos, o teste que reprova depois da data e o pull request de retirada, com mais linhas apagadas do que criadas.",
    mastery: [
      "Publica código desligado e liga depois, sem nova publicação.",
      "Desliga em segundos e explica o destino do que foi gravado.",
      "Mostra a ação recusando quem não tem a chave.",
      "Retira a chave e o caminho velho na data escrita.",
    ],
    selfCheck: [
      {
        question: "Uma moradora vê a fila no celular e não vê no computador. Onde procurar?",
        answer:
          "No que a chave usa para decidir. Se for sorteio por visita ou por aparelho, cada um cai de um lado. Decida por algo que não muda entre aparelhos, como o prédio da sessão. Se já é assim, veja a memória: uma das cópias do servidor pode estar com o valor antigo guardado, e o tempo desse cache responde quanto dura a diferença.",
      },
      {
        question: "Por que não usar uma variável de ambiente como chave?",
        answer:
          "Serve para um liga e desliga geral, desde que mudar exija só reiniciar. Não serve para ligar por prédio, deixa sem registro quem mudou e, se for pública no Next.js, fica gravada na construção. Desligar passa a levar o tempo de uma publicação, justo quando você tem pressa. A tabela dá os três: por prédio, com autor e em segundos.",
      },
      {
        question: "O código tem quinze chaves. Por onde começar a faxina?",
        answer:
          "Pelas que têm o mesmo valor para todos há mais tempo. Se está ligada em todo lugar há meses, o caminho velho é código morto: apague a condição e ele. Se está desligada em todo lugar, apague a novidade. Sobram as que variam por prédio, e delas pergunte se são temporárias ou se, na verdade, são uma diferença de plano, que merece um lugar próprio.",
      },
    ],
  }),

  defineTopic("fs-trocar-por-dentro", {
    summary:
      "Substituir uma parte grande do sistema sem parar o produto: testes em volta, as duas versões vivas, respostas comparadas, uma porta por vez e um número que mostra quanto falta.",
    why: "A agenda foi escrita na primeira semana, com o horário guardado como texto. Todo pedido novo esbarra nela, e a equipe quer reescrever tudo em três meses. No fim do segundo mês, a versão nova tem as telas bonitas e não tem a regra do feriado, que só existia num `if` de 2024 que ninguém lembrava. Enquanto isso, a antiga ganhou duas funções que a nova não conhece. Trocar por partes parece mais lento no papel, mas entrega na primeira semana e permite parar em qualquer ponto com o produto inteiro.",
    subtopics: [
      {
        id: "fs-trocar-por-dentro--cercar-antes",
        text: "Antes de mexer, cerque: escreva testes que registram o que o sistema faz hoje, inclusive o estranho, chamando pela borda (a ação, a rota) e não pelas funções de dentro. Colha entradas reais sem dado pessoal. O teste não diz que está certo; diz que mudou, e aí você decide",
      },
      {
        id: "fs-trocar-por-dentro--criar-a-emenda",
        text: "Crie uma emenda: um ponto único por onde todos pedem “horários livres da semana”, ainda respondido pelo código velho. Essa mudança não altera comportamento e já vai ao ar sozinha. Sem ela, a troca fica espalhada por vinte lugares, e nenhum deles pode virar sozinho",
      },
      {
        id: "fs-trocar-por-dentro--comparar-as-duas",
        text: "Rode as duas e compare: a velha responde à pessoa, a nova calcula a mesma coisa depois da resposta, e só as diferenças vão ao registro. Sirva para leitura; em gravação, a nova não pode mandar o segundo e-mail nem cobrar de novo. Uma semana sem diferença, que inclua um domingo e um feriado, vale mais que cem testes",
      },
      {
        id: "fs-trocar-por-dentro--uma-porta-por-vez",
        text: "Vire uma porta de cada vez: a tela do zelador, depois a do morador, depois o trabalhador. A cada virada, a volta é uma linha. O nome conhecido desse jeito vem da figueira que cresce em volta de outra árvore até ficar de pé sozinha; no servidor, muitas vezes é só uma rota que passa a apontar para o novo",
      },
      {
        id: "fs-trocar-por-dentro--dado-com-um-dono",
        text: "O dado precisa de um dono só em cada momento. Enquanto as duas gravam, escolha qual é a verdade e faça a outra ser copiada dela, com uma conferência diária de contagem e soma. Duas verdades sincronizadas nos dois sentidos dão defeito que aparece só no sábado",
      },
      {
        id: "fs-trocar-por-dentro--contar-o-que-falta",
        text: "Mostre o avanço em número: quantas chamadas por dia ainda passam pelo velho, por porta. Um contador no ponto de emenda responde. “Falta 1 das 7, com 40 chamadas por dia, todas do relatório mensal” é um plano; “oitenta por cento pronto” não é",
      },
      {
        id: "fs-trocar-por-dentro--tirar-de-verdade",
        text: "O trabalho termina quando o velho sai: código, tabela, tarefa, variável e página de ajuda. Deixe passar um ciclo completo, como o fechamento do mês, com o contador em zero; guarde uma cópia e apague. Parar com as duas vivas para sempre é o pior resultado, porque tudo passa a custar em dobro",
      },
      {
        id: "fs-trocar-por-dentro--quando-nao-reescrever",
        text: "Reescrever do zero é a resposta errada quando o motivo é gosto, quando ninguém sabe listar as regras escondidas ou quando o produto não pode ficar parado. Pode ser a certa se o sistema é pequeno, com uso conhecido e testes na borda. Escreva quantas semanas dá para ficar sem entregar nada: se a resposta é zero, vá por partes",
      },
    ],
    tools: [
      "Testes na borda, com entradas colhidas",
      "Contador por porta no ponto de emenda",
      "`EXCEPT`, no SQL, para achar linhas diferentes entre as versões",
      "Quadro com as portas: velha, em comparação, nova, retirada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Martin Fowler: a figueira e o sistema antigo",
        url: "https://martinfowler.com/bliki/StranglerFigApplication.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: ramificar por abstração",
        url: "https://martinfowler.com/bliki/BranchByAbstraction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Refactoring: catálogo de mudanças pequenas",
        url: "https://refactoring.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: padrões de ramos no Git",
        url: "https://martinfowler.com/articles/branching-patterns.html",
        free: true,
        lang: "en",
        note: "Use para defender ramo curto, unido com frequência, durante a troca.",
      },
    ],
    ai: {
      strategy:
        "Assistente é ótimo arqueólogo: peça que liste cada condição do código velho e suponha por que ela existe, e leve as dúvidas a quem usa. É um péssimo juiz de equivalência, porque lê os dois códigos e declara iguais. Quem decide isso é a comparação em uso, com contagem. Não aceite a versão nova inteira de uma vez, mesmo que pareça pronta.",
      prompt:
        "Preciso trocar uma parte do sistema com o produto no ar. Ajude com a escavação, não com a obra.\n\nCódigo velho: [cole, sem dado real]\nO que incomoda nele, com um pedido que ficou caro: [descreva]\nQuem chama: [telas, rotas, tarefas]\nO que não pode parar: [ex.: reservas aos domingos]\n\nPrimeiro, o inventário de regras. Para cada condição do código: o que ela faz, uma entrada que passa por ela, e uma destas marcas: REGRA DO PRÉDIO, CONTORNO DE DEFEITO, NÃO SEI. Não suponha que o estranho é erro.\n\nDepois, as perguntas. Uma por NÃO SEI, escrita para o zelador, sem termos técnicos.\n\nEm seguida, as portas. Liste os pontos de chamada em ordem de virada, da que faz menos estrago à que faz mais, com o que comparar em cada uma e a linha que volta atrás.\n\nPor último, responda: em que ponto eu poderia parar para sempre sem ficar pior do que hoje? Se não existir esse ponto antes do fim, o recorte está errado, e quero outro.\n\nNão escreva a versão nova. Não diga que duas versões são equivalentes: diga o que teria de ser comparado para eu concluir isso.",
    },
    challenge:
      "Troque por dentro uma parte do seu produto que lê e grava, como o cálculo de horários livres. Esconda na versão velha, com ajuda de alguém, duas regras estranhas que você não conheça. Cerque com testes, crie a emenda, ponha as duas para comparar com trezentos pedidos gerados e veja se as regras escondidas aparecem como diferença. Vire uma porta por vez e volte uma delas de propósito. Entregue o inventário de regras, a contagem de diferenças por dia, o quadro das portas e o pull request que apaga a versão antiga.",
    mastery: [
      "Descreve o comportamento atual com testes antes de mudar uma linha.",
      "Mostra as diferenças entre a versão velha e a nova em número.",
      "Volta uma porta atrás sem afetar as outras.",
      "Termina a troca com a versão antiga apagada.",
    ],
    selfCheck: [
      {
        question: "A comparação mostra 3 diferenças em 5.000 pedidos. Dá para virar?",
        answer:
          "Só depois de explicar as três. Podem ser uma regra que você não conhecia, um defeito antigo que a nova corrigiu ou um defeito novo, e cada caso pede uma resposta. Se for defeito antigo, alguém pode contar com ele: avise antes de mudar. Três sem explicação num dia comum podem ser trinta no feriado.",
      },
      {
        question:
          "Durante a troca, chegou um pedido urgente que mexe na parte velha. Onde implementar?",
        answer:
          "Se a porta afetada ainda usa a velha, nela, e acrescente o mesmo caso à nova e à comparação, para as duas continuarem respondendo igual. Custa em dobro, e é por isso que a troca precisa ser curta. Se os pedidos assim aparecem toda semana, comece pela porta que eles atingem.",
      },
      {
        question: "A nova está pronta, a velha tem zero chamadas há dez dias. Pode apagar?",
        answer:
          "Pergunte o que acontece só uma vez por mês ou por ano: fechamento, relatório para a assembleia, virada do horário. Dez dias não cobrem isso. Procure também quem chama sem passar pela emenda, como um roteiro solto ou uma consulta salva. Com um ciclo completo em zero e a cópia guardada, apague sem dó.",
      },
    ],
  }),

  defineTopic("fs-segundo-cliente", {
    summary:
      "Abrir a mesma regra para um aplicativo ou um parceiro sem duplicá-la, com chave de API que tem dono e limite, versão que se aposenta com aviso e recado assinado para quem integra.",
    why: "O prédio instalou uma tela na entrada da lavanderia, e a empresa que a fabrica quer mostrar qual máquina está livre. A saída rápida é dar o usuário e a senha do banco. A segunda mais rápida é copiar as regras para uma rota nova, que em um mês já discorda da página. A pergunta útil é outra: se a regra está num lugar só, quanto falta para outra pessoa usá-la? Falta identificar quem chama, limitar, documentar e prometer que não vai mudar de surpresa.",
    subtopics: [
      {
        id: "fs-segundo-cliente--a-regra-ja-serve",
        text: "Faça a prova antes de abrir: chame a regra por um roteiro simples, sem tela, sem cookie e sem componente. Se ela depende do formulário para conferir o horário ou devolve frase pronta em vez de código, ainda não serve. O segundo cliente mostra o que estava escondido na tela",
      },
      {
        id: "fs-segundo-cliente--app-outra-sessao",
        text: "Aplicativo do mesmo produto usa a mesma API com outra forma de entrar: sem cookie de navegador, guarda uma credencial curta e uma de renovação no cofre do aparelho, e o login passa pelo navegador do sistema. Nada de chave fixa dentro do aplicativo: quem instala consegue extrair",
      },
      {
        id: "fs-segundo-cliente--instalado-nao-atualiza",
        text: "Página se atualiza ao recarregar; aplicativo instalado fica meses na versão antiga. Então só acrescente campo opcional, não mude o sentido do que existe e receba a versão em cada pedido. Guarde uma resposta “precisa atualizar” com texto que a versão velha já saiba mostrar, porque depois não dá para ensinar",
      },
      {
        id: "fs-segundo-cliente--chave-com-dono",
        text: "Uma chave de API por integração, com dono, escopo (`maquina:ler`), prazo e último uso. Gere com sorteio seguro, mostre uma vez, guarde só o resumo SHA-256 e um começo legível, `lav_3f9a1c20`, para achar a linha e para um verificador de segredos reconhecer o formato. Vai no cabeçalho, nunca no endereço, que fica em registros",
      },
      {
        id: "fs-segundo-cliente--chave-nao-e-pessoa",
        text: "Chave identifica um programa, e não uma pessoa: ela age pelo prédio que a criou e nunca enxerga outro. Responda 401 quando falta ou é inválida e 403 quando o escopo não alcança. Para agir em nome de um morador, chave não basta: ele precisa autorizar por login, com consentimento",
      },
      {
        id: "fs-segundo-cliente--limite-e-uso",
        text: "Limite por chave e mostre o uso ao dono, com o quanto falta e quando volta (429 com `Retry-After`). Uma integração com defeito, consultando a cada segundo, não pode deixar os moradores sem reserva. Combine o jeito certo antes: perguntar só o que mudou, ou esperar o aviso",
      },
      {
        id: "fs-segundo-cliente--documento-que-roda",
        text: "A documentação começa pelo primeiro pedido que dá certo em cinco minutos, num prédio de teste, e segue para erros, limites e mudanças. Gere a referência do esquema que valida a API e rode os exemplos na esteira, porque exemplo quebrado custa a confiança de quem está começando",
      },
      {
        id: "fs-segundo-cliente--avisar-quem-integra",
        text: "Para não ser perguntado a cada minuto, avise: um `POST` com id, hora e assinatura do corpo, seguindo a convenção Standard Webhooks, e novas tentativas por dias se o outro lado não responder 2xx. Quem escreve o endereço é o parceiro, e ele pode apontar para dentro da sua rede: aceite só `https` com nome, não siga redirecionamento e recuse IP interno, em IPv4 e IPv6, na hora de conectar, com a opção `lookup` de `https.request` e `agent: false`, para nenhuma conexão reaproveitada pular a conferência. Conferir o nome antes não basta, porque ele pode mudar de IP no meio. Para aposentar uma rota, mande `Deprecation` e `Sunset` nas respostas, um e-mail aos donos das chaves e olhe quem ainda usa",
      },
    ],
    tools: [
      "OpenAPI, gerado do esquema que já valida",
      "`crypto.randomBytes`, `createHash` e `timingSafeEqual`, do Node",
      "Um cliente de vinte linhas, fora do repositório",
      "Tela de chaves: criar, ver uso, revogar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenAPI: guia de aprendizado",
        url: "https://learn.openapis.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança em APIs REST",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Standard Webhooks: aviso assinado",
        url: "https://www.standardwebhooks.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "RFC 9745: cabeçalho Deprecation",
        url: "https://www.rfc-editor.org/rfc/rfc9745.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "RFC 8594: cabeçalho Sunset",
        url: "https://www.rfc-editor.org/rfc/rfc8594.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Ponha o assistente no lugar do parceiro: entregue só a sua documentação e peça que escreva o cliente. Cada coisa que ele inventar ou perguntar é uma falha do texto, e vale mais que uma revisão. Não cole uma chave válida para ele testar; use uma do prédio de teste, com prazo de um dia, e revogue no fim.",
      prompt:
        "Você trabalha na empresa que instala telas em lavanderias. Só conhece a minha API pelo texto abaixo, e não pode supor nada que não esteja nele.\n\nDocumentação:\n[cole]\n\nSua tarefa: mostrar na tela da entrada quais máquinas estão livres, atualizando sozinha, durante um ano, sem ninguém por perto.\n\nEscreva o cliente em até quarenta linhas, em [linguagem]. Cada vez que precisar adivinhar, pare e registre: [PALPITE n: o que supus e por quê].\n\nDepois me conte, ainda como a empresa:\n- o que sua tela mostra quando a chave vence, quando recebe 429, quando a rede cai e quando aparece um campo que você não conhece;\n- quantos pedidos por hora ela faz, com a conta;\n- o que na minha API te obrigaria a mudar o programa nos próximos doze meses;\n- que dado eu te entrego e você não precisava receber.\n\nEntão volte a ser revisor e transforme os palpites em correções do meu texto, uma frase cada, prontas para colar.\nNão use conhecimento de outras APIs para preencher buracos. O buraco é o que eu quero ver.",
    },
    challenge:
      "Abra uma leitura do seu produto para um cliente de fora. Escreva-o noutra pasta, usando só a documentação, e peça que outra pessoa faça o primeiro pedido com o relógio ligado. A chave precisa ter escopo, prazo e resumo no banco. Prove seis respostas: sem chave, revogada, vencida, escopo errado, outro prédio e excesso. Mande um aviso assinado quando uma máquina ficar livre e mostre o cliente recusando um corpo alterado e um repetido, e o seu servidor recusando avisar um endereço que aponta para a rede interna ou redireciona para ela (no estudo, libere por configuração só o endereço exato do seu cliente, com a porta). Entregue as seis respostas, os minutos até o primeiro pedido certo e o plano, com datas, para aposentar uma rota.",
    mastery: [
      "Atende um cliente novo sem copiar regra nenhuma.",
      "Cria, limita e revoga uma chave sem conhecer o valor guardado.",
      "Coloca alguém de fora para fazer o primeiro pedido em menos de dez minutos.",
      "Aposenta uma rota com aviso, prazo e lista de quem ainda usa.",
    ],
    selfCheck: [
      {
        question:
          "Por que guardar o resumo SHA-256 da chave, e não usar a função lenta das senhas?",
        answer:
          "A função lenta existe porque senha de gente é curta e adivinhável. A chave é sorteada com 32 bytes, e não há lista de palpites que a alcance; o resumo rápido basta e não pesa em cada pedido. O que protege aqui é o sorteio longo, a comparação em tempo constante e a possibilidade de revogar uma sem afetar as outras.",
      },
      {
        question:
          "O parceiro pede o endereço do banco “só para leitura”, para ir mais rápido. O que você oferece?",
        answer:
          "A rota que ele precisa, hoje, mesmo que simples. Com acesso ao banco, toda coluna vira contrato: você não renomeia mais nada sem quebrar a tela dele. Também some a permissão por prédio, o limite e o registro de uso. Se for um relatório grande, ofereça um arquivo gerado de madrugada, com formato combinado.",
      },
      {
        question:
          "Você quer retirar uma rota, e o registro mostra 12 chamadas por dia de uma chave. E agora?",
        answer:
          "A chave tem dono, então fale com ele: mostre a rota nova, a data e o que muda. Anuncie a data nos cabeçalhos também, para o programa dele poder reclamar sozinho. Perto do fim, desligue por uma hora em horário combinado, para achar quem não leu. Se for uma tela parada na parede sem ninguém para atualizá-la, talvez manter a rota custe menos que a briga.",
      },
    ],
  }),
];
