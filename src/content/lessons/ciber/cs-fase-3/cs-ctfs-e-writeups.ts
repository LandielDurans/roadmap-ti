import type { Lesson } from "@/domain/lesson";

const RECADO =
  "Q25lbm9yYWYuIE4gY3ZmZ24gcmZnbmluIGFiIHJhaGFwdm5xYjogc3ludHt5cnZuLW5hZ3JmLXFyLWVicW5lfQo=\n";

const CIFRAS = `

print(quebra(bytes.fromhex("2d272a2c303e262a6628232a3d2e66382436"), b"flag{", 5))
print(quebra(bytes.fromhex("0d5b3b0c4c2204457719522a0e43330f5827"), b"flag{", 5))
print(quebra(bytes.fromhex("150906151e07075805004a1f040d004b5e141217480b425a1c0802110a19"), b"flag{", 5))
`;

export const lesson: Lesson = {
  topicId: "cs-ctfs-e-writeups",
  opening:
    "São três da manhã. Oito ferramentas abertas, quarenta tentativas, nenhuma anotação. Você testa mais uma opção porque alguém disse que às vezes funciona. De manhã, com café, um colega lê o enunciado em voz alta e para na segunda frase. A resposta estava ali. O que você treinou nessas cinco horas?",
  goal: "No fim você escolhe o desafio pelo que quer aprender, resolve com hipóteses e tempo marcado, guarda a solução num roteiro que outra pessoa consegue rodar e revisa um writeup antes de publicar.",
  chapters: [
    {
      id: "qual-jogo",
      title: "Que jogo é esse, e para quê?",
      covers: ["cs-ctfs-e-writeups--formatos-de-ctf", "cs-ctfs-e-writeups--escolher-pelo-objetivo"],
      blocks: [
        {
          k: "texto",
          text: "CTF vem de capturar a bandeira. Num alvo feito para isso, você acha um texto escondido, a flag, e prova que chegou lá. Há três formatos. No de categorias, cada desafio é um quebra-cabeça isolado: web, criptografia, forense, engenharia reversa, binário. No de ataque e defesa, cada time cuida das próprias máquinas enquanto ataca as dos outros, e aprende depressa que corrigir sem derrubar vale ponto. E há as máquinas para treinar sozinho, no seu ritmo.",
        },
        {
          k: "texto",
          text: "O de categorias ensina profundidade num ponto. A máquina ensina a encadear: achar, entrar, subir. O de ataque e defesa ensina a trabalhar com gente, sob pressão. Nenhum ensina escopo, conversa com cliente e relatório, e por isso a segunda metade desta aula existe.",
        },
        {
          k: "texto",
          text: "Escolha pelo que falta em você, e não pelo placar. Se a semana foi de aula sobre injeção, faça três laboratórios de injeção. Pular de categoria em categoria dá sensação de avanço e deixa tudo raso.",
        },
        {
          k: "texto",
          text: "Repare no nível também. Um desafio bom para hoje é o que você resolve em algumas horas, com uma ou duas paradas. Se sai em dez minutos, você já sabia. Se passa de um fim de semana sem nenhuma descoberta, falta uma base: leia sobre o assunto e volte.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "onde-treinar-isso",
            title: "Onde treinar isso?",
            level: "aquecimento",
            prompt:
              "Cinco pessoas, cinco faltas. Ligue cada uma ao lugar que treina exatamente aquilo.",
            pairs: [
              {
                left: "Trava no terminal quando some o mouse",
                right: "OverTheWire: níveis por SSH, um comando novo de cada vez",
              },
              {
                left: "Lê código web e não enxerga a falha",
                right: "PortSwigger: explicação e laboratório no navegador",
              },
              {
                left: "Quer entender por que cifra feita em casa quebra",
                right: "CryptoHack: matemática e Python, aos poucos",
              },
              {
                left: "Sabe as partes, e se perde na máquina inteira",
                right: "Hack The Box ou TryHackMe: do primeiro acesso ao root",
              },
              {
                left: "Não sabe o que acontece dentro da memória",
                right: "pwn.college: programas, registradores e pilha",
              },
            ],
            hints: [
              "Comece pelos dois mais óbvios: terminal e web.",
              "Um item fala de encadear. Outro fala de baixo nível.",
            ],
            explain:
              "Quem nunca fez nenhum pode começar pelo picoCTF, que mistura as categorias. Um mês numa falta só rende mais que cinco plataformas abertas ao mesmo tempo.",
          },
        },
      ],
    },
    {
      id: "volte-a-ultima-certeza",
      title: "Volte à última certeza",
      covers: ["cs-ctfs-e-writeups--metodo-de-resolucao"],
      blocks: [
        {
          k: "texto",
          text: "Método, aqui, são quatro hábitos. Leia o enunciado duas vezes, inclusive o título: quem criou o desafio quer que alguém resolva. Levante tudo o que existe antes de atacar uma parte. Escreva hipóteses numa lista, com o custo de cada teste em minutos, e comece pela mais barata. E marque tempo: quarenta minutos sem nada novo é hora de parar.",
        },
        {
          k: "texto",
          text: 'Parar não é desistir. É voltar à última coisa que você sabe que é verdade. "O arquivo é texto em base64" você conferiu. "Depois disso tem uma senha" você supôs. Risque o que supôs e olhe de novo, dali. Trocar de ferramenta sem hipótese é a tentativa mais cara que existe, porque não ensina nada quando falha.',
        },
        {
          k: "texto",
          text: "A folha de hipóteses tem uma coluna que quase todo mundo esquece: como derrubar. Se você não sabe dizer que resultado mostraria que a ideia está errada, a ideia ainda é um palpite. Escrever isso leva quinze segundos e evita a hora perdida insistindo.",
        },
        {
          k: "tabela",
          caption: "Uma folha de hipóteses que funciona",
          head: ["Hipótese", "Como derrubo", "Custo", "Resultado"],
          rows: [
            ["É base64", "Decodificar e ver se sai algo legível", "1 min", "Saiu texto trocado"],
            ["As letras foram giradas", "Girar de volta e procurar palavra", "3 min", "A testar"],
            ["É cifra com chave", "Procurar repetição no texto", "40 min", "Só se a de cima cair"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "travei-e-agora",
            title: "Travei. E agora?",
            level: "aquecimento",
            prompt:
              "Quarenta minutos sem nada novo num desafio de treino. Ponha em ordem o que fazer, do primeiro ao último passo.",
            items: [
              "Parar de testar e anotar o que acabou de falhar",
              "Separar, nas notas, o que foi conferido do que foi suposto",
              "Reler o enunciado a partir do que foi conferido",
              "Escrever duas hipóteses novas e testar a mais barata",
              "Se as duas caírem, pedir uma pista sobre o conceito",
              "Resolvido, anotar o que a pista mostrou que você não via",
            ],
            hints: [
              "A pista vem depois das hipóteses novas, para você saber o que perguntar.",
              "Só dá para reler com outros olhos depois de separar fato de suposição.",
            ],
            explain:
              'A pista pode vir de um colega ou de uma IA, se a regra permitir. Peça o conceito, e nunca a flag: "que tipo de troca deixa os espaços no lugar?" ensina, "qual é a resposta?" gasta o desafio. Em competição, confira antes se ajuda de fora é permitida.',
          },
        },
        {
          k: "texto",
          text: "Aprenda a reconhecer pela aparência. Letras, números e às vezes um sinal de igual no fim sugerem base64. Só dígitos e letras de `a` a `f` sugerem hexadecimal. Texto com espaços e pontuação nos lugares certos, e palavras que não existem, sugere letras trocadas. Codificar muda a forma para transportar, e qualquer um desfaz. Cifrar exige uma chave.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "sessenta-e-quatro-degraus",
            title: "Treze voltas, sessenta e quatro degraus",
            level: "pratica",
            prompt:
              "O desafio está em `~/desafio`. O enunciado, em `leia-me.txt`, diz tudo de que você precisa.\n- Descubra a flag, no formato `flag{...}`, e grave só ela em `~/flag.txt`.\n- Escreva `~/resolve.sh`, um roteiro que lê `~/desafio/recado` e imprime só a flag. Ele precisa funcionar com outro recado, embrulhado do mesmo jeito.\nPara decodificar base64 existe o `base64 -d`. Para trocar letras por outras, o `tr`: `tr 'a-c' 'b-d'` avança cada uma em uma casa.",
            setup: {
              files: {
                "/home/ana/desafio/leia-me.txt":
                  "TREZE VOLTAS, SESSENTA E QUATRO DEGRAUS\n\nPrimeiro o recado deu treze voltas no alfabeto.\nDepois subiu sessenta e quatro degraus.\nPara descer, comece pelo ultimo passo.\n",
                "/home/ana/desafio/recado": RECADO,
              },
            },
            goals: [
              {
                name: "A flag está em `~/flag.txt`",
                check: "[ \"$(tr -d ' ' < /home/ana/flag.txt)\" = 'flag{leia-antes-de-rodar}' ]",
                hint: "Desfaça na ordem inversa: primeiro o base64, depois as treze voltas. Treze é metade do alfabeto, então girar de novo desfaz.",
              },
              {
                name: "O roteiro imprime a flag deste recado",
                check:
                  "[ \"$(runuser -u ana -- bash /home/ana/resolve.sh)\" = 'flag{leia-antes-de-rodar}' ]",
                hint: "Junte os comandos com `|`. Para ficar só com a flag, `grep -o 'flag{.*}'` no fim.",
              },
              {
                name: "O roteiro resolve outro recado do mesmo tipo",
                check:
                  "printf 'Outro teste: flag{Zebra-42} fim\\n' | tr 'A-Za-z' 'N-ZA-Mn-za-m' | base64 -w0 > /home/ana/desafio/recado && [ \"$(runuser -u ana -- bash /home/ana/resolve.sh)\" = 'flag{Zebra-42}' ]",
                hint: "O roteiro precisa decodificar o arquivo cada vez que roda. Lembre das maiúsculas no `tr`: são duas faixas, `A-Z` e `a-z`.",
              },
            ],
            solution: [
              "cat ~/desafio/leia-me.txt ~/desafio/recado",
              "base64 -d ~/desafio/recado",
              "base64 -d ~/desafio/recado | tr 'A-Za-z' 'N-ZA-Mn-za-m'",
              "echo \"base64 -d ~/desafio/recado | tr 'A-Za-z' 'N-ZA-Mn-za-m' | grep -o 'flag{.*}'\" > ~/resolve.sh",
              "bash ~/resolve.sh",
              "bash ~/resolve.sh > ~/flag.txt",
            ],
            hints: [
              "`base64 -d ~/desafio/recado` já mostra algo com espaços e pontuação no lugar. Só as letras estão trocadas.",
              "Avançar treze casas: `A` vira `N`, e `N` vira `A`. No `tr`, a segunda lista começa em `N`, vai até `Z` e continua em `A`.",
              "O roteiro é a mesma linha que funcionou no terminal, dentro de um arquivo.",
            ],
            explain:
              "Os espaços no lugar foram a pista de que só as letras tinham mudado: uma cifra de verdade não deixaria. O roteiro vale mais que a flag. Ele prova que você entendeu, e daqui a um mês conta o caminho em uma linha. Nada disso protege segredo, aliás: base64 e troca de letras não têm chave.",
          },
        },
      ],
    },
    {
      id: "a-regra-da-casa",
      title: "A regra da casa",
      covers: ["cs-ctfs-e-writeups--regras-da-plataforma"],
      blocks: [
        {
          k: "texto",
          text: "A autorização para atacar um desafio vem da plataforma, e tem escopo como qualquer outra. O alvo indicado é seu para mexer. O site que mostra o placar, o painel de login e a máquina de outro participante não são. Num servidor dividido, também não vale apagar o arquivo que os outros precisam achar, nem deixar a senha do nível à vista.",
        },
        {
          k: "texto",
          text: "Faça também uma limpeza na saída. Senha de nível, arquivo de trabalho em `/tmp` e processo esquecido atrapalham o próximo, e às vezes entregam a ele a resposta. É o mesmo hábito que um cliente vai cobrar no fim do teste.",
        },
        {
          k: "texto",
          text: "Publicar segue a regra de cada uma, e elas são diferentes. O OverTheWire pede que ninguém publique as senhas dos níveis. O Hack The Box só permite publicar solução de conteúdo aposentado, a categoria que ele chama de retired. Leia a página de regras no dia da publicação, porque muda. Na dúvida, guarde: o texto não estraga.",
        },
        {
          k: "texto",
          text: "Vale o mesmo para a ajuda que você dá. Num grupo de estudo, contar a resposta de uma máquina ativa tira do colega o que ele foi buscar ali. Pergunte o que ele já conferiu e devolva uma pergunta. Numa competição aberta, nem isso, a não ser que a regra permita conversa entre times.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "pode-publicar",
            title: "Pode publicar hoje?",
            level: "pratica",
            prompt:
              "A regra da plataforma Arena diz: solução só de máquina aposentada; flags e senhas, nunca; testar a própria plataforma é proibido, e falha nela se avisa pelo suporte. Marque o que você pode fazer hoje.",
            options: [
              {
                text: "Writeup completo de máquina aposentada, com a flag coberta",
                correct: true,
                feedback: "Cumpre as duas condições: aposentada e sem flag.",
              },
              {
                text: "Writeup de máquina ativa, sem a flag, só com o caminho",
                correct: false,
                feedback:
                  "O caminho é a solução. Sem a flag, qualquer um chega nela em dez minutos.",
              },
              {
                text: "Texto sobre a classe da falha, sem dizer em que máquina a viu",
                correct: true,
                feedback:
                  "Explicar injeção de comando com um exemplo seu ensina e não entrega nada.",
              },
              {
                text: "Dica pública: a máquina ativa Farol cai pela porta 8080",
                correct: false,
                feedback: "É um pedaço da solução, com nome e tudo. Aposentar é o que libera.",
              },
              {
                text: "Aviso ao suporte de que o placar mostra o e-mail dos outros",
                correct: true,
                feedback:
                  "Você viu sem procurar e contou a quem conserta. Parar ali, sem testar mais, é o que mantém você dentro da regra.",
              },
              {
                text: "Teste do login da Arena, para provar que o aviso é sério",
                correct: false,
                feedback:
                  "A plataforma está fora do escopo. A boa intenção não muda isso, e a conta suspensa também não.",
              },
            ],
            hints: [
              "Para cada item: ele ajuda alguém a resolver uma máquina que ainda vale ponto?",
              "Dois itens falam da própria plataforma. Um avisa, o outro ataca.",
            ],
            explain:
              "Escreva o writeup no dia em que resolveu, com tudo fresco, e guarde num repositório privado. Quando a máquina se aposentar, ele está pronto. Quem contrata também olha se você respeitou a regra: um trabalho de segurança começa por ela.",
          },
        },
      ],
    },
    {
      id: "um-texto-que-ensina",
      title: "Um texto que ensina quem não jogou",
      covers: ["cs-ctfs-e-writeups--estrutura-de-writeup"],
      blocks: [
        {
          k: "texto",
          text: 'Muito writeup é uma lista de comandos com um "e pronto" no fim. Quem lê copia e não aprende. O bom responde a seis coisas: qual era o contexto, que caminho você percorreu, com os erros, qual a causa da falha, como corrigir, como alguém perceberia o ataque, e o que você levou dali.',
        },
        {
          k: "texto",
          text: 'O erro é a parte que mais ensina. "Perdi uma hora achando que era cifra, até notar que os espaços continuavam no lugar" mostra como você pensa. Um texto em que tudo dá certo de primeira não convence quem conhece o trabalho.',
        },
        {
          k: "texto",
          text: "Abra com um resumo de três linhas, para quem vai decidir se lê: que tipo de desafio, que falha, o que se aprende. Mostre a saída que levou a cada decisão, cortada no que importa. Um bloco de duzentas linhas de varredura faz o leitor rolar a tela, e ele não volta.",
        },
        {
          k: "texto",
          text: 'A causa é diferente do passo. "Mandei um nome com ponto e vírgula" é o passo. "O roteiro põe o nome do arquivo dentro de um comando" é a causa, e só com ela dá para escrever as duas seções seguintes. Se a sua correção é "validar a entrada", volte: falta dizer qual linha, e o que entra no lugar.',
        },
        {
          k: "texto",
          text: "Peça a alguém mais novo na área para seguir o texto com você calado ao lado. Cada vez que a pessoa parar, há um passo que você achou óbvio demais para escrever. Conserte ali. O mesmo teste serve para o relatório de um cliente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "revise-o-rascunho",
            title: "Revise o rascunho",
            level: "pratica",
            prompt:
              "Rascunho de writeup de uma máquina já aposentada. A regra da plataforma: nada de flag, senha ou dado de outro participante. A sua regra: toda conclusão diz como foi conferida. Marque as linhas que não podem sair assim.",
            lang: "texto",
            code: `# Fila, máquina de treino aposentada em fevereiro
Contexto: servidor Linux que recebe arquivos por uma página.
Achei a porta 8080 com uma varredura de todas as portas; a de 100 portas não mostrava.
Perdi uma hora tentando a página de login. Não era por ali.
Obviamente o servidor é vulnerável a injeção de comando.
Um arquivo chamado "x; hostname" fez o nome da máquina aparecer no log.
O usuário lobo_77 tinha deixado um arquivo com as respostas dele em /tmp.
Com a senha do backup, Trem-de-exemplo, entrei como operador.
A flag final é flag{fila-que-obedece}.
Causa: o roteiro põe o nome do arquivo dentro de um bash -c.
Correção: chamar echo com o nome entre aspas, sem bash -c.
Detecção: linha do log que não começa com "recebido:".`,
            lines: [5, 7, 8, 9],
            hints: [
              "Três quebram a regra da plataforma: uma flag, uma senha e o nome de alguém.",
              "A quarta afirma sem dizer como conferiu. A prova até existe, na linha de baixo.",
            ],
            explain:
              'A quinta se conserta juntando com a sexta: "o nome da máquina apareceu no log, então o nome do arquivo é executado". Palavras como obviamente e simplesmente costumam marcar o lugar em que o leitor se perde. A quarta fica: o caminho errado poupa a hora de alguém.',
          },
        },
      ],
    },
    {
      id: "a-mesma-falha-de-cracha",
      title: "A mesma falha, de crachá",
      covers: ["cs-ctfs-e-writeups--do-ctf-ao-trabalho"],
      blocks: [
        {
          k: "texto",
          text: "No jogo há uma falha, posta ali de propósito, e você pode derrubar a máquina. No trabalho pode não haver nenhuma, há um escopo assinado, gente usando o sistema, e metade do tempo vai para o relatório e o conserto. Por isso termine cada desafio com duas perguntas: onde isso aparece fora daqui, e como eu defenderia?",
        },
        {
          k: "texto",
          text: "Faça com um clássico de criptografia. O XOR compara dois bytes, bit a bit, e tem uma propriedade curiosa: aplicar duas vezes a mesma chave devolve o original. Muita gente cifra assim, com uma chave curta que se repete. O problema é que a conta vale para os três lados. Cifrado com chave dá o texto, e cifrado com texto dá a chave.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-xor-devolve-o-que",
            title: "O que o XOR devolve?",
            level: "aquecimento",
            prompt:
              "`claro` foi cifrado com uma chave de dois bytes, repetida. Depois, alguém fez XOR do resultado com o próprio `claro`. O que aparece na tela?",
            lang: "python",
            code: `claro = b"flag{"
chave = b"k7"
cifrado = bytes(c ^ chave[i % 2] for i, c in enumerate(claro))
achado = bytes(a ^ b for a, b in zip(cifrado, claro))
print(achado.decode())`,
            accept: ["k7k7k"],
            hints: [
              "Se `cifrado` é `claro ^ chave`, o que sobra ao fazer XOR com `claro` de novo?",
              "A chave tem dois bytes e o texto tem cinco. Ela se repete até cobrir tudo.",
            ],
            explain:
              "Quem conhece o começo do texto descobre a chave, e com ela lê o resto. Começo conhecido não falta: todo arquivo PNG inicia com os mesmos bytes, todo JSON do seu sistema abre com o mesmo campo. A repetição em `k7k7k` ainda conta o tamanho da chave.",
          },
        },
        {
          k: "texto",
          text: "O tamanho do texto conhecido põe o limite. Com cinco bytes você descobre uma chave de até cinco, e nada garante a de oito. Além disso, uma chave errada às vezes produz algo quase legível, então confira tudo o que você sabe sobre o texto antes de aceitar: como começa, como termina, que caracteres pode ter.",
        },
        {
          k: "texto",
          text: 'Fora do jogo, isso aparece em arquivo de configuração "protegido", em equipamento com firmware caseiro e em sistema antigo que embaralha a senha antes de gravar. A defesa não é uma chave maior. É não inventar: usar uma biblioteca conhecida, com cifra autenticada, que também percebe se alguém alterou o conteúdo, e guardar a chave fora do código.',
        },
        {
          k: "texto",
          text: "Compare os dois finais. No CTF, a flag encerra. No trabalho, o achado abre: alguém precisa procurar os outros lugares que usam a mesma função, decidir o que fazer com os dados já gravados, trocar a chave e planejar a migração sem parar o sistema. Escreva um parágrafo sobre isso em cada writeup.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O que levar para a entrevista",
          text: "Escolha um desafio e conte em dois minutos: o que era, onde você errou, qual a causa, como corrigiria e como perceberia. Isso diz mais que o número de máquinas resolvidas.",
        },
      ],
    },
    {
      id: "uma-semana-depois",
      title: "Uma semana depois",
      covers: ["cs-ctfs-e-writeups--time-e-rotina"],
      blocks: [
        {
          k: "texto",
          text: "Num time, dividam por categoria e troquem de categoria de vez em quando, senão cada um vira especialista no que já sabia. Mantenham um documento só, com três colunas: o que foi conferido, o que falhou, quem está em quê. A segunda coluna evita que duas pessoas percam a mesma hora.",
        },
        {
          k: "texto",
          text: "Depois da prova vem a parte que quase ninguém faz, e que mais rende. Cada um explica a sua solução para quem não resolveu. E o que saiu com ajuda volta uma semana depois, do zero, sem abrir as notas. Se travar no mesmo ponto, você tinha entendido a solução, e não o problema.",
        },
        {
          k: "texto",
          text: "Ponha na agenda como qualquer aula. Dois blocos por semana, com hora para acabar, um desafio por vez. Ao fim de cada bloco, três linhas nas notas: o que tentei, o que sei agora, qual é o próximo passo. Quem retoma por essas três linhas não gasta meia hora lembrando onde estava.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "entendi-ou-decorei",
            title: "Entendi ou decorei?",
            level: "pratica",
            prompt:
              "Você resolveu um desafio com três pistas. Uma semana depois, quer saber se aprendeu. Qual teste responde melhor?",
            options: [
              {
                text: "Reler o seu writeup inteiro e ver se cada passo ainda faz sentido",
                correct: false,
                feedback:
                  "Ler o que se conhece dá sensação de domínio. Reconhecer é mais fácil que lembrar.",
              },
              {
                text: "Refazer do zero, sem notas, com o mesmo limite de tempo",
                correct: true,
                feedback:
                  "O ponto em que você parar mostra o que faltou. Compare o tempo e o número de pistas.",
              },
              {
                text: "Rodar o roteiro que você salvou e conferir se a flag ainda sai",
                correct: false,
                feedback:
                  "Isso testa o roteiro. Ele é ótimo para outra pessoa repetir, e não diz nada sobre você.",
              },
              {
                text: "Passar logo para um desafio mais difícil da mesma categoria",
                correct: false,
                feedback:
                  "Se travar, você não saberá se foi pelo que é novo ou pelo que não ficou da outra vez.",
              },
            ],
            hints: [
              "Qual deles obriga você a produzir, em vez de reconhecer?",
              "O teste bom mostra em que ponto você para.",
            ],
            explain:
              "Se saiu sem pistas, siga para o mais difícil. Se travou, estude só aquele ponto e marque mais uma semana. E cuide do corpo: cinco horas de madrugada rendem menos que duas de cinquenta minutos com a cabeça descansada.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "a-chave-que-se-repete",
    title: "A chave que se repete",
    level: "desafio",
    runtime: "python",
    prompt:
      "Desafio de criptografia. Cada mensagem foi cifrada com XOR e uma chave curta que se repete, e você sabe com que bytes o texto começa. Escreva `quebra(cifrado, comeco, maior)`, que devolve o par `(chave, texto)`: a chave em `bytes`, o texto em `str`.\n- Teste os tamanhos de chave de 1 até `maior`, sem passar do tamanho de `comeco`, e fique com o menor que serve.\n- Um tamanho serve quando o texto decifrado começa com `comeco` inteiro, termina com `}` e só tem caracteres visíveis ou espaço (bytes de 32 a 126).\n- Se nenhum servir, ou se `cifrado` for mais curto que `comeco`, devolva `None`. Um palpite errado é pior que nenhum.\nO exemplo traz três mensagens. A última foi cifrada com uma chave maior do que dá para descobrir assim.",
    starter: `def quebra(cifrado, comeco, maior):
    chave = bytes([cifrado[0] ^ comeco[0]])
    texto = bytes(c ^ chave[0] for c in cifrado)
    return chave, texto.decode("latin-1")
${CIFRAS}`,
    solution: `def aplica(dados, chave):
    return bytes(d ^ chave[i % len(chave)] for i, d in enumerate(dados))


def quebra(cifrado, comeco, maior):
    if len(cifrado) < len(comeco):
        return None
    pedaco = aplica(cifrado[: len(comeco)], comeco)
    for tamanho in range(1, min(maior, len(comeco)) + 1):
        chave = pedaco[:tamanho]
        texto = aplica(cifrado, chave)
        visivel = all(32 <= b <= 126 for b in texto)
        if texto.startswith(comeco) and texto.endswith(b"}") and visivel:
            return chave, texto.decode("ascii")
    return None
${CIFRAS}`,
    setup: `def _x(texto, chave):
    return bytes(t ^ chave[i % len(chave)] for i, t in enumerate(texto))


def _r(r):
    return None if r is None else (bytes(r[0]), r[1])
`,
    tests: [
      {
        name: "descobre uma chave de um byte",
        expr: `_r(quebra(_x(b"flag{uma-chave-so}", b"Q"), b"flag{", 5))`,
        expect: "(b'Q', 'flag{uma-chave-so}')",
      },
      {
        name: "descobre uma chave de três bytes",
        hint: "XOR do começo cifrado com o começo conhecido mostra a chave repetida. Teste cada tamanho.",
        expr: `_r(quebra(_x(b"flag{com espaco e tudo}", b"m3T"), b"flag{", 5))`,
        expect: "(b'm3T', 'flag{com espaco e tudo}')",
      },
      {
        name: "não aceita um tamanho em que o começo sai errado",
        hint: "Com uma letra só, este texto fica legível e termina com `}`, mas começa com `foad`. Confira o começo inteiro.",
        expr: `_r(quebra(_x(b"flag{abcdefg}", b"ab"), b"flag{", 5))`,
        expect: "(b'ab', 'flag{abcdefg}')",
      },
      {
        name: "aproveita o começo inteiro: chave de cinco bytes",
        hint: "O último tamanho também conta: `range` para antes do fim.",
        expr: `_r(quebra(_x(b"flag{cinco-bytes-de-chave}", b"zebra"), b"flag{", 5))`,
        expect: "(b'zebra', 'flag{cinco-bytes-de-chave}')",
      },
      {
        name: "chave maior que o começo conhecido fica sem resposta",
        hint: "Quando nenhum tamanho serve, a função devolve `None`, e não a última tentativa.",
        expr: `_r(quebra(_x(b"flag{chave-maior-que-o-comeco}", b"segredo9"), b"flag{", 8))`,
        expect: "None",
      },
      {
        name: "respeita o maior tamanho pedido",
        expr: `_r(quebra(_x(b"flag{com espaco e tudo}", b"m3T"), b"flag{", 2))`,
        expect: "None",
      },
      {
        name: "recusa texto com byte que não é visível",
        expr: `_r(quebra(_x(b"flag{\\x01\\x02 lixo}", b"K"), b"flag{", 5))`,
        expect: "None",
      },
      {
        name: "recusa texto que não termina com a chave de fechar",
        expr: `_r(quebra(_x(b"flag{cortada no mei", b"K"), b"flag{", 5))`,
        expect: "None",
      },
      {
        name: "mensagem mais curta que o começo não quebra a função",
        expr: `[_r(quebra(b"", b"flag{", 5)), _r(quebra(b"abc", b"flag{", 5))]`,
        expect: "[None, None]",
      },
      {
        name: "funciona com outro começo",
        expr: `_r(quebra(_x(b"id=7;senha=x}", b"9c"), b"id=", 3))`,
        expect: "(b'9c', 'id=7;senha=x}')",
      },
    ],
    hints: [
      "Uma função `aplica(dados, chave)` serve para cifrar, decifrar e descobrir a chave.",
      "`aplica(cifrado[:len(comeco)], comeco)` devolve a chave repetida. Os primeiros `n` bytes são o candidato de tamanho `n`.",
      "Para cada candidato, decifre tudo e faça as três conferências. Só depois do laço vem o `return None`.",
    ],
    explain:
      "A terceira mensagem do exemplo devolve `None`, e essa é a resposta honesta: com cinco bytes conhecidos não dá para saber uma chave de oito. No writeup, escreva isso, diga o que faria falta e onde a falha aparece fora do jogo. Causa: chave repetida e texto previsível. Correção: cifra autenticada de biblioteca. Uma semana depois, refaça sem olhar.",
  },
  recap: [
    "Escolha o desafio pela sua falta, e não pelo placar.",
    "Hipótese escrita, teste mais barato primeiro, tempo marcado. Travou, volte à última certeza.",
    "Guarde a solução num roteiro que roda sozinho. Ele explica melhor que a flag.",
    "Publique só o que a plataforma permite, sem flag, senha ou nome de ninguém.",
    "Writeup tem caminho com erros, causa, correção e detecção.",
    "Termine perguntando onde isso aparece no trabalho. Uma semana depois, refaça do zero.",
  ],
};
