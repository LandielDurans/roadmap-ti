// Erros do JavaScript em português, para quem está começando. A mensagem original vai junto.
import { findUnbalanced } from "./parse";

const RULES: readonly [RegExp, (m: string[]) => string][] = [
  [
    /^(\S+) is not defined$/,
    ([, x]) =>
      `\`${x}\` não existe neste ponto. Confira se o nome está escrito igual ao da declaração (maiúscula conta) e se ela vem antes.`,
  ],
  [
    /^Cannot access '(.+)' before initialization$/,
    ([, x]) =>
      `\`${x}\` foi usada antes da linha que a declara. Com \`let\` e \`const\`, a declaração precisa rodar primeiro.`,
  ],
  [
    /^Cannot read propert(?:y|ies) of (undefined|null) \(reading '(.+)'\)$/,
    ([, v, p]) =>
      `Você tentou ler \`${p}\` de um valor \`${v}\`. O que vem antes de \`.${p}\` não existe nesse momento: veja o que ele guarda com \`console.log\`.`,
  ],
  [
    /^Cannot set propert(?:y|ies) of (undefined|null) \(setting '(.+)'\)$/,
    ([, v, p]) =>
      `Você tentou gravar \`${p}\` em um valor \`${v}\`. Crie o objeto antes de preencher as propriedades dele.`,
  ],
  [
    /^Cannot destructure property '(.+)' of .* as it is (undefined|null)\.?$/,
    ([, p, v]) =>
      `A desestruturação esperava um objeto com \`${p}\`, mas recebeu \`${v}\`. Confira o que está sendo passado.`,
  ],
  [
    /^(.+) is not a function$/,
    ([, x]) =>
      `\`${x}\` não é uma função, mas foi chamada com parênteses. Confira o nome e o que ela guarda.`,
  ],
  [
    /^(.+) is not a constructor$/,
    ([, x]) => `\`${x}\` não é uma classe: não dá para usar \`new\`.`,
  ],
  [
    /^(.+) is not iterable/,
    ([, x]) =>
      `\`${x}\` não pode ser percorrido por \`for...of\` nem espalhado com \`...\`. Isso funciona com lista, texto, \`Map\` e \`Set\`; para objeto, use \`Object.entries\`.`,
  ],
  [
    /^Assignment to constant variable\.$/,
    () => "Uma `const` não aceita novo valor. Se ele precisa mudar, declare com `let`.",
  ],
  [
    /^Identifier '(.+)' has already been declared$/,
    ([, x]) =>
      `\`${x}\` já foi declarada. Para mudar o valor, escreva só \`${x} = …\`, sem \`let\` ou \`const\`.`,
  ],
  [
    /^Maximum call stack size exceeded$/,
    () =>
      "A função se chamou vezes demais e a pilha estourou. Confira o caso que encerra a recursão e se cada chamada chega mais perto dele.",
  ],
  [
    /^Class constructor (.+) cannot be invoked without 'new'$/,
    ([, x]) => `\`${x}\` é uma classe: crie o objeto com \`new ${x}(…)\`.`,
  ],
  [
    /^Must call super constructor in derived class/,
    () => "Classe com `extends` precisa chamar `super(…)` antes de usar `this` no construtor.",
  ],
  [
    /^Cannot assign to read only property '(.+)' of/,
    ([, p]) =>
      `\`${p}\` é só de leitura (o objeto foi congelado ou a propriedade não aceita escrita).`,
  ],
  [
    /^Cannot add property (.+), object is not extensible$/,
    ([, p]) => `Não dá para criar \`${p}\`: o objeto foi congelado ou selado.`,
  ],
  [
    /^Cannot convert undefined or null to object$/,
    () => "Um método de `Object` recebeu `undefined` ou `null` no lugar de um objeto.",
  ],
  [
    /^Reduce of empty array with no initial value$/,
    () => "`reduce` rodou numa lista vazia sem valor inicial. Passe o segundo argumento, como `0`.",
  ],
  [
    /^Converting circular structure to JSON/,
    () => "O objeto aponta para ele mesmo, então não vira JSON.",
  ],
  [
    /(?:is not valid JSON|in JSON at position|Unexpected end of JSON input)/,
    () =>
      "O texto passado para `JSON.parse` não é JSON válido. Nomes e textos usam aspas duplas, e não pode sobrar vírgula no fim.",
  ],
  [
    /^Cannot mix BigInt and other types/,
    () => "`BigInt` e `Number` não se misturam na mesma conta. Converta um deles.",
  ],
  [/^Invalid array length$/, () => "O tamanho da lista ficou negativo, quebrado ou grande demais."],
  [/^Invalid time value$/, () => "A data é inválida. Confira o texto que virou `Date`."],
  [
    /^Failed to fetch$/,
    () => "A rede está bloqueada aqui dentro: `fetch` para fora não funciona nesta página.",
  ],
  // Sintaxe
  [
    /^missing \) after argument list$/,
    () => "Falta fechar um parêntese ou uma vírgula entre os argumentos da chamada.",
  ],
  [
    /^Invalid or unexpected token$/,
    () => "Há um texto sem fechar as aspas, ou um caractere que não faz parte da linguagem.",
  ],
  [/^Unterminated template literal$/, () => "Falta a crase que fecha o texto."],
  [
    /^Unexpected end of input$/,
    () => "O código acabou antes da hora: falta fechar uma chave, um parêntese ou um colchete.",
  ],
  [
    /^Missing initializer in (?:const|destructuring) declaration$/,
    () => "Toda `const` nasce com um valor: escreva `= …` na declaração.",
  ],
  [
    /^Unexpected token '(.+)'$/,
    ([, t]) =>
      `O \`${t}\` não cabia ali. Olhe logo antes dele: costuma faltar uma vírgula, um operador ou um sinal que fecha.`,
  ],
  [
    /^Unexpected identifier(?: '(.+)')?$/,
    ([, t]) =>
      `${t ? `O nome \`${t}\`` : "Um nome"} apareceu onde não devia. Costuma faltar uma vírgula, um operador ou aspas logo antes.`,
  ],
  [
    /^Unexpected (string|number|template string)$/,
    () => "Um valor apareceu onde não cabia. Costuma faltar vírgula ou operador logo antes.",
  ],
  [
    /^Unexpected strict mode reserved word$|^Unexpected reserved word$/,
    () =>
      "Uma palavra reservada foi usada como nome, ou há `await` dentro de uma função que não é `async`.",
  ],
  [/^await is only valid in/, () => "`await` só funciona dentro de função marcada com `async`."],
  [/^Illegal return statement$/, () => "`return` só funciona dentro de uma função."],
  [/^Illegal (break|continue)/, ([, w]) => `\`${w}\` só funciona dentro de um laço.`],
  [
    /^Invalid left-hand side in/,
    () =>
      "O lado esquerdo do `=` precisa ser uma variável ou propriedade. Para comparar, use `===`.",
  ],
  [
    /^Invalid shorthand property initializer$/,
    () => "Dentro de um objeto, o valor vem depois de `:`, não de `=`.",
  ],
  [/^Invalid regular expression/, () => "A expressão regular está malformada."],
  [
    /^Function statements require a function name$/,
    () => "Função declarada sozinha precisa de nome.",
  ],
];

