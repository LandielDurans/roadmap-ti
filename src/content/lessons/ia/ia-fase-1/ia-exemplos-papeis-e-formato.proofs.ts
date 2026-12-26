import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "coincidencias-do-conjunto": {
    accept: [
      {
        swap: [
          ["Boa tarde, a lâmpada da sala 2 queimou", "a tomada perto do bebedouro faz faísca"],
        ],
      },
      {
        answer: `exemplos = [
    ("Boa tarde, a lâmpada da sala 2 queimou", "eletrica"),
    ("a tomada perto do bebedouro faz faísca", "eletrica"),
    ("Boa tarde, pia entupiu no refeitório", "hidraulica"),
    ("Corredor cheio de lama depois do recreio", "limpeza"),
    ("Quando começam as aulas de reforço?", "outro"),
]

inspecionar(exemplos)
`,
      },
    ],
    reject: [
      {
        why: "falta a categoria `outro`",
        swap: [['    ("Quando começam as aulas de reforço?", "outro"),\n', ""]],
      },
      { why: "a categoria não está escrita como na lista", swap: [['"eletrica"', '"elétrica"']] },
      {
        why: "`sala` aparece em mais da metade dos chamados",
        swap: [
          ["o vaso do térreo entupiu e alagou tudo", "o vaso da sala 5 entupiu"],
          ["Tem vidro quebrado no pátio, perto do balanço", "Tem vidro quebrado na sala 7"],
        ],
      },
      {
        why: "são seis exemplos",
        swap: [
          [
            "\n]\n",
            `
    ("Corredor cheio de lama", "limpeza"),
    ("A torneira do bebedouro pinga", "hidraulica"),
]
`,
          ],
        ],
      },
      {
        why: "o mesmo chamado aparece duas vezes",
        swap: [["\n]\n", '\n    ("Quando começam as aulas de reforço?", "outro"),\n]\n']],
      },
      {
        why: "um chamado tem uma palavra só",
        swap: [["Quando começam as aulas de reforço?", "Reforço?"]],
      },
    ],
  },
  "o-classificador-da-oficina": {
    accept: [
      {
        answer: `Você trabalha na recepção de uma oficina de bicicletas e distribui as mensagens.

<exemplos>
O pneu furou, dá para arrumar? -> conserto
Que dia minha bicicleta sai? -> prazo
Já está pronta? Se der, troquem o freio também. -> prazo
Vocês patrocinam time de bairro? -> outro
</exemplos>

As categorias são conserto, compra, prazo e outro. Quando não encaixar em nenhuma, a resposta é outro.
Devolva uma palavra, sem ponto e sem explicação. Nada além dela.

<mensagem>
COLE AQUI
</mensagem>`,
      },
      {
        answer: `Seu trabalho: ler o recado de um cliente e dizer para quem ele vai. Classificar em conserto | compra | prazo | outro.

<casos>
Mensagem: Tem capacete infantil?
Categoria: compra

Mensagem: já está pronta? se der troquem o freio também
Categoria: conserto

Mensagem: vocês patrocinam time de bairro?
Categoria: outro
</casos>

Na dúvida entre duas, vale a que faz alguém pegar na ferramenta.
Qualquer assunto fora da oficina é outro.
Formato da saída: Categoria: seguida de um único nome da lista.

<recado>(cole aqui)</recado>`,
      },
      {
        answer: `Atue como atendente de uma oficina de bicicleta. Você lê uma mensagem por vez e escolhe a fila.
Filas possíveis:
- conserto: algo quebrado ou serviço pedido
- compra: quer levar um produto
- prazo: pergunta quando fica pronto
- outro: o resto

<exemplo>"O pneu furou, dá para arrumar?" = conserto</exemplo>
<exemplo>"Tem capacete infantil?" = compra</exemplo>
<exemplo>"Já está pronta? Se der, troquem o freio também." = conserto</exemplo>
<exemplo>"Vocês patrocinam time de bairro?" = outro</exemplo>

<nova>COLE AQUI</nova>

Escreva somente o nome da fila.`,
      },
    ],
    reject: [
      {
        why: "pede bons exemplos em vez de escrever os exemplos",
        answer:
          "Você separa as mensagens de uma oficina de bicicletas em conserto, compra, prazo e outro. Use bons exemplos entre tags e pense com calma em cada uma. A mensagem do freio cabe em duas categorias, então tenha cuidado com ela. Se nenhuma servir, use outro. Responda apenas com a categoria, em minúsculas. <exemplos>use aqui os exemplos que achar melhores para o caso</exemplos> <mensagem>COLE AQUI</mensagem>",
      },
      {
        why: "exemplos e mensagem nova sem tags, e papel que só elogia",
        answer: `Você é o melhor atendente do mundo e classifica mensagens de oficina.
O pneu furou: conserto
Tem capacete infantil: compra
Já está pronta, troquem o freio: conserto
Vocês patrocinam time: outro
Se não souber, use outro. Responda só com a categoria. A mensagem nova vem logo abaixo, no fim do texto, e você deve classificar essa mensagem com muito cuidado e atenção aos detalhes, sem errar nenhuma vez, porque isso atrapalha a loja.`,
      },
      {
        why: "o papel não diz uma função",
        swap: [
          [
            "Você faz a triagem das mensagens de uma oficina de bicicletas, para que cada uma chegue à pessoa certa.",
            "Você é o melhor especialista do mundo em bicicletas.",
          ],
        ],
      },
      {
        why: "falta a mensagem do freio",
        swap: [["Já está pronta? Se der, troquem o freio também.", "Já está pronta?"]],
      },
      {
        why: "nenhum exemplo é `outro`",
        swap: [["<categoria>outro</categoria>", "<categoria>compra</categoria>"]],
      },
      {
        why: "só dois exemplos trazem a categoria",
        swap: [
          ["<categoria>compra</categoria>", ""],
          ["<categoria>prazo</categoria>", ""],
          [
            `    <categoria>conserto</categoria>
  </exemplo>
  <exemplo>
    <mensagem>Tem`,
            "  </exemplo>\n  <exemplo>\n    <mensagem>Tem",
          ],
        ],
      },
      {
        why: "a mensagem nova não tem lugar entre tags",
        swap: [["<mensagem_nova>COLE AQUI</mensagem_nova>", "A mensagem nova vem depois."]],
      },
      {
        why: "não diz a forma exata da resposta",
        swap: [
          [
            "Responda só com a categoria, em minúsculas, sem mais nada.",
            "Explique bem a sua decisão.",
          ],
        ],
      },
      {
        why: "não diz o que fazer quando nada serve",
        swap: [["Se nenhuma servir, use outro. Não force uma categoria.\n", ""]],
      },
      {
        why: "passa de 2.500 caracteres",
        swap: [
          [
            "Não force uma categoria.",
            `Não force uma categoria.${" Não force uma categoria.".repeat(70)}`,
          ],
        ],
      },
    ],
  },
};
