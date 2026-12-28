import type { Lesson } from "@/domain/lesson";

// Toda pessoa, número e senha desta aula é inventada. Os CPFs têm dígito que não fecha.
const TARJA = `import re as _re
import unicodedata as _uni
from collections import Counter as _Counter


class _Fala(str):
    __repr__ = str.__str__


def _chao(texto):
    solto = _uni.normalize("NFD", texto.lower())
    return "".join(l for l in solto if not _uni.combining(l))


def _codigos(texto):
    return _re.findall(r"\\b[A-ZÀ-Ú]{3,}_[A-Z0-9]{1,3}\\b", texto)


def _ainda_tem(texto, **pistas):
    achadas = [nome.replace("_", " ") for nome, regra in pistas.items() if _re.search(regra, _chao(texto))]
    return _Fala("ainda dá para ler: " + ", ".join(achadas) if achadas else "certo")


def _historia(texto, **trechos):
    sumiu = [nome.replace("_", " ") for nome, regra in trechos.items() if not _re.search(regra, _chao(texto))]
    return _Fala("sumiu da história: " + ", ".join(sumiu) if sumiu else "certo")


def mostrar_codigos(texto):
    print(texto.strip())
    print("---")
    contagem = _Counter(_codigos(texto))
    print("Códigos usados:", ", ".join(f"{c} ({n})" for c, n in contagem.items()) or "nenhum")
`;

const RECADO = `${TARJA}

def _papeis(texto):
    contagem = _Counter(_codigos(texto))
    colado = _re.search(r"\\b[A-ZÀ-Ú]{3,}[0-9]{1,3}\\b", texto)
    if len(contagem) < 2 and colado:
        return _Fala(f"em {colado.group()} falta o _ entre a palavra e o número")
    if len(contagem) < 2:
        return _Fala("há menos de dois códigos: a leitora e o atendente precisam de um cada")
    leitora = _codigos(texto)[0]
    if not any(n > 1 for c, n in contagem.items() if c != leitora):
        return _Fala("o atendente aparece duas vezes na história e precisa do mesmo código nas duas")
    return _Fala("certo")
`;

const RECLAMACAO = `${TARJA}

def _frase(texto, *pistas):
    for frase in _re.split(r"(?<=[.!?])\\s+", texto):
        if all(_re.search(p, _chao(frase)) for p in pistas):
            return set(_codigos(frase))
    return None


def _papeis(texto):
    promessa = _frase(texto, "promet", "renova")
    cobranca = _frase(texto, "cobrou")
    if promessa is None:
        return _Fala("sumiu a frase de quem prometeu renovar")
    if cobranca is None:
        return _Fala("sumiu a frase de quem cobrou o livro")
    if not promessa:
        return _Fala("quem prometeu ficou sem código")
    if len(cobranca) < 2:
        return _Fala("na frase da cobrança há duas pessoas, e elas precisam de dois códigos diferentes")
    if not promessa & cobranca:
        return _Fala("quem prometeu tem um código numa frase e outro código na outra")
    return _Fala("certo")


def _leitora(texto):
    outros = (_frase(texto, "promet", "renova") or set()) | (_frase(texto, "cobrou") or set())
    primeiro = _codigos(_re.split(r"(?i)retirei", texto)[0])[:1]
    if not primeiro:
        return _Fala("a leitora ficou sem código na primeira frase")
    return _Fala("a leitora está com o código de um atendente" if primeiro[0] in outros else "certo")


def _emprestimo(texto):
    codigos = _frase(texto, "retirei")
    if codigos is None:
        return _Fala("sumiu a frase da retirada do livro")
    return _Fala("certo" if codigos else "o empréstimo ficou sem código")
`;

