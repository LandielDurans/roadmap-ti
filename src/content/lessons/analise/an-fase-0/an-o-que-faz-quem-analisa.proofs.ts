import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

export const proofs: LessonProofs = {
  "quais-ja-sao-numero": {
    accept: [{ answer: ["8", "6", "3"] }],
    reject: [
      { why: "marcou tudo o que tem algarismo de conta", answer: ["3", "5", "6", "8"] },
      { why: "não viu que a contagem do dia é número", answer: ["3", "6"] },
    ],
  },
  "a-regua-do-centro": {
    accept: [{ answer: "8,0" }, { answer: "8 em cada 100" }],
    reject: [
      { why: "deu a quantidade", answer: "10" },
      { why: "dividiu ao contrário", answer: "12,5" },
    ],
  },
  "a-parte-da-ilha": {
    accept: [
      { answer: formulas(`D3: =C3/B3`) },
      { answer: formulas("D2 até D3: =C2/B2") },
      { answer: formulas("d3 : = c3 / b3\nD2: =C2/B2") },
      { answer: formulas("D2: =C2/B2*100\nD3: =C3/B3*100") },
      { answer: formulas("D2: =C2/B2\nD3: =$C$3/$B$3") },
    ],
    reject: [
      { why: "digitou o resultado", answer: formulas("D2: =C2/B2\nD3: 0,35") },
      { why: "fez a conta com os números", answer: formulas("D2: =C2/B2\nD3: =14/40") },
      { why: "dividiu ao contrário", answer: formulas("D2: =C2/B2\nD3: =B3/C3") },
      { why: "dividiu pelos sócios do Centro", answer: formulas("D2: =C2/B2\nD3: =C3/B2") },
      { why: "esqueceu o sinal de igual", answer: formulas("D2: =C2/B2\nD3: C3/B3") },
    ],
  },
  "a-ferramenta-que-falta": {
    accept: [
      { answer: formulas("E2 até E5: =D2/C2\nB7: Betoneira") },
      { answer: formulas("E2 até E5: =D2*100%/C2\nB7: a betoneira") },
      { answer: formulas("E2:E5 =100*D2/C2\nB7: BETONEIRAS") },
      { answer: formulas('E2 até E5: =ARRED(D2/C2;2)\nB7: ="betoneira"') },
      { answer: formulas("b7: betoneira\ne5: =d5/c5\ne4: =d4/c4\ne3: =d3/c3\ne2: =d2/c2") },
    ],
    reject: [
      { why: "dividiu pelas que há na casa", answer: formulas("E2 até E5: =D2/B2\nB7: betoneira") },
      {
        why: "escolheu a de maior quantidade recusada",
        answer: formulas("E2 até E5: =D2/C2\nB7: escada"),
      },
      { why: "escolheu a mais pedida", answer: formulas("E2 até E5: =D2/C2\nB7: furadeira") },
      { why: "não escolheu", answer: formulas("E2 até E5: =D2/C2\nB7: betoneira ou escada") },
      {
        why: "digitou os resultados",
        answer: formulas("E2: 0,1\nE3: 0,25\nE4: 0,5\nE5: 0\nB7: betoneira"),
      },
      {
        why: "uma conta certa e as outras digitadas",
        answer: formulas("E2: =D2/C2\nE3: 0,25\nE4: 0,5\nE5: 0\nB7: betoneira"),
      },
      { why: "dividiu ao contrário", answer: formulas("E2 até E4: =C2/D2\nE5: 0\nB7: betoneira") },
      { why: "deixou uma linha sem conta", answer: formulas("E2 até E4: =D2/C2\nB7: betoneira") },
    ],
  },
};
