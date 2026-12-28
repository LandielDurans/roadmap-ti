// Erros do Python em português, para quem está começando. O texto original vai junto.
import type { PythonFail } from "./runtime";

type Rule = readonly [RegExp, (m: string[]) => string];

const SYNTAX: readonly Rule[] = [
  [/^'(.)' was never closed$/, ([, c]) => `O \`${c}\` aberto nesta linha nunca foi fechado.`],
  [/^unmatched '(.)'$/, ([, c]) => `Sobrou um \`${c}\`: não há nada aberto para ele fechar.`],
  [
    /^closing parenthesis '(.)' does not match opening parenthesis '(.)'/,
    ([, a, b]) => `O \`${a}\` tentou fechar um \`${b}\`. Cada sinal fecha com o par dele.`,
  ],
  [
    /^expected ':'$/,
    () =>
      "Falta o `:` no fim da linha. `if`, `for`, `while`, `def` e `class` sempre terminam nele.",
  ],
  [
    /^expected an indented block after (.+) on line (\d+)$/,
    ([, , n]) =>
      `O bloco que começa na linha ${n} está vazio. O que faz parte dele precisa vir recuado, com 4 espaços.`,
  ],
  [
    /^unexpected indent$/,
    () => "Esta linha está recuada sem motivo. Recuo só depois de uma linha que termina com `:`.",
  ],
  [
    /^unindent does not match any outer indentation level$/,
    () =>
      "O recuo desta linha não bate com nenhum bloco acima. Alinhe com as outras do mesmo bloco.",
  ],
  [
    /^inconsistent use of tabs and spaces/,
    () => "O recuo mistura tabulação e espaço. Use só espaços.",
  ],
  [
    /^unterminated (?:f-string|string) literal/,
    () => "O texto começou com aspas e a linha acabou sem fechá-las.",
  ],
  [
    /^unterminated triple-quoted/,
    () => "O texto aberto com três aspas não foi fechado com outras três.",
  ],
  [/Perhaps you forgot a comma\?$/, () => "Parece faltar uma vírgula entre dois valores."],
  [
    /Maybe you meant '==' (?:or ':=' )?instead of '='\?$/,
    () => "Um `=` guarda valor; para comparar, use `==`.",
  ],
  [
    /^Missing parentheses in call to '(.+)'/,
    ([, f]) => `\`${f}\` é uma função: escreva \`${f}(…)\`, com parênteses.`,
  ],
  [/^'return' outside function$/, () => "`return` só funciona dentro de uma função. Veja o recuo."],
  [
    /^'(break|continue)' (?:outside loop|not properly in loop)$/,
    ([, w]) => `\`${w}\` só funciona dentro de um laço. Veja o recuo.`,
  ],
  [/^'await' outside (?:async )?function$/, () => "`await` só funciona dentro de `async def`."],
  [
    /^expected 'except' or 'finally' block$/,
    () => "Todo `try` precisa de um `except` ou `finally` logo depois.",
  ],
  [
    /^invalid character '(.+)' \(U\+(?:201[89CD])\)$/,
    ([, c]) => `\`${c}\` é aspa de editor de texto. No código, use aspas retas.`,
  ],
  [
    /^invalid (?:non-printable )?character/,
    () => "Há um caractere que não faz parte do Python, comum em texto colado de outro lugar.",
  ],
  [
    /^invalid decimal literal$/,
    () => "Um número está colado em letras. Nome de variável não começa com número.",
  ],
  [/^leading zeros in decimal integer/, () => "Número inteiro não começa com zero à esquerda."],
  [
    /^positional argument follows keyword argument/,
    () => "Argumento sem nome precisa vir antes dos que têm nome.",
  ],
  [
    /^(?:non-default argument follows default|parameter without a default follows)/,
    () => "Parâmetro com valor padrão precisa ficar depois dos que não têm.",
  ],
  [
    /^cannot assign to (.+?)(?: here)?(?:\.|$)/,
    () => "O lado esquerdo do `=` precisa ser um nome, um item ou um atributo.",
  ],
  [
    /^invalid syntax\. Did you mean '(.+)'\?$/,
    ([, w]) => `Uma palavra parece escrita errado. Você quis dizer \`${w}\`?`,
  ],
  [/^f-string:/, () => "Há um erro dentro das chaves do texto com `f`."],
  [
    /^invalid syntax/,
    () => "O Python não entendeu esta linha. Olhe também o fim da linha anterior.",
  ],
];

/** `x = 0,5` vira tupla sem reclamar, e o erro só aparece na conta. */
const COMMA =
  "Se era um número decimal, escreva com ponto: `0.5`, e não `0,5`. A vírgula cria uma tupla.";

const TYPE_NAME: Readonly<Record<string, string>> = {
  int: "número inteiro",
  float: "número decimal",
  str: "texto",
  list: "lista",
  tuple: "tupla",
  dict: "dicionário",
  set: "conjunto",
  bool: "verdadeiro ou falso",
  NoneType: "`None`",
  function: "função",
};
const kind = (t = "") => TYPE_NAME[t] ?? `\`${t}\``;