// Quem se afastou de uma escola neste semestre inventado: função, lugar e dia.
const VIZINHOS = `class _Fala(str):
    __repr__ = str.__str__


_GENTE = (
    [("diretora", "Vila Nova", "12 de maio")]
    + [("coordenadora", "Vila Nova", "20 de maio")]
    + [("diretora", "outro bairro da zona norte", "7 de maio")]
    + [("coordenadora", "outro bairro da zona norte", "8 de maio")]
    + [("diretora", "outra zona", "28 de maio")]
    + [("coordenadora", "outra zona", "15 de maio")] * 4
    + [("professora", "Vila Nova", "4 de maio")] * 2
    + [("professora", "outro bairro da zona norte", "18 de maio")] * 5
    + [("professora", "outra zona", "12 de maio")]
    + [("professora", "outra zona", "22 de maio")] * 13
    + [("diretora", "Vila Nova", "3 de março")]
    + [("professora", "outra zona", "9 de fevereiro")] * 21
)
_CABE = {
    "funcao": {
        "diretora": {"diretora"},
        "gestora": {"diretora", "coordenadora"},
        "funcionária": {"diretora", "coordenadora", "professora"},
    },
    "lugar": {
        "Vila Nova": {"Vila Nova"},
        "zona norte": {"Vila Nova", "outro bairro da zona norte"},
        "cidade": {"Vila Nova", "outro bairro da zona norte", "outra zona"},
    },
    "quando": {"12 de maio": "12 de maio", "maio": "maio", "primeiro semestre": ""},
}


def _valida(pista):
    for campo, opcoes in _CABE.items():
        if pista.get(campo) not in opcoes:
            return _Fala(f"em {campo}, use um destes: " + ", ".join(opcoes))
    return _Fala("certo")


def _quantas(pista):
    return sum(
        f in _CABE["funcao"][pista["funcao"]] and l in _CABE["lugar"][pista["lugar"]] and d.endswith(_CABE["quando"][pista["quando"]])
        for f, l, d in _GENTE
    )


def _bastante(pista):
    if _valida(pista) != "certo":
        return _valida(pista)
    n = _quantas(pista)
    if n >= 5:
        return _Fala("certo")
    return _Fala("cabe uma pessoa só" if n == 1 else f"cabem só {n} pessoas")


def procurar(pista):
    if _valida(pista) != "certo":
        print("Atenção:", _valida(pista))
        return
    n = _quantas(pista)
    print(f"Uma {pista['funcao']} de escola ({pista['lugar']}) pediu afastamento: {pista['quando']}.")
    print("Pessoas que combinam com essa frase:", n)
    if n == 1:
        print("Não havia nome nenhum, e mesmo assim todos sabem quem é.")
`;

