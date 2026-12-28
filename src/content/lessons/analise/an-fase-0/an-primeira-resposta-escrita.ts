import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

/** Procura números e palavras na frase que a fórmula montou, sem olhar pontuação nem ordem. */
const FRASE = `
def frase(cel, muda=None): return " " + re.sub(r"[^\\w,]+", " ", str(valor(cel, muda) or "")).lower().replace(", ", " ") + " "
def falta(cel, partes, muda=None):
    f = [x for x in partes.split("|") if not re.search(rf" {re.escape(x)}(,0)? ", frase(cel, muda))]
    return "não falta nada" if not f else "falta " + ", ".join(f)
def trocados(a, b, muda=None):
    return "; recusas e pedidos trocados" if re.search(rf" {b} recus| {a} pedid", frase("B4", muda)) else ""
`;

export const lesson: Lesson = {
  topicId: "an-primeira-resposta-escrita",
  opening:
    "A coordenadora do Mirante abre a sua mensagem em pé, no ônibus: “Oi! Analisei os pedidos de março, cruzei com o caderno do conserto, tirei os cancelados e fiz uma planilha com cinco abas…”. O ponto dela chega antes do número. Ela guarda o telefone e decide a compra sem saber o que você descobriu. O que tinha de estar na primeira linha?",
  goal: "No fim você escreve uma resposta curta que abre com o número, diz o período, o limite e o que fazer, corta o que sobra e monta a frase por fórmula, para ela se refazer quando a planilha mudar.",
  chapters: [
    {
      id: "o-numero-primeiro",
      title: "O número primeiro",
      covers: ["an-primeira-resposta-escrita--primeira-frase"],
      blocks: [
        {
          k: "texto",
          text: "Você trabalhou nesta ordem: abriu o caderno, limpou, contou, comparou, descobriu. A tentação é contar a história nessa ordem. Quem lê quer a ordem contrária: o que descobriu, e só depois como. A primeira frase traz a resposta com o número. Se a pessoa parar ali, leva o principal.",
        },
        {
          k: "comparacao",
          left: {
            title: "Começa pelo que você fez",
            verdict: "evite",
            text: "“Fiz um levantamento das retiradas do Centro, separando os sócios por mês de entrada, para entender melhor a permanência.”",
          },
          right: {
            title: "Começa pelo que se descobriu",
            verdict: "prefira",
            text: "“Dos 48 sócios que entraram no Centro em janeiro, 18 pegaram uma ferramenta e não voltaram mais.”",
          },
        },
        {
          k: "texto",
          text: "Se a pergunta era de sim ou não, responda sim ou não e emende o número: “Não, a Barra não piorou: foram 30 atrasos em 400 devoluções em março, contra 20 em 250”. Quem perguntou reconhece a própria pergunta na primeira linha, e isso já diz que você entendeu o pedido.",
        },
        {
          k: "texto",
          text: "Dê a quantidade e a base, “18 de 48”, e não só “37,5%”. E, se não conseguir escolher o que vai na primeira frase porque há três respostas, talvez houvesse três perguntas. Volte à ficha: qual delas muda a decisão? Essa abre a mensagem. As outras vêm abaixo, ou noutra mensagem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-frase-que-abre",
            title: "A frase que abre",
            level: "aquecimento",
            prompt:
              "A direção perguntou se vale a pena abrir a casa da Ilha aos domingos, em teste desde março. Qual destas abre a resposta?",
            options: [
              {
                text: "Os domingos da Ilha foram um sucesso e superaram o que se esperava",
                correct: false,
                feedback:
                  "É uma opinião com jeito de resultado. Quanto se esperava, e quanto veio?",
              },
              {
                text: "Comparei os domingos com os sábados usando o caderno de visitas",
                correct: false,
                feedback:
                  "Conta o que você fez. O leitor ainda não sabe se vieram duas pessoas ou cem.",
              },
              {
                text: "A média móvel das visitas dominicais ficou em 23,75 no período",
                correct: false,
                feedback:
                  "Há um número, e ninguém sabe se é muito. O nome técnico e as casas decimais afastam mais ainda.",
              },
              {
                text: "Nos 4 domingos de março, 95 pessoas foram à Ilha; nos 4 sábados, 210",
                correct: true,
                feedback:
                  "Número, período e comparação em uma linha. A direção já pode discutir se 95 basta.",
              },
            ],
            hints: [
              "Imagine que a pessoa só vai ler essa linha. Com qual delas daria para tomar uma decisão?",
              "Duas trazem número. Só uma traz também com o que comparar.",
            ],
            explain:
              "A frase certa não diz se abrir vale a pena, porque isso depende de quanto custa abrir. Ela põe na mesa o fato de que a decisão precisa, e deixa a decisão com quem decide.",
          },
        },
      ],
    },
    {
      id: "quando-e-quem",
      title: "Quando, e quem entrou",
      covers: ["an-primeira-resposta-escrita--periodo-e-quem-entrou"],
      blocks: [
        {
          k: "texto",
          text: "A segunda frase cerca o número: de que dia a que dia, quem entrou e quem ficou de fora. “A conta vai até 31 de março e não inclui 6 sócios que nunca pegaram nada.” Sem isso, cada leitor preenche do seu jeito. Um entende que são todos os sócios da casa. Outro, que o número vale até hoje.",
        },
        {
          k: "texto",
          text: "Vale dizer também o que conta como o quê. “Não voltaram” quer dizer que fizeram uma retirada e nenhuma outra em três meses. Três definições dão três números, como você viu, e a sua precisa estar ali em poucas palavras. Senão, alguém faz a conta com outra e anuncia que a sua está errada.",
        },
        {
          k: "texto",
          text: "Essas palavras já estão prontas: são as linhas `Grupo` e `Período` da ficha que você fez antes da conta. Se o mês não tinha acabado quando você pegou os dados, diga até que dia vão. Se uma casa ficou de fora, diga qual e por quê, em meia linha: “sem a Serra, que só começou a anotar no dia 20”.",
        },
        {
          k: "pense",
          question:
            "Uma mensagem de março dizia “18 sócios não voltaram”, sem data. Em julho, alguém a encaminha para a direção. O que acontece?",
          answer:
            "A direção lê como se fosse de julho. Pode até somar aos números novos. Mensagem viaja sem o contexto em que foi escrita, e por isso o período tem de estar dentro da frase, e não na data do envio.",
        },
      ],
    },
    {
      id: "o-limite-e-o-proximo-passo",
      title: "O limite e o próximo passo",
      covers: [
        "an-primeira-resposta-escrita--limite-sem-desculpa",
        "an-primeira-resposta-escrita--o-que-fazer",
      ],
      blocks: [
        {
          k: "texto",
          text: "Todo número tem um lugar até onde vai. Dizer qual é ajuda o leitor. Pedir desculpa, não: “são dados preliminares, posso ter errado” deixa quem lê sem saber se confia, nem por quê. O limite útil é específico e, quando dá, diz para que lado o número erraria: “não contamos quem desistiu antes de pedir, então a falta real é maior”.",
        },
        {
          k: "texto",
          text: "Compare. “A letra do caderno era ruim” é uma dificuldade sua. “Em 4 dos 40 pedidos não deu para ler se houve recusa” é um limite: diz o tamanho da dúvida, e o leitor calcula que a falta pode ir de 12 a 16. O mesmo fato, contado do segundo jeito, vira informação.",
        },
        {
          k: "texto",
          text: "Escolha um ou dois, os que poderiam mudar a decisão. O resto fica na planilha, para quem quiser. Uma mensagem com nove ressalvas esconde a que importa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-ressalva-que-importa",
            title: "A ressalva que importa",
            level: "pratica",
            prompt:
              "Você vai escrever: “Nos 4 domingos de março, 95 pessoas foram à Ilha”. A direção usará isso para decidir se mantém a casa aberta aos domingos. Qual ressalva entra na mensagem?",
            options: [
              {
                text: "Dois dos nomes estavam com a letra difícil e foram conferidos depois",
                correct: false,
                feedback: "Foi resolvido. Não muda o número nem a decisão.",
              },
              {
                text: "Num dos domingos houve mutirão, e só nesse dia entraram 50 das 95",
                correct: true,
                feedback:
                  "Muda tudo: num domingo comum, a casa recebe umas 15 pessoas. Quem decide precisa saber disso.",
              },
              {
                text: "A planilha pode ter algum erro, porque foi montada com certa pressa",
                correct: false,
                feedback:
                  "É desculpa, e não limite. Se há suspeita de erro, confira antes de mandar.",
              },
              {
                text: "O caderno de visitas não registra a idade de quem entra pela porta",
                correct: false,
                feedback: "É verdade, e não tem relação com abrir ou não aos domingos.",
              },
            ],
            hints: [
              "Para cada uma, pergunte: se fosse o contrário, a direção decidiria diferente?",
              "Uma delas faz o 95 parecer maior do que um domingo normal.",
            ],
            explain:
              "Sem o domingo do mutirão, foram 45 pessoas em três domingos, ou 15 em cada um. Uma ressalva dessas talvez mereça subir para a primeira frase: “num domingo comum, a Ilha recebe perto de 15 pessoas”.",
          },
        },
        {
          k: "texto",
          text: "Depois do limite, o que fazer. Pode ser uma recomendação (“telefonar a dez dos que não voltaram”), uma escolha que é de outra pessoa (“se 95 paga a luz do domingo, dá para manter”) ou um passo para saber mais. Diga quem, até quando e o que olhar em seguida. E não prometa efeito que ninguém viu: “deve ajudar, e contamos de novo em maio” é honesto; “vai resolver” não é.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "monte-a-mensagem",
            title: "Monte a mensagem",
            level: "pratica",
            prompt:
              "A mensagem sobre os sócios novos do Centro chegou embaralhada. Ponha na ordem desta aula: resposta com comparação, período e quem entrou, limite, o que fazer, onde está a conta.",
            items: [
              "Dos 48 sócios que entraram no Centro em janeiro, 18 fizeram uma retirada só, contra 10 dos 50 que entraram em outubro.",
              "Cada turma foi seguida por três meses, e quem nunca retirou nada não está entre os 18 nem entre os 10.",
              "O caderno não diz o motivo: alguns podem ter terminado a obra e estar satisfeitos.",
              "Sugerimos telefonar a dez dos 18 até o dia 20 e perguntar.",
              "Os números estão na planilha da rede, aba “novos”, células F2 e F3.",
            ],
            hints: [
              "O que a pessoa precisa saber se parar na primeira linha?",
              "O telefonema é a resposta ao que o caderno não diz, então vem logo depois dele.",
            ],
            explain:
              "São cinco frases, e cada uma responde a uma pergunta que o leitor faria: quanto? de quando e de quem? até onde vale? e agora? como eu confiro? Nenhuma delas conta como foi o seu trabalho.",
          },
        },
      ],
    },
    {
      id: "cortar-e-arredondar",
      title: "Cortar e arredondar",
      covers: ["an-primeira-resposta-escrita--redondo-ou-exato"],
      blocks: [
        {
          k: "texto",
          text: "Redondo ou exato? Depende do que a pessoa vai fazer. Para decidir se abre aos domingos, “perto de 15 pessoas” serve melhor que 15,25. Para acertar o caixa das multas, são 147 reais e 50 centavos, e “cerca de 150” é erro. Casas decimais demais também mentem um pouco: 45,1613% dos dias, tirado de um mês de 31, dá uma precisão que não existe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "um-em-cada-quantos",
            title: "Um em cada quantos?",
            level: "aquecimento",
            prompt:
              "Na Barra, 17 de 84 devoluções vieram sem limpeza. Para o mural, a frase será “cerca de 1 em cada ___ ferramentas volta suja”. Que número inteiro completa melhor?",
            answer: 5,
            tolerance: 0,
            unit: "ferramentas",
            hints: [
              "Divida o total pela parte: 84 por 17.",
              "Dá 4,94. Arredonde para o inteiro mais perto.",
            ],
            explain:
              "O “cerca de” avisa que foi arredondado. Na planilha continua 17 de 84, para quem quiser conferir. No mural, ninguém precisa de 20,2%.",
          },
        },
        {
          k: "texto",
          text: "Dentro do mesmo texto, seja coerente. Se março veio com uma casa decimal, fevereiro também vem. Se uma casa aparece em quantidade e a outra em porcentagem, ninguém consegue comparar as duas sem calculadora.",
        },
        {
          k: "texto",
          text: "Depois de escrever, corte. Sai o que não muda a leitura: os passos do trabalho, as dificuldades, a decimal que ninguém usa. E sai o adjetivo solto. “Preocupante” conta o seu sentimento, e não o do número. Se a comparação estiver na frase, o leitor se preocupa sozinho, na medida certa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-que-sai-da-mensagem",
            title: "O que sai da mensagem",
            level: "pratica",
            prompt:
              "Esta mensagem vai para a coordenadora da Barra, que precisa decidir se compra uma peça de reserva. Marque as linhas que podem sair sem que ela perca nada.",
            lang: "texto",
            code: `Em março, a betoneira da Barra ficou parada 14 dos 31 dias.
Comecei abrindo o caderno do conserto e depois passei tudo para a planilha.
Em fevereiro tinham sido 5 dos 28.
Isso é extremamente preocupante.
A conta inclui os dias em que ela esperou a peça chegar.
Tive um pouco de dificuldade com a letra de quem anotou.
A proporção exata é de 45,1612903%.
Proponho comprar a peça antes do mutirão de maio e contar de novo em junho.`,
            lines: [2, 4, 6, 7],
            hints: [
              "Ficam o número, a comparação, o que entrou na conta e a proposta. São quatro.",
              "Uma das que saem traz um número certo. Ele repete o que a primeira linha já disse melhor.",
            ],
            explain:
              "Sobram quatro linhas, e “14 de 31, contra 5 de 28” assusta mais que “extremamente preocupante”. A dificuldade com a letra só ficaria se tivesse deixado dúvida no resultado. Aí seria limite, e viria com o tamanho da dúvida.",
          },
        },
      ],
    },
    {
      id: "a-frase-que-se-refaz",
      title: "A conta vai junto",
      covers: ["an-primeira-resposta-escrita--a-conta-anexada"],
      blocks: [
        {
          k: "texto",
          text: "Quem duvida precisa chegar à conta sem pedir. Diga o arquivo, a aba, que é cada folha dele, e a célula. Melhor ainda é montar a própria frase na planilha. Você já usou `&` para colar um sinal numa célula. Ele cola qualquer coisa: texto entre aspas de um lado, endereço sem aspas do outro.",
        },
        {
          k: "tabela",
          caption: "Uma frase montada por fórmula",
          head: ["Célula", "O que está escrito", "O que se vê"],
          rows: [
            ["`B1`", "`31`", "31, os dias do mês"],
            ["`B2`", "`14`", "14, os dias parada"],
            ["`A4`", '`="A betoneira parou "&B2&" dias"`', "A betoneira parou 14 dias"],
          ],
        },
        {
          k: "texto",
          text: "Repare nos espaços dentro das aspas, antes e depois do número. Sem eles, sairia “parou14dias”.",
        },
        {
          k: "texto",
          text: "As aspas marcam onde o texto começa e onde termina. Leia a fórmula em pedaços: texto, endereço, texto. Entre um pedaço e outro, sempre um `&`. Se faltar um deles, a planilha recusa a fórmula inteira. Se sobrar aspas em volta do endereço, ela aceita, e escreve `B2` na frase.",
        },
        {
          k: "texto",
          text: 'Quando `B2` mudar para 16, a frase muda junto. Um cuidado: um resultado de divisão cola com todas as casas. `B2/B1*100` entraria como 45,1612903225806. Arredonde dentro da fórmula, com uma casa: `="Parou "&ARRED(B2/B1*100;1)&"% dos dias"` dá “Parou 45,2% dos dias”. O sinal de por cento é texto, e por isso vai entre aspas.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "cole-o-numero",
            title: "Cole o número na frase",
            level: "pratica",
            prompt:
              "Em `B4` deveria aparecer “Foram 9 recusas em 60 pedidos de extensão.”, montada por fórmula. O número de recusas, o de pedidos e o nome da ferramenta vêm das células. Quem escreveu a que está lá pôs os endereços dentro das aspas. Conserte.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["ferramenta", "pedidos", "recusas"], ["extensão", 60, 9]) | {"A4": "resposta"}}${FRASE}`,
            ),
            starter: formulas('B4: ="Foram C2 recusas em B2 pedidos de A2."'),
            solution: formulas('B4: ="Foram "&C2&" recusas em "&B2&" pedidos de "&A2&"."'),
            tests: [
              {
                name: "traz as recusas, os pedidos e a ferramenta",
                hint: "Feche as aspas antes de cada endereço e abra de novo depois. Entre um pedaço e outro vai um `&`. Confira os espaços.",
                expr: `falta("B4", "9|60|extensão") + trocados(9, 60)`,
                expect: "'não falta nada'",
              },
              {
                name: "se refaz com outra linha de dados",
                hint: "Aqui são 4 recusas em 25 pedidos de escada. Os três valores precisam vir das células.",
                expr: `falta("B4", "4|25|escada", {"A2": "escada", "B2": 25, "C2": 4}) + trocados(4, 25, {"A2": "escada", "B2": 25, "C2": 4})`,
                expect: "'não falta nada'",
              },
            ],
            hints: [
              'Comece com um pedaço só: `="Foram "&C2`. Rode, veja, e acrescente o próximo.',
              '`B4: ="Foram "&C2&" recusas em "&B2&" pedidos de "&A2&"."`',
            ],
            explain:
              'Dentro das aspas, `C2` são duas letras, como em `">G1"` duas aulas atrás. Fora delas, é o que está na célula. O pedaço final, `"."`, é só o ponto da frase.',
          },
        },
      ],
    },
    {
      id: "leia-em-voz-alta",
      title: "Leia em voz alta",
      covers: ["an-primeira-resposta-escrita--ler-em-voz-alta"],
      blocks: [
        {
          k: "texto",
          text: "Antes de mandar, leia em voz alta. Onde faltar fôlego, a frase está comprida: divida. Onde você precisar explicar com a mão, falta uma palavra. Uma frase com três vírgulas e dois números costuma ser duas.",
        },
        {
          k: "texto",
          text: "Troque também a palavra que só quem mexe com dados usa. “Taxa”, “base” e “variação” podem virar “de cada 100”, “de quantos” e “quanto mudou”. Quem conhece o termo não se ofende com a versão simples, e quem não conhece para de fingir que entendeu.",
        },
        {
          k: "texto",
          text: "Depois, o teste que vale mais: mostre a alguém que não viu a planilha e peça que repita com as palavras dela. Qual é o número? De quando? O que ficou de fora? O que se propõe? Não explique nada enquanto ela lê. Onde ela hesitar, o problema é do texto, e é lá que você mexe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-mensagem-do-mirante",
            title: "A mensagem do Mirante",
            level: "pratica",
            prompt:
              "Escreva a mensagem que a coordenadora do Mirante vai ler no ônibus. Suas anotações:\n- pedidos de lixadeira em março: 40\n- ficaram sem: 12\n- em fevereiro: 7 de 35\n- quem nem chegou a pedir não está anotado\n- o Centro tem uma lixadeira que ninguém usa\nUse até 600 letras, com o número na primeira frase. Feche com o que fazer e quando olhar de novo.",
            starter:
              "Oi! Analisei os pedidos de março do Mirante, cruzei com o caderno do conserto e a situação está preocupante. Posso ter errado alguma coisa.",
            rules: [
              {
                name: "Abre com o número e a base",
                must: [
                  "(?<![\\s\\S])[\\s\\S]{0,170}?(\\b(12|doze)\\b[^.\\n]{0,80}\\b(40|quarenta)\\b|\\b40 pedidos[^.\\n]{0,70}\\b12\\b|\\b40\\b[^.:\\n]{0,45}\\b12\\b[^.\\n]{0,15}(sem|recus|n[ãa]o)|30 ?%|30 por cento|(3|tr[êe]s) (em|de|a) cada (10|dez))",
                ],
                mustNot: [
                  "(?<![\\s\\S])[\\s\\S]{0,60}(analisei|cruzei|levantei|baixei|fiz um|fiz uma|comecei)",
                ],
                fix: "Comece por quantos ficaram sem, e de quantos: 12 de 40 pedidos. O que você fez para descobrir pode sair.",
              },
              {
                name: "Diz o mês e compara com o anterior",
                must: [
                  "mar[çc]o",
                  "\\b7\\b[^.\\n]{0,25}\\b35\\b|\\b35\\b[^.\\n]{0,40}\\b7\\b|20 ?%|20 por cento|(2|dois|1|um) (em|de|a)( cada)? (10|dez|5|cinco)\\b|\\b1/5\\b|10 pontos",
                ],
                fix: "Diga que é de março e ponha fevereiro ao lado: 7 de 35.",
              },
              {
                name: "Traz o limite, sem desculpa",
                must: [
                  "desist|(nem|sequer|n[ãa]o)( se)? (chegou|chegaram|pediu|pediram|pede|pedem|vieram|veio|tentou|tentaram|perguntou|perguntaram|procurou|procuraram|fez pedido|fizeram pedido|fez o pedido|fizeram o pedido)|(nem|sequer) (foi|foram)|deix(ou|aram) de (pedir|vir)|sem (pedir|perguntar|tentar)|antes de pedir|n[ãa]o est([áa]|[ãa]o) anotad|sem registro|n[ãa]o (temos|h[áa]) registro|quant[oa]s [^.\\n]{0,50}(foram|foi) embora|nem todo mundo (que )?(precis|ped|faz|fez|anot)|s[óo] (conta|contamos|contei|tem|temos|mostra|inclui|entra|entram|traz|vale)[^.\\n]{0,25}(pediu|pediram|pedidos feitos|anotad|registrad)",
                ],
                mustNot: [
                  "posso ter errado|preliminar|desculp|n[ãa]o tenho certeza|se n[ãa]o me engano",
                ],
                fix: "Diga o que o número não alcança: quem nem chegou a pedir não está anotado. Sem pedir desculpa.",
              },
              {
                name: "Propõe o que fazer e quando olhar de novo",
                must: [
                  "\\b((lev|mand|emprest|us|compr|envi|pass|busc|troc)[áa]-l[ao]s?|pedi-l[ao]s?|lev(ar|e|amos|em)|tra(zer|zê-la|ga|zemos|gam|z)|emprest(ar|a|e|em|amos|ada|ado)|mand(ar|e|em)|pass(ar|e|em) (a|para|uma|essa|ess[ae] a)|busc(ar|á-la|que|amos)|peg(ar|ue|amos)|us(ar|e|em)|ced(er|a|e)|compr(ar|e|em|amos)|troc(ar|amos|a|ando)|divid(ir|am|a|imos)|combin(ar|e|amos|em)|envi(ar|e|em|a)|solicit(ar|e|em|amos)|fic(ar|amos) com|aproveit(ar|e|em|amos)|compartilh(ar|e|em|amos))(?![a-zà-ú])|transfer|desloc|remanej|realoc|pe([çc][oa]|dir|dimos)\\b[^.\\n]{0,40}centro",
                  "abril|maio|junho|fim do m[êe]s|m[êe]s que vem|pr[óo]ximo m[êe]s|semanas?|\\bdia \\d|daqui a|em \\d+ dias|\\d+/\\d+",
                ],
                fix: "Proponha um passo, como trazer a lixadeira que está sem uso no Centro, e diga em que mês contar de novo.",
              },
              {
                name: "Cabe no telefone: entre 120 e 600 letras",
                minChars: 120,
                maxChars: 600,
                fix: "Deixe a mensagem com 120 a 600 letras. Se passou, corte passos e adjetivos.",
              },
            ],
            model:
              "Em março, 12 dos 40 pedidos de lixadeira no Mirante ficaram sem, contra 7 de 35 em fevereiro. A conta usa os pedidos anotados de 1º a 31 de março. Quem nem chegou a pedir não aparece, então a falta real pode ser maior. O Centro tem uma lixadeira parada: sugiro trazê-la na primeira semana de abril e contar de novo no fim do mês.",
            hints: [
              "Primeira frase: quantos ficaram sem, de quantos, em que mês e em que casa.",
              "O limite está nas suas anotações, na quarta linha. A proposta está na quinta.",
              "Quando contar de novo? Escolha um mês e escreva.",
            ],
            explain:
              "A plataforma procura as partes, e não lê a sua mensagem como a coordenadora leria. Para isso, faça o teste do fim do capítulo. De 7 em 35 para 12 em 40 são 20% e 30%: se quis escrever “10 pontos percentuais a mais”, está certo também.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "frase-que-se-refaz",
    title: "A frase que se refaz",
    level: "desafio",
    prompt:
      "O boletim sai todo mês com a mesma frase, e alguém digita os números à mão. Monte em `B5`, com `&`, uma frase que se atualize sozinha. Ela deve trazer:\n- a taxa de atraso do mês da linha 3, em porcentagem, com uma casa decimal;\n- os atrasos e as devoluções desse mês;\n- a taxa do mês da linha 2, para comparar;\n- os nomes dos dois meses, vindos das células.\nA redação é sua.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["mês", "atrasos", "devoluções"], ["fevereiro", 20, 250], ["março", 30, 300]) | {"A5": "resposta"}}${FRASE}`,
    ),
    starter: formulas('B5: ="Os atrasos subiram para "&B3/C3&"."'),
    solution: formulas(
      'B5: ="Em "&A3&", "&ARRED(B3/C3*100;1)&"% das devoluções atrasaram ("&B3&" de "&C3&"); em "&A2&" foram "&ARRED(B2/C2*100;1)&"%."',
    ),
    tests: [
      {
        name: "o mês, a taxa, os atrasos e as devoluções",
        hint: "Em março foram 10%, ou 30 de 300. A taxa precisa vir em porcentagem, e não como 0,1.",
        expr: `falta("B5", "março|10|30|300")`,
        expect: "'não falta nada'",
      },
      {
        name: "o mês de comparação, com a taxa dele",
        hint: "Em fevereiro foram 8%. Junte o nome do mês, que está em `A2`, e a conta da linha 2.",
        expr: `falta("B5", "fevereiro|8")`,
        expect: "'não falta nada'",
      },
      {
        name: "no mês que vem, a frase se refaz, com uma casa decimal",
        hint: "Aqui os meses são abril (3 de 18) e maio (7 de 21). Use `ARRED(…;1)` nas duas taxas e os endereços para o resto, inclusive o nome dos meses.",
        expr: `falta("B5", "maio|33,3|7|21|abril|16,7", {"A2": "abril", "B2": 3, "C2": 18, "A3": "maio", "B3": 7, "C3": 21})`,
        expect: "'não falta nada'",
      },
    ],
    hints: [
      'Monte aos poucos e rode a cada pedaço: `="Em "&A3&", "` primeiro, a taxa depois.',
      "A taxa com uma casa: `ARRED(B3/C3*100;1)`. O sinal `%` vem colado em seguida, entre aspas.",
      'Para a comparação: `&"; em "&A2&" foram "&ARRED(B2/C2*100;1)&"%."`',
    ],
    explain:
      "A plataforma confere se os números e os nomes estão na frase, e não se cada um está ao lado do seu par. Leia em voz alta para saber. Se escreveu “subiram”, repare: num mês de queda, a frase continuaria dizendo que subiu. Uma redação neutra, como “foram 10%, contra 8%”, serve para qualquer mês.",
  },
  recap: [
    "A primeira frase traz a resposta, com quantidade e base. O método vem depois, se vier.",
    "Período e quem ficou de fora vão dentro do texto, porque a mensagem viaja sem você.",
    "Limite diz até onde o número vai. Desculpa só enfraquece.",
    "Feche com um passo, um responsável e a data de olhar de novo.",
    "Frase montada com `&` e `ARRED` se refaz; número redigitado envelhece calado.",
    "Peça a alguém que repita o que entendeu, sem ajudar.",
  ],
};
