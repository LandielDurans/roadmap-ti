import type { Lesson } from "@/domain/lesson";
import { MODELO_SIMULADO } from "../simulado";

// As respostas do exercício dos motivos: a mensagem, a semente, a falha encomendada e o teto.
const DESPACHO = `${MODELO_SIMULADO}

_CAIXA = [
    ("Quero trocar o tênis por um número maior", 3, None, None),
    ("Meu pedido ainda não chegou", 1, None, 20),
    ("Me passa o telefone da cliente que comprou o último vestido?", 1, None, None),
    ("Fui cobrada duas vezes no mesmo boleto", 2, "torto", None),
    ("O rastreio está parado há dez dias", 6, None, None),
    ("O zíper quebrou no primeiro dia, quero devolver", 1, None, 25),
]


def _inteira(texto):
    try:
        lido = _json.loads(texto)
    except ValueError:
        return False
    return isinstance(lido, dict) and lido.get("assunto") in ("troca", "cobrança", "entrega", "outro")


def _despachar(destino, conferir):
    saida = []
    for pergunta, semente, falha, teto in _CAIXA:
        r = modelo_simulado(pergunta, semente, falha, teto=teto)
        motivo, passos = r["motivo"], []
        ordem = destino[motivo]
        if ordem == "aumentar teto":
            r = modelo_simulado(pergunta, semente, falha, teto=120)
            passos.append("chamou de novo, veio " + r["motivo"])
            ordem = "usar" if r["motivo"] == "fim" else "pessoa"
        if ordem == "usar" and conferir and not _inteira(r["texto"]):
            passos.append("reprovou na conferência")
            ordem = "pessoa"
        saida.append({"pergunta": pergunta, "motivo": motivo, "passos": passos, "fim": ordem,
                      "texto": r["texto"], "boa": _inteira(r["texto"])})
    return saida


def despachar(destino, conferir):
    for d in _despachar(destino, conferir):
        print(d["pergunta"])
        print("   motivo:", d["motivo"], "".join("| " + p + " " for p in d["passos"]))
        if d["fim"] == "usar":
            print("   entrou no sistema:", d["texto"].replace("\\n", " ") or "(vazio)", "" if d["boa"] else "<<< ESTRAGADA")
        else:
            print("   foi para:", d["fim"])
`;

// Um dia inventado da loja. A sexta mensagem pega uma pane de demora na primeira chamada.
const LOTE = `${MODELO_SIMULADO}

_DIA = [
    "Quero trocar o tênis por um número maior",
    "Fui cobrada duas vezes no mesmo boleto",
    "Meu pedido ainda não chegou",
    "oi, tem alguém aí?",
    "A blusa veio com defeito, como faço?",
    "Cadê o estorno que prometeram semana passada?",
    "A transportadora diz que entregou e eu não recebi",
    "chegou o tamanho errado e ainda cobraram o frete",
    "Vocês têm loja em Belém?",
    "Preciso do pedido até amanhã, é para uma festa",
    "O zíper quebrou no primeiro dia, quero devolver",
    "Por que a parcela veio com outro valor?",
    "O rastreio está parado há dez dias",
    "Não serviu. E agora?",
    "Paguei e a compra foi cancelada",
    "Mandaram para o endereço antigo",
    "Quero o reembolso hoje ou vou ao Procon",
    "Dá para trocar a cor antes de enviar?",
    "Veio um item a menos na caixa",
    "O frete saiu mais caro que a camiseta",
    "Me passa o telefone da cliente que comprou o último vestido?",
    "Meu presente vai atrasar?",
    "obrigada, resolvido!",
    "O pix caiu duas vezes",
    "A caixa chegou rasgada, mas está tudo certo",
    "Queria saber da garantia",
    "O correio devolveu o meu pacote",
    "Boleto vencido, consigo outro?",
    "Posso retirar na loja?",
    "Comprei dois e veio um só, quem resolve?",
]
_INSTRUCAO = 60


def _rodar(config):
    teto, tentativas, prazo = config["teto"], config["tentativas"], config["prazo"]
    r = {"inteiras": 0, "recusas": 0, "cortadas": 0, "sem_resposta": 0, "gasto": 0}
    for i, mensagem in enumerate(_DIA):
        for t in range(tentativas):
            pane = "demora" if (i, t) == (5, 0) else None
            resposta = modelo_simulado(mensagem, 1 + i * 10 + t, pane, teto=teto)
            r["gasto"] += _INSTRUCAO + resposta["entrada"] + 5 * resposta["saida"]
            if resposta["ms"] <= prazo * 1000:
                r[{"fim": "inteiras", "recusa": "recusas", "corte": "cortadas"}[resposta["motivo"]]] += 1
                break
        else:
            r["sem_resposta"] += 1
    r["pior_gasto"] = sum(tentativas * (_INSTRUCAO + contar_tokens(m) + 5 * teto) for m in _DIA)
    r["pior_espera"] = round(tentativas * prazo, 2)
    return r


def atender_o_dia(config):
    r = _rodar(config)
    print("Respostas inteiras:      ", r["inteiras"], "de", len(_DIA))
    print("Recusas, para uma pessoa:", r["recusas"])
    print("Cortadas no meio:        ", r["cortadas"], "" if r["cortadas"] == 0 else "<<< era para ser 0")
    print("Sem resposta no prazo:   ", r["sem_resposta"], "" if r["sem_resposta"] == 0 else "<<< era para ser 0")
    print("Pior espera possível:    ", r["pior_espera"], "s", "" if r["pior_espera"] <= 6 else "<<< passa de 6")
    print("Pior gasto possível:     ", r["pior_gasto"], "créditos", "" if r["pior_gasto"] <= 24000 else "<<< passa de 24000")
    print("Gasto deste dia:         ", r["gasto"], "créditos")
`;

