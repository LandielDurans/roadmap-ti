import type { LessonProofs } from "../../proofs";

const regras = (miolo: string) => `configuracao = """
{ "permissions": ${miolo} }
"""

mostrar(configuracao)
`;

export const proofs: LessonProofs = {
  "a-etapa-que-faltou": {
    accept: [{ answer: ["5"] }],
    reject: [
      { why: "marca a edição, que aconteceu mesmo", answer: ["4"] },
      { why: "marca o diagnóstico, que veio da leitura", answer: ["3"] },
    ],
  },
  "o-pedido-da-inscricao": {
    accept: [
      {
        answer:
          "Nomes com acento são recusados na inscrição (aparece nome inválido). Veja em src/inscricao. Deixe a página de pagamento como está. Rode os testes no fim e cole a saída aqui.",
      },
      {
        answer: `Problema: José e Conceição não conseguem se inscrever.
Lugar: @src/inscricao
Limite: mexa somente em src/inscricao; pagamento fica intocado.
Pronto quando: um teste com José passar. Traga o resultado do comando.`,
      },
      {
        answer:
          "O formulário barra quem se chama José. Olhe src/inscrição, sem encostar em nada da página de pagamento. Quando terminar, preencha o formulário com José e me mande uma captura de tela da inscrição aceita.",
      },
      {
        answer:
          "O cadastro não funciona para nomes com til ou cedilha. Procure em src/inscricao/. Nenhuma mudança na tela de pagamento, que está em teste com o banco. Execute a verificação e apresente o que apareceu no terminal.",
      },
      {
        answer:
          "Quem se chama José ou Conceição vê nome inválido ao se inscrever. O código está em src/inscricao. Não toque na página de pagamento. Para provar, preencha o formulário com esses dois nomes e me mostre a tela de confirmação.",
      },
    ],
    reject: [
      {
        why: "só pede para corrigir, com o lugar",
        answer:
          "Corrija o formulário de inscrição que fica em src/inscricao, por favor, e capriche no resultado final para os sócios.",
      },
      {
        why: "esquece a página de pagamento",
        swap: [["Não altere a página de pagamento.\n", ""]],
      },
      {
        why: "não diz onde olhar",
        swap: [["Olhe src/inscricao e ache", "Ache"]],
      },
      {
        why: "termina em `me avise`, sem prova",
        answer:
          "Quem se chama José vê nome inválido na inscrição. Olhe src/inscricao e não mexa na página de pagamento. Quando estiver pronto, me avise.",
      },
      {
        why: "copia as frases da Marta e termina em aviso, sem prova",
        answer:
          "José e Conceição preenchem o formulário e aparece nome inválido. Olhe src/inscricao. A página de pagamento está em revisão com o banco, não encoste nela. Me mande um aviso quando terminar.",
      },
      {
        why: "não conta o sintoma",
        answer:
          "Melhore src/inscricao sem tocar na página de pagamento. Escreva um teste e mostre o comando e a saída.",
      },
    ],
  },
  "quem-decide-aqui": {
    accept: [
      { answer: "roda\nroda\npergunta\nmodo\nnega\npergunta\n" },
      { answer: "Roda\nroda\npergunta\nmodo\nnega\npergunta" },
      { answer: "a) roda\nb) roda\nc) pergunta\nd) modo\ne) nega\nf) pergunta" },
      { answer: "A: roda\nB: roda\nC: pergunta\nD: modo\nE: nega\nF: pergunta" },
      { answer: "A) Roda\nB) Roda\nC) Pergunta\nD) Modo\nE) Nega\nF) Pergunta" },
      { answer: "a: roda\nb: roda\nc: pergunta\nd: modo\ne: nega\nf: pergunta" },
    ],
    reject: [
      {
        why: "acha que a regra liberada vence a que pergunta",
        answer: "roda\nroda\nroda\nmodo\nnega\nroda",
      },
      {
        why: "trata a regra exata como se tivesse `*`",
        answer: "roda\nroda\npergunta\nroda\nnega\npergunta",
      },
    ],
  },
  "so-o-que-ela-nao-pediu": {
    accept: [
      { answer: ["cp antes/estilo.css site/", "cp -r antes/dados site/"] },
      {
        answer: [
          "cp site/datas.js /tmp/datas.js",
          "cp -r antes/. site/",
          "cp /tmp/datas.js site/datas.js",
        ],
      },
      {
        answer: [
          "cd site",
          "sed -i 's/navy/darkred/' estilo.css",
          "cat ../antes/dados/sessoes.csv > dados/sessoes.csv",
        ],
      },
    ],
    reject: [
      { why: "volta a pasta inteira e perde a correção", answer: ["cp -r antes/. site/"] },
      { why: "volta a cor e esquece o arquivo apagado", answer: ["cp antes/estilo.css site/"] },
      {
        why: "cria a planilha vazia",
        answer: ["cp antes/estilo.css site/", "touch site/dados/sessoes.csv"],
      },
      {
        why: "apaga a cópia para as pastas ficarem iguais",
        answer: ["rm -r antes", "cp -r site antes"],
      },
    ],
  },
  "as-regras-do-cineclube": {
    accept: [
      {
        answer: regras(`{
  "deny": ["Edit(./dados/socios.csv)", "Read(./segredos/**)", "Read(./.env)"],
  "ask": ["Bash(git push:*)", "Bash(npm install *)"],
  "allow": ["Bash(npm run build *)", "Bash(npm test *)"],
  "defaultMode": "default"
}`),
      },
      {
        answer: regras(`{
  "allow": ["Bash(npm run build)", "Bash(npm test)", "Read"],
  "ask": ["Bash(git push*)"],
  "deny": ["Read(**/.env)", "Read(/segredos/)", "Edit(/dados/**)"]
}`),
      },
      {
        answer: regras(`{
  "allow": ["Bash(npm *)"],
  "ask": ["Bash(git push *)"],
  "deny": ["Bash(npm install *)", "Read(.env)", "Read(segredos)", "Edit(dados/*.csv)"]
}`),
      },
    ],
    reject: [
      {
        why: "deixa `npm *` liberado",
        swap: [['"Bash(npm test)", "Bash(npm run build)"', '"Bash(npm *)"']],
      },
      { why: "`git push` sem `*`", swap: [["git push *", "git push"]] },
      {
        why: "nega o `git push` em vez de perguntar",
        swap: [
          ['"ask": ["Bash(git push *)"]', '"ask": []'],
          ['"deny": [', '"deny": ["Bash(git push *)", '],
        ],
      },
      { why: "esquece a pasta `segredos/`", swap: [['"Read(segredos/**)", ', ""]] },
      {
        why: "protege só o primeiro nível de `segredos/`, com um nome fixo",
        swap: [["segredos/**", "segredos/banco.txt"]],
      },
      {
        why: "nega só a ferramenta `Write`, e `Edit` continua livre",
        swap: [["Edit(dados/socios.csv)", "Write"]],
      },
      {
        why: "com outro `*` na regra, `git push` sozinho escapa",
        swap: [["Bash(git push *)", "Bash(* push *)"]],
      },
      {
        why: "nega toda edição, e o projeto deixa de ser editável",
        swap: [["Edit(dados/socios.csv)", "Edit"]],
      },
      { why: "usa `Write(caminho)`, que não casa", swap: [["Edit(dados", "Write(dados"]] },
      { why: "nega também a leitura da planilha", swap: [["Edit(dados", "Read(dados"]] },
      { why: "nega toda leitura", swap: [["Read(.env)", "Read"]] },
      { why: "JSON sem a vírgula", swap: [['build)"],', 'build)"]']] },
    ],
  },
};
