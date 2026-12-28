import type { Lesson } from "@/domain/lesson";
import { CONFERIR_ESQUEMA, LER_YAML } from "../yaml";

/** Lê um caminho pelas duas regras. Iguais, devolve o valor; diferentes, conta o que cada um leu. */
const VER = `
def _ver(texto, *caminho, _leitores=(ler_yaml, ler_yaml_antigo)):
    lidos = []
    for leitor in _leitores:
        valor = leitor(texto)
        for nome in caminho:
            valor = valor.get(nome, "(não existe)") if isinstance(valor, dict) else "(não existe)"
        lidos.append(valor)
    if repr(lidos[0]) == repr(lidos[1]):
        return lidos[0]
    return f"yq leu {lidos[0]!r}, e o leitor antigo leu {lidos[1]!r}"
`;

/** Passa um arquivo pelo esquema da pessoa. */
const PASSA = `
_BOM = {"servico": "embarque", "porta": 8082, "versao": "1.4.0"}


def _passa(tira=(), **troca):
    dado = {**_BOM, **troca}
    for nome in tira:
        del dado[nome]
    return "passa" if not conferir_esquema(ESQUEMA, dado) else "barrado"
`;

export const lesson: Lesson = {
  topicId: "dv-yaml-e-json",
  opening:
    "O Leo atualizou o programa do tablet que fica no cais para a versão 1.10, pronta desde ontem. No arquivo de configuração está escrito `versao: 1.10`. O tablet reinicia, nenhum erro aparece, e a tela mostra a versão 1.1, de um ano atrás. Ele relê a linha três vezes, e ela diz exatamente o que ele quis dizer. Quem entendeu outra coisa?",
  goal: "No fim você diz o tipo de cada valor de um YAML antes de rodar o leitor, conserta um arquivo que mudou de sentido e escreve um esquema que barra campo digitado errado.",
  chapters: [
    {
      id: "a-mesma-ficha-duas-caligrafias",
      title: "A mesma ficha em duas caligrafias",
      covers: ["dv-yaml-e-json--mesma-informacao", "dv-yaml-e-json--json-exigente"],
      blocks: [
        {
          k: "texto",
          text: "Um programa precisa saber em que porta atender, que versão rodar, quem avisar. Isso fica num arquivo de texto, e duas formas de escrever tomaram conta: YAML e JSON. As duas guardam só três coisas. Um valor, como `8082`. Uma lista de valores. E um objeto, que é um grupo de pares: um nome e o valor dele.",
        },
        {
          k: "comparacao",
          left: {
            title: "Em YAML",
            verdict: "neutro",
            text: "Um par por linha, traço para item de lista, recuo para o que está dentro. Aceita comentário com `#`.",
            code: {
              lang: "yaml",
              code: "# tablet do cais\nservico: embarque\nportas:\n  - 8082\nlimites:\n  memoria: 256",
            },
          },
          right: {
            title: "Em JSON",
            verdict: "neutro",
            text: "Chaves cercam o grupo, colchetes cercam a lista, vírgula separa os itens. Não aceita comentário.",
            code: {
              lang: "json",
              code: '{\n  "servico": "embarque",\n  "portas": [8082],\n  "limites": { "memoria": 256 }\n}',
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mesma-coisa-nas-duas-formas",
            kind: "associar",
            level: "aquecimento",
            title: "A mesma coisa nas duas formas",
            prompt:
              "Ligue cada trecho em YAML ao JSON que guarda a mesma informação. Olhe quem está dentro de quem.",
            pairs: [
              { left: "`cais:` e, embaixo, `  - 1` e `  - 2`", right: '`{"cais": [1, 2]}`' },
              {
                left: "`cais:` e, embaixo, `  a: 1` e `  b: 2`",
                right: '`{"cais": {"a": 1, "b": 2}}`',
              },
              {
                left: "`cais:` e, embaixo, `  - a: 1` e `    b: 2`",
                right: '`{"cais": [{"a": 1, "b": 2}]}`',
              },
              {
                left: "`cais:` e, embaixo, `  - a: 1` e `  - b: 2`",
                right: '`{"cais": [{"a": 1}, {"b": 2}]}`',
              },
            ],
            hints: [
              "Traço quer dizer item de lista, e lista em JSON usa colchetes.",
              "Conte os traços. Um traço com dois pares alinhados é um item só; dois traços são dois itens.",
            ],
            explain:
              "Os dois últimos diferem por um traço, e o programa recebe um objeto com dois campos ou dois objetos com um campo cada. É uma confusão cara, e ela volta daqui a pouco.",
          },
        },
        {
          k: "texto",
          text: "JSON é rígido. O nome vai sempre entre aspas duplas, há vírgula entre os itens e nunca depois do último, e os únicos valores soltos, fora número, são `true`, `false` e `null`, em minúsculas. `null` é o nada: o campo existe e está vazio. Quem erra é barrado na hora, com linha e coluna. Por isso programas trocam JSON entre si, e gente que edita à mão costuma preferir YAML. Um leitor de YAML atual lê também JSON simples.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "por-que-o-json-voltou",
            kind: "achar-linha",
            lang: "json",
            level: "pratica",
            title: "Por que o JSON voltou?",
            prompt:
              "Alguém copiou esta configuração do `aviso` de dentro de um programa e o leitor de JSON recusou. Há três linhas fora da regra. Marque as três.",
            code: '{\n  "servico": "aviso",\n  "porta": 8083,\n  \'canal\': "mensagem",\n  "tentativas": 3,\n  "ligado": True,\n  "horarios": ["05:00", "23:00"],\n}',
            lines: [4, 6, 7],
            hints: [
              "Confira as aspas de cada nome, os valores soltos e a vírgula do último par.",
              "Uma das linhas tem aspas simples. Outra tem uma letra maiúscula onde não pode.",
            ],
            explain:
              "Aspas simples e `True` são do Python, e a vírgula sobrando vem do hábito de copiar linhas. O leitor para no primeiro erro, então você conserta um e ele mostra o seguinte. No da vírgula, o `jq` aponta a linha 8, a da chave que fecha, porque foi ali que ele desistiu. Quando a linha acusada parece certa, olhe a de cima.",
          },
        },
      ],
    },
    {
      id: "o-recuo-diz-quem-esta-dentro",
      title: "O recuo diz quem está dentro",
      covers: ["dv-yaml-e-json--recuo", "dv-yaml-e-json--lista-de-objetos"],
      blocks: [
        {
          k: "texto",
          text: "Em JSON, as chaves mostram onde um grupo começa e acaba. Em YAML, quem faz isso são os espaços no começo da linha. Tire dois espaços e o valor muda de lugar, sem que ninguém reclame.",
        },
        {
          k: "comparacao",
          left: {
            title: "Um limite de memória",
            verdict: "prefira",
            code: { lang: "yaml", code: "limites:\n  memoria: 256" },
            text: "O programa procura `limites.memoria` e acha 256.",
          },
          right: {
            title: "Um campo perdido no topo",
            verdict: "evite",
            code: { lang: "yaml", code: "limites:\nmemoria: 256" },
            text: "`limites` ficou vazio e `memoria` é vizinha dele. O arquivo é válido, e o serviço sobe sem limite nenhum.",
          },
        },
        {
          k: "texto",
          text: "Use sempre a mesma quantidade de espaços por nível; dois é o costume. A tecla Tab produz um caractere próprio, a tabulação, que o YAML recusa no recuo. Essa recusa é boa notícia, porque aparece antes de o serviço subir. Configure o editor para mostrar os espaços e transformar Tab em espaços.",
        },
        {
          k: "texto",
          text: "Um caso que engana é a lista de objetos. O traço abre um item, e todos os campos dele ficam alinhados com o primeiro nome, e não com o traço. Um traço novo começa outro item.",
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "Dois itens com dois campos cada",
          code: "rotas:\n  - caminho: /entrada\n    prazo: 5\n  - caminho: /saida\n    prazo: 8",
          notes: [
            { from: 2, to: 3, text: "O primeiro item. `prazo` está embaixo do c de `caminho`." },
            { from: 4, text: "O traço diz: acabou aquele, começa outro." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-servico-que-sumiu",
            kind: "achar-linha",
            lang: "yaml",
            level: "pratica",
            title: "O serviço que sumiu",
            prompt:
              "A lista deveria ter os quatro serviços da balsa. O programa leu sem erro e diz que conhece três: `bilhete`, `embarque` e `aviso`. Marque a linha em que falta alguma coisa.",
            code: "servicos:\n  - nome: bilhete\n    porta: 8080\n  - nome: fila\n    porta: 8081\n    nome: embarque\n    porta: 8082\n  - nome: aviso\n    porta: 8083",
            lines: [6],
            hints: [
              "Conte os traços e compare com a quantidade de serviços.",
              "Num mesmo item, o nome `nome` só pode aparecer uma vez.",
            ],
            explain:
              "Sem o traço na linha 6, `fila` e `embarque` viraram um item só, com `nome` e `porta` repetidos. Vários leitores ficam com o último e não avisam. Os dois valores da `fila` continuam escritos no arquivo, alguém ainda vai editá-los, e nada do que mudar ali terá efeito. O leitor usado nos exercícios desta página recusa nome repetido; o do seu serviço talvez não.",
          },
        },
        {
          k: "pense",
          question:
            "Dois arquivos com defeito chegam ao cais na mesma noite. Um tem uma tabulação no recuo. O outro tem `memoria` um nível acima do que devia. Qual dos dois você prefere receber?",
          answer:
            "O da tabulação. O leitor o recusa, o serviço novo não sobe e a mensagem dá a linha. O outro passa por todo mundo: sobe, atende e só mostra o defeito na véspera de feriado, quando o serviço sem limite ocupa a memória dos vizinhos. O resto desta aula é sobre transformar o segundo tipo de defeito no primeiro.",
        },
      ],
    },
    {
      id: "o-leitor-adivinha",
      title: "O leitor adivinha o tipo",
      covers: ["dv-yaml-e-json--tipo-adivinhado", "dv-yaml-e-json--quando-usar-aspas"],
      blocks: [
        {
          k: "texto",
          text: "Volte ao tablet. Em YAML dá para escrever texto sem aspas, e isso cobra um preço: o leitor precisa olhar para `1.10` e decidir sozinho o que é. Parece um número com casas decimais. Um vírgula dez é igual a um vírgula um, então o zero cai, e o programa recebe 1.1. Ele procurou a versão 1.1, encontrou uma pasta antiga com esse nome e a colocou no ar.",
        },
        {
          k: "texto",
          text: "E há dois jeitos de adivinhar. A regra do YAML foi reescrita na versão 1.2, mas há programas que continuam na 1.1, entre eles os que usam PyYAML, uma biblioteca do Python. O mesmo arquivo pode dizer uma coisa a um e outra ao vizinho.",
        },
        {
          k: "tabela",
          caption: "O que cada regra entende. Conferido com o `yq` 4.4 (1.2) e o PyYAML 6 (1.1)",
          head: ["No arquivo", "Regra nova, 1.2", "Regra antiga, 1.1"],
          rows: [
            ["`versao: 1.10`", "número 1.1", "número 1.1"],
            ["`aviso: no`", "texto `no`", "falso"],
            ["`pausa: 12:30`", "texto `12:30`", "número 750"],
            ["`codigo: 010`", "número 10", "número 8"],
            ["`pacote: 1.10.0`", "texto `1.10.0`", "texto `1.10.0`"],
          ],
        },
        {
          k: "texto",
          text: "Cada linha tem um motivo. `no` é não em inglês, e a regra antiga aceitava `yes`, `no`, `on` e `off` como resposta. `12:30` era lido como doze vezes sessenta mais trinta. O zero à esquerda avisava que o número estava em base oito, em que `10` vale oito; nessa linha, o `yq` que vem com o Ubuntu 24.04 ainda segue a regra antiga e mostra 8. Já `1.10.0` tem dois pontos no meio, não parece número para ninguém, e escapa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "texto-numero-ou-depende",
            kind: "prever",
            lang: "yaml",
            level: "pratica",
            title: "Texto, número ou depende?",
            prompt:
              "Escreva seis linhas, uma para cada linha do arquivo, com uma destas palavras:\n- `texto`, se as duas regras leem texto;\n- `número`, se as duas leem número;\n- `depende`, se elas discordam.",
            code: "versao: 1.10\ntelefone: 98 3232-0000\nluz: off\nvagas: 40\npausa: 14:15\npacote: 2.10.0",
            accept: [
              "número\ntexto\ndepende\nnúmero\ndepende\ntexto",
              "numero\ntexto\ndepende\nnumero\ndepende\ntexto",
            ],
            hints: [
              "Espaço e traço no meio impedem que algo seja lido como número.",
              "`off` é da família de `no`. E hora com dois-pontos é a do `12:30`.",
            ],
            explain:
              "As linhas de depende são as que passam no seu teste e falham no serviço, ou o contrário, porque você conferiu com um leitor e ele usa outro. A primeira erra sempre, e ao menos erra igual em todo lugar.",
          },
        },
        {
          k: "texto",
          text: 'O remédio são as aspas: `versao: "1.10"` é texto nas duas regras, e o zero fica. Ponha aspas no que parece número, data, hora ou resposta de sim e não, mas é texto: versão, CEP, telefone só com algarismos, `"12:30"`. Ponha também quando o valor tem dois-pontos seguidos de espaço ou um ` #`, porque o primeiro abre outro par e o segundo começa um comentário. Para sim e não, escreva `true` ou `false`, que as duas regras entendem igual.',
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Aspas em tudo, por garantia",
          text: 'Com `porta: "8082"`, a porta vira o texto 8082, e um programa que espera número recusa ou compara errado. `aviso: "false"` é pior: é um texto que não está vazio, e um programa que só pergunta “tem alguma coisa aqui?” entende sim. A pergunta certa é que tipo o programa espera.',
        },
      ],
    },
    {
      id: "um-valor-com-varias-linhas",
      title: "Um valor com várias linhas",
      covers: ["dv-yaml-e-json--texto-de-varias-linhas"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes o valor é grande: um aviso para o passageiro, um punhado de comandos. YAML tem dois sinais para isso. Com `|`, cada quebra de linha do arquivo fica no texto. Com `>`, as linhas se juntam numa frase só, com um espaço entre elas.",
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "O sinal muda o que o programa recebe",
          code: "conferencia: |\n  cd /srv/embarque\n  ls\nrecado: >\n  A balsa das 23h está\n  atrasada quinze minutos.",
          notes: [
            { from: 1, to: 3, text: "Chegam duas linhas: `cd /srv/embarque` e `ls`." },
            {
              from: 4,
              to: 6,
              text: "Chega uma linha: A balsa das 23h está atrasada quinze minutos.",
            },
          ],
        },
        {
          k: "texto",
          text: "O texto fica recuado embaixo do nome, e o recuo comum não entra no valor. Dentro do bloco, `#` deixa de ser comentário e faz parte do texto. Isso ajuda, porque comandos têm os comentários deles.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-limpeza-que-nao-limpou",
            kind: "quiz",
            level: "pratica",
            title: "A limpeza que não limpou",
            prompt:
              "A equipe guardou a limpeza semanal no arquivo de configuração. O valor de `limpeza` começa com `>`, e embaixo, recuadas, há duas linhas: `cd /srv/embarque/velhos` e `rm lista.txt`. Um programa entrega esse valor ao shell. O que é executado?",
            options: [
              {
                text: "Um comando só: `cd /srv/embarque/velhos rm lista.txt`",
                correct: true,
                feedback:
                  "As linhas foram coladas com um espaço. O `cd` recebe três argumentos, reclama e nada é apagado.",
              },
              {
                text: "Os dois comandos, um depois do outro, como estão no arquivo",
                correct: false,
                feedback:
                  "Seria assim com `|`, que guarda as quebras de linha. O `>` troca cada quebra por um espaço.",
              },
              {
                text: "Só o `cd`, porque `>` guarda a primeira linha e descarta as outras",
                correct: false,
                feedback:
                  "Nada é descartado. O texto da segunda linha chega, emendado na primeira.",
              },
              {
                text: "Nenhum, porque `>` no shell grava em arquivo e o leitor recusa a mistura",
                correct: false,
                feedback:
                  "O sinal é o mesmo, o sentido é outro. Quem lê o `>` aqui é o leitor de YAML, e ele não chega ao shell.",
              },
            ],
            hints: ["O que acontece com a quebra entre as duas linhas quando o sinal é `>`?"],
            explain:
              "Aqui o `cd` falhou e protegeu a pasta. Com outra dupla de comandos, a segunda linha viraria argumento da primeira sem erro nenhum. Para comandos, use `|`. Deixe o `>` para parágrafo, em que a quebra é só conforto de quem edita.",
          },
        },
      ],
    },
    {
      id: "pergunte-o-que-ele-entendeu",
      title: "Pergunte ao leitor o que ele entendeu",
      covers: ["dv-yaml-e-json--ler-com-jq-e-yq"],
      blocks: [
        {
          k: "texto",
          text: "Reler o arquivo com os olhos não teria salvado o Leo. Ele precisava ver o que o leitor viu. Dois programas de terminal fazem isso: `jq` lê JSON e `yq` lê YAML. No Ubuntu, `sudo apt install jq yq` instala os dois. O ponto, `.`, quer dizer o arquivo inteiro, e `.limites.memoria` desce pelos nomes até um valor.",
        },
        {
          k: "terminal",
          title: "O arquivo do cais, visto pelo leitor",
          lines: [
            { cmd: "yq . cais.yaml" },
            {
              out: '{\n  "servico": "embarque",\n  "versao": 1.1,\n  "aviso": "no",\n  "limites": null,\n  "memoria": 256\n}',
            },
            { cmd: "jq -r .servico ficha.json" },
            { out: "embarque" },
            { cmd: "jq -e .versao ficha.json" },
            { out: "null" },
            { cmd: "echo $?" },
            { out: "1" },
          ],
        },
        {
          k: "texto",
          text: "A primeira resposta mostra dois defeitos de uma vez: a versão perdeu o zero, e `limites` está vazio porque `memoria` escapou dele. Com `-r`, o texto sai sem aspas, pronto para outro comando usar. Com `-e`, o `jq` sai com 1 quando o campo não existe, e o seu script consegue parar.",
        },
        {
          k: "texto",
          text: "Uma desconfiança continua: o `yq` segue a regra nova. Ele mostrou `no` como texto, e um serviço que usa PyYAML leria falso. Quando houver dúvida, confira com o leitor que vai usar o arquivo. E cuidado com o nome: existem dois programas chamados `yq`, com opções diferentes. O do Ubuntu fala a mesma língua do `jq`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "as-quatro-perguntas",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "Quatro perguntas ao arquivo",
            prompt:
              "Complete os comandos. O comentário acima de cada um, que começa com `#`, diz o que ele precisa fazer.",
            template:
              "# o nome do serviço, sem aspas em volta\njq {{1}} .servico ficha.json\n\n# sair com 1 se a versão não estiver no arquivo\njq {{2}} .versao ficha.json\n\n# tudo o que o leitor entendeu do YAML\n{{3}} {{4}} cais.yaml\n\n# só a memória, que está dentro de limites\nyq {{5}} cais.yaml",
            blanks: [
              { accept: ["-r", "--raw-output"] },
              { accept: ["-e", "--exit-status"] },
              { accept: ["yq"] },
              { accept: [".", "'.'", '"."'] },
              { accept: [".limites.memoria", "'.limites.memoria'", '".limites.memoria"'] },
            ],
            hints: [
              "As duas opções aparecem no texto acima, uma para as aspas e outra para o código de saída.",
              "Um caminho começa com ponto e separa os nomes com ponto.",
            ],
            explain:
              "O segundo comando é o que transforma leitura em conferência. Dentro de um script com `set -e`, um campo ausente passa a parar tudo antes de o serviço receber o arquivo.",
          },
        },
      ],
    },
    {
      id: "um-arquivo-que-descreve-o-arquivo",
      title: "Um arquivo que descreve o arquivo",
      covers: ["dv-yaml-e-json--esquema"],
      blocks: [
        {
          k: "texto",
          text: "O `yq` garante que o texto é YAML. Ele não sabe que a porta é obrigatória nem que `prota` é um dedo no lugar errado. Essas regras são suas, e dá para escrevê-las num segundo arquivo, chamado esquema. Uma forma comum é o JSON Schema: um JSON que diz que campos existem, de que tipo e em que faixa.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "Um esquema para o arquivo do `aviso`",
          code: '{\n  "type": "object",\n  "required": ["canal"],\n  "additionalProperties": false,\n  "properties": {\n    "canal": { "type": "string" },\n    "tentativas": { "type": "integer", "minimum": 1, "maximum": 5 }\n  }\n}',
          notes: [
            { from: 3, text: "`canal` não pode faltar. `tentativas` pode." },
            {
              from: 4,
              text: "Campo que não está em `properties` é recusado. É esta linha que pega o erro de digitação.",
            },
            { from: 6, text: "`string` é texto." },
            { from: 7, text: "`integer` é número inteiro, aqui de 1 a 5, com as pontas valendo." },
          ],
        },
        {
          k: "terminal",
          title: "Conferindo na sua máquina, depois de `sudo apt install pipx`",
          lines: [
            { cmd: "pipx run check-jsonschema --schemafile esquema.json torto.yaml" },
            {
              out: "Schema validation errors were encountered.\n  torto.yaml::$: 'porta' is a required property\n  torto.yaml::$: Additional properties are not allowed ('prota' was unexpected)",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare que um dedo errado gerou duas queixas: `porta` falta e `prota` sobra. Sem `additionalProperties`, só viria a primeira, e se a porta fosse opcional não viria nenhuma. Arquivo bem escrito e arquivo certo são duas conferências, e o esquema também tem limite: 8081 passa na faixa e pode ser a porta do serviço vizinho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-esquema-que-barra",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O esquema que barra",
            prompt:
              'Complete o JSON entre as aspas triplas; o resto é a moldura para a página rodar, e você não precisa mexer nela. O esquema deve:\n- exigir `servico`, `porta` e `versao`;\n- aceitar `servico` como texto;\n- aceitar `porta` só como número inteiro, de 1024 a 65535, com as pontas valendo;\n- aceitar `versao` só como texto com três números, como `1.4.0`. A regra do formato vai pronta: `"pattern": "^[0-9]+[.][0-9]+[.][0-9]+$"`;\n- recusar qualquer campo que não seja um desses três.\nO conferidor daqui entende as palavras do exemplo e `pattern`.',
            setup: `${CONFERIR_ESQUEMA}${PASSA}`,
            starter: `ESQUEMA = """
{
  "type": "object",
  "required": ["servico"],
  "properties": {
    "servico": { "type": "string" }
  }
}
"""

print(conferir_esquema(ESQUEMA, {"servico": "embarque", "prota": 8082}))
`,
            solution: `ESQUEMA = """
{
  "type": "object",
  "required": ["servico", "porta", "versao"],
  "additionalProperties": false,
  "properties": {
    "servico": { "type": "string" },
    "porta": { "type": "integer", "minimum": 1024, "maximum": 65535 },
    "versao": { "type": "string", "pattern": "^[0-9]+[.][0-9]+[.][0-9]+$" }
  }
}
"""

print(conferir_esquema(ESQUEMA, {"servico": "embarque", "prota": 8082}))
`,
            tests: [
              {
                name: "o arquivo certo passa, inclusive nas pontas da faixa e com outro serviço",
                hint: "Se um arquivo certo foi barrado, procure um limite apertado ou um tipo trocado.",
                expr: '[_passa(), _passa(porta=1024), _passa(porta=65535), _passa(servico="lanche", versao="2.10.13")]',
                expect: "['passa', 'passa', 'passa', 'passa']",
              },
              {
                name: "porta entre aspas é barrada",
                hint: "O tipo do número inteiro em JSON Schema é `integer`.",
                expr: '_passa(porta="8082")',
                expect: "'barrado'",
              },
              {
                name: "porta fora da faixa é barrada, por um número que seja",
                hint: "`minimum` e `maximum`, com o número sem aspas.",
                expr: "[_passa(porta=1023), _passa(porta=65536), _passa(porta=8082.5)]",
                expect: "['barrado', 'barrado', 'barrado']",
              },
              {
                name: "versão que virou número, ou sem três números, é barrada",
                hint: "São duas regras no mesmo campo: `type` e `pattern`. O `pattern` sozinho só olha para textos.",
                expr: '[_passa(versao=1.1), _passa(versao="1.10"), _passa(versao="v1.4.0")]',
                expect: "['barrado', 'barrado', 'barrado']",
              },
              {
                name: "serviço que não é texto é barrado",
                expr: "_passa(servico=8082)",
                expect: "'barrado'",
              },
              {
                name: "campo desconhecido é barrado",
                hint: "Falta uma linha no nível de cima, vizinha de `required`.",
                expr: "[_passa(prota=8082), _passa(cor=1)]",
                expect: "['barrado', 'barrado']",
              },
              {
                name: "faltar qualquer um dos três é barrado",
                hint: "Os nomes obrigatórios vão todos em `required`.",
                expr: '[_passa(tira=["servico"]), _passa(tira=["porta"]), _passa(tira=["versao"])]',
                expect: "['barrado', 'barrado', 'barrado']",
              },
            ],
            hints: [
              "Compare com o esquema do `aviso`. Você precisa das mesmas palavras, com outros nomes e outra faixa.",
              "No começo ficam `required` com três nomes e `additionalProperties`. Dentro de `properties`, um objeto por campo.",
              'A porta: `"porta": { "type": "integer", "minimum": 1024, "maximum": 65535 }`. Não esqueça a vírgula entre os campos, e nenhuma depois do último.',
            ],
            explain:
              "Com três números na versão, a armadilha do `1.10` some por construção: `1.10.0` nunca é lido como número, e quem escrever `1.10` é barrado. Uma regra no esquema vale por todas as vezes em que alguém lembraria de avisar. Guarde o esquema no repositório, ao lado do arquivo que ele descreve, e rode a conferência antes de publicar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-arquivo-que-mudou-de-ideia",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O arquivo que mudou de ideia",
    prompt:
      "Este é o arquivo do tablet do cais. Conserte o YAML entre as aspas triplas até ele dizer isto, lido por qualquer das duas regras:\n- o serviço é `embarque`, na porta 8082, que é número;\n- a versão é o texto `1.10`;\n- `aviso` é falso;\n- `pausa`, a hora da limpeza, é o texto `12:30`;\n- o grupo `limites` tem `memoria` 256 e `pedidos` 40, que são números;\n- a lista `rotas` tem dois itens, cada um com `caminho` e `prazo`: `/entrada` com 5 e `/saida` com 8.\nNão crie nem apague campos. `mostrar` já está pronta: ela escreve o que o leitor entendeu e avisa onde o antigo lê outra coisa. O leitor desta página recusa nome repetido.",
    setup: `${LER_YAML}${VER}`,
    starter: `CONFIG = """
# tablet do cais
servico: embarque
porta: "8082"
versao: 1.10
aviso: no
pausa: 12:30
limites:
memoria: 256
pedidos: 40
rotas:
  - caminho: /entrada
    prazo: 5
    caminho: /saida
    prazo: 8
"""

mostrar(CONFIG)
`,
    solution: `CONFIG = """
# tablet do cais
servico: embarque
porta: 8082
versao: "1.10"
aviso: false
pausa: "12:30"
limites:
  memoria: 256
  pedidos: 40
rotas:
  - caminho: /entrada
    prazo: 5
  - caminho: /saida
    prazo: 8
"""

mostrar(CONFIG)
`,
    tests: [
      {
        name: "a versão é o texto 1.10, com o zero",
        hint: "Se apareceu 1.1, o leitor viu um número.",
        expr: '_ver(CONFIG, "versao")',
        expect: "'1.10'",
      },
      {
        name: "a porta é o número 8082",
        hint: "Aspas transformam número em texto.",
        expr: '_ver(CONFIG, "porta")',
        expect: "8082",
      },
      {
        name: "o aviso é falso para os dois leitores",
        hint: "`no` só é falso na regra antiga. Que palavra as duas entendem?",
        expr: '_ver(CONFIG, "aviso")',
        expect: "False",
      },
      {
        name: "a pausa é o texto 12:30 para os dois leitores",
        hint: "Para um deles, 12:30 é uma conta. Olhe o que `mostrar` escreve embaixo da pausa.",
        expr: '_ver(CONFIG, "pausa")',
        expect: "'12:30'",
      },
      {
        name: "memória e pedidos estão dentro de limites, e são números",
        hint: "Quem está dentro fica recuado.",
        expr: '[_ver(CONFIG, "limites", "memoria"), _ver(CONFIG, "limites", "pedidos")]',
        expect: "[256, 40]",
      },
      {
        name: "são duas rotas, cada uma com o seu prazo",
        hint: "Cada item da lista começa com um traço.",
        expr: '[(r.get("caminho"), r.get("prazo")) for r in _ver(CONFIG, "rotas")]',
        expect: "[('/entrada', 5), ('/saida', 8)]",
      },
      {
        name: "nenhum campo a mais nem a menos, e o serviço continua `embarque`",
        hint: "Se `memoria` ainda aparece no topo, ela não entrou em `limites`.",
        expr: '(_ver(CONFIG, "servico"), sorted(_ver(CONFIG)), sorted(_ver(CONFIG, "limites")))',
        expect:
          "('embarque', ['aviso', 'limites', 'pausa', 'porta', 'rotas', 'servico', 'versao'], ['memoria', 'pedidos'])",
      },
    ],
    hints: [
      "Comece pela mensagem de recusa: ela diz a linha e o nome repetido. Depois que o arquivo for lido, vá de cima para baixo comparando com a lista do enunciado.",
      "São seis consertos: aspas que sobram, aspas que faltam duas vezes, uma palavra trocada, um recuo de duas linhas e um traço.",
      'O começo fica `porta: 8082`, `versao: "1.10"`, `aviso: false`, `pausa: "12:30"`. Em `limites`, dois espaços antes de `memoria` e de `pedidos`.',
    ],
    explain:
      "De seis defeitos, o leitor acusou um. Os outros cinco subiriam com o tablet, cada um com uma ordem que ninguém deu. Repare no que você não fez: não pôs aspas em `memoria` nem em `embarque`, porque o tipo já estava certo. Na sua máquina, o papel de `mostrar` é do `yq .`, e o do leitor antigo é do programa que vai abrir o arquivo.",
  },
  recap: [
    "YAML e JSON guardam valor, lista e objeto. Em YAML, o recuo diz quem está dentro de quem, e o traço abre um item.",
    "Sem aspas, o leitor adivinha o tipo: `1.10` vira 1.1, e `no` e `12:30` dependem de o programa seguir a regra nova ou a antiga.",
    "Aspas no que parece outra coisa e é texto; número e `false` ficam sem elas.",
    "`|` guarda as quebras de linha, `>` junta tudo numa frase.",
    "`yq .` mostra o que foi entendido. O esquema diz se aquilo é o que o serviço aceita, e `additionalProperties` pega o nome digitado errado.",
  ],
};
