import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-python-idempotencia-e-erros",
  opening:
    "Na terça-feira às 02:15, a carga diária de manifestos da Rota Verde Fluvial caiu na linha 4.200 porque o disco do banco encheu. A equipe liberou espaço e rodou o script de novo para o dia `2026-05-10`. O job terminou sem erro, mas o painel de faturamento acordou mostrando quase o dobro do frete real: as 4.200 linhas gravadas antes da queda continuavam lá e foram inseridas pela segunda vez.",
  goal: "No fim você escreve cargas idempotentes em Python e SQLite usando deletar-e-inserir transacional e `ON CONFLICT`, grava arquivos de forma atômica com `os.replace()`, registra auditoria em tabela e logs estruturados em JSON e devolve códigos de saída claros conforme o tipo de falha.",
  chapters: [
    {
      id: "idempotencia-na-pratica",
      title: "Idempotência: rodar de novo sem duplicar o resultado",
      covers: ["ed-python-idempotencia-e-erros--definicao-pratica"],
      blocks: [
        {
          k: "texto",
          text: "Em produção, todo pipeline vai rodar mais de uma vez para o mesmo período. Uma queda de rede interrompe a carga no meio, um porto reenvia o arquivo corrigido três horas depois ou o analista pede para reprocessar a semana passada após um ajuste de regra. Se o código apenas executa `INSERT` cegamente, cada reexecução multiplica contagens e somas sem emitir nenhum aviso de sintaxe.",
        },
        {
          k: "texto",
          text: "Uma operação é idempotente quando aplicá-la várias vezes sobre o mesmo estado produz exatamente o mesmo resultado de aplicá-la uma única vez: `f(f(estado)) == f(estado)`. No contexto de pipelines de dados, rodar a carga da data operacional `2026-05-10` uma, duas ou cinco vezes precisa deixar na tabela destino exatamente o mesmo conjunto de linhas e exatamente a mesma soma de frete.",
        },
        {
          k: "texto",
          text: "Repare que idempotência não significa proibir reexecução nem ignorar silenciosamente a segunda rodada. Se o arquivo de `2026-05-10` chegou com o peso de um manifesto corrigido, a segunda execução deve refletir o valor novo sem deixar a versão antiga para trás. A tabela precisa representar a verdade mais recente daquela fatia de dados, independentemente de quantas vezes o script foi acionado.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O que acontece quando uma carga ingênua roda duas vezes",
          code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute(
    "CREATE TABLE manifestos (id TEXT, data_op TEXT, valor REAL)"
)

lote = [
    ("M-101", "2026-05-10", 1200.0),
    ("M-102", "2026-05-10", 850.0),
]

for rodada in (1, 2):
    conn.executemany("INSERT INTO manifestos VALUES (?, ?, ?)", lote)
    conn.commit()
    qtd, total = conn.execute(
        "SELECT COUNT(*), SUM(valor) FROM manifestos"
    ).fetchone()
    print(f"rodada {rodada}: linhas={qtd}, total={total:.1f}")`,
          notes: [
            {
              from: 4,
              to: 6,
              text: "Sem chave primária nem limpeza prévia da data, o banco aceita linhas idênticas indefinidamente.",
            },
            {
              from: 13,
              to: 15,
              text: "Na segunda rodada, o mesmo lote entra inteiro de novo e dobra o faturamento do dia.",
            },
          ],
          output: `rodada 1: linhas=2, total=2050.0
rodada 2: linhas=4, total=4100.0`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed09-prever-duplicacao",
            title: "Quanto fica no banco após reprocessar sem idempotência?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O script abaixo insere o lote de `2026-05-10` duas vezes em uma tabela SQLite sem controle de duplicidade. Escreva exatamente a saída impressa, linha por linha.",
            code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE cargas (id TEXT, peso INTEGER)")
lote = [("C-1", 300), ("C-2", 450)]

for _ in range(2):
    conn.executemany("INSERT INTO cargas VALUES (?, ?)", lote)

qtd, total = conn.execute("SELECT COUNT(*), SUM(peso) FROM cargas").fetchone()
print(qtd)
print(total)`,
            accept: ["4\n1500"],
            hints: [
              "O laço roda duas vezes sobre a mesma lista de duas tuplas.",
              "A soma de uma rodada é `300 + 450 = 750`. Multiplique por dois.",
            ],
            explain:
              "Sem apagar a partição antes nem declarar chave única com `ON CONFLICT`, o segundo `executemany` grava as mesmas duas linhas novamente, levando a 4 linhas e 1500 kg no lugar de 2 linhas e 750 kg.",
          },
        },
      ],
    },
    {
      id: "delete-insert-em-transacao",
      title: "Deletar-e-inserir por partição dentro de uma transação",
      covers: ["ed-python-idempotencia-e-erros--delete-insert-transacional"],
      blocks: [
        {
          k: "texto",
          text: "Quando a origem entrega o retrato completo de uma fatia lógica, como todos os manifestos da data operacional `2026-05-10`, o padrão mais direto de idempotência é deletar-e-inserir por partição. Primeiro você remove apenas as linhas daquela data (`WHERE data_operacional = ?`); em seguida, insere o lote novo inteiro. As outras datas da tabela não são tocadas.",
        },
        {
          k: "texto",
          text: "O detalhe que separa um pipeline seguro de um desastre é colocar o `DELETE` e o `INSERT` dentro da mesma transação. Se você confirmar o `DELETE` com `commit()` antes de inserir e o `INSERT` falhar na linha 500 por erro de restrição ou queda de energia, a data `2026-05-10` fica vazia para todos os consumidores. Dentro de uma única transação, qualquer exceção aciona `ROLLBACK` e devolve a tabela ao estado anterior íntegro.",
        },
        {
          k: "diagrama",
          caption: "Fluxo atômico de deletar-e-inserir em uma única transação",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "begin", label: "BEGIN", hint: "abre transação" },
              { id: "del", label: "DELETE fatia", hint: "WHERE data_op = ?" },
              { id: "ins", label: "INSERT lote", hint: "novas linhas" },
              { id: "ok", label: "COMMIT", hint: "troca visível", accent: true },
              { id: "err", label: "ROLLBACK", hint: "falha desfaz tudo" },
            ],
            edges: [
              { from: "begin", to: "del" },
              { from: "del", to: "ins" },
              { from: "ins", to: "ok", label: "sem erro" },
              { from: "ins", to: "err", label: "exceção" },
            ],
          },
        },
        {
          k: "texto",
          text: "No módulo `sqlite3` do Python, usar `with conn:` abre o gerenciamento automático de transação: ao sair do bloco sem erro, o Python chama `conn.commit()`; se alguma exceção escapar do bloco, ele chama `conn.rollback()` automaticamente. Ainda assim, vale testar o caso de falha explícita para confirmar que os dados antigos sobrevivem intactos.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Cuidado com `isolation_level=None` e commits no meio",
          text: "Se a conexão foi aberta com `isolation_level=None` (modo autocommit), cada comando `DELETE` ou `INSERT` é confirmado imediatamente, a menos que você execute `BEGIN` de forma explícita. Nunca chame `conn.commit()` entre o `DELETE` e o `INSERT`, pois isso quebra a atomicidade da troca.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed09-codigo-delete-insert",
            title: "Carregue uma data em transação atômica",
            level: "pratica",
            prompt:
              "Complete `carregar_particao(conn, data_op, registros)` para substituir os manifestos de `data_op` na tabela `manifestos (manifesto_id TEXT PRIMARY KEY, data_op TEXT NOT NULL, peso_kg INTEGER NOT NULL CHECK (peso_kg > 0))`:\n- Remova apenas as linhas da `data_op` recebida e insira todos os itens de `registros` (lista de tuplas `(manifesto_id, peso_kg)`).\n- Execute `DELETE` e `INSERT` na mesma transação: se um registro violar a restrição `CHECK` ou duplicar `manifesto_id`, faça `ROLLBACK` e relance a exceção, deixando os dados anteriores intactos.\n- Em sucesso, confirme a transação e devolva a quantidade de linhas inseridas.",
            setup: `import sqlite3

def criar_banco():
    conn = sqlite3.connect(":memory:")
    conn.execute(
        """
        CREATE TABLE manifestos (
            manifesto_id TEXT PRIMARY KEY,
            data_op TEXT NOT NULL,
            peso_kg INTEGER NOT NULL CHECK (peso_kg > 0)
        )
        """
    )
    return conn

def testar_falha_no_meio(fn):
    c = criar_banco()
    fn(c, "2026-05-10", [("M-10", 400)])
    falhou = False
    try:
        fn(c, "2026-05-10", [("M-11", 150), ("M-12", -5)])
    except Exception:
        falhou = True
    linhas = c.execute("SELECT manifesto_id, peso_kg FROM manifestos ORDER BY manifesto_id").fetchall()
    return (falhou, linhas, c.in_transaction)`,
            starter: `def carregar_particao(conn, data_op, registros):
    conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
    conn.commit()
    for mid, peso in registros:
        conn.execute(
            "INSERT INTO manifestos (manifesto_id, data_op, peso_kg) VALUES (?, ?, ?)",
            (mid, data_op, peso),
        )
    conn.commit()
    return len(registros)
`,
            solution: `def carregar_particao(conn, data_op, registros):
    with conn:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.executemany(
            "INSERT INTO manifestos (manifesto_id, data_op, peso_kg) VALUES (?, ?, ?)",
            [(mid, data_op, peso) for mid, peso in registros],
        )
    return len(registros)
`,
            tests: [
              {
                name: "reprocessar a mesma data substitui sem duplicar, preserva outras datas e confirma a transação",
                hint: "O `DELETE` deve filtrar apenas `WHERE data_op = ?` e confirmar ao final.",
                expr: `(lambda c: (carregar_particao(c, "2026-05-09", [("M-01", 100)]), carregar_particao(c, "2026-05-10", [("M-02", 200), ("M-03", 300)]), carregar_particao(c, "2026-05-10", [("M-02", 250)]), (not c.in_transaction, c.execute("SELECT manifesto_id, data_op, peso_kg FROM manifestos ORDER BY manifesto_id").fetchall()))[-1])(criar_banco())`,
                expect: "(True, [('M-01', '2026-05-09', 100), ('M-02', '2026-05-10', 250)])",
              },
              {
                name: "falha no meio da inserção aciona ROLLBACK, preserva M-10 e relança o erro",
                hint: "Remova qualquer `commit()` intermediário e use `with conn:` ou `try/except` com `rollback()`.",
                expr: "testar_falha_no_meio(carregar_particao)",
                expect: "(True, [('M-10', 400)], False)",
              },
              {
                name: "lote vazio limpa a data e devolve 0",
                expr: `(lambda c: (carregar_particao(c, "2026-05-10", [("M-10", 400)]), carregar_particao(c, "2026-05-10", []), c.execute("SELECT COUNT(*) FROM manifestos").fetchone()[0]))(criar_banco())[1:]`,
                expect: "(0, 0)",
              },
            ],
            hints: [
              "O erro no código inicial é o `conn.commit()` logo após o `DELETE`.",
              "Envolva `DELETE` e `INSERT` num único bloco `with conn:` sem chamar `commit()` dentro dele.",
            ],
            explain:
              "Com `with conn:`, o SQLite mantém o `DELETE` e todas as inserções na mesma transação. Quando `('M-12', -5)` dispara `IntegrityError`, o gerenciador de contexto executa `ROLLBACK` automaticamente, restaurando `M-10` e repassando a exceção para quem chamou.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed09-achar-transacao-partida",
            title: "Ache as duas falhas de transação",
            level: "pratica",
            lang: "python",
            prompt:
              "Marque exatamente as duas linhas que comprometem a atomicidade ou escondem a falha nesta função de carga.",
            code: `def substituir_dia(conn, data_op, linhas):
    try:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.commit()
        conn.executemany("INSERT INTO manifestos VALUES (?, ?, ?)", linhas)
        conn.commit()
    except Exception:
        pass`,
            lines: [4, 8],
            hints: [
              "Uma linha confirma a remoção antes de saber se a inserção vai dar certo.",
              "A outra linha silencia qualquer exceção sem desfazer nada nem avisar o chamador.",
            ],
            explain:
              "A linha 4 confirma o `DELETE` em separado, deixando a tabela vazia se a linha 5 falhar. A linha 8 engole a exceção sem fazer `rollback()` nem relançar o erro, fazendo o orquestrador achar que a carga teve sucesso.",
          },
        },
      ],
    },
    {
      id: "upsert-on-conflict",
      title: "Upsert com ON CONFLICT e quando preferir deletar-e-inserir",
      covers: ["ed-python-idempotencia-e-erros--upsert-on-conflict"],
      blocks: [
        {
          k: "texto",
          text: "Nem toda origem envia o arquivo inteiro do dia. Quando um sistema de despacho manda apenas as atualizações esparsas de alguns manifestos ao longo da hora, apagar a partição inteira destruiria os registros que não vieram naquele pacote. Nesses casos, usa-se o padrão upsert (junção de `UPDATE` com `INSERT`): se a chave ainda não existe, insere; se já existe, atualiza as colunas alteradas.",
        },
        {
          k: "texto",
          text: "Tanto no SQLite (desde a versão 3.24) quanto no PostgreSQL, o upsert usa a cláusula `INSERT INTO ... ON CONFLICT(chave) DO UPDATE SET ...`. Dentro do `DO UPDATE`, o qualificador especial `excluded` representa os valores da linha que você acabou de tentar inserir. Assim, `peso_kg = excluded.peso_kg` sobrescreve o valor antigo pelo novo sem precisar de duas consultas separadas.",
        },
        {
          k: "comparacao",
          left: {
            title: "Deletar-e-inserir por partição",
            verdict: "neutro",
            text: "Ideal quando a origem reenvia o retrato completo de uma fatia fechada (como um dia inteiro). Remove automaticamente registros que foram cancelados e sumiram do arquivo novo.",
          },
          right: {
            title: "Upsert (ON CONFLICT)",
            verdict: "neutro",
            text: "Ideal para atualizações pontuais ou incrementais por chave. Mantém intactas as linhas que não vieram no lote atual, mas nunca apaga um registro que deixou de existir na origem.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Registro fantasma com upsert em arquivo diário completo",
          text: "Se um porto reenvia o arquivo fechado do dia 10 retirando um despacho cancelado, rodar apenas `ON CONFLICT DO UPDATE` atualiza os existentes e insere novos, mas deixa o despacho cancelado vivo para sempre na tabela destino. Antes de escolher a estratégia, pergunte se a ausência de uma chave no arquivo significa 'não mudou' ou 'foi removido'.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed09-quiz-delete-vs-upsert",
            title: "Qual estratégia remove o despacho cancelado?",
            level: "pratica",
            prompt:
              "Todo fim de tarde o porto `PRT-MAN` envia o CSV completo de todos os manifestos válidos daquele dia. Hoje o porto reenviou o arquivo de `2026-05-10` sem o manifesto `M-404`, que foi cancelado. Qual estratégia garante que `M-404` desapareça da tabela destino?",
            options: [
              {
                text: "Deletar-e-inserir a fatia `2026-05-10` na mesma transação",
                correct: true,
                feedback:
                  "Como o arquivo traz o retrato completo do dia, remover a partição `2026-05-10` e reinserir o arquivo novo na mesma transação elimina `M-404` automaticamente.",
              },
              {
                text: "Rodar `INSERT ... ON CONFLICT(id) DO UPDATE` sobre o arquivo",
                correct: false,
                feedback:
                  "`ON CONFLICT` só atua sobre as chaves presentes no arquivo novo. Como `M-404` não veio no arquivo, ele continuaria na tabela como um registro fantasma.",
              },
              {
                text: "Rodar `INSERT OR IGNORE` para pular os manifestos já existentes",
                correct: false,
                feedback:
                  "Além de manter `M-404` na tabela, `INSERT OR IGNORE` descartaria também qualquer correção de peso ou frete nos manifestos que já existiam.",
              },
              {
                text: "Executar `DELETE` global da tabela inteira antes de inserir o dia",
                correct: false,
                feedback:
                  "Apagar a tabela inteira sem `WHERE data_operacional = ?` destruiria todos os outros dias do histórico que não estão no arquivo de hoje.",
              },
            ],
            hints: [
              "O que `ON CONFLICT` faz com uma linha que não aparece no novo `INSERT`?",
              "Pense no escopo exato da fatia que o porto reenviou.",
            ],
            explain:
              "O arquivo é um retrato completo da data `2026-05-10`, não um pacote incremental. Deletar apenas aquela data e reinserir o lote na mesma transação remove cancelados, atualiza corrigidos e preserva todos os outros dias.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed09-codigo-upsert",
            title: "Aplique atualizações esparsas com ON CONFLICT",
            level: "pratica",
            prompt:
              "Complete `aplicar_upsert(conn, registros)` para gravar atualizações parciais na tabela `tarifas (rota TEXT PRIMARY KEY, valor REAL NOT NULL, atualizado_em TEXT NOT NULL)`:\n- Cada item de `registros` é uma tupla `(rota, valor, atualizado_em)`.\n- Se `rota` ainda não existir, insira a linha; se já existir, atualize `valor` e `atualizado_em` usando `ON CONFLICT(rota) DO UPDATE SET ...`.\n- Execute tudo em uma transação e devolva o total de linhas atualmente na tabela `tarifas`.",
            setup: `import sqlite3

def criar_tarifas():
    conn = sqlite3.connect(":memory:")
    conn.execute(
        "CREATE TABLE tarifas (rota TEXT PRIMARY KEY, valor REAL NOT NULL, atualizado_em TEXT NOT NULL)"
    )
    return conn`,
            starter: `def aplicar_upsert(conn, registros):
    with conn:
        conn.executemany(
            "INSERT OR IGNORE INTO tarifas (rota, valor, atualizado_em) VALUES (?, ?, ?)",
            registros,
        )
    return conn.execute("SELECT COUNT(*) FROM tarifas").fetchone()[0]
`,
            solution: `def aplicar_upsert(conn, registros):
    with conn:
        conn.executemany(
            """
            INSERT INTO tarifas (rota, valor, atualizado_em)
            VALUES (?, ?, ?)
            ON CONFLICT(rota) DO UPDATE SET
                valor = excluded.valor,
                atualizado_em = excluded.atualizado_em
            """,
            registros,
        )
    return conn.execute("SELECT COUNT(*) FROM tarifas").fetchone()[0]
`,
            tests: [
              {
                name: "insere novas rotas e atualiza rota existente sem duplicar",
                hint: "Use `ON CONFLICT(rota) DO UPDATE SET` com `excluded.valor` e `excluded.atualizado_em`.",
                expr: `(lambda c: (aplicar_upsert(c, [("MAN-SAN", 150.0, "2026-05-10"), ("MAN-BEL", 280.0, "2026-05-10")]), aplicar_upsert(c, [("MAN-SAN", 165.5, "2026-05-11"), ("SAN-BEL", 190.0, "2026-05-11")]), c.execute("SELECT rota, valor, atualizado_em FROM tarifas ORDER BY rota").fetchall()))(criar_tarifas())`,
                expect:
                  "(2, 3, [('MAN-BEL', 280.0, '2026-05-10'), ('MAN-SAN', 165.5, '2026-05-11'), ('SAN-BEL', 190.0, '2026-05-11')])",
              },
              {
                name: "reexecutar exatamente o mesmo lote mantém os valores e a contagem",
                expr: `(lambda c: (aplicar_upsert(c, [("MAN-SAN", 150.0, "2026-05-10")]), aplicar_upsert(c, [("MAN-SAN", 150.0, "2026-05-10")]), c.execute("SELECT rota, valor, atualizado_em FROM tarifas").fetchall()))(criar_tarifas())`,
                expect: "(1, 1, [('MAN-SAN', 150.0, '2026-05-10')])",
              },
              {
                name: "lote vazio preserva o que já estava gravado",
                expr: `(lambda c: (aplicar_upsert(c, [("MAN-BEL", 280.0, "2026-05-10")]), aplicar_upsert(c, []))) (criar_tarifas())`,
                expect: "(1, 1)",
              },
            ],
            hints: [
              "`INSERT OR IGNORE` pula a atualização quando a rota já existe.",
              "Troque por `ON CONFLICT(rota) DO UPDATE SET valor = excluded.valor, atualizado_em = excluded.atualizado_em`.",
            ],
            explain:
              "Com `ON CONFLICT(rota) DO UPDATE`, o banco preserva `MAN-BEL` (que não veio no segundo pacote), atualiza `MAN-SAN` com o preço novo e insere `SAN-BEL`, tudo de forma idempotente em uma única instrução SQL.",
          },
        },
      ],
    },
    {
      id: "escrita-atomica-em-disco",
      title: "Escrita atômica em arquivos locais com os.replace()",
      covers: ["ed-python-idempotencia-e-erros--escrita-atomica-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "Bancos relacionais oferecem transações, mas muitos pipelines gravam arquivos intermediários em disco (CSV, JSONL ou Parquet) para que outra etapa leia logo em seguida. Se você abre `despachos_2026-05-10.jsonl` diretamente com `open(destino, 'w')` e o processo morre na metade, sobra um arquivo truncado no diretório. Pior: um leitor que vigia a pasta pode começar a ler o arquivo enquanto ele ainda está sendo escrito.",
        },
        {
          k: "texto",
          text: "A solução padrão em sistemas POSIX e no Python é a escrita atômica por troca de nome. Você grava todo o conteúdo em um arquivo temporário criado no mesmo diretório do destino, força o esvaziamento dos buffers com `flush()` e `os.fsync()` quando precisa de durabilidade em disco, fecha o arquivo e só no fim chama `os.replace(caminho_temp, caminho_destino)`.",
        },
        {
          k: "texto",
          text: "Criar o temporário no mesmo diretório é obrigatório porque `os.replace()` só é atômico quando origem e destino ficam no mesmo sistema de arquivos (mesmo ponto de montagem). Se o temporário ficar em `/tmp` e o destino em `/dados`, o sistema operacional recusa a troca direta com erro `EXDEV` (cross-device link). Além disso, ao contrário de `os.rename()` no Windows, `os.replace()` sobrescreve o destino existente de forma consistente em Linux, macOS e Windows.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Padrão de escrita atômica no mesmo diretório",
          code: `import os
from pathlib import Path

def gravar_atomico(destino: Path, linhas: list[str]) -> None:
    temporario = destino.with_suffix(destino.suffix + ".tmp")
    with temporario.open("w", encoding="utf-8") as arq:
        for linha in linhas:
            arq.write(linha + "\\n")
        arq.flush()
        os.fsync(arq.fileno())
    os.replace(temporario, destino)`,
          notes: [
            {
              from: 5,
              text: "O arquivo `.tmp` nasce na mesma pasta de `destino`, garantindo o mesmo sistema de arquivos.",
            },
            {
              from: 9,
              to: 10,
              text: "`flush()` tira os dados da memória do Python; `fsync()` pede ao sistema operacional para gravar no disco antes da troca.",
            },
            {
              from: 11,
              text: "`os.replace()` publica o arquivo inteiro de uma só vez. Quem lê a pasta vê a versão anterior completa ou a nova completa.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed09-ordenar-escrita-atomica",
            title: "Ordene os passos da escrita atômica em disco",
            level: "aquecimento",
            prompt:
              "Coloque na ordem correta as etapas para publicar um arquivo `saida.jsonl` sem expor conteúdo pela metade para outro processo.",
            items: [
              "Criar um arquivo temporário `.tmp` no mesmo diretório do arquivo final",
              "Escrever todos os registros no arquivo temporário",
              "Executar `flush()` e fechar o arquivo temporário com `with`",
              "Chamar `os.replace(temporario, destino)` para trocar o nome de forma atômica",
            ],
            hints: [
              "O arquivo final só deve receber o novo conteúdo quando a escrita já tiver acabado.",
              "Antes de trocar o nome, é preciso garantir que o buffer foi gravado e fechado.",
            ],
            explain:
              "Seguir essa sequência garante que uma falha durante a escrita deixe apenas o `.tmp` incompleto, preservando o `destino` anterior intacto até o instante exato do `os.replace()`.",
          },
        },
      ],
    },
    {
      id: "logs-json-e-auditoria",
      title: "Logs estruturados em JSON e tabela de auditoria de execuções",
      covers: [
        "ed-python-idempotencia-e-erros--logs-estruturados-json",
        "ed-python-idempotencia-e-erros--tabela-auditoria-execucoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um `print('terminou tudo certo!')` ajuda no terminal durante o desenvolvimento, mas vira ruído quando o pipeline roda de madrugada em produção. Em engenharia de dados, logs precisam ser lidos tanto por pessoas quanto por ferramentas de busca e alerta. Gravar uma linha JSON por evento com o módulo `logging` resolve os dois lados: cada linha traz chaves fixas como `run_id`, `data_lote`, `etapa`, `lidos`, `gravados`, `rejeitados` e `duracao_ms`.",
        },
        {
          k: "texto",
          text: "Repare no que nunca entra em um log: credenciais, chaves de acesso ou dados pessoais. O log registra métricas operacionais e códigos sintéticos (`PRT-MAN`, `run_id`) que permitem cruzar um alerta com o lote exato sem vazar informação sensível.",
        },
        {
          k: "texto",
          text: "Além do fluxo de logs em texto, pipelines maduros gravam o resumo de cada execução em uma tabela de controle no próprio banco, geralmente chamada `pipeline_runs`. Nela ficam registrados `run_id`, `data_operacional`, `inicio_utc`, `fim_utc`, `status` (`ok` ou `falha`), `lidos`, `gravados`, `rejeitados` e o hash SHA-256 do arquivo processado. Assim, quando alguém pergunta 'qual arquivo gerou os números do dia 10 e a que horas ele entrou?', a resposta sai de uma consulta SQL em segundos.",
        },
        {
          k: "tabela",
          caption: "Colunas essenciais da tabela de auditoria `pipeline_runs`",
          head: ["Coluna", "Tipo", "Para que serve"],
          rows: [
            ["`run_id`", "TEXT (PK)", "Identifica unicamente cada rodada do pipeline"],
            ["`data_operacional`", "TEXT", "Fatia lógica processada (ex.: `2026-05-10`)"],
            ["`status`", "TEXT", "Resultado final da rodada (`ok` ou `falha`)"],
            [
              "`lidos`, `gravados`, `rejeitados`",
              "INTEGER",
              "Contagens para detectar quedas bruscas de volume",
            ],
            [
              "`arquivo_sha256`",
              "TEXT",
              "Prova qual versão exata do arquivo entrou naquela rodada",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed09-lacunas-log-json",
            title: "Monte o evento de log estruturado em JSON",
            level: "pratica",
            lang: "python",
            prompt:
              "Complete o trecho que mede a duração em milissegundos e serializa o evento de log em uma linha JSON preservando acentos.",
            template: `import json
import logging
import time

inicio = time.{{1}}()
# ... processamento do lote ...
duracao_ms = round((time.perf_counter() - inicio) * 1000)
evento = {
    "run_id": "run-20260510-01",
    "etapa": "carga",
    "lidos": 120,
    "gravados": 118,
    "rejeitados": 2,
    "duracao_ms": duracao_ms,
}
logging.info(json.{{2}}(evento, ensure_ascii={{3}}))`,
            blanks: [{ accept: ["perf_counter"] }, { accept: ["dumps"] }, { accept: ["False"] }],
            hints: [
              "Para medir tempo decorrido sem sofrer salto de relógio, use a função monotônica de `time` que já aparece na linha 7.",
              "`json.dumps` converte dicionário para string JSON; `ensure_ascii=False` mantém acentos legíveis.",
            ],
            explain:
              "`time.perf_counter()` mede intervalos de tempo com alta precisão, e `json.dumps(..., ensure_ascii=False)` gera uma linha JSON limpa que tanto humanos quanto coletores de log conseguem filtrar por chave.",
          },
        },
      ],
    },
    {
      id: "erros-e-codigos-de-saida",
      title: "Falhas transitórias vs permanentes e códigos de saída",
      covers: [
        "ed-python-idempotencia-e-erros--erros-transitorios-vs-permanentes",
        "ed-python-idempotencia-e-erros--codigos-de-saida-cli",
      ],
      blocks: [
        {
          k: "texto",
          text: "Tratar toda exceção do mesmo jeito gera dois problemas opostos: desistir cedo demais diante de um soluço de rede ou insistir por minutos em um erro que nunca vai se resolver sozinho. Vale separar as falhas em dois grupos claros.",
        },
        {
          k: "lista",
          items: [
            "Falhas transitórias: banco temporariamente ocupado (`database is locked` no SQLite), timeout de rede ou limite de taxa de API. Faz sentido tentar de novo com limite pequeno de tentativas e espera crescente entre elas.",
            "Falhas permanentes: coluna obrigatória removida da origem, erro de permissão de escrita ou taxa de rejeição acima do limiar configurado. Tentar cinco vezes só atrasa o alerta; o script deve falhar rápido com mensagem clara.",
          ],
        },
        {
          k: "texto",
          text: "Por fim, um script de pipeline raramente é lido por alguém olhando o terminal ao vivo. Quem chama o script é um agendador, um contêiner ou um orquestrador, e eles decidem se a tarefa passou olhando o código de saída do processo (exit code). Em sistemas Unix e Windows, `0` significa sucesso e qualquer inteiro diferente de zero (`1`, `2`...) sinaliza falha. Se o seu script captura uma exceção, imprime 'ERRO!' na tela e termina normalmente sem chamar `sys.exit(1)` nem relançar o erro, o processo devolve `0` e o orquestrador marca a rodada como verde.",
        },
        {
          k: "pense",
          question:
            "O script da Rota Verde Fluvial detectou que 45% das linhas de hoje vieram sem `porto_origem`, acima do limite de 5%. Ele gravou o erro no log JSON e chegou ao fim da função `main()` sem chamar `sys.exit(2)`. O que o agendador vai fazer?",
          answer:
            "O agendador vai receber código de saída `0`, considerar a carga bem-sucedida e disparar as etapas seguintes sobre uma tabela desatualizada, sem enviar nenhum alerta para a equipe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed09-associar-falhas",
            title: "Ligue cada incidente à reação adequada",
            level: "aquecimento",
            prompt:
              "Associe cada situação operacional da Rota Verde Fluvial à conduta mais segura no pipeline.",
            pairs: [
              {
                left: "SQLite responde `database is locked` durante pico momentâneo",
                right: "Retentar com limite e espera curta",
              },
              {
                left: "Coluna `peso_kg` sumiu do CSV enviado pelo porto",
                right: "Abortar rápido e sair com código diferente de zero",
              },
              {
                left: "Inserção falha na linha 300 após o `DELETE` da data",
                right: "Executar `ROLLBACK` para manter o estado anterior",
              },
              {
                left: "Processo leitor vigia pasta onde JSONL é gerado",
                right: "Gravar em `.tmp` na mesma pasta e trocar com `os.replace()`",
              },
            ],
            hints: [
              "Bloqueio temporário costuma passar em segundos; esquema quebrado não se conserta sozinho.",
              "Troca de nome na mesma pasta protege leitores concorrentes de arquivos truncados.",
            ],
            explain:
              "Cada classe de falha pede uma resposta diferente: retentativa controlada só ajuda em erros transitórios, enquanto erros permanentes e violações de contrato exigem falha rápida com código de saída diferente de zero.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed09-desafio-carga-idempotente",
    title: "Carga diária idempotente com quarentena, auditoria e log JSON",
    level: "desafio",
    prompt:
      "Complete `executar_carga_diaria(conn, run_id, data_op, registros)` usando a conexão SQLite já inicializada com as tabelas `manifestos (manifesto_id TEXT PRIMARY KEY, data_op TEXT NOT NULL, peso_kg INTEGER NOT NULL, valor_frete REAL NOT NULL)` e `pipeline_runs (run_id TEXT PRIMARY KEY, data_op TEXT NOT NULL, status TEXT NOT NULL, lidos INTEGER NOT NULL, gravados INTEGER NOT NULL, rejeitados INTEGER NOT NULL)`:\n- Cada item de `registros` é um dicionário com chaves `manifesto_id`, `peso_kg` e `valor_frete`.\n- Um registro é válido se `manifesto_id` for string não vazia (após `strip()`), `peso_kg > 0` e `valor_frete >= 0`. Caso contrário, conta em `rejeitados`.\n- Se `lidos > 0` e `rejeitados / lidos > 0.2` (mais de 20% rejeitados), não altere `manifestos`, grave `status = 'falha'` com `gravados = 0` em `pipeline_runs` e devolva `exit_code = 2`.\n- Caso contrário, em uma única transação substitua apenas a `data_op` em `manifestos` pelos registros válidos, grave `status = 'ok'` em `pipeline_runs` e devolva `exit_code = 0`.\n- Retorne um dicionário com chaves `exit_code`, `lidos`, `gravados`, `rejeitados` e `log` (string JSON válida contendo `run_id`, `data_lote`, `lidos`, `gravados` e `rejeitados`).",
    setup: `import json
import sqlite3

def criar_ambiente():
    conn = sqlite3.connect(":memory:")
    conn.execute(
        """
        CREATE TABLE manifestos (
            manifesto_id TEXT PRIMARY KEY,
            data_op TEXT NOT NULL,
            peso_kg INTEGER NOT NULL,
            valor_frete REAL NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE pipeline_runs (
            run_id TEXT PRIMARY KEY,
            data_op TEXT NOT NULL,
            status TEXT NOT NULL,
            lidos INTEGER NOT NULL,
            gravados INTEGER NOT NULL,
            rejeitados INTEGER NOT NULL
        )
        """
    )
    return conn`,
    starter: `import json

def executar_carga_diaria(conn, run_id, data_op, registros):
    lidos = len(registros)
    for r in registros:
        conn.execute(
            "INSERT INTO manifestos VALUES (?, ?, ?, ?)",
            (r["manifesto_id"], data_op, r["peso_kg"], r["valor_frete"]),
        )
    conn.commit()
    evento = {"run_id": run_id, "data_lote": data_op, "lidos": lidos, "gravados": lidos, "rejeitados": 0}
    return {"exit_code": 0, "lidos": lidos, "gravados": lidos, "rejeitados": 0, "log": json.dumps(evento)}
`,
    solution: `import json

def executar_carga_diaria(conn, run_id, data_op, registros):
    lidos = len(registros)
    validos = []
    rejeitados = 0
    for r in registros:
        mid = r.get("manifesto_id")
        peso = r.get("peso_kg")
        frete = r.get("valor_frete")
        if (
            isinstance(mid, str)
            and mid.strip() != ""
            and isinstance(peso, (int, float))
            and peso > 0
            and isinstance(frete, (int, float))
            and frete >= 0
        ):
            validos.append((mid.strip(), data_op, int(peso), float(frete)))
        else:
            rejeitados += 1

    if lidos > 0 and (rejeitados / lidos) > 0.2:
        with conn:
            conn.execute(
                "INSERT INTO pipeline_runs VALUES (?, ?, ?, ?, ?, ?)",
                (run_id, data_op, "falha", lidos, 0, rejeitados),
            )
        evento = {
            "run_id": run_id,
            "data_lote": data_op,
            "lidos": lidos,
            "gravados": 0,
            "rejeitados": rejeitados,
        }
        return {
            "exit_code": 2,
            "lidos": lidos,
            "gravados": 0,
            "rejeitados": rejeitados,
            "log": json.dumps(evento, ensure_ascii=False),
        }

    with conn:
        conn.execute("DELETE FROM manifestos WHERE data_op = ?", (data_op,))
        conn.executemany(
            "INSERT INTO manifestos (manifesto_id, data_op, peso_kg, valor_frete) VALUES (?, ?, ?, ?)",
            validos,
        )
        conn.execute(
            "INSERT INTO pipeline_runs VALUES (?, ?, ?, ?, ?, ?)",
            (run_id, data_op, "ok", lidos, len(validos), rejeitados),
        )

    evento = {
        "run_id": run_id,
        "data_lote": data_op,
        "lidos": lidos,
        "gravados": len(validos),
        "rejeitados": rejeitados,
    }
    return {
        "exit_code": 0,
        "lidos": lidos,
        "gravados": len(validos),
        "rejeitados": rejeitados,
        "log": json.dumps(evento, ensure_ascii=False),
    }
`,
    tests: [
      {
        name: "carrega válidos dentro do limiar, registra pipeline_runs e devolve log JSON",
        hint: "Confira a validação de `peso_kg > 0`, `valor_frete >= 0` e os campos exigidos no JSON de `log`.",
        expr: `(lambda c: (lambda r: (r["exit_code"], r["lidos"], r["gravados"], r["rejeitados"], json.loads(r["log"])["run_id"], json.loads(r["log"])["data_lote"], json.loads(r["log"])["gravados"], c.execute("SELECT status, lidos, gravados, rejeitados FROM pipeline_runs WHERE run_id = 'r1'").fetchone()))(executar_carga_diaria(c, "r1", "2026-05-10", [{"manifesto_id": "M-1", "peso_kg": 100, "valor_frete": 50.0}, {"manifesto_id": "M-2", "peso_kg": 200, "valor_frete": 0.0}, {"manifesto_id": "M-3", "peso_kg": 300, "valor_frete": 90.0}, {"manifesto_id": "M-4", "peso_kg": 150, "valor_frete": 40.0}, {"manifesto_id": "M-5", "peso_kg": -10, "valor_frete": 20.0}])))(criar_ambiente())`,
        expect: "(0, 5, 4, 1, 'r1', '2026-05-10', 4, ('ok', 5, 4, 1))",
      },
      {
        name: "reexecutar a mesma data é idempotente, remove cancelados e preserva outras datas",
        hint: "Delete apenas `WHERE data_op = ?` antes de inserir os válidos.",
        expr: `(lambda c: (executar_carga_diaria(c, "r0", "2026-05-09", [{"manifesto_id": "M-0", "peso_kg": 50, "valor_frete": 10.0}]), executar_carga_diaria(c, "r1", "2026-05-10", [{"manifesto_id": "M-1", "peso_kg": 100, "valor_frete": 50.0}, {"manifesto_id": "M-2", "peso_kg": 200, "valor_frete": 80.0}]), executar_carga_diaria(c, "r2", "2026-05-10", [{"manifesto_id": "M-1", "peso_kg": 120, "valor_frete": 55.0}]), c.execute("SELECT manifesto_id, data_op, peso_kg, valor_frete FROM manifestos ORDER BY manifesto_id").fetchall())[-1])(criar_ambiente())`,
        expect: "[('M-0', '2026-05-09', 50, 10.0), ('M-1', '2026-05-10', 120, 55.0)]",
      },
      {
        name: "mais de 20% rejeitados aborta sem mexer em manifestos e grava status falha",
        hint: "Verifique `(rejeitados / lidos) > 0.2` antes de apagar `manifestos`. 20% exato (1 de 5) ainda passa; 2 de 5 falha.",
        expr: `(lambda c: (executar_carga_diaria(c, "r1", "2026-05-10", [{"manifesto_id": "M-1", "peso_kg": 100, "valor_frete": 50.0}]), (lambda r: (r["exit_code"], r["gravados"], r["rejeitados"], c.execute("SELECT manifesto_id, peso_kg FROM manifestos").fetchall(), c.execute("SELECT status, gravados, rejeitados FROM pipeline_runs WHERE run_id = 'r2'").fetchone()))(executar_carga_diaria(c, "r2", "2026-05-10", [{"manifesto_id": "M-2", "peso_kg": 100, "valor_frete": 10.0}, {"manifesto_id": "", "peso_kg": 100, "valor_frete": 10.0}, {"manifesto_id": "M-3", "peso_kg": 0, "valor_frete": -1.0}])))[-1])(criar_ambiente())`,
        expect: "(2, 0, 2, [('M-1', 100)], ('falha', 0, 2))",
      },
      {
        name: "lote vazio limpa a data sem divisão por zero e devolve exit_code 0",
        hint: "Só calcule `rejeitados / lidos` quando `lidos > 0`.",
        expr: `(lambda c: (executar_carga_diaria(c, "r1", "2026-05-10", [{"manifesto_id": "M-1", "peso_kg": 100, "valor_frete": 50.0}]), (lambda r: (r["exit_code"], r["lidos"], r["gravados"], r["rejeitados"], c.execute("SELECT COUNT(*) FROM manifestos").fetchone()[0]))(executar_carga_diaria(c, "r2", "2026-05-10", [])))[-1])(criar_ambiente())`,
        expect: "(0, 0, 0, 0, 0)",
      },
    ],
    hints: [
      "Valide todos os registros primeiro em memória para descobrir `rejeitados` antes de tocar na tabela `manifestos`.",
      "Teste o limiar com `lidos > 0 and (rejeitados / lidos) > 0.2`. Se passar do limite, grave apenas em `pipeline_runs` com `status = 'falha'` e retorne `exit_code: 2`.",
      "Quando estiver dentro do limiar, faça `DELETE` da `data_op`, `executemany` dos válidos e `INSERT` em `pipeline_runs` dentro do mesmo `with conn:`.",
    ],
    explain:
      "Validar o lote antes de apagar a partição impede que uma entrega corrompida destrua o histórico bom do dia. Ao unir transação atômica, tabela `pipeline_runs`, log JSON e código de saída `2` na violação de limiar, o script já está pronto para rodar sob qualquer orquestrador.",
  },
  recap: [
    "Idempotência significa que reprocessar a mesma fatia produz exatamente as mesmas linhas e totais, sem duplicar dados.",
    "Em cargas de retrato diário, deletar-e-inserir por partição dentro da mesma transação remove cancelados e protege a tabela com `ROLLBACK` em caso de erro.",
    "`ON CONFLICT ... DO UPDATE` serve para atualizações esparsas por chave, mas não apaga registros que sumiram da origem.",
    "Para arquivos locais, grave em temporário na mesma pasta e publique com `os.replace()` para evitar leitura de arquivos truncados.",
    "Logs em JSON, tabela `pipeline_runs` e códigos de saída diferentes de zero tornam cada execução rastreável e monitorável por orquestradores.",
  ],
};
