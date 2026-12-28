import type { Lesson } from "@/domain/lesson";

const RAIZ = "/home/ana/chuva";
const SCRIPTS = `${RAIZ}/.claude/skills/boletim-da-chuva/scripts`;
const SOMA = `${SCRIPTS}/soma-chuva.sh`;
const APLICA = `${SCRIPTS}/aplica-plano.sh`;

const SEMANA = `seg;morro-alto;12
seg;ponte-velha;8
seg;vila-nova;10
seg;centro;9
ter;morro-alto;-
ter;ponte-velha;31
ter;vila-nova;28
ter;centro;30
qua;morro-alto;22
qua;ponte-velha;4
qua;vila-nova;6
qua;centro;5
`;

/** Um arquivo que a tela não mostra, para o script não poder decorar a resposta. */
const OUTRA_SEMANA = `printf 'seg;ponte;10\\nter;ponte;-\\nqua;ponte;5\\nqui;ponte;-\\nseg;pontezinha;70\\n' > /tmp/outra.csv`;
const soma = (args: string) => `timeout 5 bash ${SOMA} ${args}`;

/** Um plano bom e um ruim, com uma cópia dos dados, fora da pasta da pessoa. */
const TESTE = `printf '${SEMANA.replace(/\n/g, "\\n")}' > /tmp/d.csv && cp /tmp/d.csv /tmp/antes.csv && printf 'centro;CE-09\\nvila-nova;VN-07\\n' > /tmp/bom.csv && printf 'centro;CE-09\\nvila-nov;VN-07\\n' > /tmp/ruim.csv`;
const aplica = (args: string) => `timeout 5 bash ${APLICA} ${args}`;

