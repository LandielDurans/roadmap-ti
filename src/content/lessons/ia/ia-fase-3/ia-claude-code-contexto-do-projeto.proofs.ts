import type { LessonProofs } from "../../proofs";

const cabecalho = (miolo: string) => `regra = """---
${miolo}
---
- Migração aplicada não muda: crie outra.
- Valor de mensalidade em centavos.
"""

mostrar(regra)
`;

export const proofs: LessonProofs = {
  "linhas-que-nao-evitam-erro": {
    accept: [{ answer: ["3", "4", "7"] }],
    reject: [
      { why: "esquece a que ninguém consegue conferir", answer: ["3", "7"] },
      { why: "corta a armadilha da pasta `legado/`", answer: ["3", "4", "6", "7"] },
    ],
  },
  "cada-linha-na-sua-casa": {
    accept: [
      {
        answer: [
          "echo '- O servidor de teste usa a porta 4173' > CLAUDE.local.md",
          "echo 'Responda em tom direto, sem elogio.' > ~/.claude/CLAUDE.md",
          "grep -v -e 4173 -e 'tom direto' CLAUDE.md > novo.md",
          "mv novo.md CLAUDE.md",
          "echo '/CLAUDE.local.md' >> .gitignore",
        ],
      },
      {
        answer: [
          "cp CLAUDE.md CLAUDE.md.antigo",
          "grep porta CLAUDE.md | tee -a CLAUDE.local.md",
          "grep -i tom CLAUDE.md >> /home/ana/.claude/CLAUDE.md",
          "sed -i -e '/porta/d' -e '/tom direto/d' CLAUDE.md",
          "sed -i '1i CLAUDE.local.md' .gitignore",
        ],
      },
      {
        answer: [
          "grep 4173 CLAUDE.md >> CLAUDE.local.md",
          "grep 'tom direto' CLAUDE.md >> ~/.claude/CLAUDE.md",
          "sed -i -e '/4173/d' -e '/tom direto/d' CLAUDE.md",
          "echo '**/CLAUDE.local.md' >> .gitignore",
        ],
      },
    ],
    reject: [
      {
        why: "copia as linhas e esquece de tirar do arquivo da equipe",
        answer: [
          "grep 4173 CLAUDE.md >> CLAUDE.local.md",
          "grep 'tom direto' CLAUDE.md >> /home/ana/.claude/CLAUDE.md",
          "echo CLAUDE.local.md >> .gitignore",
        ],
      },
      {
        why: "apaga o `.gitignore` antigo com `>`",
        answer: [
          "grep 4173 CLAUDE.md >> CLAUDE.local.md",
          "grep 'tom direto' CLAUDE.md >> /home/ana/.claude/CLAUDE.md",
          "sed -i -e '/4173/d' -e '/tom direto/d' CLAUDE.md",
          "echo CLAUDE.local.md > .gitignore",
        ],
      },
      {
        why: "põe o tom no arquivo local, que só vale neste projeto",
        answer: [
          "grep -e 4173 -e 'tom direto' CLAUDE.md >> CLAUDE.local.md",
          "sed -i -e '/4173/d' -e '/tom direto/d' CLAUDE.md",
          "echo CLAUDE.local.md >> .gitignore",
        ],
      },
      {
        why: "copia o arquivo inteiro para os dois destinos, com as linhas da equipe",
        answer: [
          "cp CLAUDE.md CLAUDE.local.md",
          "cp CLAUDE.md ~/.claude/CLAUDE.md",
          "sed -i -e '/4173/d' -e '/tom direto/d' CLAUDE.md",
          "echo CLAUDE.local.md >> .gitignore",
        ],
      },
      {
        why: "leva o arquivo inteiro e deixa a equipe sem nada",
        answer: [
          "cp CLAUDE.md /home/ana/.claude/CLAUDE.md",
          "mv CLAUDE.md CLAUDE.local.md",
          "echo CLAUDE.local.md >> .gitignore",
        ],
      },
    ],
  },
  "a-regra-do-banco": {
    accept: [
      { answer: cabecalho('paths: ["migracoes/**/*.sql", "src/banco/**/*.js"]') },
      { answer: cabecalho("paths: 'src/banco/**/*.js, migracoes/**/*.sql'") },
      { answer: cabecalho("paths:\n- src/banco/**/*.js\n- /migracoes/**/*.sql") },
      {
        answer: cabecalho(
          'paths:\n  - "src/banco/*.js"\n  - "src/banco/**/*.js"\n  - "migracoes/*.sql"\n  - "migracoes/**/*.sql"',
        ),
      },
      { answer: cabecalho('paths:\n  - "{src/banco/**/*.js,migracoes/**/*.sql}"') },
    ],
    reject: [
      { why: "só pega o primeiro nível do banco", swap: [["src/banco/**/*.js", "src/banco/*.js"]] },
      {
        why: "só pega o primeiro nível das migrações",
        swap: [["migracoes/**/*.sql", "migracoes/*.sql"]],
      },
      {
        why: "lista os arquivos da tela em vez da pasta",
        answer: cabecalho(
          'paths:\n  - "src/banco/conexao.js"\n  - "src/banco/consultas/cantores.js"\n  - "src/banco/consultas/2027/marco.js"\n  - "migracoes/011_mensalidade.sql"\n  - "migracoes/antigas/002_naipes.sql"',
        ),
      },
      {
        why: "pega `.sql` de outras pastas, que a tela não mostra",
        swap: [["migracoes/**/*.sql", "{migracoes,src,tests,legado}/**/*.sql"]],
      },
      { why: "pega `.sql` de qualquer pasta", swap: [["migracoes/**/*.sql", "**/*.sql"]] },
      { why: "pega tudo em `src/banco`, até texto", swap: [["src/banco/**/*.js", "src/banco/**"]] },
      { why: "padrão com `*` na frente e sem aspas", swap: [['"migracoes/**/*.sql"', "**/*.sql"]] },
      { why: "tira o cabeçalho e a regra vale sempre", answer: cabecalho("") },
      {
        why: "apaga uma das orientações do corpo",
        swap: [["- Valor de mensalidade em centavos.\n", ""]],
      },
    ],
  },
  "o-que-riscar": {
    accept: [{ answer: ["4", "6"] }],
    reject: [
      { why: "deixa passar as melhorias gerais", answer: ["4"] },
      { why: "risca o teste", answer: ["4", "7"] },
    ],
  },
  "depois-do-clear": {
    accept: [{ answer: "16.000" }, { answer: "16000 tokens" }],
    reject: [
      { why: "acha que a conversa nova começa em zero", answer: "0" },
      { why: "esquece o `CLAUDE.md`, que é lido de novo", answer: "8700" },
      { why: "soma tudo", answer: "128000" },
    ],
  },
  "o-arquivo-do-davi": {
    accept: [
      {
        answer: `Rodar testes com npm test -- --run (sem isso trava)
O banco guarda dinheiro em centavos
legado/ é usado pela rotina noturna, nunca remover`,
      },
      {
        answer: `# Coral
## Comandos
npm test -- --run
## Armadilhas
* valor da mensalidade: 4550 quer dizer 45,50
* mantenha a pasta legado, o processo da madrugada importa arquivos dela`,
      },
      {
        answer: `- Use \`npm test -- --run\`; \`npm test\` sozinho não termina.
- Grave mensalidade como inteiro de centavos (45,50 vira 4550).
- \`legado/\` está em uso pela rotina da madrugada. Não apague.
- Se um teste falhar, mostre a saída antes de mudar o código.`,
      },
    ],
    reject: [
      {
        why: "mantém a linguagem do projeto",
        swap: [["# Sistema do coral\n", "# Sistema do coral\n- Projeto em JavaScript\n"]],
      },
      {
        why: "mantém o pedido que ninguém confere",
        swap: [["# Sistema do coral\n", "# Sistema do coral\n- Escreva código limpo\n"]],
      },
      { why: "dá o comando que trava", swap: [["npm test -- --run", "npm test"]] },
      {
        why: "protege a pasta sem dizer o motivo",
        swap: [[": a rotina da madrugada importa de lá", ""]],
      },
      {
        why: "esquece os centavos",
        swap: [["em centavos, número inteiro: 4550, nunca 45,50", "com cuidado"]],
      },
      {
        why: "passa do tamanho",
        swap: [
          ["# Sistema do coral", `# Sistema do coral ${"com a história de cada erro ".repeat(15)}`],
        ],
      },
    ],
  },
};
