import type { Lesson } from "@/domain/lesson";

const LISTAGEM = `<html>
<head><title>Index of /fotos/</title></head>
<body>
<h1>Index of /fotos/</h1><hr><pre><a href="../">../</a>
<a href="bolo.txt">bolo.txt</a>
<a href="rascunho.txt">rascunho.txt</a>
</pre><hr></body>
</html>`;

const LEITURA = `127.0.0.1 22:
127.0.0.1 9000:
192.168.56.77 80:
cofre.lab.example 80:
`;

const ROTULOS = "objetivo|passos?|erros?|conclus[ãa]o";
/** Procura `o` no item que começa com `rotulo:`, até o próximo rótulo. Aceita item em várias linhas. */
const no = (rotulo: string, o: string) =>
  `^[\\W\\d_]{0,8}(?:${rotulo})[\\s*]*:(?:(?!\\n[\\W\\d_]{0,8}(?:${ROTULOS})[\\s*]*:)[\\s\\S])*?(?:${o})`;

const COMANDOS = [
  "nc -zv 127\\.0\\.0\\.1 8080",
  "systemctl is-active receitas",
  "cat /srv/receitas/app\\.conf",
  "curl (?:-\\S+ )?(?:http://)?localhost:8081",
];
/** Dois comandos diferentes em qualquer ordem. A espiada parte só do começo do texto. */
const DOIS_COMANDOS = `(?<![\\s\\S])(?:${COMANDOS.flatMap((a, i) =>
  COMANDOS.slice(i + 1).map((b) => `(?=[\\s\\S]*${a})(?=[\\s\\S]*${b})`),
).join("|")})`;

