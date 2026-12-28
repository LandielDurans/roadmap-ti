import type { Lesson } from "@/domain/lesson";
import { comDados } from "../planilha";

/** A ficha da pergunta: lê os campos, faz a conta sobre REGISTRO e mostra uma linha por grupo. */
const FICHA = `
_MESES = {"2026-02": "fevereiro", "2026-03": "março"}
_CAMPOS = ("decisão", "medida", "grupo", "período", "comparação")
def _mes(campo, x):
    t = _simples(x)
    achados = [m for m, nome in _MESES.items() if _simples(nome) in t or m in t or m[5:] + "/" + m[:4] in t]
    if len(achados) != 1:
        raise ErroDeEscrita(f"{campo}: use {_c('fevereiro')} ou {_c('março')}" + (f", ou {_c('nada')}" if campo == "comparação" else ""))
    return achados[0]
def _responde(texto, reg):
    c = _campos(texto, _CAMPOS)
    total, parte = MEDIDAS
    taxa = f"{parte} a cada 100 {total}"
    med = _simples(c.get("medida", "").strip(" .;“”" + chr(34) + chr(96))).replace("em cada", "a cada").replace("por cada", "a cada").replace("por 100", "a cada 100").replace("cem", "100")
    conta = {_simples(total): lambda t, p: t, _simples(parte): lambda t, p: p, _simples(taxa): lambda t, p: round(100 * p / t, 1)}.get(med)
    if not conta:
        raise ErroDeEscrita(f"medida: use {_c(total)}, {_c(parte)} ou {_c(taxa)}")
    g = _simples(c.get("grupo", ""))
    por = [i for i, n in ((1, "casa"), (2, "ferramenta")) if n in g]
    if len(por) != 1:
        raise ErroDeEscrita(f"grupo: use {_c('cada casa')} ou {_c('cada ferramenta')}")
    meses = {_mes("período", c.get("período", ""))}
    if _simples(c.get("comparação", "nada")) not in ("", "nada", "nenhuma", "nenhum"):
        meses.add(_mes("comparação", c["comparação"]))
    out = {}
    for k in sorted({r[por[0]] for r in reg}):
        ls = lambda m: [r for r in reg if r[0] == m and r[por[0]] == k]
        out[k] = {m: conta(sum(r[3] for r in ls(m)), sum(r[4] for r in ls(m))) for m in sorted(meses) if ls(m)}
    return out
def _frase(r): return "; ".join(f"{k}: " + ", ".join(f"{_MESES[m]} {mostrar(float(v))}" for m, v in ms.items()) for k, ms in r.items())
def ficha(texto):
    _atual["ficha"] = texto
    print(_frase(_responde(texto, REGISTRO)).replace("; ", "\\n"))
def resposta(reg=None): return _responde(_atual["ficha"], reg or REGISTRO)
`;

/** (mês, casa, ferramenta, pedidos, recusas) */
const RECUSAS = `
MEDIDAS = ("pedidos", "recusas")
REGISTRO = [("2026-02","Ilha","escada",40,6),("2026-02","Ilha","lixadeira",35,3),("2026-02","Mirante","escada",70,7),("2026-02","Mirante","lixadeira",20,2),
 ("2026-03","Ilha","escada",50,4),("2026-03","Ilha","lixadeira",45,5),("2026-03","Mirante","escada",55,11),("2026-03","Mirante","lixadeira",25,1)]
`;
/** (mês, casa, ferramenta, devoluções, atrasos) */
const ATRASOS = `
MEDIDAS = ("devoluções", "atrasos")
REGISTRO = [("2026-02","Barra","furadeira",150,9),("2026-02","Barra","escada",100,11),("2026-02","Centro","furadeira",300,30),("2026-02","Centro","escada",100,10),
 ("2026-03","Barra","furadeira",300,18),("2026-03","Barra","escada",100,12),("2026-03","Centro","furadeira",150,21),("2026-03","Centro","escada",50,7)]
`;
const ficha = (linhas: string) => `ficha("""\n${linhas}\n""")\n`;