export const lesson: Lesson = {
  topicId: "ia-skill-scripts-e-referencias",
  opening:
    "A Zélia cuida de catorze medidores de chuva no quintal de vizinhos. Toda segunda pede ao Claude o boletim da semana, com uma skill que ela mesma escreveu. Nas três últimas, ele inventou na hora um programa para somar os milímetros. O da terceira semana leu `sem leitura` como zero, e o boletim disse que no Morro Alto não choveu. Tinha chovido tanto que ninguém conseguiu chegar ao medidor.",
  goal: "No fim você separa uma skill em camadas, conserta o contrato de um script, escreve erro que ensina, põe condição em cada referência e protege uma mudança em lote com plano, conferência e ensaio.",
  chapters: [
    {
      id: "tres-camadas-tres-precos",
      title: "Três camadas, três preços",
      covers: ["ia-skill-scripts-e-referencias--tres-camadas"],
      blocks: [
        {
          k: "texto",
          text: "Uma skill não pesa por igual. A descrição está na lista em toda sessão. O corpo do `SKILL.md` entra quando ela é usada e fica até o fim da conversa. O resto da pasta espera no disco, sem ocupar nada, até alguém chamar.",
        },
        {
          k: "diagrama",
          caption: "Quanto mais embaixo, mais barato deixar guardado",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Nome e descrição", text: "Em toda sessão, usada ou não" },
              { label: "Corpo do SKILL.md", text: "Quando a skill entra, e daí até o fim" },
              {
                label: "references/ e assets/",
                text: "Só o arquivo aberto, no momento em que é aberto",
              },
              {
                label: "scripts/",
                text: "Só a saída. O código roda sem passar pela janela",
                accent: true,
              },
            ],
          },
        },
        {
          k: "texto",
          text: "A última camada surpreende. Um script de 400 linhas custa ao modelo a linha do comando e o que ele imprime. Se imprimir um número, custa um número. Isso só vale quando a skill manda executar. Se ela disser `veja scripts/soma.sh`, o Claude pode abrir o arquivo e ler as 400 linhas, então escreva o verbo: `rode` ou `leia`.",
        },
        {
          k: "texto",
          text: "Em `references/` fica o que o modelo lê: tabelas, regras longas, exemplos. Em `assets/` fica o que ele usa sem ler inteiro, como o modelo do boletim em branco. Os nomes são costume, e a especificação os sugere. O que decide o preço é o que a skill manda fazer com cada arquivo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-entrou-na-janela",
            kind: "numero",
            level: "aquecimento",
            title: "O que entrou na janela",
            prompt:
              "Tamanhos de exemplo, em tokens. A descrição da skill tem 80, o corpo 900 e o código do script 2.400. O comando que chama o script tem 20 e a saída dele, 100. A referência de falhas tem 3.000 e não foi aberta. Quantos tokens da skill entraram na janela neste boletim?",
            answer: 1100,
            tolerance: 0,
            unit: "tokens",
            hints: [
              "Separe em duas listas: o que o modelo leu ou escreveu e o que ficou no disco.",
              "O script foi executado, então o código dele ficou no disco.",
            ],
            explain:
              "Entraram 80, 900, 20 e 100. Os 5.400 do código e da referência não apareceram. Se a skill mandasse ler tudo antes de começar, o mesmo boletim levaria 6.500.",
          },
        },
      ],
    },
    {
      id: "quem-faz-a-conta",
      title: "Quem faz a conta",
      covers: [
        "ia-skill-scripts-e-referencias--o-que-vira-script",
        "ia-skill-scripts-e-referencias--o-que-fica-com-o-modelo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Somar milímetros tem uma resposta certa. O modelo consegue, gasta tokens para isso e, de vez em quando, erra com a mesma segurança com que acerta. Um script faz igual todas as vezes, e você só precisa testá-lo uma. O sinal está no histórico: se em três rodadas o Claude escreveu três vezes o mesmo ajudante, guarde um pronto.",
        },
        {
          k: "tabela",
          caption: "De quem é o trabalho",
          head: ["Tarefa", "Quem faz", "Por quê"],
          rows: [
            ["Contar, somar, converter, comparar", "Script", "Tem uma resposta certa"],
            ["Conferir formato e campo vazio", "Script", "Regra fixa, cansativa e fácil de pular"],
            ["Escolher o que abre o boletim", "Modelo", "Depende do leitor e da semana"],
            ["Escrever para quem mora perto do rio", "Modelo", "É texto para uma pessoa"],
          ],
        },
        {
          k: "texto",
          text: "O exagero tem dois lados. Um script com trinta `se` para decidir se a chuva foi `preocupante` é tão frágil quanto o modelo somando coluna: na semana diferente, nenhum `se` serve. Deixe o script medir e o modelo julgar o que foi medido.",
        },
        {
          k: "pense",
          question:
            "A Zélia quer que o script escreva também a frase de abertura, `Semana de chuva forte na serra`. O que você diria?",
          answer:
            "Que o script entregue os fatos da frase: posto com mais chuva, total, comparação com a semana passada. A frase muda conforme quem lê e o que aconteceu, e aí o modelo ganha. Se a frase saísse do script, na semana da seca ela continuaria falando em chuva forte.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-parte-na-sua-camada",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Cada parte na sua camada",
            prompt:
              'Hoje a skill da Zélia tem tudo no corpo. O simulador faz a conta de dez boletins, com tamanhos de exemplo. Troque o destino de cada parte por `"corpo"`, `"script"`, `"referência"` ou `"fora"`, e rode para ver o total cair. O que tem resposta certa não fica com o modelo, e o que pede julgamento não vai para o script.',
            setup: `import unicodedata

# parte: (tokens no texto, em quantos de 10 boletins é usada, certo, dica)
PARTES = {
    "passos do boletim": (300, 10, "corpo", "o modelo segue estes passos toda semana"),
    "somar cada posto": (260, 10, "script", "tem uma resposta certa"),
    "achar dia sem leitura": (180, 10, "script", "é uma regra fixa, e pular um dia sai caro"),
    "escolher o destaque": (120, 10, "corpo", "depende da semana e de quem vai ler"),
    "falhas do medidor digital": (1800, 1, "referência", "é longa, e só um boletim em dez precisa dela"),
    "história da rede": (900, 0, "fora", "nenhum dos dez boletins usou"),
}
APELIDOS = {"scripts": "script", "references": "referencia", "referencias": "referencia", "sai": "fora"}
NOMES = {"referencia": "referência"}


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).strip().lower())
    limpo = "".join(c for c in base if unicodedata.category(c) != "Mn")
    return APELIDOS.get(limpo, limpo)


def destino(onde, parte):
    por_nome = {simples(k): simples(v) for k, v in dict(onde).items()}
    return por_nome.get(simples(parte), "?")


def custo(parte, lugar):
    tokens, usos, _, _ = PARTES[parte]
    if lugar == "corpo":
        return tokens * 10
    if lugar == "referencia":
        return 15 * 10 + tokens * usos
    if lugar == "script":
        return 20 * 10 + 40 * usos
    return 0


def errados(onde, certo):
    return [p for p, d in PARTES.items() if simples(d[2]) == simples(certo) != destino(onde, p)]


def mostrar(onde):
    total = 0
    for parte, (_, _, certo, dica) in PARTES.items():
        lugar = destino(onde, parte)
        valor = custo(parte, lugar)
        total += valor
        nota = "" if lugar == simples(certo) else "  <- " + dica
        print(f"{parte}: {NOMES.get(lugar, lugar)}, {valor} tokens{nota}")
    print("dez boletins:", total, "tokens")
`,
            starter: `onde = {
    "passos do boletim": "corpo",
    "somar cada posto": "corpo",
    "achar dia sem leitura": "corpo",
    "escolher o destaque": "corpo",
    "falhas do medidor digital": "corpo",
    "história da rede": "corpo",
}

mostrar(onde)
`,
            solution: `onde = {
    "passos do boletim": "corpo",
    "somar cada posto": "script",
    "achar dia sem leitura": "script",
    "escolher o destaque": "corpo",
    "falhas do medidor digital": "referência",
    "história da rede": "fora",
}

mostrar(onde)
`,
            tests: [
              {
                name: "o que tem resposta certa virou script",
                hint: "Duas das partes dão sempre o mesmo resultado para os mesmos dados.",
                expr: `errados(onde, "script")`,
                expect: "[]",
              },
              {
                name: "o que pede julgamento e o roteiro de toda semana ficaram no corpo",
                hint: "Script não escolhe destaque, e os passos são usados nos dez boletins.",
                expr: `errados(onde, "corpo")`,
                expect: "[]",
              },
              {
                name: "o texto longo e raro virou referência",
                hint: "Procure o que um boletim em dez usa.",
                expr: `errados(onde, "referência")`,
                expect: "[]",
              },
              {
                name: "o que ninguém usou saiu",
                hint: "Nem toda parte merece uma camada.",
                expr: `errados(onde, "fora")`,
                expect: "[]",
              },
            ],
            hints: [
              "Rode uma vez. A seta mostra o que o simulador estranhou em cada parte.",
              "Para cada parte: tem uma resposta só? É usada toda semana? É usada às vezes? Nunca?",
            ],
            explain:
              "O total cai de 35.600 para 7.350 tokens nesta conta de exemplo. A maior parte veio de duas decisões: guardar a página de falhas para quando houver falha e jogar fora a história da rede. As somas ficaram mais baratas também, mas o ganho delas é outro: param de variar.",
          },
        },
      ],
    },
    {
      id: "o-contrato-do-script",
      title: "O contrato do script",
      covers: ["ia-skill-scripts-e-referencias--contrato-do-script"],
      blocks: [
        {
          k: "texto",
          text: "Quem chama o script agora é um programa que lê texto, sem mouse e sem ninguém ao lado. Se o script perguntar `qual posto?`, a pergunta fica no ar e a chamada trava até o tempo acabar. Por isso tudo entra por argumento. O resto do contrato segue da mesma ideia: o agente só conhece o que foi impresso e o código de saída.",
        },
        {
          k: "lista",
          items: [
            "`--help` curto, com um exemplo de uso. É por ali que o agente aprende o comando.",
            "O dado sai pela saída normal (`stdout`). Aviso e erro saem pelo canal de erro, com `>&2`.",
            "Cada falha tem o seu código: `2` para argumento, `3` para posto que não existe, `4` para posto sem nenhuma leitura. Zero, só quando deu certo.",
            "Rodar duas vezes não estraga: a segunda não soma, não envia e não apaga de novo.",
            "Se o script muda alguma coisa, `--dry-run` mostra o que mudaria e para por aí.",
          ],
        },
        {
          k: "texto",
          text: "A outra metade do contrato está no `SKILL.md`: o que fazer com cada código. `Se sair 2, corrija o comando pela mensagem. Se sair 3, confira o nome do posto. Se falhar duas vezes, pare e avise.` Sem essa última frase, um script quebrado vira uma fila de tentativas.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "scripts/max-chuva.sh, um vizinho que cumpre o contrato",
          code: `#!/bin/bash
if [ "$1" = "--help" ]; then
  echo "uso: max-chuva.sh ARQUIVO    ex.: max-chuva.sh semana-51.csv"
  exit 0
fi
if [ ! -f "$1" ]; then
  echo "arquivo '$1' não existe; veja a pasta leituras/" >&2
  exit 2
fi
maior=$(cut -d';' -f3 "$1" | grep -v '^-$' | sort -n | tail -n 1)
if [ -z "$maior" ]; then
  echo "nenhuma leitura em '$1'; não há maior valor" >&2
  exit 4
fi
echo "$maior"`,
          notes: [
            {
              from: 2,
              to: 5,
              text: "A ajuda é resultado, então vai para a saída normal, com zero.",
            },
            { from: 7, text: "O diagnóstico vai para o outro canal e diz onde procurar." },
            {
              from: 10,
              text: "Pega a terceira coluna, tira os dias marcados com `-` e fica com o maior valor.",
            },
            {
              from: 11,
              to: 15,
              text: "Semana sem leitura nenhuma sai com `4` e um aviso, e não com uma linha vazia e zero. Com leitura, só o número sai.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-script-que-pergunta",
            kind: "terminal",
            level: "pratica",
            title: "O script que pergunta",
            prompt:
              "`soma-chuva.sh` soma os milímetros de um posto e está em `.claude/skills/boletim-da-chuva/scripts/`. A conta está certa e o contrato, não. Teste com `leituras/semana-51.csv` e o posto `morro-alto`. Depois edite com `nano` ou `sed`:\n- sem o posto, ele não pergunta nada: avisa pelo canal de erro e sai com `2`;\n- com um posto que não existe, avisa pelo canal de erro e sai com `3`;\n- o aviso dos dias sem leitura vai para o canal de erro;\n- pela saída normal sai só a soma, e com zero.",
            setup: {
              cwd: RAIZ,
              files: {
                [SOMA]: {
                  mode: "0755",
                  content: `#!/bin/bash
# uso: soma-chuva.sh ARQUIVO POSTO
arquivo=$1
posto=$2

if [ -z "$posto" ]; then
  read -p "Qual posto? " posto
fi

if [ ! -f "$arquivo" ]; then
  echo "arquivo '$arquivo' não existe; veja a pasta leituras/" >&2
  exit 2
fi

if ! grep -q ";$posto;" "$arquivo"; then
  echo "posto '$posto' não existe em $arquivo"
  exit 0
fi

faltas=$(grep -c ";$posto;-" "$arquivo")
echo "aviso: $faltas dia(s) sem leitura"

if ! grep ";$posto;" "$arquivo" | grep -qv ';-*$'; then
  echo "nenhuma leitura de '$posto' em $arquivo; não há o que somar" >&2
  exit 4
fi

awk -F';' -v p="$posto" '$2 == p && $3 != "-" { s += $3 } END { print s }' "$arquivo"
`,
                },
                [`${RAIZ}/leituras/semana-51.csv`]: SEMANA,
              },
            },
            goals: [
              {
                name: "sem o posto, avisa pelo canal de erro e sai com 2",
                hint: "No lugar da linha do `read`, entram um `echo` com `>&2` e um `exit`.",
                check: `${OUTRA_SEMANA}; saida=$(echo ponte | ${soma("/tmp/outra.csv")} 2>/tmp/erro); [ $? -eq 2 ] && [ -z "$saida" ] && [ -s /tmp/erro ]`,
              },
              {
                name: "posto que não existe: canal de erro e código 3",
                hint: "A mensagem já é boa. O canal e o código é que estão errados.",
                check: `${OUTRA_SEMANA}; saida=$(${soma("/tmp/outra.csv serra")} 2>/tmp/erro </dev/null); [ $? -eq 3 ] && [ -z "$saida" ] && [ -s /tmp/erro ]`,
              },
              {
                name: "o aviso dos dias sem leitura sai pelo canal de erro",
                hint: "`2>/dev/null` no fim do comando esconde o canal de erro. O aviso tem de sumir com ele, e aparecer sem ele.",
                check: `${OUTRA_SEMANA}; ${soma("/tmp/outra.csv ponte")} 2>&1 >/dev/null </dev/null | grep -q 2`,
              },
              {
                name: "pela saída normal sai só a soma, com código zero",
                hint: "`soma-chuva.sh ARQUIVO POSTO 2>/dev/null` deve mostrar um número e nada mais.",
                check: `${OUTRA_SEMANA}; saida=$(${soma("/tmp/outra.csv ponte")} 2>/dev/null </dev/null); [ $? -eq 0 ] && [ "$saida" = 15 ]`,
              },
            ],
            solution: [
              "cd .claude/skills/boletim-da-chuva/scripts",
              `sed -i 's/^  read .*/  echo "uso: soma-chuva.sh ARQUIVO POSTO" >\\&2\\n  exit 2/' soma-chuva.sh`,
              `sed -i 's/^\\(  echo "posto.*\\)$/\\1 >\\&2/; s/exit 0/exit 3/; s/^\\(echo "aviso.*\\)$/\\1 >\\&2/' soma-chuva.sh`,
              "cat soma-chuva.sh",
              "./soma-chuva.sh ~/chuva/leituras/semana-51.csv morro-alto; echo $?",
            ],
            hints: [
              "Antes de editar, veja o problema: rode com o posto certo e com `serra`, e depois `echo $?`.",
              "São quatro linhas: a do `read`, a do posto que não existe, a do `exit 0` e a do aviso.",
              "`nano ARQUIVO` abre, `Ctrl+O` e `Enter` salvam, `Ctrl+X` sai. O modelo está no script vizinho, `max-chuva.sh`.",
            ],
            explain:
              "Para o Claude, `0` com uma frase de erro no meio do dado parecia um resultado. Agora a skill pode dizer `se sair 3, confira o nome em references/postos.md`, e o aviso do dia sem leitura chega sem se misturar ao número. Era essa linha que faltava no boletim do Morro Alto.",
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Talvez nem precise de script",
          text: "Se um comando que já existe resolve em uma linha, escreva a linha no `SKILL.md` e pronto. O arquivo próprio compensa quando o comando fica comprido, tem uma ordem de opções fácil de errar ou precisa explicar a falha.",
        },
      ],
    },
    {
      id: "o-erro-que-ensina",
      title: "O erro que ensina",
      covers: [
        "ia-skill-scripts-e-referencias--erro-que-ensina",
        "ia-skill-scripts-e-referencias--saida-contida",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando o script falha, a mensagem é a próxima instrução que o agente recebe. `Erro: entrada inválida` faz o agente chutar, e cada chute é mais uma volta. Três pedaços resolvem na primeira: o que veio, o que era esperado, o que tentar.",
        },
        {
          k: "tabela",
          caption: "A mesma falha, contada de dois jeitos",
          head: ["Mensagem que faz chutar", "Mensagem que ensina"],
          rows: [
            [
              "Coluna inválida",
              "Coluna `mm` ausente em `s51.csv`; achei `dia`, `posto`, `chuva`; repita com `--coluna chuva`",
            ],
            ["Data fora do intervalo", "Recebi `31/02`; espero de `01/01` a `31/12`, como `28/02`"],
            ["Falha ao gravar", "`/boletins` não aceita escrita; use `--saida` com outra pasta"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mensagem-que-resolve",
            kind: "quiz",
            level: "aquecimento",
            title: "A mensagem que resolve",
            prompt:
              "O Claude chamou `soma-chuva.sh semana-51.csv 'Morro Alto'`. No arquivo, o posto está como `morro-alto`. Que resposta do script leva ao número certo na volta seguinte?",
            options: [
              {
                text: "`erro: não foi possível somar o posto pedido; confira os dados e tente de novo`",
                correct: false,
                feedback:
                  "Diz que falhou. O agente ainda não sabe se o problema é o nome, o arquivo ou a semana.",
              },
              {
                text: "`posto 'Morro Alto' não existe; parecidos: morro-alto, morro-baixo; repita com um deles`",
                correct: true,
                feedback: "Mostra o que veio, o que existe e o próximo comando.",
              },
              {
                text: "`KeyError: 'Morro Alto' em soma.py, linha 14, na função somar_posto, chamada pela linha 31`",
                correct: false,
                feedback:
                  "Ajuda quem vai consertar o script. Quem só quer a soma vai abrir o código e gastar a janela com ele.",
              },
              {
                text: "`0 (nenhuma leitura encontrada para o posto pedido em nenhum dos sete dias da semana)`",
                correct: false,
                feedback:
                  "É a pior das quatro: um erro com cara de resultado. O boletim sai com zero.",
              },
            ],
            hints: [
              "Você só tem a mensagem na mão. Com qual delas saberia digitar o próximo comando?",
            ],
            explain:
              "O caso previsível se trata no script. Nome com maiúscula vai acontecer toda semana, então ele poderia até aceitar as duas formas. O que não pode é devolver um zero que ninguém mediu.",
          },
        },
        {
          k: "texto",
          text: "A saída boa também precisa de medida. Cinco mil linhas impressas entram na janela e anulam a vantagem do script. No Claude Code, a saída de um comando que deu certo passa inteira até uns 30 mil caracteres; daí em diante vêm o começo e o caminho de um arquivo. Se ele falhou, são uns 10 mil, com o começo e o fim, sem arquivo. Não espere esse limite trabalhar por você.",
        },
        {
          k: "comparacao",
          left: {
            title: "Despeja",
            verdict: "evite",
            code: {
              lang: "texto",
              code: `seg;morro-alto;12
seg;ponte-velha;8
seg;vila-nova;10
(mais 5.107 linhas)`,
            },
          },
          right: {
            title: "Resume e aponta",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: `postos: 14
leituras: 5110
sem_leitura: 3
detalhe: /tmp/chuva/faltas.csv`,
            },
          },
        },
        {
          k: "texto",
          text: "Um campo por linha, colunas separadas por tabulação ou JSON são fáceis de usar no passo seguinte. Tabela desenhada com traços fica bonita para você e dá trabalho para ele.",
        },
      ],
    },
    {
      id: "a-referencia-com-condicao",
      title: "A referência com condição",
      covers: ["ia-skill-scripts-e-referencias--referencias-com-gatilho"],
      blocks: [
        {
          k: "texto",
          text: "Quarenta páginas em `references/` não custam nada enquanto ninguém abre. O custo aparece quando a instrução é vaga e o modelo abre tudo por garantia, ou quando não abre e adivinha. Escreva a condição que manda ler: `se a saída for 3, leia references/postos.md`.",
        },
        {
          k: "comparacao",
          left: {
            title: "Um arquivo para tudo",
            verdict: "evite",
            text: "`references/manual.md`, com medidores, postos, falhas e história. Uma letra `E` na coluna, e as quarenta páginas entram.",
          },
          right: {
            title: "Um arquivo por pergunta",
            verdict: "prefira",
            text: "`references/falhas.md` responde à letra `E`. Os outros continuam fechados.",
          },
        },
        {
          k: "pense",
          question:
            "`references/falhas.md` cresceu para 300 linhas, e o Claude passou a citar só as falhas do começo da lista. O que aconteceu, e o que você faz?",
          answer:
            "Ele provavelmente leu uma parte e parou. Ponha no alto um índice com o nome de cada falha, para ele saber que há mais, e diga no `SKILL.md` como procurar: `ache a letra em references/falhas.md e leia só aquela seção`. Se o arquivo mistura assuntos, divida.",
        },
        {
          k: "lista",
          items: [
            "Um assunto por arquivo, para que uma tarefa abra só um.",
            "Um nível só: o `SKILL.md` aponta para cada um. Referência que manda ler outra referência se perde no caminho.",
            "Arquivo com mais de 100 linhas começa com um índice, porque ele pode ser lido só pela metade.",
            "Armadilha não vai para lá. Quem não a conhece não sabe que precisa ler.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-condicao-que-falta",
            kind: "achar-linha",
            level: "pratica",
            title: "A condição que falta",
            prompt:
              "Marque as três linhas que mandam ler uma referência sem dizer em que situação.",
            lang: "texto",
            code: `# Boletim da chuva
- Antes de começar, leia tudo o que está em references/.
- Rode scripts/soma-chuva.sh para cada posto.
- Se a saída for 3, leia references/postos.md.
- Veja também references/medidores.md.
- Se a coluna mm trouxer "E", leia references/falhas.md.
- Escreva o boletim para quem mora perto do rio.
- Consulte as referências sempre que achar útil.`,
            lines: [2, 5, 8],
            hints: [
              "A condição boa fala de algo que aparece na tela: um código, uma letra, um campo vazio.",
              "`Sempre que achar útil` parece condição. Quem decide o que é útil?",
            ],
            explain:
              "A primeira abre tudo, a segunda não diz quando e a terceira devolve a decisão. As duas certas dependem de algo que o agente consegue ver. E a linha do script manda executar, então não é leitura.",
          },
        },
      ],
    },
    {
      id: "planejar-validar-executar",
      title: "Planejar, validar, executar",
      covers: ["ia-skill-scripts-e-referencias--planejar-validar-executar"],
      blocks: [
        {
          k: "texto",
          text: "A Defesa Civil trocou os códigos de todos os postos, e o Claude vai renomear milhares de leituras. Um nome errado mistura dois medidores, e separar depois é quase impossível. Em trabalho assim, o modelo não mexe no dado. Ele escreve um plano num arquivo, um script confere o plano contra os dados, e outro aplica.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um plano é um arquivo sem graça, e essa é a vantagem",
          code: `morro-alto;MA-01
ponte-velha;PV-02`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "Uma troca por linha. Dá para ler, corrigir, guardar e comparar com a lista oficial antes de mudar qualquer leitura.",
            },
          ],
        },
        {
          k: "texto",
          text: "Nem tudo merece três passos. Um arquivo só, com cópia guardada, você muda e confere depois. O plano compensa quando são muitos itens, quando a ação não tem volta ou quando sai do seu computador, como enviar mensagem para catorze pessoas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-do-lote",
            kind: "ordenar",
            level: "aquecimento",
            title: "A ordem do lote",
            prompt: "Ordene a troca dos códigos, do pedido até o dado mudado.",
            items: [
              "O modelo grava as trocas num arquivo de plano",
              "Um script confere o plano contra os dados",
              "O modelo corrige o plano pelas mensagens da conferência",
              "O script de aplicar roda com `--dry-run` e mostra o que mudaria",
              "A pessoa lê a prévia e libera",
              "O script aplica o plano",
            ],
            hints: [
              "Só um dos seis itens muda o dado.",
              "Não vale a pena ensaiar um plano que a conferência ainda recusa.",
            ],
            explain:
              "O erro aparece quatro passos antes de encostar no dado. A conferência pega o que tem resposta certa, como nome que não existe. A prévia é para você, que pode notar o que nenhuma regra previu.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Não confie na ordem escrita",
          text: "O `SKILL.md` diz `confira antes de aplicar`, e o modelo pode pular. Faça o script de aplicar chamar a conferência ele mesmo e parar se ela reprovar.",
        },
      ],
    },
    {
      id: "onde-ele-vai-rodar",
      title: "Onde ele vai rodar",
      covers: ["ia-skill-scripts-e-referencias--ambiente"],
      blocks: [
        {
          k: "texto",
          text: `O script que funciona no seu computador vai rodar na pasta de outra pessoa, talvez sem internet. No Claude Code, \`\${CLAUDE_SKILL_DIR}\` vira o caminho da pasta da skill, onde quer que ela esteja (desde a 2.1.69). Ele funciona no corpo e nas regras de comando do \`allowed-tools\`, o campo que libera uma ação sem perguntar.`,
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "O mesmo comando na permissão e no passo",
          code: `---
name: boletim-da-chuva
description: Escreve o boletim semanal da chuva por posto. Use quando pedirem boletim ou resumo da chuva.
compatibility: Requer bash e awk. Não usa rede.
allowed-tools: Bash("\${CLAUDE_SKILL_DIR}/scripts/soma-chuva.sh" *)
---

Rode "\${CLAUDE_SKILL_DIR}/scripts/soma-chuva.sh" ARQUIVO POSTO para cada posto.`,
          notes: [
            {
              from: 4,
              text: "Só quando há um requisito de verdade. A maioria das skills dispensa.",
            },
            {
              from: 5,
              to: 8,
              text: "Escritos iguais, aspas incluídas, para a permissão casar com o que ele vai digitar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Se o script usa biblioteca, fixe a versão. `A mais nova` hoje não é a mesma daqui a seis meses, e a falha vai aparecer numa segunda-feira, no meio do boletim. E teste o script sozinho, com entrada boa, vazia e errada, antes de ligá-lo à skill. Erro de script chega ao texto final com cara de certeza.",
        },
        {
          k: "tabela",
          caption: "O que muda de lugar para lugar",
          head: ["Onde", "Rede", "Instalar pacote na hora"],
          rows: [
            [
              "Claude Code no seu computador",
              "A mesma que você tem",
              "Possível, na pasta da skill e não no sistema todo",
            ],
            [
              "App do Claude",
              "Depende da configuração da conta",
              "Possível, conforme a mesma configuração",
            ],
            ["API", "Não há", "Não: só o que já vem instalado"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-lugar-muda-o-script",
            kind: "associar",
            level: "pratica",
            title: "O lugar muda o script",
            prompt: "Ligue cada situação ao cuidado que ela pede.",
            pairs: [
              {
                left: "Cada voluntário instalou a skill numa pasta diferente",
                right: `Chamar por \`\${CLAUDE_SKILL_DIR}\``,
              },
              {
                left: "A skill vai para a API, sem internet e sem instalar nada na hora",
                right: "Usar só o que já vem no ambiente ou vai junto na pasta",
              },
              {
                left: "Ela roda de madrugada com `dontAsk`, que nega tudo o que pediria licença",
                right: "Liberar antes, com `Skill(boletim-da-chuva)`",
              },
              {
                left: "Ela depende do `awk`, que pode faltar",
                right: "Declarar em `compatibility` e falhar com uma mensagem clara",
              },
            ],
            hints: [
              "Na madrugada ninguém responde a uma pergunta. O que a skill precisaria ter antes?",
              "`Declarar` avisa quem instala. Não resolve caminho nem permissão.",
            ],
            explain:
              "O caso da madrugada engana: uma skill com `allowed-tools` pode pedir aprovação para entrar, o `dontAsk` nega, e o Claude responde por outro caminho, sem usar o script. O resultado do `claude -p` lista o que foi negado em `permission_denials`. Olhe lá.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-troca-dos-codigos",
    kind: "terminal",
    level: "desafio",
    title: "A troca dos códigos",
    prompt:
      "O Claude escreveu `plano.csv`, com o nome antigo e o código novo de três postos. A lista oficial está em `novos-codigos.txt`. Na pasta `scripts` da skill há `confere-plano.sh`, que está bom, e `aplica-plano.sh`, que não está. Os dois recebem o plano e o arquivo de leituras, nesta ordem. Deixe assim:\n- `plano.csv` passa na conferência e bate com a lista oficial;\n- `aplica-plano.sh` chama a conferência e para, sem mudar nada, se ela reprovar;\n- com `--dry-run` no fim, ele mostra as trocas e não altera o arquivo;\n- `leituras/semana-51.csv` está com os três códigos novos e o resto igual.\n\nHá uma cópia das leituras em `copia/`.",
    setup: {
      cwd: RAIZ,
      files: {
        [`${SCRIPTS}/confere-plano.sh`]: {
          mode: "0755",
          content: `#!/bin/bash
# uso: confere-plano.sh PLANO LEITURAS
# saída: 0 plano bom, 2 falta argumento ou arquivo, 3 plano com erro
if [ $# -lt 2 ]; then
  echo "uso: confere-plano.sh PLANO LEITURAS" >&2
  exit 2
fi

for arquivo in "$1" "$2"; do
  if [ ! -f "$arquivo" ] || [ ! -r "$arquivo" ] || [ ! -s "$arquivo" ]; then
    echo "'$arquivo' não existe, está vazio ou não pode ser lido" >&2
    exit 2
  fi
done

erros=0
while IFS=';' read -r antigo novo || [ -n "$antigo" ]; do
  if [ -z "\${novo//[[:space:]]/}" ]; then
    echo "posto '$antigo' está sem código novo; confira em novos-codigos.txt" >&2
    erros=1
  fi
  if ! cut -d';' -f2 "$2" | grep -qxF "$antigo"; then
    parecidos=$(cut -d';' -f2 "$2" | sort -u | grep "^\${antigo:0:3}" | tr '\\n' ' ')
    echo "posto '$antigo' não existe em $2; parecidos: $parecidos" >&2
    erros=1
  fi
done < "$1"

repetidos=$(cut -d';' -f2 "$1" | sort | uniq -d)
if [ -n "$repetidos" ]; then
  echo "código novo repetido: $repetidos; confira em novos-codigos.txt" >&2
  erros=1
fi

[ $erros -eq 0 ] || exit 3
echo "plano ok"
`,
        },
        [APLICA]: {
          mode: "0755",
          content: `#!/bin/bash
# uso: aplica-plano.sh PLANO LEITURAS [--dry-run]
plano=$1
dados=$2
modo=$3
pasta=$(dirname "$0")

while IFS=';' read -r antigo novo || [ -n "$antigo" ]; do
  echo "$antigo -> $novo: $(grep -c ";$antigo;" "$dados") linha(s)"
  sed -i "s/;$antigo;/;$novo;/" "$dados"
done < "$plano"
`,
        },
        [`${RAIZ}/plano.csv`]: "morro-ato;MA-01\nponte-velha;PV-02\nvila-nova;PV-02\n",
        [`${RAIZ}/novos-codigos.txt`]:
          "Defesa Civil, códigos novos\nMorro Alto: MA-01\nPonte Velha: PV-02\nVila Nova: VN-07\nCentro: continua como está\n",
        [`${RAIZ}/leituras/semana-51.csv`]: SEMANA,
        [`${RAIZ}/copia/semana-51.csv`]: { content: SEMANA, mode: "0444" },
      },
    },
    goals: [
      {
        name: "o plano bate com a lista oficial",
        hint: "Rode `confere-plano.sh plano.csv copia/semana-51.csv`: ele diz o que está errado e onde olhar.",
        check: `[ "$(grep -v '^ *$' ${RAIZ}/plano.csv | tr -d ' \\r' | sort | tr '\\n' ' ')" = "morro-alto;MA-01 ponte-velha;PV-02 vila-nova;VN-07 " ]`,
      },
      {
        name: "com um plano ruim, `aplica-plano.sh` para antes de mudar qualquer linha",
        hint: `Antes do \`while\`, chame a conferência: \`"$pasta/confere-plano.sh" "$plano" "$dados"\`. Em bash, \`|| exit 4\` depois de um comando sai quando ele falha.`,
        check: `${TESTE} && { ${aplica("/tmp/ruim.csv /tmp/d.csv")} >/dev/null 2>&1; [ $? -ne 0 ]; } && cmp -s /tmp/d.csv /tmp/antes.csv`,
      },
      {
        name: "com `--dry-run`, mostra as trocas e não altera nada",
        hint: "O `sed -i` é a linha que escreve. Ela só pode rodar quando `$modo` for diferente de `--dry-run`.",
        check: `${TESTE} && ${aplica("/tmp/bom.csv /tmp/d.csv --dry-run")} 2>/dev/null | grep -q 'CE-09' && cmp -s /tmp/d.csv /tmp/antes.csv`,
      },
      {
        name: "sem `--dry-run`, um plano bom é aplicado",
        hint: "Se parou de aplicar, a condição do `sed -i` ficou invertida.",
        check: `${TESTE} && ${aplica("/tmp/bom.csv /tmp/d.csv")} >/dev/null 2>&1; [ "$(sed 's/;centro;/;CE-09;/; s/;vila-nova;/;VN-07;/' /tmp/antes.csv)" = "$(cat /tmp/d.csv)" ]`,
      },
      {
        name: "as leituras têm os três códigos novos e nada mais mudou",
        hint: "Um ensaio com o script antigo já pode ter mexido no arquivo. Volte com `cp copia/semana-51.csv leituras/` e aplique o plano certo.",
        check: `printf '${SEMANA.replace(/\n/g, "\\n")}' | sed 's/;morro-alto;/;MA-01;/; s/;ponte-velha;/;PV-02;/; s/;vila-nova;/;VN-07;/' > /tmp/certo.csv; cmp -s /tmp/certo.csv ${RAIZ}/leituras/semana-51.csv`,
      },
    ],
    solution: [
      "S=.claude/skills/boletim-da-chuva/scripts",
      "$S/confere-plano.sh plano.csv leituras/semana-51.csv",
      "sed -i 's/morro-ato/morro-alto/; s/vila-nova;PV-02/vila-nova;VN-07/' plano.csv",
      `sed -i 's/^while/"$pasta\\/confere-plano.sh" "$plano" "$dados" || exit 4\\n\\nwhile/' $S/aplica-plano.sh`,
      `sed -i 's/^  sed -i/  [ "$modo" = "--dry-run" ] || sed -i/' $S/aplica-plano.sh`,
      "$S/aplica-plano.sh plano.csv leituras/semana-51.csv --dry-run",
      "$S/aplica-plano.sh plano.csv leituras/semana-51.csv",
    ],
    hints: [
      "Comece pela conferência, que não altera nada. Corrija o plano até ela responder `plano ok`.",
      "O script de aplicar precisa de duas mudanças, uma antes do `while` e outra na linha do `sed -i`.",
      '`[ "$modo" = "--dry-run" ] || COMANDO` roda o comando só quando não é ensaio.',
    ],
    explain:
      "O plano do Claude tinha um nome errado e dois postos com o mesmo código, e isso misturaria a ponte com a vila. Agora o script recusa. Rode o mesmo plano outra vez: ele para, porque os nomes antigos já não existem, então repetir não estraga. No `SKILL.md`, a parte que sobra para o modelo é escrever o plano, mostrar a prévia e esperar o seu sim.",
  },
  recap: [
    "Código executado não ocupa a janela. O que ocupa é o comando e a saída.",
    "Resposta certa vai para o script. Escolher e escrever ficam com o modelo.",
    "Contrato: tudo por argumento, dado num canal e aviso no outro, um código por falha.",
    "Erro bom diz o que veio, o que era esperado e o que tentar.",
    "Referência entra com condição, e fica a um passo do `SKILL.md`.",
    "Em lote: plano, conferência, ensaio, aplicação. Quem aplica confere sozinho.",
  ],
};
