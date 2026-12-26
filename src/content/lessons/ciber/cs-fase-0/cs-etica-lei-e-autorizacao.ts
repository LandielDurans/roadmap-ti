import type { Lesson } from "@/domain/lesson";

const TERMO_MARE = `TERMO DE AUTORIZACAO - Escola Mare
Autoriza: Helena Duarte, diretora, responsavel pelo site da escola
Alvos: matricula.escolamare.example, 203.0.113.10 e 203.0.113.11
Fora: 203.0.113.12 (backup da hospedagem) e boleto.escolamare.example (empresa de cobranca)
Periodo: 9 a 13 de marco de 2026, das 22h as 5h
`;

const ALVOS_RECEBIDOS = `203.0.113.10
203.0.113.11
203.0.113.12
203.0.113.0/24
matricula.escolamare.example
boleto.escolamare.example
`;

const ROTULOS = "autoriza|alvos?|fora|per[ií]odo|permitido|proibido|contato|dados";
/** Procura `o` no item que começa com `rotulo:`, até o próximo rótulo. Aceita item em várias linhas. */
const no = (rotulo: string, o: string) =>
  `^[\\W\\d_]{0,8}(?:${rotulo})[\\s*]*:(?:(?!\\n[\\W\\d_]{0,8}(?:${ROTULOS})[\\s*]*:)[\\s\\S])*?(?:${o})`;

