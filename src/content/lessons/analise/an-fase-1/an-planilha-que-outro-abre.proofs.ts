import type { LessonProofs } from "../../proofs";
import { formulas } from "../planilha";

const C7 = '\nC7: =SE(CONTAR.VAZIO(B2:B5)>0;"falta dado";"completo")';
const MULTA = 'C2 até C5: =SE(B2="";"";SE(B2>Regras!$B$2;MÍNIMO(B2*Regras!$B$3;Regras!$B$4);0))';

export const proofs: LessonProofs = {
  "mora-no-lugar-errado": {
    accept: [{ answer: ["6", "4", "3"] }],
    reject: [
      { why: "marcou a conta que parece resultado", answer: ["3", "4", "6", "7"] },
      { why: "não viu o texto da direção", answer: ["3", "4"] },
    ],
  },
  "a-taxa-sai-da-formula": {
    accept: [
      { answer: formulas("C2 até C4: =B2*Regras!B$2\nC6: =C2+C3+C4") },
      { answer: formulas("C2 até C4: =Regras!$B$2*B2\nC6: =SOMA(B2:B4)*Regras!B2") },
      { answer: formulas("c2:c4 =b2*regras!$b$2\nc6: =sum(c2:c4)") },
    ],
    reject: [
      { why: "não prendeu", answer: formulas("C2 até C4: =B2*Regras!B2\nC6: =SOMA(C2:C4)") },
      { why: "deixou a taxa na conta", answer: formulas("C2 até C4: =B2*4\nC6: =SOMA(C2:C4)") },
      {
        why: "deixou uma linha com a taxa antiga, como Caio",
        answer: formulas("C2 até C3: =B2*Regras!$B$2\nC6: =SOMA(C2:C4)"),
      },
      { why: "digitou o total", answer: formulas("C2 até C4: =B2*Regras!$B$2\nC6: 40") },
    ],
  },
  "que-sete-e-o-prazo": {
    accept: [{ answer: ["1", "3", "5"] }],
    reject: [
      { why: "trocou todos", answer: ["1", "2", "3", "4", "5", "6"] },
      { why: "esqueceu a data de devolver", answer: ["1", "5"] },
      { why: "achou que a semana é regra da rede", answer: ["1", "2", "3", "5"] },
    ],
  },
  "vazio-nao-e-zero": {
    accept: [
      {
        answer: formulas(
          'C2 até C5: =SE(ÉCÉL.VAZIA(B2);"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: =CONTAR.VAZIO(B2:B5)',
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =SE(CONT.NÚM(B2)=0;"";SE(B2*Regras!B$2>Regras!B$3;Regras!B$3;B2*Regras!B$2))\nC7: =CONT.VALORES(A2:A5)-CONT.NÚM(B2:B5)',
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =SE(B2<>"";MÍNIMO(Regras!$B$3;B2*Regras!$B$2);"")\nC7: =CONT.SE(B2:B5;"")',
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =SE(B2="";"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: =CONTAR.VAZIO(C2:C5)',
        ),
      },
    ],
    reject: [
      {
        why: "o vazio continua virando zero",
        answer: formulas(
          "C2 até C5: =MÍNIMO(B2*Regras!$B$2;Regras!$B$3)\nC7: =CONTAR.VAZIO(B2:B5)",
        ),
      },
      {
        why: "o zero informado some também",
        answer: formulas(
          'C2 até C5: =SE(B2=0;"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: =CONTAR.VAZIO(B2:B5)',
        ),
      },
      {
        why: "conta quem fez zero hora como quem não informou",
        answer: formulas(
          'C2 até C5: =SE(B2="";"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: =4-CONT.SE(B2:B5;">0")',
        ),
      },
      {
        why: "perdeu o máximo",
        answer: formulas('C2 até C5: =SE(B2="";"";B2*Regras!$B$2)\nC7: =CONTAR.VAZIO(B2:B5)'),
      },
      {
        why: "digitou a contagem",
        answer: formulas('C2 até C5: =SE(B2="";"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: 1'),
      },
    ],
  },
  "e-se-fosse-cinco": {
    accept: [{ answer: "65,00" }],
    reject: [
      { why: "esticou o total em 25%", answer: "70" },
      { why: "esqueceu o máximo", answer: "90" },
      { why: "cortou só um", answer: "80" },
    ],
  },
  "cinco-linhas-para-o-caio": {
    accept: [
      {
        answer:
          "Serve para:\ncalcular a mensalidade dos sócios\nDigite em:\naba Entrada\nMude a regra em:\naba Regras\nLeia em:\naba Saída\nProcure:\nDora",
      },
      {
        answer:
          "Serve para: saber quanto cada sócio tem que pagar de taxa\nDigite em: na aba Entrada\nMude a regra em: na aba Regras\nLeia em: na aba Saída\nProcure: Dora",
      },
      {
        answer:
          "1. Serve para: fechar a cobrança do mês\n2. Digite em: Entrada, uma linha por saída\n3. Mude a regra em: Regras, célula B2\n4. Leia em: Saida\n5. Procure: a Dora, às terças",
      },
      {
        answer:
          "Serve para: calcular o valor devido por sócio.\nDigite em: só na aba “Entrada”; não mexa em Contas.\nMude a regra em: aba “Regras”. Não digite a taxa em Contas.\nLeia em: aba “Saída”, que ninguém digita.\nProcure: Dora antes de mudar qualquer fórmula.",
      },
      {
        answer:
          "Serve para: ver o que cada um deve\n\nDigite em: abra a Entrada e preencha as células amarelas\n\nMude a regra em: vá à aba Regras, troque a taxa lá\n\nLeia em: a Saída mostra tudo pronto\n\nProcure: Dora",
      },
      {
        answer:
          "serve para: arrecadação do mês, sócio por sócio\ndigite em: aba ENTRADA\nmude a regra em: aba REGRAS\nleia em: aba SAÍDA\nprocure: dora",
      },
    ],
    reject: [
      {
        why: "manda digitar nas contas",
        answer:
          "Serve para: calcular a taxa\nDigite em: aba Contas\nMude a regra em: aba Regras\nLeia em: aba Saída\nProcure: Dora",
      },
      {
        why: "manda digitar nas contas, e não na entrada",
        answer:
          "Serve para: calcular a taxa\nDigite em: aba Contas, e não na Entrada\nMude a regra em: aba Regras\nLeia em: aba Saída\nProcure: Dora",
      },
      {
        why: "não diz quem procurar",
        answer:
          "Serve para: calcular a taxa\nDigite em: aba Entrada\nMude a regra em: aba Regras\nLeia em: aba Saída\nProcure: quem fez",
      },
      {
        why: "proíbe digitar onde se digita",
        answer:
          "Serve para: calcular a taxa\nDigite em: não digite nada na aba Entrada\nMude a regra em: aba Regras\nLeia em: aba Saída\nProcure: Dora",
      },
      {
        why: "copiou o enunciado",
        answer:
          "Escreva a instrução que vai na primeira aba do fechamento da casa da Ilha. A planilha tem as abas Entrada, Regras, Contas e Saída, e calcula a taxa que cada sócio deve no mês. Quem responde por ela é Dora. Escreva cinco linhas, começando por estes nomes: `Serve para:`, `Digite em:`, `Mude a regra em:`, `Leia em:` e `Procure:`.",
      },
      {
        why: "muda a regra dentro das contas",
        answer:
          "Serve para: calcular a taxa\nDigite em: aba Entrada\nMude a regra em: nas fórmulas da aba Contas\nLeia em: aba Saída\nProcure: Dora",
      },
    ],
  },
  "numero-escondido": {
    accept: [
      {
        answer: formulas(
          `C2 até C5: =SE(B2="";"";SE(B2<=Regras!B$2;0;SE(B2*Regras!B$3>Regras!B$4;Regras!B$4;B2*Regras!B$3)))${C7}`,
        ),
      },
      {
        answer: formulas(
          'C2 até C5: =SE(CONT.NÚM(B2)=0;"";MÍNIMO(SE(B2>Regras!$B$2;B2;0)*Regras!$B$3;Regras!$B$4))\nC7: =SE(CONT.SE(B2:B5;"")=0;"completo";"falta dado")',
        ),
      },
      {
        answer: formulas(
          `${MULTA}\nC7: =SE(CONT.NÚM(B2:B5)=CONT.VALORES(A2:A5);"completo";"falta dado")`,
        ),
      },
      {
        answer: formulas(`${MULTA}\nC7: =SE(OU(B2="";B3="";B4="";B5="");"falta dado";"completo")`),
      },
    ],
    reject: [
      {
        why: "números ainda na fórmula",
        answer: formulas(`C2 até C5: =SE(B2="";"";SE(B2>2;MÍNIMO(B2*1,5;30);0))${C7}`),
      },
      {
        why: "só a multa por dia saiu da fórmula",
        answer: formulas(`C2 até C5: =SE(B2="";"";SE(B2>2;MÍNIMO(B2*Regras!$B$3;30);0))${C7}`),
      },
      {
        why: "sem teto",
        answer: formulas(`C2 até C5: =SE(B2="";"";SE(B2>Regras!$B$2;B2*Regras!$B$3;0))${C7}`),
      },
      {
        why: "cobra só o que passa da tolerância",
        answer: formulas(
          `C2 até C5: =SE(B2="";"";MÍNIMO(MÁXIMO(B2-Regras!$B$2;0)*Regras!$B$3;Regras!$B$4))${C7}`,
        ),
      },
      {
        why: "cobra no limite exato",
        answer: formulas(
          `C2 até C5: =SE(B2="";"";SE(B2>=Regras!$B$2;MÍNIMO(B2*Regras!$B$3;Regras!$B$4);0))${C7}`,
        ),
      },
      {
        why: "sem dado vira multa zero",
        answer: formulas(
          `C2 até C5: =SE(B2>Regras!$B$2;MÍNIMO(B2*Regras!$B$3;Regras!$B$4);0)${C7}`,
        ),
      },
      {
        why: "zero dia tratado como falta",
        answer: formulas(`${MULTA}\nC7: =SE(CONT.SE(B2:B5;">0")=4;"completo";"falta dado")`),
      },
      { why: "situação digitada", answer: formulas(`${MULTA}\nC7: completo`) },
    ],
  },
};
