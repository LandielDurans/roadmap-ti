import type { Lesson } from "@/domain/lesson";
import { comDados, escolhas } from "../planilha";

/** Uma coluna do arquivo lido, numa frase: texto entre aspas curvas, número com vírgula, data com o mês escrito. */
const COLUNA = `
_MES = "jan fev mar abr mai jun jul ago set out nov dez".split()
def coluna(n, outro=None):
    def m(v):
        if v is None: return "vazio"
        if isinstance(v, _dt.date): return f"{v.day}/{_MES[v.month - 1]}/{v.year}"
        return f"“{v}”" if isinstance(v, str) else mostrar(v)
    t = _atual["tabela"] if outro is None else _abrir(_atual["importar"], outro)
    return "; ".join(m(list(l.values())[n]) if n < len(l) else "sem esta coluna" for l in t)
`;

export const lesson: Lesson = {
  topicId: "an-abrir-arquivo-de-fora",
  opening:
    "A casa Mirante mandou a lista do mês por mensagem. Você clicou, abriu, e três coisas estranhas apareceram no relatório: um sócio chamado `InÃªs`, a ferramenta número 7, que não existe no catálogo, e um movimento enorme em setembro. Estamos em abril. Ninguém digitou nada errado. Em que momento o arquivo estragou, e dá para voltar atrás?",
  goal: "No fim você olha um arquivo de texto por dentro, importa escolhendo separador, codificação, número, data e colunas de texto, e confere com quem mandou que nada se perdeu.",
  chapters: [
    {
      id: "olhe-antes-de-abrir",
      title: "Olhe antes de abrir",
      covers: [
        "an-abrir-arquivo-de-fora--texto-com-separador",
        "an-abrir-arquivo-de-fora--separador",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um arquivo `.csv` não é uma planilha. É texto puro: uma linha por registro, com os campos separados por um caractere. Quem decide o que é número, data ou letra é o programa que abre, e ele decide adivinhando. Por isso o primeiro passo é fazer uma cópia e abri-la num editor de texto simples, como o Bloco de Notas. O original fica guardado, sem ninguém salvar por cima.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A lista de cauções, como ela é de verdade",
          code: `matrícula;nome;caução;entrou
0042;Inês;35,00;09/02/2026
0108;João;1.020,00;10/02/2026
0205;Fabrício;35,00;21/02/2026`,
        },
        {
          k: "texto",
          text: "Em meio minuto você já sabe quase tudo: a primeira linha é o cabeçalho, o separador é o ponto e vírgula, a vírgula é decimal, o ponto separa os milhares, as matrículas têm quatro algarismos, e o dia vem antes do mês, porque não existe mês 21.",
        },
        {
          k: "texto",
          text: "No Brasil, muitos sistemas usam o ponto e vírgula justamente porque a vírgula já está ocupada com os centavos. Outros usam vírgula, ou uma tabulação. Dois sintomas denunciam a escolha errada: tudo cai numa coluna só, ou um valor como `12,50` se parte em dois.",
        },
        {
          k: "texto",
          text: "Cada programa pergunta num lugar. O LibreOffice mostra uma janela com tudo, do separador ao tipo de cada coluna, antes de abrir. No Google Planilhas, vá em Arquivo, Importar: ali você escolhe o separador e pouco mais. Para as outras escolhas desta aula, importe no LibreOffice e, se quiser, suba o resultado depois.",
        },
        {
          k: "tabela",
          caption: "As escolhas do editor desta página e onde elas ficam no LibreOffice",
          head: ["Aqui", "O que aceita", "No LibreOffice"],
          rows: [
            ["`codificação`", "`utf-8` ou `windows-1252`", "Conjunto de caracteres"],
            ["`separador`", "`;`, `vírgula` ou `tabulação`", "Separado por"],
            [
              "`decimal` e `milhar`",
              "`ponto` ou `vírgula`; no milhar, também `nenhum`",
              "Idioma, que define os dois juntos",
            ],
            [
              "`datas`",
              "`dia/mês/ano`, `mês/dia/ano` ou `ano-mês-dia`",
              "Tipo da coluna: Data (DMA), (MDA) ou (AMD)",
            ],
            ["`texto`", "Os nomes das colunas que ficam como texto", "Tipo da coluna: Texto"],
          ],
        },
        {
          k: "texto",
          text: "Você escreve uma escolha por linha, e a tela mostra como o arquivo ficou. O que aparece entre aspas foi lido como texto. Número e data aparecem sem aspas, com ponto no lugar da vírgula e a data no formato ano, mês e dia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "tudo-numa-coluna-so",
            title: "Tudo numa coluna só",
            level: "aquecimento",
            prompt:
              "Este arquivo tem três colunas: `casa`, `sócios` e `ferramentas`. Do jeito que está, ele abre numa coluna só. Rode uma vez, veja que caractere aparece entre os campos e corrija a escolha do separador.",
            setup: comDados(
              `${COLUNA}ARQUIVO = "casa;sócios;ferramentas\\nCentro;120;64\\nBarra;31;22\\nIlha;40;18\\n".encode()`,
            ),
            starter: escolhas("separador: vírgula"),
            solution: escolhas("separador: ;"),
            tests: [
              {
                name: "cada casa tem os seus sócios e as suas ferramentas",
                hint: "Olhe a primeira linha da saída: o que separa `casa` de `sócios`?",
                expr: `" / ".join(coluna(i) for i in range(3))`,
                expect: "'“Centro”; “Barra”; “Ilha” / 120; 31; 40 / 64; 22; 18'",
              },
              {
                name: "o arquivo do mês seguinte abre igual",
                hint: "É o mesmo tipo de arquivo, com outra casa.",
                expr: `" / ".join(coluna(i, "casa;sócios;ferramentas\\nSerra;52;30\\n".encode()) for i in range(3))`,
                expect: "'“Serra” / 52 / 30'",
              },
            ],
            hints: [
              "O separador é o caractere que se repete entre um campo e outro, em todas as linhas.",
              "`separador: ;`",
            ],
            explain:
              "O arquivo estava perfeito. Ele só foi lido com a regra de outro. É o caso de quase tudo nesta aula: antes de consertar o arquivo, desconfie da leitura.",
          },
        },
      ],
    },
    {
      id: "ines-virou-outra-coisa",
      title: "Inês virou outra coisa",
      covers: ["an-abrir-arquivo-de-fora--acentos"],
      blocks: [
        {
          k: "texto",
          text: "O computador guarda números, e não letras. Codificação é a tabela que diz qual número vale por qual letra. Para letras sem acento, as tabelas mais usadas concordam, e por isso o defeito só aparece no `ê`, no `ç`, no `ã`. As duas que você vai encontrar por aqui são UTF-8 e Windows-1252. Lido com a tabela trocada, o arquivo mostra um destes dois sintomas:",
        },
        {
          k: "comparacao",
          left: {
            title: "Dois sinais no lugar de um",
            verdict: "neutro",
            text: "O arquivo é UTF-8 e foi lido como Windows-1252. O UTF-8 gasta dois números no `ê`, e a outra tabela enxerga duas letras.",
            code: { lang: "texto", code: "InÃªs\nJoÃ£o" },
          },
          right: {
            title: "Um losango com interrogação",
            verdict: "neutro",
            text: "O arquivo é Windows-1252 e foi lido como UTF-8. O programa achou um número que não forma letra nenhuma e pôs um aviso no lugar.",
            code: { lang: "texto", code: "In�s\nJo�o" },
          },
        },
        {
          k: "texto",
          text: "O conserto é escolher a outra tabela na importação e olhar uma palavra com acento. Não tente trocar `Ãª` por `ê` com o localizar e substituir. Você acerta o `ê` e descobre o `õ` na semana seguinte. Pior é o losango: se alguém abriu assim e salvou, todas as letras acentuadas viraram o mesmo sinal, e não há como saber qual era qual. Peça o arquivo de novo.",
        },
        {
          k: "pense",
          question:
            "Você importou, os nomes da tela estão perfeitos: Ana, Bento, Caio, Dora. Dá para dizer que a codificação está certa?",
          answer:
            "Ainda não. Nenhum desses nomes tem acento, e as duas tabelas concordam nas letras simples. Procure de propósito uma palavra acentuada, no meio dos dados ou no próprio cabeçalho. Se o arquivo não tiver nenhuma, tanto faz desta vez, e anote a escolha mesmo assim, porque um dia entra uma Inês.",
        },
      ],
    },
    {
      id: "mil-e-vinte-ou-um-virgula-dois",
      title: "Mil e vinte ou um vírgula zero dois?",
      covers: ["an-abrir-arquivo-de-fora--decimal-e-milhar"],
      blocks: [
        {
          k: "texto",
          text: "A caução de João é `1.020,00`: mil e vinte, no nosso jeito de escrever. Em inglês seria `1,020.00`, com os sinais trocados. Se o programa espera um jeito e recebe o outro, há dois estragos possíveis, e o segundo é pior.",
        },
        {
          k: "tabela",
          caption: "O que acontece quando o programa espera o jeito inglês",
          head: ["No arquivo", "O que ele lê", "O que você vê"],
          rows: [
            ["`35,00`", "Texto", "Encostado à esquerda, fora de qualquer soma"],
            ["`1.250`", "Um vírgula vinte e cinco", "Um número com cara de número"],
          ],
        },
        {
          k: "texto",
          text: "O texto dá pistas: encosta à esquerda, e `CONT.NÚM` acusa. O `1.250` lido como 1,25 passa por tudo isso, porque é mesmo um número, só que mil vezes menor. Esse erro só aparece quando você olha o maior e o menor valor da coluna. Uma lista de cauções em que o menor é 1,25 merece uma segunda olhada.",
        },
        {
          k: "texto",
          text: "Na importação, diga quem é o decimal e quem é o milhar. No LibreOffice isso vem junto na escolha do idioma: português do Brasil ou inglês dos Estados Unidos. No Google Planilhas, a leitura segue a configuração regional do arquivo, e um arquivo em inglês pede que você a troque antes de importar. Para descobrir qual usar, procure no arquivo cru um número que tenha os dois sinais. O decimal é sempre o último: em `1.020,00` é a vírgula, e em `1,020.00`, o ponto. Se nenhum tiver os dois, procure um com dois algarismos no fim, como `35,00`.",
        },
      ],
    },
    {
      id: "o-mes-vinte-e-um",
      title: "Não existe mês 21",
      covers: ["an-abrir-arquivo-de-fora--dia-e-mes"],
      blocks: [
        {
          k: "texto",
          text: "Inês entrou em `09/02/2026`, 9 de fevereiro. Um sistema em inglês lê a mesma escrita como 2 de setembro, e é daí que saiu o setembro cheio da abertura. Veja a lista de cauções lida com o mês na frente:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "datas: mês/dia/ano",
          code: `09/02/2026
10/02/2026
21/02/2026`,
          output: `2026-09-02
2026-10-02
'21/02/2026'`,
          notes: [
            { from: 1, to: 2, text: "Viraram datas válidas, e erradas." },
            { from: 3, text: "Não coube no calendário e ficou como texto." },
          ],
        },
        {
          k: "texto",
          text: "Preste atenção na terceira. Quando o dia passa de 12, a leitura errada não encontra mês e desiste. Quando não passa, vira outra data e ninguém percebe. O sintoma de uma coluna invertida é essa mistura: parte data, parte texto. E nenhuma das que viraram data tem dia acima de 12.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "que-data-prova-a-ordem",
            title: "Que data prova a ordem?",
            level: "aquecimento",
            prompt:
              "Você recebeu esta coluna e não sabe se o dia vem antes ou depois do mês. Marque as linhas que, sozinhas, provam que o dia vem primeiro.",
            lang: "texto",
            code: `03/04/2026
11/12/2025
21/03/2026
05/02/2026
30/01/2026
12/03/2026
08/08/2025`,
            lines: [3, 5],
            hints: [
              "Que número não pode ser um mês?",
              "O 12 pode ser dezembro. Procure de 13 para cima, na primeira posição.",
            ],
            explain:
              "Basta uma linha dessas para decidir a coluna inteira. Se o arquivo não tiver nenhum dia acima de 12, não adivinhe pelo que parece mais natural: pergunte a quem mandou. E `08/08` é a única que dá na mesma das duas formas.",
          },
        },
        {
          k: "texto",
          text: "Se puder pedir alguma coisa a quem exporta, peça as datas como `2026-02-09`: ano, mês e dia. Ninguém lê isso de dois jeitos, e a ordem do texto é a ordem do calendário.",
        },
      ],
    },
    {
      id: "a-ferramenta-sete",
      title: "A ferramenta número 7",
      covers: ["an-abrir-arquivo-de-fora--zero-a-esquerda"],
      blocks: [
        {
          k: "texto",
          text: "`0042` não é uma quantidade. É um código, que por acaso só tem algarismos. O programa não sabe disso, vê algarismos e guarda o número 42. Os zeros somem, e a busca pela matrícula `0042` no cadastro não acha ninguém. O mesmo acontece com a ferramenta `007`, com CEP que começa por zero e com número de documento. Códigos muito longos podem ainda virar algo como `1,2E+15`, um jeito resumido de escrever números enormes, e perder os últimos algarismos.",
        },
        {
          k: "texto",
          text: "A escolha se faz antes de abrir. Na prévia do LibreOffice, clique no topo da coluna e marque o tipo Texto. No Google Planilhas, desligue a conversão automática, se a opção aparecer. O teste para saber quais colunas marcar é o da soma: somar matrículas quer dizer alguma coisa? Se não quer, é texto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-zero-ja-sumiu",
            title: "O zero já sumiu",
            level: "pratica",
            prompt:
              "Alguém abriu a lista com um clique, viu a coluna de matrículas com 42, 108 e 205, e salvou por cima do arquivo. As matrículas da rede podem ter três ou quatro algarismos. O que resolve?",
            options: [
              {
                text: "Mudar o formato da coluna para texto e salvar de novo o arquivo",
                correct: false,
                feedback:
                  "O que está guardado agora é 42. O formato muda a aparência, e não traz de volta o que foi jogado fora.",
              },
              {
                text: "Completar com zeros à esquerda até dar quatro algarismos em todas",
                correct: false,
                feedback:
                  "Funcionaria se todas tivessem quatro. Aqui a 108 pode ser `108` ou `0108`, e são dois sócios diferentes.",
              },
              {
                text: "Pedir o arquivo de novo e importar com a coluna marcada como texto",
                correct: true,
                feedback:
                  "É a única saída que recupera a informação. Por isso se guarda o original intocado.",
              },
              {
                text: "Procurar cada nome no cadastro e corrigir as matrículas uma por uma",
                correct: false,
                feedback:
                  "Com nomes repetidos, você troca um engano por outro. E terá de fazer tudo outra vez no mês que vem.",
              },
            ],
            hints: [
              "Pergunte de cada opção: de onde sairia a informação de quantos zeros havia?",
              "Ela não está mais no arquivo salvo.",
            ],
            explain:
              "O estrago aconteceu em dois passos: a leitura errada, que ainda tinha volta, e o salvar por cima, que não tem. Trabalhar sobre uma cópia deixa só o primeiro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "pecas-de-um-sistema-ingles",
            title: "Peças de um sistema em inglês",
            level: "pratica",
            prompt:
              'A rede compra peças de reposição, e o sistema do fornecedor exporta no jeito dele. As colunas são `peça` (um código), `descrição`, `custo` e `comprada`. Estas são as linhas do arquivo cru:\n- `0031,"correia, com emenda","1,180.00",03/09/2026`\n- `0107,lâmina,45.90,03/21/2026`\n- `0240,parafuso,0.35,02/10/2026`\nAcerte as escolhas até o custo sair como número, a compra como data certa e a peça com os seus zeros.',
            setup: comDados(
              `${COLUNA}ARQUIVO = 'peça,descrição,custo,comprada\\n0031,"correia, com emenda","1,180.00",03/09/2026\\n0107,lâmina,45.90,03/21/2026\\n0240,parafuso,0.35,02/10/2026\\n'.encode()`,
            ),
            starter: escolhas(
              "codificação: utf-8\nseparador: vírgula\ndecimal: vírgula\nmilhar: ponto\ndatas: dia/mês/ano\ntexto: ",
            ),
            solution: escolhas(
              "codificação: utf-8\nseparador: vírgula\ndecimal: ponto\nmilhar: vírgula\ndatas: mês/dia/ano\ntexto: peça",
            ),
            tests: [
              {
                name: "o custo é número, inclusive o de mil cento e oitenta",
                hint: "Em `1,180.00` aparecem os dois sinais. O último deles é o decimal.",
                expr: "coluna(2)",
                expect: "'1180; 45,9; 0,35'",
              },
              {
                name: "as datas saem com o mês certo",
                hint: "Uma das datas é `03/21/2026`. Qual dos dois números não pode ser um mês?",
                expr: "coluna(3)",
                expect: "'9/mar/2026; 21/mar/2026; 10/fev/2026'",
              },
              {
                name: "o código da peça guarda os zeros da frente",
                hint: "Um código é texto, mesmo quando só tem algarismos. Qual das escolhas recebe nomes de colunas?",
                expr: "coluna(0)",
                expect: "'“0031”; “0107”; “0240”'",
              },
              {
                name: "a descrição continua legível",
                hint: "Se o acento de `lâmina` quebrou, volte à codificação em que o arquivo já abria bem.",
                expr: "coluna(1)",
                expect: "'“correia, com emenda”; “lâmina”; “parafuso”'",
              },
            ],
            hints: [
              "O separador e a codificação da partida já servem. Faltam o número, a data e o código.",
              "Decimal ponto, milhar vírgula, datas com o mês na frente.",
              "`texto: peça`",
            ],
            explain:
              "É o contrário do que se vê nos arquivos daqui, e por isso decorar uma receita não basta: quem decide é o arquivo cru. A vírgula de “correia, com emenda” não partiu o campo em dois porque ele veio entre aspas, assunto do próximo capítulo.",
          },
        },
      ],
    },
    {
      id: "as-aspas-que-seguram",
      title: "As aspas que seguram o campo",
      covers: ["an-abrir-arquivo-de-fora--aspas-e-quebra"],
      blocks: [
        {
          k: "texto",
          text: 'E se o próprio campo tiver um ponto e vírgula dentro? Ele vai entre aspas: `"furadeira; com maleta"` é um campo só. As aspas seguram também uma quebra de linha, quando alguém apertou Enter no meio de uma observação. Nesse caso, um registro ocupa duas ou três linhas do arquivo, e está tudo certo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantos-registros-ha",
            title: "Quantos registros há?",
            level: "pratica",
            prompt:
              'O arquivo aberto no editor de texto tem nove linhas:\n- `item;casa;observação`\n- `escada;Ilha;"dois degraus soltos`\n- `e tinta nas travas"`\n- `lixadeira;Barra;ok`\n- `"furadeira; com maleta";Centro;"emprestada`\n- `sem broca`\n- `em 12 de março"`\n- `serrote;Mirante;ok`\n- `extensão;Ilha;ok`\nImportado certo, quantos registros de ferramenta ele tem?',
            answer: 5,
            tolerance: 0,
            unit: "registros",
            hints: [
              "Uma aspa que abre só termina o campo quando outra fecha, mesmo que seja noutra linha.",
              "A escada ocupa duas linhas e a furadeira, três. O cabeçalho não é uma ferramenta.",
            ],
            explain:
              "Quem conta linhas do arquivo e tira o cabeçalho acha 8 e passa a manhã procurando três ferramentas perdidas. Ao comparar com quem mandou, combine o que está sendo contado: registros, e não linhas de texto.",
          },
        },
        {
          k: "texto",
          text: "O problema é a aspa que abre e não fecha. Tudo o que vem depois, com separadores e quebras, entra no mesmo campo, até o fim do arquivo ou até a próxima aspa. Na planilha você vê um texto enorme numa célula e um arquivo mais curto do que devia. Se não houver outra aspa adiante, o LibreOffice atual desiste e mostra a aspa solta no começo do texto: é a mesma pista. O outro sintoma é o escorregão: um separador sem aspas empurra os campos uma casa para a direita, só naquela linha.",
        },
        {
          k: "texto",
          text: 'Ferramenta tem um caso só dela: a medida em polegadas, que usa o mesmo sinal. Dentro de um campo protegido, a aspa que faz parte do texto vem dobrada: `"broca de 1/4""; de aço"` aparece na planilha como `broca de 1/4"; de aço`. Se quem exportou não dobrou, é ali que o campo se perde.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-aspa-que-nao-fechou",
            title: "Onde ele começou a estragar",
            level: "pratica",
            prompt:
              "Importado, este arquivo mostra só três registros, e um deles tem uma observação gigante. Marque a linha com o defeito.",
            lang: "texto",
            code: `item;casa;observação
escada;Ilha;sem um degrau
furadeira;Centro;"falta o mandril
serrote;Mirante;ok
lixadeira;Barra;"lixa gasta; trocar"
extensão;Ilha;ok`,
            lines: [3],
            hints: [
              "Conte as aspas de cada linha. Um campo entre aspas tem duas.",
              "A linha 5 tem um ponto e vírgula dentro do campo, mas ele está protegido.",
            ],
            explain:
              "O serrote e a lixadeira não sumiram: estão dentro da observação da furadeira, que só parou na aspa seguinte. Procure o defeito na última linha que saiu certa ou logo depois dela, e não no fim. E anote o que você corrigiu, com o antes e o depois, porque esse conserto altera o dado de outra pessoa.",
          },
        },
      ],
    },
    {
      id: "tres-numeros-com-quem-mandou",
      title: "Três números com quem mandou",
      covers: ["an-abrir-arquivo-de-fora--conferir-com-quem-mandou"],
      blocks: [
        {
          k: "texto",
          text: "A planilha abriu bonita. Falta saber se é a mesma coisa que saiu de lá. Uma mensagem de três perguntas basta: quantos registros são, quanto soma a coluna de valor, qual é a primeira e a última data. Cada uma pega um tipo de estrago.",
        },
        {
          k: "lista",
          items: [
            "Contagem diferente: linha perdida, aspa aberta, ou uma linha de total que entrou como registro.",
            "Soma diferente: número que virou texto e saiu da conta, ou mil que virou um.",
            "Datas diferentes: dia e mês trocados. Uma última data no futuro é sinal claro.",
          ],
        },
        {
          k: "texto",
          text: "Se as três baterem, é provável que o transporte esteja certo. Então guarde a receita ao lado do arquivo, com as escolhas que você fez:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Receita das cauções, conferida em 2 de março com a tesoureira",
          code: `Windows-1252, separador ponto e vírgula
decimal vírgula, milhar ponto
entrou: dia, mês, ano
matrícula: texto
conferido: 3 registros, soma 1.090, de 09/02 a 21/02`,
          notes: [
            {
              from: 5,
              text: "A última linha diz contra o que se conferiu. Sem ela, a receita é só um palpite que funcionou uma vez.",
            },
          ],
        },
        {
          k: "texto",
          text: "No mês que vem o arquivo chega igual e se abre em um minuto, até por outra pessoa. Se um dia a receita não servir mais, você saberá que foi o sistema deles que mudou, e não a sua mão.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "duas-batem-e-uma-nao",
            title: "Duas batem, uma não",
            level: "pratica",
            prompt:
              "Você importou a lista de cauções. Quem mandou confirma: três registros, de 9 a 21 de fevereiro, somando 1.090. A sua planilha tem os três registros e as mesmas datas, mas soma 70. O que aconteceu?",
            options: [
              {
                text: "Um registro se perdeu na importação, por causa de uma aspa aberta",
                correct: false,
                feedback: "Então a contagem não bateria. Os três registros estão lá.",
              },
              {
                text: "A caução de 1.020,00 foi lida como texto, e `SOMA` passou por cima",
                correct: true,
                feedback:
                  "70 são as duas cauções de 35. Faltou dizer que o ponto separa os milhares.",
              },
              {
                text: "O separador escolhido partiu os valores em duas colunas da planilha",
                correct: false,
                feedback: "As cauções de 35,00 também se partiriam, e as datas sairiam do lugar.",
              },
              {
                text: "O arquivo foi lido com a codificação de outro sistema, e o valor mudou",
                correct: false,
                feedback: "A codificação estraga acentos. Algarismos, ponto e vírgula não mudam.",
              },
            ],
            hints: [
              "70 é a soma de quais registros?",
              "Volte ao arquivo cru, no começo da aula. Um dos três valores tem um sinal que os outros não têm.",
            ],
            explain:
              "A diferença é a pista: 1.090 menos 70 dá 1.020, exatamente um dos valores. Quando o que falta é igual a um registro, procure esse registro antes de mexer em qualquer outra coisa.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "sintoma-e-causa",
            title: "Sintoma e causa",
            level: "pratica",
            prompt: "Ligue o que se vê na planilha ao que aconteceu na leitura.",
            pairs: [
              { left: "`MarÃ§o` no nome do mês", right: "UTF-8 aberto como Windows-1252" },
              {
                left: "Um losango com interrogação no meio de João",
                right: "Windows-1252 aberto como UTF-8",
              },
              {
                left: "`12,50` ocupa duas colunas",
                right: "A vírgula foi tomada por separador",
              },
              {
                left: "Parte das saídas é texto, e as outras não passam do dia 12",
                right: "O mês foi lido na frente do dia",
              },
              {
                left: "A busca não encontra a ferramenta 31",
                right: "Um código foi tratado como quantidade",
              },
              {
                left: "Uma observação gigante, com outros registros dentro dela",
                right: "Uma aspa abriu e não fechou",
              },
            ],
            hints: [
              "Dois sinais no lugar de um e um losango são os dois lados da mesma troca.",
              "31 pode ter sido `031` ou `0031` antes de abrir.",
            ],
            explain:
              "Cada sintoma aponta para uma escolha da importação, e nenhum se conserta digitando por cima. Volte ao original, mude uma escolha e abra de novo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "arquivo-da-outra-casa",
    title: "O arquivo da casa Mirante",
    level: "desafio",
    prompt:
      "Chegou a lista de ferramentas da casa Mirante, com as colunas `código`, `ferramenta`, `valor` e `saiu`. Ela abre torta. Rode, leia os sintomas e escreva as escolhas até que:\n- os acentos fiquem legíveis;\n- `valor` seja número em todas as linhas;\n- `saiu` seja a data certa;\n- `código` seja texto, com os zeros da frente.\nEscolha que não está escrita vale o padrão do programa: `utf-8`, separador `vírgula`, decimal `ponto`, milhar `nenhum` e datas `ano-mês-dia`.",
    setup: comDados(
      `${COLUNA}ARQUIVO = "código;ferramenta;valor;saiu\\n007;furadeira de impacto;1.250,50;03/04/2026\\n012;serra mármore;89,90;13/03/2026\\n100;extensão;45;01/04/2026\\n".encode("cp1252")`,
    ),
    starter: escolhas("codificação: utf-8\nseparador: ;\ndecimal: vírgula\ndatas: mês/dia/ano"),
    solution: escolhas(
      "codificação: windows-1252\nseparador: ;\ndecimal: vírgula\nmilhar: ponto\ndatas: dia/mês/ano\ntexto: código",
    ),
    tests: [
      {
        name: "os acentos estão legíveis",
        hint: "Um losango com interrogação no lugar da letra fala da codificação.",
        expr: "coluna(1)",
        expect: "'“furadeira de impacto”; “serra mármore”; “extensão”'",
      },
      {
        name: "o valor é número, inclusive acima de mil",
        hint: "Se um valor aparece entre aspas, ainda é texto. O que ele tem que os outros não têm?",
        expr: "coluna(2)",
        expect: "'1250,5; 89,9; 45'",
      },
      {
        name: "as datas estão no mês certo",
        hint: "Uma das datas tem dia 13, e não existe mês 13.",
        expr: "coluna(3)",
        expect: "'3/abr/2026; 13/mar/2026; 1/abr/2026'",
      },
      {
        name: "o código guarda o zero da frente",
        hint: "Que coluna não faz sentido somar? É ela que vai em `texto`.",
        expr: "coluna(0)",
        expect: "'“007”; “012”; “100”'",
      },
      {
        name: "as escolhas servem para o arquivo do mês seguinte",
        hint: "Aqui o único valor é `12.000`, sem centavos: doze mil.",
        expr: `" / ".join(coluna(i, "código;ferramenta;valor;saiu\\n003;pá;12.000;05/06/2026\\n".encode("cp1252")) for i in range(4))`,
        expect: "'“003” / “pá” / 12000 / 5/jun/2026'",
      },
    ],
    hints: [
      "São quatro mudanças: uma escolha de letra, uma de número, uma de data e uma coluna de texto.",
      "`1.250,50` só vira número quando você diz quem separa os milhares: `milhar: ponto`.",
      "Codificação `windows-1252`, datas `dia/mês/ano` e, na última linha, `texto: código`.",
    ],
    explain:
      "As seis linhas que você escreveu são a receita de importação da casa Mirante. Guarde-as junto do arquivo. O último teste mostrou por quê: `12.000` sem centavos seria doze para quem não soubesse que ali o ponto é de milhar.",
  },
  recap: [
    "Um `.csv` é texto. Olhe uma cópia num editor simples antes de importar, e guarde o original.",
    "Dois sinais no lugar de um acento ou um losango: a codificação está trocada.",
    "Com os dois sinais num número, o último é o decimal. Mil pode virar um sem nenhum aviso.",
    "Procure um dia acima de 12 para descobrir a ordem da data.",
    "Código entra como texto antes de abrir. Depois de salvo sem os zeros, só pedindo de novo.",
    "Confira com quem mandou: registros, soma, primeira e última data. E guarde a receita.",
  ],
};
