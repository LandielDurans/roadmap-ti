import type { LessonProofs } from "../../proofs";

const PASTAS = "mkdir -p lavanderia/publico";
const LISTA = "printf 'node_modules\\n.env\\n*.db\\n' > lavanderia/.gitignore";
const ARQUIVOS = [
  PASTAS,
  "mv teste-velho/servidor.js lavanderia/",
  "mv teste-velho/.env lavanderia/",
  "mv teste-velho/index.html lavanderia/publico/",
];

export const proofs: LessonProofs = {
  "cada-arquivo-no-seu-lugar": {
    accept: [
      {
        // Entrando nas pastas, uma de cada vez, e copiando em vez de mover.
        answer: [
          "mkdir lavanderia",
          "cd lavanderia",
          "mkdir publico",
          "cp ../Downloads/servidor.js .",
          "mv ../Downloads/index.html publico",
        ],
      },
    ],
    reject: [
      {
        why: "leva o boleto e a foto junto",
        answer: [
          PASTAS,
          "mv Downloads/* lavanderia/",
          "mv lavanderia/index.html lavanderia/publico/",
        ],
      },
      {
        why: "os dois arquivos na mesma pasta",
        answer: [PASTAS, "mv Downloads/servidor.js Downloads/index.html lavanderia/"],
      },
      {
        why: "a pasta `publico` ficou fora de `lavanderia`",
        answer: [
          "mkdir lavanderia publico",
          "mv Downloads/servidor.js lavanderia/",
          "mv Downloads/index.html publico/",
        ],
      },
    ],
  },
  "preencha-a-ficha": {
    accept: [{ answer: ["type", "--watch", "./mural.js", "run"] }],
    reject: [
      { why: "copia o programa da lavanderia", answer: ["type", "--watch", "servidor.js", "run"] },
      { why: "sem reiniciar sozinho", answer: ["type", "--dev", "mural.js", "run"] },
    ],
  },
  "o-que-sobra-na-lista": {
    accept: [{ answer: "?? .gitignore\n?? publico/\n?? servidor.js" }],
    reject: [
      { why: "esquece o próprio `.gitignore`", answer: "?? publico/\n?? servidor.js" },
      {
        why: "deixa o banco na lista",
        answer: "?? .gitignore\n?? lavanderia.db\n?? publico/\n?? servidor.js",
      },
    ],
  },
  "o-numero-do-kill": {
    accept: [{ answer: "2188" }],
    reject: [
      { why: "o número da porta", answer: "3000" },
      { why: "o PID do caderno", answer: "2102" },
    ],
  },
  "a-pasta-que-veio-do-leo": {
    accept: [
      {
        // Copia, escreve a lista linha a linha, com barra, e encerra pela porta.
        answer: [
          PASTAS,
          "cp teste-velho/servidor.js teste-velho/.env lavanderia",
          "cp teste-velho/index.html lavanderia/publico",
          "cd lavanderia",
          "echo 'node_modules/' > .gitignore",
          "echo '.env' >> .gitignore",
          "echo '*.db' >> .gitignore",
          "fuser -k 3000/tcp",
        ],
      },
      {
        // Leva a pasta inteira e separa depois.
        answer: [
          "cp -r teste-velho lavanderia",
          "mkdir lavanderia/publico",
          "mv lavanderia/index.html lavanderia/publico",
          "printf '# bibliotecas\\n/node_modules\\n\\n*.db\\n.env*\\n' > lavanderia/.gitignore",
          "kill -9 2188",
        ],
      },
      {
        // Outras formas que o Git entende, e o PID achado pela porta.
        answer: [
          ...ARQUIVOS,
          "printf '**/node_modules/*\\n**/.env\\n**/*.db\\n' > lavanderia/.gitignore",
          "kill $(lsof -ti :3000)",
        ],
      },
    ],
    reject: [
      { why: "encerra todo programa Node", answer: [...ARQUIVOS, LISTA, "pkill node"] },
      { why: "encerra o programa errado", answer: [...ARQUIVOS, LISTA, "kill 2101"] },
      { why: "não libera a porta", answer: [...ARQUIVOS, LISTA] },
      {
        why: "esquece o `.env`, que o `ls` não mostra",
        answer: [
          PASTAS,
          "mv teste-velho/*.js lavanderia/",
          "mv teste-velho/*.html lavanderia/publico/",
          LISTA,
          "kill 2188",
        ],
      },
      {
        why: "o segredo foi parar na pasta entregue ao visitante",
        answer: [...ARQUIVOS, "cp lavanderia/.env lavanderia/publico/", LISTA, "kill 2188"],
      },
      {
        why: "a lista ignora só as bibliotecas",
        answer: [...ARQUIVOS, "echo node_modules > lavanderia/.gitignore", "kill 2188"],
      },
      {
        why: "os três nomes na mesma linha",
        answer: [...ARQUIVOS, "echo 'node_modules .env *.db' > lavanderia/.gitignore", "kill 2188"],
      },
      {
        why: "ignora um banco pelo nome, e o próximo escapa",
        answer: [
          ...ARQUIVOS,
          "printf 'node_modules\\n.env\\nlavanderia.db\\n' > lavanderia/.gitignore",
          "kill 2188",
        ],
      },
      {
        why: "a lista ficou fora da pasta do projeto",
        answer: [...ARQUIVOS, "printf 'node_modules\\n.env\\n*.db\\n' > .gitignore", "kill 2188"],
      },
    ],
  },
};
