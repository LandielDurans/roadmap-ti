import type { LessonProofs } from "../../proofs";

const RESUMO = (fim: string) =>
  `awk '{n[$3]++; b[$3] += $7} $6 >= 400 {e[$3]++} END {for (ip in n) print ip, n[ip], e[ip]+0, b[ip]}' acesso.log ${fim}`;

export const proofs: LessonProofs = {
  "do-sobrenome-ao-nome": {
    accept: [
      { answer: ["sed 's/\\(.*\\), \\(.*\\)/\\2 \\1/' alunos.txt > cracha.txt"] },
      { answer: ["awk -F', ' 'NF == 2 {print $2, $1; next} {print}' alunos.txt > cracha.txt"] },
      {
        answer: ["cp alunos.txt cracha.txt", "sed -i -E 's/([^,]+), *(.+)/\\2 \\1/' cracha.txt"],
      },
    ],
    reject: [
      {
        why: "perde os nomes com mais de uma palavra",
        answer: ["sed -E 's/([a-zA-Z]+), ([a-zA-Z]+)/\\2 \\1/' alunos.txt > cracha.txt"],
      },
      {
        why: "só tira a vírgula, sem inverter",
        answer: ["sed 's/,//' alunos.txt > cracha.txt"],
      },
      {
        why: "o espaço depois da vírgula fica na frente do nome",
        answer: ["sed -E 's/(.*),(.*)/\\2 \\1/' alunos.txt > cracha.txt"],
      },
      {
        why: "quem não tem vírgula sumiu",
        answer: ["sed -nE 's/(.*), (.*)/\\2 \\1/p' alunos.txt > cracha.txt"],
      },
      {
        why: "mexeu na última linha do arquivo de origem",
        answer: [
          "sed -E 's/^(.*), (.*)$/\\2 \\1/' alunos.txt > cracha.txt",
          "sed -i '$s/, / /' alunos.txt",
        ],
      },
      {
        why: "mudou o arquivo de origem",
        answer: ["sed -i -E 's/(.*), (.*)/\\2 \\1/' alunos.txt", "cp alunos.txt cracha.txt"],
      },
    ],
  },
  "o-banco-mudou-de-endereco": {
    accept: [
      {
        answer: ["sed -i.bak '/^[[:space:]]*#/!s/\\b10\\.0\\.0\\.5\\b/10.0.0.9/g' ~/conf/*.conf"],
      },
      // Sem `!`: pula os comentários com `b`, e faz a cópia à mão.
      {
        answer: [
          "cd conf",
          'for f in loja api relatorio; do cp "$f.conf" "$f.conf.bak"; done',
          "sed -i -E -e '/^\\s*#/b' -e 's/10[.]0[.]0[.]5($|[^0-9])/10.0.0.9\\1/g' *.conf",
        ],
      },
    ],
    reject: [
      {
        why: "a troca da abertura, que derruba a fila",
        answer: ["sed -i.bak 's/10.0.0.5/10.0.0.9/g' conf/*.conf"],
      },
      {
        why: "o `$` no fim esquece quem tem porta ou vírgula depois",
        answer: ["sed -i.bak '/^[[:space:]]*#/!s/10\\.0\\.0\\.5$/10.0.0.9/' conf/*.conf"],
      },
      {
        why: "sem o `g`, a segunda ocorrência da linha fica",
        answer: [
          "sed -i.bak -E '/^[[:space:]]*#/!s/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9\\1/' conf/*.conf",
        ],
      },
      {
        why: "o comentário que começa com tab também muda",
        answer: ["sed -i.bak -E '/^#/!s/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9\\1/g' conf/*.conf"],
      },
      {
        why: "a cerca engole a porta e a vírgula, que não voltam",
        answer: [
          "sed -i.bak -E '/^[[:space:]]*#/!s/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9/g' conf/*.conf",
        ],
      },
      {
        why: "gravou sem deixar cópia",
        answer: [
          "sed -i -E '/^[[:space:]]*#/!s/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9\\1/g' conf/*.conf",
        ],
      },
      {
        why: "a segunda rodada trocou a cópia pela versão já mudada",
        answer: [
          "sed -i.bak 's/^banco=10\\.0\\.0\\.5/banco=10.0.0.9/' conf/*.conf",
          "sed -i.bak -E '/^[[:space:]]*#/!s/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9\\1/g' conf/*.conf",
        ],
      },
      {
        why: "apagou os comentários para não ter que pular",
        answer: [
          "sed -i.bak -E -e '/^[[:space:]]*#/d' -e 's/10\\.0\\.0\\.5([^0-9]|$)/10.0.0.9\\1/g' conf/*.conf",
        ],
      },
    ],
  },
  "discos-quase-cheios": {
    accept: [
      {
        answer: [
          "tail -n +2 discos.txt | tr -d '%' | awk '$5 > 80 {print $6 \" \" $5 \"%\"}' > cheios.txt",
        ],
      },
      {
        answer: [
          "awk 'NR > 1 { uso = $5; sub(/%/, \"\", uso); if (uso + 0 > 80) print $NF, $5 }' discos.txt | tee cheios.txt",
        ],
      },
    ],
    reject: [
      {
        why: "compara como texto: entra o de 9% e sai o de 100%",
        answer: ["awk 'NR > 1 && $5 > 80 {print $6, $5}' discos.txt > cheios.txt"],
      },
      {
        why: "inclui o de 80%, que não passa de 80",
        answer: ["awk 'NR > 1 && $5+0 >= 80 {print $6, $5}' discos.txt > cheios.txt"],
      },
      {
        why: "a linha inteira, e não só pasta e uso",
        answer: ["awk 'NR > 1 && $5+0 > 80' discos.txt > cheios.txt"],
      },
      {
        why: "as colunas na ordem trocada",
        answer: ["awk 'NR > 1 && $5+0 > 80 {print $5, $6}' discos.txt > cheios.txt"],
      },
      {
        why: "o corte pelo primeiro algarismo perde o de 100%",
        answer: ["grep -E ' (8[1-9]|9[0-9])% ' discos.txt | awk '{print $6, $5}' > cheios.txt"],
      },
    ],
  },
  "resumo-por-endereco": {
    accept: [
      { answer: [RESUMO("| sort -nr -k2 > resumo.txt")] },
      // Uma linha por endereço, com um laço do shell em volta.
      {
        answer: [
          'cut -d" " -f3 acesso.log | sort -u | while read -r ip; do awk -v ip="$ip" \'$3 == ip {n++; b += $7; if ($6 ~ /^[45]/) e++} END {print ip, n, 0 + e, b}\' acesso.log; done | sort -t" " -k2 -rn > resumo.txt',
        ],
      },
    ],
    reject: [
      {
        why: "coluna de erros vazia em vez de zero",
        answer: [
          "awk '{n[$3]++; b[$3] += $7} $6 >= 400 {e[$3]++} END {for (ip in n) print ip, n[ip], e[ip], b[ip]}' acesso.log | sort -k2,2nr > resumo.txt",
        ],
      },
      {
        why: "conta só os erros do servidor, de 500 para cima",
        answer: [
          "awk '{n[$3]++; b[$3] += $7} $6 >= 500 {e[$3]++} END {for (ip in n) print ip, n[ip], e[ip]+0, b[ip]}' acesso.log | sort -k2,2nr > resumo.txt",
        ],
      },
      {
        why: "conta o redirecionamento 301 como erro",
        answer: [
          "awk '{n[$3]++; b[$3] += $7} $6 != 200 {e[$3]++} END {for (ip in n) print ip, n[ip], e[ip]+0, b[ip]}' acesso.log | sort -k2,2nr > resumo.txt",
        ],
      },
      {
        why: "do menor para o maior",
        answer: [RESUMO("| sort -k2,2n > resumo.txt")],
      },
      {
        why: "ordenado pelo endereço, e não pela quantidade",
        answer: [RESUMO("| sort > resumo.txt")],
      },
    ],
  },
};
