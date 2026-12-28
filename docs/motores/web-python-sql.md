# Motores web, JavaScript, Python e SQL

Manual de quem escreve aulas. O contrato está em `src/domain/lesson.ts` e as regras de texto em `docs/pipeline/15-guia-aulas.md`. Aqui está o que cada motor faz de verdade, onde ele para e três exercícios prontos de cada um. Todos os exemplos deste arquivo são executados por testes: se um deles quebrar, `npx vitest run src/engines/web/manual.test.ts` ou `npm run verify:web` acusa.

## O que serve para quê

| Você quer que a pessoa | Use | O que roda por baixo |
| --- | --- | --- |
| Monte ou conserte uma página | `kind: "web"` | O próprio navegador, numa moldura isolada |
| Escreva lógica em JavaScript | `runtime: "js"` | O motor do navegador, num worker isolado |
| Escreva Python | `runtime: "python"` | CPython em WebAssembly (Pyodide) |
| Consulte ou modele dados | `runtime: "sql"` | SQLite em WebAssembly (sql.js) |

O primeiro uso de Python baixa cerca de 6,3 MB comprimidos, e o de SQL, cerca de 0,4 MB. A tela mostra o andamento, e o navegador guarda os arquivos. JavaScript e web não baixam nada. Numa fase em que a pessoa estuda pelo celular, comece por exercícios sem download.

## Regras que valem para todos

1. **O ponto de partida roda e falha.** Ele executa sem erro de sintaxe e reprova em pelo menos um teste. A pessoa aprende mais com "esperado 0.96, recebido 24" do que com uma tela vermelha.
2. **O teste confere o comportamento, não a escrita.** Existe mais de uma solução certa. Só confira o texto do código se o exercício for sobre aquela construção, e diga isso no enunciado.
3. **Todo teste tem nome que explica a regra.** O nome aparece na tela antes de a pessoa acertar. "Vetor de zeros devolve 0.0" ensina, "teste 3" não.
4. **A dica do teste (`hint`) diz onde olhar**, não a resposta. Ela só aparece quando aquele teste falha.
5. **Inclua o caso que derruba a resposta apressada:** lista vazia, empate, texto repetido, valor zero, nome igual com id diferente.
6. **Sem rede.** `fetch` e bibliotecas externas não funcionam. Se a aula precisa de uma resposta de API, ponha uma função pronta no `setup`.
7. O código da pessoa nunca alcança o site, o progresso salvo nem a internet. Não é preciso avisar isso na aula.

A tela mostra um destes estados:

| Estado | Quando |
| --- | --- |
| `ok` | Rodou até o fim. Os testes dizem o resto |
| `erro-compilacao` | Sintaxe errada, ou SQL recusado pelo banco |
| `erro-execucao` | Parou no meio, com a linha marcada e a mensagem original junto |
| `tempo-esgotado` | Passou do limite: 4 s em JavaScript, 8 s em Python, 5 s em SQL, 0,6 s por laço na página web |
| `nao-suportado` | O código pode estar certo, mas usa algo que não existe aqui. Não conta como erro |
| `indisponivel` | O navegador ou o site que embute a página bloqueia o motor, ou o download falhou |

Uma aula não pode depender de `nao-suportado`: o juiz reprova solução e ponto de partida que caiam nele.

## JavaScript

- `expr` é avaliada depois do código, no mesmo programa, e comparada em JSON. O espaçamento não importa: `[1, 2]` e `[1,2]` são iguais. `undefined`, `NaN`, `Map` e `Set` não existem em JSON: converta na expressão, como `[...mapa]`.
- `expr` aceita `await`. `stdout` compara a saída inteira, sem contar espaço no fim da linha.
- `prompt()` lê o `stdin` linha por linha e devolve `null` no fim. Testes com o mesmo `stdin` dividem uma execução, então um teste pode ver o que o anterior mudou.
- O relógio é virtual. `setTimeout` de 5 segundos termina na hora e na ordem certa. `Date.now()` anda junto.
- O código roda em modo estrito e com `await` no topo. `import` e `export` são recusados com explicação, e não há DOM. Para mexer na página, use `web`.

### Exemplo: função com casos de borda

```js exercicio
{
  id: "total-por-categoria",
  kind: "codigo",
  runtime: "js",
  level: "pratica",
  title: "Quanto foi em cada categoria?",
  prompt: "Complete `totais(compras)`: ela recebe uma lista de compras com `categoria` e `valor` e devolve um objeto com a soma de cada categoria. Compra sem categoria entra em `outros`.",
  starter: `function totais(compras) {
  const soma = {};
  for (const c of compras) {
    soma[c.categoria] = c.valor;
  }
  return soma;
}

