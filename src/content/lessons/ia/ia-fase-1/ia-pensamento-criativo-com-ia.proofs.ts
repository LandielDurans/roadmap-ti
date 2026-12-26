import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "pedido-de-divergencia": {
    accept: [
      {
        answer: `Problema: no intervalo, os alunos do turno da manhã jogam metade da merenda fora.

O que eu já pensei:
1. porções menores
2. cartaz sobre desperdício
3. votação do cardápio
4. levar a sobra para casa
5. horta com as cascas

É proibido repetir ou melhorar essa lista. Quero três ideias sem cartaz e sem gastar dinheiro, três copiadas de outro ramo que também sofre com sobra (diga onde a comparação não funciona) e três que quase ninguém daria. Não escolha as melhores, isso fica para outra conversa.`,
      },
      {
        answer: `Toda sexta à noite a minha loja de plantas fica vazia, e é quando a rua mais enche de gente indo jantar.
- luz na vitrine
- muda de brinde
- música na calçada
- parceria com o restaurante
- aula de poda
Você não pode repetir nenhuma dessas nem sugerir algo parecido. Trabalhe sem desconto. Traga uma analogia com outra área e o limite dela. Inclua as menos óbvias, com a probabilidade de cada uma. Só gere: eu avalio depois.`,
      },
      {
        answer: `Quando chove, ninguém aparece no treino de corrida do bairro.
Lista minha, feita antes:
* correr no estacionamento coberto
* treino de escada no prédio
* grupo de mensagens para combinar
* capa de chuva barata para todos
* trocar o dia
Evite variações do que está acima. Sem usar academia. Pense em quem já resolveu um problema com a mesma estrutura e mostre em que ponto isso engana. Pelo menos quatro ideias estranhas. Nada de ranking nem de favorita nesta conversa, e não tente ser inovador: prefiro concreto.`,
      },
    ],
    reject: [
      {
        why: "palavras soltas que tocam em cada regra",
        answer: `quando
- aaaa
- bbbb
- cccc
- dddd
- eeee
não repita sem x analogia quebra rara não escolha`,
      },
      {
        why: "pede as melhores e a melhoria da própria lista",
        answer: `Quando os adolescentes saem da escola, eles não entram na biblioteca.
- clube do livro
- noite de jogos
- cartão de pontos
- oficina de leitura
- desafio de leitura
Melhore a minha lista e me dê as cinco melhores ideias, em ordem, com uma analogia para cada uma. Seja criativo e pense fora da caixa. Pode usar livros, telas, dinheiro e funcionários à vontade, porque queremos algo grande para este semestre.`,
      },
      {
        why: "não mostra nenhuma ideia da pessoa",
        answer: `Quando os adolescentes saem da escola, às 17h40, eles não entram na biblioteca, e eu queria mudar isso neste semestre.
Não repita ideias comuns. Quero três ideias sem livros, três por analogia com outra área, dizendo onde a comparação quebra, e três raras, com a probabilidade de cada uma. Não escolha nenhuma nesta conversa, porque a escolha vem depois, com critérios.`,
      },
      {
        why: "não há cena: falta o momento",
        swap: [
          [
            "entre 17h e 17h40, dezenas de adolescentes esperam o ônibus na calçada da biblioteca. Quase nenhum entra.",
            "poucos adolescentes entram na biblioteca, e o espaço é grande.",
          ],
        ],
      },
      { why: "são quatro ideias da pessoa", swap: [["- água gelada\n", ""]] },
      {
        why: "pede para melhorar a lista",
        swap: [
          ["Depois gere, fora dela e sem repetir nenhuma:", "Depois melhore cada uma e gere mais:"],
        ],
      },
      { why: "falta a restrição", swap: [["sem usar livros", "com livros"]] },
      {
        why: "a analogia não diz onde quebra",
        swap: [[", com o ponto em que a comparação quebra", ""]],
      },
      {
        why: "não pede ideias raras",
        swap: [
          ["três improváveis, com a sua estimativa de quão raras são", "três bem fáceis de fazer"],
        ],
      },
      {
        why: "pede a escolha na mesma conversa",
        swap: [["Não escolha nem diga qual prefere.", "No fim, escolha as melhores."]],
      },
      {
        why: "usa `seja criativo`",
        swap: [["Nesta conversa só geramos ideias.", "Seja criativo."]],
      },
      {
        why: "passa de 3.000 caracteres",
        swap: [
          [
            "- água gelada\n",
            `- água gelada
${"- água gelada\n".repeat(200)}`,
          ],
        ],
      },
    ],
  },
  "pesos-sob-medida": {
    accept: [{ swap: [["[2, 2, 3]", "[1, 1, 5]"]] }, { swap: [["[2, 2, 3]", "[4, 5, 5]"]] }],
    reject: [
      { why: "empate não é vencer sozinha", swap: [["[2, 2, 3]", "[2, 2, 2]"]] },
      { why: "um peso é zero", swap: [["[2, 2, 3]", "[0, 2, 2]"]] },
      { why: "um peso passa de 5", swap: [["[2, 2, 3]", "[3, 2, 6]"]] },
      { why: "um peso não é inteiro", swap: [["[2, 2, 3]", "[2, 2, 2.5]"]] },
      {
        why: "mudou a nota em vez do peso",
        swap: [["pesos = [2, 2, 3]", 'pesos = [3, 2, 2]\nNOTAS["prateleira assinada"][0] = 5']],
      },
    ],
  },
  "a-escolha-e-o-teste": {
    accept: [
      {
        answer: `Critérios: barato (peso 3), rápido (peso 2), divertido (peso 1)
Notas: bolo de pote 4, 5, 3; torta 2, 1, 5
Escolhida: bolo de pote
Amanhã: levo doze potes para a portaria na hora do almoço, para quem descer
Conto quantos são vendidos sem eu oferecer
Desisto se sobrar mais da metade`,
      },
      {
        answer: `1. Critérios
- ajuda quem estuda à noite: 3
- cabe na semana: 2
- não depende do diretor: 2
2. Notas
sala aberta até tarde | 5 | 2 | 1
grupo de carona | 4 | 5 | 5
3. Escolhi o grupo de carona
4. Amanhã às 22h, uma folha na saída com três rotas para os colegas do noturno assinarem
5. Conto as assinaturas
6. Abandono com menos de quatro nomes`,
      },
      {
        answer: `Critérios e pesos: atrai quem passa (três), custa pouco (dois), dá para desmontar (dois)
Nota de cada ideia: banco na calçada 5 4 5, letreiro 3 1 2
Escolha: banco na calçada
Amanhã cedo ponho duas cadeiras na frente da loja para quem passar, sem placa nenhuma
O que vou medir: quantas pessoas sentam, em vez de perguntar se gostaram
Largo a ideia se ninguém sentar até as 10h`,
      },
    ],
    reject: [
      {
        why: "critérios sem peso, notas sem número e nada para mostrar",
        answer: `Critérios: ser legal, ser barato e ser fácil de fazer
Notas: as duas ideias são muito boas
Escolhida: o aplicativo de trocas
Amanhã: começo a programar o aplicativo com calma
Conto com a ajuda dos amigos do prédio
Desisto se não der certo ou se eu perder a vontade de continuar com a ideia`,
      },
      {
        why: "o teste pergunta a opinião",
        answer: `Critérios: útil (3), barato (2), rápido (2)
Notas: aplicativo 5, 1, 1; mural 4, 5, 5
Escolhida: mural de trocas no corredor da escola
Amanhã às 10h, no intervalo, vou perguntar aos colegas se eles usariam um mural
Conto quantos disseram sim
Desisto se menos de dez disserem que usariam`,
      },
      { why: "são dois critérios", swap: [[", funciona sem funcionário a mais (2)", ""]] },
      {
        why: "só uma ideia recebeu nota",
        swap: [["Notas da prateleira assinada: 2, 4, 5, total 24\n", ""]],
      },
      { why: "falta a escolhida", swap: [["Escolhida: painel do ônibus\n", ""]] },
      { why: "não diz a hora", swap: [["das 17h às 17h40, um quadro", "um quadro"]] },
      { why: "não diz a quem mostra", swap: [[", para quem estiver no ponto", ""]] },
      {
        why: "conta quem gostou, e não quem fez",
        swap: [
          ["quantas pessoas entram para olhar o quadro", "quantas pessoas gostaram do quadro"],
        ],
      },
      {
        why: "o resultado que faz desistir não é um número",
        swap: [["entrarem menos de cinco", "não der certo"]],
      },
      {
        why: "não cabe num cartão",
        swap: [["para olhar o quadro", `para olhar o quadro${" e param para olhar".repeat(80)}`]],
      },
    ],
  },
};
