import type { Lesson } from "@/domain/lesson";

// Conferido em: Dunlosky e outros (2013), revisão de dez técnicas de estudo; manual do Anki
// (importação de texto); gerador de plano e estado salvo deste site (15% de revisão, voltas em 1, 3
// e 8 semanas, rascunhos fora do JSON); documentação do driver w1_therm no kernel
// do Linux (DS18B20: 85 °C é o valor ao ligar, sinal de medida que não aconteceu).
export const lesson: Lesson = {
  topicId: "como-estudar-engenharia",
  opening:
    'Na terça, o LED acendeu do jeito certo. No sábado você monta tudo de novo e ele mal aparece. Abre o caderno e lê: "funcionou com o outro resistor". Qual outro? Passaram quatro dias, e quem escreveu essa linha foi você.',
  goal: "No fim você acha o que falta no registro de um experimento, monta um plano que cabe na sua semana, corta um problema até o menor caso que ainda falha e escreve um pedido de ajuda que se responde sem perguntas de volta.",
  chapters: [
    {
      id: "qual-outro-resistor",
      title: "Qual outro resistor?",
      covers: [
        "como-estudar-engenharia--pratica-deliberada",
        "como-estudar-engenharia--caderno-de-engenharia",
      ],
      blocks: [
        {
          k: "texto",
          text: "Assistir a alguém montar um circuito dá a sensação de saber montar. A bancada desfaz isso em um minuto. O que constrói habilidade é um ciclo curto: escolher uma meta que dê para medir, arriscar um palpite, tentar, ver o resultado na hora e corrigir aquele erro específico. Se tudo sai certo na primeira, estava fácil. Se nada sai em meia hora, corte a meta ao meio.",
        },
        {
          k: "texto",
          text: 'A parte difícil é achar quem responda na hora. Em engenharia, quase sempre existe: o compilador, um teste, um instrumento de medida. "Estudar LED" não é meta, porque ninguém consegue dizer se você terminou. "Fazer o LED receber entre 8 e 12 mA" é.',
        },
        {
          k: "texto",
          text: "Experimente agora, sem saber eletrônica. LED é uma lâmpada pequena que queima com corrente demais. Quem segura a corrente é um resistor ligado em série, ou seja, no mesmo caminho. O valor dele se mede em ohms (`Ω`), e a corrente, em miliampères (`mA`). Antes de mexer, anote um palpite: resistor maior dá mais luz ou menos?",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "circuito",
            id: "palpite-e-medida",
            title: "Palpite, medida, correção",
            level: "aquecimento",
            prompt:
              "Uma fonte de 5 V alimenta um LED vermelho de 2 V. Escreva seu palpite num papel, mude o resistor e veja a corrente mudar. Pare quando as duas metas passarem, e anote o valor que passou e a corrente medida.",
            circuit: { model: "led", vin: 5, vf: 2 },
            goals: [
              { name: "Dá para ver do outro lado da mesa", measure: "current", min: 8, unit: "mA" },
              { name: "Longe do limite do LED", measure: "current", max: 12, unit: "mA" },
            ],
            solution: { r: 300 },
            hints: [
              "Mude só o resistor e olhe só a corrente. Ela subiu ou desceu?",
              "Resistor maior, corrente menor. Se passou de 12 mA, suba o valor; se faltou, desça.",
              "Entre 270 e 360 Ω as duas metas passam.",
            ],
            explain:
              "Você acabou de fazer o ciclo inteiro: palpite, medida, correção. Repare que nenhuma fórmula foi precisa para descobrir que as duas grandezas andam em sentidos contrários. Quando a fórmula chegar, na aula de física, ela vai explicar uma coisa que você já viu acontecer.",
          },
        },
        {
          k: "texto",
          text: "O caderno de engenharia guarda esse ciclo. Pode ser papel ou um arquivo de texto, com uma entrada por sessão: data, objetivo, hipótese, montagem, medidas, resultado, conclusão e próximo passo. O teste de uma boa entrada é duro: outra pessoa repete o que você fez sem mandar mensagem. Essa outra pessoa costuma ser você, um mês depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-entrada-de-terca",
            title: "A entrada de terça",
            level: "pratica",
            prompt:
              "Esta é a entrada do caderno da abertura, um pouco mais completa. Marque todas as linhas que obrigariam outra pessoa a perguntar alguma coisa antes de repetir o experimento ou conferir o resultado.",
            lang: "texto",
            code: `Data: 10/03/2026, 19h40
Objetivo: ver o LED aceso a 2 m, com no maximo 12 mA
Hipotese: com um resistor menor, a corrente sobe
Montagem: fonte de 5,0 V, LED vermelho e resistor em serie
Teste 1: resistor de 1 kohm, 3,0 mA, nao se ve a 2 m
Teste 2: com o outro resistor, da para ver a 2 m
Corrente no teste 2: 9
Conclusao: funcionou
Proximo passo: repetir o teste 2 com o LED azul`,
            lines: [6, 7, 8],
            hints: [
              "Leia uma linha por vez e pergunte: com isto eu consigo comprar a peça, montar e comparar o número?",
              "Um resistor não tem valor, um número não tem unidade, e uma frase não diz o que deu certo.",
            ],
            explain:
              'O teste 1 está bem escrito, e o 2 mostra o que acontece quando a pressa chega: dá certo, e a gente para de anotar. A conclusão boa responde à hipótese, com número: "com 330 Ω a corrente subiu de 3,0 para 9,1 mA e o LED aparece a 2 m". Nove o quê, aliás? Um dia alguém lê 9 A.',
          },
        },
      ],
    },
    {
      id: "lembrar-antes-de-olhar",
      title: "Lembrar antes de olhar",
      covers: [
        "como-estudar-engenharia--recuperacao-ativa-e-revisao-espacada",
        "como-estudar-engenharia--explicar-para-aprender",
      ],
      blocks: [
        {
          k: "pense",
          question:
            "Sem voltar a página: quais são as oito partes de uma entrada do caderno? Conte nos dedos antes de abrir.",
          answer:
            "Data, objetivo, hipótese, montagem, medidas, resultado, conclusão e próximo passo. Se faltaram três, você acabou de descobrir quais estudar, e isso reler não teria contado.",
        },
        {
          k: "texto",
          text: "Reler engana porque o texto vai ficando familiar, e familiar parece sabido. Uma revisão de 2013 comparou dez técnicas de estudo. Testar-se e espalhar o estudo no tempo ficaram com a avaliação mais alta. Reler e sublinhar ficaram com a mais baixa.",
        },
        {
          k: "texto",
          text: "Juntando as duas primeiras, sai o cartão de revisão: pergunta na frente, resposta atrás, e um programa que decide quando ele volta. O Anki, que é software livre, faz isso no computador. O cartão que você acerta reaparece depois de um intervalo cada vez maior; o que você erra volta logo. Dez minutos por dia bastam, e são mais úteis que uma hora no domingo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quais-cartoes-ficam",
            title: "Quais cartões ficam no baralho?",
            level: "pratica",
            prompt:
              "Você escreveu cinco cartões depois do primeiro capítulo. Marque os que vão funcionar: os que fazem uma pergunta só, com uma resposta que dá para conferir ao virar.",
            options: [
              {
                text: "Frente: O resistor em série com o LED aumentou. O que acontece com a corrente? Verso: Diminui.",
                correct: true,
                feedback:
                  "Uma pergunta, uma resposta, e ela cobra o que você viu acontecer na bancada.",
              },
              {
                text: "Frente: LED. Verso: um parágrafo copiado da aula.",
                correct: false,
                feedback:
                  "Não há pergunta. Você vai virar, achar o parágrafo familiar e marcar como sabido: é reler com mais cliques.",
              },
              {
                text: "Frente: Por que o LED precisa de um resistor em série? Verso: Porque ele queima com corrente demais, e o resistor a segura.",
                correct: true,
                feedback: "Pergunta de porquê é ótima, desde que a resposta caiba numa frase sua.",
              },
              {
                text: "Frente: Cite as oito partes do caderno. Verso: a lista completa.",
                correct: false,
                feedback:
                  "São oito fatos num cartão. Quem lembra sete marca errado e revê tudo; quem marca certo esquece o oitavo para sempre. Quebre em cartões menores.",
              },
              {
                text: "Frente: Em que unidade se mede a corrente que passou pelo LED? Verso: Em miliampères (mA).",
                correct: true,
                feedback: "Curto e exato. É o tipo de fato que trava uma conta quando falta.",
              },
            ],
            hints: [
              "Cubra o verso com a mão. Você saberia dizer se a sua resposta bateu?",
              "Se dá para acertar pela metade, o cartão tem mais de um fato.",
            ],
            explain:
              "Escreva o cartão com as suas palavras, logo depois do tópico, enquanto lembra o que confundiu. Para passar muitos de uma vez, o Anki importa um arquivo de texto com uma linha por cartão e um separador, como ponto e vírgula, entre a frente e o verso. Salve em UTF-8, ou os acentos chegam quebrados.",
          },
        },
        {
          k: "texto",
          text: 'Cartão cobra fatos. Para saber se você entendeu, explique. Escreva em cinco linhas, para alguém que nunca viu um LED, por que o resistor está ali. Desenhe os blocos: fonte, resistor, LED, e uma seta para a corrente. Em algum ponto a frase vai travar ou virar "aí ele controla a energia". Volte à fonte exatamente nesse ponto, e só nele.',
        },
      ],
    },
    {
      id: "o-que-vem-antes-do-que",
      title: "O que vem antes do quê",
      covers: [
        "como-estudar-engenharia--usar-este-roadmap",
        "como-estudar-engenharia--prioridades",
      ],
      blocks: [
        {
          k: "texto",
          text: "Este roadmap se lê de dois jeitos. As fases são a ordem sugerida, da base ao emprego. As trilhas cortam as fases por assunto: fundamentos, computação, hardware, embarcados, sinais e controle, segurança, IA e carreira. Se você quer chegar logo a um assunto, siga a trilha dele, mas obedeça aos pré-requisitos: cada tópico mostra o que pede antes e o que libera depois.",
        },
        {
          k: "tabela",
          caption: "As três prioridades, e o que fazer com cada uma",
          head: ["Prioridade", "O que é", "Quando estudar"],
          rows: [
            ["Essencial", "A base que outros tópicos cobram", "Primeiro, na ordem"],
            [
              "Diferencial",
              "Amplia o repertório e rende projeto para mostrar",
              "Depois da base da fase",
            ],
            ["Avançado", "Especialização", "Quando você souber para que quer"],
          ],
        },
        {
          k: "texto",
          text: 'Na página do roadmap há filtros por fase, trilha e prioridade. Ligue "essencial" e a lista encolhe para o que não dá para pular. Quando um tópico avançado chamar a atenção, não brigue com a vontade: abra, veja o que ele pede e use essa lista como caminho.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "do-kicad-para-tras",
            title: "Do desenho da placa para trás",
            level: "pratica",
            prompt:
              "Você quer desenhar a própria placa de circuito. O tópico é este, e o que cada um pede antes está na lista. Ponha os seis na ordem em que dá para estudar.\n- Esquemáticos e PCB com KiCad pede Eletrônica essencial e Fontes de alimentação.\n- Fontes de alimentação pede Eletrônica essencial.\n- Eletrônica essencial pede Análise de circuitos.\n- Análise de circuitos pede Física da eletricidade e Matemática.\n- Física da eletricidade pede Matemática.",
            items: [
              "Matemática para engenharia",
              "Física da eletricidade",
              "Análise de circuitos",
              "Eletrônica essencial",
              "Fontes de alimentação",
              "Esquemáticos e PCB com KiCad",
            ],
            hints: [
              "Comece pelo fim: escreva o objetivo embaixo e, acima dele, o que ele pede.",
              "O primeiro da fila é o único que não pede nada.",
            ],
            explain:
              "Andar do objetivo para trás transforma um roadmap de dezenas de tópicos em um caminho de seis. Matemática deixa de ser obstáculo e vira o primeiro passo da sua placa. Vale para qualquer meta: escolha o destino e suba pela lista de pré-requisitos até chegar a algo que você já sabe.",
          },
        },
      ],
    },
    {
      id: "quantas-horas-cabem",
      title: "Quantas horas cabem na sua semana",
      covers: [
        "como-estudar-engenharia--plano-semanal",
        "como-estudar-engenharia--rotina-sustentavel",
      ],
      blocks: [
        {
          k: "texto",
          text: "A página do plano faz três perguntas: quantas horas por semana, qual escopo (só essenciais, essenciais e diferenciais, ou tudo) e quando você começa. Com isso ela distribui os tópicos respeitando os pré-requisitos, põe no máximo dois por semana e separa 15% do tempo para revisão. Cada tópico terminado volta para rever uma, três e oito semanas depois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quando-acaba-a-fase",
            title: "Quando a primeira fase acaba?",
            level: "pratica",
            prompt:
              "A fase 0 tem seis tópicos essenciais, de 6, 30, 20, 15, 6 e 6 horas. Você tem 4 horas por semana, e 15% delas vão para revisão. Em qual semana a fase termina? Responda com um número inteiro.",
            answer: 25,
            tolerance: 0,
            unit: "semana",
            hints: [
              "Some as horas dos tópicos. Depois descubra quantas horas da semana sobram para conteúdo novo.",
              "Sobram 85% de 4 horas. O estudo dividido por isso não dá um número inteiro: a sobra também ocupa uma semana.",
              "São 83 horas, a 3,4 por semana: 24,4.",
            ],
            explain:
              "Termina na semana 25. Quem divide 83 por 4 promete a si mesmo a semana 21 e, na 22, acha que fracassou. O plano estava errado, não a pessoa. Com 10 horas por semana seriam 10 semanas; com 5, vinte. Escolha o número que você cumpre numa semana ruim.",
          },
        },
        {
          k: "texto",
          text: "Quatro sessões de uma hora valem mais que uma de quatro: cada volta obriga você a lembrar onde parou. Dentro da sessão, um bloco de foco com o celular longe, uma pausa curta de pé, outro bloco. Pare escrevendo o próximo passo no caderno, porque começar é a parte cara. E não pague hora de estudo com hora de sono: no dia seguinte você relê o que já tinha lido.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Você vai parar por três semanas",
          text: "Prova, mudança, gripe. Combine agora como volta: a primeira sessão tem 30 minutos e só revisa. Nela você passa os cartões atrasados, lê a última entrada do caderno e refaz um exercício que já tinha acertado. Depois mude a data de início ou o ritmo no plano. Tentar compensar as horas perdidas é o jeito mais comum de parar de vez.",
        },
      ],
    },
    {
      id: "onde-mora-o-progresso",
      title: "Onde mora o seu progresso",
      covers: ["como-estudar-engenharia--progresso-no-navegador"],
      blocks: [
        {
          k: "texto",
          text: "Este site não tem cadastro. O que você marca fica no `localStorage`, um espaço que o navegador reserva para cada site dentro do seu computador. Isso é bom para a privacidade e tem um preço: o progresso existe em um lugar só. Outro navegador, outro perfil ou o celular começam do zero. Janela anônima esquece tudo ao fechar, e limpar os dados do site apaga tudo.",
        },
        {
          k: "texto",
          text: "A saída é o botão `Exportar`, que gera um arquivo JSON, texto simples com o que você concluiu, marcou e anotou. `Importar` lê esse arquivo em outra máquina, mostra uma prévia e troca o progresso de lá pelo do arquivo. O que você digitou dentro dos exercícios é rascunho e não vai junto: resposta que você quer guardar, copie para o caderno.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-notebook-formatado",
            title: "O notebook formatado",
            level: "aquecimento",
            prompt:
              "Você estudou três semanas no notebook do trabalho. Na sexta, exportou o JSON para um pendrive. No domingo, concluiu mais dois tópicos no mesmo notebook. Na segunda, ele foi formatado. Em casa, você importa o arquivo do pendrive. O que aparece?",
            options: [
              {
                text: "Tudo, porque o site sincroniza quando a internet volta",
                correct: false,
                feedback:
                  "Não há conta nem servidor guardando o seu progresso. Ele só sai da máquina quando você exporta.",
              },
              {
                text: "O progresso até sexta",
                correct: true,
                feedback:
                  "O arquivo é uma fotografia do momento em que foi gerado. Os dois tópicos de domingo só existiam no disco apagado: marque-os de novo.",
              },
              {
                text: "Nada, porque o arquivo só abre no navegador que o criou",
                correct: false,
                feedback:
                  "O JSON é texto e foi feito para viajar. Qualquer navegador com o site aberto importa.",
              },
              {
                text: "Tudo, se você usar o mesmo navegador em casa",
                correct: false,
                feedback:
                  "O nome do navegador não importa. O armazenamento fica no disco daquela máquina, e ele foi apagado.",
              },
            ],
            hints: [
              "Em que lugares o progresso de domingo existiu?",
              "O arquivo muda sozinho depois de exportado?",
            ],
            explain:
              "Exporte no fim de cada semana, junto com a última entrada do caderno, e guarde o arquivo fora do computador em que você estuda. Vale para tudo o que fica só no navegador ou só numa máquina: cópia que você nunca testou restaurar ainda é esperança.",
          },
        },
      ],
    },
    {
      id: "o-menor-caso-que-falha",
      title: "O menor caso que ainda falha",
      covers: ["como-estudar-engenharia--exemplo-minimo-reproduzivel"],
      blocks: [
        {
          k: "texto",
          text: "Um dia o LED não acende e nada do que você sabe explica. Antes de pedir ajuda, reduza. O exemplo mínimo reproduzível é o menor circuito ou programa que ainda mostra o defeito. Tire uma parte e teste. O defeito continua? A parte era inocente, e fica de fora. Sumiu? Devolva: o problema passa por ela.",
        },
        {
          k: "texto",
          text: "Tirar aos pedaços rende mais do que parece. Se você corta metade de cada vez, 1.024 linhas viram uma em dez cortes. E é comum achar a causa no meio do caminho, sem ter perguntado nada a ninguém.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "corte-ate-sobrar-o-defeito",
            title: "Corte até sobrar o defeito",
            level: "pratica",
            prompt:
              "Este programa devia mostrar `media 25.0` e mostra `media 20.0`. Você não precisa saber Python nem consertar: só apague linhas, rode e olhe a saída.\n- O defeito tem de continuar aparecendo, igual.\n- Tudo o que não muda a saída sai: rede, tela, cartão e variáveis que ninguém usa.\n- Uma linha com recuo pertence à linha de cima que termina em dois-pontos. As duas saem juntas.",
            setup: `USO = []


def ligar_wifi(rede):
    USO.append("wifi")


def mostrar_na_tela(texto):
    USO.append("tela")


def gravar_no_cartao(valor):
    USO.append("cartao")
`,
            starter: `ligar_wifi("bancada")
cidade = "Recife"
leituras = [24, 26, 25, 25]
maior = max(leituras)
mostrar_na_tela(cidade)
soma = sum(leituras)
for valor in leituras:
    gravar_no_cartao(valor)
media = soma / 5
mostrar_na_tela(maior)
print("media", media)
`,
            solution: `leituras = [24, 26, 25, 25]
soma = sum(leituras)
media = soma / 5
print("media", media)
`,
            tests: [
              {
                name: "o defeito continua na saída",
                stdout: "media 20.0",
                hint: "Se apareceu um erro, você tirou uma linha de que outra dependia. Devolva a última que saiu.",
              },
              {
                name: "a média ainda vem das leituras, com a mesma conta errada",
                expr: "soma == sum(leituras) and media == soma / 5",
                expect: "True",
                hint: "Só apague linhas. Trocar a conta esconde o defeito que você quer mostrar.",
              },
              {
                name: "as leituras são as do programa, e o laço saiu inteiro",
                expr: "leituras == [24, 26, 25, 25] and 'valor' not in globals()",
                expect: "True",
                hint: "Não mude nenhuma linha, só apague. E o `for` sai junto com a linha recuada dele.",
              },
              {
                name: "a rede ficou de fora",
                expr: "'wifi' in USO",
                expect: "False",
              },
              {
                name: "a tela ficou de fora",
                expr: "'tela' in USO",
                expect: "False",
                hint: "São duas chamadas a `mostrar_na_tela`.",
              },
              {
                name: "o cartão ficou de fora",
                expr: "'cartao' in USO",
                expect: "False",
              },
              {
                name: "não sobrou variável que ninguém usa",
                expr: "[n for n in ('cidade', 'maior') if n in globals()]",
                expect: "[]",
                hint: "Procure o nome antes do sinal de igual. Se ele não aparece em mais nenhuma linha, saia com ela.",
              },
            ],
            hints: [
              "Apague a primeira linha e rode. A saída mudou? Então repita com a seguinte.",
              "Quando a tela sai, `cidade` e `maior` perdem o único uso.",
              "Sobram quatro linhas: as leituras, a soma, a média e o `print`.",
            ],
            explain:
              "Com quatro linhas na frente, o defeito quase grita: são quatro leituras, e a conta divide por 5. Em onze linhas ele se escondia atrás de rede, tela e cartão, que nunca tiveram culpa. Quem recebe um exemplo desse tamanho responde em um minuto, e às vezes você nem chega a enviar.",
          },
        },
        {
          k: "texto",
          text: "Em volta do exemplo vão os fatos que quem ajuda não tem como adivinhar: o que você queria, o que esperava, o que apareceu, a mensagem de erro inteira em texto (foto de tela ninguém copia), a placa, a versão das ferramentas e o que você já tentou. O lugar certo é o fórum oficial ou a página de issues do projeto. O título diz o sintoma.",
        },
      ],
    },
    {
      id: "a-ia-pergunta",
      title: "A IA pergunta, você responde",
      covers: ["como-estudar-engenharia--ia-como-tutor"],
      blocks: [
        {
          k: "texto",
          text: "Pedir a resposta pronta à IA é a versão moderna de copiar do colega: a tarefa fica feita, e você continua sem saber. Inverta os papéis. Você escreve a primeira versão, mesmo torta, e a IA faz o que um bom tutor faz: pergunta o que você já sabe, aponta em qual passo você errou, propõe um exercício um pouco mais difícil.",
        },
        {
          k: "comparacao",
          left: {
            title: "Atalho",
            verdict: "evite",
            text: '"Qual resistor uso para um LED de 2 V em 5 V?" Chega um número. Amanhã o LED é outro, e você pergunta de novo.',
          },
          right: {
            title: "Tutor",
            verdict: "prefira",
            text: '"Achei 300 Ω por este caminho. Não me dê a resposta: diga se algum passo está errado e me faça uma pergunta para eu descobrir por quê."',
          },
        },
        {
          k: "texto",
          text: "Dois cuidados. A IA erra com a mesma segurança com que acerta, então todo fato técnico passa pela documentação oficial antes de entrar no caderno ou num cartão. E o que você cola sai da sua máquina: senha, chave e código de empresa ficam de fora, sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-mensagem-para-a-ia",
            title: "Antes de apertar enviar",
            level: "pratica",
            prompt:
              "Esta é a mensagem que você ia mandar para a IA. Marque todas as linhas que devem sair: as que fazem a IA estudar no seu lugar e as que entregam o que não é dela.",
            lang: "texto",
            code: `Estou aprendendo a escolher o resistor de um LED.
O LED e de 2 V, a fonte e de 5 V, e quero 10 mA.
Achei 300 ohms: sobram 3 V no resistor, e 3 / 0,010 = 300.
Diga em que passo errei, se errei, sem refazer a conta.
Aproveite e escreva o relatorio do desafio para eu entregar.
Para dar contexto, segue o codigo da empresa em que estagio.
A senha do Wi-Fi da bancada e girassol-42, se precisar.
Depois me faca uma pergunta um pouco mais dificil.
Diga em que documento oficial eu confirmo a formula.`,
            lines: [5, 6, 7],
            hints: [
              "Separe em três montes: o que ajuda a corrigir você, o que faz por você e o que não deveria sair do seu computador.",
              "Uma linha pede o trabalho pronto. Duas entregam segredo.",
            ],
            explain:
              "O que sobra é uma mensagem de quem está aprendendo: o objetivo, a tentativa com o raciocínio à mostra, um pedido de correção e uma fonte para conferir. Mostrar o raciocínio é o que permite achar o passo errado. Só com o número final, a IA teria de adivinhar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "o-pedido-que-se-responde",
    title: "O pedido que se responde sozinho",
    level: "desafio",
    prompt:
      'Um colega mandou no grupo: "meu sensor não funciona, alguém ajuda???", com uma foto tremida. Você ligou para ele e anotou:\n- Placa Raspberry Pi Pico, com MicroPython 1.24.\n- Sensor de temperatura DS18B20. A sala está a uns 25 °C.\n- Toda leitura mostra `85.0`, sem mensagem de erro.\n- O programa tinha 140 linhas. Com 6, sem Wi-Fi e sem tela, ainda mostra `85.0`.\n- Ele já trocou o fio e o pino, e nada mudou.\nReescreva o pedido para publicar em um fórum. A primeira linha é o título e diz o sintoma, com o número. O texto traz o que ele esperava e o que apareceu, a placa e a versão, o tamanho do menor exemplo e o que já foi tentado.',
    starter: "Meu sensor não funciona, alguém ajuda???\n\nJá tentei de tudo.",
    rules: [
      {
        name: "O título diz o sintoma, com o número",
        must: [
          "(?<![\\s\\S])\\s*[^\\n]*(?:sensor|ds18b20|temperatura|leitura|term[ôo]metro)[^\\n]*",
          "(?<![\\s\\S])\\s*[^\\n]*(?:85|oitenta e cinco)",
        ],
        fix: "Quem abre a lista do fórum só vê a primeira linha. Diga nela qual peça e que número aparece.",
      },
      {
        name: "Esperado e obtido estão lado a lado",
        must: ["(?:\\b25|vinte e cinco)", "\\n[\\s\\S]*(?:85|oitenta e cinco)"],
        fix: "Conte no texto quanto a leitura devia dar e quanto deu. Um número sem o outro não mostra defeito.",
      },
      {
        name: "Placa e versão aparecem",
        must: ["\\bpico\\b", "micro\\s?python", "(?<!\\d)1[.,]24(?!\\d)"],
        fix: "Diga qual placa e qual versão do MicroPython. É a primeira coisa que perguntariam de volta.",
      },
      {
        name: "Conta que o menor exemplo ainda falha",
        must: [
          "(?:\\b6|\\bseis)\\s+(?:\\p{L}+\\s+)?linhas|linhas[^\\n]{0,30}(?:\\b6\\b|\\bseis\\b)",
        ],
        fix: "Ele cortou o programa e o defeito ficou. Diga com quantas linhas isso ainda acontece.",
      },
      {
        name: "Diz o que já foi tentado",
        must: [
          "\\bfios?\\b|\\bfia[çc][ãa]o|\\bcabo|\\bcabeamento|\\bjumper",
          "\\bpino|\\bpinagem|\\bportas?\\b|\\bGP(?:IO|\\d)",
          "\\b(?:troc|troqu|mud(?!ou\\b)|test|tent|ref[ei]|outr[oa]|nov[oa]|subst|usei|descart|elimin|experiment|confer|verifi|n[ãa]o (?:é|era|foi)|nem\\b)",
        ],
        fix: 'Liste as duas trocas que ele fez. Sem isso, a primeira resposta vai ser "troque o fio".',
      },
    ],
    model:
      "DS18B20 no Raspberry Pi Pico sempre lê 85.0\n\nQuero ler a temperatura da sala, que está perto de 25 °C. Toda leitura mostra 85.0, desde a primeira, e não aparece mensagem de erro.\n\nPlaca Raspberry Pi Pico, MicroPython 1.24, um sensor DS18B20.\n\nReduzi o programa de 140 para 6 linhas, sem Wi-Fi e sem tela, e o resultado é o mesmo. O código está logo abaixo.\n\nJá troquei o fio e o pino do sensor. Nada mudou.",
    hints: [
      "Comece pelo título: que frase curta faria um especialista clicar?",
      "Depois responda, uma linha para cada: o que ele queria ver, o que viu, com que placa e versão, com quantas linhas, o que já trocou.",
    ],
    explain:
      "Com esse título, quem conhece a peça responde antes de abrir: 85 °C é o valor que o DS18B20 mostra ao ser ligado, antes de medir qualquer coisa. Ou o programa lê cedo demais, ou a medida não chegou a acontecer, e a busca começa por aí. A foto tremida escondia o único dado que importava. A plataforma confere só se cada parte está presente; peça a alguém que leia e diga o que ainda perguntaria.",
  },
  recap: [
    "Meta de estudo é a que dá para medir. Palpite antes, resultado na hora, correção do erro específico.",
    "Uma entrada do caderno está boa quando outra pessoa repete o experimento sem perguntar nada: valores, unidades e critério.",
    "Tente lembrar antes de olhar, e espalhe as revisões. Cartão bom tem uma pergunta e uma resposta.",
    "Escolha o ritmo que cabe numa semana ruim, e já combine consigo como voltar depois de uma parada.",
    "O progresso mora neste navegador. Exporte o JSON toda semana.",
    "Antes de pedir ajuda, corte até o menor caso que ainda falha e escreva esperado, obtido, versões e tentativas.",
  ],
};