console.log(totais([
  { categoria: "mercado", valor: 30 },
  { categoria: "mercado", valor: 12 },
]));
`,
  solution: `function totais(compras) {
  const soma = {};
  for (const { categoria = "outros", valor } of compras) {
    soma[categoria] = (soma[categoria] ?? 0) + valor;
  }
  return soma;
}

console.log(totais([
  { categoria: "mercado", valor: 30 },
  { categoria: "mercado", valor: 12 },
]));
`,
  tests: [
    {
      name: "soma as compras da mesma categoria",
      hint: "O que acontece com o valor que já estava lá quando chega outra compra igual?",
      expr: `totais([{ categoria: "mercado", valor: 30 }, { categoria: "mercado", valor: 12 }])`,
      expect: `{"mercado":42}`,
    },
    {
      name: "compra sem categoria entra em `outros`",
      expr: `totais([{ valor: 5 }, { categoria: "lazer", valor: 8 }, { valor: 1 }])`,
      expect: `{"outros":6,"lazer":8}`,
    },
    { name: "lista vazia devolve objeto vazio", expr: "totais([])", expect: "{}" },
  ],
  hints: [
    "Antes de somar, descubra se a categoria já existe no objeto.",
    "`soma[x] ?? 0` devolve 0 quando ainda não há nada em `soma[x]`.",
  ],
  explain: "Na primeira compra de uma categoria, `soma[x]` é `undefined`, e `undefined + 30` dá `NaN`. O `?? 0` dá um ponto de partida. O valor padrão na desestruturação cobre a categoria que falta.",
}
```

### Exemplo: código assíncrono sem esperar de verdade

```js exercicio
{
  id: "tente-de-novo",
  kind: "codigo",
  runtime: "js",
  level: "pratica",
  title: "Tente de novo, com calma",
  prompt: "Complete `comTentativas(tarefa, limite)`. Ela chama `tarefa()` e devolve o resultado. Se a tarefa falhar, espera 1 segundo e tenta outra vez, até `limite` tentativas. Se a última falhar, o erro segue para quem chamou. A função `esperar(ms)` já está pronta.",
  setup: `const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
function instavel(falhas) {
  let chamadas = 0;
  const tarefa = async () => {
    chamadas++;
    if (chamadas <= falhas) throw new Error("fora do ar");
    return "ok na tentativa " + chamadas;
  };
  tarefa.chamadas = () => chamadas;
  return tarefa;
}`,
  starter: `async function comTentativas(tarefa, limite) {
  return tarefa();
}

console.log(await comTentativas(instavel(0), 3));
`,
  solution: `async function comTentativas(tarefa, limite) {
  for (let i = 1; ; i++) {
    try {
      return await tarefa();
    } catch (erro) {
      if (i === limite) throw erro;
      await esperar(1000);
    }
  }
}

console.log(await comTentativas(instavel(0), 3));
`,
  tests: [
    {
      name: "insiste até dar certo",
      hint: "Um `return` sem `await` dentro do `try` deixa o erro escapar do `catch`.",
      expr: "await comTentativas(instavel(2), 3)",
      expect: `"ok na tentativa 3"`,
    },
    {
      name: "desiste no limite e repassa o erro",
      expr: "await comTentativas(instavel(9), 3).catch((e) => e.message)",
      expect: `"fora do ar"`,
    },
    {
      name: "não chama a tarefa mais vezes que o limite",
      expr: "await (async () => { const t = instavel(9); await comTentativas(t, 2).catch(() => {}); return t.chamadas(); })()",
      expect: "2",
    },
    {
      name: "espera 1 segundo entre as tentativas",
      hint: "Só há espera entre tentativas. Depois da última, não.",
      expr: "await (async () => { const antes = Date.now(); await comTentativas(instavel(2), 3); return Math.round((Date.now() - antes) / 1000); })()",
      expect: "2",
    },
  ],
  hints: [
    "Um laço com `try` dentro: se deu certo, `return`; se falhou, decida entre esperar e desistir.",
    "No `catch`, confira primeiro se esta era a última tentativa.",
  ],
  explain: "`return await` parece repetido, mas é ele que faz a falha acontecer dentro do `try`. O teste de tempo roda na hora porque o relógio daqui é acelerado. No trabalho, some um pouco de espera a cada falha para não derrubar de vez um serviço que está voltando.",
}
```

### Exemplo: programa que lê a entrada

```js exercicio
{
  id: "caixa-do-dia",
  kind: "codigo",
  runtime: "js",
  level: "aquecimento",
  title: "O caixa do dia",
  prompt: "O programa lê um valor por linha com `prompt()`, até a entrada acabar, e escreve o total com duas casas decimais. Linha em branco é ignorada. Sem nenhuma linha, escreve `0.00`.",
  starter: `const linha = prompt();
console.log(Number(linha));
`,
  solution: `let total = 0;
