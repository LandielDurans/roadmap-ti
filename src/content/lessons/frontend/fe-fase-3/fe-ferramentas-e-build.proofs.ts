import type { LessonProofs } from "../../proofs";

const CARET = "b > menor || (b === menor && c >= correcao)";
const FRASE = "achados.push(`" + "$" + "{nome} em " + "$" + "{arquivo.nome}`)";
const ACHADOS = "grep -rl sk-bilhete-91c2e7 dist > ~/achados.txt";
const TROCA = `sed -i "s/^VITE_CHAVE_DA_BILHETERIA=.*/CHAVE_DA_BILHETERIA=$(cat ~/chave-nova.txt)/" .env`;

export const proofs: LessonProofs = {
  "o-que-a-faixa-aceita": {
    accept: [
      // Monta o limite de cima e compara como lista.
      {
        answer: `function serve(faixa, versao) {
  const nums = (t) => t.replace(/^[~^]/, "").split(".").map((n) => parseInt(n, 10));
  const compara = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  const [de, v] = [nums(faixa), nums(versao)];
  let ate = [de[0], de[1], de[2] + 1];
  if (faixa[0] === "~" || (faixa[0] === "^" && de[0] === 0)) ate = [de[0], de[1] + 1, 0];
  else if (faixa[0] === "^") ate = [de[0] + 1, 0, 0];
  return compara(v, de) >= 0 && compara(v, ate) < 0;
}`,
      },
      // Um número só, com espaço de sobra para cada parte.
      {
        answer: `const peso = (t) => t.split(".").reduce((soma, n) => soma * 100000 + Number(n), 0);
const serve = (faixa, versao) => {
  if (/^\\d/.test(faixa)) return faixa === versao;
  const base = faixa.slice(1);
  const fixos = faixa.startsWith("~") || base.startsWith("0.") ? 2 : 1;
  const inicio = (t) => t.split(".").slice(0, fixos).join(".");
  return inicio(base) === inicio(versao) && peso(versao) >= peso(base);
};`,
      },
    ],
    reject: [
      {
        why: "compara como texto",
        swap: [
          [`versao.split(".").map(Number)`, `versao.split(".")`],
          [`.split(".").map(Number);\n  const [a`, `.split(".");\n  const [a`],
        ],
      },
      {
        why: "recusa a menor mais nova com correção menor",
        swap: [[CARET, "b >= menor && c >= correcao"]],
      },
      { why: "aceita versão mais velha", swap: [[CARET, "true"]] },
      { why: "esquece a regra do zero", swap: [[` || maior === 0`, ""]] },
      { why: "trata `~` como `^`", swap: [[`sinal === "~" || maior === 0`, "maior === 0"]] },
      {
        why: "aceita o próximo número maior",
        swap: [
          [
            "if (a !== maior) return false;",
            "if (a > maior) return true;\n  if (a < maior) return false;",
          ],
        ],
      },
      {
        why: "sem sinal, aceita mais novas",
        swap: [["b === menor && c === correcao", "b === menor && c >= correcao"]],
      },
    ],
  },
  "o-cartaz-que-ficou-em-casa": {
    accept: [{ answer: ["9"] }],
    reject: [
      { why: "o `import` o build enxerga", answer: ["2"] },
      { why: "criar o elemento funciona igual", answer: ["8"] },
    ],
  },
  "quantos-testes-ate-o-culpado": {
    accept: [{ answer: "6" }, { answer: "6 testes" }],
    reject: [
      { why: "metade não é o fim da busca", answer: "32" },
      { why: "um por um", answer: "64" },
      { why: "conta um corte a mais", answer: "7" },
    ],
  },
  "o-alarme-de-segredo": {
    accept: [
      {
        answer: `const vazou = (ambiente, arquivos) =>
  Object.keys(ambiente)
    .filter((n) => ambiente[n].length >= 8)
    .flatMap((n) => arquivos.filter((a) => a.texto.indexOf(ambiente[n]) !== -1).map((a) => n + " em " + a.nome));`,
      },
      {
        answer: `function vazou(ambiente, arquivos) {
  const lista = new Set();
  for (const nome in ambiente) {
    arquivos.forEach(({ nome: arquivo, texto }) => {
      if (ambiente[nome].length > 7 && texto.split(ambiente[nome]).length > 1) lista.add([nome, "em", arquivo].join(" "));
    });
  }
  return [...lista];
}`,
      },
    ],
    reject: [
      {
        why: "só olha quem tem prefixo",
        swap: [
          [
            "if (valor.length < 8) continue;",
            `if (valor.length < 8 || !nome.startsWith("VITE_")) continue;`,
          ],
        ],
      },
      { why: "valor curto dispara", swap: [["    if (valor.length < 8) continue;\n", ""]] },
      { why: "ignora o de 8 letras", swap: [["valor.length < 8", "valor.length <= 8"]] },
      {
        why: "o valor vira expressão regular",
        swap: [["arquivo.texto.includes(valor)", "arquivo.texto.match(valor)"]],
      },
      {
        why: "mostra o segredo no registro",
        swap: [[FRASE, FRASE.replace("nome} em", "nome}=" + "$" + "{valor} em")]],
      },
      {
        why: "para no primeiro arquivo",
        swap: [
          [
            "arquivo.nome}`);",
            "arquivo.nome}`) && achados.length && (() => {})();\n      if (achados.length) break;",
          ],
        ],
      },
      {
        why: "uma linha por aparição",
        swap: [
          [
            "if (arquivo.texto.includes(valor)) achados",
            "for (const _ of arquivo.texto.split(valor).slice(1)) achados",
          ],
        ],
      },
    ],
  },
  "a-chave-que-foi-ao-ar": {
    accept: [
      // Caminhos completos, `.env` reescrito, trava lida com `awk`.
      {
        answer: [
          "find ~/festival/dist -type f -exec grep -l 91c2e7 {} + | sort > ~/achados.txt",
          "nova=$(cat ~/chave-nova.txt)",
          `printf 'VITE_TITULO=Festival do Rio Negro\\nCHAVE_DA_BILHETERIA="%s"\\n' "$nova" > .env`,
          "printf '.env*\\n' | tee -a .gitignore",
          `awk -F'"' '/node_modules\\/date-fns"/ {f=1} f && /"version"/ {print $4; exit}' package-lock.json > ~/versao.txt`,
          "rm -rf dist/",
        ],
      },
      // De dentro de `dist`, com `sed` para apagar e `cat` para acrescentar.
      {
        answer: [
          "cd dist",
          "grep -rl 'sk-bilhete-91c2e7' . > ../../achados.txt",
          "cd ..",
          "sed -i /VITE_CHAVE/d .env",
          'echo "CHAVE_DA_BILHETERIA=$(< ~/chave-nova.txt)" >> .env',
          "echo /.env >> .gitignore",
          "grep -oP 'date-fns-\\K[0-9.]+(?=\\.tgz)' package-lock.json > ~/versao.txt",
          "rm -r dist",
        ],
      },
    ],
    reject: [
      {
        why: "apaga `dist` antes de procurar",
        answer: [
          "rm -r dist",
          ACHADOS,
          TROCA,
          "echo .env >> .gitignore",
          "echo 4.4.0 > ~/versao.txt",
        ],
      },
      {
        why: "anota o pedido, e não o que foi travado",
        answer: [
          ACHADOS,
          TROCA,
          "echo .env >> .gitignore",
          "echo 4.1.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
      {
        why: "a chave nova continua com o prefixo público",
        answer: [
          ACHADOS,
          'sed -i "s/sk-bilhete-91c2e7/$(cat ~/chave-nova.txt)/" .env',
          "echo .env >> .gitignore",
          "echo 4.4.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
      {
        why: "a chave antiga continua no `.env`",
        answer: [
          ACHADOS,
          'echo "CHAVE_DA_BILHETERIA=$(cat ~/chave-nova.txt)" >> .env',
          "echo .env >> .gitignore",
          "echo 4.4.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
      {
        why: "perde o que o Git já ignorava",
        answer: [
          ACHADOS,
          TROCA,
          "echo .env > .gitignore",
          "echo 4.4.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
      {
        why: "lista as linhas, e não os arquivos",
        answer: [
          "grep -r sk-bilhete-91c2e7 dist > ~/achados.txt",
          TROCA,
          "echo .env >> .gitignore",
          "echo 4.4.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
      {
        why: "tira o prefixo de tudo, até do título",
        answer: [
          ACHADOS,
          'sed -i "s/^VITE_//; s/sk-bilhete-91c2e7/$(cat ~/chave-nova.txt)/" .env',
          "echo .env >> .gitignore",
          "echo 4.4.0 > ~/versao.txt",
          "rm -r dist",
        ],
      },
    ],
  },
};
