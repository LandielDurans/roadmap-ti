import type { LessonProofs } from "../../proofs";

/** Escreve o total.sh inteiro. */
const total = (...linhas: string[]) => [
  "cat > total.sh <<'FIM'",
  "#!/bin/bash",
  "valor=$1",
  ...linhas,
  "FIM",
];
const DESCONTO = `desconto=\${2:-0}`;
const FRETE = ["frete=20", 'if [ "$valor" -ge 150 ]; then frete=0; fi'];
const CONCLUI = ["git add total.sh", "git commit"];

export const proofs: LessonProofs = {
  "a-mensagem-que-explica": {
    accept: [
      {
        answer:
          "fix: cobra zero de frete em pedidos de 150 reais\n\nO site promete frete grátis a partir de 150, mas quem fechava nesse valor pagava 20.",
      },
      {
        answer:
          "fix(frete): considera o limite exato do frete grátis\n\nA regra divulgada inclui os 150 reais. Uma cliente foi cobrada e abriu o chamado 57.\n\nCloses #57",
      },
      {
        answer:
          "Fix(entrega): frete grátis vale também no limite\n\n- o anúncio diz a partir de 150\n- o código cobrava de quem gastava exatamente isso (chamado 57)",
      },
    ],
    reject: [
      { why: "só o título", answer: "fix(frete): inclui o pedido de 150 no frete grátis" },
      {
        why: "sem linha em branco entre título e corpo",
        swap: [["frete grátis\n\nA loja", "frete grátis\nA loja"]],
      },
      {
        why: "sem o tipo",
        swap: [["fix(frete): inclui", "Inclui"]],
      },
      {
        why: "o corpo repete o diff e não diz o motivo",
        answer:
          "fix(frete): troca o operador da comparação\n\nTroca `-gt` por `-ge` na linha 4 do arquivo frete.sh, dentro do if.",
      },
      {
        why: "título comprido demais",
        swap: [
          [
            "inclui o pedido de 150 no frete grátis",
            "inclui o pedido de exatos 150 reais na regra do frete grátis que a loja anuncia",
          ],
        ],
      },
    ],
  },
  "dois-assuntos-dois-commits": {
    accept: [
      // Começa pelo .gitignore, e daí `git add` fica seguro.
      {
        answer: [
          "printf '.env\\n' > .gitignore",
          "git add .gitignore",
          'git commit -m "chore: ignora as senhas locais"',
          "git add LEIAME.txt",
          'git commit -m "docs: corrige o ramal de dúvidas"',
          'git commit -am "fix(frete): frete grátis em exatos 150"',
        ],
      },
      // Juntou tudo, percebeu e separou.
      {
        answer: [
          "git add frete.sh LEIAME.txt",
          'git commit -m "mudanças da semana"',
          "git reset HEAD~1",
          "git add frete.sh",
          'git commit -m "corrige o limite do frete grátis"',
          "git add LEIAME.txt",
          'git commit -m "atualiza o ramal no LEIAME"',
          "echo '/.env' >> .gitignore",
          "git add -A",
          'git commit -m "não versiona o arquivo de senhas"',
        ],
      },
      // Tirou o arquivo errado do stage e corrigiu a mensagem.
      {
        answer: [
          "git add .",
          "git restore --staged .env LEIAME.txt",
          "git commit -m ajuste",
          'git commit --amend -m "fix: inclui 150 no frete grátis"',
          "echo '*.env' > .gitignore",
          "git add .gitignore",
          'git commit -m "chore: ignora arquivos .env"',
          "git add LEIAME.txt",
          'git commit -m "docs: ramal novo do suporte"',
        ],
      },
      // Títulos curtos, e um que começa pela palavra ajuste e diz o que ajustou.
      {
        answer: [
          "echo .env > .gitignore",
          "git add .gitignore",
          "git commit -m 'Ignora o .env'",
          "git add LEIAME.txt",
          "git commit -m 'Troca o ramal'",
          "git add frete.sh",
          "git commit -m 'Ajuste do frete grátis: inclui pedidos de 150'",
        ],
      },
    ],
    reject: [
      {
        why: "título com verbo, e ainda sem dizer o quê",
        answer: [
          "echo .env > .gitignore",
          "git add .gitignore",
          "git commit -m 'Ignora o .env'",
          "git add LEIAME.txt",
          "git commit -m 'Troca o ramal'",
          "git add frete.sh",
          "git commit -m 'arrumei umas coisas'",
        ],
      },
      {
        why: "um commit só, com a senha dentro",
        answer: ["git add .", 'git commit -m "corrige o frete e o ramal"'],
      },
      {
        why: "os dois assuntos no mesmo commit",
        answer: [
          "echo .env > .gitignore",
          "git add .",
          'git commit -m "corrige o frete, o ramal e ignora a senha"',
        ],
      },
      {
        why: "a senha entrou e só depois foi ignorada: o commit antigo ainda a contém",
        answer: [
          "git add frete.sh .env",
          'git commit -m "fix(frete): inclui 150"',
          "git add LEIAME.txt",
          'git commit -m "docs: atualiza o ramal"',
          "git rm --cached .env",
          "echo .env > .gitignore",
          "git add .gitignore",
          'git commit -m "chore: ignora a senha"',
        ],
      },
      {
        why: "o .gitignore ficou só na pasta",
        answer: [
          "echo .env > .gitignore",
          "git add frete.sh",
          'git commit -m "fix(frete): inclui 150"',
          "git add LEIAME.txt",
          'git commit -m "docs: atualiza o ramal"',
        ],
      },
      {
        why: "títulos que não dizem nada",
        answer: [
          "git add frete.sh",
          "git commit -m ajustes",
          "git add LEIAME.txt",
          "git commit -m mudanças",
          "echo .env > .gitignore",
          "git add .gitignore",
          "git commit -m update",
        ],
      },
      {
        why: "apagou o .env em vez de ignorar",
        answer: [
          "rm .env",
          "git add frete.sh",
          'git commit -m "fix(frete): inclui 150"',
          "git add LEIAME.txt",
          'git commit -m "docs: atualiza o ramal"',
        ],
      },
    ],
  },
  "as-duas-regras": {
    accept: [
      // Outra ordem das linhas e outra conta, mesmo resultado.
      {
        answer: [
          "git merge desconto",
          ...total(
            `total=$((valor - \${2:-0}))`,
            'if [ "$valor" -lt 150 ]; then total=$((total + 20)); fi',
            'echo "$total"',
          ),
          "git add .",
          'git commit -m "Merge branch desconto: desconto e frete grátis juntos"',
        ],
      },
      // Desistiu, voltou e resolveu com sed.
      {
        answer: [
          "git merge desconto",
          "git merge --abort",
          "git merge desconto",
          "sed -i -e '/^<<<<<<</d' -e '/^=======/d' -e '/^>>>>>>>/d' -e '/^total=\\$((valor + frete))$/d' -e 's/- desconto + 20/- desconto + frete/' total.sh",
          "bash testes.sh",
          "git commit -am 'merge da branch desconto'",
        ],
      },
      // Resolveu na branch do desconto e depois avançou a main.
      {
        answer: [
          "git switch desconto",
          "git merge main",
          ...total(DESCONTO, ...FRETE, "echo $((valor - desconto + frete))"),
          ...CONCLUI,
          "git switch main",
          "git merge desconto",
        ],
      },
    ],
    reject: [
      {
        why: "apagou só os marcadores: a segunda conta vence e o frete grátis some",
        answer: [
          "git merge desconto",
          "sed -i -E '/^(<<<<<<<|=======|>>>>>>>)/d' total.sh",
          ...CONCLUI,
        ],
      },
      {
        why: "ficou com um lado e perdeu o desconto do Bruno",
        answer: ["git merge desconto", ...total(...FRETE, 'echo "$((valor + frete))"'), ...CONCLUI],
      },
      {
        why: "decide o frete depois do desconto",
        answer: [
          "git merge desconto",
          ...total(DESCONTO, "valor=$((valor - desconto))", ...FRETE, 'echo "$((valor + frete))"'),
          ...CONCLUI,
        ],
      },
      {
        why: "commitou com os marcadores",
        answer: ["git merge desconto", ...CONCLUI],
      },
      {
        why: "resolveu na pasta e não concluiu o merge",
        answer: [
          "git merge desconto",
          ...total(DESCONTO, ...FRETE, 'echo "$((valor - desconto + frete))"'),
        ],
      },
      {
        why: "copiou a solução para a main sem juntar as branches",
        answer: [
          ...total(DESCONTO, ...FRETE, 'echo "$((valor - desconto + frete))"'),
          "git commit -am 'aceita desconto'",
        ],
      },
    ],
  },
  "tres-acidentes": {
    accept: [
      // Cria a branch já entrando nela, usa origin/main e o número relativo do reflog.
      {
        answer: [
          "git switch -c cupom",
          "git branch -f main origin/main",
          "git switch relatorio",
          "git reset --hard b90e2d7",
          "git switch main",
          "git revert --no-edit HEAD~1",
        ],
      },
      // cherry-pick para a branch nova, merge para recuperar.
      {
        answer: [
          "git checkout -b cupom origin/main",
          "git cherry-pick 3d9b7e4",
          "git checkout main",
          "git reset --hard origin/main",
          "git revert 8e40b16",
          "git checkout relatorio",
          "git merge b90e2d7",
        ],
      },
      // Recuperou com uma branch de apoio e corrigiu a conta à mão, sem revert.
      {
        answer: [
          "git branch salvo b90e2d7",
          "git branch cupom",
          "git reset --hard HEAD^",
          "sed -i 's|(valor / 10)|(valor - valor / 10)|' desconto.sh",
          "git commit -am 'fix(desconto): volta a cobrar 90 de 100'",
          "git switch relatorio",
          "git merge salvo",
          "git branch -d salvo",
        ],
      },
      // Passou do ponto na main e voltou pelo reflog.
      {
        answer: [
          "git branch cupom",
          "git reset --hard HEAD~3",
          "git reset --hard f25a9c0",
          "git revert 8e40b16",
          "git switch relatorio",
          "git cherry-pick b90e2d7",
        ],
      },
    ],
    reject: [
      {
        why: "usou reset para tirar o defeito e apagou o que já foi enviado",
        answer: ["git branch cupom", "git reset --hard 1c7d3a2", "git branch -f relatorio b90e2d7"],
      },
      {
        why: "tirou o cupom da main sem guardar em branch nenhuma",
        answer: [
          "git reset --hard HEAD~1",
          "git branch -f relatorio b90e2d7",
          "git revert 8e40b16",
        ],
      },
      {
        why: "criou a cupom, mas a main continua com o commit",
        answer: ["git branch cupom", "git branch -f relatorio b90e2d7", "git revert 8e40b16"],
      },
      {
        why: "desfez o cupom com revert: o commit continua na main",
        answer: [
          "git branch cupom",
          "git revert HEAD",
          "git revert 8e40b16",
          "git branch -f relatorio b90e2d7",
        ],
      },
      {
        why: "o relatório continua sem a soma",
        answer: ["git branch cupom", "git reset --hard HEAD~1", "git revert 8e40b16"],
      },
      {
        why: "corrigiu a conta e não commitou",
        answer: [
          "git branch cupom",
          "git reset --hard HEAD~1",
          "git branch -f relatorio b90e2d7",
          "sed -i 's|(valor / 10)|(valor - valor / 10)|' desconto.sh",
        ],
      },
      {
        why: "fez o revert na branch errada",
        answer: [
          "git switch -c cupom",
          "git branch -f main origin/main",
          "git branch -f relatorio b90e2d7",
          "git revert 8e40b16",
        ],
      },
    ],
  },
};