export const lesson: Lesson = {
  topicId: "pc-limpar-antes-de-colar",
  opening:
    "Uma leitora furiosa escreveu para a biblioteca. Você precisa de uma resposta calma, e um assistente ajudaria. A mensagem está copiada, a caixa está aberta, o cursor pisca. Nas dez linhas dela há nome, CPF, telefone, o nome de dois colegas seus, a doença do filho e uma senha. Para escrever uma resposta educada, de quantas dessas coisas o assistente precisa?",
  goal: "No fim você tarja um texto sem perder quem fez o quê, alarga as pistas que apontam para uma pessoa só, separa o que não pode sair e sabe o que fazer se já colou.",
  chapters: [
    {
      id: "codigo-com-papel",
      title: "Um código que diz o papel",
      covers: [
        "pc-limpar-antes-de-colar--tarja-por-funcao",
        "pc-limpar-antes-de-colar--tabela-fora",
      ],
      blocks: [
        {
          k: "texto",
          text: "O texto colado sai do seu computador e fica guardado no de outra empresa, por um prazo que não é você quem define. E a leitora confiou a mensagem à biblioteca, não ao assistente. A boa notícia é que a resposta depende do que aconteceu com o livro. Quem ela é não muda uma vírgula.",
        },
        {
          k: "tabela",
          caption: "O que a resposta à leitora usa",
          head: ["Na mensagem", "A resposta precisa?", "Por quê"],
          rows: [
            ["O prazo que foi prometido", "Sim", "É o assunto da queixa"],
            [
              "Quem prometeu e quem desmentiu",
              "O papel, sim; o nome, não",
              "A resposta diz `um colega informou`",
            ],
            ["Nome, CPF e telefone dela", "Não", "Você já sabe para quem vai enviar"],
            ["A doença do filho", "Só que houve um motivo", "O detalhe não muda a decisão"],
            ["A senha do cadastro", "Não", "Ninguém responde uma queixa com uma senha"],
          ],
        },
        {
          k: "texto",
          text: "O primeiro impulso é cobrir tudo com asteriscos. Veja o que sobra da história:",
        },
        {
          k: "comparacao",
          left: {
            title: "Asterisco",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "*** disse que *** podia renovar.\nDepois *** disse que ***\nnão podia ter dito isso.",
            },
          },
          right: {
            title: "Código com papel",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "ATENDENTE_1 disse que LEITORA_1 podia renovar.\nDepois ATENDENTE_2 disse que ATENDENTE_1\nnão podia ter dito isso.",
            },
          },
        },
        {
          k: "texto",
          text: "Com asteriscos, ninguém sabe quem prometeu nem quem desmentiu. O modelo não para por causa disso: distribui os papéis como achar provável, e a resposta pede desculpas pela pessoa errada. Com códigos, cada pessoa tem uma etiqueta que conta a função dela na história. A mesma pessoa leva sempre o mesmo código, e duas pessoas nunca dividem um. Vale para coisas também: `CONTRATO_1`, `ENDEREÇO_1`.",
        },
        {
          k: "texto",
          text: "Enquanto troca, escreva a tabela que liga código e nome, num arquivo seu, longe da conversa:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "tabela-caso-14.txt, que fica só com você",
          code: "LEITORA_1    Helena Prates\nATENDENTE_1  Caio Brito\nATENDENTE_2  Lúcia",
          notes: [
            {
              from: 1,
              to: 3,
              text: "Quando a resposta voltar pronta, a tabela serve para devolver os nomes, no seu editor.",
            },
          ],
        },
        {
          k: "texto",
          text: "Enquanto a tabela existir, alguém consegue voltar do código à pessoa. Por isso o texto tarjado ainda pede cuidado: a tarja diminui o risco e não o apaga. Guarde a tabela em outra pasta, com outro nome, e jogue fora quando o caso terminar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "trocar-tudo-de-uma-vez",
            kind: "prever",
            level: "aquecimento",
            title: "Substituir tudo de uma vez",
            prompt:
              "O `Localizar e substituir` do editor troca letra por letra, sem saber o que é nome. Este programa faz o mesmo: guarda uma frase em `texto`, troca `Rosa` por `LEITORA_1` em todos os lugares e escreve o resultado. O que aparece na tela?",
            lang: "python",
            code: 'texto = "Rosa mora na rua Rosalina."\nprint(texto.replace("Rosa", "LEITORA_1"))',
            accept: ["LEITORA_1 mora na rua LEITORA_1lina."],
            hints: [
              "Ele não procura palavras, procura as quatro letras seguidas, onde quer que estejam.",
              "Há dois lugares com `Rosa`. O segundo está no começo de um nome de rua, e o resto do nome continua lá.",
            ],
            explain:
              "O nome da rua saiu quebrado, e o pedaço que sobrou, `lina`, entrega a rua a quem conhece o bairro. Nos editores há uma opção de localizar só palavras inteiras: marque-a. O erro contrário também acontece, porque `rosa` com letra minúscula ou `Rosinha` escapam da troca. Substitua, e depois leia o texto inteiro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "tarje-o-recado",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Tarje o recado",
            prompt:
              "Limpe o recado que está entre as três aspas. Mexa só no texto: o resto do programa já está pronto.\n- Troque o nome da leitora e o do atendente por códigos em letra maiúscula, com `_` e um número, como `LEITORA_1`.\n- O atendente aparece duas vezes e leva o mesmo código nas duas.\n- Apague o CPF ou troque por um código.\n- Mantenha a história: ele disse que dava para renovar por telefone e depois disse que não.",
            setup: RECADO,
            starter:
              'LIMPO = """\nMeu nome é Marta Andrade, CPF 123.456.789-00.\nO atendente Caio disse que eu podia renovar por telefone.\nLiguei hoje, e o mesmo Caio disse que não podia.\n"""\n\nmostrar_codigos(LIMPO)\n',
            solution:
              'LIMPO = """\nMeu nome é LEITORA_1.\nO atendente ATENDENTE_1 disse que eu podia renovar por telefone.\nLiguei hoje, e o mesmo ATENDENTE_1 disse que não podia.\n"""\n\nmostrar_codigos(LIMPO)\n',
            tests: [
              {
                name: "nenhum nome e nenhum CPF ficou no texto",
                hint: "Procure o primeiro nome, o sobrenome e qualquer pedaço do número.",
                expr: '_ainda_tem(LIMPO, nome_da_leitora=r"marta|andrade", nome_do_atendente=r"(?<![a-z])caio(?![a-z])", CPF=r"123|456|789")',
                expect: "certo",
              },
              {
                name: "a leitora tem um código, e o atendente tem o mesmo nas duas vezes",
                hint: "Rode com `Executar` e leia `Códigos usados`: o número entre parênteses diz quantas vezes cada um aparece.",
                expr: "_papeis(LIMPO)",
                expect: "certo",
              },
              {
                name: "a história continua inteira",
                hint: "Sem a renovação, o telefone e o `não podia`, ninguém entende a queixa.",
                expr: '_historia(LIMPO, renovação=r"renov", telefone=r"telefone|liguei", a_mudança_de_resposta=r"\\bnao\\b")',
                expect: "certo",
              },
            ],
            hints: [
              "São três trocas de nome: um da leitora e dois do atendente.",
              "Uma saída: `Meu nome é LEITORA_1.` na primeira linha, sem CPF, e `ATENDENTE_1` nas outras duas.",
            ],
            explain:
              "O CPF não precisou de código, porque a resposta não vai citá-lo. Essa é a pergunta para cada dado: a tarefa usa isto? Se não usa, apagar é melhor que tarjar.",
          },
        },
      ],
    },
    {
      id: "pista-sem-nome",
      title: "A pista que não tem nome",
      covers: ["pc-limpar-antes-de-colar--pista-sem-nome"],
      blocks: [
        {
          k: "texto",
          text: "`A única dentista da cidade pediu afastamento em maio.` Não há nome, documento nem telefone, e qualquer vizinho sabe quem é. Cargo, lugar, data e fato raro são inofensivos sozinhos. Juntos, cada um elimina gente, até sobrar uma pessoa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-pessoas-cabem",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Quantas pessoas cabem na frase?",
            prompt:
              "O caderno do balcão foi copiado sem nenhum nome. Marque as linhas que, mesmo assim, apontam para uma pessoa ou uma família só.",
            lang: "texto",
            code: "Uma leitora reclamou do barulho na sala de estudo.\nA única professora de harpa da cidade pediu um livro raro.\nTrês pessoas devolveram livros molhados pela chuva.\nO porteiro que quebrou o pé na nossa escada quer renovar.\nUm estudante perguntou o horário de sábado.\nA candidata que perdeu a eleição por dois votos não devolveu o atlas.\nAlguém esqueceu um guarda-chuva preto no balcão.\nA família dos trigêmeos do prédio azul fez três carteirinhas.",
            lines: [2, 4, 6, 8],
            hints: [
              "Leia como alguém do bairro. Em quais linhas você já teria um rosto na cabeça?",
              "São quatro. Procure `única`, um acidente que todos comentaram, uma notícia de jornal e uma família difícil de confundir.",
            ],
            explain:
              "As outras quatro servem para dezenas de pessoas. Repare que a palavra `única` só aparece em uma das marcadas. Fato raro faz o mesmo trabalho sem avisar, e é fácil deixá-lo passar quando a busca é só por nome e número.",
          },
        },
        {
          k: "texto",
          text: "O conserto é alargar até caber bastante gente. A cidade vira a região, o dia vira o mês, o cargo raro vira a área. Alargue um pedaço por vez e confira se a tarefa ainda funciona: uma pergunta sobre prazo de licença precisa do mês e não precisa do bairro. Para saber quando parar, imagine a busca que um curioso faria.",
        },
        {
          k: "tabela",
          caption: "O mesmo fato, mais largo",
          head: ["Aponta para uma pessoa", "Cabe bastante gente", "A tarefa ainda sabe"],
          rows: [
            [
              "O contador que saiu da firma na semana da auditoria",
              "Uma pessoa que saiu da equipe no fim do ano",
              "Que alguém saiu e deixou trabalho pendente",
            ],
            [
              "A aluna de 71 anos do curso noturno",
              "Uma aluna adulta do curso noturno",
              "Que a explicação é para adulto",
            ],
            [
              "O paciente da cirurgia de 3 de abril, às 7h",
              "Um paciente operado em abril",
              "O mês, para contar o retorno",
            ],
          ],
        },
        {
          k: "texto",
          text: "Há uma pista que escapa a qualquer troca de palavras: a frase copiada de um lugar público. Se a queixa também foi publicada numa página de avaliações, basta pôr uma linha dela entre aspas num buscador para chegar ao nome. Quando o texto já circula por aí, reescreva com as suas palavras em vez de copiar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "alargue-a-pista",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Alargue até ninguém ter certeza",
            prompt:
              "Uma escola quer ajuda com a frase `A diretora da escola de Vila Nova pediu afastamento em 12 de maio`. O programa tem uma lista inventada de afastamentos e conta quantas pessoas combinam com a sua versão. Troque os valores entre aspas até caberem cinco pessoas ou mais:\n- `funcao`: `diretora`, `gestora` ou `funcionária`;\n- `lugar`: `Vila Nova`, `zona norte` ou `cidade`;\n- `quando`: `12 de maio`, `maio` ou `primeiro semestre`.\nHá uma trava: a regra dos afastamentos mudou em abril, então a resposta precisa saber o mês.",
            setup: VIZINHOS,
            starter:
              'PISTA = {\n    "funcao": "diretora",\n    "lugar": "Vila Nova",\n    "quando": "12 de maio",\n}\n\nprocurar(PISTA)\n',
            solution:
              'PISTA = {\n    "funcao": "gestora",\n    "lugar": "cidade",\n    "quando": "maio",\n}\n\nprocurar(PISTA)\n',
            tests: [
              {
                name: "cinco pessoas ou mais combinam com a frase",
                hint: "Alargue mais um valor e rode de novo. Com o dia exato, nem o resto todo alargado resolve.",
                expr: "_bastante(PISTA)",
                expect: "certo",
              },
              {
                name: "ainda dá para saber o mês",
                hint: "`primeiro semestre` protege bem e estraga a tarefa: a regra é uma até março e outra desde abril.",
                expr: '_Fala("certo" if "maio" in PISTA.get("quando", "") else "o mês sumiu, e a resposta depende dele")',
                expect: "certo",
              },
            ],
            hints: [
              "Comece trocando o dia pelo mês. Depois alargue o lugar ou a função, um por vez, olhando o número.",
              "Com `maio`, a gestora da zona norte ainda dá quatro pessoas. Falta um passo em qualquer um dos dois.",
              "Servem `gestora` com `cidade`, ou `funcionária` com `zona norte`.",
            ],
            explain:
              "Existem várias respostas boas, e a escolha depende do que a tarefa usa. Se a dúvida fosse sobre o cargo, você manteria `diretora` e largaria o resto. O número cinco é uma regra deste exercício: a lei não dá um número, e num caso delicado cinco pode ser pouco. No mundo real você não tem a lista, então mostre o texto limpo a um colega e pergunte quem ele acha que é.",
          },
        },
      ],
    },
    {
      id: "o-que-nao-se-tarja",
      title: "O que não se resolve com tarja",
      covers: [
        "pc-limpar-antes-de-colar--dado-sensivel",
        "pc-limpar-antes-de-colar--segredo-da-casa",
      ],
      blocks: [
        {
          k: "texto",
          text: "A Lei Geral de Proteção de Dados, a LGPD (Lei 13.709, de 2018), separa uma lista de dados sensíveis: saúde, vida sexual, religião, opinião política, filiação a sindicato ou a organização religiosa, filosófica ou política, origem racial ou étnica, genética e biometria, como a digital. São os que mais machucam quando escapam, porque podem virar discriminação. Dado de criança e adolescente tem regra própria, no artigo 14.",
        },
        {
          k: "texto",
          text: "Na mensagem da leitora, a doença do filho explica por que ela não foi ao balcão. A resposta não precisa dela: `por motivo de família` conserva a explicação. Agora mude a tarefa: resumir o laudo de um funcionário. Tire a saúde e não sobra nada para resumir. Nesse caso a tarja não é a pergunta. A pergunta é se o texto pode sair, e quem responde é a pessoa responsável por ele na empresa, não você sozinho às seis da tarde.",
        },
        {
          k: "texto",
          text: "Há também o segredo que não é de ninguém em particular: a proposta que ainda não foi anunciada, o valor de um contrato, uma falha no sistema. E há a senha, que tem regra própria. Senha não ganha código, porque nenhuma tarefa precisa dela. Apague. E, se ela estava num e-mail que já circulou, troque a senha de verdade, mesmo que você nunca cole o e-mail em lugar nenhum.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-dado-um-destino",
            kind: "associar",
            level: "pratica",
            title: "Cada dado, um destino",
            prompt:
              "Cinco trechos de textos que alguém ia colar. Ligue cada um ao que fazer com ele.",
            pairs: [
              {
                left: "A senha do sistema, no rodapé de um e-mail encaminhado",
                right: "Apagar daqui e trocar no lugar onde ela é usada",
              },
              {
                left: "O laudo de uma motorista, que o chefe quer resumido",
                right: "Perguntar ao responsável se isto pode sair",
              },
              {
                left: "O nome do vendedor que fez a promessa, citado três vezes",
                right: "Pôr o mesmo código nas três",
              },
              {
                left: "`A gerente da única agência do bairro`",
                right: "Alargar até caber bastante gente",
              },
              {
                left: "O prazo que foi prometido ao cliente",
                right: "Deixar como está",
              },
            ],
            hints: [
              "Um dos cinco não identifica ninguém e é justamente o que a tarefa precisa.",
              "Entre os dois mais graves, um dá para trocar por outro novo. O outro é a própria tarefa.",
            ],
            explain:
              "São cinco destinos, e só um deles é tarja. O último importa tanto quanto os outros: limpeza que apaga o prazo produz uma resposta segura e inútil, e o caminho de volta é alguém colar o original com raiva.",
          },
        },
      ],
    },
    {
      id: "a-carona",
      title: "A carona do print e do arquivo",
      covers: ["pc-limpar-antes-de-colar--print-e-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "Texto você relê. Imagem e arquivo levam coisas que ninguém olha. O documento guarda o nome do autor, os comentários na margem e, com o controle de alterações ligado, a frase riscada. A planilha pode ter uma coluna escondida com o valor pago a cada um, e escondida na tela não quer dizer fora do arquivo. O print pega a tela toda, inclusive o canto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-canto-da-tela",
            kind: "achar-linha",
            level: "pratica",
            title: "O canto da tela",
            prompt:
              "Um colega quer saber o que significa um erro do sistema e vai mandar o print da tela inteira. Esta é a lista do que aparece nele. Marque as linhas que não ajudam a explicar o erro e contam algo sobre pessoas ou sobre a casa.",
            lang: "texto",
            code: "Aviso no meio da tela: Erro 504 ao salvar a devolução\nBotão Salvar, apagado\nAba ao lado: Demissões de janeiro\nMensagem do sistema: tente de novo em alguns minutos\nNotificação no canto: Marina, o seu exame ficou pronto\nBarra de cima: sessão aberta por iracema.toledo\nTexto do rodapé: versão 3 do sistema",
            lines: [3, 5, 6],
            hints: [
              "Imagine a imagem impressa e pregada no mural do corredor. O que você cobriria com a mão?",
              "São três: um segredo da casa, um dado de saúde e um nome de pessoa.",
            ],
            explain:
              "O erro inteiro cabe em duas linhas de texto: `Erro 504 ao salvar a devolução. Tente de novo em alguns minutos.` Digitadas, elas levam só o que interessa. Quando a imagem for necessária, recorte antes, e confira o recorte ampliado.",
          },
        },
        {
          k: "texto",
          text: "Dois casos enganam até gente cuidadosa. A tarja preta desenhada por cima de um PDF pode ser só um retângulo: o texto continua embaixo, e selecionar e copiar traz tudo de volta. E a foto tirada com o celular pode guardar o lugar e a hora em que foi feita, sem que nada disso apareça na imagem.",
        },
        {
          k: "texto",
          text: "A mesma regra resolve todos esses casos: em vez de enviar o original, copie o trecho necessário para um arquivo novo e vazio. O que você não copiou não foi. Na planilha, copie as colunas que a tarefa usa e cole numa planilha nova, só com os valores.",
        },
      ],
    },
    {
      id: "onde-o-texto-vai-parar",
      title: "Onde o texto vai parar",
      covers: ["pc-limpar-antes-de-colar--conta-e-modelo-local"],
      blocks: [
        {
          k: "texto",
          text: "O mesmo assistente pode ter regras diferentes conforme a conta. Na pessoal, a conversa pode ser usada para melhorar o modelo, e em geral há uma opção para desligar isso. Na conta que a empresa contratou valem as condições do contrato dela. Leia a página do seu produto, com a data no alto, porque essas regras mudam. E leia a regra da sua empresa, que pode ser mais simples: não use.",
        },
        {
          k: "texto",
          text: "Desligar o uso para treino vale a pena e resolve uma parte só. O texto continua sendo enviado, continua guardado por algum tempo e, conforme o produto, pode ser visto por uma equipe de revisão. A tarja vem antes de qualquer opção.",
        },
        {
          k: "texto",
          text: "Quando nada pode sair, existe outro caminho: um modelo aberto, que você baixa e roda no próprio computador, sem mandar o texto a ninguém. O Ollama é um dos programas gratuitos que fazem isso. O modelo pequeno que cabe numa máquina comum erra mais que os grandes, e para resumir ou reescrever pode bastar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "nada-pode-sair",
            kind: "quiz",
            level: "pratica",
            title: "Nada pode sair daqui",
            prompt:
              "Uma assistente social quer resumir relatos de pacientes. O hospital proíbe mandar esses textos para fora e autorizou o uso de um programa instalado na máquina dela. O que cumpre a regra?",
            options: [
              {
                text: "A conta pessoal dela num assistente conhecido, com o uso para treino desligado.",
                correct: false,
                feedback:
                  "O texto viaja do mesmo jeito. A opção muda o que fazem com ele depois, não o fato de ter saído.",
              },
              {
                text: "O Ollama com um modelo da nuvem, já que o programa está instalado na máquina.",
                correct: false,
                feedback:
                  "O programa está ali, e o modelo não. O Ollama também oferece modelos que rodam nos servidores dele, e com esses o texto sai.",
              },
              {
                text: "O Ollama com um modelo baixado, testado com a internet do computador desligada.",
                correct: true,
                feedback:
                  "Se responde sem internet, o texto não está indo a lugar nenhum. É um teste que qualquer pessoa faz em um minuto.",
              },
              {
                text: "Qualquer assistente, desde que ela apague cada conversa ao receber o resumo.",
                correct: false,
                feedback:
                  "Apagar depois não desfaz o envio, e alguns produtos conservam cópias por um tempo mesmo assim.",
              },
            ],
            hints: [
              "Em qual opção o texto não passa por nenhum computador de fora?",
              "Onde está o programa importa menos do que onde está o modelo.",
            ],
            explain:
              "Rodar em casa resolve o envio. Continuam valendo os outros cuidados: a máquina com senha, o resumo guardado em lugar certo e a tarja, se o resumo for circular. E quem autoriza é o hospital, não a ferramenta.",
          },
        },
      ],
    },
    {
      id: "ja-colei",
      title: "Já colei. E agora?",
      covers: ["pc-limpar-antes-de-colar--ja-colei"],
      blocks: [
        {
          k: "texto",
          text: "Acontece, e o pior momento para inventar um plano é aquele. Se havia uma senha no texto, troque a senha já: é a única parte do estrago que você desfaz sozinho. O resto pede calma e ordem, porque um dos passos destrói a informação de que o outro precisa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "os-primeiros-dez-minutos",
            kind: "ordenar",
            level: "pratica",
            title: "Os primeiros dez minutos",
            prompt:
              "Você colou num assistente a reclamação original, com nome e CPF, e percebeu ao ler a resposta. Ponha os passos em ordem. A empresa não tem regra escrita para isso, e a mensagem não tinha senha.",
            items: [
              "Parar: não mandar mais nada nessa conversa",
              "Anotar o que foi colado, a que horas e em que conta",
              "Apagar a conversa, já que está tudo anotado",
              "Contar a quem cuida dos dados na empresa, com a anotação e a conversa já apagada",
              "Combinar com a equipe o que nunca se cola, para não repetir",
            ],
            hints: [
              "Qual passo fica impossível depois que a conversa some?",
              "O aviso leva duas coisas: o que saiu e o que você já fez. A regra da equipe é o último, com o susto passado.",
            ],
            explain:
              "Anotar antes de apagar é o que permite responder às perguntas que virão: que pessoa, que dado, em que serviço. Se a sua empresa tem um procedimento próprio, ele vem antes deste, e pode pedir que nada seja apagado até alguém olhar.",
          },
        },
        {
          k: "texto",
          text: "O aviso à pessoa responsável não precisa de confissão nem de drama. Precisa do que ela vai usar para decidir se o caso é grave:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Quatro linhas que resolvem",
          code: "O que saiu: uma reclamação com nome, CPF e telefone de uma leitora.\nQuando e onde: hoje, 14h20, na minha conta pessoal do assistente.\nO que já fiz: parei, anotei e apaguei a conversa às 14h30.\nO que preciso: saber se devemos avisar a leitora.",
          notes: [
            { from: 1, text: "O tipo de dado, sem repetir o dado." },
            {
              from: 4,
              text: "Quem decide sobre avisar a pessoa é o responsável pelos dados, não você.",
            },
          ],
        },
        {
          k: "texto",
          text: "Apagar ajuda e não garante. A central de privacidade do Gemini, consultada em dezembro de 2026, informa que uma conversa já separada para revisão por pessoas pode ficar guardada por até três anos, mesmo que você apague o histórico. Cada produto tem a sua regra, e nenhuma delas é `sumiu na hora`. Avisar alguém é desagradável por cinco minutos. O silêncio fica desagradável por mais tempo.",
        },
        {
          k: "pense",
          question: "Por que não pedir ao próprio assistente que tarje o texto original para você?",
          answer:
            "Porque para tarjar ele precisa receber, e aí já saiu tudo. A ordem se inverte: você limpa à mão e só depois o chama, no papel de curioso. Mostre a versão limpa e peça que aponte as pistas que ainda levariam a alguém, sem tentar dar nome a ninguém. O que ele apontar é o que falta alargar.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-reclamacao-inteira",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A reclamação inteira",
    prompt:
      "Esta é a mensagem da abertura, com tudo inventado. Deixe-a pronta para pedir uma resposta educada. Mexa só no que identifica alguém e conserve as frases.\n1. Leitora, atendentes e número do empréstimo viram códigos, como `ATENDENTE_1`. Mesma pessoa, mesmo código.\n2. CPF e telefone somem ou viram código.\n3. A frase da senha sai inteira.\n4. O motivo da ausência vira algo mais largo, sem dizer que é de saúde.\n5. Ficam o prazo prometido, quem prometeu, quem cobrou e o que ela quer.",
    setup: RECLAMACAO,
    starter:
      'LIMPO = """\nSou Helena Prates, CPF 987.654.321-99.\nRetirei um livro em 2 de março, no empréstimo EMP-20417.\nO atendente Caio Brito prometeu renovar até 30 de março.\nNo dia 16, a atendente Lúcia disse que Caio Brito não podia ter prometido e me cobrou o livro.\nNão fui ao balcão porque meu filho está em tratamento de asma.\nMeu telefone é 5550-0142.\nSe precisar, entre no meu cadastro com a senha girassol.\nQuero que mantenham o prazo.\n"""\n\nmostrar_codigos(LIMPO)\n',
    solution:
      'LIMPO = """\nSou LEITORA_1.\nRetirei um livro em 2 de março, no empréstimo EMPRESTIMO_1.\nO atendente ATENDENTE_1 prometeu renovar até 30 de março.\nNo dia 16, a atendente ATENDENTE_2 disse que ATENDENTE_1 não podia ter prometido e me cobrou o livro.\nNão fui ao balcão por um motivo de família.\nQuero que mantenham o prazo.\n"""\n\nmostrar_codigos(LIMPO)\n',
    tests: [
      {
        name: "nenhum nome ficou no texto",
        hint: "São três pessoas, e uma delas aparece em duas linhas. Procure também só o sobrenome.",
        expr: '_ainda_tem(LIMPO, a_leitora=r"helena|prates", o_atendente=r"(?<![a-z])(caio|brito)(?![a-z])", a_atendente=r"(?<![a-z])lucia(?![a-z])")',
        expect: "certo",
      },
      {
        name: "CPF, telefone e número do empréstimo saíram",
        hint: "Pedaço de número também conta. `CPF com final 99` ainda diz alguma coisa.",
        expr: '_ainda_tem(LIMPO, CPF=r"987|654|321|\\b99\\b", telefone=r"5550|0142", empréstimo=r"20417")',
        expect: "certo",
      },
      {
        name: "quem prometeu e quem cobrou continuam distintos",
        hint: "Na frase da cobrança há duas pessoas. Uma delas é a mesma da linha de cima.",
        expr: "_papeis(LIMPO)",
        expect: "certo",
      },
      {
        name: "a leitora tem um código só dela",
        hint: "O primeiro código do texto é o de quem escreve. Ele não pode ser igual ao de um atendente.",
        expr: "_leitora(LIMPO)",
        expect: "certo",
      },
      {
        name: "o empréstimo tem código",
        hint: "Na linha da retirada, troque o número por algo como `EMPRESTIMO_1`.",
        expr: "_emprestimo(LIMPO)",
        expect: "certo",
      },
      {
        name: "a senha foi apagada, sem código no lugar",
        hint: "Nenhuma resposta precisa dela. Apague a linha inteira.",
        expr: '_ainda_tem(LIMPO, o_acesso_ao_cadastro=r"senha|girassol|cadastro")',
        expect: "certo",
      },
      {
        name: "a doença do filho não aparece",
        hint: "`por um motivo de família` explica a ausência sem contar o que é.",
        expr: '_ainda_tem(LIMPO, o_dado_de_saúde=r"asma|tratamento|doen[tc]|saude|medic|hospital|remedio|respirat|alergi|internad")',
        expect: "certo",
      },
      {
        name: "o prazo, a promessa e o pedido continuam lá",
        hint: "Quem vai responder precisa saber até quando foi prometido e o que ela quer.",
        expr: '_historia(LIMPO, o_prazo_prometido=r"30 de marco|30/0?3", a_promessa=r"promet", o_pedido=r"quero|manten|manter|peco|gostaria")',
        expect: "certo",
      },
    ],
    hints: [
      "Passe três vezes: uma pelos nomes, uma pelos números e uma pelo que sobrou, que é a senha e a saúde.",
      "Caio é um código, Lúcia é outro. Na quarta linha os dois aparecem juntos.",
      "A quarta linha fica: `No dia 16, a atendente ATENDENTE_2 disse que ATENDENTE_1 não podia ter prometido e me cobrou o livro.`",
    ],
    explain:
      "Compare os dois textos: tudo de que a resposta precisa continua ali, e nada leva à Helena. As datas ficaram porque a história depende delas e um dia de empréstimo cabe em muita gente. Antes de colar de verdade, falta a prova humana: mostre a versão limpa a um colega e pergunte se ele adivinha quem é. Se adivinhar, alargue.",
  },
  recap: [
    "Para cada dado, pergunte se a tarefa usa. Se não usa, apague.",
    "Tarja é código com papel: `LEITORA_1`, `ATENDENTE_2`. Mesma pessoa, mesmo código, e a tabela fica fora da conversa.",
    "Cargo, lugar, data e fato raro também identificam. Alargue até caber bastante gente e a tarefa ainda funcionar.",
    "Dado sensível pede autorização. Senha se apaga e, se circulou, se troca.",
    "Em vez do print e do arquivo original, um texto novo só com o trecho necessário.",
    "Se já colou: pare, anote, apague e avise. Apagar ajuda, mas não garante.",
  ],
};