for (let linha = prompt(); linha !== null; linha = prompt()) {
  total += Number(linha);
}
console.log(total.toFixed(2));
`,
  tests: [
    { name: "soma três linhas", stdin: "10\n2.5\n7", stdout: "19.50" },
    { name: "ignora linha em branco", stdin: "4\n\n6", stdout: "10.00" },
    {
      name: "sem entrada, o total é zero",
      hint: "`prompt()` devolve `null` quando a entrada acaba.",
      stdin: "",
      stdout: "0.00",
    },
  ],
  hints: [
    "Você precisa repetir a leitura até receber `null`.",
    "`toFixed(2)` transforma o número em texto com duas casas.",
  ],
  explain: "`Number(\"\")` é 0, então a linha em branco não muda o total. Comparar com `null` é importante: com `while (linha)`, a linha em branco encerraria a leitura no meio.",
}
```

## Python

- `expr` é comparada pelo `repr`: texto vem com aspas simples (`'ana'`), `True` com maiúscula, tupla com parênteses. Número quebrado pede `round(x, 4)`, senão `0.1 + 0.2` reprova a pessoa.
- `input("Nome: ")` escreve o convite na saída, como no terminal. Num teste de `stdout`, o convite conta.
- Cada execução começa limpa: nada do programa anterior sobra. Conjuntos saem sempre na mesma ordem.
- `time.sleep` e `asyncio.sleep` andam num relógio acelerado.
- A biblioteca padrão está inteira, com exceção do que depende do sistema: threads, processos, `tkinter` e rede. NumPy, pandas, requests e outras de fora viram `nao-suportado`, com explicação. Escreva o cálculo em Python puro, que é o que faz a pessoa entender.
- O erro vem traduzido e com o texto do CPython junto. Erros de quem começa têm mensagem própria: recuo, `:` esquecido, `=` no lugar de `==`, texto somado com número, índice fora da lista.

### Exemplo: função que prepara dados para IA

```js exercicio
{
  id: "fatiar-com-sobra",
  kind: "codigo",
  runtime: "python",
  level: "pratica",
  title: "Fatie sem perder o fio",
  prompt: "Complete `fatiar(palavras, tamanho, sobra)`: ela devolve listas de até `tamanho` palavras, em que cada fatia repete as últimas `sobra` palavras da anterior. A última fatia pode ser menor, mas nunca só repetição.",
  starter: `def fatiar(palavras, tamanho, sobra):
    fatias = []
    for i in range(0, len(palavras), tamanho):
        fatias.append(palavras[i : i + tamanho])
    return fatias


print(fatiar(list("abcdefg"), 4, 1))
`,
  solution: `def fatiar(palavras, tamanho, sobra):
    fatias = []
    i = 0
    while i < len(palavras):
        fatias.append(palavras[i : i + tamanho])
        if i + tamanho >= len(palavras):
            break
        i += tamanho - sobra
    return fatias


print(fatiar(list("abcdefg"), 4, 1))
`,
  tests: [
    {
      name: "cada fatia repete o fim da anterior",
      hint: "O começo da próxima fatia não anda `tamanho` posições.",
      expr: `fatiar(list("abcdefg"), 4, 1)`,
      expect: "[['a', 'b', 'c', 'd'], ['d', 'e', 'f', 'g']]",
    },
    { name: "a última pode ser menor", expr: `fatiar(list("abcde"), 3, 1)[-1]`, expect: "['c', 'd', 'e']" },
    {
      name: "nenhuma fatia é só repetição",
      hint: "Quando a fatia já chegou ao fim da lista, pare.",
      expr: `fatiar(list("abcd"), 4, 2)`,
      expect: "[['a', 'b', 'c', 'd']]",
    },
    { name: "texto vazio não gera fatia", expr: "fatiar([], 4, 1)", expect: "[]" },
  ],
  hints: [
    "O passo entre os começos é `tamanho - sobra`.",
    "Depois de guardar a fatia, veja se ela já alcançou a última palavra.",
  ],
  explain: "A repetição existe para que uma frase cortada no meio apareça inteira em pelo menos uma fatia. A parada antes da hora evita guardar no índice um pedaço que não traz nada novo.",
}
```

### Exemplo: programa com entrada e erro esperado

```js exercicio
{
  id: "leituras-do-sensor",
  kind: "codigo",
  runtime: "python",
  level: "pratica",
  title: "Leituras que nem sempre prestam",
  prompt: "O programa lê uma linha com temperaturas separadas por espaço. Troque o que for preciso para que ele ignore o que não é número e escreva `média: 21.5 (2 descartadas)`. Se nada servir, escreve `sem leitura`.",
  starter: `leituras = input().split()
valores = [float(x) for x in leituras]
print(f"média: {sum(valores) / len(valores):.1f}")
`,
  solution: `leituras = input().split()
valores = []
for x in leituras:
    try:
        valores.append(float(x))
    except ValueError:
        pass
if valores:
    descartadas = len(leituras) - len(valores)
    print(f"média: {sum(valores) / len(valores):.1f} ({descartadas} descartadas)")
else:
    print("sem leitura")
`,
  tests: [
    { name: "todas boas", stdin: "20 23", stdout: "média: 21.5 (0 descartadas)" },
    {
      name: "ignora o que não é número",
      hint: "`float(\"erro\")` lança `ValueError`. Trate uma leitura por vez.",
      stdin: "20 erro 23 --",
      stdout: "média: 21.5 (2 descartadas)",
    },
    {
      name: "nenhuma leitura boa",
      hint: "Dividir por `len` de lista vazia dá `ZeroDivisionError`.",
      stdin: "erro erro",
      stdout: "sem leitura",
    },
  ],
  hints: [
    "O `try` precisa estar dentro do laço: um valor ruim não pode levar os outros junto.",
    "Quantas foram descartadas? É a diferença entre o que chegou e o que ficou.",
  ],
  explain: "Pegar só `ValueError` é de propósito. Um `except` sem nome esconderia também um erro de digitação seu, e o programa ficaria em silêncio com o resultado errado.",
}
```

### Exemplo: ache o defeito

```js exercicio
{
  id: "diario-que-vaza",
  kind: "codigo",
  runtime: "python",
  level: "pratica",
  title: "O diário que lembra demais",
  prompt: "`registrar(evento)` deveria começar um diário novo quando nenhum é passado. Na segunda chamada ele traz o evento da primeira. Corrija sem mudar o modo de chamar a função.",
  starter: `def registrar(evento, diario=[]):
    diario.append(evento)
    return diario


print(registrar("ligou"))
print(registrar("desligou"))
`,
  solution: `def registrar(evento, diario=None):
    if diario is None:
        diario = []
    diario.append(evento)
    return diario


print(registrar("ligou"))
print(registrar("desligou"))
`,
  tests: [
    {
      name: "cada chamada sem diário começa do zero",
      hint: "O valor padrão é criado uma vez só, quando o Python lê o `def`.",
      expr: `[list(registrar("a")), list(registrar("b"))]`,
      expect: "[['a'], ['b']]",
    },
    {
      name: "diário passado por quem chama continua crescendo",
      hint: "Teste com `is None`. Uma lista vazia também é falsa num `if not diario`.",
      expr: `(lambda d: (registrar("a", d), registrar("b", d), d)[-1])([])`,
      expect: "['a', 'b']",
    },
  ],
  hints: [
    "Quantas listas existem no programa: uma por chamada ou uma no total?",
    "Use `None` como padrão e crie a lista dentro da função.",
  ],
  explain: "A lista do `def` nasce uma vez e é a mesma em todas as chamadas. Um padrão que não muda, como `None`, um número ou um texto, não tem esse problema.",
}
```

## SQL

Cada teste recebe **um banco novo**, montado nesta ordem: `setup`, depois `stdin`, depois o código da pessoa, depois `expr`.

- `stdin` aqui não é entrada de teclado. São comandos SQL que acrescentam dados **só naquele teste**. Todo exercício de consulta precisa de pelo menos um teste com `stdin`: sem ele, quem copia a tabela da tela com `VALUES` passa.
- Sem `expr`, o motor confere a última consulta da pessoa. Com `expr`, confere essa outra consulta: é o jeito de testar `INSERT`, `UPDATE`, `CREATE TABLE` e índices.
- `rows` compara o conjunto de linhas em qualquer ordem. Use `ordered: true` só se o enunciado pedir ordem. Os nomes das colunas não são conferidos.
- Para testar se uma restrição recusa um dado, use `INSERT OR IGNORE` no `expr` e conte as linhas. Chave estrangeira não obedece ao `OR IGNORE`: confira com `pragma_foreign_key_list`.
- A tela já mostra as tabelas do `setup`, com chaves e linhas. Não descreva as colunas de novo no enunciado.

O banco é SQLite. Diga isso na aula se ela ensina PostgreSQL, e aponte a diferença quando ela aparecer:

| No PostgreSQL | Aqui |
| --- | --- |
| `numeric`, `timestamptz`, `boolean` | `INTEGER`, `REAL` e `TEXT`; datas em texto, como `2026-03-20` |
| `GENERATED ALWAYS AS IDENTITY` | `INTEGER PRIMARY KEY` |
| `date_trunc`, `extract`, `interval` | `strftime` e `date(coluna, '+7 days')` |
| `now()`, `generate_series`, `ILIKE`, `DISTINCT ON`, `::tipo` | Não existem: a tela explica o equivalente, sem contar erro |
| Tipo errado é recusado | O valor entra. Só `CHECK` ou tabela `STRICT` recusam |
| Usuários, permissões, `FOR UPDATE`, níveis de isolamento | Não existem. Ensine com texto e leve para a máquina da pessoa |

Funcionam: `FULL JOIN`, janelas, `FILTER`, CTE recursiva, `RETURNING`, `ON CONFLICT`, JSON e `EXPLAIN QUERY PLAN`.

### Exemplo: consulta com dado novo

```js exercicio
{
  id: "clientes-que-voltaram",
  kind: "codigo",
  runtime: "sql",
  level: "pratica",
  title: "Quem voltou?",
  prompt: "Liste o nome dos clientes com duas compras ou mais e a quantidade de compras, da maior quantidade para a menor. Em empate, ordene pelo nome.",
  setup: `CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE compra (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES cliente(id)
);
INSERT INTO cliente VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');
INSERT INTO compra (cliente_id) VALUES (1), (1), (2), (3), (3), (3);`,
  starter: `SELECT c.nome, COUNT(*) AS compras
FROM cliente c
JOIN compra k ON k.cliente_id = c.id
GROUP BY c.id;
`,
  solution: `SELECT c.nome, COUNT(*) AS compras
FROM cliente c
JOIN compra k ON k.cliente_id = c.id
GROUP BY c.id
HAVING COUNT(*) >= 2
ORDER BY compras DESC, c.nome;
`,
  tests: [
    {
      name: "Carla e Ana, nesta ordem",
      hint: "Filtro sobre a contagem do grupo não cabe no `WHERE`.",
      rows: [["Carla", 3], ["Ana", 2]],
      ordered: true,
    },
    {
      name: "empate sai em ordem alfabética, e nomes iguais não se somam",
      stdin: "INSERT INTO cliente VALUES (4, 'Bia'), (5, 'Bia'); INSERT INTO compra (cliente_id) VALUES (4), (4), (5)",
      rows: [["Carla", 3], ["Ana", 2], ["Bia", 2]],
      ordered: true,
    },
  ],
  hints: ["`HAVING` filtra grupos prontos.", "O `ORDER BY` aceita dois critérios, separados por vírgula."],
  explain: "Agrupar por `c.id` mantém separadas duas pessoas com o mesmo nome. Se o grupo fosse por `c.nome`, as duas Bias virariam uma cliente com três compras.",
}
```

### Exemplo: comando que altera, conferido por outra consulta

```js exercicio
{
  id: "baixa-no-estoque",
  kind: "codigo",
  runtime: "sql",
  level: "pratica",
  title: "Baixa no estoque",
  prompt: "Escreva o comando que desconta do `estoque` a quantidade vendida de cada produto, somando todas as linhas de `venda`. Produto sem venda não muda.",
  setup: `CREATE TABLE estoque (produto TEXT PRIMARY KEY, quantidade INTEGER NOT NULL);
CREATE TABLE venda (id INTEGER PRIMARY KEY, produto TEXT NOT NULL REFERENCES estoque(produto), quantidade INTEGER NOT NULL);
INSERT INTO estoque VALUES ('cabo', 10), ('fonte', 5), ('placa', 7);
INSERT INTO venda (produto, quantidade) VALUES ('cabo', 2), ('cabo', 3), ('fonte', 1);`,
  starter: `UPDATE estoque
SET quantidade = quantidade - (
  SELECT quantidade FROM venda WHERE venda.produto = estoque.produto
);
`,
  solution: `UPDATE estoque
SET quantidade = quantidade - (
  SELECT SUM(v.quantidade) FROM venda v WHERE v.produto = estoque.produto
)
WHERE EXISTS (SELECT 1 FROM venda v WHERE v.produto = estoque.produto);
`,
  tests: [
    {
      name: "cabo fica com 5, fonte com 4 e placa continua com 7",
      hint: "Soma sem nenhuma linha dá `NULL`, e 7 menos `NULL` não é 7.",
      expr: "SELECT produto, quantidade FROM estoque",
      rows: [["cabo", 5], ["fonte", 4], ["placa", 7]],
    },
    {
      name: "funciona com outras vendas",
      stdin: "INSERT INTO venda (produto, quantidade) VALUES ('placa', 7), ('fonte', 1)",
      expr: "SELECT produto, quantidade FROM estoque",
      rows: [["cabo", 5], ["fonte", 3], ["placa", 0]],
    },
  ],
  hints: [
    "Um produto pode ter várias vendas: a subconsulta precisa devolver um valor só.",
    "Limite o `UPDATE` aos produtos que têm venda, ou troque o `NULL` por zero.",
  ],
  explain: "A subconsulta roda uma vez para cada linha do estoque. Sem `SUM`, o SQLite pega a primeira venda e ignora as outras em silêncio, e o PostgreSQL recusa o comando. As duas respostas certas aqui são o `WHERE EXISTS` e o `COALESCE(SUM(…), 0)`.",
}
```

### Exemplo: estrutura do banco

```js exercicio
{
  id: "indice-na-ordem-certa",
  kind: "codigo",
  runtime: "sql",
  level: "desafio",
  title: "Um índice, na ordem certa",
  prompt: "A tela de histórico busca os pedidos de um cliente a partir de uma data: `WHERE cliente_id = ? AND criado_em >= ?`. Crie um único índice em `pedido` que atenda bem a essa busca.",
  setup: "CREATE TABLE pedido (id INTEGER PRIMARY KEY, cliente_id INTEGER NOT NULL, criado_em TEXT NOT NULL, total INTEGER NOT NULL);",
  starter: "CREATE INDEX pedido_historico ON pedido (criado_em);\n",
  solution: "CREATE INDEX pedido_historico ON pedido (cliente_id, criado_em);\n",
  tests: [
    {
      name: "o índice tem as duas colunas, na ordem que serve à busca",
      hint: "Primeiro a coluna comparada com igualdade, depois a do intervalo.",
      expr: "SELECT c.seqno, c.name FROM pragma_index_list('pedido') i, pragma_index_info(i.name) c ORDER BY c.seqno",
      rows: [[0, "cliente_id"], [1, "criado_em"]],
      ordered: true,
    },
  ],
  hints: [
    "Pense numa lista telefônica ordenada por cidade e depois por nome. Qual das duas colunas agrupa o que você procura?",
    "O índice aceita mais de uma coluna entre os parênteses, separadas por vírgula.",
  ],
  explain: "Com `cliente_id` na frente, os pedidos do cliente ficam juntos e já em ordem de data: o banco pula para o começo e lê em sequência. Com a data na frente, ele leria os pedidos de todo mundo desde aquele dia. Para ver o plano, rode `EXPLAIN QUERY PLAN` antes da consulta.",
}
```

## Web

A pessoa edita os arquivos de `editable` e vê a página ao lado, que se atualiza enquanto ela digita. Os outros arquivos aparecem só para leitura, e um arquivo vazio que não pode ser editado nem aparece. Limite a edição ao que a aula ensina.

Cada teste abre **uma página nova**, com 1280 por 800 px, e executa `check` depois do carregamento. `check` é o corpo de uma função assíncrona e devolve verdadeiro ou falso. Nada do teste anterior sobra.

| Ajudante | Faz |
| --- | --- |
| `$(sel)`, `$$(sel)` | Primeiro elemento; lista com todos |
| `css(el, prop, pseudo?)` | Valor calculado, em texto: `css("h1", "color")` é `rgb(…)` |
| `box(el)` | Posição e tamanho: `left`, `right`, `top`, `bottom`, `width`, `height` |
| `contrast(el)` | Contraste do texto com o fundo, já com a `opacity` dele e dos pais. Mínimo AA: 4.5, ou 3 em texto grande |
| `await click(el)` | Clique completo, com foco |
| `await type(el, texto)` | Troca o conteúdo do campo, tecla por tecla |
| `await key(el, tecla)` | Tecla com o efeito esperado: `Enter`, espaço, `Tab`, `Escape` |
| `await width(px)` | Muda a largura da página e espera o layout |
| `await wait(ms)` | Espera em tempo real. Abaixo de 200 ms, senão a verificação fica lenta |
| `textOf(el)` | Texto que se vê, como foi escrito. Não muda com `text-transform`; o escondido não conta |
| `linesOf(el)` | Lista com o texto de cada linha na tela: `linesOf("p")[0].length` são os caracteres da primeira |
| `nameOf(el)` | Nome que o leitor de tela anuncia: `aria-label`, rótulo, texto, `alt` ou `title` do SVG de dentro |
| `await settle()` | Conclui animações e transições, com qualquer duração. Use no lugar de `wait()` depois de um clique |

Os ajudantes aceitam elemento ou seletor. Se o elemento não existe, o teste falha com essa explicação.

- Compare medidas com folga: `Math.abs(a - b) < 1`. Com igualdade exata, um arredondamento reprova quem acertou.
- Confira texto com `textOf`, nunca com `innerText`: `text-transform: uppercase` mudaria o texto e reprovaria quem acertou.
- `ch` é a largura do zero, não a de uma letra: em Georgia, `60ch` dá quase 80 caracteres. Para medir linha, conte com `linesOf`. Medida que depende de fonte precisa de folga, porque cada computador tem as suas; exercício que cita Georgia também é conferido com as medidas dela.
- `localStorage` funciona, em memória, e some quando a página recarrega. `alert`, `confirm` e `prompt` viram linha no console.
- Imagem, fonte e script de fora são bloqueados. Use cor de fundo, SVG escrito no HTML ou `data:`.
- O envio de formulário dispara `submit`, mas nunca sai da página. `method="dialog"` fecha o `<dialog>`.
- `focus()` funciona nos testes. Na prévia ele só funciona depois que a pessoa clica nela, para não tirar o foco do editor. Se o site estiver embutido com `sandbox`, um exercício que usa foco responde `indisponivel`, e não errado.
- Laço sem fim é interrompido e a linha dele aparece. A prévia pode parar por até 0,6 s.
- Testes no Node não rodam este motor. Confira com `npm run verify:web -- <id-do-topico>`.

### Exemplo: HTML que todo mundo consegue usar

```js exercicio
{
  id: "formulario-com-rotulo",
  kind: "web",
  level: "aquecimento",
  title: "Um campo que se explica",
  prompt: "Este campo só tem um texto cinza que some quando se digita. Dê a ele um rótulo de verdade, ligue a dica ao campo com `aria-describedby` e faça o navegador exigir um e-mail.",
  editable: ["html"],
  starter: {
    html: `<form>
  <input placeholder="E-mail">
  <p id="dica">Usamos só para enviar o recibo.</p>
  <button>Enviar</button>
</form>
`,
    css: "body {\n  font-family: sans-serif;\n}\n",
    js: "",
  },
  solution: {
    html: `<form>
  <label for="email">E-mail</label>
  <input id="email" type="email" required aria-describedby="dica">
  <p id="dica">Usamos só para enviar o recibo.</p>
  <button>Enviar</button>
</form>
`,
    css: "body {\n  font-family: sans-serif;\n}\n",
    js: "",
  },
  tests: [
    {
      name: "o campo tem um rótulo ligado a ele",
      hint: "O `for` do rótulo repete o `id` do campo. Um `label` em volta do campo também vale.",
      check: "return $('input').labels.length === 1 && $('input').labels[0].textContent.trim() !== ''",
    },
    {
      name: "a dica é lida junto com o campo",
      check: "return ($('input').getAttribute('aria-describedby') ?? '').split(/\\s+/).includes('dica')",
    },
    {
      name: "texto que não é e-mail é recusado",
      hint: "O tipo do campo faz essa conferência por você.",
      check: "await type('input', 'ana'); return !$('input').checkValidity()",
    },
    {
      name: "campo vazio é recusado e e-mail certo passa",
      check: "if ($('input').checkValidity()) return false; await type('input', 'ana@exemplo.com'); return $('input').checkValidity()",
    },
  ],
  hints: ["São quatro mudanças: um elemento novo e três atributos no campo.", "`type=\"email\"` e `required` cuidam da conferência."],
  explain: "O `label` dá nome ao campo para o leitor de tela e aumenta a área de clique. O `placeholder` some no primeiro caractere, justo quando a pessoa quer conferir o que era para escrever.",
}
```

### Exemplo: comportamento com teclado

```js exercicio
{
  id: "menu-que-abre",
  kind: "web",
  level: "pratica",
  title: "O menu que abre e fecha",
  prompt: "Faça o botão abrir e fechar a lista. O `aria-expanded` do botão acompanha o estado, e a tecla Escape fecha e devolve o foco ao botão.",
  editable: ["js"],
  starter: {
    html: `<button id="abrir" aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>
  <li><a href="#perfil">Perfil</a></li>
  <li><a href="#sair">Sair</a></li>
</ul>
`,
    css: "body {\n  font-family: sans-serif;\n}\n",
    js: `const botao = document.querySelector("#abrir");
const menu = document.querySelector("#menu");

botao.addEventListener("click", () => {
  menu.hidden = false;
});
`,
  },
  solution: {
    html: `<button id="abrir" aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>
  <li><a href="#perfil">Perfil</a></li>
  <li><a href="#sair">Sair</a></li>
</ul>
`,
    css: "body {\n  font-family: sans-serif;\n}\n",
    js: `const botao = document.querySelector("#abrir");
const menu = document.querySelector("#menu");

function mostrar(aberto) {
  menu.hidden = !aberto;
  botao.setAttribute("aria-expanded", String(aberto));
}

botao.addEventListener("click", () => mostrar(menu.hidden));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || menu.hidden) return;
  mostrar(false);
  botao.focus();
});
`,
  },
  tests: [
    {
      name: "o botão abre e depois fecha",
      hint: "O clique precisa olhar o estado atual antes de decidir.",
      check: "await click('#abrir'); const abriu = !$('#menu').hidden; await click('#abrir'); return abriu && $('#menu').hidden",
    },
    {
      name: "`aria-expanded` acompanha",
      check: "const v = () => $('#abrir').getAttribute('aria-expanded'); const a = v(); await click('#abrir'); const b = v(); await click('#abrir'); return a === 'false' && b === 'true' && v() === 'false'",
    },
    {
      name: "Escape fecha e devolve o foco",
      hint: "Se o foco ficar num link escondido, quem usa teclado se perde.",
      check: "await click('#abrir'); await key('#menu a', 'Escape'); return $('#menu').hidden && document.activeElement === $('#abrir')",
    },
  ],
  hints: [
    "Escreva uma função que recebe o estado desejado e muda as duas coisas de uma vez.",
    "Ouça `keydown` no documento e compare `e.key` com `\"Escape\"`.",
  ],
  explain: "Com uma única função mudando a lista e o atributo, os dois nunca discordam. O foco volta para o botão porque o elemento que o tinha deixou de existir na tela.",
}
```

### Exemplo: visual medido, não descrito

```js exercicio
{
  id: "cartao-legivel",
  kind: "web",
  level: "pratica",
  title: "Um cartão que dá para ler",
  prompt: "Deixe o cartão com no máximo 480 px de largura e centralizado na página, texto com contraste de pelo menos 4,5 e botão com pelo menos 44 px de altura. Em 320 px ele não pode encostar nas bordas da tela.",
  editable: ["css"],
  starter: {
    html: `<article class="cartao">
  <h1>Sua conta está pronta</h1>
  <p class="texto">Confirme o e-mail para começar.</p>
  <button class="acao">Confirmar</button>
</article>
`,
    css: `body {
  margin: 0;
  font-family: sans-serif;
  background: #ffffff;
}
.cartao {
  background: #f1f5f9;
}
.texto {
  color: #94a3b8;
}
`,
    js: "",
  },
  solution: {
    html: `<article class="cartao">
  <h1>Sua conta está pronta</h1>
  <p class="texto">Confirme o e-mail para começar.</p>
  <button class="acao">Confirmar</button>
</article>
`,
    css: `body {
  margin: 0;
  font-family: sans-serif;
  background: #ffffff;
}
.cartao {
  width: min(480px, 100% - 32px);
  margin-inline: auto;
  background: #f1f5f9;
}
.texto {
  color: #475569;
}
.acao {
  min-height: 44px;
}
`,
    js: "",
  },
  tests: [
    {
      name: "em 1280 px: até 480 px de largura, no centro",
      hint: "Margem automática dos dois lados só funciona com uma largura definida.",
      check: "const c = box('.cartao'); return c.width <= 480.5 && c.width > 300 && Math.abs(c.left - (innerWidth - c.right)) < 1",
    },
    {
      name: "em 320 px sobra espaço dos dois lados",
      check: "await width(320); const c = box('.cartao'); return c.left >= 8 && c.right <= innerWidth - 8",
    },
    {
      name: "o texto tem contraste de 4,5 ou mais",
      hint: "Escureça a cor do texto até o contraste passar.",
      check: "return contrast('.texto') >= 4.5",
    },
    { name: "o botão tem 44 px de altura", check: "return box('.acao').height >= 44" },
  ],
  hints: [
    "`min()` escolhe o menor entre dois tamanhos: o teto e o espaço que existe.",
    "`width: min(480px, 100% - 32px)` garante o teto e a folga de uma vez.",
  ],
  explain: "Uma linha com `min()` resolveu a tela larga e a estreita sem media query. O cinza claro parecia elegante, mas some no sol e para quem enxerga pouco: por isso o contraste é medido, e não julgado no olho.",
}
```

## Antes de entregar

```sh
TOPIC=<id-do-topico> npx vitest run src/content/lessons/<area>.test.ts
npm run verify:web -- <id-do-topico>
```

O primeiro comando executa as soluções de JavaScript, Python e SQL com o motor de verdade. O segundo só é necessário se a aula tem exercício `web`.

## Como isto é publicado

`npm run dev` e `npm run build` começam por `scripts/copy-engines.mjs`, que copia o Pyodide e o sql.js de `node_modules` para `public/motores/`, com a versão no caminho. A pasta não entra no repositório. Para atualizar um motor: troque a versão exata no `package.json`, mude o caminho em `src/engines/python/assets.ts` ou `src/engines/sql/assets.ts` e rode os testes, que comparam os dois.

O servidor que publica o site precisa aceitar WebAssembly e worker de `blob:`. Com Content-Security-Policy, isso é `script-src 'wasm-unsafe-eval'` e `worker-src blob:`. Se um dos dois faltar, o exercício diz que o motor está indisponível, e o resto da aula segue.

Licenças, listadas também em `motores/LICENCAS.html` no site: Pyodide (MPL-2.0), CPython (PSF-2.0), sql.js (MIT), SQLite (domínio público) e CodeMirror (MIT).
