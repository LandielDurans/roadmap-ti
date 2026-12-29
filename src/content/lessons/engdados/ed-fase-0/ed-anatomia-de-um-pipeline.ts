import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-anatomia-de-um-pipeline",
  opening:
    "Na madrugada de quarta, o script único de 300 linhas da Rota Verde Fluvial que lia os manifestos do banco operacional, limpava os pesos e gravava direto na tabela final travou no registro 40.000 por causa de um campo vazio. Metade das linhas já estava na tabela publicada. Quando a equipe rodou o script de novo para terminar o serviço, os primeiros 39.999 manifestos entraram dobrados no fechamento.",
  goal: "No fim você decompõe um fluxo de dados em cinco etapas desacopladas, escolhe entre ETL e ELT, diagnostica falhas de origem e destino e implementa em Python funções de limpeza, carga idempotente e registro de metadados de execução.",
  chapters: [
    {
      id: "cinco-blocos-do-pipeline",
      title: "Anatomia em cinco blocos",
      covers: ["ed-anatomia-de-um-pipeline--etapas-basicas"],
      blocks: [
        {
          k: "texto",
          text: "Um pipeline de dados confiável não é um script gigante que faz tudo numa passada só. Ele separa a jornada do dado em cinco blocos com responsabilidades bem definidas, para que você consiga inspecionar, testar e repetir uma etapa sem disparar todas as outras.",
        },
        {
          k: "diagrama",
          caption: "Os cinco blocos básicos de um pipeline diário de manifestos",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "ext", label: "Extração", hint: "Lê a origem sem alterá-la" },
              { id: "pouso", label: "Pouso bruto", hint: "Salva cópia fiel e imutável" },
              { id: "limp", label: "Limpeza", hint: "Padroniza tipos, unidades e texto" },
              { id: "val", label: "Validação", hint: "Separa válidos de rejeitados", accent: true },
              { id: "carga", label: "Carga", hint: "Publica no destino de forma segura" },
            ],
            edges: [
              { from: "ext", to: "pouso" },
              { from: "pouso", to: "limp" },
              { from: "limp", to: "val" },
              { from: "val", to: "carga" },
            ],
          },
        },
        {
          k: "lista",
          items: [
            "Extração: busca os registros novos na origem (banco de despachos, arquivo CSV do porto ou API externa) sem aplicar regras de negócio complexas.",
            "Pouso bruto (staging ou landing): grava exatamente o que chegou, preservando o dado original para auditoria e reprocessamento.",
            "Limpeza e padronização: remove espaços sobrando, converte toneladas em quilos, normaliza códigos de porto e ajusta tipos.",
            "Validação de regras: confere campos obrigatórios, faixas numéricas e unicidade, encaminhando linhas quebradas para quarentena em vez de contaminar o destino.",
            "Carga no destino: grava o lote validado na tabela analítica ou no arquivo final sem expor escritas pela metade.",
          ],
        },
        {
          k: "texto",
          text: "Quando o processo da Rota Verde Fluvial misturou extração, limpeza e gravação final num único laço, qualquer erro no meio derrubou o todo e obrigou a voltar na origem. Com os cinco blocos separados, uma falha na validação deixa o pouso bruto intacto e o destino protegido. Além disso, cada etapa passa a ter um contrato claro de entrada e saída: você pode testar a limpeza com cinco linhas sintéticas em segundos, sem abrir conexão com banco nenhum.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed02-ordem-etapas",
            title: "Monte a sequência do pipeline",
            level: "aquecimento",
            prompt:
              "Um lote diário de manifestos da embarcação `EMB-014` vai sair do sistema do porto e atualizar a tabela analítica. Ordene os cinco blocos do pipeline na sequência correta.",
            items: [
              "Extração dos manifestos novos a partir da origem",
              "Pouso bruto dos arquivos recebidos sem modificar o conteúdo",
              "Limpeza de espaços, tipos e conversão de unidades",
              "Validação de campos obrigatórios e desvio de registros inválidos",
              "Carga do lote aprovado na tabela de destino",
            ],
            hints: [
              "Antes de mexer em qualquer valor, você precisa tirar o dado da origem e guardar uma cópia fiel.",
              "A validação acontece antes de publicar no destino, para que linhas ruins não cheguem ao consumidor.",
            ],
            explain:
              "Guardar o bruto logo após a extração e validar antes da carga cria duas barreiras de proteção: você não precisa reconsultar a origem se a limpeza falhar, e o destino nunca recebe lixo.",
          },
        },
      ],
    },
    {
      id: "etl-elt-e-pouso-bruto",
      title: "ETL, ELT e o valor do pouso bruto imutável",
      covers: [
        "ed-anatomia-de-um-pipeline--etl-vs-elt-conceito",
        "ed-anatomia-de-um-pipeline--desacoplamento-por-formato",
      ],
      blocks: [
        {
          k: "texto",
          text: "A sigla ETL (Extract, Transform, Load) descreve pipelines que transformam os dados em um servidor intermediário antes de gravar no destino analítico. Já no padrão ELT (Extract, Load, Transform), o pipeline extrai e grava o dado bruto primeiro dentro do armazenamento ou motor analítico, e executa as transformações depois, geralmente em SQL.",
        },
        {
          k: "comparacao",
          left: {
            title: "ETL (transforma antes de carregar)",
            verdict: "neutro",
            text: "Útil quando há campos sensíveis que não podem sequer pousar no ambiente analítico sem remoção ou mascaramento, ou quando o arquivo de origem precisa ser reduzido antes de trafegar.",
          },
          right: {
            title: "ELT (carrega o bruto e transforma depois)",
            verdict: "neutro",
            text: "Útil quando o motor analítico tem poder de cálculo e as regras de negócio mudam com frequência: o bruto fica salvo e você refaz as tabelas sem reextrair da origem.",
          },
        },
        {
          k: "texto",
          text: "Nos dois modelos, desacoplar etapas usando artefatos intermediários imutáveis muda completamente a recuperação de falhas. Suponha que a extração salvou o lote bruto do dia `2026-04-10` em um arquivo de pouso organizado por data (`pouso/2026-04-10/manifestos.jsonl`), e a transformação quebrou na linha 40.000 porque o porto `PRT-SAN` mudou o formato do peso. Como o bruto já está guardado e nunca é sobrescrito pela limpeza, você corrige o código de transformação e reprocessa localmente sem bater no banco operacional de produção outra vez. Essa separação também permite comparar o resultado antigo com o novo usando exatamente a mesma entrada.",
        },
        {
          k: "pense",
          question:
            "Três meses depois de descartar os arquivos brutos para economizar disco, a diretoria descobre que a fórmula de frete ignorou cargas refrigeradas. O sistema de origem só guarda 30 dias de histórico. O que acontece?",
          answer:
            "Não há como recalcular os dois meses mais antigos. A economia pequena de disco no começo custou a perda definitiva do histórico. Manter o pouso bruto imutável e compactado custa pouco e evita esse beco sem saída.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed02-escolha-etl-elt",
            title: "Quando transformar antes de pousar?",
            level: "aquecimento",
            prompt:
              "A Rota Verde Fluvial vai ingerir um arquivo de ocorrências que contém uma coluna de documento pessoal de motoristas terceirizados. Pela política interna, esse número nunca pode ser gravado no ambiente analítico. Qual abordagem atende a essa restrição?",
            options: [
              {
                text: "Aplicar ETL para remover ou mascarar a coluna sensível antes de gravar no destino analítico.",
                correct: true,
                feedback:
                  "Correto. Quando um campo não pode sequer pousar no destino, a filtragem ou o mascaramento precisa acontecer antes da carga (ETL).",
              },
              {
                text: "Usar ELT para carregar o arquivo bruto inteiro no destino analítico e apagar a coluna na semana seguinte.",
                correct: false,
                feedback:
                  "Se o campo pousar na camada bruta do destino, a política já foi violada e backups ou snapshots podem reter o dado sensível.",
              },
              {
                text: "Desligar a etapa de extração e conectar o painel de gráficos diretamente no arquivo do parceiro.",
                correct: false,
                feedback:
                  "Conectar o painel direto na origem não remove o campo sensível e ainda quebra se o parceiro mover ou substituir o arquivo.",
              },
              {
                text: "Trocar o formato do arquivo de CSV para JSON sem remover a coluna, pois JSON impede leitura analítica.",
                correct: false,
                feedback:
                  "Mudar o formato de serialização não protege o conteúdo; qualquer consulta ou script lê a coluna em JSON com a mesma facilidade.",
              },
            ],
            hints: [
              "Observe onde o dado sensível entraria em cada sigla: na letra L (Load), o dado já foi gravado no destino.",
            ],
            explain:
              "Na prática, muitas plataformas combinam os dois padrões: um filtro leve antes da carga para remover dados proibidos (ETL) e o restante das regras de negócio dentro do motor analítico sobre o bruto permitido (ELT).",
          },
        },
      ],
    },
    {
      id: "falhas-na-origem",
      title: "O que quebra na origem",
      covers: ["ed-anatomia-de-um-pipeline--modos-de-falha-origem"],
      blocks: [
        {
          k: "texto",
          text: "A origem quase nunca foi desenhada pensando no seu pipeline. Ela existe para registrar embarques, emitir notas ou receber arquivos de portos com sistemas diferentes. Quatro modos de falha aparecem com frequência na entrada:",
        },
        {
          k: "lista",
          items: [
            "Indisponibilidade temporária: o banco ou servidor do porto reinicia bem na hora da coleta.",
            'Mudança de esquema: alguém renomeia `peso_kg` para `peso_total` ou passa a enviar texto (`"N/D"`) numa coluna que antes só tinha números.',
            "Arquivo truncado: a transferência cai no meio e o arquivo chega faltando o final da última linha.",
            "Registros duplicados no mesmo envio: o sistema do porto reenvia o mesmo `manifesto_id` duas vezes no lote do dia.",
          ],
        },
        {
          k: "texto",
          text: "Uma etapa de limpeza e validação defensiva não deixa uma linha estragada derrubar o lote inteiro nem contaminar a soma final. Ela verifica cada registro, descarta ou encaminha para quarentena o que viola o contrato e registra quantas entradas foram rejeitadas. Em Python, um cuidado importante ao validar campos numéricos é lembrar que o tipo `bool` herda de `int`: `isinstance(True, int)` devolve `True`. Por isso, quando um arquivo JSON traz `true` no lugar de um peso, testar `not isinstance(valor, bool)` evita que um valor booleano passe como se fosse 1 quilo.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Validação defensiva de um lote pequeno em Python",
          code: `lote = [
    {"manifesto_id": "M-10", "peso_kg": 1200},
    {"manifesto_id": "M-11", "peso_kg": 0},
    {"manifesto_id": "M-10", "peso_kg": 1200},
]

vistos = set()
validos = []
rejeitados = 0

for reg in lote:
    mid = reg.get("manifesto_id", "").strip()
    peso = reg.get("peso_kg")
    if not mid or peso is None or peso <= 0 or mid in vistos:
        rejeitados += 1
        continue
    vistos.add(mid)
    validos.append(reg)

print(len(validos), rejeitados)`,
          output: "1 2",
          notes: [
            {
              from: 7,
              text: "O conjunto `vistos` guarda os `manifesto_id` já aceitos neste lote.",
            },
            {
              from: 14,
              text: "Rejeita se o identificador estiver vazio, se o peso for nulo ou não positivo, ou se o manifesto já tiver sido visto.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed02-py-limpar-lote",
            title: "Filtre inválidos e duplicados da origem",
            level: "pratica",
            prompt:
              "Complete a função `filtrar_manifestos(registros)`, que recebe uma lista de dicionários com as chaves `manifesto_id`, `porto_id` e `peso_kg`.\n- Descarte qualquer registro sem `manifesto_id` ou `porto_id` preenchido (vazio ou só espaços) ou com `peso_kg` igual a `None` ou menor ou igual a zero.\n- Se o mesmo `manifesto_id` aparecer mais de uma vez entre registros válidos, mantenha apenas a primeira ocorrência e conte as repetições como rejeitadas.\n- Devolva a tupla `(validos, rejeitados)`, onde `validos` é a lista de dicionários aceitos (na ordem de chegada) e `rejeitados` é o total inteiro de registros descartados ou duplicados.",
            starter: `def filtrar_manifestos(registros):
    validos = []
    rejeitados = 0
    for reg in registros:
        validos.append(reg)
    return validos, rejeitados
`,
            solution: `def filtrar_manifestos(registros):
    validos = []
    vistos = set()
    rejeitados = 0
    for reg in registros:
        mid = (reg.get("manifesto_id") or "").strip()
        porto = (reg.get("porto_id") or "").strip()
        peso = reg.get("peso_kg")
        if not mid or not porto or peso is None or peso <= 0 or mid in vistos:
            rejeitados += 1
            continue
        vistos.add(mid)
        validos.append(reg)
    return validos, rejeitados
`,
            tests: [
              {
                name: "mantém registros válidos e conta rejeitados por peso ou campo vazio",
                hint: "Confira `manifesto_id`, `porto_id` (com `.strip()`) e `peso_kg > 0`.",
                expr: `filtrar_manifestos([{"manifesto_id": "M-1", "porto_id": "PRT-MAN", "peso_kg": 500}, {"manifesto_id": "M-2", "porto_id": "", "peso_kg": 300}, {"manifesto_id": "M-3", "porto_id": "PRT-SAN", "peso_kg": 0}, {"manifesto_id": "M-4", "porto_id": "PRT-SAN", "peso_kg": -10}, {"manifesto_id": "M-5", "porto_id": "PRT-MAN", "peso_kg": None}])`,
                expect: `([{'manifesto_id': 'M-1', 'porto_id': 'PRT-MAN', 'peso_kg': 500}], 4)`,
              },
              {
                name: "remove manifesto_id repetido mantendo a primeira ocorrência",
                hint: "Guarde cada `manifesto_id` aceito num `set` e rejeite os repetidos.",
                expr: `filtrar_manifestos([{"manifesto_id": "M-1", "porto_id": "PRT-MAN", "peso_kg": 500}, {"manifesto_id": "M-1", "porto_id": "PRT-MAN", "peso_kg": 900}, {"manifesto_id": "M-2", "porto_id": "PRT-SAN", "peso_kg": 200}])`,
                expect: `([{'manifesto_id': 'M-1', 'porto_id': 'PRT-MAN', 'peso_kg': 500}, {'manifesto_id': 'M-2', 'porto_id': 'PRT-SAN', 'peso_kg': 200}], 1)`,
              },
              {
                name: "registro inválido não bloqueia um válido posterior com o mesmo id",
                hint: "Só adicione o `manifesto_id` em `vistos` depois que o registro passar na validação.",
                expr: `filtrar_manifestos([{"manifesto_id": "M-9", "porto_id": "PRT-MAN", "peso_kg": 0}, {"manifesto_id": "M-9", "porto_id": "PRT-MAN", "peso_kg": 450}])`,
                expect: `([{'manifesto_id': 'M-9', 'porto_id': 'PRT-MAN', 'peso_kg': 450}], 1)`,
              },
              {
                name: "lista vazia devolve lista vazia e zero rejeitados",
                expr: "filtrar_manifestos([])",
                expect: "([], 0)",
              },
            ],
            hints: [
              "Use `(reg.get('porto_id') or '').strip()` para tratar `None` e espaços em branco no mesmo passo.",
              "Verifique todas as condições de rejeição antes de fazer `vistos.add(mid)`.",
            ],
            explain:
              "Adicionar ao conjunto `vistos` só depois de validar evita que uma linha corrompida (com peso zero) impeça a entrada de uma correção válida com o mesmo identificador logo abaixo no lote.",
          },
        },
      ],
    },
    {
      id: "falhas-no-destino",
      title: "O que quebra no destino e a escrita atômica",
      covers: ["ed-anatomia-de-um-pipeline--modos-de-falha-destino"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo quando a origem entregou dados perfeitos, o destino pode falhar durante a gravação. Os três problemas clássicos são: carga parcial interrompida no meio (o processo cai depois de gravar 40% das linhas), falta de espaço em disco ou memória ao carregar um lote grande de uma vez, e leitura concorrente, quando um painel consulta a tabela exatamente enquanto o pipeline está inserindo linha por linha.",
        },
        {
          k: "texto",
          text: "A defesa padrão é evitar escrever direto na tabela ou no arquivo oficial. Em bancos relacionais, a carga entra dentro de uma transação: todas as linhas são gravadas numa área controlada e só aparecem juntas no `COMMIT`; se algo falhar no meio, o `ROLLBACK` desfaz tudo sem deixar rastro. Em arquivos, grava-se primeiro num caminho temporário (como `despachos.tmp`) e só depois de fechar o arquivo completo faz-se a troca de nome atômica para `despachos.jsonl`. Quem lê a pasta vê a versão anterior completa ou a versão nova completa, nunca um arquivo cortado pela metade.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Engolir erro durante a carga esconde carga parcial",
          text: "Colocar um `except Exception: pass` em volta da gravação faz o script sair com sucesso mesmo depois de o disco encher ou a conexão cair na metade do lote. Se a carga falhou, o pipeline deve interromper, desfazer a escrita parcial e sinalizar o erro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed02-falhas-origem-destino",
            title: "Diagnostique a etapa e o sintoma",
            level: "pratica",
            prompt:
              "Relacione cada incidente observado na Rota Verde Fluvial à categoria de falha correspondente.",
            pairs: [
              {
                left: "O painel das 7h mostrou metade do dia porque consultou a tabela no meio do INSERT",
                right: "Leitura durante escrita não atômica",
              },
              {
                left: "A última linha do CSV de Santarém parou no meio de uma palavra",
                right: "Arquivo truncado na transferência",
              },
              {
                left: "O campo de tonelagem passou a se chamar peso_bruto sem aviso",
                right: "Quebra de contrato na origem",
              },
              {
                left: "O processo caiu com erro de espaço após gravar 18 mil registros no banco final",
                right: "Carga parcial por recurso esgotado",
              },
            ],
            hints: [
              "Separe o que já chegou estragado da origem do que quebrou enquanto o seu processo escrevia no destino.",
              "Um painel vendo metade das linhas enquanto a gravação ainda roda é um problema de atomicidade na escrita.",
            ],
            explain:
              "Identificar se o sintoma nasceu na origem ou no destino define o remédio: falhas de origem pedem validação e quarentena; falhas de destino pedem transações, escrita temporária com troca atômica e monitoramento de recursos.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed02-achar-bug-destino",
            title: "Ache os dois defeitos na rotina de carga",
            level: "pratica",
            prompt:
              "A função abaixo grava os manifestos aprovados direto na tabela oficial `despachos_ouro`. Marque exatamente as duas linhas que permitem carga parcial visível aos leitores e ocultam falhas de gravação.",
            lang: "python",
            code: `def gravar_lote(conexao, manifestos):
    for item in manifestos:
        try:
            conexao.executar("INSERT INTO despachos_ouro VALUES (?, ?)", item)
            conexao.confirmar()
        except Exception:
            pass`,
            lines: [5, 7],
            hints: [
              "Se o `confirmar()` roda dentro do laço `for`, o que acontece se o processo cair na metade da lista?",
              "O que acontece na última linha quando o banco recusa um registro ou perde conexão?",
            ],
            explain:
              "Confirmar a transação dentro do laço (linha 5) expõe cada linha aos consumidores antes de o lote terminar e deixa metade gravada em caso de queda. O `pass` no `except` (linha 7) silencia qualquer falha de disco ou conexão.",
          },
        },
      ],
    },
    {
      id: "idempotencia-na-pratica",
      title: "Idempotência: rodar duas vezes dá o mesmo resultado",
      covers: ["ed-anatomia-de-um-pipeline--idempotencia-objetivo"],
      blocks: [
        {
          k: "texto",
          text: "Todo pipeline vai precisar rodar de novo para a mesma data: porque a origem corrigiu um arquivo atrasado, porque a rede caiu no meio ou porque uma regra de transformação foi ajustada. Um pipeline é idempotente quando executá-lo para a mesma data lógica (`2026-04-10`) uma, duas ou dez vezes produz exatamente o mesmo estado final no destino, sem duplicar linhas.",
        },
        {
          k: "comparacao",
          left: {
            title: "Apenas acrescentar (não idempotente)",
            verdict: "evite",
            code: {
              lang: "python",
              code: `def carregar_append(destino, novos):
    return destino + novos`,
            },
          },
          right: {
            title: "Substituir a partição da data (idempotente)",
            verdict: "prefira",
            code: {
              lang: "python",
              code: `def carregar_particao(destino, data_ref, novos):
    mantidos = [r for r in destino if r["data"] != data_ref]
    return mantidos + novos`,
            },
          },
        },
        {
          k: "texto",
          text: "Repare na diferença: na abordagem de substituir a partição, os registros de outras datas ficam intactos, enquanto a fatia de `data_ref` é removida e reescrita por completo com o lote novo. Se você precisar reprocessar o dia 10 três vezes seguidas, o destino continua com a mesma quantidade exata de linhas. Outro benefício prático é não modificar a estrutura recebida no local (efeito colateral): construir uma nova saída limpa facilita testar a função e evita que um erro no meio corrompa a lista que o chamador ainda guarda.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed02-prever-reexecucao",
            title: "Quantas linhas ficam após reexecutar?",
            level: "pratica",
            prompt:
              "Observe as duas funções abaixo rodando o mesmo lote de `2026-04-10` duas vezes seguidas. Qual saída exata o programa imprime?",
            lang: "python",
            code: `lote = [{"data": "2026-04-10", "id": "M-1"}, {"data": "2026-04-10", "id": "M-2"}]

def append_simples(dest, novos):
    return dest + novos

def substituir_dia(dest, data_ref, novos):
    return [r for r in dest if r["data"] != data_ref] + novos

a = append_simples([], lote)
a = append_simples(a, lote)

b = substituir_dia([], "2026-04-10", lote)
b = substituir_dia(b, "2026-04-10", lote)

print(f"append={len(a)} idempotente={len(b)}")`,
            accept: ["append=4 idempotente=2"],
            hints: [
              "Na primeira abordagem, cada chamada soma 2 registros aos que já estavam na lista.",
              "Na segunda abordagem, os registros de `2026-04-10` são filtrados antes de juntar o lote novo.",
            ],
            explain:
              "O `append_simples` dobrou o dia 10 de 2 para 4 linhas na segunda rodada. A substituição por partição manteve exatamente 2 linhas, independentemente de quantas reexecuções aconteçam.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed02-py-carga-idempotente",
            title: "Implemente a carga idempotente por data",
            level: "pratica",
            prompt:
              "Complete `carregar_dia(destino, data_ref, novos_registros)`.\n- `destino` é uma lista de dicionários que possuem a chave `data`.\n- Devolva uma nova lista contendo todos os registros de `destino` cuja `data` seja diferente de `data_ref`, seguidos pelos itens de `novos_registros`.\n- Não altere a lista `destino` recebida por parâmetro.",
            starter: `def carregar_dia(destino, data_ref, novos_registros):
    return destino + novos_registros
`,
            solution: `def carregar_dia(destino, data_ref, novos_registros):
    outros_dias = [r for r in destino if r.get("data") != data_ref]
    return outros_dias + list(novos_registros)
`,
            tests: [
              {
                name: "substitui apenas os registros da data informada e preserva outras datas",
                hint: "Filtre de `destino` quem tem `data != data_ref` antes de concatenar.",
                expr: `carregar_dia([{"data": "2026-04-09", "id": "M-1"}, {"data": "2026-04-10", "id": "M-2"}], "2026-04-10", [{"data": "2026-04-10", "id": "M-2-CORR"}])`,
                expect: `[{'data': '2026-04-09', 'id': 'M-1'}, {'data': '2026-04-10', 'id': 'M-2-CORR'}]`,
              },
              {
                name: "rodar duas vezes seguidas com o mesmo lote produz o mesmo resultado",
                hint: "Reexecutar sobre o resultado da primeira chamada não pode duplicar linhas.",
                expr: `(lambda l: carregar_dia(carregar_dia([], "2026-04-10", l), "2026-04-10", l))([{"data": "2026-04-10", "id": "M-5"}])`,
                expect: `[{'data': '2026-04-10', 'id': 'M-5'}]`,
              },
              {
                name: "lote vazio remove a partição antiga daquela data sem apagar outros dias",
                expr: `carregar_dia([{"data": "2026-04-09", "id": "M-1"}, {"data": "2026-04-10", "id": "M-2"}], "2026-04-10", [])`,
                expect: `[{'data': '2026-04-09', 'id': 'M-1'}]`,
              },
              {
                name: "não modifica a lista original passada em destino",
                hint: "Crie uma lista nova em vez de alterar `destino` no local.",
                expr: `(lambda orig: (carregar_dia(orig, "2026-04-10", [{"data": "2026-04-10", "id": "M-9"}]), orig)[1])([{"data": "2026-04-10", "id": "M-2"}])`,
                expect: `[{'data': '2026-04-10', 'id': 'M-2'}]`,
              },
            ],
            hints: [
              "Use uma compreensão de lista: `[r for r in destino if r.get('data') != data_ref]`.",
              "Some essa lista filtrada com `list(novos_registros)` para devolver uma lista nova.",
            ],
            explain:
              "Essa mesma lógica em memória vira `DELETE FROM tabela WHERE data = ?; INSERT ...` dentro de uma transação em SQL, ou substituição de partição em Parquet. O princípio é idêntico nos três ambientes.",
          },
        },
      ],
    },
    {
      id: "metadados-de-execucao",
      title: "Rastro mínimo de cada rodada",
      covers: ["ed-anatomia-de-um-pipeline--metadados-de-execucao"],
      blocks: [
        {
          k: "texto",
          text: "Quando alguém pergunta às 8h por que o peso de Santarém caiu ontem, você não deveria precisar abrir o código-fonte nem adivinhar o que ocorreu. Toda execução do pipeline deve gravar um registro enxuto de metadados com seis informações básicas: identificador único da rodada (`run_id`), data lógica processada (`data_logica`), origem lida, contagem de lidos, gravados e rejeitados, e duração total.",
        },
        {
          k: "texto",
          text: "A soma das contagens forma uma verificação rápida de integridade: `lidos` precisa ser igual a `gravados + rejeitados`. Se o pipeline leu 1.000 linhas, gravou 820 e registrou apenas 50 rejeitadas, 130 registros desapareceram em silêncio em alguma ramificação esquecida do código. Guardar também a `data_logica` separada do horário em que o script rodou permite distinguir uma carga normal de hoje de um reprocessamento retroativo de duas semanas atrás.",
        },
        {
          k: "tabela",
          caption: "Exemplo de rastro de execução gravado ao fim de uma rodada",
          head: ["Campo", "Exemplo", "Para que serve"],
          rows: [
            [
              "`run_id`",
              "`run-20260410-0400`",
              "Identifica exatamente qual tentativa gerou os dados",
            ],
            [
              "`data_logica`",
              "`2026-04-10`",
              "Data de negócio processada (independe do relógio atual)",
            ],
            [
              "`origem`",
              "`manifestos_prt_san.csv`",
              "Aponta qual arquivo ou tabela alimentou a rodada",
            ],
            [
              "`lidos / gravados / rejeitados`",
              "`1420 / 1365 / 55`",
              "Confere se nenhuma linha sumiu no caminho",
            ],
            [
              "`duracao_ms`",
              "`840`",
              "Ajuda a perceber lentidão crescente antes de estourar o SLA",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ed02-conta-reconciliacao-rodada",
            title: "Feche a conta da rodada",
            level: "aquecimento",
            prompt:
              "Na rodada `run-20260410-0400`, o pipeline leu 1.420 registros da origem, gravou 1.365 manifestos válidos no destino e descartou 18 duplicatas. Para que o total de lidos feche exatamente (`lidos = gravados + duplicatas + invalidos`), quantos registros falharam na validação de campos?",
            answer: 37,
            tolerance: 0,
            unit: "registros",
            hints: [
              "Some os 1.365 gravados com as 18 duplicatas para saber quantos já estão contabilizados.",
              "Subtraia 1.383 de 1.420.",
            ],
            explain:
              "Foram 37 registros inválidos (1.365 + 18 + 37 = 1.420). Conferir essa igualdade ao fim de cada rodada evita bugs silenciosos em que uma condição `if/elif` descarta linhas sem incrementar o contador de rejeitados.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed02-desafio-pipeline-completo",
    title: "Construa o pipeline completo da Rota Verde Fluvial",
    level: "desafio",
    prompt:
      'Implemente `rodar_pipeline(linhas, run_id, data_logica)` juntando limpeza, validação, deduplicação e metadados de execução.\n- Cada item em `linhas` é um dicionário com as chaves `manifesto_id`, `porto_id` e `peso_ton` (em toneladas).\n- Aceite apenas registros em que `manifesto_id` e `porto_id` são textos não vazios (após `.strip()`) e `peso_ton` é `int` ou `float` (nunca `bool`) estritamente maior que zero.\n- Remova espaços das pontas de `manifesto_id` e `porto_id`, e converta `peso_ton` para `peso_kg` inteiro usando `round(peso_ton * 1000)`.\n- Deduplique por `manifesto_id` já limpo, mantendo a primeira ocorrência válida e contando as repetições como rejeitadas.\n- Devolva um dicionário com duas chaves:\n  1. `dados`: lista de dicionários no formato `{"manifesto_id": ..., "porto_id": ..., "peso_kg": ..., "data_logica": data_logica}`.\n  2. `meta`: dicionário `{"run_id": run_id, "data_logica": data_logica, "lidos": ..., "gravados": ..., "rejeitados": ...}` onde `lidos == gravados + rejeitados`.',
    starter: `def rodar_pipeline(linhas, run_id, data_logica):
    dados = []
    meta = {
        "run_id": run_id,
        "data_logica": data_logica,
        "lidos": len(linhas),
        "gravados": 0,
        "rejeitados": 0,
    }
    return {"dados": dados, "meta": meta}
`,
    solution: `def rodar_pipeline(linhas, run_id, data_logica):
    dados = []
    vistos = set()
    rejeitados = 0
    for reg in linhas:
        raw_id = reg.get("manifesto_id")
        raw_porto = reg.get("porto_id")
        peso = reg.get("peso_ton")
        if not isinstance(raw_id, str) or not isinstance(raw_porto, str):
            rejeitados += 1
            continue
        mid = raw_id.strip()
        porto = raw_porto.strip()
        peso_ok = isinstance(peso, (int, float)) and not isinstance(peso, bool) and peso > 0
        if not mid or not porto or not peso_ok or mid in vistos:
            rejeitados += 1
            continue
        vistos.add(mid)
        dados.append(
            {
                "manifesto_id": mid,
                "porto_id": porto,
                "peso_kg": round(peso * 1000),
                "data_logica": data_logica,
            }
        )
    meta = {
        "run_id": run_id,
        "data_logica": data_logica,
        "lidos": len(linhas),
        "gravados": len(dados),
        "rejeitados": rejeitados,
    }
    return {"dados": dados, "meta": meta}
`,
    tests: [
      {
        name: "limpa textos, converte toneladas em quilos e preenche metadados",
        hint: "Aplique `.strip()` nos textos, multiplique `peso_ton` por 1000 com `round()` e inclua `data_logica` em cada item.",
        expr: `rodar_pipeline([{"manifesto_id": " M-10 ", "porto_id": " PRT-MAN ", "peso_ton": 1.25}, {"manifesto_id": "M-11", "porto_id": "PRT-SAN", "peso_ton": 2}], "run-1", "2026-04-10")`,
        expect: `{'dados': [{'manifesto_id': 'M-10', 'porto_id': 'PRT-MAN', 'peso_kg': 1250, 'data_logica': '2026-04-10'}, {'manifesto_id': 'M-11', 'porto_id': 'PRT-SAN', 'peso_kg': 2000, 'data_logica': '2026-04-10'}], 'meta': {'run_id': 'run-1', 'data_logica': '2026-04-10', 'lidos': 2, 'gravados': 2, 'rejeitados': 0}}`,
      },
      {
        name: "rejeita peso inválido (zero, negativo, texto, None, bool) e campos vazios",
        hint: "Em Python, `isinstance(True, int)` é verdadeiro; descarte `bool` explicitamente.",
        expr: `rodar_pipeline([{"manifesto_id": "M-1", "porto_id": "PRT-MAN", "peso_ton": 0}, {"manifesto_id": "M-2", "porto_id": "PRT-MAN", "peso_ton": -3}, {"manifesto_id": "M-3", "porto_id": "PRT-MAN", "peso_ton": "1.5"}, {"manifesto_id": "M-4", "porto_id": "PRT-MAN", "peso_ton": True}, {"manifesto_id": " ", "porto_id": "PRT-MAN", "peso_ton": 1.0}, {"manifesto_id": "M-5", "porto_id": "", "peso_ton": 1.0}, {"manifesto_id": "M-6", "porto_id": "PRT-BEL", "peso_ton": 0.5}], "run-2", "2026-04-11")`,
        expect: `{'dados': [{'manifesto_id': 'M-6', 'porto_id': 'PRT-BEL', 'peso_kg': 500, 'data_logica': '2026-04-11'}], 'meta': {'run_id': 'run-2', 'data_logica': '2026-04-11', 'lidos': 7, 'gravados': 1, 'rejeitados': 6}}`,
      },
      {
        name: "deduplica por manifesto_id limpo mantendo o primeiro válido e contando repetição",
        hint: "Normalize `manifesto_id` com `.strip()` antes de conferir se já está no conjunto de vistos.",
        expr: `rodar_pipeline([{"manifesto_id": "M-7", "porto_id": "PRT-MAN", "peso_ton": 1.0}, {"manifesto_id": " M-7 ", "porto_id": "PRT-MAN", "peso_ton": 3.0}], "run-3", "2026-04-12")`,
        expect: `{'dados': [{'manifesto_id': 'M-7', 'porto_id': 'PRT-MAN', 'peso_kg': 1000, 'data_logica': '2026-04-12'}], 'meta': {'run_id': 'run-3', 'data_logica': '2026-04-12', 'lidos': 2, 'gravados': 1, 'rejeitados': 1}}`,
      },
      {
        name: "lista vazia retorna dados vazios e contagens zeradas",
        expr: `rodar_pipeline([], "run-0", "2026-04-10")`,
        expect: `{'dados': [], 'meta': {'run_id': 'run-0', 'data_logica': '2026-04-10', 'lidos': 0, 'gravados': 0, 'rejeitados': 0}}`,
      },
      {
        name: "reexecutar com a mesma entrada produz exatamente a mesma saída",
        expr: `(lambda l: rodar_pipeline(l, "run-4", "2026-04-12") == rodar_pipeline(l, "run-4", "2026-04-12"))([{"manifesto_id": "M-8", "porto_id": "PRT-SAN", "peso_ton": 2.4}])`,
        expect: "True",
      },
    ],
    hints: [
      "Valide tipo e valor antes de transformar: `isinstance(peso, (int, float)) and not isinstance(peso, bool) and peso > 0`.",
      "Limpe `manifesto_id` com `.strip()` antes de checar duplicatas no conjunto `vistos`.",
      "Ao final, `gravados` é `len(dados)` e `lidos` é `len(linhas)`; garanta que toda linha não gravada incrementou `rejeitados`.",
    ],
    explain:
      "Você construiu a estrutura mínima de um pipeline de verdade: validação explícita de entrada, transformação determinística de unidade, deduplicação e trilha de auditoria que fecha `lidos == gravados + rejeitados`.",
  },
  recap: [
    "Divida o pipeline em cinco blocos: extração, pouso bruto, limpeza, validação e carga.",
    "Preserve o dado bruto imutável para reprocessar sem sobrecarregar a origem quando uma regra mudar.",
    "Use ETL quando precisar remover ou mascarar dados antes do pouso; use ELT quando o motor analítico transformar a partir do bruto.",
    "Proteja o destino contra carga parcial com transações ou escrita em arquivo temporário seguida de troca atômica.",
    "Projete cargas idempotentes por data lógica e grave metadados de execução com `lidos == gravados + rejeitados`.",
  ],
};