export const lesson: Lesson = {
  topicId: "an-pergunta-que-se-responde",
  opening:
    "“Os sócios novos somem”, diz a coordenadora do Centro, e pede um número para levar à reunião. Três pessoas abrem a mesma lista de dez sócios que entraram em janeiro. Uma volta com 2 sumidos, outra com 7, e a terceira com um número no meio. Ninguém errou a conta. Qual dos três é o certo, e quem deveria ter perguntado o quê?",
  goal: "No fim você transforma uma queixa numa pergunta com medida, grupo, período e comparação, conta a mesma palavra por definições diferentes e escreve a ficha que combina tudo isso antes da conta.",
  chapters: [
    {
      id: "queixa-palpite-pergunta",
      title: "Queixa, palpite e pergunta",
      covers: ["an-pergunta-que-se-responde--queixa-palpite-pergunta"],
      blocks: [
        {
          k: "texto",
          text: "Quem pede um número costuma dizer três coisas misturadas. “Os sócios novos somem” é uma queixa: conta um incômodo. “É que ninguém explica como a casa funciona” é um palpite: já traz a causa, e talvez a solução. Pergunta é o que um registro consegue confirmar ou desmentir: “dos sócios que entraram em janeiro, quantos não pegaram nada em março?”.",
        },
        {
          k: "texto",
          text: "As três servem, cada uma no seu papel. Guarde a queixa com as palavras de quem falou, porque é a ela que a sua resposta vai voltar. Anote o palpite à parte, como uma ideia a testar. E escreva a pergunta, porque só ela diz o que contar.",
        },
        {
          k: "texto",
          text: "O ponto de interrogação engana. “Por que ninguém valoriza a casa?” tem a forma de pergunta e é queixa: não existe contagem que responda. O teste é imaginar a resposta. Se ela vier como um número, um sim ou um não tirado de registros, é pergunta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-que-um-registro-confirma",
            title: "O que um registro confirma?",
            level: "aquecimento",
            prompt:
              "A casa da Ilha anota quem foi a cada mutirão, com o dia. Estas frases saíram numa conversa sobre isso. Marque só as que são pergunta no sentido desta aula: a lista de presença consegue responder.",
            lang: "texto",
            code: `Ninguém mais aparece no mutirão da Ilha
É porque ele passou de sábado para domingo
Quantas pessoas diferentes foram a algum mutirão da Ilha em março?
Por que o pessoal não liga mais para a casa?
De janeiro a março, os domingos tiveram menos gente que os sábados?
Com um lanche melhor, voltava todo mundo
Será que alguém ainda acredita em mutirão?`,
            lines: [3, 5],
            hints: [
              "Para cada frase, tente imaginar a resposta escrita com números tirados da lista de presença.",
              "Duas das que têm ponto de interrogação falam do que as pessoas sentem, e a lista não registra isso.",
            ],
            explain:
              "A linha 5 é interessante: ela testa o palpite da linha 2. Se os domingos não tiveram menos gente, a mudança de dia deixa de ser suspeita. É para isso que se guarda o palpite.",
          },
        },
      ],
    },
    {
      id: "quatro-pecas",
      title: "As quatro peças",
      covers: ["an-pergunta-que-se-responde--quatro-pecas"],
      blocks: [
        {
          k: "texto",
          text: "Uma pergunta pronta para a conta tem quatro peças. Quando uma falta, quem calcula escolhe por conta própria, e nem percebe.",
        },
        {
          k: "tabela",
          caption: "As quatro peças de “a Ilha recusa muita gente”",
          head: ["Peça", "O que ela fixa", "No exemplo"],
          rows: [
            ["Medida", "O que se conta ou mede", "Pedidos que ficaram sem a ferramenta"],
            ["Grupo", "De quem ou de quê, e como se separa", "A casa da Ilha, ao lado das outras"],
            ["Período", "De que dia a que dia", "1º a 31 de março"],
            ["Comparação", "Contra o que se vai ler o resultado", "Fevereiro, na mesma casa"],
          ],
        },
        {
          k: "texto",
          text: "O período também engana. “Março” quer dizer os pedidos feitos em março ou as devoluções que chegaram em março? Uma furadeira retirada no dia 28 e devolvida em 5 de abril cai em meses diferentes conforme a escolha. As duas servem, desde que fevereiro seja contado do mesmo jeito.",
        },
        {
          k: "texto",
          text: "A comparação é fácil de esquecer. “A Ilha recusou 9 pedidos em março” não diz se é muito. “Recusou 9 em março e 9 em fevereiro” já conta uma história, a de que nada mudou. Se não houver outro mês nem outra casa, compare com o combinado: a meta, o limite, o que se esperava.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-ja-tem-as-quatro",
            title: "Qual já tem as quatro?",
            level: "aquecimento",
            prompt:
              "Uma destas perguntas sobre o mutirão da Ilha pode ir para a conta como está. As outras três deixam uma peça em aberto. Qual está completa?",
            options: [
              {
                text: "Quantas pessoas a Ilha leva ao mutirão, em comparação com o Mirante e com a Serra?",
                correct: false,
                feedback:
                  "Falta o período. A resposta pode ser de março ou do ano inteiro, e quem calcula vai escolher sozinho.",
              },
              {
                text: "Entre janeiro e março, como anda a participação da Ilha perto da das outras casas?",
                correct: false,
                feedback:
                  "Falta a medida. Participação é gente presente, é horas trabalhadas ou é parte dos sócios?",
              },
              {
                text: "Em março, quantas pessoas foram ao mutirão da Ilha, e quantas foram em fevereiro?",
                correct: true,
                feedback:
                  "Medida: pessoas presentes. Grupo: a Ilha. Período: março. Comparação: fevereiro.",
              },
              {
                text: "Em março, quantas pessoas foram ao mutirão da Ilha, sem contar quem é da equipe?",
                correct: false,
                feedback:
                  "Falta a comparação. A definição de quem conta está ótima, mas o número chega sem régua.",
              },
            ],
            hints: [
              "Procure as peças uma a uma em cada frase: o que se conta, de quem, quando e contra o quê.",
              "Uma palavra como “participação” parece medida, mas permite contar três coisas diferentes.",
            ],
            explain:
              "Perguntas incompletas soam naturais em conversa, porque quem fala sabe o que quis dizer. Você não precisa corrigir a pessoa: preencha a peça que falta e pergunte se é isso.",
          },
        },
        {
          k: "texto",
          text: "Agora escreva as peças de um jeito que um programa entenda. No próximo exercício há uma ficha: cada linha tem o nome de uma peça, dois-pontos e o que você escolheu. O programa lê a ficha, faz a conta nos registros e responde. Ele não corrige escolha ruim: pergunta trocada recebe resposta certa para outra coisa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-primeira-ficha",
            title: "A primeira ficha",
            level: "pratica",
            prompt:
              "A pergunta é: “em março, quantos pedidos cada casa recebeu, e quantos tinha recebido em fevereiro?”. A ficha abaixo responde a outra. Conserte.\n- Em `medida`, use `pedidos`, `recusas` ou `recusas a cada 100 pedidos`.\n- Em `grupo`, use `cada casa` ou `cada ferramenta`.\n- Em `período`, use `fevereiro` ou `março`.\n- Em `comparação`, use um dos dois meses ou `nada`.",
            setup: comDados(FICHA + RECUSAS),
            starter: ficha(
              "medida: recusas\ngrupo: cada ferramenta\nperíodo: março\ncomparação: nada",
            ),
            solution: ficha(
              "medida: pedidos\ngrupo: cada casa\nperíodo: março\ncomparação: fevereiro",
            ),
            tests: [
              {
                name: "a resposta vem separada por casa",
                hint: "Releia a pergunta: ela quer uma linha para cada quê?",
                expr: `", ".join(resposta())`,
                expect: "'Ilha, Mirante'",
              },
              {
                name: "conta pedidos, em março e em fevereiro",
                hint: "A pergunta não fala de recusa, e traz dois meses.",
                expr: "_frase(resposta())",
                expect: "'Ilha: fevereiro 75, março 95; Mirante: fevereiro 90, março 80'",
              },
            ],
            hints: [
              "São três linhas a mudar. O período já está certo.",
              "O que se conta são `pedidos`, o grupo é `cada casa` e a comparação é `fevereiro`.",
            ],
            explain:
              "O programa responde sem reclamar também à ficha errada. As recusas por ferramenta eram um número certo, bem calculado, e inútil para quem perguntou pelas casas.",
          },
        },
      ],
    },
    {
      id: "uma-palavra-tres-numeros",
      title: "Uma palavra, três números",
      covers: ["an-pergunta-que-se-responde--tres-definicoes"],
      blocks: [
        {
          k: "texto",
          text: "Volte aos sócios que somem. Estes são dez dos que entraram em janeiro, olhados em 1º de abril:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Sócios que entraram em janeiro",
          code: `sócio | retiradas | última
S-21  | 0         | nenhuma
S-22  | 1         | 10/01
S-23  | 3         | 28/03
S-24  | 1         | 20/02
S-25  | 0         | nenhuma
S-26  | 2         | 14/03
S-27  | 1         | 22/01
S-28  | 4         | 30/03
S-29  | 2         | 25/02
S-30  | 1         | 31/01`,
        },
        {
          k: "texto",
          text: "Se sumir é nunca ter pegado nada, são 2: o S-21 e o S-25. Se sumir é não ter aparecido em março, são 7, porque entram também quem veio uma vez em janeiro e quem parou em fevereiro. As duas contas estão certas. A primeira fala de quem entrou e nem começou. A segunda mistura quem nunca veio, quem desistiu e quem só não precisou de furadeira naquele mês.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-terceira-definicao",
            title: "A terceira definição",
            level: "pratica",
            prompt:
              "A coordenadora explica melhor: “sumiu” é quem veio uma única vez e não voltou mais. Pela lista acima, quantos dos dez sumiram?",
            answer: 4,
            tolerance: 0,
            unit: "sócios",
            hints: [
              "Quem nunca veio não veio uma única vez. Quem veio duas também não.",
              "Procure as linhas com 1 na coluna de retiradas.",
            ],
            explain:
              "São o S-22, o S-24, o S-27 e o S-30. Agora dá para agir: essas quatro pessoas aprenderam o caminho, usaram e não voltaram. Com as outras duas, o S-21 e o S-25, a conversa é outra, porque elas nem começaram.",
          },
        },
        {
          k: "texto",
          text: "Uma boa definição passa por um teste simples: duas pessoas, cada uma no seu canto, classificam os mesmos dez sócios e chegam à mesma lista. “Quem não usa direito” não passa. “Quem fez uma retirada e nenhuma outra até 31 de março” passa. Escreva também o caso de borda, aquele que fica em cima da linha: quem entrou no dia 31 de janeiro teve menos tempo para voltar do que quem entrou no dia 2.",
        },
        {
          k: "texto",
          text: "Quando dois números sobre a mesma coisa não batem, a reação comum é procurar o erro de conta. Compare antes as definições. Quem entrou? O que conta como sumir, como atrasar, como usar? Desde quando? Dali costuma sair a diferença inteira, e a conta das duas pessoas fica de pé.",
        },
      ],
    },
    {
      id: "ate-onde-o-registro-vai",
      title: "Até onde o registro vai",
      covers: [
        "an-pergunta-que-se-responde--o-que-o-dado-nao-alcanca",
        "an-pergunta-que-se-responde--como-esta-por-que-vai",
      ],
      blocks: [
        {
          k: "texto",
          text: "Pergunta bem escrita também pode ficar sem resposta. Antes de prometer prazo, liste as colunas que existem e ponha cada peça da pergunta em cima de uma delas. A peça que não tiver onde se apoiar mostra o que falta. Aí há três saídas: mudar a pergunta, passar a anotar dali em diante ou dizer que não dá.",
        },
        {
          k: "texto",
          text: "Experimente com “quem mora longe volta menos?”. Voltar está na lista de retiradas. Morar longe pediria um endereço, e a rede não guarda endereço de sócio. Dá para trocar por “quem se associou numa casa e pega ferramenta em outra volta menos?”, que usa colunas existentes. É outra pergunta, parecida, e quem pediu precisa saber da troca e concordar com ela.",
        },
        {
          k: "texto",
          text: "Repare também no tipo da pergunta, porque o esforço muda muito. “Como está?” se responde contando. “Por quê?” pede hipóteses e comparação, com cuidado: duas coisas podem andar juntas sem que uma cause a outra. “O que vai acontecer?” é previsão, trabalho de outra área, a ciência de dados. Quem pede raramente diz em qual está. Diga você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-caderno-do-conserto",
            title: "O caderno do conserto",
            level: "pratica",
            prompt:
              "A casa do Mirante anota, de cada ferramenta: o dia em que foi para o conserto, o dia em que voltou e o custo. Ligue cada pergunta ao que fazer com ela.",
            pairs: [
              {
                left: "Quantos dias as lixadeiras passaram paradas em março?",
                right: "Fazer a conta: as colunas necessárias existem",
              },
              {
                left: "A ferramenta volta funcionando bem?",
                right: "Criar uma coluna e começar a preencher hoje",
              },
              {
                left: "Os sócios evitam pegar o que já quebrou uma vez?",
                right: "Conversar com quem usa",
              },
              {
                left: "Quanto vamos gastar com isso no ano que vem?",
                right: "Avisar que é previsão, e quem faz isso",
              },
              {
                left: "Será a poeira que estraga mais as do Mirante?",
                right: "Tratar como hipótese e procurar casos que a desmintam",
              },
            ],
            hints: [
              "Só uma se resolve com o que já está anotado. Só uma fala do futuro.",
              "O estado na volta é fácil de anotar daqui para a frente. O que o sócio pensa não sai de caderno nenhum.",
            ],
            explain:
              "Nenhuma das cinco recebeu um simples “não dá”. Dizer o que falta, e quanto custaria ter, costuma ser mais útil a quem pediu do que um número forçado.",
          },
        },
      ],
    },
    {
      id: "antes-de-abrir-a-planilha",
      title: "A conversa antes da conta",
      covers: [
        "an-pergunta-que-se-responde--ouvir-quem-pede",
        "an-pergunta-que-se-responde--resposta-que-mudaria",
      ],
      blocks: [
        {
          k: "texto",
          text: "As peças saem de uma conversa curta, e as perguntas boas falam do que aconteceu, e não da planilha que a pessoa imagina. Três costumam render:",
        },
        {
          k: "lista",
          items: [
            "“O que aconteceu que fez você notar isso?” traz o caso concreto.",
            "“Quando você diz que somem, está pensando em quanto tempo sem aparecer?” fixa a definição.",
            "“O que você faz se for muito? E se for pouco?” mostra a decisão que está em jogo.",
          ],
        },
        {
          k: "texto",
          text: "A terceira é a mais valiosa. A coordenadora responde: “se de cada dez novos, três ou mais vierem uma vez só, faço uma visita guiada no primeiro sábado do mês; se forem menos, deixo como está”. Pronto: existe um limite combinado antes de alguém ver o resultado. Com 4 em 10, a visita acontece, e ninguém discute depois se quatro é muito.",
        },
        {
          k: "texto",
          text: "Às vezes a resposta é “nada, só queria saber”. Vale dizer com gentileza que a conta talvez não precise ser feita agora. E desconfie do pedido que já chega com a conclusão, como “me mostra que o Centro piorou”. Troque por “o Centro piorou?” e combine que a resposta pode ser não.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-pergunta-que-destrava",
            title: "A pergunta que destrava",
            level: "pratica",
            prompt:
              "A coordenadora da Barra manda uma mensagem: “Faz um levantamento das multas para mim?”. Só isso. O que você pergunta primeiro?",
            options: [
              {
                text: "Quer por casa, por mês, por sócio ou por tipo de ferramenta?",
                correct: false,
                feedback:
                  "Ela vai escolher uma coluna no susto, e você ainda não saberá para que serve. A separação certa sai da decisão.",
              },
              {
                text: "Prefere receber em planilha ou já com um gráfico pronto?",
                correct: false,
                feedback: "A forma vem no fim. Ainda não se sabe o que ela quer descobrir.",
              },
              {
                text: "Posso mandar todas as multas desde que a casa abriu?",
                correct: false,
                feedback:
                  "Mandar tudo empurra para ela o trabalho de achar a resposta, e ela nem disse qual é a pergunta.",
              },
              {
                text: "O que aconteceu que fez você querer olhar as multas agora?",
                correct: true,
                feedback:
                  "Ela pode contar que um sócio reclamou, que o caixa não fechou ou que pensa em mudar o valor. Cada caso pede outra conta.",
              },
            ],
            hints: [
              "Três das opções falam do arquivo. Uma fala do mundo.",
              "Qual delas ainda faria sentido se não existisse planilha nenhuma?",
            ],
            explain:
              "“Um sócio jurou que pagou multa por engano” leva a conferir um caso. “Estou pensando em baixar o valor” leva a comparar meses. O pedido era igual, e o trabalho não tem nada em comum.",
          },
        },
      ],
    },
    {
      id: "a-ficha-em-cinco-linhas",
      title: "Cinco linhas antes da conta",
      covers: ["an-pergunta-que-se-responde--ficha-em-cinco-linhas"],
      blocks: [
        {
          k: "texto",
          text: "Junte tudo numa ficha: a decisão e as quatro peças, uma por linha. A dos sócios novos fica assim:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A ficha da pergunta",
          code: `Decisão: fazer ou não uma visita guiada no primeiro sábado do mês
Medida: sócios com uma única retirada, a cada 10 que entraram
Grupo: quem entrou no Centro em janeiro
Período: da entrada até 31 de março
Comparação: o limite combinado de 3 em cada 10`,
          notes: [
            { from: 2, text: "A definição de “sumir” mora aqui, por extenso." },
            {
              from: 5,
              text: "A comparação pode ser um limite. Outra casa ou outro mês também servem.",
            },
          ],
        },
        {
          k: "texto",
          text: "Mostre a ficha a quem pediu e espere o “é isso”. Leva minutos. Descobrir depois da apresentação que a pessoa pensava em outra coisa custa a análise inteira e um pouco da confiança. Guarde a ficha junto com a conta: daqui a três meses ela explica por que o número é aquele. E, se a pergunta mudar no meio do caminho, o que é normal, mude primeiro a ficha. Assim ninguém descobre no fim que a conta respondia à versão antiga.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "da-queixa-a-ficha",
            title: "Os atrasos dispararam?",
            level: "desafio",
            prompt:
              "A gerente disse: “Os atrasos da Barra dispararam em março. Precisamos de mais gente cobrando lá.” Preencha a ficha para descobrir se, em cada casa, o atraso ficou mais comum em março do que em fevereiro. A linha `decisão` é livre: o programa não a lê.\n- Em `medida`: `devoluções`, `atrasos` ou `atrasos a cada 100 devoluções`.\n- Em `grupo`: `cada casa` ou `cada ferramenta`.\n- Em `período` e `comparação`: `fevereiro` ou `março`. A comparação também aceita `nada`.",
            setup: comDados(FICHA + ATRASOS),
            starter: ficha(
              "decisão: pôr ou não mais gente cobrando na Barra\nmedida: atrasos\ngrupo: cada ferramenta\nperíodo: março\ncomparação: nada",
            ),
            solution: ficha(
              "decisão: pôr ou não mais gente cobrando na Barra\nmedida: atrasos a cada 100 devoluções\ngrupo: cada casa\nperíodo: março\ncomparação: fevereiro",
            ),
            tests: [
              {
                name: "a resposta compara casas",
                hint: "A queixa é sobre uma casa. Em que grupos a resposta precisa vir separada?",
                expr: `", ".join(resposta())`,
                expect: "'Barra, Centro'",
              },
              {
                name: "cada casa tem os dois meses",
                hint: "“Disparou” compara com o quê?",
                expr: `", ".join(_MESES[m] for m in resposta().get("Barra", {}))`,
                expect: "'fevereiro, março'",
              },
              {
                name: "a medida desconta o movimento de cada casa",
                hint: "Em março a Barra devolveu muito mais ferramentas. Mais atrasos era o esperado, mesmo sem piorar.",
                expr: "_frase(resposta())",
                expect: "'Barra: fevereiro 8, março 7,5; Centro: fevereiro 10, março 14'",
              },
            ],
            hints: [
              "“Mais comum” não é “em maior número”. Qual das três medidas põe as casas na mesma régua?",
              "O grupo é `cada casa`, e a comparação é o mês anterior.",
              "A medida que serve é a mais comprida das três: `atrasos a cada 100 devoluções`.",
            ],
            explain:
              "Troque a medida por `atrasos` e rode de novo: a Barra vai de 20 para 30, e a gerente parece ter razão. Só que as devoluções foram de 250 para 400. A cada 100, o atraso da Barra até caiu, e quem piorou foi o Centro, que ninguém tinha citado. Se a ficha perguntasse só pela Barra, isso passaria em branco.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "a-ficha-das-lixadeiras",
    title: "A ficha das lixadeiras",
    level: "desafio",
    prompt:
      "A coordenadora do Mirante diz: “As lixadeiras vivem no conserto”. Você pergunta mais, e ela conta:\n- “Notei em fevereiro e em março. Em janeiro, que eu lembre, foi tranquilo.”\n- “Cada vez que uma vai para o conserto, eu anoto o dia.”\n- “Se cada uma for mais de uma vez por mês, eu troco de marca. Se não, fico com elas.”\nEscreva a ficha em cinco linhas, começando cada uma por `Decisão:`, `Medida:`, `Grupo:`, `Período:` e `Comparação:`. Use só o que ela contou.",
    starter:
      "Decisão: resolver o problema\nMedida: conserto\nGrupo: ferramentas\nPeríodo: recente\nComparação: ver se é muito",
    rules: [
      {
        name: "Decisão: diz o que pode ser feito, e não só que há um problema",
        must: [
          "^[\\W\\d]*decis[ãa]o[\\s*]*:.*(troc|marca|mant[eé]|mud(ar|o|a|amos) de|continu(ar|o|amos)\\b|segu(ir|imos|e) com|permanec|fic(ar|o|a|amos) com|fabricante|fornecedor|substitu|comprar|outr[ao]s? lixadeira)",
        ],
        fix: "Na linha `Decisão:`, escreva a escolha que ela tem na mão: trocar de marca ou ficar com as lixadeiras que tem.",
      },
      {
        name: "Medida: diz o que se conta",
        must: [
          "^[\\W\\d]*medida[\\s*]*:.*(quant|vezes|n[úu]mero|total|idas?|entradas?|sa[íi]das?|contagem|envios?|consertos? (por|de cada|a cada|em cada|mensa)|dias em que).*",
          "^[\\W\\d]*medida[\\s*]*:.*(consert|oficina|quebr|repar|manuten)",
        ],
        fix: "Na linha `Medida:`, escreva algo que se conte: o número de idas ao conserto, por lixadeira e por mês.",
      },
      {
        name: "Grupo: diz quais ferramentas e de que casa",
        must: ["^[\\W\\d]*grupo[\\s*]*:(?=.*lixadeira).*mirante"],
        fix: "Na linha `Grupo:`, diga quais ferramentas e de qual casa: as lixadeiras do Mirante.",
      },
      {
        name: "Período: tem começo e fim",
        must: [
          "^[\\W\\d]*per[íi]odo[\\s*]*:.*(jan|fev|0?[12]/|\\b(tr[êe]s|3|dois|2)( [úu]ltimos| primeiros)? meses|come[çc]o do ano|\\b0?1[º°o]? (a|at[ée]) (o dia )?3[01]\\b|trimestre).*",
          "^[\\W\\d]*per[íi]odo[\\s*]*:.*(mar([çc]|\\b)|0?3/|abril|0?4/|/0?[34]\\b|primeiros meses do ano|trimestre)",
        ],
        fix: "Na linha `Período:`, ponha o primeiro e o último mês da conta, como de janeiro a março.",
      },
      {
        name: "Comparação: traz o limite que ela deu, ou o mês tranquilo",
        must: [
          "^[\\W\\d]*compara[çc][ãa]o[\\s*]*:.*(\\b1 ?x\\b|\\b1/m[êe]s|(uma?|1)( [úu]nica)? (vez|ida|conserto|por m[êe]s|a cada m[êe]s|ao m[êe]s)|uma? .{0,30}m[êe]s|janeiro)",
        ],
        fix: "Na linha `Comparação:`, use o limite que ela já disse, uma vez por mês, ou janeiro, o mês tranquilo.",
      },
    ],
    model:
      "Decisão: trocar as lixadeiras de marca ou ficar com as que temos\nMedida: número de idas ao conserto, por lixadeira e por mês\nGrupo: todas as lixadeiras da casa do Mirante\nPeríodo: de janeiro a março\nComparação: o limite combinado de uma ida por mês",
    hints: [
      "A decisão e a comparação estão na mesma fala dela, a última.",
      "Ela anota cada ida ao conserto. A medida sai daí: quantas idas, por lixadeira e por mês.",
      "Inclua janeiro no período: foi o mês tranquilo, e serve para conferir a lembrança dela.",
    ],
    explain:
      "A plataforma confere se cada linha traz a sua peça, e não se a ficha ficou boa. Para isso, leia em voz alta: “para decidir isto, vou contar isto, destas, nestes meses, contra este limite”. Se a frase fecha, mostre a quem pediu. Se ela responder “quase”, a ficha já se pagou.",
  },
  recap: [
    "Queixa conta um incômodo, palpite já traz a causa, e pergunta é o que um registro confirma ou desmente.",
    "Quatro peças: medida, grupo, período e comparação. A que faltar, alguém preenche sem avisar.",
    "Números diferentes para a mesma palavra pedem primeiro uma olhada nas definições.",
    "Combine antes qual resultado mudaria a decisão, e por quanto.",
    "Mostre a ficha de cinco linhas e espere o “é isso” antes de calcular.",
  ],
};