/** `head` é a primeira linha do erro, por exemplo "TypeError: x is not a function". */
export function explainJs(head: string): string {
  const m = /^(?:Uncaught )?(?:([A-Za-z]*(?:Error|Exception)): )?([\s\S]*)$/.exec(head);
  const message = m?.[2] ?? head;
  for (const [re, say] of RULES) {
    const found = re.exec(message);
    if (found) return say([...found]);
  }
  if (m?.[1] === "SyntaxError") return "O JavaScript não entendeu esta linha.";
  return message.trim()
    ? `O programa lançou um erro que ninguém tratou: ${message.trim()}`
    : "O programa lançou um erro sem mensagem.";
}

/** Erro de sintaxe: aponta o sinal sem par quando é ele o culpado, em vez do fim do arquivo. */
export function explainSyntax(
  head: string,
  code: string,
  line: number | undefined,
): { message: string; line?: number } {
  const last = code.split("\n").length;
  const total = code.trimEnd().split("\n").length;
  const inside = line !== undefined && line >= 1 && line <= last;
  const odd = /Unexpected end of input|Unexpected token '?[)\]}]|missing \) after/.test(head);
  if (odd || !inside) {
    const pair = findUnbalanced(code);
    if (pair) {
      const opens = "([{".includes(pair.char);
      return {
        message: opens
          ? `O \`${pair.char}\` aberto na linha ${pair.line} não foi fechado.`
          : `Sobrou um \`${pair.char}\` na linha ${pair.line}: ele não fecha nada.`,
        line: pair.line,
      };
    }
  }
  return { message: explainJs(head), line: inside ? line : total };
}

/** O código usa módulos, que não fazem sentido num arquivo só. */
export const usesModules = (head: string) =>
  /Cannot use import statement|Unexpected token 'export'|import\.meta/.test(head);
