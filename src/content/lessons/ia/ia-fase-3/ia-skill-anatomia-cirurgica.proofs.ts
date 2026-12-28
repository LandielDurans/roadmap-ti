import type { LessonProofs } from "../../proofs";

const ANTIGA = ".claude/skills/Lista_Compras";
const NOVA = ".claude/skills/lista-de-compras";

export const proofs: LessonProofs = {
  "a-pasta-fora-do-padrao": {
    accept: [
      {
        answer: [
          `cd ${ANTIGA}`,
          "sed -i '/./,$!d' SKILL.md",
          "sed -i 's/^name: .*/name: \"lista-de-compras\"/' SKILL.md",
          "cd ..",
          "mv Lista_Compras lista-de-compras",
        ],
      },
      {
        answer: [
          `cp -r ${ANTIGA} ${NOVA}`,
          `rm -r ${ANTIGA}`,
          `tail -n +2 ${NOVA}/SKILL.md | sed 's/Lista de Compras/lista-de-compras/' > /tmp/novo`,
          `cp /tmp/novo ${NOVA}/SKILL.md`,
        ],
      },
    ],
    reject: [
      {
        why: "copia a pasta e deixa a antiga",
        answer: [
          `cp -r ${ANTIGA} ${NOVA}`,
          `sed -i '1d' ${NOVA}/SKILL.md`,
          `sed -i 's/^name:.*/name: lista-de-compras/' ${NOVA}/SKILL.md`,
        ],
      },
      {
        why: "a linha vazia continua no alto",
        answer: [
          `mv ${ANTIGA} ${NOVA}`,
          `sed -i 's/^name:.*/name: lista-de-compras/' ${NOVA}/SKILL.md`,
        ],
      },
      {
        why: "o nome ficou diferente do da pasta",
        answer: [`mv ${ANTIGA} ${NOVA}`, `sed -i '1d' ${NOVA}/SKILL.md`],
      },
      {
        why: "apagou a descrição junto",
        answer: [
          `mv ${ANTIGA} ${NOVA}`,
          `printf -- '---\\nname: lista-de-compras\\n---\\nSome cada ingrediente\\n' > ${NOVA}/SKILL.md`,
        ],
      },
      {
        why: "apagou os três hifens de cima",
        answer: [
          `mv ${ANTIGA} ${NOVA}`,
          `sed -i '1,2d' ${NOVA}/SKILL.md`,
          `sed -i 's/^name:.*/name: lista-de-compras/' ${NOVA}/SKILL.md`,
        ],
      },
    ],
  },
  "onde-ele-vai-adivinhar": {
    accept: [{ answer: ["4", "9", "11"] }],
    reject: [
      { why: "marca a linha que assume 320", answer: ["3", "9", "11"] },
      { why: "esquece o cardápio de formatos", answer: ["4", "11"] },
    ],
  },
  "quanto-comprar-de-carne": {
    accept: [{ answer: "25,6" }, { answer: "25.6 kg" }],
    reject: [
      { why: "lista o peso pronto", answer: "19,2" },
      { why: "multiplica em vez de dividir", answer: "14,4" },
      { why: "soma 25% por cima", answer: "24" },
    ],
  },
  "corte-e-rode": {
    accept: [
      {
        answer: `cortar = [9, 7, 5, 3, 1]
casos = ["carne", "Arroz", "sexta", "Semana comum"]
rodar(cortar, casos)
`,
      },
      {
        answer: `cortar = ["1", "3", "5", "7", "9"]
casos = ("semana comum", "carne", "arroz", "sexta")
rodar(cortar, casos)
`,
      },
    ],
    reject: [
      {
        why: "corta a regra da carne",
        swap: [["[1, 3, 5, 7, 9]", "[1, 2, 3, 5, 7, 9]"]],
      },
      {
        why: "só roda a semana comum",
        swap: [['["semana comum", "carne", "arroz", "sexta"]', '["semana comum"]']],
      },
      {
        why: "corta tudo menos o que a semana comum usa",
        answer: `cortar = [1, 2, 3, 5, 6, 7, 8, 9]
casos = ["semana comum"]
rodar(cortar, casos)
`,
      },
      { why: "não corta nada", swap: [["[1, 3, 5, 7, 9]", "[]"]] },
      { why: "deixa a frase da qualidade", swap: [["[1, 3, 5, 7, 9]", "[1, 5, 7, 9]"]] },
    ],
  },
  "o-recado-que-vence": {
    accept: [{ answer: ["3", "5", "8"] }],
    reject: [{ why: "marca a regra que se repete", answer: ["3", "4", "5"] }],
  },
  "o-aviso-as-familias": {
    accept: [
      {
        answer: `skill = """
---
name: "aviso-do-cardapio"
description: >
  Monta o recado semanal da merenda para as famílias.
  Usar quando pedirem recado, comunicado ou aviso do cardápio.
  Não usar em compras nem em estoque.
---

ENTRADA:
* Cardápio de segunda a sexta
* Dias sem aula (feriados). Se ninguém informar, pergunte antes de escrever

PASSOS:
1) Descarte os feriados.
2) O formato é mensagem de WhatsApp.
3) Só faça cartaz quando pedirem.

ARMADILHAS:
* Onde está escrito farinha, leia farinha de trigo e avise as famílias.

PRONTO QUANDO:
* nenhum feriado aparece no aviso
* cada prato com farinha tem o aviso de trigo
"""
conferir(skill)
`,
      },
      {
        answer: `skill = """
---
name: aviso-do-cardapio
description: Escreve o aviso da merenda da semana para mães, pais e responsáveis. Use quando pedirem o aviso ou a mensagem do cardápio. Não use para fazer a lista de compras.
---
## Entradas
Cardápio da semana e calendário escolar.
Sem o calendário, peça antes de continuar.

## Passos

1. Escreva em texto de mensagem.
2. Caso peçam para o mural, entregue um cartaz.

## Armadilhas

- Farinha tem trigo:
  avise em cada dia que tiver.

## Saída
Segunda: arroz, feijão e frango

## Pronto quando

- O número de linhas é igual ao de dias com aula.
- "Contém trigo" aparece em todo dia com farinha.
"""
conferir(skill)
`,
      },
      {
        swap: [['Todo dia com farinha traz "contém trigo".', "Está claro em que dias há trigo."]],
      },
      {
        swap: [["uma linha por dia. Se", "uma linha por dia, nunca e-mail, PDF ou planilha. Se"]],
      },
      {
        swap: [
          [
            "da semana. Use quando pedirem aviso, recado ou mensagem sobre a merenda. Não use",
            "da semana, que também mostra os dias com trigo. Use quando pedirem aviso da merenda. Não a use",
          ],
          ["pare e pergunte quais", "parem e peçam à secretaria a lista de quais"],
          ["uma linha por dia. Se", "uma linha por dia, sem e-mail, PDF ou planilha. Se"],
          [
            'Todo dia com farinha traz "contém trigo".',
            "O aviso deixa claro que há trigo em todo dia com farinha, sem agradecimento no fim.",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a descrição ainda promete a lista de compras",
        swap: [
          ["o cardápio da semana. Use", "o cardápio da semana e também a lista de compras. Use"],
        ],
      },
      { why: "não diz quando não usar", swap: [[" Não use para lista de compras.", ""]] },
      {
        why: "não diz o que fazer sem o calendário",
        swap: [[" Se faltar, pare e pergunte quais dias não têm aula.", ""]],
      },
      {
        why: "fala do calendário e não manda parar nem perguntar",
        swap: [
          [
            "da escola. Se faltar, pare e pergunte quais dias não têm aula.",
            "da escola, onde aparecem os feriados.",
          ],
        ],
      },
      {
        why: "mantém o cardápio de formatos",
        swap: [
          [
            "Escreva uma mensagem de celular, uma linha por dia. Se pedirem para a parede, faça um cartaz.",
            "Escreva em mensagem, e-mail, cartaz, PDF ou planilha, se pedirem.",
          ],
        ],
      },
      {
        why: "a farinha saiu das armadilhas",
        swap: [
          [
            '- "Farinha" no cardápio é de trigo. Escreva "contém trigo" no dia em que ela aparece.',
            "- Atenção aos alérgicos.",
          ],
        ],
      },
      {
        why: "o pronto não reprova nada",
        swap: [
          [
            "Todo dia com aula tem uma linha, e nenhum feriado tem.",
            "O aviso ficou com qualidade.",
          ],
        ],
      },
      {
        why: "as duas condições de pronto são elogio",
        swap: [
          [
            "Todo dia com aula tem uma linha, e nenhum feriado tem.",
            "O aviso ficou claro e completo.",
          ],
          ['Todo dia com farinha traz "contém trigo".', "As famílias vão gostar do texto."],
        ],
      },
      {
        why: "só uma condição de pronto",
        swap: [['- Todo dia com farinha traz "contém trigo".\n', ""]],
      },
      {
        why: "manteve o papel de nutricionista",
        swap: [
          ["# Aviso do cardápio\n", "# Aviso do cardápio\n\nVocê é um nutricionista renomado.\n"],
        ],
      },
      {
        why: "passou de 20 linhas",
        swap: [
          [
            "1. Tire os dias sem aula.",
            `1. Tire os dias sem aula.${"\n- Mais um passo.".repeat(12)}`,
          ],
        ],
      },
    ],
  },
};
