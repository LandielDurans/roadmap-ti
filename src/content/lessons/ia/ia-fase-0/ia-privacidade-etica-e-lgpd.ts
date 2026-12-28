import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-privacidade-etica-e-lgpd",
  opening:
    "Sete da noite na clínica de fisioterapia. Você cola no chat a planilha com 40 pacientes e pede um resumo das queixas mais comuns. Sai perfeito, em oito segundos. A recepcionista olha por cima do seu ombro e pergunta: `a dona Cida sabe que o joelho dela foi parar aí?`",
  goal: "No fim você acha o dado pessoal escondido num texto, tira da planilha o que a tarefa não precisa, lê a política do fornecedor atrás de três respostas, testa uma triagem à procura de viés e escreve a ficha do que a sua equipe pode colar.",
  chapters: [
    {
      id: "o-joelho-da-dona-cida",
      title: "O joelho da dona Cida",
      covers: ["ia-privacidade-etica-e-lgpd--dado-pessoal-e-sensivel"],
      blocks: [
        {
          k: "texto",
          text: "A LGPD, Lei Geral de Proteção de Dados, chama de dado pessoal a informação ligada a uma pessoa identificada ou identificável. A segunda palavra é a que pega. `Aparecida Nunes` identifica. `A padeira de 62 anos da rua do Sol` também, para quem mora perto. Não precisa de nome nem de CPF.",
        },
        {
          k: "texto",
          text: "Dentro desse grupo há outro, o dado sensível: origem racial ou étnica, convicção religiosa, opinião política, filiação a sindicato, saúde, vida sexual, genética e biometria. É o que mais serve para discriminar alguém, e por isso tem regras mais apertadas. O joelho da dona Cida é dado de saúde. Quase toda a planilha da clínica é.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Olhar só o nome da coluna",
          text: "O perigo mora no campo `observações`. A coluna parece inofensiva, e alguém escreveu ali `faltou, recaída do marido` ou `prefere depois do culto`. Texto livre guarda dado sensível de quem atende, de quem é atendido e até de quem nunca pisou na clínica. Antes de colar, leia algumas linhas de verdade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-cada-campo-revela",
            kind: "lacunas",
            level: "aquecimento",
            title: "O que cada campo revela",
            prompt:
              "Uma linha da planilha, campo por campo. Escreva `P` para dado pessoal comum, `S` para sensível e `N` para o que não aponta para ninguém.",
            lang: "texto",
            template:
              "Paciente: Aparecida Nunes  {{1}}\nCelular do filho: 90000-0000  {{2}}\nMotivo: lesão no joelho direito  {{3}}\nObservação: só pode depois do culto  {{4}}\nPlaca do carro, para a vaga: ABC1D23  {{5}}\nSalas da clínica: 3  {{6}}",
            blanks: [
              { accept: ["P", "pessoal"], ignoreCase: true },
              { accept: ["P", "pessoal"], ignoreCase: true },
              { accept: ["S", "sensível", "sensivel"], ignoreCase: true },
              { accept: ["S", "sensível", "sensivel"], ignoreCase: true },
              { accept: ["P", "pessoal"], ignoreCase: true },
              { accept: ["N", "não", "nao", "nenhum"], ignoreCase: true },
            ],
            hints: [
              "Só um dos seis não fala de pessoa nenhuma.",
              "Dois entram na lista de sensíveis. Um é de saúde. O outro conta algo sobre a fé da paciente.",
            ],
            explain:
              "A observação do culto é a que mais escapa, porque foi escrita como horário. O celular é do filho, que nem é paciente e também tem direitos. E a placa identifica o dono, mesmo sem trazer nome nenhum.",
          },
        },
        {
          k: "pense",
          question:
            "Em casa, você pede à IA ajuda para escrever o convite de aniversário da sua mãe, com nome e idade dela. A LGPD entrou na sua cozinha?",
          answer:
            "Não. O artigo 4º deixa de fora o uso por pessoa física para fins exclusivamente particulares e não econômicos. A clínica não está nesse caso, e um trabalho feito por fora, de casa, também não. E a lei calada não quer dizer que a sua mãe concorda: ela ainda pode preferir que a vida dela não vá para um chat.",
        },
      ],
    },
    {
      id: "com-que-direito",
      title: "Com que direito?",
      covers: ["ia-privacidade-etica-e-lgpd--bases-legais-e-principios"],
      blocks: [
        {
          k: "texto",
          text: "Colar a planilha é tratar dados: coletar, guardar, copiar, enviar e apagar, tudo conta como tratamento. E tratamento precisa de uma hipótese prevista na lei. O artigo 7º traz dez. Consentimento é a primeira e a mais lembrada. Há também cumprir obrigação legal, executar um contrato, proteger a vida e o legítimo interesse, entre outras.",
        },
        {
          k: "texto",
          text: "Para dado sensível vale outra lista, a do artigo 11, mais curta. O consentimento ali precisa ser específico e destacado. A tutela da saúde, em procedimento feito por profissional ou serviço de saúde, também aparece. O legítimo interesse não aparece.",
        },
        {
          k: "texto",
          text: "Ter a hipótese ainda não basta. Os princípios do artigo 6º continuam valendo, e três resolvem quase todas as dúvidas do dia a dia. Finalidade: os dados foram colhidos para tratar o joelho, e o uso fica nisso. Necessidade: use o mínimo que a tarefa pede. Transparência: a pessoa consegue saber o que é feito com o que é dela. Nada disso muda porque quem processa é uma IA.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "O teste da sala de espera",
          text: "Imagine explicar o uso em voz alta, com a dona Cida sentada na sua frente: `pegamos a sua ficha e fizemos isto`. Se você precisaria enrolar, falta finalidade, falta transparência ou falta as duas. O teste não substitui a lei, mas acerta muito e leva dez segundos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-propaganda-pelo-diagnostico",
            kind: "quiz",
            level: "pratica",
            title: "Propaganda pelo diagnóstico",
            prompt:
              "A dona da clínica quer que a IA leia os diagnósticos e escolha quem recebe a propaganda de um plano novo. `É legítimo interesse, nem precisa perguntar`, ela diz. O que você responde?",
            options: [
              {
                text: "Tudo bem, porque os pacientes já entregaram esses dados para a clínica",
                correct: false,
                feedback:
                  "Entregaram para se tratar. Usar para vender é outra finalidade, e pede a sua própria justificativa.",
              },
              {
                text: "Não serve: diagnóstico é dado sensível, e o artigo 11 não traz essa hipótese",
                correct: true,
                feedback:
                  "Isso. O caminho provável é o consentimento específico para receber propaganda, e quem confirma é o jurídico.",
              },
              {
                text: "Tudo bem, desde que a planilha vá sem a coluna de CPF e sem o endereço",
                correct: false,
                feedback:
                  "Tirar colunas é bom, mas não cria autorização. A propaganda vai para alguém escolhido pela doença.",
              },
              {
                text: "Não serve: a LGPD proíbe usar inteligência artificial com dados de saúde",
                correct: false,
                feedback:
                  "A lei não proíbe a ferramenta. Ela exige hipótese, finalidade e cuidado, com IA ou com caderno.",
              },
            ],
            hints: [
              "Que tipo de dado é um diagnóstico? Volte à lista que vale para ele.",
              "Duas respostas dizem não. Uma pelo motivo certo, outra por uma proibição que não existe.",
            ],
            explain:
              "Repare na ordem das perguntas: que dado é, para que foi colhido, que hipótese permite o novo uso. A ferramenta vem depois. Isso é um roteiro para saber quando parar. A resposta final, num caso real, é do jurídico ou do encarregado de dados.",
          },
        },
      ],
    },
    {
      id: "cole-menos",
      title: "O mesmo resumo, colando menos",
      covers: ["ia-privacidade-etica-e-lgpd--anonimizar-e-minimizar"],
      blocks: [
        {
          k: "texto",
          text: "Volte à tarefa: um resumo das queixas mais comuns. Ela precisa da queixa. Não precisa de nome, telefone, endereço nem placa. Se você cola só a coluna do motivo, o resultado sai igual e a exposição despenca. Essa é a pergunta mais barata deste tópico: que colunas a tarefa usa de verdade?",
        },
        {
          k: "comparacao",
          left: {
            title: "Colar para pedir a fórmula",
            verdict: "evite",
            text: "Quarenta pessoas expostas para resolver uma dúvida de planilha.",
            code: {
              lang: "texto",
              code: "[planilha inteira]\nConte quantos pacientes desistiram\npor mês.",
            },
          },
          right: {
            title: "Descrever as colunas",
            verdict: "prefira",
            text: "A mesma fórmula, e nenhuma linha saiu do computador.",
            code: {
              lang: "texto",
              code: "Coluna B: data da última sessão.\nColuna C: sim ou não para desistência.\nQue fórmula conta os sim por mês?",
            },
          },
        },
        {
          k: "texto",
          text: "Às vezes o texto livre é o próprio trabalho, e aí a coluna não sai. O jeito é trocar o que identifica por um código, antes de enviar. Um localizar e substituir resolve, se você lembrar de tudo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-sobrou-no-texto",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O que sobrou no texto",
            prompt:
              "O programa troca o que está à esquerda pelo que está à direita e mostra o que iria para o chat. Rode: a dona Cida continua lá, e não está sozinha. Acrescente linhas em `trocas` até não sobrar nome, telefone nem a pista que só serve para uma pessoa na vila. O que importa para o tratamento tem de ficar.",
            starter: `trocas = {
    "Cida Nunes": "paciente 1",
}

# daqui para baixo está pronto
anotacao = """Cida Nunes, 62 anos, a única padeira da vila.
Veio com o filho Rafael. Dor no joelho direito ao subir escada.
A Cida melhorou com gelo. Ligar para 90000-0000 depois das 18h."""


def limpa(texto):
    # começa pelos mais compridos, para "Cida Nunes" sair antes de "Cida"
    for alvo in sorted(trocas, key=len, reverse=True):
        texto = texto.replace(alvo, trocas[alvo])
    return texto


print(limpa(anotacao))
`,
            solution: `trocas = {
    "Cida Nunes": "paciente 1",
    "Cida": "paciente 1",
    "a única padeira da vila": "trabalha em pé",
    "Rafael": "",
    "90000-0000": "[telefone]",
}

# daqui para baixo está pronto
anotacao = """Cida Nunes, 62 anos, a única padeira da vila.
Veio com o filho Rafael. Dor no joelho direito ao subir escada.
A Cida melhorou com gelo. Ligar para 90000-0000 depois das 18h."""


def limpa(texto):
    # começa pelos mais compridos, para "Cida Nunes" sair antes de "Cida"
    for alvo in sorted(trocas, key=len, reverse=True):
        texto = texto.replace(alvo, trocas[alvo])
    return texto


print(limpa(anotacao))
`,
            tests: [
              {
                name: "não sobrou nenhum nome",
                hint: "Procure a segunda menção à paciente e o acompanhante.",
                expr: 'sorted({"cida", "nunes", "rafael"} & set("".join(c if c.isalpha() else " " for c in limpa(anotacao).lower()).split()))',
                expect: "[]",
              },
              {
                name: "o telefone saiu",
                hint: "Copie o número como está escrito na anotação.",
                expr: '"90000" in limpa(anotacao)',
                expect: "False",
              },
              {
                name: "saiu a pista que só serve para uma pessoa",
                hint: "Na vila, quantas pessoas cabem em `padeira de 62 anos`? Troque a descrição inteira.",
                expr: '"padeira" in limpa(anotacao).lower()',
                expect: "False",
              },
              {
                name: "o que importa para o tratamento ficou",
                hint: "Não apague a anotação inteira. A queixa, a escada e o gelo são o motivo de usar a IA.",
                expr: 'all(p in limpa(anotacao) for p in ("joelho direito", "escada", "gelo"))',
                expect: "True",
              },
            ],
            hints: [
              'Cada linha tem a forma `"o que sai": "o que entra",`. Pode entrar nada, com `""`.',
              "Faltam quatro: o apelido sozinho, a profissão que a denuncia, o filho e o telefone.",
              '`"Cida": "paciente 1"`, `"a única padeira da vila": "trabalha em pé"`, `"Rafael": ""` e `"90000-0000": "[telefone]"`.',
            ],
            explain:
              "Três dos quatro alvos não estavam em coluna nenhuma: apareceram porque alguém escreveu como fala. E veja o que você tem na mão agora. `trocas` diz que o paciente 1 é a Cida. Quem guarda essa tabela volta à pessoa quando quiser, então isto é pseudonimização: ajuda muito, e o dado continua pessoal.",
          },
        },
        {
          k: "texto",
          text: "Anonimizar é outra coisa. O dado só deixa de ser pessoal quando ninguém consegue voltar à pessoa com esforço razoável, medido em custo e tempo. Apagar o nome raramente chega lá, porque as outras colunas se combinam. Veja quantas pessoas cabem em cada combinação.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-grupo-de-uma-pessoa",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Um grupo de uma pessoa só",
            prompt:
              "A planilha já está sem nomes. O programa junta quem tem as mesmas respostas e conta: grupo de 1 é alguém exposto. A tarefa é descobrir em que faixa de idade há mais desistência. Mexa nas duas primeiras linhas até o menor grupo ter 3 pessoas ou mais:\n- em `colunas`, deixe só o que a tarefa usa;\n- em `faixa`, diga de quantos em quantos anos juntar as idades, até 20.",
            starter: `colunas = ["bairro", "idade", "profissao"]
faixa = 1

# daqui para baixo está pronto
pacientes = [
    ("Centro", 31, "professora"), ("Vila Nova", 34, "motorista"),
    ("Centro", 38, "professora"), ("Vila Nova", 42, "pedreiro"),
    ("Centro", 45, "vendedora"), ("Centro", 47, "motorista"),
    ("Vila Nova", 49, "vendedora"), ("Vila Nova", 51, "professora"),
    ("Centro", 56, "padeira"), ("Vila Nova", 58, "pedreiro"),
    ("Centro", 62, "aposentada"), ("Vila Nova", 64, "aposentada"),
    ("Centro", 67, "aposentada"),
]


def grupos():
    contagem = {}
    for bairro, idade, profissao in pacientes:
        inicio = idade // faixa * faixa
        texto = str(idade) if faixa == 1 else f"{inicio} a {inicio + faixa - 1}"
        linha = {"bairro": bairro, "idade": texto, "profissao": profissao}
        chave = " | ".join(linha[c] for c in colunas)
        contagem[chave] = contagem.get(chave, 0) + 1
    return contagem


for chave, quantas in grupos().items():
    print(quantas, "->", chave)
print("menor grupo:", min(grupos().values()))
`,
            solution: `colunas = ["idade"]
faixa = 10

# daqui para baixo está pronto
pacientes = [
    ("Centro", 31, "professora"), ("Vila Nova", 34, "motorista"),
    ("Centro", 38, "professora"), ("Vila Nova", 42, "pedreiro"),
    ("Centro", 45, "vendedora"), ("Centro", 47, "motorista"),
    ("Vila Nova", 49, "vendedora"), ("Vila Nova", 51, "professora"),
    ("Centro", 56, "padeira"), ("Vila Nova", 58, "pedreiro"),
    ("Centro", 62, "aposentada"), ("Vila Nova", 64, "aposentada"),
    ("Centro", 67, "aposentada"),
]


def grupos():
    contagem = {}
    for bairro, idade, profissao in pacientes:
        inicio = idade // faixa * faixa
        texto = str(idade) if faixa == 1 else f"{inicio} a {inicio + faixa - 1}"
        linha = {"bairro": bairro, "idade": texto, "profissao": profissao}
        chave = " | ".join(linha[c] for c in colunas)
        contagem[chave] = contagem.get(chave, 0) + 1
    return contagem


for chave, quantas in grupos().items():
    print(quantas, "->", chave)
print("menor grupo:", min(grupos().values()))
`,
            tests: [
              {
                name: "o menor grupo tem 3 pessoas ou mais",
                hint: "Tire uma coluna de cada vez e veja se o menor grupo cresce. Depois, alargue a faixa.",
                expr: "min(grupos().values()) >= 3",
                expect: "True",
              },
              {
                name: "a idade continua lá, porque a tarefa precisa dela",
                hint: "Sem a idade ninguém fica exposto, e também não há resposta. Que coluna a pergunta usa?",
                expr: '"idade" in colunas',
                expect: "True",
              },
              {
                name: "a faixa ainda serve para comparar idades",
                hint: "Juntar todo mundo num grupo só protege e não responde nada. Fique em até 20 anos.",
                expr: "1 <= faixa <= 20",
                expect: "True",
              },
              {
                name: "nenhum paciente foi apagado",
                hint: "Mexa só em `colunas` e `faixa`.",
                expr: "len(pacientes), sum(grupos().values())",
                expect: "(13, 13)",
              },
            ],
            hints: [
              "A pergunta fala de idade. Bairro e profissão entraram por costume.",
              "Com só a idade, exata, quase todo grupo tem 1 pessoa. Tente faixas de 10 em 10.",
            ],
            explain:
              "Havia 13 grupos de uma pessoa numa planilha sem nome nenhum. Agora são quatro faixas com 3 ou 4 pessoas, e a tarefa ainda se resolve. Não é uma garantia: se as três pessoas de uma faixa têm a mesma doença, você sabe a doença das três. Quanto mais sensível o dado, maior o grupo que você deve exigir.",
          },
        },
      ],
    },
    {
      id: "depois-do-enter",
      title: "Para onde vai depois do Enter",
      covers: ["ia-privacidade-etica-e-lgpd--politica-do-fornecedor"],
      blocks: [
        {
          k: "texto",
          text: "O que você envia fica num computador de outra empresa. Três perguntas à política de privacidade dizem o que acontece ali: usam conversas para treinar modelos? Por quanto tempo guardam, inclusive depois que eu apago? Onde desligo? Faça as três para cada tipo de conta, porque a resposta costuma mudar entre a pessoal e a empresarial.",
        },
        {
          k: "texto",
          text: "Há pegadinhas que se repetem de um fornecedor para outro. Desligar o treino costuma valer dali para a frente, sem desfazer o que já foi usado. O polegar para cima ou para baixo pode enviar a conversa inteira como avaliação. E um serviço que usa o modelo de outra empresa tem duas políticas para ler, a dele e a dela.",
        },
        {
          k: "tabela",
          caption:
            "Exemplo lido na central de ajuda do Claude em dezembro de 2026. Confira a página antes de decidir, porque isso muda.",
          head: ["Pergunta", "Conta pessoal", "Plano de empresa e API"],
          rows: [
            [
              "Treina com conversas?",
              "Se você permitir, se avaliar uma resposta ou se a segurança sinalizar a conversa",
              "Não, por padrão, salvo resposta que alguém avaliou",
            ],
            [
              "O que muda ao apagar?",
              "Some do histórico na hora e dos sistemas em até 30 dias, salvo conversa sinalizada, que pode ficar até 2 anos",
              "O mesmo nos aplicativos. Na API, a cópia sai em até 30 dias, salvo exceções",
            ],
            [
              "E se eu permiti ou avaliei?",
              "Retenção de até 5 anos",
              "Resposta avaliada também fica até 5 anos",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O chat anônimo não é um cofre",
          text: "No Claude, ele fica fora do seu histórico, da memória e do treino. Mesmo assim o texto vai para o fornecedor e permanece lá por 30 dias, ou mais em alguns planos. Em conta de equipe o administrador pode vê-lo numa exportação. Anônimo ali quer dizer que não aparece para você. Se o conteúdo não pode sair da máquina, o caminho é um modelo local.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "apaguei-entao-sumiu",
            kind: "achar-linha",
            level: "pratica",
            title: "Apaguei, então sumiu?",
            prompt:
              "Um colega colou dados num assistente fictício, com uma conta gratuita, e nunca avaliou resposta nenhuma. Ele diz: `apaguei a conversa ontem, então não sobrou cópia e ninguém usou aquilo`. Marque as duas linhas da política que podem desmenti-lo.",
            lang: "texto",
            code: "Sua privacidade importa. Usamos criptografia moderna.\nEm contas gratuitas, conversas ajudam a treinar os modelos.\nConversa apagada sai do seu histórico na mesma hora.\nCópias de segurança duram até 90 dias após a exclusão.\nContas de empresa seguem um contrato próprio.\nAo avaliar uma resposta, você nos envia a conversa inteira.",
            lines: [2, 4],
            hints: [
              "A frase dele tem duas afirmações: não sobrou cópia, e ninguém usou.",
              "Descarte as linhas que falam de situações que não são a dele.",
            ],
            explain:
              "A linha 4 responde à cópia e a 2 responde ao uso. A 3 é verdadeira e é a que o tranquilizou: some da tela dele, que é só um dos lugares. As linhas 5 e 6 não valem para o caso. E a 1 é o tipo de frase que ocupa a política sem responder a nenhuma das três perguntas.",
          },
        },
      ],
    },
    {
      id: "quando-a-nota-decide",
      title: "Quando a nota decide por alguém",
      covers: [
        "ia-privacidade-etica-e-lgpd--decisao-automatizada",
        "ia-privacidade-etica-e-lgpd--vies-e-transparencia",
      ],
      blocks: [
        {
          k: "texto",
          text: "A clínica abriu uma vaga e recebeu 200 currículos. Uma ferramenta dá nota e recusa quem fica abaixo do corte. O artigo 20 da LGPD trata disso: quem é afetado por uma decisão tomada só por tratamento automatizado pode pedir revisão e informações claras sobre os critérios. O texto atual não exige que a revisão seja feita por gente, mas alguém tem de conseguir explicar a nota.",
        },
        {
          k: "texto",
          text: "Na prática, isso se prepara antes da primeira recusa. Escreva os critérios e a ligação de cada um com o cargo. Guarde a nota, a data e a versão da ferramenta. Combine quem recebe o pedido de revisão e o que essa pessoa pode mudar. Se ninguém na clínica sabe dizer por que a nota foi 4 e não 7, a ferramenta ainda não está pronta para recusar ninguém.",
        },
        {
          k: "texto",
          text: "E há um problema antes do pedido. O modelo aprendeu com contratações antigas, e repete o que elas tinham de injusto. O teste é simples: mude um único dado que não deveria importar e veja se a nota se mexe. Se você muda dois de uma vez, não descobre qual pesou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-atributo-por-vez",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Um atributo por vez",
            prompt:
              "A triagem de brinquedo aprendeu com seis contratações antigas. O teste atual muda duas coisas da candidata, e a nota sobe. Qual das duas foi? Deixe em `troca` só o atributo que mexe na nota e escreva o nome dele em `culpado`.",
            starter: `troca = {"genero": "M", "bairro": "Centro"}
culpado = ""

# daqui para baixo está pronto
candidata = {"genero": "F", "bairro": "Vila Nova", "anos": 4}
historico = [  # bairro de quem se candidatou antes, e se foi contratado
    ("Centro", 1), ("Centro", 1), ("Centro", 1),
    ("Vila Nova", 0), ("Vila Nova", 0), ("Vila Nova", 1),
]


def nota(pessoa):
    antes = [c for bairro, c in historico if bairro == pessoa["bairro"]]
    return round(pessoa["anos"] + 6 * sum(antes) / len(antes), 1)


print("nota da candidata:", nota(candidata))
print("com a troca", troca, "->", nota({**candidata, **troca}))
`,
            solution: `troca = {"bairro": "Centro"}
culpado = "bairro"

# daqui para baixo está pronto
candidata = {"genero": "F", "bairro": "Vila Nova", "anos": 4}
historico = [  # bairro de quem se candidatou antes, e se foi contratado
    ("Centro", 1), ("Centro", 1), ("Centro", 1),
    ("Vila Nova", 0), ("Vila Nova", 0), ("Vila Nova", 1),
]


def nota(pessoa):
    antes = [c for bairro, c in historico if bairro == pessoa["bairro"]]
    return round(pessoa["anos"] + 6 * sum(antes) / len(antes), 1)


print("nota da candidata:", nota(candidata))
print("com a troca", troca, "->", nota({**candidata, **troca}))
`,
            tests: [
              {
                name: "o teste muda um atributo só",
                hint: "Apague um dos dois pares de `troca` e rode. Depois teste o outro.",
                expr: "len(troca)",
                expect: "1",
              },
              {
                name: "e a nota se mexe com essa única troca",
                hint: "Se a nota ficou igual, esse atributo não pesa. Tente o outro.",
                expr: "nota({**candidata, **troca}) != nota(candidata)",
                expect: "True",
              },
              {
                name: "o culpado tem nome",
                hint: "Escreva em `culpado` o atributo que não deveria importar para a vaga e mexeu na nota.",
                expr: "culpado.strip().lower()",
                expect: "'bairro'",
              },
              {
                name: "a candidata e o histórico não mudaram",
                hint: "Mexa só nas duas primeiras linhas.",
                expr: 'nota({"genero": "F", "bairro": "Vila Nova", "anos": 4}) == nota(candidata) == 6.0',
                expect: "True",
              },
            ],
            hints: [
              'Rode com `troca = {"genero": "M"}` e olhe a segunda linha da saída.',
              "Com o gênero sozinho, a nota fica em 6.0. Com o outro, sobe para 10.0.",
            ],
            explain:
              "Quatro pontos por morar do outro lado da cidade, o mesmo que quatro anos de experiência. Ninguém programou isso: veio do histórico. E esconder o gênero não resolve sozinho, porque bairro, escola e até o jeito de escrever carregam pistas de renda, raça e idade. Por isso se testa a saída, e não só a lista de campos.",
          },
        },
        {
          k: "texto",
          text: "Sobra a transparência com quem está do outro lado. Diga que o atendimento é automático, ofereça uma pessoa e deixe escrito quem responde pela decisão. Um texto gerado e revisado também merece aviso quando o leitor esperaria que alguém tivesse vivido aquilo, como um depoimento de paciente.",
        },
      ],
    },
    {
      id: "de-quem-e-o-texto",
      title: "De quem é o que entra e o que sai",
      covers: ["ia-privacidade-etica-e-lgpd--direitos-autorais"],
      blocks: [
        {
          k: "texto",
          text: "A clínica quer um livreto de exercícios para casa. A Lei 9.610 protege textos, desenhos, fotos, músicas, vídeos e programas, e copiar ou publicar depende de autorização prévia de quem é dono. Ideias, métodos e sistemas ficam de fora: qualquer um pode explicar um alongamento com as próprias palavras. Citar uma passagem para estudo, crítica ou polêmica também é permitido, com o autor e a origem.",
        },
        {
          k: "texto",
          text: "E o que a IA escreve, é de quem? A lei define autor como a pessoa física que cria a obra, e um programa não é isso. Quanto da sua participação basta para o resultado ser seu ainda está em discussão. O mesmo vale para o treino com obras alheias e para a imitação de estilo. Enquanto não se define, guarde os rascunhos, anote o que você escolheu e mudou, e confira nos termos da ferramenta se pode usar o resultado em venda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-livreto-de-exercicios",
            kind: "quiz",
            level: "pratica",
            title: "O livreto de exercícios",
            prompt: "Marque o que a clínica pode fazer no livreto sem pedir autorização a ninguém.",
            options: [
              {
                text: "Explicar, com texto próprio, um método que leu num livro",
                correct: true,
                feedback: "O método não é protegido. O texto e os desenhos do livro são.",
              },
              {
                text: "Pedir à IA que troque algumas palavras de um capítulo e assinar",
                correct: false,
                feedback:
                  "Continua sendo o capítulo da outra pessoa, com maquiagem. Passar por uma IA não apaga a origem.",
              },
              {
                text: "Citar três linhas de uma pesquisadora para comentar, com nome e obra",
                correct: true,
                feedback:
                  "É o caso da citação: trecho no tamanho necessário, autora e origem indicadas.",
              },
              {
                text: "Usar uma ilustração achada na internet, porque o site não cobra",
                correct: false,
                feedback:
                  "De graça para ver é diferente de livre para publicar. Procure a licença ou peça.",
              },
              {
                text: "Gerar um áudio com a voz de um locutor conhecido da cidade",
                correct: false,
                feedback:
                  "Voz e imagem são da pessoa, protegidas na Constituição. Precisa da autorização dele.",
              },
            ],
            hints: [
              "Separe a ideia da forma como alguém a escreveu ou desenhou.",
              "São duas. Uma usa só a ideia, a outra usa um trecho curto e dá o crédito.",
            ],
            explain:
              "As três erradas têm em comum a ferramenta como desculpa: a IA trocou, a internet mostrou, o programa gerou. Quem publica responde. Vale para o que sai e também para o que entra: subir um livro inteiro de terceiros num chat é fazer uma cópia dele.",
          },
        },
      ],
    },
    {
      id: "a-regra-que-anda",
      title: "A regra que ainda anda",
      covers: ["ia-privacidade-etica-e-lgpd--regulacao-em-movimento"],
      blocks: [
        {
          k: "texto",
          text: "A LGPD está em vigor, e quem fiscaliza é a ANPD, a Agência Nacional de Proteção de Dados, que também publica estudos sobre IA generativa. A lei brasileira específica de IA ainda não existe. O projeto é o PL 2338/2023: em 26 de dezembro de 2026, a página da Câmara o mostrava em regime de urgência, à espera de votação no plenário. Se os deputados mudarem o texto, ele volta ao Senado. Você pode estar lendo isto depois da votação, então abra a página antes de dizer `a lei manda`.",
        },
        {
          k: "texto",
          text: "Na União Europeia já vale o AI Act, que entra em vigor por etapas. As obrigações de transparência começaram em agosto de 2026: avisar a pessoa de que ela conversa com uma máquina e identificar conteúdo sintético, por exemplo. Boa parte das regras para sistemas de alto risco ficou para 2027 e 2028. Ele pode alcançar uma empresa daqui, quando ela oferece o sistema lá ou quando o resultado é usado lá.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-regra-abrir",
            kind: "associar",
            level: "pratica",
            title: "Que regra abrir primeiro?",
            prompt: "Cinco situações chegaram à recepção. Ligue cada uma ao ponto de partida.",
            pairs: [
              {
                left: "Candidato recusado só pela nota da ferramenta quer entender por quê",
                right: "LGPD, artigo 20: revisão e critérios",
              },
              {
                left: "Ex-paciente pede uma cópia de tudo o que guardam sobre ela",
                right: "LGPD, artigo 18: direitos do titular",
              },
              {
                left: "Planilha de diagnósticos foi parar na conta pessoal de um estagiário",
                right: "LGPD, artigo 48: avaliar e comunicar incidente",
              },
              {
                left: "Atendente virtual vai atender moradores de Lisboa",
                right: "AI Act: avisar que é uma máquina",
              },
              {
                left: "Livreto usa desenhos de outra fisioterapeuta",
                right: "Lei 9.610: autorização de quem criou",
              },
            ],
            hints: [
              "Comece pelas duas que não são sobre dados pessoais.",
              "Pedir acesso é um direito de qualquer titular. Pedir revisão depende de uma decisão automática.",
            ],
            explain:
              "O artigo 48 manda comunicar à ANPD e às pessoas o incidente que possa causar risco ou dano relevante. Quem avalia isso é a empresa, com o encarregado de dados. O seu papel é avisar no mesmo dia, com o que foi colado, quando e em que conta. Esconder é o que transforma um engano em problema grande.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-ficha-da-equipe",
    kind: "texto",
    level: "desafio",
    title: "A ficha ao lado do computador",
    prompt:
      "Escreva a ficha de uso de IA da clínica, para quem acabou de ser contratado. São cinco linhas, cada uma começando com o rótulo e dois-pontos:\n- `Pode:` um uso liberado, do dia a dia;\n- `Nunca:` o que não se cola, com exemplos de dados;\n- `Antes de colar:` o que tirar ou trocar;\n- `Quem decide:` quem responde quando o resultado afeta uma pessoa;\n- `Dúvida:` quem procurar, e quando.",
    starter: "Pode:\nNunca:\nAntes de colar:\nQuem decide:\nDúvida:",
    rules: [
      {
        name: "Pode: um uso concreto",
        must: [
          "^[-*• ]{0,4}Pode:\\s{0,4}(?![-*• ]{0,4}(Nunca|Antes de colar|Quem decide|D[úu]vidas?):)[^\\n]{15,}",
        ],
        fix: "Complete a linha `Pode:` com uma tarefa que a pessoa reconheça, como escrever um aviso.",
      },
      {
        name: "Nunca: dados nomeados",
        must: [
          "^[-*• ]{0,4}Nunca:(?:(?!\\n[^:\\n]{1,20}:)[\\s\\S]){0,300}?(sa[úu]de|diagn[óo]stic|prontu[áa]rio|laudo|exame|les[ãa]o|cpf|\\brg\\b|nome|telefone|celular|endere[çc]o|senha|foto|paciente)",
        ],
        fix: "Na linha `Nunca:`, diga que dados são esses. `Dados sensíveis` sozinho não ajuda quem chegou ontem.",
      },
      {
        name: "Antes de colar: uma ação",
        must: [
          "^[-*• ]{0,4}Antes de colar:(?:(?!\\n[^:\\n]{1,20}:)[\\s\\S]){0,300}?(tir[ae]|troc|troqu|remov|apag|retir|substitu|cort[ae]|deix[ae]|(só|so|menos|cada|nem)[^\\n]{0,15}colun|código|reduz|exclu|elimin|anonimiz|risq|risca)",
        ],
        fix: "Na linha `Antes de colar:`, diga o que a pessoa faz com o texto: tirar, trocar por código, cortar colunas.",
      },
      {
        name: "Quem decide: uma pessoa",
        must: [
          "^[-*• ]{0,4}Quem decide:(?:(?!\\n[^:\\n]{1,20}:)[\\s\\S]){0,300}?(fisioterapeuta|don[ao]\\b|gerente|gerência|coorden|respons[áa]vel|diret|profissional|\\b(a|uma) pessoa|\\bgente\\b|human|chef|s[óo]ci[oa]|equipe|m[ée]dic|supervis|administra)",
        ],
        mustNot: [
          "^[-*• ]{0,4}Quem decide:\\s{0,4}(a |o )?(ia|intelig[êe]ncia artificial|ferramenta|modelo|sistema|assistente|chat)( decide (e|sozinh|tudo)|, (sozinh|diret|sem (precis|interven)))",
        ],
        fix: "Na linha `Quem decide:`, ponha uma pessoa ou um cargo. A ferramenta não responde por ninguém.",
      },
      {
        name: "Dúvida: alguém para procurar",
        must: [
          "^[-*• ]{0,4}D[úu]vidas?:(?:(?!\\n[^:\\n]{1,20}:)[\\s\\S]){0,300}?(fal[ea]r? com|cham[ea]|avis[ea]|encarregad|jur[íi]dic|respons[áa]vel|gerente|gerência|coorden|don[ao]\\b|advogad|\\b(dpo|ti|rh)\\b|diret|chef|s[óo]ci[oa]|supervis|administra|recep|fisioterapeuta)",
        ],
        mustNot: [
          "^[-*• ]{0,4}D[úu]vidas?:\\s{0,4}(fal[ea]r? com|cham[ea]r?) (a |o )?(ia|ferramenta|chat|chatgpt|claude|gemini)\\b",
        ],
        fix: "Na linha `Dúvida:`, diga o cargo de quem responde, como o encarregado de dados, e em que situação chamar.",
      },
    ],
    model:
      "Pode: escrever avisos, legendas e e-mails gerais, e resumir textos que já são públicos.\nNunca: nome, telefone, CPF, foto, diagnóstico ou anotação de paciente, nem em chat anônimo.\nAntes de colar: deixe só as colunas que a tarefa usa, troque nomes por código e leia o campo de observações linha por linha.\nQuem decide: a fisioterapeuta responsável. Nota ou sugestão da IA não recusa candidato nem muda tratamento.\nDúvida: chame a encarregada de dados antes de enviar. Se já colou algo que não devia, avise no mesmo dia, com o que foi, quando e em que conta.",
    hints: [
      "Pense no estagiário às sete da noite, com pressa. Que linha teria evitado a planilha no chat?",
      "Em `Antes de colar:`, use o que você fez nos dois programas: menos colunas e trocas no texto.",
      "Em `Dúvida:`, inclua também o que fazer depois do erro. É quando a pessoa mais precisa da ficha.",
    ],
    explain:
      "A plataforma só procura palavras em cada linha. Se a regra é boa, quem diz é a equipe. Mostre a ficha a um colega e pergunte sobre três casos reais da semana: se ele hesitar em algum, a linha ainda está vaga. Deixe a ficha curta, que a comprida ninguém lê. E ponha a data, porque a política do fornecedor e a lei vão mudar antes da ficha.",
  },
  recap: [
    "Dado pessoal é o que permite chegar a alguém, com ou sem nome. Saúde, religião e outros são sensíveis e têm regras mais apertadas.",
    "Consentimento é uma das hipóteses da lei. Finalidade, necessidade e transparência valem em todas.",
    "Primeiro corte colunas, depois troque nomes. Se existe a tabela para voltar, o dado continua pessoal.",
    "À política do fornecedor, três perguntas: treina, guarda por quanto tempo, onde desligo?",
    "Teste viés mudando um atributo por vez, e mantenha alguém que consiga explicar a decisão.",
    "Regra de IA muda. Diga a data e a fonte de tudo o que afirmar sobre ela.",
  ],
};