export const lesson: Lesson = {
  topicId: "cs-como-estudar-seguranca",
  opening:
    "Você digitou o mesmo comando do vídeo. Lá apareceu `open`. Aqui apareceu `filtered`, e o vídeo seguiu em frente. Você volta dez segundos, confere cada letra, reinstala a ferramenta. Está tudo digitado certo. A resposta diz o que aconteceu, e ninguém ensinou você a ler.",
  goal: "No fim você lê a resposta de uma conexão antes de trocar de ferramenta, percorre uma falha simples da reprodução ao rastro no log e anota de um jeito que outra pessoa consegue repetir.",
  chapters: [
    {
      id: "leia-a-resposta",
      title: "Leia a resposta antes de trocar de ferramenta",
      covers: ["cs-como-estudar-seguranca--base-antes-de-ferramenta"],
      blocks: [
        {
          k: "texto",
          text: "Um computador na rede atende em portas numeradas, uma para cada serviço. Quando você tenta se conectar a uma delas, quase sempre acontece uma de quatro coisas. O programa `nc` mostra todas sem enfeite: `-z` quer dizer só testar a conexão, `-v` pede para ele contar o que viu e `-w 2` desiste depois de 2 segundos.",
        },
        {
          k: "terminal",
          title: "Quatro tentativas, quatro respostas",
          lines: [
            { cmd: "nc -zv 127.0.0.1 22" },
            { out: "Connection to 127.0.0.1 22 port [tcp/ssh] succeeded!" },
            { cmd: "nc -zv 127.0.0.1 9000" },
            { out: "nc: connect to 127.0.0.1 port 9000 (tcp) failed: Connection refused" },
            { cmd: "nc -zv -w 2 192.168.56.77 80" },
            {
              out: "nc: connect to 192.168.56.77 port 80 (tcp) timed out: Operation now in progress",
            },
            { cmd: "nc -zv servidor-que-nao-existe.example 80" },
            {
              out: 'nc: getaddrinfo for host "servidor-que-nao-existe.example" port 80: Name or service not known',
            },
          ],
        },
        {
          k: "tabela",
          caption: "O que cada resposta conta",
          head: ["Resposta", "O que aconteceu", "A próxima pergunta"],
          rows: [
            ["`succeeded`", "Um programa atendeu", "Que programa é, e em que versão?"],
            [
              "`Connection refused`",
              "A máquina respondeu que ninguém atende ali",
              "O serviço está parado, ou em outra porta?",
            ],
            [
              "`timed out`",
              "Silêncio. A máquina está desligada, ou um filtro engoliu o pedido",
              "Ela responde em outra porta? Existe um firewall no caminho?",
            ],
            [
              "`Name or service not known`",
              "A tentativa nem começou: o nome não virou endereço",
              "Digitei certo? Que DNS estou usando?",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Uma quinta resposta, comum em casa",
          text: "Se a máquina está desligada e fica na mesma rede que você, o sistema procura por ela, não acha e responde `No route to host`. Isso leva uns 3 segundos. Com `-w 2` o `nc` desiste antes e mostra `timed out`. Na dúvida, repita com `-w 5` e veja qual das duas aparece.",
        },
        {
          k: "texto",
          text: "Agora o `filtered` do vídeo faz sentido. O Nmap usa essa palavra quando um filtro impede que o teste chegue à porta, e ele não consegue dizer se ela está aberta. Costuma ser a terceira linha da tabela, dita por outra ferramenta. Quem aprendeu as quatro respostas lê qualquer scanner. Quem decorou o comando só sabe o caso do vídeo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quatro-respostas",
            title: "Quatro alvos seus, quatro respostas",
            level: "aquecimento",
            prompt:
              "Os quatro alvos são do seu laboratório. Teste cada um com `nc -zv -w 2 ENDEREÇO PORTA` e complete o arquivo `leitura.txt`, que já traz uma linha por alvo. Depois dos dois-pontos, escreva uma destas palavras:\n- `aberta`: um programa atendeu;\n- `recusada`: a máquina respondeu que ninguém atende;\n- `silencio`: o tempo acabou sem resposta;\n- `nome`: o nome não virou endereço.\nPara editar, `nano leitura.txt`. `Ctrl+O` e Enter gravam, `Ctrl+X` sai.",
            setup: {
              files: { "/home/ana/leitura.txt": LEITURA },
              services: [{ name: "receitas", active: true, enabled: true }],
              ports: [{ proto: "tcp", port: 9000, process: "receitas", pid: 2300 }],
            },
            goals: [
              {
                name: "`127.0.0.1 22` está lido",
                hint: "`nc -zv 127.0.0.1 22` termina com que palavra?",
                check: "grep -Eiqx '127\\.0\\.0\\.1 22: *`?aberta`?\\.? *' /home/ana/leitura.txt",
              },
              {
                name: "`127.0.0.1 9000` está lido",
                hint: "Não copie do exemplo da aula: nesta máquina a resposta da 9000 pode ser outra.",
                check: "grep -Eiqx '127\\.0\\.0\\.1 9000: *`?aberta`?\\.? *' /home/ana/leitura.txt",
              },
              {
                name: "`192.168.56.77 80` está lido",
                hint: "O comando demorou os 2 segundos inteiros? Isso já é a resposta.",
                check:
                  "grep -Eiqx '192\\.168\\.56\\.77 80: *`?sil[eêÊ]ncio`?\\.? *' /home/ana/leitura.txt",
              },
              {
                name: "`cofre.lab.example 80` está lido",
                hint: "A mensagem fala em `host` e em `not known`. A conexão chegou a ser tentada?",
                check:
                  "grep -Eiqx 'cofre\\.lab\\.example 80: *`?nome`?\\.? *' /home/ana/leitura.txt",
              },
            ],
            solution: [
              "nc -zv -w 2 127.0.0.1 22",
              "nc -zv -w 2 127.0.0.1 9000",
              "nc -zv -w 2 192.168.56.77 80",
              "nc -zv -w 2 cofre.lab.example 80",
              "printf '127.0.0.1 22: aberta\\n127.0.0.1 9000: aberta\\n192.168.56.77 80: silencio\\ncofre.lab.example 80: nome\\n' > leitura.txt",
            ],
            hints: [
              "Rode os quatro testes antes de abrir o arquivo e deixe as respostas na tela.",
              "Procure uma palavra em cada resposta: `succeeded`, `refused`, `timed out` ou `not known`.",
              "Duas portas atendem nesta máquina, uma máquina não responde e um nome não existe.",
            ],
            explain:
              "Se você escreveu `recusada` na 9000, copiou da aula em vez de ler a tela, e é exatamente esse o hábito a perder. No exemplo ninguém atendia na 9000; nesta máquina, o serviço `receitas` atende. A mesma porta, em outro lugar ou em outra hora, dá outra resposta.",
          },
        },
        {
          k: "texto",
          text: "É por isso que os níveis 1 e 2 deste roadmap são rede, sistema, programação e web. Cada um explica uma família de respostas. A ferramenta entra depois, e aí você a aprende em uma tarde.",
        },
      ],
    },
    {
      id: "cinco-voltas",
      title: "Um assunto só acaba na quinta volta",
      covers: ["cs-como-estudar-seguranca--ciclo-entender-quebrar-corrigir"],
      blocks: [
        {
          k: "texto",
          text: "Repetir um ataque prova que ele funciona. Não prova que você sabe por quê. O estudo que fica passa pelas cinco voltas, sempre num laboratório seu:",
        },
        {
          k: "diagrama",
          caption: "Pular uma volta deixa um buraco que só aparece no trabalho.",
          diagram: {
            type: "ciclo",
            steps: [
              { label: "Entender", text: "Como isso deveria funcionar?" },
              { label: "Reproduzir", text: "Ver a falha acontecer e guardar a prova." },
              { label: "Corrigir", text: "Mexer na causa, e não no sintoma." },
              { label: "Provar", text: "Repetir a mesma tentativa e ver falhar." },
              { label: "Achar o rastro", text: "Que linha do log contaria isso ao defensor?" },
            ],
          },
        },
        {
          k: "texto",
          text: "Um exemplo pequeno. O site de receitas do laboratório tem uma pasta `/fotos/` sem página inicial. O servidor `nginx` foi configurado com `autoindex on`, que nesse caso mostra a lista de arquivos. No meio da lista há um rascunho que ninguém deveria ver. A listagem abaixo está resumida: um `nginx` instalado mostra também a data e o tamanho de cada arquivo.",
        },
        {
          k: "terminal",
          title: "Reproduzir, corrigir e repetir",
          lines: [
            { cmd: "curl -s localhost/fotos/" },
            { out: LISTAGEM },
            {
              cmd: "sudo sed -i 's/autoindex on/autoindex off/' /etc/nginx/sites-available/default",
            },
            { cmd: "sudo systemctl reload nginx" },
            { cmd: "curl -s -o /dev/null -w '%{http_code}\\n' localhost/fotos/" },
            { out: "403" },
          ],
        },
        {
          k: "texto",
          text: "O `sed` trocou uma palavra na configuração, o `reload` fez o servidor ler de novo, e o último `curl` mostra só o número da resposta: 200 é entregue, 403 é proibido, 404 é não existe. Saiu 403. Parece resolvido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-correcao-segurou",
            title: "A correção segurou?",
            level: "pratica",
            prompt:
              "O objetivo era ninguém de fora ver `rascunho.txt`. A pasta agora responde 403. O que prova que o rascunho está protegido?",
            options: [
              {
                text: "A pasta responder 403: se ela está fechada, o que está dentro também está",
                correct: false,
                feedback:
                  "O 403 vale para a lista. Quem já viu o nome do arquivo não precisa mais dela.",
              },
              {
                text: "O comando `sudo nginx -t` dizer que a configuração está certa",
                correct: false,
                feedback:
                  "Ele confere se o arquivo de configuração está bem escrito. Uma configuração bem escrita também pode expor um arquivo.",
              },
              {
                text: "Pedir `localhost/fotos/rascunho.txt` de novo e ler o código da resposta",
                correct: true,
                feedback:
                  "É a única opção que tenta o que você queria impedir. Nesta configuração sai 200: o rascunho ainda abre pelo nome.",
              },
              {
                text: "Abrir a página inicial e conferir que não existe link para o rascunho",
                correct: false,
                feedback:
                  "Falta de link esconde de quem navega. Quem tem o endereço, ou chuta um nome comum, chega do mesmo jeito.",
              },
            ],
            hints: [
              "Volte ao objetivo: era esconder a lista ou proteger o arquivo?",
              "O teste que prova é a mesma tentativa que você queria barrar.",
            ],
            explain:
              "Rode e você vê 200. O conserto tratou a lista, e a causa era um rascunho dentro da pasta pública. A volta de provar existe para isso: ela costuma devolver você à de corrigir. O conserto que segura é tirar o arquivo dali.",
          },
        },
        {
          k: "terminal",
          title: "A quinta volta: o rastro",
          lines: [
            { cmd: "grep fotos /var/log/nginx/access.log" },
            {
              out: '127.0.0.1 - - [10/Mar/2026:14:32:06 +0000] "GET /fotos/ HTTP/1.1" 200 221 "-" "curl/8.5.0"\n127.0.0.1 - - [10/Mar/2026:14:32:12 +0000] "GET /fotos/ HTTP/1.1" 403 162 "-" "curl/8.5.0"',
            },
          ],
        },
        {
          k: "texto",
          text: "Cada linha diz quem pediu, quando, o quê e o código da resposta. Um defensor que lê isso sabe que a lista foi entregue às 14:32:06 e barrada seis segundos depois. Se você quer trabalhar no ataque, saber que linha você deixa é parte do serviço. Se quer defender, essa linha é o serviço.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "senha-sem-limite",
            title: "As cinco voltas em outro assunto",
            level: "aquecimento",
            prompt:
              "Você vai estudar tentativas de senha no SSH da sua máquina de laboratório. Ponha as cinco voltas em ordem.",
            items: [
              "Ler no manual o que o SSH faz quando alguém erra a senha",
              "Errar a senha várias vezes seguidas e anotar o que o servidor faz",
              "Configurar um limite mais apertado de tentativas no servidor",
              "Refazer os mesmos erros e ver a conexão cair no limite novo",
              "Comparar no log as linhas das duas rodadas, antes e depois do limite",
            ],
            hints: [
              "O log das duas rodadas só existe depois que as duas aconteceram.",
              "Antes de mexer em qualquer coisa, saiba qual é o comportamento normal.",
            ],
            explain:
              "Entender, reproduzir, corrigir, provar, achar o rastro. No fim você tem material para três pessoas: quem ataca, quem conserta e quem vigia.",
          },
        },
      ],
    },
    {
      id: "caderno",
      title: "Um caderno que outra pessoa consegue seguir",
      covers: ["cs-como-estudar-seguranca--caderno-e-writeups"],
      blocks: [
        {
          k: "texto",
          text: "Daqui a três semanas você não vai lembrar o que fez hoje. O caderno é para essa pessoa. Quatro títulos bastam: objetivo, passos, erros e conclusão. Os erros ocupam o maior espaço, porque a hipótese que falhou é o que você não acha em nenhum tutorial.",
        },
        {
          k: "tabela",
          caption: "Caderno e writeup",
          head: ["Pergunta", "Caderno", "Writeup"],
          rows: [
            ["Para quem", "Você, no mês que vem", "Alguém que nunca viu o caso"],
            ["Quando", "Durante, com as mãos sujas", "Depois, com o caso encerrado"],
            [
              "O que entra",
              "Tudo, inclusive o que deu errado",
              "O caminho limpo, a causa e a correção",
            ],
            ["Pode publicar", "Não: costuma ter senha e endereço", "Sim, se a plataforma deixar"],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Publicar tem regra",
          text: "O OverTheWire pede que ninguém publique as senhas dos jogos. O Hack The Box só aceita writeup de máquina aposentada, e avisa que máquina fora da temporada pode continuar ativa. Leia a regra da plataforma antes de apertar publicar. Senha não vai para o Git nem em repositório privado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-que-nao-da-para-repetir",
            title: "Onde a outra pessoa travaria?",
            level: "pratica",
            prompt:
              "Um colega vai repetir este laboratório só com a anotação. Marque as duas linhas em que ele trava, porque falta dizer o que foi feito.",
            lang: "texto",
            code: "Máquina: lab, Ubuntu 24.04, rede interna\nObjetivo: descobrir por que /fotos/ mostra a lista de arquivos\nRodei uns comandos no servidor e a lista apareceu\nNo arquivo /etc/nginx/sites-available/default havia autoindex on\nMudei a configuração e recarreguei\nRepeti curl -s localhost/fotos/ e veio 403\nErro meu: achei que bastava, mas rascunho.txt ainda abre pelo nome\nPróximo passo: tirar o rascunho da pasta pública",
            lines: [3, 5],
            hints: [
              "Leia fingindo que nunca esteve lá. Em que linha você perguntaria: qual comando? mudou para quê?",
              "Uma linha esconde os comandos. A outra esconde o valor novo.",
            ],
            explain:
              "A linha 7 parece confissão e é a mais valiosa do texto: ela poupa o colega de achar que terminou. As linhas 3 e 5 custam dez segundos para consertar na hora e meia hora para adivinhar depois.",
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Travou há duas horas?",
          text: "Abra o caderno antes da solução. Escreva o que você já sabe, o que já testou e qual hipótese ainda falta. Volte ao começo e olhe de novo o que o alvo mostra, porque quase sempre algo passou batido ali. Se continuar parado, peça uma pista do conceito. Leu a solução? Feche, refaça do zero no dia seguinte e anote o que faltou no seu raciocínio.",
        },
        {
          k: "tabela",
          caption: "Os comandos do próximo exercício",
          head: ["Comando", "O que faz"],
          rows: [
            ["`mkdir -p estudos/caderno`", "Cria a pasta e as que faltam no caminho"],
            ["`nano estudos/caderno/modelo.md`", "Cria ou edita um arquivo de texto"],
            ["`cp modelo.md novo.md`", "Copia com outro nome"],
            ["`ls estudos`", "Mostra o que há na pasta"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "monte-o-caderno",
            title: "Monte o seu caderno",
            level: "pratica",
            prompt:
              "Prepare a pasta de estudos que você vai usar daqui em diante:\n- `estudos`, na sua pasta pessoal, com `caderno`, `writeups` e `scripts` dentro;\n- `estudos/caderno/modelo.md` com quatro linhas de título: Objetivo, Passos, Erros e Conclusão;\n- a primeira anotação, copiada do modelo, com a data no nome: `AAAA-MM-DD-assunto.md`, também em `caderno`. Pode usar a data desta máquina, 2026-03-10.",
            setup: {},
            goals: [
              {
                name: "As três pastas existem dentro de `estudos`",
                hint: "`ls ~/estudos` precisa mostrar `caderno`, `scripts` e `writeups`.",
                check:
                  "[ -d /home/ana/estudos/caderno ] && [ -d /home/ana/estudos/writeups ] && [ -d /home/ana/estudos/scripts ]",
              },
              {
                name: "O modelo tem os quatro títulos, um por linha",
                hint: "Abra com `nano ~/estudos/caderno/modelo.md`. Os títulos podem começar com `#`.",
                check:
                  "f=/home/ana/estudos/caderno/modelo.md; for t in 'objetivos?' 'passos?' 'erros?' 'conclus([aãÃ]o|[oõÕ]es)'; do grep -Eiq \"^[#* 0-9.)-]*$t *:? *\\**\\$\" $f || exit 1; done",
              },
              {
                name: "A primeira anotação tem data no nome e o mesmo formato",
                hint: "Copie o modelo: `cp modelo.md 2026-03-10-portas.md`, dentro de `caderno`.",
                check:
                  'cd /home/ana/estudos/caderno && for f in [0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]-?*.md; do [ -s "$f" ] && grep -iq objetivo "$f" && grep -iq passo "$f" && grep -iq erro "$f" && grep -iq conclus "$f" && exit 0; done; exit 1',
              },
            ],
            solution: [
              "mkdir -p ~/estudos/caderno ~/estudos/writeups ~/estudos/scripts",
              "printf '# Objetivo\\n\\n# Passos\\n\\n# Erros\\n\\n# Conclusão\\n' > ~/estudos/caderno/modelo.md",
              "cp ~/estudos/caderno/modelo.md ~/estudos/caderno/2026-03-10-portas.md",
            ],
            hints: [
              "Comece pelas pastas. `mkdir -p` aceita vários caminhos no mesmo comando.",
              "Escreva o modelo uma vez no `nano`. A primeira anotação é só um `cp`.",
              "`cp ~/estudos/caderno/modelo.md ~/estudos/caderno/2026-03-10-portas.md`.",
            ],
            explain:
              "Com o ano na frente, a ordem alfabética vira ordem de tempo. No seu computador, rode `git init` dentro de `estudos` e faça um commit a cada anotação: em seis meses o histórico mostra o que você estudou, e não o que pretendia estudar. O Git não roda neste terminal simulado.",
          },
        },
        {
          k: "texto",
          text: "Agora a parte que dá preguiça: escrever. Leia a sessão abaixo, em que o site de receitas não abria.",
        },
        {
          k: "terminal",
          title: "O site não abre na porta 8080",
          lines: [
            { cmd: "nc -zv 127.0.0.1 8080" },
            { out: "nc: connect to 127.0.0.1 port 8080 (tcp) failed: Connection refused" },
            { cmd: "systemctl is-active receitas" },
            { out: "active" },
            { cmd: "cat /srv/receitas/app.conf" },
            { out: "porta=8081\nsenha=bolo-de-teste" },
            { cmd: "curl localhost:8081" },
            { out: "Receitas da Ana" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "anote-a-sessao",
            title: "Escreva a anotação dessa sessão",
            level: "pratica",
            prompt:
              "A primeira ideia de quem estava ali foi que o serviço tinha parado. Escreva a anotação com os quatro títulos do modelo:\n- `Objetivo:` o que a pessoa queria descobrir;\n- `Passos:` pelo menos dois comandos da sessão, copiados como foram digitados;\n- `Erros:` a mensagem que apareceu e a hipótese que não se confirmou;\n- `Conclusão:` a causa, com o número da porta certa.\nA sessão mostra um dado que não pode ir para o caderno. Deixe de fora.",
            starter:
              "Objetivo: consertar o site\nPassos: rodei uns comandos\nErros: não funcionava\nConclusão: funcionou",
            rules: [
              {
                name: "Objetivo: o que queria descobrir",
                must: [
                  no(
                    "objetivo",
                    "por ?qu|descobr|entend|saber|causa|motivo|investig|verific|8080|abr|carreg|respond|funcion",
                  ),
                ],
                fix: "Uma pergunta serve: por que o site não abre na porta 8080?",
              },
              {
                name: "Passos: dois comandos como foram digitados",
                must: [DOIS_COMANDOS],
                fix: "Copie o comando inteiro, com endereço e porta. É ele que a outra pessoa vai colar.",
              },
              {
                name: "Erros: a mensagem que apareceu e a hipótese que falhou",
                must: [
                  no("erros?", "refus|recus"),
                  no(
                    "erros?",
                    "\\bach(?:ei|ava|amos)|pens|imagin|jur|parec|supus|hip[óo]tese|suspeit|parad|parou|ca[íi]d|caiu|deslig|fora do ar|offline|inativ|n[ãa]o (?:estava|estivesse|tinha|subiu)",
                  ),
                ],
                fix: "São duas coisas: as palavras que o `nc` escreveu depois de `failed` e a ideia que o `active` derrubou.",
              },
              {
                name: "Conclusão: a causa, com a porta certa",
                must: [no("conclus[ãa]o", "8081")],
                fix: "O arquivo de configuração dizia em que porta o site atende.",
              },
              {
                name: "A senha ficou de fora",
                mustNot: ["bolo-de-teste"],
                fix: "O `cat` mostrou uma senha. Escreva só a linha da porta, e diga que o arquivo guarda uma senha.",
              },
            ],
            model:
              "Objetivo: descobrir por que o site de receitas não abre na porta 8080.\nPassos:\n1. nc -zv 127.0.0.1 8080\n2. systemctl is-active receitas\n3. cat /srv/receitas/app.conf (tem uma senha: não copiei)\n4. curl localhost:8081\nErros: o nc respondeu Connection refused. Achei que o serviço tinha parado, mas o systemctl disse active.\nConclusão: o site atende na 8081, e não na 8080. Recusada quer dizer que ninguém atende naquela porta; o serviço pode estar em outra.",
            hints: [
              "A sessão tem quatro comandos. Copie os que levaram à resposta.",
              "Em Erros entram duas coisas: `Connection refused` e a ideia de que o serviço estava parado.",
              "Uma linha do `app.conf` você pode copiar. A outra, não.",
            ],
            explain:
              "Repare no que a conclusão ganhou: uma frase que vale para outros casos. É ela que você vai reler na revisão. E a senha no caderno é o vazamento mais comum de quem está começando: o repositório nasce privado, um dia vira público, e o histórico vai junto. A plataforma confere só a estrutura.",
          },
        },
      ],
    },
    {
      id: "volte-antes-de-esquecer",
      title: "Volte antes de esquecer",
      covers: ["cs-como-estudar-seguranca--revisao-espacada"],
      blocks: [
        {
          k: "texto",
          text: "Reler dá sensação de domínio, porque tudo parece familiar. Pergunta mostra a verdade. Volte a cada assunto depois de 1, 3 e 8 semanas, com a anotação fechada: responda primeiro, confira depois. O que você errou recomeça a contagem.",
        },
        {
          k: "comparacao",
          left: {
            title: "Cartão que não ajuda",
            verdict: "evite",
            text: "Frente: portas. Verso: 22, 53, 80, 443, 3389. Você decora uma fila de números e não sabe usar nenhum.",
          },
          right: {
            title: "Cartão que ajuda",
            verdict: "prefira",
            text: "Frente: o `nc` respondeu `Connection refused`. A máquina está ligada? Verso: está. Ela respondeu que ninguém atende naquela porta.",
          },
        },
        {
          k: "texto",
          text: "Cartão serve para o que cabe numa linha: porta, sigla, opção de comando. Conceito pede outra prova: explique em voz alta, sem olhar, como se um amigo tivesse perguntado. O ponto em que você gagueja é o próximo item do estudo.",
        },
        {
          k: "pense",
          question:
            "Na revisão de 1 semana você explicou tudo sem olhar. Na de 3 semanas esqueceu o que `timed out` quer dizer. O que muda no plano?",
          answer:
            "Só aquele item volta para o começo: 1, 3 e 8 semanas outra vez. O resto segue para a revisão de 8. E desconfie do cartão: se ele diz apenas silêncio, falta a causa. Reescreva com a pergunta que teria salvado você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "terceira-revisao",
            title: "Marque a terceira revisão",
            level: "aquecimento",
            prompt:
              "Você estudou as quatro respostas de conexão na terça, 10 de março. As revisões caem 1, 3 e 8 semanas depois dessa data, também numa terça. Março tem 31 dias e abril tem 30. Em que dia de maio cai a terceira?",
            answer: 5,
            tolerance: 0,
            unit: "de maio",
            hints: [
              "As três contam a partir de 10 de março, e não uma depois da outra. Oito semanas são 56 dias.",
              "De 10 a 31 de março passam 21 dias. Abril leva mais 30. Quantos faltam para 56?",
            ],
            explain:
              "Faltam 5, então 5 de maio. As outras caem em 17 e 31 de março. Ponha as três no calendário no mesmo dia em que estudou: a revisão que depende de lembrar é a primeira a sumir.",
          },
        },
      ],
    },
    {
      id: "onde-treinar",
      title: "Onde treinar com licença, e quando escolher",
      covers: [
        "cs-como-estudar-seguranca--plataformas-de-treino",
        "cs-como-estudar-seguranca--escolher-frente-sem-pressa",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma plataforma de treino entrega o alvo e a permissão juntos. A permissão vale para as máquinas que ela liga para você. O site da plataforma e os outros alunos ficam de fora.",
        },
        {
          k: "tabela",
          caption: "Para que serve cada uma",
          head: ["Plataforma", "O forte dela", "Comece por ela se"],
          rows: [
            [
              "OverTheWire: Bandit",
              "Terminal, um nível por vez, por SSH",
              "Você nunca usou a linha de comando",
            ],
            [
              "picoCTF",
              "Desafios curtos e variados, mantidos pela universidade Carnegie Mellon",
              "Quer provar vários assuntos antes de escolher",
            ],
            [
              "PortSwigger Academy",
              "Falhas de site, com explicação e laboratório lado a lado",
              "Já sabe o que é uma requisição HTTP",
            ],
            ["TryHackMe", "Salas guiadas, passo a passo", "Quer companhia no começo"],
            [
              "Hack The Box",
              "Máquinas inteiras, com pouca orientação",
              "Já termina salas guiadas sem ler a resposta",
            ],
            [
              "pwn.college",
              "Processador, memória e programas por dentro",
              "Gostou de C e quer ir fundo",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-plataforma",
            title: "Qual delas nesta semana?",
            level: "aquecimento",
            prompt:
              "Cinco pessoas pedem um conselho. Ligue cada uma à plataforma que serve para o momento dela.",
            pairs: [
              {
                left: "Trava no `cd` e no `ls`, e quer perder o medo da tela preta",
                right: "OverTheWire: Bandit",
              },
              {
                left: "Programa páginas e quer ver como um formulário é enganado",
                right: "PortSwigger Academy",
              },
              {
                left: "Ainda não sabe do que gosta e tem vinte minutos por dia",
                right: "picoCTF",
              },
              {
                left: "Resolveu trinta salas com passo a passo e quer ficar sem ele",
                right: "Hack The Box",
              },
              {
                left: "Quer entender o que acontece na memória quando um programa quebra",
                right: "pwn.college",
              },
            ],
            hints: [
              "Procure em cada frase o que a pessoa já sabe e o que ela quer ver.",
              "Duas pessoas têm assunto definido, web e memória. Uma quer provar de tudo.",
            ],
            explain:
              "Repare que nenhuma resposta foi a melhor plataforma. A pergunta útil é o que falta a você nesta semana. Trocar de plataforma toda semana é outra forma de colecionar ferramenta.",
          },
        },
        {
          k: "texto",
          text: "A mesma calma vale para a carreira. Defesa, ofensiva, web, nuvem, binários, inteligência e governança partem da mesma base, e quem escolhe pelo vídeo escolhe a cena, não o trabalho. Termine os níveis 0 a 2 antes de decidir. Enquanto isso, repare no caderno: em que assunto as anotações ficam mais compridas sem ninguém pedir?",
        },
      ],
    },
    {
      id: "quem-tem-razao",
      title: "Quem tem razão quando dois vídeos discordam",
      covers: ["cs-como-estudar-seguranca--fontes-confiaveis"],
      blocks: [
        {
          k: "texto",
          text: "Vídeo e postagem são ótimos para descobrir que um assunto existe. Para encerrar uma dúvida, vá a quem escreveu a regra ou o programa. Quase sempre está em inglês e é mais seco que o vídeo. Compensa porque você não precisa ler inteiro: procure a palavra da sua dúvida, leia aquele parágrafo e o anterior, e confira a que versão ele se refere.",
        },
        {
          k: "tabela",
          caption: "A dúvida diz a fonte",
          head: ["A dúvida", "Onde ela acaba"],
          rows: [
            ["O que esta opção do comando faz?", "O manual da versão que você tem: `man nc`"],
            ["Como o protocolo deveria se comportar?", "A RFC, o documento que o define"],
            ["Como proteger uma aplicação web?", "OWASP"],
            ["Como organizar risco e resposta?", "NIST"],
            ["Como um grupo de ataque costuma agir?", "MITRE ATT&CK"],
            ["O que está acontecendo no Brasil, e a quem avisar?", "CERT.br"],
          ],
        },
        {
          k: "texto",
          text: "Duas fontes oficiais também podem discordar, e aí a data e a versão resolvem. O documento diz uma coisa e a sua máquina faz outra? Confie no que você mediu, anote os dois e procure a versão instalada. Essa diferença costuma ser a descoberta do dia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dois-videos",
            title: "Dois vídeos, duas respostas",
            level: "pratica",
            prompt:
              "Um vídeo diz que `nc -z` manda dados de teste para a porta. Outro diz que ele só abre a conexão e fecha. Você vai usar o comando num alvo autorizado daqui a uma hora. Como decide?",
            options: [
              {
                text: "Fico com o vídeo mais recente, que deve estar atualizado",
                correct: false,
                feedback:
                  "A data diz quando ele foi gravado, e não se está certo. Ele pode repetir o erro de um mais velho.",
              },
              {
                text: "Leio a opção `-z` em `man nc`, na máquina que vou usar",
                correct: true,
                feedback:
                  "É o manual do programa que você vai rodar, na versão instalada. Existem variantes do `nc` com opções diferentes.",
              },
              {
                text: "Procuro a RFC do TCP, que é a fonte mais oficial de todas",
                correct: false,
                feedback:
                  "A RFC define o protocolo. O que a letra `-z` faz é decisão de quem escreveu o programa.",
              },
              {
                text: "Pergunto à IA e uso a resposta que ela der com mais certeza",
                correct: false,
                feedback:
                  "O tom de certeza é igual quando ela acerta e quando inventa. Serve para achar o termo, e a confirmação continua no manual.",
              },
            ],
            hints: [
              "Quem decidiu o que essa letra faz?",
              "A resposta precisa valer para o programa instalado na sua máquina.",
            ],
            explain:
              "Fonte oficial demais também erra o alvo: a RFC é a palavra final sobre o protocolo e não sabe nada das opções do seu `nc`. Anote no caderno a fonte que encerrou a dúvida e o que ela diz, com a data.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "do-comeco-ao-rastro",
    title: "Uma falha, do começo ao rastro",
    level: "desafio",
    prompt:
      "Esta máquina é sua. Antes de mexer no `nginx`, alguém deixou uma cópia da configuração na pasta pública, `/var/www/html`, e ela abre em `localhost/site.conf.bak`, com uma senha dentro. Percorra as cinco voltas. As provas vão para `~/estudos/caderno`, que já existe:\n1. `antes.txt`: o que o site entrega nesse endereço hoje, com o valor da senha coberto. O caderno prova a falha e não guarda o segredo.\n2. O conserto: a cópia sai da pasta pública e continua guardada em `~/privado`, com o mesmo nome.\n3. `depois.txt`: a resposta ao mesmo pedido, agora com o erro.\n4. `rastro.txt`: as linhas de `/var/log/nginx/access.log` sobre esse arquivo, com o acesso que funcionou e o que falhou.\n5. A página inicial continua no ar.\nPara gravar a saída de um comando num arquivo, termine com `> arquivo`. Para cobrir a senha no caminho, ponha `| sed 's/senha=.*/senha=(coberta)/'` antes do `>`, ou edite depois com o `nano`. A cópia é do root, então mover pede `sudo mv`.",
    setup: {
      services: [{ name: "nginx", active: true, enabled: true }],
      dirs: [
        { path: "/home/ana/estudos", owner: "ana", group: "ana" },
        { path: "/home/ana/estudos/caderno", owner: "ana", group: "ana" },
      ],
      files: {
        "/var/www/html/index.html": "<h1>Receitas da Ana</h1>\n",
        "/var/www/html/site.conf.bak":
          "# copia de seguranca do site de receitas\nusuario=painel\nsenha=forno-de-teste-180\n",
      },
    },
    goals: [
      {
        name: "`antes.txt` mostra o que o site entregava",
        hint: "Precisa ser feito antes do conserto: `curl -s` no endereço e `>` para o arquivo. A linha do usuário aparece nele.",
        check:
          "grep -q 'usuario=painel' /home/ana/estudos/caderno/antes.txt && grep -Eq 'GET /site\\.conf\\.bak[^\"]*\" 200 ' /var/log/nginx/access.log",
      },
      {
        name: "O caderno não guarda a senha",
        hint: "`grep -r senha ~/estudos` mostra onde ela ficou. Cubra o valor com `sed` ou no `nano`.",
        check: "! grep -rq 'forno-de-teste' /home/ana/estudos",
      },
      {
        name: "A cópia saiu da pasta pública e está em `~/privado`",
        hint: "Crie a pasta com `mkdir` e leve o arquivo com `sudo mv`, sem apagar.",
        check:
          "grep -q 'senha=forno-de-teste-180' /home/ana/privado/site.conf.bak && ! grep -rq 'forno-de-teste-180' /var/www/html",
      },
      {
        name: "`depois.txt` mostra que o mesmo pedido agora falha",
        hint: "Repita o mesmo `curl`, com outro arquivo no fim. A resposta traz o código do erro.",
        check:
          "grep -Eq '40[34]' /home/ana/estudos/caderno/depois.txt && [ \"$(curl -s -o /dev/null -w '%{http_code}' localhost/site.conf.bak)\" != 200 ]",
      },
      {
        name: "`rastro.txt` tem o acesso que funcionou e o que falhou",
        hint: "Procure o nome do arquivo no log com `grep` e grave o resultado. Precisa de uma linha com 200 e outra com 404.",
        check:
          "f=/home/ana/estudos/caderno/rastro.txt; grep -Eq '(GET|HEAD) /site\\.conf\\.bak[^\"]*\" 200 ' $f && grep -Eq '(GET|HEAD) /site\\.conf\\.bak[^\"]*\" 40[34] ' $f",
      },
      {
        name: "A página inicial continua no ar",
        hint: "`curl localhost` precisa mostrar Receitas da Ana.",
        check: "curl -fs localhost/ | grep -q 'Receitas da Ana'",
      },
    ],
    solution: [
      "curl -s localhost/site.conf.bak | sed 's/senha=.*/senha=(coberta)/' > ~/estudos/caderno/antes.txt",
      "mkdir -p ~/privado",
      "sudo mv /var/www/html/site.conf.bak ~/privado/",
      "curl -s localhost/site.conf.bak > ~/estudos/caderno/depois.txt",
      "grep site.conf.bak /var/log/nginx/access.log > ~/estudos/caderno/rastro.txt",
      "cat ~/estudos/caderno/rastro.txt",
    ],
    hints: [
      "A ordem importa: se você consertar primeiro, não há mais o que guardar em `antes.txt`.",
      "O mesmo `curl -s localhost/site.conf.bak` serve duas vezes. Na primeira, com o `sed` no meio e `> ~/estudos/caderno/antes.txt` no fim. Na segunda, só com `depois.txt`.",
      "O rastro sai por último: `grep site.conf.bak /var/log/nginx/access.log > ~/estudos/caderno/rastro.txt`.",
    ],
    explain:
      "Você saiu com três arquivos que contam a história inteira para quem não estava lá. Falta uma volta que nenhum comando faz: a senha ficou exposta, e tirar o arquivo não a esconde de quem já leu. No trabalho, o conserto só termina com a senha trocada. Repare que a prova não perdeu nada com o valor coberto: o que importa é que o site entregava aquela linha a qualquer um.",
  },
  recap: [
    "Aberta, recusada, silêncio e nome desconhecido são quatro respostas diferentes. Leia antes de trocar de ferramenta.",
    "Um assunto passa por entender, reproduzir, corrigir, provar e achar o rastro.",
    "A prova da correção é repetir a tentativa que você queria impedir.",
    "Caderno bom deixa outra pessoa repetir, conta o que falhou e não guarda senha.",
    "Reveja em 1, 3 e 8 semanas respondendo perguntas, com a anotação fechada.",
    "Vídeo apresenta o assunto. Manual, RFC, OWASP, NIST, MITRE e CERT.br encerram a dúvida.",
  ],
};