export const lesson: Lesson = {
  topicId: "cs-etica-lei-e-autorizacao",
  opening:
    'Sexta, 19h. Seu primo é atendente numa cooperativa de táxi e escreve: "dá uma olhada na segurança do nosso site, tá liberado". Você roda uma varredura de dez minutos e vai jantar. Na segunda, a hospedagem bloqueou o site por comportamento suspeito, e a diretora, que nunca ouviu falar de você, quer saber quem foi. O que você tem para mostrar a ela?',
  goal: "No fim você decide se pode testar um alvo, monta a lista de alvos a partir do que foi autorizado, escreve uma autorização de uma página e relata uma falha achada por acaso sem ir além do necessário.",
  chapters: [
    {
      id: "o-que-o-artigo-diz",
      title: "O que o artigo diz, pedaço por pedaço",
      covers: [
        "cs-etica-lei-e-autorizacao--artigo-154-a",
        "cs-etica-lei-e-autorizacao--o-que-mudou-em-2021",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quase toda conversa sobre o assunto começa num artigo do Código Penal, o 154-A, criado pela Lei 12.737, de 2012. Muita gente cita, pouca gente leu. A frase é comprida, e fica fácil quando você a corta em pedaços.",
        },
        {
          k: "tabela",
          caption: "Art. 154-A, na redação dada pela Lei 14.155/2021",
          head: ["O que está escrito", "O que observar"],
          rows: [
            [
              '"Invadir dispositivo informático de uso alheio"',
              "Celular, servidor ou roteador que outra pessoa usa",
            ],
            [
              '"conectado ou não à rede de computadores"',
              "Um notebook sem internet também está no texto",
            ],
            [
              '"com o fim de obter, adulterar ou destruir dados ou informações"',
              "Três fins, e o primeiro é só conseguir os dados",
            ],
            [
              '"sem autorização expressa ou tácita do usuário do dispositivo"',
              "É aqui que o seu trabalho se separa do crime",
            ],
            [
              '"ou de instalar vulnerabilidades para obter vantagem ilícita"',
              "Deixar uma porta aberta para usar depois é a outra finalidade",
            ],
            ["Pena", "Reclusão de 1 a 4 anos, e multa"],
          ],
        },
        {
          k: "texto",
          text: 'Repare no que falta. A frase não fala em prejuízo. Ele aparece mais adiante, no parágrafo 2º, e serve para aumentar a pena de um terço a dois terços. Por isso "não estraguei nada" responde a uma pergunta que o começo do artigo não fez. O parágrafo 3º cuida do que foi alcançado: se a invasão dá acesso a mensagens privadas, a segredo comercial, a informação sigilosa ou ao controle remoto do aparelho, a pena passa a ser de 2 a 5 anos.',
        },
        {
          k: "comparacao",
          left: {
            title: "Como era em 2012",
            verdict: "neutro",
            text: 'O crime pedia "violação indevida de mecanismo de segurança". A pena era de detenção, de 3 meses a 1 ano.',
          },
          right: {
            title: "Como ficou em 2021",
            verdict: "neutro",
            text: "A Lei 14.155 tirou esse trecho. A pena subiu para reclusão, de 1 a 4 anos.",
          },
        },
        {
          k: "texto",
          text: 'A mudança desfaz um mito antigo, o de que sistema sem senha é terra de ninguém. Painel aberto, pasta pública por engano, câmera com a senha de fábrica: o texto de hoje não pergunta se havia proteção. "Estava aberto" descreve a porta. Quem podia entrar é outra conversa.',
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Esta aula não substitui um advogado",
          text: "Aqui você lê o que está escrito nas leis, conferido no portal do Planalto em dezembro de 2026. Dizer como um juiz aplicaria o texto a um caso é trabalho de advogado. Lei muda: antes de um contrato, abra o texto atual.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-esta-escrito",
            title: "Está escrito ou alguém inventou?",
            level: "aquecimento",
            prompt:
              "Cinco frases de um grupo de estudos sobre o art. 154-A. Marque todas as que batem com o texto que você acabou de ler.",
            options: [
              {
                text: "Sem prejuízo para a vítima, o artigo não vale",
                correct: false,
                feedback:
                  "O prejuízo econômico está no parágrafo 2º, como motivo para aumentar a pena. O começo do artigo não o exige.",
              },
              {
                text: "Um notebook que nunca entrou na internet também está coberto",
                correct: true,
                feedback: 'É o trecho "conectado ou não à rede de computadores".',
              },
              {
                text: "Se não havia senha, não existe invasão",
                correct: false,
                feedback:
                  "A exigência de violar um mecanismo de segurança saiu do texto em 2021. Porta aberta não autoriza ninguém.",
              },
              {
                text: "Chegar a mensagens privadas durante a invasão leva a uma pena maior",
                correct: true,
                feedback: "É o parágrafo 3º: reclusão de 2 a 5 anos, e multa.",
              },
              {
                text: "Quem só queria copiar um arquivo, sem apagar nada, fica de fora",
                correct: false,
                feedback:
                  '"Obter" é a primeira finalidade da lista. Adulterar e destruir vêm depois.',
              },
            ],
            hints: [
              "Volte à tabela e procure a palavra de cada frase: prejuízo, rede, senha, mensagens, copiar.",
              "São duas. Uma fala de rede e a outra de um parágrafo.",
            ],
            explain:
              "As três frases erradas são as desculpas mais comuns: não causei dano, não tinha senha, só copiei. Nenhuma delas muda a pergunta central, que é se havia autorização.",
          },
        },
      ],
    },
    {
      id: "leis-vizinhas",
      title: "Ferramenta, escuta, queda e golpe",
      covers: [
        "cs-etica-lei-e-autorizacao--quem-produz-ou-distribui",
        "cs-etica-lei-e-autorizacao--outras-leis-que-se-cruzam",
      ],
      blocks: [
        {
          k: "texto",
          text: 'O parágrafo 1º do mesmo artigo alcança quem nem tocou no alvo. A pena do caput vale também para quem "produz, oferece, distribui, vende ou difunde" programa ou dispositivo "com o intuito de permitir" a invasão. Um scanner de portas é ferramenta de trabalho de qualquer administrador. O mesmo código, publicado com a descrição "entre na câmera do vizinho", conta outra história sobre o intuito. Escreva o `README` do seu script pensando nisso: para que serve, em que ambiente, com autorização de quem.',
        },
        {
          k: "texto",
          text: "Outras três normas ficam perto o bastante para você esbarrar nelas sem sair do computador.",
        },
        {
          k: "tabela",
          caption: "Vizinhas do 154-A, com o texto em vigor em dezembro de 2026",
          head: ["Norma", "O que pune", "Pena de reclusão, e multa"],
          rows: [
            [
              "Lei 9.296/1996, art. 10",
              "Interceptar comunicação telefônica, de informática ou telemática sem autorização judicial",
              "2 a 4 anos",
            ],
            [
              "Código Penal, art. 266, parágrafo 1º",
              "Interromper serviço telemático ou de informação de utilidade pública, ou dificultar que ele volte",
              "2 a 4 anos, desde a Lei 15.397/2026",
            ],
            [
              "Código Penal, art. 171, parágrafo 2º-A",
              "Fraude com dados que a vítima entregou enganada, por rede social, telefone ou e-mail",
              "4 a 8 anos",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "A dona de um café autorizou você, por escrito, a testar o Wi-Fi dela. Você pretende capturar o tráfego de quem estiver conectado, para ver se passa alguma senha. A autorização dela resolve?",
          answer:
            "O art. 10 fala em autorização judicial, e a dona do café não é juíza. As conversas também não são dela: são dos clientes. O caminho seguro é capturar só o tráfego dos seus próprios aparelhos, com o café fechado, e escrever essa limitação no termo. Se o contrato pedir mais que isso, a dúvida vai para o advogado antes do teste.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-norma-olhar",
            title: "Qual texto você abre primeiro?",
            level: "aquecimento",
            prompt:
              "Cinco cenas. Ligue cada uma à norma que descreve a conduta de forma mais direta. Uma cena pode lembrar mais de uma: fique com a que nomeia o ato.",
            pairs: [
              {
                left: "Gravar as conversas que passam pelo Wi-Fi do hotel",
                right: "Lei 9.296/1996, art. 10",
              },
              {
                left: "Entrar no notebook de uma colega para copiar a planilha dela",
                right: "Código Penal, art. 154-A, começo do artigo",
              },
              {
                left: "Vender um aplicativo anunciado como chave para celular dos outros",
                right: "Código Penal, art. 154-A, parágrafo 1º",
              },
              {
                left: "Afogar em pedidos o portal que marca consultas do posto de saúde",
                right: "Código Penal, art. 266, parágrafo 1º",
              },
              {
                left: "Ligar fingindo ser do banco e usar a senha que a pessoa ditou",
                right: "Código Penal, art. 171, parágrafo 2º-A",
              },
            ],
            hints: [
              "Olhe o verbo: gravar, entrar, vender, afogar, enganar.",
              "Duas cenas caem no 154-A. Numa a pessoa invade; na outra ela só fornece o meio.",
            ],
            explain:
              "Saber o nome da norma ajuda a escrever o termo: cada linha da tabela vira uma linha de técnicas proibidas. Quem testa costuma proibir por escrito derrubar serviço, capturar tráfego de terceiros e enganar funcionário, a não ser que o contrato trate disso em separado.",
          },
        },
      ],
    },
    {
      id: "dados-e-fronteiras",
      title: "O rastro fica, e atravessa fronteira",
      covers: [
        "cs-etica-lei-e-autorizacao--marco-civil-e-lgpd",
        "cs-etica-lei-e-autorizacao--convencao-de-budapeste",
      ],
      blocks: [
        {
          k: "texto",
          text: "O Marco Civil da Internet (Lei 12.965/2014) garante o sigilo do que trafega e das mensagens guardadas, salvo ordem judicial: art. 7º, incisos II e III. Ele também manda guardar registros. Quem fornece a conexão guarda os dela por 1 ano (art. 13). A empresa que mantém uma aplicação com fim econômico guarda os acessos por 6 meses (art. 15). Quem quiser ver esses registros precisa de ordem judicial.",
        },
        {
          k: "texto",
          text: "Para você, isso tem um lado prático. A sua varredura de sexta ficou registrada em algum lugar, com data e endereço. O seu diário de testes precisa contar a mesma história: hora, origem, alvo e motivo. Quando os dois batem, a conversa com a hospedagem dura cinco minutos.",
        },
        {
          k: "texto",
          text: "A LGPD (Lei 13.709/2018) entra quando aparece gente nos dados. Nome, telefone e endereço de cliente são dados pessoais, e só podem ser tratados numa das dez hipóteses do art. 7º. Dado sensível, como saúde ou religião, tem regra própria no art. 11. Dois princípios do art. 6º valem como regra de bolso para o testador: finalidade, usar só para o que foi combinado, e necessidade, ficar no mínimo. O art. 46 cobra medidas de segurança de quem trata os dados. O art. 48 manda comunicar o incidente que possa trazer risco ou dano relevante.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Três dias úteis passam rápido",
          text: "A Resolução CD/ANPD 15/2024 dá esse prazo para a organização avisar a ANPD, a Agência Nacional de Proteção de Dados, e os titulares. Se você encontra sinal de vazamento na segunda e só conta no relatório da outra sexta, tirou da organização o tempo de agir. Combine no termo como avisar um achado grave na hora.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ate-que-dia",
            title: "Até que dia avisar?",
            level: "pratica",
            prompt:
              "Na quinta, 14 de maio de 2026, a escola confirmou que uma planilha com dados de alunos vazou e que há risco para eles. O prazo é de três dias úteis. Conte a partir do dia seguinte e pule sábado e domingo. Em que dia de maio ele termina?",
            answer: 19,
            tolerance: 0,
            unit: "de maio",
            hints: [
              "O primeiro dia útil da contagem é a sexta, 15.",
              "Depois da sexta vêm dois dias que não contam. O segundo dia útil é a segunda, 18.",
            ],
            explain:
              "Sexta 15, segunda 18, terça 19. Nesse tempo a escola precisa descobrir que dados saíram, de quem e o que já fez para conter. Por isso o registro cuidadoso de quem testa vale tanto: ele responde metade das perguntas.",
          },
        },
        {
          k: "texto",
          text: 'E se o servidor estiver em outro país? A Convenção sobre o Crime Cibernético, assinada em Budapeste em 2001, foi promulgada no Brasil pelo Decreto 11.491/2023. Os países que participam descrevem os mesmos crimes, podem mandar preservar dados com rapidez (art. 16) e mantêm um contato de plantão 24 horas por dia (art. 35). O texto tem uma linha que interessa a você: o art. 6 diz que ferramentas usadas em "testes autorizados" ou para proteger um sistema não são o alvo daquele crime. Lá também, a palavra que separa as duas situações é autorização.',
        },
        {
          k: "diagrama",
          caption: "Como o texto chegou até aqui.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "1996", text: "Lei 9.296: interceptação só com ordem judicial." },
              { label: "2012", text: "Lei 12.737: nasce o art. 154-A." },
              { label: "2014", text: "Marco Civil: sigilo e guarda de registros." },
              { label: "2018", text: "LGPD: regras para dados pessoais." },
              { label: "2021", text: "Lei 14.155: pena maior, sem exigir quebra de proteção." },
              { label: "2023", text: "Decreto 11.491: promulga a Convenção de Budapeste." },
              { label: "2026", text: "Lei 15.397: nova pena para interrupção de serviço." },
            ],
          },
        },
      ],
    },
    {
      id: "autorizacao-que-se-mostra",
      title: "Uma autorização que você consegue mostrar",
      covers: ["cs-etica-lei-e-autorizacao--autorizacao-de-verdade"],
      blocks: [
        {
          k: "texto",
          text: "A lei aceita autorização expressa ou tácita. Então por que insistir no papel? Porque discutir o que ficou subentendido é uma conversa cara, e ela só acontece quando algo deu errado. O papel responde antes. Ele cabe em uma página e cobre seis perguntas:",
        },
        {
          k: "lista",
          items: [
            "Quem autoriza, e de onde vem o poder dessa pessoa sobre o sistema.",
            "Quais alvos, por nome ou endereço exato, e quais vizinhos ficam de fora.",
            "De que dia a que dia, em que horário, em que fuso.",
            "O que pode e o que não pode: varrer portas, testar senha, derrubar, enganar gente.",
            "Para quem ligar às 3 da manhã se algo cair.",
            "Que dados você pode guardar, onde, e em que dia apaga.",
          ],
        },
        {
          k: "texto",
          text: "Volte à mensagem do primo. Ele é atendente. Pode gostar muito da ideia, mas não responde pelo site. Pedir o nome de quem responde não é desconfiança dele: é o que protege os dois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "buracos-no-termo",
            title: "Ache os buracos do termo",
            level: "pratica",
            prompt:
              "A Escola Maré mandou este termo. Três linhas parecem prontas e deixam você sem resposta no pior momento. Marque as três.",
            lang: "texto",
            code: "Autoriza: Helena Duarte, diretora, responsável pelo site da escola\nQuem testa: você, com o nome completo e o telefone\nAlvos: matricula.escolamare.example e outros servidores que aparecerem\nPeríodo: 9 a 13 de março de 2026, das 22h às 5h, horário de Brasília\nPermitido: varredura de portas e login com as duas contas criadas para o teste\nProibido: negação de serviço, mensagem falsa a funcionários e alteração de dados reais\nSe algo cair: avisar a equipe assim que possível\nDados: só o mínimo para provar a falha, em disco cifrado\nDescarte: quando não forem mais necessários",
            lines: [3, 7, 9],
            hints: [
              "Leia cada linha e pergunte: duas pessoas entenderiam exatamente a mesma coisa?",
              "Uma linha não tem fim, outra não tem nome nem telefone, e a última não tem data.",
            ],
            explain:
              '"Outros que aparecerem" pode incluir o servidor de outra empresa. "Avisar a equipe" não diz quem atende de madrugada. "Quando não forem mais necessários" nunca chega. O conserto é o mesmo nos três: trocar a boa intenção por um nome, um telefone e um dia.',
          },
        },
        {
          k: "texto",
          text: "O termo também precisa chegar à ferramenta. Scanners costumam ler os alvos de um arquivo, uma linha por alvo, e fazem exatamente o que está nele. Uma linha a mais e você testou quem não devia. Cuidado com a notação `/24`: `203.0.113.0/24` parece um endereço e são 256, do `203.0.113.0` ao `203.0.113.255`.",
        },
        {
          k: "tabela",
          caption: "Os comandos do próximo exercício",
          head: ["Comando", "O que faz"],
          rows: [
            ["`cat termo.txt`", "Mostra o conteúdo do arquivo"],
            ["`cp alvos.txt copia.txt`", "Copia o arquivo com outro nome"],
            ["`nano alvos.txt`", "Abre para editar. `Ctrl+O` e Enter gravam, `Ctrl+X` sai"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "so-o-que-foi-autorizado",
            title: "Só o que foi autorizado",
            level: "pratica",
            prompt:
              "Um colega preparou `alvos.txt`, o arquivo que o scanner vai ler. Compare com `termo.txt` e deixe a lista de acordo com o que a diretora assinou:\n- `alvos.txt` fica com os três alvos autorizados, um por linha, e nada mais.\n- Antes de mexer, guarde a lista que você recebeu em `alvos-recebidos.txt`, sem mudar nada nela.\nOs dois arquivos estão na sua pasta. Nenhum teste é feito: aqui você só prepara a lista.",
            setup: {
              files: {
                "/home/ana/termo.txt": TERMO_MARE,
                "/home/ana/alvos.txt": ALVOS_RECEBIDOS,
              },
            },
            goals: [
              {
                name: "Os três alvos autorizados estão em `alvos.txt`",
                hint: "Releia a linha `Alvos:` do termo. São um nome e dois endereços.",
                check:
                  "l=$(sed 's/[[:space:]]*$//' /home/ana/alvos.txt); for a in 203.0.113.10 203.0.113.11 matricula.escolamare.example; do printf '%s\\n' \"$l\" | grep -qxF \"$a\" || exit 1; done",
              },
              {
                name: "Nada fora do termo ficou na lista",
                hint: "Procure o que está na linha `Fora:` e a linha que vale por 256 endereços.",
                check:
                  "[ -s /home/ana/alvos.txt ] && ! sed 's/[[:space:]]*$//' /home/ana/alvos.txt | grep -v '^$' | grep -qvxE '203\\.0\\.113\\.1[01]|matricula\\.escolamare\\.example'",
              },
              {
                name: "A lista recebida está guardada, inteira, em `alvos-recebidos.txt`",
                hint: "Copie antes de editar. Se já editou, as seis linhas originais estão mais acima, na tela, se você usou o `cat`.",
                check:
                  "[ \"$(sed 's/[[:space:]]*$//' /home/ana/alvos-recebidos.txt | grep -v '^$' | sort)\" = \"$(printf '%s\\n' 203.0.113.10 203.0.113.11 203.0.113.12 203.0.113.0/24 matricula.escolamare.example boleto.escolamare.example | sort)\" ]",
              },
            ],
            solution: [
              "cat termo.txt",
              "cp alvos.txt alvos-recebidos.txt",
              "printf '203.0.113.10\\n203.0.113.11\\nmatricula.escolamare.example\\n' > alvos.txt",
              "cat alvos.txt",
            ],
            hints: [
              "Comece com `cat termo.txt` e `cat alvos.txt` e compare linha por linha.",
              "Três linhas de `alvos.txt` precisam sair: o backup, a cobrança e a faixa `/24`.",
              "`cp alvos.txt alvos-recebidos.txt`, depois `nano alvos.txt`. No `nano`, `Ctrl+K` apaga a linha inteira.",
            ],
            explain:
              "A faixa `/24` era a pior linha: ela traz de volta, escondidos, o backup e 253 endereços que ninguém citou. A cópia da lista recebida vai para o diário. Se um dia perguntarem por que aquele endereço não foi testado, você mostra o que recebeu, o que o termo dizia e o que rodou.",
          },
        },
      ],
    },
    {
      id: "terceiros-no-caminho",
      title: "Quem mais é dono do caminho",
      covers: ["cs-etica-lei-e-autorizacao--terceiros-e-nuvem"],
      blocks: [
        {
          k: "texto",
          text: "O site é da escola. A máquina onde ele roda, quase nunca. Entre você e a página há empresas que não assinaram nada, e a diretora não pode autorizar em nome delas.",
        },
        {
          k: "diagrama",
          caption: "A assinatura da cliente alcança só o que é dela.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "voce", label: "Você", hint: "com o termo" },
              { id: "site", label: "Site da escola", hint: "a diretora autoriza", accent: true },
              { id: "host", label: "Hospedagem", hint: "política própria" },
              { id: "cobranca", label: "Cobrança", hint: "outra empresa" },
            ],
            edges: [
              { from: "voce", to: "site", label: "permitido" },
              { from: "site", to: "host", label: "roda em" },
              { from: "site", to: "cobranca", label: "chama" },
            ],
          },
        },
        {
          k: "texto",
          text: "Provedor de nuvem publica a própria regra. A da AWS, consultada em dezembro de 2026, deixa o cliente testar os próprios recursos numa lista de serviços, como EC2 e RDS, sem pedir antes. Ela proíbe negação de serviço, mesmo simulada, e pede formulário com duas semanas de antecedência para exercícios como phishing simulado. Outro provedor tem outra regra, e a mesma página pode mudar amanhã: leia no dia, e guarde a data da leitura no diário.",
        },
        {
          k: "texto",
          text: "Programa de bug bounty funciona de um jeito parecido. A página do programa é a autorização, com alvos, técnicas proibidas e forma de relatar. Alvo fora da lista está fora, mesmo que seja da mesma empresa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quarenta-sites-no-endereco",
            title: "Quarenta sites no mesmo endereço",
            level: "pratica",
            prompt:
              "A diretora assinou o termo para o site da escola. Você descobre que ele está numa hospedagem compartilhada: o mesmo endereço IP atende outros quarenta sites. O plano previa varrer as portas desse endereço. O que você faz?",
            options: [
              {
                text: "Varro o endereço: o site da escola está nele, e o termo cobre o site da escola",
                correct: false,
                feedback:
                  "O termo cobre o site. O endereço é da hospedagem e serve a quarenta clientes que nunca ouviram falar do teste.",
              },
              {
                text: "Varro devagar e de madrugada, para os outros sites não sentirem",
                correct: false,
                feedback:
                  "Fazer com cuidado diminui o estrago e não cria autorização. O dono da máquina continua sem ter sido consultado.",
              },
              {
                text: "Testo só a aplicação da escola e consulto a hospedagem sobre o endereço",
                correct: true,
                feedback:
                  "A aplicação está no termo. A máquina depende da política da hospedagem, e a resposta dela por escrito vai junto do termo.",
              },
              {
                text: "Desisto: site em hospedagem compartilhada não pode ser testado",
                correct: false,
                feedback:
                  "Pode, dentro do que é da escola: páginas, login, formulários. Só a máquina e os vizinhos ficam de fora.",
              },
            ],
            hints: [
              "Separe duas coisas: a aplicação e a máquina onde ela roda. Quem responde por cada uma?",
              "Horário e velocidade mudam o risco, não a permissão.",
            ],
            explain:
              "Era isso que tinha acontecido com o site da cooperativa: a varredura bateu na máquina da hospedagem, que protegeu todos os clientes de uma vez. Pergunte onde o alvo mora antes de escrever a primeira linha do termo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "pode-comecar-hoje",
            title: "O que dá para começar hoje?",
            level: "pratica",
            prompt:
              "Sua lista de pedidos desta terça. Marque só os que você pode começar hoje, com o que está escrito. Os outros precisam de alguma coisa antes.",
            lang: "texto",
            code: "Máquina de treino que você ligou na sua conta do TryHackMe\nWi-Fi do vizinho, que no elevador disse que tudo bem\nDuas máquinas virtuais suas, em rede interna, no seu computador\nServidor de uma loja com bug bounty, que não aparece na lista de alvos do programa\nPainel sem senha que surgiu numa busca\nSite de matrícula da escola: termo assinado, dentro do período\nBlog da escola: termo assinado, período encerrado ontem",
            lines: [1, 3, 6],
            hints: [
              "Para cada linha, responda: quem autorizou, esse alvo está escrito, e hoje está dentro do prazo?",
              "Uma máquina é sua, outra é emprestada para isso pela plataforma, e uma tem papel válido hoje.",
            ],
            explain:
              "O vizinho pode autorizar a rede dele: falta escrever o que ele aceitou, e quem mais usa. A loja ficou fora da lista, o painel é de alguém que você não conhece, e o blog precisa de uma renovação de uma linha. Só três pedidos estavam prontos, e nenhum dependia da ferramenta que você ia usar.",
          },
        },
      ],
    },
    {
      id: "falha-sem-querer",
      title: "Você achou uma falha sem querer",
      covers: ["cs-etica-lei-e-autorizacao--achei-uma-falha-e-agora"],
      blocks: [
        {
          k: "texto",
          text: "Acontece com quem usa a internet prestando atenção. Você digita um número errado no endereço e aparece o cadastro de outra pessoa. A vontade é testar mais dois ou três, para ter certeza. É nesse segundo clique que uma descoberta vira investigação sem autorização.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Pare. Feche a página. Não teste outro número para confirmar.",
            "Não copie os dados de ninguém. O relato não precisa deles.",
            "Anote o mínimo: data, hora com fuso, endereço da página e o que apareceu, sem nome de pessoa.",
            "Procure o canal oficial. Muitos sites publicam `/.well-known/security.txt`, um arquivo com o contato de segurança. Sem ele, use a página de contato ou os contatos do domínio na consulta `whois`.",
            "Escreva em tom neutro, diga que parou e pergunte se precisam de algo mais. Não cobre nem dê prazo com ameaça.",
          ],
        },
        {
          k: "texto",
          text: "Se ninguém atender, o CERT.br orienta escrever aos contatos da rede ou do domínio com `cert@cert.br` em cópia. As recomendações dele valem para qualquer relato: data, hora e fuso, evidência completa, dados pessoais removidos e nenhuma acusação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "relate-sem-explorar",
            title: "Relate sem explorar",
            level: "pratica",
            prompt:
              "Em 12 de maio, às 21h40 de Brasília, você renovava um livro em `biblioteca.example/emprestimo?id=1182`. Digitou 1183 por engano e apareceu o empréstimo de Lúcia Prado, com o endereço dela na rua das Acácias. Você fechou a página. Escreva a mensagem para o contato de segurança, em até 900 caracteres:\n- onde foi e o que você mudou no endereço para aquilo aparecer;\n- quando foi, com data, hora e fuso;\n- que você parou ali e não guardou os dados;\n- o que você pede ou oferece como próximo passo;\n- nada que identifique a leitora, nenhuma cobrança e nenhuma ameaça.",
            starter:
              "Achei uma falha gravíssima no site de vocês, vi os dados da Lúcia Prado. Quero saber quanto pagam por isso.",
            rules: [
              {
                name: "Diz onde foi e o que mudou no endereço",
                must: [
                  "empr[ée]stimo",
                  "\\bid\\b|1183|1182|n[úu]mero",
                  "troc|mud|alter|digit|edit|substitu|erre|engan|errad|em vez de|no lugar|abr|acess|coloc|pus|us(?:ei|ar)",
                ],
                fix: "Quem recebe precisa repetir o que você viu: qual página e que pedaço do endereço mudou.",
              },
              {
                name: "Diz quando, com data, hora e fuso",
                must: [
                  "\\b12\\s*(?:de\\s+maio|[/.-]\\s*(?:0?5|maio))|\\b0?5-12\\b|doze de maio",
                  "21\\s*(?:h|:|horas)\\s*(?:e\\s*)?40|9\\s*(?:h|:)\\s*40 da noite",
                  "bras[íi]lia|\\butc\\b|\\bgmt\\b|-\\s?0?3(?::?00)?\\b|\\bfuso\\b|\\bbrt\\b",
                ],
                fix: "Com data, hora e fuso, a equipe acha o seu acesso no registro do servidor em minutos.",
              },
              {
                name: "Diz que parou",
                must: [
                  "\\bparei\\b|fechei|interrompi|encerrei|sa[íi] (?:da|do|de|dali|na)|(?:n[ãa]o|nem)\\s+(?:\\p{L}+\\s+){0,2}(?:abri|testei|tentei|explorei|naveguei|acessei|repeti|continuei|fui|insisti|troquei|mexi|segui|avancei|visitei|consultei|vi)|sem (?:abrir|testar|tentar|explorar|repetir|continuar|insistir|acessar|consultar)",
                ],
                fix: "Conte o que você deixou de fazer depois de perceber. Essa frase muda o tom da conversa inteira.",
              },
              {
                name: "Diz que não guardou os dados",
                must: [
                  "(?:n[ãa]o|nem|sem|nenhum|nenhuma|nada)[^.\\n]{0,60}(?:copi|guard|salv|baix|\\bprints?\\b|captur|registr|anot|arquiv|compartilh|repass|divulg|fotograf)|(?:copi|guard|salv|baix|captur|anot|compartilh)\\p{L}*[^.\\n]{0,20}(?:nada|nenhum)|apaguei",
                ],
                fix: "Falta dizer o que você fez com os dados que apareceram na tela.",
              },
              {
                name: "Propõe um próximo passo",
                must: [
                  "avis|confirm|respon|retorn|contato|encaminh|disposi[çc]|\\bpodem\\b|\\bpoderiam\\b|\\bpeço\\b|\\bpe[çc]o\\b|posso|\\bfico\\b|ajud|precis|recebe|corrig|corrij|investig|verific",
                ],
                fix: "Termine com uma frase que peça ou ofereça algo: confirmar o recebimento, tirar uma dúvida, avisar quando corrigir.",
              },
              {
                name: "Não identifica a leitora",
                mustNot: ["l[úu]cia|\\bprado\\b|ac[áa]cias"],
                fix: "A equipe acha o registro pelo número. Nome e rua no e-mail espalham o dado que você queria proteger.",
              },
              {
                name: "Não cobra nem ameaça",
                mustNot: [
                  "(?<!(?:n[ãa]o|nem|sem)\\s[^.\\n]{0,40})(?:recompensa|pagamento|\\bpagam\\b|\\bpix\\b|\\bcobro\\b|dinheiro)",
                  "(?<!(?:n[ãa]o|nem|sem)\\s[^.\\n]{0,30})(?:vou|irei|pretendo)\\s+(?:publicar|divulgar|postar|expor|contar (?:à|a|para a) imprensa|denunciar|processar)",
                  "(?:\\bse\\b|\\bcaso\\b)[^.\\n]{0,50}(?:n[ãa]o)[^.\\n]{0,60}(?<!n[ãa]o )(?:\\bpublico\\b|\\bdivulgo\\b|\\bposto (?:tudo|isso|em|n[ao])|\\bexponho\\b|\\bdenuncio\\b|imprensa)",
                ],
                fix: "Tire a cobrança ou o prazo com ameaça. Eles transformam um aviso em pressão, e podem virar problema para você.",
              },
              {
                name: "Cabe em 900 caracteres",
                maxChars: 900,
                fix: "Passou de 900 caracteres. Fique com onde, quando, o que você fez e o que pede.",
              },
            ],
            model:
              "Olá. Uso o site da biblioteca e quero avisar sobre uma falha.\nEm 12 de maio, às 21h40 (horário de Brasília), eu renovava um livro em biblioteca.example/emprestimo?id=1182. Digitei 1183 por engano e a página mostrou o empréstimo de outra pessoa, com nome e endereço.\nFechei a página na hora. Não tentei outros números e não copiei nem guardei os dados.\nPodem confirmar que receberam? Fico à disposição para tirar dúvidas sobre o que vi.",
            hints: [
              "Uma frase para cada item da lista já resolve. Comece por onde e quando.",
              "No lugar do nome, escreva o que apareceu: o empréstimo de outra pessoa, com nome e endereço.",
              "Para fechar: podem confirmar que receberam?",
            ],
            explain:
              "Quem lê essa mensagem tem o que precisa para achar o defeito e nenhum motivo para se defender de você. O defeito tem nome: o site confere se você está logado e esquece de conferir se aquele empréstimo é seu. Você vai estudá-lo a fundo no nível de web. A plataforma confere a estrutura da mensagem; o tom, releia em voz alta.",
          },
        },
        {
          k: "texto",
          text: "Agora passe para o outro lado do balcão. Se alguém achar uma falha num site seu, essa pessoa sabe a quem escrever? O formato do `security.txt` está na RFC 9116, e dois campos são obrigatórios: `Contact`, com um endereço que comece por `mailto:`, `tel:` ou `https://`, e `Expires`, a data em que o arquivo perde a validade, de preferência a menos de um ano. Publicar o arquivo não autoriza ninguém a testar. Ele só diz onde bater.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "/.well-known/security.txt",
          code: "Contact: mailto:seguranca@coral.example\nExpires: 2026-12-01T00:00:00Z\nPreferred-Languages: pt, en",
          notes: [
            {
              from: 1,
              text: "Pode repetir, em ordem de preferência. Sem o `mailto:`, o campo está fora do formato.",
            },
            {
              from: 2,
              text: "Data, a letra `T`, hora e fuso. O `Z` quer dizer UTC. Aparece uma vez só.",
            },
            { from: 3, text: "Opcional: em que línguas você aceita o relato." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "abra-o-seu-canal",
            title: "Abra o seu canal",
            level: "pratica",
            prompt:
              "Esta máquina é sua e serve o site de um clube de xadrez a partir de `/var/www/html`. Hoje, quem acha um problema não sabe a quem escrever. Publique o `security.txt`:\n- ele responde em `localhost/.well-known/security.txt`;\n- o contato é `seguranca@xadrez.example`;\n- a validade é uma data futura, a menos de um ano. Nesta máquina hoje é 10 de março de 2026;\n- a página inicial continua no ar.\nA pasta é do root, então os comandos levam `sudo`: `sudo mkdir -p PASTA` cria e `sudo nano ARQUIVO` edita. Confira com `curl localhost/.well-known/security.txt`.",
            setup: {
              services: [{ name: "nginx", active: true, enabled: true }],
              files: { "/var/www/html/index.html": "<h1>Clube de Xadrez da Praça</h1>\n" },
            },
            goals: [
              {
                name: "O arquivo responde no endereço combinado",
                hint: "A pasta se chama `.well-known`, com o ponto na frente, dentro de `/var/www/html`.",
                check: "curl -fs localhost/.well-known/security.txt | grep -q .",
              },
              {
                name: "O contato está no formato da RFC",
                hint: "O endereço de e-mail precisa começar com `mailto:`.",
                check:
                  "curl -fs localhost/.well-known/security.txt | tr -d '\\r' | grep -Eiq '^Contact: *mailto:seguranca@xadrez\\.example *$'",
              },
              {
                name: "A validade é uma data futura, a menos de um ano",
                hint: "Uma linha `Expires:` só, no formato `2026-12-01T00:00:00Z`.",
                check:
                  'e=$(curl -fs localhost/.well-known/security.txt | tr -d \'\\r\' | sed -nE \'s/^[Ee]xpires: *//p\'); printf \'%s\\n\' "$e" | grep -Eqx \'[0-9]{4}-[0-9]{2}-[0-9]{2}[Tt][0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?([Zz]|[+-][0-9]{2}:[0-9]{2}) *\' && [ "$(printf \'%s\\n\' "$e" | wc -l)" = 1 ] && t=$(date -d "$e" +%s) && [ "$t" -gt "$(date +%s)" ] && [ "$t" -lt "$(date -d \'1 year\' +%s)" ]',
              },
              {
                name: "A página inicial continua no ar",
                hint: "O `index.html` precisa continuar em `/var/www/html`, com o conteúdo dele.",
                check: "curl -fs localhost/ | grep -q 'Clube de Xadrez'",
              },
            ],
            solution: [
              "sudo mkdir -p /var/www/html/.well-known",
              "printf 'Contact: mailto:seguranca@xadrez.example\\nExpires: 2026-12-01T00:00:00Z\\n' | sudo tee /var/www/html/.well-known/security.txt",
              "curl localhost/.well-known/security.txt",
            ],
            hints: [
              "São dois passos: criar a pasta `.well-known` e escrever duas linhas num arquivo dentro dela.",
              "`sudo mkdir -p /var/www/html/.well-known` e depois `sudo nano /var/www/html/.well-known/security.txt`.",
              "As duas linhas: `Contact: mailto:seguranca@xadrez.example` e `Expires: 2026-12-01T00:00:00Z`.",
            ],
            explain:
              "A data de validade existe para o arquivo não apodrecer: um contato de três anos atrás manda o relato para uma caixa que ninguém lê. Ponha a renovação no calendário. Num site de verdade a RFC pede que ele seja servido por `https`.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "termo-de-uma-pagina",
    title: "A autorização que faltou na sexta",
    level: "desafio",
    prompt:
      'Você pediu ao primo para falar com quem responde pelo site. A conversa rendeu isto:\n- Rafael, atendente: "pode testar tudo, eu me responsabilizo".\n- Marta Reis, diretora da cooperativa: "Eu respondo pelo site. Teste a loja, `loja.rotasul.example`, e a API em `203.0.113.10`. O `pagamento.rotasul.example` é de outra empresa."\n- Marta: "De 4 a 8 de maio, das 22h às 5h. De dia os motoristas usam. Não derrube nada e não mande e-mail falso para o pessoal."\n- Marta: "Se cair, ligue para o Caio, no ramal 204."\nEscreva o termo com oito itens, cada um começando pelo rótulo: `Autoriza:`, `Alvos:`, `Fora:`, `Período:`, `Permitido:`, `Proibido:`, `Contato:` e `Dados:`. Dois itens a conversa não respondeu, e a proposta é sua:\n- `Permitido:` as técnicas que você pretende usar, pelo nome.\n- `Dados:` o que você guarda como prova e em que dia, ou depois de quantos dias, apaga.',
    starter:
      "Autoriza: Rafael\nAlvos: o site e o que mais aparecer\nFora:\nPeríodo: em maio\nPermitido: tudo\nProibido:\nContato:\nDados:",
    rules: [
      {
        name: "Autoriza: quem tem poder sobre o site, com o cargo",
        must: [no("autoriza", "marta"), no("autoriza", "diretora|respond|respons[áa]vel")],
        fix: "Quem disse que responde pelo site? Ponha o nome e o que dá esse poder a ela.",
      },
      {
        name: "Alvos: só os dois que ela citou",
        must: [no("alvos?", "loja\\.rotasul\\.example"), no("alvos?", "203\\.0\\.113\\.10(?!\\d)")],
        mustNot: [
          no("alvos?", "(?<!(?:n[ãa]o|sem|exceto|menos|fora|nem)[^\\n]{0,50})pagamento\\.rotasul"),
          no(
            "alvos?",
            "outros? (?:que|servidor|alvo|sistema)|que mais aparecer|\\betc\\b|entre outros|tudo que|203\\.0\\.113\\.0/|/24",
          ),
        ],
        fix: "Copie o nome da loja e o endereço da API, exatos. Nada de lista aberta nem do sistema da outra empresa.",
      },
      {
        name: "Fora: o que é de outra empresa",
        must: [no("fora", "pagamento")],
        fix: "Um dos endereços da conversa não é da cooperativa. Ele entra aqui, pelo nome.",
      },
      {
        name: "Período: os dias e o horário",
        must: [
          no("per[ií]odo", "\\b0?4\\b|quatro"),
          no("per[ií]odo", "\\b0?8\\b|oito"),
          no("per[ií]odo", "maio|\\b0?5\\s*/\\s*(?:20)?2\\d|/\\s*0?5\\b|-0?5-"),
          no("per[ií]odo", "\\b22(?!\\d)|vinte e duas|dez da noite"),
          no("per[ií]odo", "\\b0?5\\s*(?:h|:|da manh|da madrugada|horas)|cinco"),
        ],
        fix: "Precisa do primeiro dia, do último dia e das duas horas. Fora disso, a autorização não vale.",
      },
      {
        name: "Permitido: técnicas pelo nome",
        must: [
          no(
            "permitido",
            "varr|scan|escane|portas|login|senha|formul[áa]ri|inje[çc]|autentica|sess[ãa]o|cabe[çc]alho|vers[ãa]o|vers[õo]es|leitura|revis[ãa]o|navega|enumera|mapea|an[áa]lise|contas? de teste|permiss|acesso|\\bapi\\b|requisi|configura|testes? d[eoa]",
          ),
        ],
        mustNot: [
          no(
            "permitido",
            "\\btudo\\b|qualquer (?:coisa|t[ée]cnica|teste|ferramenta|m[ée]todo)|todas as t[ée]cnicas|o que for (?:preciso|necess)",
          ),
        ],
        fix: "Diga o que você vai fazer, pelo nome: varredura de portas, teste de login com conta própria, leitura de cabeçalhos.",
      },
      {
        name: "Proibido: as duas coisas que ela não quer",
        must: [
          no(
            "proibido",
            "nega[çc][ãa]o de servi|\\bddos\\b|\\bdos\\b(?=\\s*(?:[,.;:)(]|e\\b|ou\\b|$))|derrub|sobrecarg|\\bdo ar\\b|\\bca(?:ir|ia)\\b|indispon|parar o|interromp|queda|carga",
          ),
          no(
            "proibido",
            "e-?mails?|phishing|engenharia social|mensage(?:m|ns) falsas?|enganar|se passar|fingir",
          ),
        ],
        fix: "A diretora fez dois pedidos com a palavra não. Os dois entram aqui.",
      },
      {
        name: "Contato: a pessoa e o ramal",
        must: [no("contato", "caio"), no("contato", "204")],
        fix: "De madrugada você precisa de um nome e de um número.",
      },
      {
        name: "Dados: o que guarda e quando apaga",
        must: [
          no(
            "dados",
            "print|captura|tela|\\blogs?\\b|registro|m[íi]nimo|prova|evid[êe]ncia|nenhum|resposta|s[óo] |apenas|somente|sem dado|relat[óo]rio|anota",
          ),
          no("dados", "apag|descart|exclu|destru|elimin|delet|remov"),
          no(
            "dados",
            "\\d|\\b(?:um|dois|duas|tr[êe]s|cinco|sete|dez|quinze|trinta|sessenta|noventa) (?:dias?|semanas?|m[êe]s|meses)|no mesmo dia|dia seguinte",
          ),
        ],
        fix: "Diga o que fica guardado como prova e um prazo que se conte: um dia do calendário ou um número de dias.",
      },
    ],
    model:
      "Autoriza: Marta Reis, diretora da cooperativa Rota Sul, que responde pelo site e pela API.\nAlvos: loja.rotasul.example e a API em 203.0.113.10.\nFora: pagamento.rotasul.example, que é de outra empresa, e a máquina da hospedagem até ela responder por escrito.\nPeríodo: de 4 a 8 de maio de 2026, das 22h às 5h, horário de Brasília.\nPermitido: varredura de portas nos dois alvos, leitura de cabeçalhos e versões, teste de login com duas contas criadas para isso.\nProibido: negação de serviço, e-mail falso aos funcionários, alteração de dados reais e captura de tráfego de clientes.\nContato: Caio, ramal 204, na hora em que algo cair ou se aparecer um achado grave.\nDados: só prints sem dado pessoal, em disco cifrado, apagados 30 dias depois da entrega do relatório.",
    hints: [
      "Comece pelo que está na conversa: seis dos oito itens têm a resposta ali. Cuidado com quem disse o quê.",
      "O Rafael não entra em Autoriza. O pagamento não entra em Alvos.",
      "Para Dados, complete: guardo só ... , e apago ... dias depois do relatório.",
    ],
    explain:
      "Compare com a mensagem de sexta. Na segunda-feira, a diretora abriria esta página e saberia quem, o quê, quando e a quem ligar. A plataforma confere se os oito itens estão completos, não se o termo resiste a uma disputa: para um cliente de verdade, um advogado lê antes da assinatura. Escreva também um para o seu próprio laboratório, com o seu nome nos dois lados. Você vai usá-lo no tópico do laboratório isolado.",
  },
  recap: [
    "O art. 154-A não pede prejuízo nem quebra de senha. A palavra que muda tudo é autorização.",
    "Interceptar, derrubar serviço, enganar gente e distribuir ferramenta com intuito de invasão têm normas próprias.",
    "Autorização que se mostra tem dono, alvos exatos, prazo, técnicas, contato e destino dos dados.",
    "A assinatura da cliente não alcança a hospedagem, a nuvem nem o sistema de outra empresa.",
    "Achou sem querer: pare, não copie, anote o mínimo com fuso e escreva ao canal oficial.",
    "Esta aula mostra o texto da lei. Caso concreto se leva a um advogado.",
  ],
};
