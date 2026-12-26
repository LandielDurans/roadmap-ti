// Exceções explicadas em português para quem está começando. A mensagem original vai junto.
const has = (s: string | null, re: RegExp): RegExpExecArray | null =>
  s === null ? null : re.exec(s);

const nullWhat = (m: string | null): string => {
  const who =
    has(m, /because "(.+)" is null$/)?.[1] ??
    has(m, /because the return value of "(.+)" is null$/)?.[1];
  const ret = has(m, /because the return value of/);
  if (!who) return "";
  if (who.startsWith("<local")) return "";
  if (ret) return ` O método \`${who}\` devolveu \`null\`.`;
  return ` Aqui, \`${who}\` vale \`null\`: não aponta para objeto nenhum.`;
};

/**
 * `cls` é o nome completo da exceção; `m`, a mensagem dela. `user`: a exceção foi criada ou lançada
 * pela própria pessoa, então a causa mais comum não se aplica.
 */
export function explain(cls: string, m: string | null, user: boolean): string {
  const name = cls.slice(cls.lastIndexOf(".") + 1).replace(/^.*\$/, "");
  const said = m ? ` com a mensagem "${m}"` : "";
  if (user) return `o programa lançou \`${name}\`${said}, e nenhum \`catch\` tratou.`;
  const idx = has(m, /^Index (-?\d+) out of bounds for length (\d+)$/);
  const where = (what: string): string => {
    if (!idx) return "";
    const n = Number(idx[2]);
    return n === 0
      ? `a posição ${idx[1]} não existe: ${what} está vazi${what.endsWith("a") || what.includes("lista") ? "a" : "o"}.`
      : `a posição ${idx[1]} não existe: ${what} tem tamanho ${n}, então as posições vão de 0 a ${n - 1}.`;
  };
  switch (name) {
    case "NullPointerException":
      return `o código tentou usar algo que vale \`null\`.${nullWhat(m)} Confira se a variável recebeu um objeto antes desta linha.`;
    case "ArrayIndexOutOfBoundsException":
      return (
        where("o array") ||
        `o código usou uma posição que não existe no array (${m ?? "sem detalhe"}).`
      );
    case "StringIndexOutOfBoundsException":
      return (
        where("o texto") ||
        `o código pediu um trecho do texto que não existe (${m ?? "sem detalhe"}). Confira o começo e o fim contra \`length()\`.`
      );
    case "IndexOutOfBoundsException":
      return (
        where("a lista") || `o código usou uma posição que não existe (${m ?? "sem detalhe"}).`
      );
    case "ArithmeticException":
      if (m === "/ by zero")
        return "divisão de inteiro por zero, e o Java não tem resultado para isso. Teste o divisor antes de dividir.";
      if (m?.startsWith("Non-terminating"))
        return "a divisão de `BigDecimal` dá dízima, e o Java não escolhe onde cortar. Informe as casas e o arredondamento: `a.divide(b, 2, RoundingMode.HALF_UP)`.";
      if (m === "Rounding necessary")
        return "o ajuste de escala perderia casas decimais. Informe o arredondamento, como `RoundingMode.HALF_UP`.";
      return `a conta não tem resultado válido${said}.`;
    case "ClassCastException": {
      const c = has(m, /^class (\S+) cannot be cast to class (\S+)/);
      const s = (t: string): string => t.slice(t.lastIndexOf(".") + 1);
      return c
        ? `o objeto é um \`${s(c[1] as string)}\`, e a conversão pediu \`${s(c[2] as string)}\`. Teste antes com \`instanceof\`.`
        : "o objeto não é do tipo pedido na conversão.";
    }
    case "NumberFormatException": {
      const t = has(m, /^For input string: "([\s\S]*)"/);
      return t
        ? `o texto "${t[1]}" não é um número que este método saiba ler. Espaço, vírgula e letra também contam.`
        : `o texto não é um número válido${said}.`;
    }
    case "InputMismatchException":
      return "o `Scanner` esperava um número e encontrou outra coisa na entrada.";
    case "NoSuchElementException":
      if (m === "No line found") return "o código pediu mais uma linha, mas a entrada já acabou.";
      if (m === "No value present")
        return "o `Optional` está vazio. Use `orElse(...)` ou teste com `isPresent()` antes de pegar o valor.";
      return "o código pediu mais um elemento, mas não havia nenhum: coleção vazia ou entrada que já acabou.";
    case "ConcurrentModificationException":
      return "a coleção mudou de tamanho enquanto o `for` andava por ela. Use `removeIf`, um `Iterator` com `remove()`, ou junte as mudanças e aplique depois do laço.";
    case "UnsupportedOperationException":
      return `esta coleção não aceita mudança${said}. \`List.of\`, \`Set.of\`, \`Map.of\` e \`toList()\` devolvem coleções fixas: copie com \`new ArrayList<>(lista)\` para poder mudar.`;
    case "NegativeArraySizeException":
      return `o tamanho do array ficou negativo (${m ?? ""}).`;
    case "ArrayStoreException":
      return `o array guarda outro tipo de objeto e recusou um \`${m ?? ""}\`.`;
    case "StackOverflowError":
      return "a pilha de chamadas encheu: um método chamou a si mesmo sem parar. Confira o caso que encerra a recursão.";
    case "OutOfMemoryError":
      return "o programa pediu mais memória do que existe. Procure um laço que só acumula ou um tamanho grande demais.";
    case "IllegalFormatConversionException": {
      const c = has(m, /^(.) != (.+)$/);
      return c
        ? `no \`format\`, \`%${c[1]}\` não combina com um valor \`${(c[2] as string).slice((c[2] as string).lastIndexOf(".") + 1)}\`. Inteiro usa \`%d\`, decimal usa \`%f\` e texto usa \`%s\`.`
        : "o `format` recebeu um valor do tipo errado.";
    }
    case "MissingFormatArgumentException":
      return "o texto do `format` tem mais marcadores do que valores depois dele.";
    case "UnknownFormatConversionException":
      return `o \`format\` não conhece um dos marcadores${said}. Para escrever o sinal de porcentagem, use \`%%\`.`;
    case "PatternSyntaxException":
      return `a expressão regular está mal escrita: ${m?.split("\n")[0] ?? ""}. Em \`split\` e \`replaceAll\`, caracteres como \`.\`, \`|\`, \`*\`, \`+\` e \`(\` têm significado próprio: escreva \`\\\\.\`, \`\\\\|\` e assim por diante.`;
    case "DateTimeException":
    case "DateTimeParseException":
      return `a data ou o horário não existe ou está em outro formato${said}.`;
    case "ExceptionInInitializerError":
      return "um campo `static` ou bloco `static` falhou quando a classe foi carregada. A causa está no `Caused by` da mensagem original.";
    case "CloneNotSupportedException":
      return "a classe não implementa `Cloneable`, então não dá para clonar.";
    case "ArrayIndexOutOfBounds":
      return where("o array");
    default:
      return `o programa lançou \`${name}\`${said}, e nenhum \`catch\` tratou.`;
  }
}