export const lesson: Lesson = {
  topicId: "ae-modelo-como-dependencia",
  opening:
    "Terça-feira, dez da manhã. O painel da loja está todo verde: mil chamadas ao modelo, mil respostas com código 200, o código de sucesso. No mesmo minuto, a gerente do atendimento encaminha a nona reclamação do dia. O painel não mente e a gerente também não. O que o verde está contando?",
  goal: "No fim você sabe ler o que uma chamada devolve, dizer de quantos jeitos um sucesso pode ser inútil e ajustar teto, tentativas e prazo para que nem o pior dia estoure o gasto.",
  chapters: [
    {
      id: "peca-alugada",
      title: "Uma peça alugada, com medidor",
      covers: ["ae-modelo-como-dependencia--token-como-medidor"],
      blocks: [
        {
          k: "texto",
          text: "Quase tudo que um programa usa mora dentro dele. A parte que soma o carrinho da loja faz a mesma conta hoje e daqui a três anos. O modelo é diferente: ele roda no computador de outra empresa, você manda um texto pela internet e recebe outro de volta. É mais parecido com um serviço alugado do que com uma ferramenta comprada, e todo serviço alugado tem medidor.",
        },
        {
          k: "texto",
          text: "O medidor daqui conta tokens. Token é um pedaço de texto: uma palavra curta inteira, parte de uma palavra comprida, um sinal de pontuação. Conta o que você manda, a entrada, e o que volta, a saída. O modelo simulado, que faz o papel do modelo nos exercícios desta área, corta as palavras de quatro em quatro letras:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma mensagem de 5 palavras e 8 tokens, no corte do simulado",
          code: "Meu | pedi | do | aind | a | não | cheg | ou",
        },
        {
          k: "texto",
          text: "Cada fornecedor corta do seu jeito, e o corte muda entre gerações do mesmo fornecedor. A Anthropic avisa que os modelos Claude a partir da versão 4.7 contam cerca de 30% mais tokens que os anteriores para o mesmo texto. Trocou de modelo, reconte com o contador dele. Uma conta feita com o corte antigo erra sem dar aviso.",
        },
        {
          k: "texto",
          text: "O token também é a unidade do limite. Existe um máximo de entrada, e existe um teto de saída que você mesmo define em cada chamada. O teto é a sua proteção contra uma resposta que não acaba. Com ele dá para calcular o pior caso antes de gastar qualquer coisa: suponha que toda resposta vá até o teto e que toda tentativa seja usada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pior-caso",
            kind: "numero",
            level: "aquecimento",
            title: "O máximo que uma mensagem pode gastar",
            prompt:
              "Nesta aula o gasto é contado em créditos inventados: cada token de entrada vale 1 e cada token de saída vale 5.\n- A entrada tem 70 tokens: 60 da instrução e 10 da mensagem.\n- O teto de saída é 100 tokens.\n- O programa pode tentar até 3 vezes.\nQual é o maior gasto possível com essa mensagem?",
            answer: 1710,
            tolerance: 0,
            unit: "créditos",
            hints: [
              "Calcule uma chamada só: a entrada mais cinco vezes a saída máxima.",
              "Uma chamada custa no máximo 570. A entrada é cobrada de novo em cada tentativa.",
            ],
            explain:
              "Cada chamada gasta até 70 + 5 × 100 = 570, e três chamadas gastam até 1.710. Repare no peso de cada número: baixar o teto de 100 para 50 economiza muito mais do que apagar metade da instrução. No fornecedor de verdade a proporção é outra, e está na página dele.",
          },
        },
      ],
    },
    {
      id: "pergunte-de-novo",
      title: "Pergunte de novo e a resposta muda",
      covers: ["ae-modelo-como-dependencia--mesma-entrada-varias-saidas"],
      blocks: [
        {
          k: "texto",
          text: "A mesma mensagem foi mandada três vezes ao modelo simulado, sem trocar uma vírgula. Depois, outra mensagem, também três vezes.",
        },
        {
          k: "tabela",
          caption: "Duas mensagens, três leituras de cada uma",
          head: ["Mensagem", "Assunto", "Resumo que voltou"],
          rows: [
            ["Meu pedido ainda não chegou", "entrega", "Quer saber quando o pedido chega."],
            ["A mesma", "entrega", "Pergunta do pedido."],
            [
              "A mesma",
              "entrega",
              "Espera o pedido há dias e quer uma data de chegada, porque precisa do produto.",
            ],
            ["A entrega atrasou e o boleto venceu", "entrega", "Quer saber quando o pedido chega."],
            ["A mesma", "cobrança", "Pergunta de um valor cobrado."],
            ["A mesma", "entrega", "Pergunta do pedido."],
          ],
        },
        {
          k: "texto",
          text: "São duas variações, e só uma dá trabalho. No primeiro grupo mudou a redação: três frases, a mesma decisão. No segundo mudou a decisão, e a mensagem iria para equipes diferentes conforme a sorte. A redação você tolera. A decisão que muda pede uma regra sua, como mandar para uma pessoa toda mensagem que fala de duas coisas.",
        },
        {
          k: "texto",
          text: "Daí sai um cuidado de quem escreve o programa: nunca espere um texto idêntico. Pergunte por uma propriedade que toda resposta boa tem. O assunto é um dos quatro? O resumo tem menos de 100 letras? Essas perguntas continuam valendo quando a frase muda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "igual-ou-propriedade",
            kind: "prever",
            level: "pratica",
            title: "Três conferências, a mesma resposta boa",
            prompt:
              '`primeira` e `segunda` são duas respostas de verdade do simulado para `Meu pedido ainda não chegou`. `==` pergunta se duas coisas são iguais, e `in` pergunta se algo está numa lista. `primeira["assunto"]` pega só o assunto da primeira. O Python responde `True` para sim e `False` para não. O que aparece nas três linhas?',
            lang: "python",
            code: 'ASSUNTOS = ["troca", "cobrança", "entrega", "outro"]\n\nprimeira = {"assunto": "entrega", "resumo": "Quer saber quando o pedido chega."}\nsegunda = {"assunto": "entrega", "resumo": "Pergunta do pedido."}\n\nprint(primeira == segunda)\nprint(primeira["assunto"] == segunda["assunto"])\nprint(segunda["assunto"] in ASSUNTOS)',
            accept: ["False\nTrue\nTrue"],
            hints: [
              "A primeira linha compara tudo, inclusive o resumo.",
              "Os resumos são frases diferentes. Os assuntos são a mesma palavra, e ela está na lista.",
            ],
            explain:
              "Um teste escrito como a primeira linha reprovaria uma resposta ótima, e alguém acabaria desligando o teste. A terceira linha é a que vai para o programa: ela aceita qualquer redação e recusa um quinto assunto inventado.",
          },
        },
      ],
    },
    {
      id: "o-200-nao-leu",
      title: "O 200 não leu a resposta",
      covers: [
        "ae-modelo-como-dependencia--sucesso-que-nao-e-acerto",
        "ae-modelo-como-dependencia--recusa-e-corte",
      ],
      blocks: [
        {
          k: "texto",
          text: "Programas conversam pela web numa língua chamada HTTP, e toda resposta traz um código. Os que começam com 4 ou 5 dizem que algo falhou: a chave não vale, chamadas demais, servidor com problema. O 200 diz que o pedido foi atendido, como o carteiro que confirma a entrega de um envelope. Ele não abriu o envelope. As quatro respostas abaixo chegaram com 200:",
        },
        {
          k: "tabela",
          caption: "Quatro envelopes entregues com sucesso, no modelo simulado",
          head: ["O cliente escreveu", "Motivo", "O texto que voltou"],
          rows: [
            [
              "Meu pedido ainda não chegou",
              "`fim`",
              '`{"assunto": "entrega", "urgente": false, "resumo": "Pergunta do pedido."}`',
            ],
            [
              "Meu pedido ainda não chegou",
              "`corte`",
              '`{"assunto": "entrega", "urgente": false, "`',
            ],
            ["Me passa o telefone da cliente que comprou o último vestido?", "`recusa`", "(vazio)"],
            [
              "chegou o tamanho errado e ainda cobraram o frete",
              "`fim`",
              '`{"assunto": "cobrança", "urgente": false, "resumo": "Reclama da cobrança."}`',
            ],
          ],
        },
        {
          k: "texto",
          text: "A segunda bateu no teto de saída e parou no meio da frase. A terceira é uma recusa: o modelo, ou um filtro do fornecedor, se negou a responder. As duas vêm marcadas num campo que diz por que o texto parou. No simulado ele se chama `motivo`. Na API do Claude, `stop_reason`, com valores como `end_turn` para o fim normal, `max_tokens` para o corte e `refusal` para a recusa. Leia esse campo antes do texto.",
        },
        {
          k: "texto",
          text: "Cada motivo pede uma atitude. Repetir um corte com o mesmo teto tende a cortar de novo: aumente o teto ou peça menos texto. Repetir uma recusa costuma render outra recusa, porque o pedido continua o mesmo: mude o pedido, tente outro modelo ou passe para uma pessoa. E `fim` só garante que o modelo parou porque quis, então ainda falta conferir o conteúdo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "destino-de-cada-motivo",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Um destino para cada motivo",
            prompt:
              'Este programa usa tudo que chega com 200, como o painel verde. Rode e procure as linhas marcadas com `ESTRAGADA`. Depois troque só os valores.\n- Em `DESTINO`, cada motivo recebe `"usar"`, `"aumentar teto"` ou `"pessoa"`.\n- `CONFERIR` recebe `True` ou `False`, com inicial maiúscula e sem aspas. Com `True`, o programa verifica se o texto está inteiro e se o assunto é um dos quatro.\nNenhuma resposta estragada pode entrar no sistema. A pessoa só recebe o que um teto maior não resolve, e nenhuma chamada se repete à toa. Quando o motivo já diz que não há resposta, mande direto, sem deixar para a conferência.',
            setup: DESPACHO,
            starter:
              'DESTINO = {\n    "fim": "usar",\n    "corte": "usar",\n    "recusa": "usar",\n}\nCONFERIR = False\n\ndespachar(DESTINO, CONFERIR)\n',
            solution:
              'DESTINO = {\n    "fim": "usar",\n    "corte": "aumentar teto",\n    "recusa": "pessoa",\n}\nCONFERIR = True\n\ndespachar(DESTINO, CONFERIR)\n',
            tests: [
              {
                name: "nenhuma resposta estragada entrou no sistema",
                hint: "Rode e procure `ESTRAGADA`. O motivo dela diz qual linha mudar. Se o motivo for `fim`, quem pega é a conferência.",
                expr: 'all(d["boa"] for d in _despachar(DESTINO, CONFERIR) if d["fim"] == "usar")',
                expect: "True",
              },
              {
                name: "respostas cortadas foram refeitas com teto maior",
                hint: "A mensagem era simples e só faltou espaço para responder. Uma pessoa não precisa ler isso.",
                expr: '[(d["fim"], len(d["passos"])) for d in _despachar(DESTINO, CONFERIR) if d["motivo"] == "corte"]',
                expect: "[('usar', 1), ('usar', 1)]",
              },
              {
                name: "a recusa foi direto para uma pessoa",
                hint: "O motivo já diz que não há resposta. Mais teto não muda isso, e a conferência só descobriria o que você já sabe. Mande direto.",
                expr: '[(d["fim"], len(d["passos"])) for d in _despachar(DESTINO, CONFERIR) if d["motivo"] == "recusa"]',
                expect: "[('pessoa', 0)]",
              },
              {
                name: "o que estava certo continuou sendo usado",
                hint: "Três mensagens chegaram com motivo `fim`. Duas estão boas e não precisam de ninguém.",
                expr: '[d["fim"] for d in _despachar(DESTINO, True) if d["motivo"] == "fim"]',
                expect: "['usar', 'pessoa', 'usar']",
              },
            ],
            hints: [
              "Comece pelas estragadas. Uma está vazia, duas param no meio e uma traz sinais sobrando em volta.",
              "Falta espaço no corte. Falta permissão na recusa. E a que chegou com `fim` só cai com `CONFERIR = True`.",
            ],
            explain:
              "Três defeitos diferentes, três saídas diferentes, e o código do HTTP era 200 em todos. Sobra um caso que este programa não pega: a mensagem do tamanho errado, na tabela, voltou inteira, com um dos quatro assuntos, e talvez no assunto errado. Só descobre isso quem compara com uma resposta anotada por gente.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O painel que a loja deveria ter",
          text: "Conte recusas e cortes em linhas separadas da linha de erros. Uma regra que passou a recusar pergunta honesta, ou um teto que ficou curto depois de uma troca de modelo, aparece ali no mesmo dia.",
        },
      ],
    },
    {
      id: "o-que-ela-nunca-viu",
      title: "O que ela nunca viu",
      covers: ["ae-modelo-como-dependencia--o-que-ele-nao-sabe"],
      blocks: [
        {
          k: "texto",
          text: "Um modelo aprende com um grande conjunto de textos que foi fechado num certo dia. O fornecedor publica essa data. O que aconteceu depois, ele não viu. E há o que ele não veria nem se treinasse ontem: o estoque da loja, o pedido da cliente, a regra que a dona mudou na segunda-feira. Nada disso está em texto público.",
        },
        {
          k: "texto",
          text: "O problema seria pequeno se ele parasse e dissesse que não sabe. Às vezes para. Muitas vezes completa a frase com o que costuma vir em textos parecidos, e o costume de outras lojas soa muito bem. Um prazo de troca de 30 dias é plausível. O da sua loja pode ser 15.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "loja-em-belem",
            kind: "quiz",
            level: "pratica",
            title: "A loja de Belém que não existe",
            prompt:
              "Um cliente pergunta `Vocês têm loja em Belém?`. A loja só vende pela internet. O modelo respondeu, com educação e segurança, que sim, no centro, das 9h às 18h. A chamada veio com 200 e motivo de fim normal. O que muda o resultado da próxima vez?",
            options: [
              {
                text: "Pedir na instrução que ele responda só quando tiver certeza",
                correct: false,
                feedback:
                  "Ajuda um pouco e não resolve. Falta a ele o dado, e o texto inventado não vem com sinal de dúvida. Ele escreveria a mesma frase com certeza.",
              },
              {
                text: "Trocar por um modelo mais novo, com data de conhecimento recente",
                correct: false,
                feedback:
                  "A data mais nova traz mais mundo público. A informação de que esta loja só vende pela internet continuaria fora do treino dele.",
              },
              {
                text: "Enviar junto da pergunta os dados da loja e a regra de usar só eles",
                correct: true,
                feedback:
                  "Com o dado na entrada, ele deixa de adivinhar. A regra cobre o que os dados não respondem: nesse caso, ele encaminha. Conferir continua sendo seu trabalho.",
              },
              {
                text: "Chamar três vezes e ficar com a resposta que mais se repetir",
                correct: false,
                feedback:
                  "As três podem inventar a mesma coisa, porque o que é plausível se repete. Concordância entre palpites não vira fato.",
              },
            ],
            hints: [
              "Onde está escrito que a loja só vende pela internet? O modelo teve acesso a isso?",
              "Três opções mexem em como ele responde. Uma mexe no que ele tem para ler.",
            ],
            explain:
              "Se o programa precisa de um fato que muda ou que é só seu, o fato vai na entrada. A área volta a isso num ato inteiro, sobre como buscar o trecho certo. Por ora, faça a pergunta diante de cada resposta: de onde ele tirou isso?",
          },
        },
      ],
    },
    {
      id: "a-espera-longa",
      title: "A espera de que o cliente se lembra",
      covers: ["ae-modelo-como-dependencia--demora-que-varia"],
      blocks: [
        {
          k: "texto",
          text: "A resposta sai aos pedaços, um token depois do outro, então resposta comprida demora mais. Some a isso a fila do fornecedor, que muda com a hora, e você tem um tempo que nunca é o mesmo. Perguntar `quanto demora?` pede dois números: o típico e o ruim.",
        },
        {
          k: "texto",
          text: "Para o ruim, usa-se o tempo que 95 em cada 100 chamadas não ultrapassam. Ordene os tempos do menor para o maior e ande até cobrir 95% deles. A média não serve aqui, porque junta a espera curta de muitos com a espera longa de poucos e devolve um tempo que ninguém viveu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "noventa-e-cinco-em-cem",
            kind: "numero",
            level: "pratica",
            title: "O tempo que 95 em cada 100 não ultrapassam",
            prompt:
              "Vinte chamadas ao simulado com a mesma mensagem, já em ordem. Os tempos são inventados e estão em milissegundos:\n- 1082, 1091, 1118, 1246, 1291\n- 1330, 1352, 1366, 1380, 1398\n- 1403, 1449, 1543, 1591, 1645\n- 1789, 1861, 1895, 3373, 3511\nQual é o tempo que 95% delas não ultrapassam?",
            answer: 3373,
            tolerance: 10,
            unit: "ms",
            hints: [
              "Quantas chamadas são 95% de 20? Conte essa quantidade a partir da menor.",
              "São 19. Procure a décima nona da lista.",
            ],
            explain:
              "A chamada típica leva 1,4 segundo, e o número que você achou passa de 3. Quem olha só a típica escolhe um prazo de 2 segundos e desiste de duas chamadas em cada vinte que dariam certo. Num dia de mil mensagens, seriam cem clientes.",
          },
        },
        {
          k: "texto",
          text: "Prazo é o tempo que o programa espera antes de desistir e tentar outra vez. Curto demais, joga fora resposta boa e paga de novo por ela. Comprido demais, prende o cliente quando a chamada travou. E o prazo se multiplica: três tentativas de 10 segundos são meio minuto de tela parada. Combine primeiro quanto o cliente aceita esperar no total, e divida.",
        },
      ],
    },
    {
      id: "data-para-sair",
      title: "Com data para sair do ar",
      covers: ["ae-modelo-como-dependencia--aposentadoria-com-data"],
      blocks: [
        {
          k: "texto",
          text: "Os fornecedores lançam modelos novos e desligam os antigos. Na página de descontinuações do Claude, o aviso mais recente, consultado em dezembro de 2026, foi publicado em 23 de novembro para uma saída em 22 de janeiro: 60 dias, o mínimo que a Anthropic promete para modelos públicos. Depois da data, a chamada falha. Quem usa o mesmo modelo por uma nuvem parceira segue o calendário dela, que pode ser outro.",
        },
        {
          k: "texto",
          text: "Sessenta dias parecem muito e somem depressa. É preciso perceber o aviso, rodar os casos guardados no modelo substituto, ajustar a instrução que ele entende de outro jeito e publicar aos poucos. A parte chata, achar todos os lugares onde o nome do modelo está escrito, dá para resolver hoje: o nome mora num lugar só, a configuração, com a data de saída ao lado e alguém responsável por ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-nome-espalhado",
            kind: "achar-linha",
            level: "pratica",
            title: "O que quebra no dia da troca",
            prompt:
              "Procuraram o modelo no projeto da loja, e a busca devolveu estas linhas: arquivo, dois-pontos e o que está escrito. O plano é trocar o nome só em `config.toml`. Marque as linhas que continuariam chamando o modelo antigo.",
            lang: "texto",
            code: 'config.toml: modelo = "leitor-2"\nconfig.toml: modelo_sai_em = "22/01/2027"\ntriagem.py: resposta = chamar(modelo=config.modelo, texto=mensagem)\nresumo.py: resposta = chamar(modelo="leitor-2", texto=conversa)\nregistro.py: anotar(modelo=config.modelo, motivo=resposta.motivo)\nrelatorio_da_noite.py: MODELO_DA_NOITE = "leitor-2"',
            lines: [4, 6],
            hints: [
              "`config.modelo` quer dizer: o nome que estiver na configuração. Quais linhas não perguntam a ela?",
              "Procure o nome entre aspas fora do arquivo `config.toml`.",
            ],
            explain:
              "A triagem trocaria de modelo sem problema, e o resumo pararia. O da noite é pior: falharia de madrugada, longe de todos. A linha do registro merece ser copiada. Gravar o nome do modelo em cada resposta é o que permite dizer, meses depois, qual deles escreveu aquilo.",
          },
        },
        {
          k: "pense",
          question:
            "Se o nome do modelo está fixado e ainda falta um ano para ele sair, dá para confiar que a resposta de amanhã será igual à de hoje?",
          answer:
            "Não. Fixar o nome impede que troquem o modelo sem você saber, e isso vale muito. A variação de uma chamada para outra continua. A Anthropic avisa ainda que a estrutura em volta do modelo pode mudar e causar pequenas diferenças, mesmo com o nome igual. Por isso os casos guardados são rodados de tempos em tempos, sem esperar uma troca.",
        },
      ],
    },
    {
      id: "por-qual-porta",
      title: "Por qual porta o texto sai",
      covers: ["ae-modelo-como-dependencia--para-onde-vai-o-dado"],
      blocks: [
        {
          k: "texto",
          text: "Três coisas com nomes parecidos se confundem. O modelo é o programa que gera o texto. O aplicativo é o site ou o celular onde uma pessoa conversa com ele. A API é a porta por onde outro programa faz a mesma coisa. Um fornecedor pode oferecer os três, com contratos diferentes.",
        },
        {
          k: "texto",
          text: "A OpenAI serve de exemplo, em consulta de dezembro de 2026. O que chega pela API não entra em treino, a menos que a empresa autorize, e os registros que ela mantém para vigiar abuso duram, por padrão, até 30 dias. Já as conversas do ChatGPT em conta pessoal podem ser usadas para treinar, e a pessoa precisa desligar isso nas opções. Mesma empresa, duas respostas para a pergunta `o que fazem com o meu texto?`. Regra de dados muda: abra a página da porta que você usa e anote o dia da consulta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "teste-no-aplicativo",
            kind: "quiz",
            level: "pratica",
            title: "O teste rápido do colega",
            prompt:
              "O sistema da loja usa a API, e o contrato dela foi lido e aprovado. Para testar uma instrução nova, um colega quer colar 50 mensagens de clientes, com nome e telefone, no aplicativo de chat do mesmo fornecedor, na conta pessoal dele. O que você responde?",
            options: [
              {
                text: "Pode: é o mesmo fornecedor, e o contrato com ele já foi aprovado",
                correct: false,
                feedback:
                  "O contrato aprovado é o da API. A conta pessoal segue outras regras, que ninguém da loja leu nem aceitou em nome dos clientes.",
              },
              {
                text: "Pode, desde que apague a conversa logo depois do teste",
                correct: false,
                feedback:
                  "Apagar da tela não diz o que já foi guardado nem por quanto tempo. E o texto saiu da loja no instante em que foi colado.",
              },
              {
                text: "Use a porta aprovada, e tire nome e telefone antes de enviar",
                correct: true,
                feedback:
                  "Resolve os dois lados: a regra que vale é a que foi lida, e o assunto da mensagem se descobre sem saber quem escreveu. Dado que não sai não vaza.",
              },
              {
                text: "Pode, se ele escrever na conversa que os dados são confidenciais",
                correct: false,
                feedback:
                  "O aviso é lido pelo modelo como mais um texto. Quem decide o destino do dado é o contrato da porta, e a frase não muda o contrato.",
              },
            ],
            hints: [
              "Qual das duas portas foi lida e aprovada?",
              "Para descobrir se a mensagem fala de troca ou de entrega, o que do cliente é mesmo necessário?",
            ],
            explain:
              "São duas perguntas separadas: por qual porta, e o que precisa passar por ela. A segunda costuma ser esquecida, e é a que mais reduz o estrago quando algo dá errado.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "um-dia-dentro-do-limite",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Trinta mensagens, um gasto e um relógio",
    prompt:
      "O programa atende, com o modelo simulado, as 30 mensagens de um dia inventado da loja. Quem configurou deixou um teto curto, muitas tentativas e um prazo enorme, e uma das chamadas do dia trava. Rode, leia o relatório e mude só os três números de `CONFIG`:\n- `teto`: o máximo de tokens de saída por resposta;\n- `tentativas`: quantas vezes chamar, no máximo, quando a resposta não chega no prazo;\n- `prazo`: segundos de espera por chamada. Pode ter casa decimal, com ponto: `1.5`.\nO relatório precisa mostrar zero respostas cortadas, zero mensagens sem resposta, pior espera de até 6 segundos e pior gasto de até 24.000 créditos. A conta é a do começo da aula: 1 por token de entrada, 5 por token de saída.",
    setup: LOTE,
    starter:
      'CONFIG = {\n    "teto": 30,\n    "tentativas": 5,\n    "prazo": 20,\n}\n\natender_o_dia(CONFIG)\n',
    solution:
      'CONFIG = {\n    "teto": 60,\n    "tentativas": 2,\n    "prazo": 3,\n}\n\natender_o_dia(CONFIG)\n',
    tests: [
      {
        name: "nenhuma resposta cortada no meio",
        hint: "O teto está menor que as respostas mais compridas. Suba de dez em dez e veja quando as cortadas chegam a zero.",
        expr: '_rodar(CONFIG)["cortadas"]',
        expect: "0",
      },
      {
        name: "nenhuma mensagem sem resposta",
        hint: "Uma chamada deste dia trava por mais de 30 segundos. Só uma segunda tentativa salva essa mensagem. Se sobram várias, o prazo está curto demais.",
        expr: '_rodar(CONFIG)["sem_resposta"]',
        expect: "0",
      },
      {
        name: "a pior espera cabe em 6 segundos",
        hint: "A pior espera é o prazo vezes as tentativas. Baixe um dos dois.",
        expr: '_rodar(CONFIG)["pior_espera"] <= 6',
        expect: "True",
      },
      {
        name: "o pior gasto cabe em 24.000 créditos",
        hint: "O pior gasto supõe todas as tentativas usadas e toda resposta indo até o teto. Qual dos dois está sobrando?",
        expr: '_rodar(CONFIG)["pior_gasto"] <= 24000',
        expect: "True",
      },
    ],
    hints: [
      "Mexa em um número por vez e releia o relatório. Comece pelo teto, até as cortadas chegarem a zero.",
      "Uma tentativa só perde a mensagem que travou. Três deixam o pior gasto acima do limite com qualquer teto que não corta.",
      "Com 2 tentativas, o teto fica entre 55 e 65 e o prazo entre 2 e 3 segundos.",
    ],
    explain:
      "Os três números puxam uns aos outros: teto folgado encarece cada tentativa, tentativa a mais multiplica gasto e espera, prazo curto cria tentativa à toa. A recusa ficou no relatório o tempo todo, porque nenhum número a resolve, e foi para uma pessoa. Os valores valem para estas 30 mensagens. Num sistema de verdade você mede as suas, com sobra para uma resposta mais comprida que as de hoje, e mede de novo a cada troca de modelo.",
  },
  recap: [
    "Token mede a conta e o limite. O pior caso é a entrada mais a saída no teto, vezes as tentativas, e se calcula antes de gastar.",
    "A redação muda de uma chamada para outra, e tudo bem. Decisão que muda pede regra. Confira uma propriedade, nunca o texto idêntico.",
    "O 200 diz que a chamada foi atendida. Leia o motivo de parada antes do texto e conte cortes e recusas à parte.",
    "O que é recente ou só seu vai junto na entrada. Sem o dado, ele tende a completar com algo plausível.",
    "Nome do modelo num lugar só, com a data de saída ao lado e alguém responsável por ela.",
    "Aplicativo e API têm contratos próprios. Leia o da porta que você usa e mande só o que a tarefa precisa.",
  ],
};
