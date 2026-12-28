import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const AE_FASE_13: Topic[] = [
  defineTopic("ae-combinar-com-produto-e-juridico", {
    summary:
      "Combinar com quem não programa um sistema que erra de vez em quando: a taxa que se promete, a demonstração que mostra a falha, o critério assinado antes, a ficha de uma página e o direito de dizer que ainda não dá.",
    why: "Produto ouve `funciona` e entende sempre. Jurídico ouve `erra às vezes` e entende processo. Os dois têm razão com a informação que receberam, e quem escolheu as palavras foi a engenharia. Um sistema com modelo só se combina em taxa, condição e destino do erro, e isso precisa acontecer antes do lançamento, quando ainda dá para mudar alguma coisa. Quem leva número, caso que falha e uma página clara consegue decisão numa reunião. Quem leva demonstração perfeita ganha aplauso e um problema para daqui a três semanas.",
    subtopics: [
      {
        id: "ae-combinar-com-produto-e-juridico--taxa-condicao-destino",
        text: "Prometa em três partes: quanto acerta, em que condição e para onde vai o resto. Em mensagens curtas em português, o assunto sai certo em 94 de cada 100; das outras 6, 4 vão para uma pessoa e 2 saem erradas. Com 3 mil mensagens por dia, são 60 clientes",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--demonstracao-que-falha",
        text: "Demonstração com três casos, na mesma ordem sempre: um comum, um difícil que dá certo e um que falha, mostrando o que a pessoa vê. Deixe alguém da sala digitar o quarto. Surpresa em reunião pequena custa pouco; a mesma surpresa depois custa a confiança",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--criterio-assinado",
        text: "Critério de lançamento assinado antes de alguém ver o resultado: nota mínima por assunto, zero nos casos proibidos, demora, custo por conversa e quem decide se um item faltar. Depois do resultado, todo mundo acha que 88 era o que tinha em mente",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--o-que-a-tela-admite",
        text: "Combine o que a tela admite: que é uma máquina, de quando é a informação, o que ela não resolve e como chegar a uma pessoa. O texto é de produto; a verdade dele é sua. Frase como `resposta garantida` você veta, com o número na mão",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--ficha-de-uma-pagina",
        text: "Ficha de uma página: finalidade, usos que não valem, dado que entra e por quanto tempo fica, fornecedores, nota por grupo, limites conhecidos, responsável e data de revisão. A ideia vem dos cartões de modelo, de 2018; aqui a ficha é do sistema inteiro",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--perguntas-que-sempre-vem",
        text: "Jurídico e segurança perguntam sempre as mesmas coisas. Leve pronto: por onde o dado passa, quem consegue ler, quando some, se treina modelo de alguém, quem responde se errar, como a pessoa contesta, como se desliga. `Vou verificar` em mais de duas adia a reunião",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--contrato-que-voce-le",
        text: "Leia o contrato do fornecedor atrás do que vira código: guarda e exclusão, uso da saída para treinar outro modelo, região, outras empresas que tocam no dado, aviso de mudança, uso proibido. Marque o trecho, traduza em requisito e devolva a dúvida ao jurídico",
      },
      {
        id: "ae-combinar-com-produto-e-juridico--ainda-nao",
        text: "Dizer que não está pronto tem forma: o que falta, com número; o que acontece se for ao ar assim; quando se mede de novo; e o que dá para lançar já. `Troca e entrega na segunda, cobrança só depois de chegar a 95` é resposta; `estamos melhorando` não é",
      },
    ],
    tools: [
      "Ficha do sistema em Markdown, versionada com o pacote",
      "Roteiro de demonstração com três casos fixos",
      "Tabela de critérios, com espaço para nome e data",
      "Folha de perguntas frequentes de jurídico e segurança",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Cartões de modelo: a proposta original",
        url: "https://arxiv.org/abs/1810.03993",
        free: true,
        lang: "en",
        note: "Aproveite as seções de uso pretendido e de avaliação por grupo.",
      },
      {
        kind: "documentacao",
        title: "Microsoft HAX: diretrizes de interação entre pessoas e IA",
        url: "https://www.microsoft.com/en-us/haxtoolkit/ai-guidelines/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Governo do Reino Unido: manual de IA para o setor público",
        url: "https://www.gov.uk/government/publications/ai-playbook-for-the-uk-government",
        free: true,
        lang: "en",
        note: "Dez princípios escritos para quem compra, constrói e responde pelo sistema.",
      },
      {
        kind: "livro-livre",
        title: "Google PAIR: erros e falha com elegância",
        url: "https://pair.withgoogle.com/chapter/errors-failing/",
        free: true,
        lang: "en",
        note: "Mostra por que uma mesma taxa pode parecer sucesso ou fracasso.",
      },
    ],
    ai: {
      strategy:
        "Ensaie a reunião com a IA no papel de cada pessoa da sala, uma por vez, antes da reunião de verdade. Ela encontra a pergunta que você evitaria. Resposta jurídica dela não vale como resposta: serve para achar a dúvida e levar ao jurídico certo. E tire nome de cliente e de fornecedor da ficha antes de colar.",
      prompt: `Vou apresentar um sistema que acerta quase sempre. Represente três pessoas, uma de cada vez, e só passe à próxima quando eu disser SEGUINTE.

Ficha do sistema: [cole, sem nomes reais]
Critério de lançamento e resultado atual: [cole]
Os três casos que vou demonstrar: [cole, inclusive o que falha]

Pessoa 1, produto. Tem data prometida ao diretor. Vai transformar qualquer número meu em certeza e pedir para esconder o caso que falha.
Pessoa 2, jurídico. Nunca usou o sistema. Pergunta sobre dado, contrato, erro e quem responde. Não aceita palavra técnica sem tradução.
Pessoa 3, chefe do atendimento. Quer saber quanto trabalho sobra para a equipe dela e o que dizer ao cliente que recebeu resposta errada.

Para cada uma: faça uma pergunta, espere minha resposta, insista uma vez se eu enrolar e siga. Cinco perguntas por pessoa.

No fim, saia dos papéis e escreva:
- as frases minhas que prometiam mais do que a ficha sustenta, copiadas ao pé da letra, com uma versão honesta;
- as perguntas que respondi sem base;
- o que ficou combinado, em até cinco linhas que as três assinariam;
- a melhor razão para não lançar ainda.

Não opine sobre a lei. Se uma pergunta depende dela, marque LEVAR AO JURÍDICO.`,
    },
    challenge:
      "Prepare a reunião de lançamento da triagem. Escreva o critério e peça a alguém que assine antes de rodar a bancada. Depois faça a ficha, o roteiro dos três casos e a folha com oito perguntas respondidas. Apresente em quinze minutos a duas pessoas que não programam e peça que cada uma diga, sem olhar, o que o sistema promete e o que acontece quando erra. Entregue os documentos, o que elas disseram, a diferença para o que você quis dizer e a decisão por escrito: lançar, lançar uma parte ou esperar.",
    mastery: [
      "Descreve o sistema em taxa, condição e destino do erro, numa frase.",
      "Mostra um critério assinado com data anterior ao resultado.",
      "Responde às perguntas de dado e responsabilidade sem adiar mais de duas.",
      "Recusa um lançamento com número, consequência e alternativa.",
    ],
    selfCheck: [
      {
        question: "Perguntam se 94 em cada 100 é bom. O que responder?",
        answer:
          "Depende de com o que se compara e do que acontece com o resto. Traga três coisas: quanto as pessoas acertam hoje na mesma tarefa, com a mesma régua; quantos erros chegam ao cliente por dia; e quanto custa cada um. Noventa e quatro pode ser ótimo para sugerir assunto a um atendente que confere, e inaceitável para aprovar estorno sozinho. A resposta útil é sobre o uso, não sobre o número.",
      },
      {
        question: "Produto pede para tirar da demonstração o caso que falha. Você aceita?",
        answer:
          "Não, e explique pelo interesse dele: se a primeira falha aparecer depois do lançamento, a conversa será sobre confiança e não sobre a próxima fase. Ofereça mostrar o caso já com o que a pessoa vê, que é a passagem para um atendente com o histórico junto. Isso costuma agradar, porque prova que alguém pensou no pior momento. O que se corta é o detalhe técnico, nunca a existência da falha.",
      },
      {
        question: "O jurídico respondeu `pode, desde que seja seguro`. Dá para seguir?",
        answer:
          "Ainda não, porque isso não vira teste. Devolva em perguntas fechadas: o dado pode ficar 30 dias com o fornecedor? A resposta automática pode citar prazo? Quem assina o texto da tela? Cada resposta entra na ficha com nome e data, e a que depender de interpretação fica com quem entende da lei. Autorização vaga protege todo mundo até o primeiro problema; depois, protege só quem a deu.",
      },
    ],
  }),

  defineTopic("ae-desenho-de-sistema-no-quadro", {
    summary:
      "Desenhar um sistema com modelo em 45 minutos e em voz alta: as perguntas que mudam o desenho, a conta de cinco minutos, o caminho principal, a segunda opção descartada e onde ele mente, vaza ou para.",
    why: "No quadro, é tentador começar pela caixa do modelo e passar o resto do tempo pendurando ferramentas em volta. Só que o modelo é a parte fácil de desenhar. O que mostra experiência é perguntar o que acontece quando ele erra, fazer a conta que elimina uma opção e escolher o desenho menor com motivo. Isso vale para entrevista e vale mais ainda para a reunião de segunda-feira, em que ninguém tem tempo de ler dez páginas. É treinável: quatro casos feitos em voz alta ensinam a ordem, e o resto é troca de números.",
    subtopics: [
      {
        id: "ae-desenho-de-sistema-no-quadro--cinco-perguntas",
        text: "Cinco perguntas mudam o desenho; as outras são enfeite. Quem usa e quantos no pico? Quanto dá para esperar? O que acontece com a pessoa se sair errado? De quem é o dado e quem pode vê-lo? Quem resolve o que o sistema não resolver? Anote no canto do quadro",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--conta-de-cinco-minutos",
        text: "Conta de cinco minutos: 20 mil conversas por dia, 4 voltas cada, 80 mil chamadas. Um décimo na hora de pico dá 2,2 por segundo. Com 3 mil tokens de entrada, 400 mil por minuto. Aí se compara com a cota, e a pergunta muda de `qual banco?` para `quem cede a vez?`",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--caminho-principal",
        text: "Desenhe primeiro o caminho de um pedido comum, da pessoa até a resposta, em cinco a sete caixas, e conte em voz alta o que passa em cada seta. Só depois a exceção. Quem começa pela fila de falhas perde a sala antes de mostrar para que o sistema serve",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--menor-que-atende",
        text: "Sempre dois desenhos, e o primeiro é o menor que atende: uma chamada, sem agente, sem índice. A documentação de arquitetura da Microsoft dá o mesmo conselho, usar o nível mais baixo de complexidade que cumpre o requisito. Diga que número faria você subir um degrau",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--mente-vaza-para",
        text: "Percorra o desenho com três canetas. Vermelho onde ele mente: trecho errado, resposta sem fonte. Azul onde vaza: índice sem permissão, registro, painel do fornecedor. Preto onde para: cota, ferramenta lenta. Uma defesa por marca, e o que ficou sem defesa, dito em voz alta",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--como-saber-que-funciona",
        text: "Reserve uma caixa para `como eu saberia`. Que casos existem antes do lançamento, quem diz o que é certo, que medida acompanha o tráfego e qual delas faz voltar atrás. Desenho sem essa caixa é uma promessa; com ela, dá para discutir o resto com calma",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--quatro-casos",
        text: "Quatro casos cobrem quase tudo. Atendimento: conversa e cota. Busca interna: permissão e versão do documento. Extração em massa: 2 milhões de arquivos de 2.500 tokens, a 2 milhões por minuto, levam 42 horas, então é lote. Agente com ação: alçada e efeito uma vez só",
      },
      {
        id: "ae-desenho-de-sistema-no-quadro--uma-pagina-depois",
        text: "Saia com uma página: contexto em três linhas, os dois desenhos, a escolha, o que se perdeu com ela, a conta e o que faria rever. Escreva no mesmo dia. Foto do quadro ajuda a lembrar e não explica nada para quem faltou",
      },
    ],
    tools: [
      "Papel ou quadro, caneta de três cores e relógio à vista",
      "Folha de números que você sabe de cor, com a data em que conferiu",
      "Gravador, para se ouvir depois",
      "Modelo de registro de decisão de uma página",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: desenhar sistemas com conta na mão",
        url: "https://sre.google/workbook/non-abstract-design/",
        free: true,
        lang: "en",
        note: "Repare nas perguntas: é possível, é viável, aguenta falha?",
      },
      {
        kind: "curso",
        title: "SRE Classroom: oficinas de desenho com números",
        url: "https://sre.google/classroom/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Registros de decisão de arquitetura: modelos e exemplos",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft: padrões de agentes, do mais simples ao mais complexo",
        url: "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns",
        free: true,
        lang: "en",
        note: "Leia as partes de quando evitar cada padrão.",
      },
    ],
    ai: {
      strategy:
        "Desenhe sozinho e em voz alta, depois transcreva e entregue à IA como revisora. Se ela desenhar primeiro, você decora uma arquitetura e trava quando mudarem a premissa. Peça que ela mude um número no meio do caminho e observe se o seu desenho muda junto; é aí que a experiência aparece.",
      prompt: `Conduza um exercício de desenho de sistema comigo. Tempo total de 45 minutos; avise aos 15, 30 e 42.

Tema: escolha um dos quatro sem me dizer o critério: atendimento, busca interna com permissão, extração de milhões de documentos ou agente que executa ação. Dê só duas frases de contexto, propositalmente incompletas.

Como se portar:
- Responda às minhas perguntas com números plausíveis. Se eu não perguntar algo importante, não avise; anote.
- Quando eu disser uma caixa, pergunte o que passa na seta.
- Se eu citar um produto, peça o motivo e o que eu usaria se ele não existisse.
- Aos 20 minutos, mude uma premissa: volume dez vezes maior, dado que não pode sair do país ou erro que passa a custar caro. Veja se eu refaço a conta.
- Não ofereça solução.

Correção, com nota de 0 a 2 em cada item e a frase minha que justifica:
1. Perguntas que mudaram o desenho
2. Conta feita e usada para decidir
3. Desenho menor apresentado antes do maior
4. Onde mente, vaza e para
5. Como saber que funciona
6. Clareza de quem escuta pela primeira vez

Feche com a pergunta que eu deveria ter feito nos três primeiros minutos e com uma alternativa ao meu desenho que eu precise saber rebater.`,
    },
    challenge:
      "Faça os quatro casos treinados em quatro dias diferentes, 45 minutos cada, em pé e gravando. Em dois deles, peça a alguém que mude uma premissa na metade. Ouça as gravações com a tabela de seis itens na mão. Depois escolha o melhor e transforme em uma página de decisão. Entregue as fotos dos quadros, as notas suas e de outra pessoa lado a lado, a conta de cada caso refeita com calma e o erro encontrado, a página da decisão e o que mudou entre o primeiro e o quarto desenho.",
    mastery: [
      "Faz as perguntas que mudam o desenho antes de riscar a primeira caixa.",
      "Usa uma conta aproximada para descartar uma opção na frente dos outros.",
      "Apresenta o desenho menor e o número que o faria crescer.",
      "Aponta no próprio desenho onde ele mente, vaza e para.",
    ],
    selfCheck: [
      {
        question: "Você não sabe a cota nem o preço de cabeça. Como fazer a conta?",
        answer:
          "Diga que não sabe e siga com um número redondo, declarado: `vou supor 500 mil tokens por minuto; se for a metade, o plano muda aqui`. A conta serve para descobrir a ordem de grandeza e qual premissa manda no resultado, não para acertar a casa decimal. Quem avalia quer ver isso. Inventar um preço com ar de certeza é pior que não saber, porque alguém na sala pode conhecer o verdadeiro.",
      },
      {
        question:
          "Pediram um assistente para a equipe interna. Já dá para desenhar busca com vetores?",
        answer:
          "Ainda não. Pergunte quantos documentos são, quem pode ver cada um, com que frequência mudam e o que a pessoa faz com a resposta. Com cinquenta páginas iguais para todos, talvez caibam inteiras na chamada, com cache. Com dez mil e permissão por área, a dificuldade é filtrar antes de buscar, não escolher o banco. O índice pode acabar no desenho, mas como resposta a uma pergunta, não como ponto de partida.",
      },
      {
        question: "Alguém aponta uma falha séria no seu desenho. O que fazer?",
        answer:
          "Agradeça, marque no quadro e trate como dado novo. Verifique se a falha derruba o caminho principal ou uma exceção; se for exceção, proponha a defesa e diga o preço dela. Se for o principal, volte ao segundo desenho, que você já tinha apresentado, e compare. Defender o indefensável mostra apego; mudar tudo de uma vez mostra que faltavam motivos. O bom sinal é ajustar uma parte e explicar por que o resto fica.",
      },
    ],
  }),

  defineTopic("ae-portfolio-que-mostra-operacao", {
    summary:
      "Transformar um dos seus sistemas em prova de que você mantém coisas no ar: página com taxa, custo e limite, um incidente contado por inteiro, histórico de versões e um jeito de rodar sem pedir chave a ninguém.",
    why: "Demonstração de assistente é fácil de fazer, e quem contrata já viu muitas. O que raramente aparece é a semana seguinte: a taxa que caiu, o defeito achado na leitura, a versão que voltou atrás, o custo que diminuiu sem perder acerto. Isso não se inventa de véspera, mas você já tem, porque construiu o caso da loja por doze atos. Falta arrumar para uma pessoa com cinco minutos e nenhuma paciência. Um sistema contado assim vale mais que uma fileira de projetos parados no primeiro dia.",
    subtopics: [
      {
        id: "ae-portfolio-que-mostra-operacao--um-que-continua",
        text: "Escolha um sistema e continue nele. Três meses de publicações, com defeito achado e consertado, contam uma história que cinco repositórios de fim de semana não contam. Arquive os outros sem dó, ou deixe-os sem destaque",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--pagina-de-quatro-numeros",
        text: "A primeira tela do projeto responde a quatro perguntas: que problema, quanto acerta e em quantos casos, quanto custa por tarefa e o que ele não faz. O número vem com data e com o comando que o refaz. Sem isso, a taxa é só adjetivo com vírgula",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--um-incidente-seu",
        text: "Publique o relatório de um incidente seu, até de um simulado, desde que diga que foi: o que as pessoas viam, quanto demorou para alguém notar, o que estancou, o que mudou depois. A parte que dá vontade de cortar, a demora, é a que convence quem já fez plantão",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--quadro-de-versoes",
        text: "Um quadro de versões com cinco colunas: pacote, o que mudou, previsão, resultado e o que se fez. Inclua as duas que pioraram e voltaram. Tabela só de vitórias parece montada, e a pergunta seguinte na conversa será justamente sobre o que deu errado",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--roda-sem-chave",
        text: "Roda sem chave de ninguém: um comando sobe tudo com o modelo simulado e os casos gravados, inclusive a falha provocada. Quem visita não vai criar conta nem pôr cartão. Teste numa máquina limpa, com a rede desligada depois de baixar, e cronometre",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--dado-e-licenca",
        text: "Dado inventado, e dito que é. Nada do emprego, nem trocando nomes. Confira a licença do que veio de fora e ponha a sua: sem arquivo de licença, vale o direito autoral padrão, e os outros não têm permissão para usar, copiar ou alterar o código",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--noventa-segundos",
        text: "Vídeo de noventa segundos com a falha tratada, não com a resposta bonita: o fornecedor cai, a pessoa recebe a mensagem combinada, o pedido vai para a fila e volta sozinho. Legenda na tela, porque muita gente assiste sem som",
      },
      {
        id: "ae-portfolio-que-mostra-operacao--varrer-antes",
        text: "Varra antes de abrir: `git log -p` procurando chave, conversa real em arquivo de teste, saída de caderno, caminho da sua máquina. Achou chave? Primeiro revogue, depois limpe o histórico. Apagar no commit seguinte não apaga nada, e cópias podem já existir",
      },
    ],
    tools: [
      "Docker Compose com o modelo simulado",
      "Varredura de segredos do GitHub ou equivalente local",
      "Gravador de tela e editor de legenda",
      "Uma pessoa de fora, com cinco minutos e um cronômetro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: sobre arquivos README",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Diátaxis: separar tutorial, guia, referência e explicação",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
        note: "Ajuda a decidir o que sai da primeira tela.",
      },
      {
        kind: "documentacao",
        title: "Choose a License: o que acontece sem licença",
        url: "https://choosealicense.com/no-permission/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub: remover dado confidencial de um repositório",
        url: "https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository",
        free: true,
        lang: "pt-BR",
        note: "Leia os efeitos colaterais antes de reescrever o histórico.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como visitante apressada, que só leu a primeira tela. O que ela não conseguir responder, falta na página. Não deixe que escreva o relatório do incidente nem arredonde os números: texto liso demais tira a única coisa que era sua. E passe a varredura de segredos com ferramenta própria, não com ela.",
      prompt: `Você tem quatro minutos entre duas reuniões e abriu o meu repositório. Já viu trinta assistentes parecidos este mês.

Primeira tela, como aparece: [cole o README até a primeira rolagem]
Lista de arquivos da raiz: [cole]
Quadro de versões: [cole]
Relato do incidente: [cole]

Minuto 1. Só com a primeira tela, responda: que problema é, para quem, quanto acerta, em quantos casos, quanto custa, o que não faz. Onde a resposta não estiver, escreva NÃO SEI.
Minuto 2. Diga em que ponto você fecharia a aba e por quê.
Minuto 3. No quadro e no incidente, aponte três frases que parecem enfeite, sem número, sem data ou sem consequência. Copie cada uma.
Minuto 4. Faça as três perguntas que eu ouviria numa conversa, a começar pela mais incômoda.

Depois, fora do papel:
- Liste afirmações que eu não provei com arquivo, comando ou conta.
- Aponte algo que deveria sair da primeira tela.
- Diga que parte só poderia ter sido escrita por quem manteve o sistema. Se não houver nenhuma, diga isso.

Não reescreva o texto por mim e não sugira projeto novo.`,
    },
    challenge:
      "Prepare a triagem para visita. Monte a primeira tela com os quatro números, o quadro com pelo menos seis versões, o relatório de um incidente e o vídeo de noventa segundos com a falha. Faça tudo subir com um comando, sem chave. Dê cinco minutos a duas pessoas, uma técnica e uma não, e só observe. Entregue o endereço, o tempo até rodar em máquina limpa, o que cada uma entendeu e onde parou, a saída da varredura de segredos no histórico inteiro e o que você mudou depois de assistir.",
    mastery: [
      "Mostra taxa, custo e limite na primeira tela, com o comando que refaz os números.",
      "Conta um incidente com a demora incluída e o que mudou por causa dele.",
      "Sobe o projeto em máquina limpa sem nenhuma chave.",
      "Prova que o histórico inteiro não tem segredo nem dado real.",
    ],
    selfCheck: [
      {
        question: "Meu sistema nunca teve usuário de verdade. Posso mostrar operação?",
        answer:
          "Pode, se disser como foi. Tráfego simulado com defeito plantado por outra pessoa produz fila de erros, volta de versão e relatório de incidente que são reais como trabalho, ainda que os clientes não sejam. Escreva `tráfego gerado por programa` na primeira linha. O que derruba a confiança é o contrário: número grande sem origem, que vira constrangimento na segunda pergunta da conversa.",
      },
      {
        question: "Achei uma chave num commit de três meses atrás, já apagada depois. E agora?",
        answer:
          "Considere-a vazada. Revogue no painel do fornecedor antes de qualquer outra coisa e olhe se houve uso estranho. Depois decida sobre o histórico: reescrevê-lo muda os identificadores dos commits, atrapalha quem clonou e não alcança cópias que já saíram. Em repositório que nunca foi público, muitas vezes compensa abrir um novo e limpo. Ligue a varredura no envio para a próxima nem chegar a entrar.",
      },
      {
        question: "Vale mostrar uma versão que piorou o sistema?",
        answer:
          "Vale, e costuma ser a linha mais lida. Ela prova que havia medida, que alguém olhou e que a volta funcionou. Escreva a previsão que você tinha feito, o número que veio, em quanto tempo percebeu e o que concluiu sobre a causa. Evite o tom de confissão ou de lição de vida: três frases secas bastam. Quem só mostra subida deixa no ar a dúvida sobre se estava medindo.",
      },
    ],
  }),

  defineTopic("ae-entrevista-de-engenharia-de-ia", {
    summary:
      "Chegar à conversa sabendo que vaga é aquela, escrever código para dado torto com o relógio andando, explicar como saberia que melhorou e contar uma falha com número, além de escolher bem o que perguntar.",
    why: "O título `engenharia de IA` cobre pelo menos três empregos diferentes, e muita recusa é só isso: a pessoa certa na conversa errada. Descobrir antes poupa as duas partes. No resto, a entrevista não testa memória de nome de modelo, que muda a cada trimestre. Ela tenta descobrir se você desconfia do dado, se mede antes de opinar e o que fez quando deu errado. Você tem esse material pronto desde os atos anteriores. Falta conseguir contar em dois minutos, em voz alta e sob pressão, e isso é treino.",
    subtopics: [
      {
        id: "ae-entrevista-de-engenharia-de-ia--os-verbos-da-vaga",
        text: "Leia os verbos da vaga, não o título. Treinar, modelar e experimentar puxam para ciência; manter API, banco e fila, para back-end; integrar, avaliar, publicar e cortar custo, para engenharia de IA. Se os três aparecem, pergunte como é uma terça-feira",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--codigo-com-dado-torto",
        text: "O exercício vem com dado torto: linha vazia, resposta cortada no meio do JSON, rótulo escrito de três jeitos. Gaste os cinco primeiros minutos contando as esquisitices em voz alta e combine o que fazer com elas. Pouco código com um teste vale mais que muito pela metade",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--como-saberia-que-melhorou",
        text: "`Como você saberia que melhorou?` pede uma sequência: o que conta como certo e quem diz, quantos casos e de onde, os mesmos casos nas duas versões, o que não pode piorar, a diferença que o acaso explica e o que olhar depois no tráfego. Termine com a decisão",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--quarenta-e-cinco-minutos",
        text: "Divida os 45 minutos antes de começar: 8 de perguntas, 5 de conta, 12 no caminho principal, 10 em onde quebra, 5 em como medir e 5 de folga. Diga a divisão no início. Quem conduz pode redirecionar sem parecer que você se perdeu",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--a-falha-em-dois-minutos",
        text: "Falha em dois minutos: a situação em uma frase, o que as pessoas viam, como você percebeu e quanto demorou, o que fez, o número antes e depois, e o que mudou no processo. Prepare três, uma delas em que a primeira hipótese era sua e estava errada",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--o-que-perguntar",
        text: "Pergunte coisas que têm resposta concreta: qual foi a última versão que voltou atrás, quem decide o que é resposta certa, onde ficam as conversas dos clientes, quem atende às dez da noite. Resposta vaga em duas delas diz muito sobre os próximos doze meses",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--certificado-serve-para-que",
        text: "Certificado ajuda quando a empresa vende ou compra aquela nuvem, ou para organizar o estudo. Leia o guia antes: em 26/12/2026, o AIP-C01, da AWS, deixava treino de modelo fora do escopo, e o AI-300, da Microsoft, cobrava operar modelo clássico. Nenhum substitui um sistema seu",
      },
      {
        id: "ae-entrevista-de-engenharia-de-ia--voz-alta-com-criterio",
        text: "Treine em voz alta, gravado, com outra pessoa e uma folha de critérios: perguntou antes, mediu, disse o que não sabe, terminou no tempo. Nota de 0 a 2 em cada. Repita o mesmo exercício uma semana depois; se a nota não subir, você está decorando, não aprendendo",
      },
    ],
    tools: [
      "Dez vagas reais salvas, com os verbos marcados",
      "Um arquivo de dados estragado de propósito por outra pessoa",
      "Gravador e folha de critérios de 0 a 2",
      "Três histórias de falha, cada uma numa ficha",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AWS: guia do exame de IA generativa para desenvolvimento, nível profissional",
        url: "https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html",
        free: true,
        lang: "en",
        note: "Mesmo sem fazer a prova, a lista de tarefas ajuda a achar lacunas.",
      },
      {
        kind: "documentacao",
        title: "Microsoft: guia de estudo do exame AI-300",
        url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-300",
        free: true,
        lang: "en",
        note: "Compare o perfil pedido com o da AWS; são trabalhos diferentes.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: relatório de incidente bem escrito",
        url: "https://sre.google/workbook/postmortem-culture/",
        free: true,
        lang: "en",
        note: "Serve de molde para a sua história de falha.",
      },
    ],
    ai: {
      strategy:
        "Simule com a IA para perder o medo do silêncio e do relógio, por voz se der. Ela elogia demais, então peça nota com a frase que a justifica. Combine com a empresa o que é permitido no exercício e não use ajuda escondida. A história da falha você escreve sozinho: a versão dela fica igual à de todo mundo.",
      prompt: `Faça comigo a etapa técnica de uma vaga de engenharia de IA. Vaga: [cole só as tarefas, sem o nome da empresa].

Antes de começar, diga em duas linhas se esta vaga é mais de ciência, de back-end ou de engenharia de IA, com os verbos que mostram isso.

Bloco A, 15 minutos. Dê um arquivo de 25 linhas com registros de um classificador, com cinco defeitos nos dados que você não anuncia. Peça a taxa de acerto por assunto. Eu escrevo em Python, sem ajuda. Se eu perguntar sobre uma linha estranha, responda como dono do dado, não como professor.
Bloco B, 10 minutos. Diga: "trocamos a instrução e a nota foi de 81 para 84". Pergunte se eu publicaria. Aperte duas vezes.
Bloco C, 5 minutos. Peça uma falha minha. Interrompa se eu passar de dois minutos ou disser "a equipe" onde deveria dizer "eu".
Bloco D, 5 minutos. Deixe que eu pergunte. Responda de forma vaga em uma das respostas e veja se percebo.

Correção:
- quais dos cinco defeitos encontrei, e em que minuto;
- minha resposta mais fraca, copiada, e o que faltou nela;
- uma coisa que eu afirmei sem saber;
- nota de 0 a 2 em: perguntou antes, mediu, admitiu dúvida, terminou no tempo.

Sem elogio de abertura e sem resposta-modelo. Se eu pedir a solução, dê uma pista só.`,
    },
    challenge:
      "Marque três ensaios em três semanas com outra pessoa: um de código com dado estragado por ela, um de desenho em 45 minutos e um de conversa, com a pergunta sobre melhora e a história da falha. Grave com a concordância dos dois. Entregue as dez vagas com os verbos marcados e a separação em três grupos, as três fichas de falha, a folha de critérios preenchida por você e por quem conduziu, o que você respondeu mal e a resposta refeita, e as seis perguntas que levará para a empresa, com o motivo de cada uma.",
    mastery: [
      "Classifica uma vaga pelos verbos e diz o que ela não é.",
      "Encontra os defeitos do dado antes de calcular qualquer taxa.",
      "Responde como saberia que melhorou, da definição de certo até a decisão.",
      "Conta uma falha em dois minutos, com número, demora e o que mudou.",
    ],
    selfCheck: [
      {
        question: "No exercício de código, sobraram dez minutos e falta metade. O que fazer?",
        answer:
          "Pare de escrever recurso novo e feche o que existe: uma função que roda, um teste que passa com um caso estranho e uma lista curta do que faltou, na ordem em que você faria. Diga isso em voz alta. Quem avalia está vendo como você entrega sob prazo, e meia solução que funciona responde melhor que a inteira que não abre. Se há uma suposição grande no meio, fale dela antes que perguntem.",
      },
      {
        question: "Perguntam sobre uma técnica que você nunca usou. Como responder?",
        answer:
          "Diga que não usou e mostre como chegaria lá: o que você imagina que ela resolve, com o que ela compete no que você conhece e que teste pequeno faria para decidir. Se tiver um caso parecido, conte. Isso leva um minuto e deixa a conversa em terreno firme. Enrolar costuma ser percebido na pergunta seguinte, e aí a dúvida se espalha para tudo o que você disse de verdade antes.",
      },
      {
        question: "Vale tirar um certificado antes de procurar vaga?",
        answer:
          "Depende do que falta. Se você não tem sistema para mostrar, o tempo rende mais nele. Se já tem, e as vagas do seu interesse citam uma nuvem, a prova organiza o estudo e abre conversa com quem filtra currículo por palavra. Olhe o guia oficial antes: o que está fora do escopo diz tanto quanto o que está dentro, e a versão pode mudar. Ponha a data da prova depois da do projeto, não no lugar.",
      },
    ],
  }),
];