const RUNTIME: Readonly<Record<string, readonly Rule[]>> = {
  NameError: [
    [
      /^name '(.+)' is not defined/,
      ([, x]) =>
        `\`${x}\` não existe neste ponto. Confira se o nome está escrito igual ao da criação e, se for um texto, se faltaram as aspas.`,
    ],
  ],
  UnboundLocalError: [
    [
      /^cannot access local variable '(.+)'/,
      ([, x]) =>
        `\`${x}\` recebe valor dentro da função, então ali ela é local, e foi lida antes de ter valor.`,
    ],
  ],
  TypeError: [
    [
      /^can only concatenate str \(not "(.+)"\) to str$/,
      ([, t]) =>
        `Não dá para juntar texto com ${kind(t)} usando \`+\`. Converta com \`str(…)\` ou use um texto com \`f\`.`,
    ],
    [
      /^unsupported operand type\(s\) for (.+): '(.+)' and '(.+)'$/,
      ([, op, a, b]) =>
        `O operador \`${op}\` não funciona entre ${kind(a)} e ${kind(b)}. ${a === "tuple" || b === "tuple" ? COMMA : "Converta um dos dois."}`,
    ],
    [
      /^'(.+)' not supported between instances of '(.+)' and '(.+)'$/,
      ([, op, a, b]) =>
        `Não dá para comparar ${kind(a)} com ${kind(b)} usando \`${op}\`.${a === "tuple" || b === "tuple" ? ` ${COMMA}` : ""}`,
    ],
    [
      /^'(.+)' object is not callable$/,
      ([, t]) =>
        `Você usou parênteses em um valor do tipo ${kind(t)}, que não é função. Veja se uma variável não tomou o nome da função.`,
    ],
    [
      /^'(.+)' object is not subscriptable$/,
      ([, t]) => `Um valor do tipo ${kind(t)} não aceita \`[…]\`. Confira o que a função devolveu.`,
    ],
    [
      /^'(.+)' object is not iterable$/,
      ([, t]) =>
        `Não dá para percorrer um valor do tipo ${kind(t)}. O \`for\` precisa de lista, texto, \`range\` e afins.`,
    ],
    [
      /^(\S+)\(\) missing (\d+) required (?:positional|keyword-only) arguments?: (.+)$/,
      ([, f, , names]) =>
        `Faltou passar ${names?.replace(/'/g, "`").replace(" and ", " e ")} na chamada de \`${f}\`.`,
    ],
    [
      /^(\S+)\(\) takes (?:from \d+ to )?(\d+) positional arguments? but (\d+) (?:was|were) given$/,
      ([, f, a, b]) =>
        `\`${f}\` aceita ${a} argumento(s) e recebeu ${b}. Em método, o \`self\` entra na conta.`,
    ],
    [
      /^(\S+)\(\) got an unexpected keyword argument '(.+?)'/,
      ([, f, k]) => `\`${f}\` não tem um parâmetro chamado \`${k}\`.`,
    ],
    [
      /^(list|tuple|string) indices must be integers/,
      () =>
        "A posição entre colchetes precisa ser um número inteiro. Para buscar por nome, o tipo certo é dicionário.",
    ],
    [
      /^'(.+)' object does not support item assignment$/,
      ([, t]) => `Um valor do tipo ${kind(t)} não muda depois de criado. Crie um novo.`,
    ],
    [
      /unhashable type: '(.+?)'/,
      ([, t]) =>
        `Uma ${kind(t)} não serve de chave de dicionário nem de item de conjunto, porque pode mudar. Use uma tupla.`,
    ],
    [/^object of type '(.+)' has no len\(\)$/, ([, t]) => `\`len\` não funciona com ${kind(t)}.`],
    [
      /^cannot unpack non-iterable (.+) object$/,
      ([, t]) =>
        `Você tentou separar em várias variáveis um valor do tipo ${kind(t)}. Confira o que a função devolve.`,
    ],
  ],
  ValueError: [
    [
      /^invalid literal for int\(\) with base \d+: '(.*)'$/,
      ([, v]) => `O texto \`${v}\` não é um número inteiro, então \`int\` não consegue converter.`,
    ],
    [
      /^could not convert string to float: '(.*)'$/,
      ([, v]) => `O texto \`${v}\` não é um número. Vírgula decimal também não vale: use ponto.`,
    ],
    [
      /^(?:not enough|too many) values to unpack \(expected (\d+)(?:, got (\d+))?/,
      ([, a, b]) =>
        `A linha espera ${a} valores${b ? ` e chegaram ${b}` : ", mas chegou outra quantidade"}.`,
    ],
    [/not in list$/, () => "O valor procurado não está na lista. Teste com `in` antes."],
  ],
  IndexError: [
    [/^pop from empty/, () => "Não dá para tirar item de uma lista vazia."],
    [
      /out of range$/,
      () => "A posição pedida não existe. A primeira é `0` e a última é `len(…) - 1`.",
    ],
  ],
  KeyError: [
    [
      /^([\s\S]+)$/,
      ([, k]) => `A chave \`${k}\` não existe no dicionário. Use \`.get\` quando ela puder faltar.`,
    ],
  ],
  AttributeError: [
    [
      /^'NoneType' object has no attribute '(.+?)'/,
      ([, a]) =>
        `Você usou \`.${a}\` em \`None\`. Alguma função não devolveu valor: veja se faltou o \`return\`.`,
    ],
    [
      /^module '(.+)' has no attribute '(.+?)'/,
      ([, m, a]) => `O módulo \`${m}\` não tem \`${a}\`. Confira a escrita.`,
    ],
    [
      /^'(.+)' object has no attribute '(.+?)'/,
      ([, t, a]) => `Um valor do tipo ${kind(t)} não tem \`${a}\`. Confira a escrita e o tipo.`,
    ],
  ],
  ZeroDivisionError: [[/./, () => "Divisão por zero. Trate esse caso antes de dividir."]],
  RecursionError: [
    [
      /./,
      () =>
        "A função se chamou vezes demais. Confira o caso que encerra a recursão e se cada chamada chega mais perto dele.",
    ],
  ],
  ModuleNotFoundError: [
    [/^No module named '(.+)'$/, ([, m]) => `Não existe módulo \`${m}\`. Confira a escrita.`],
  ],
  ImportError: [
    [
      /^cannot import name '(.+?)' from '(.+?)'/,
      ([, n, m]) => `\`${m}\` não tem \`${n}\`. Confira a escrita.`,
    ],
  ],
  EOFError: [
    [
      /./,
      () =>
        "O `input()` pediu mais uma linha e a entrada já tinha acabado. Confira quantas vezes o programa lê.",
    ],
  ],
  FileNotFoundError: [
    [
      /'(.+)'$/,
      ([, f]) => `O arquivo \`${f}\` não existe aqui. Crie-o no próprio programa antes de ler.`,
    ],
  ],
  AssertionError: [
    [/^$/, () => "Um `assert` recebeu uma condição falsa."],
    [/^([\s\S]+)$/, ([, t]) => `Um \`assert\` falhou: ${t}`],
  ],
  JSONDecodeError: [
    [/./, () => "O texto não é JSON válido. JSON usa aspas duplas e não aceita vírgula no fim."],
  ],
  OverflowError: [[/./, () => "O número ficou grande demais para esta operação."]],
  MemoryError: [[/^/, () => "O programa pediu mais memória do que há."]],
};

export function explainPython(e: PythonFail): string {
  const rules = e.sintaxe ? SYNTAX : (RUNTIME[e.tipo] ?? []);
  for (const [re, say] of rules) {
    const m = re.exec(e.mensagem);
    if (m) return say([...m]);
  }
  if (e.sintaxe) return "O Python não entendeu esta linha.";
  return e.mensagem
    ? `O programa parou com \`${e.tipo}\`: ${e.mensagem}`
    : `O programa parou com \`${e.tipo}\`, que ninguém tratou.`;
}

/** Bibliotecas de fora da instalação padrão que uma aula ou um tutorial podem citar. */
const PACKAGES = new Set(
  "aiohttp anthropic argon2 bcrypt boto3 bs4 chromadb cryptography cv2 django docling docx dotenv elasticsearch faiss fastapi fitz flask httpx joblib jwt keras langchain langgraph llama_index lxml markitdown matplotlib mcp nacl neo4j networkx nltk numpy openai openpyxl opensearchpy pandas pdfminer pdfplumber pgvector PIL plotly psycopg psycopg2 pydantic pymongo pypdf PyPDF2 pytesseract pytest qdrant_client rank_bm25 redis requests rich scipy seaborn sentence_transformers sklearn spacy sqlalchemy sympy tensorflow tiktoken tokenizers torch tqdm transformers unstructured uvicorn weaviate yaml".split(
    " ",
  ),
);

/** O código pode estar certo, mas pede algo que não existe dentro do navegador. */
export function unsupportedPython(e: PythonFail): string | null {
  const root = e.modulo?.split(".")[0];
  if (e.tipo === "ModuleNotFoundError" && root) {
    if (PACKAGES.has(root))
      return `\`${root}\` não vem com o Python e não está disponível aqui. O exercício se resolve com a biblioteca padrão.`;
    if (/^_/.test(root) || ["tkinter", "curses", "fcntl", "termios", "readline"].includes(root))
      return `O módulo \`${root}\` depende do sistema operacional e não existe no navegador.`;
  }
  if (/can't start new thread|does not support processes|_posixsubprocess/.test(e.mensagem))
    return "Threads e processos não existem no Python do navegador. A lógica pode estar certa: teste na sua máquina.";
  if (/Failed to fetch|Host is unreachable|urlopen error|NetworkError/.test(e.mensagem))
    return "Aqui não há acesso à rede. Teste esta parte na sua máquina.";
  return null;
}
