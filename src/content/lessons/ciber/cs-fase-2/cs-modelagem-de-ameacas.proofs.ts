import type { LessonProofs } from "../../proofs";

/** Um bloco de ameaça tratada. */
const tratada = (
  elemento: string,
  acontece: string,
  tratamento: string,
  requisito: string,
  teste: string,
  dono: string,
) =>
  `elemento: ${elemento}\no que acontece: ${acontece}\ntratamento: ${tratamento}\nrequisito: ${requisito}\nteste: ${teste}\ndono: ${dono}\n`;
const aceita = (elemento: string, acontece: string, motivo: string, dono: string, rever: string) =>
  `elemento: ${elemento}\no que acontece: ${acontece}\ntratamento: aceitar\nmotivo: ${motivo}\ndono: ${dono}\nrever em: ${rever}\n`;

const NUMERO = tratada(
  "API que responde ao link",
  "um curioso soma um ao número da entrega e vê a casa de outra família",
  "eliminar",
  "trocar o número por um código aleatório longo, sem relação com o pedido",
  "pedir /entrega/1044 devolve 404, com ou sem pedido existente",
  "Marina",
);
const DADOS = tratada(
  "página pública",
  "quem recebe o link encaminhado lê a lista de remédios da cliente",
  "reduzir",
  "a página não mostra itens nem sobrenome, apenas o horário previsto",
  "conferir que o JSON da página não contém os campos itens e sobrenome",
  "time de produto",
);
const MAPA = tratada(
  "posição do entregador",
  "um desconhecido segue o entregador pelo mapa até o fim do turno dele",
  "mitigar",
  "a localização some assim que a entrega é marcada como feita",
  "marcar como entregue e abrir o link: o mapa não aparece mais",
  "Rui",
);
const ACEITA = aceita(
  "link",
  "alguém da família encaminha o link para um vizinho",
  "a cliente decide com quem divide, e sobrou pouco dado na página",
  "Marina",
  "15/08/2026",
);

/** Só um requisito diminui o dado, e é este. As outras partes ficam como estão. */
const soEste = (requisito: string, troca = NUMERO) =>
  [
    troca,
    DADOS.replace(/requisito: .*/, "requisito: registrar cada acesso e avisar o plantão"),
    MAPA.replace(/requisito: .*/, `requisito: ${requisito}`),
    ACEITA,
  ].join("\n");

export const proofs: LessonProofs = {
  "em-quem-o-servidor-acredita": {
    accept: [{ answer: ["10", "9", "7", "6", "5"] }],
    reject: [
      { why: "vê só o dinheiro", answer: ["5", "6", "7"] },
      { why: "marca o cupom, que só a cliente sabe", answer: ["4", "5", "6", "7", "9", "10"] },
    ],
  },
  "o-campo-que-sobra": {
    accept: [{ answer: ["10", "5", "6", "8"] }],
    reject: [
      { why: "deixa a foto para sempre", answer: ["5", "6", "8"] },
      { why: "corta a posição do entregador, que some no fim", answer: ["5", "6", "7", "8", "10"] },
    ],
  },
  "onde-a-confianca-muda": {
    accept: [
      {
        answer: `def cruzam(fluxos, zonas):
    saida = []
    for f in fluxos:
        if f["de"] not in zonas or f["para"] not in zonas or zonas[f["de"]] != zonas[f["para"]]:
            saida.append(f)
    return saida


def descobertos(fluxos, zonas):
    textos = {(False, False): "cifrar e autenticar", (False, True): "cifrar", (True, False): "autenticar"}
    return [
        "{} -> {}: falta {}".format(f["de"], f["para"], textos[(f["cifrado"], f["autenticado"])])
        for f in cruzam(fluxos, zonas)
        if not (f["cifrado"] and f["autenticado"])
    ]


def por_onde_comecar(fluxos, zonas):
    destinos = [f["para"] for f in cruzam(fluxos, zonas)]
    return max(sorted(set(destinos)), key=destinos.count, default=None)
`,
      },
    ],
    reject: [
      {
        why: "duas peças desconhecidas parecem a mesma zona",
        swap: [["origem is None or destino is None or origem != destino", "origem != destino"]],
      },
      {
        why: "ignora a peça que ninguém classificou",
        swap: [
          [
            "origem is None or destino is None or origem != destino",
            "None not in (origem, destino) and origem != destino",
          ],
        ],
      },
      {
        why: "cobra proteção também dentro da mesma zona",
        swap: [
          [
            "    for f in cruzam(fluxos, zonas):\n        falta = []",
            "    for f in fluxos:\n        falta = []",
          ],
        ],
      },
      {
        why: "diz só a primeira coisa que falta",
        swap: [['        if not f["autenticado"]:', '        elif not f["autenticado"]:']],
      },
      {
        why: "lista também o fluxo protegido",
        swap: [["        if falta:\n            avisos", "        if True:\n            avisos"]],
      },
      {
        why: "conta os fluxos de dentro",
        swap: [
          [
            'Counter(f["para"] for f in cruzam(fluxos, zonas))',
            'Counter(f["para"] for f in fluxos)',
          ],
        ],
      },
      {
        why: "conta quem envia, e não quem recebe",
        swap: [['Counter(f["para"] for', 'Counter(f["de"] for']],
      },
      {
        why: "empate vai pela ordem do desenho",
        swap: [["key=lambda nome: (-contagem[nome], nome)", "key=lambda nome: -contagem[nome]"]],
      },
      {
        why: "quebra quando nada cruza",
        swap: [["    if not contagem:\n        return None\n", ""]],
      },
    ],
  },
  "abusos-que-viram-teste": {
    accept: [
      {
        answer: `def _p(quantidade=2, preco=450, produto="gaze", cupons=()):
    return {
        "itens": [{"produto": produto, "quantidade": quantidade, "preco": preco}],
        "cupons": list(cupons),
    }


def abusos():
    ruins = [_p(quantidade=q) for q in (0, 11, 2.5)]
    ruins += [_p(preco=1), _p(produto="aspirina")]
    ruins += [_p(cupons=c) for c in (["NATAL"], ["BEMVINDO"] * 2)]
    return ruins


def normais():
    return [_p(quantidade=q, cupons=c) for q in (1, 5, 10) for c in ([], ["BEMVINDO"])]
`,
      },
    ],
    reject: [
      {
        why: "um pedido só, que quebra tudo de uma vez",
        swap: [
          [
            `        pedido(preco=699),
        pedido(produto="ouro"),
        pedido(quantidade=0),
        pedido(quantidade=-1),
        pedido(quantidade=11),
        pedido(quantidade=1.5),
        pedido(cupons=["GRATIS"]),
        pedido(cupons=["BEMVINDO", "BEMVINDO"]),
`,
            '        pedido(produto="ouro", quantidade=-1, preco=1, cupons=["GRATIS", "GRATIS"]),\n',
          ],
        ],
      },
      {
        why: "um dos pedidos quebra três regras, escondido no meio dos certos",
        swap: [
          [
            "pedido(quantidade=0)",
            'pedido(quantidade=0), pedido(quantidade=-5, preco=1, cupons=["GRATIS"])',
          ],
        ],
      },
      { why: "esquece o preço", swap: [["        pedido(preco=699),\n", ""]] },
      { why: "esquece o produto inventado", swap: [['        pedido(produto="ouro"),\n', ""]] },
      { why: "testa o negativo e esquece o zero", swap: [["        pedido(quantidade=0),\n", ""]] },
      {
        why: "testa muito acima do limite",
        swap: [["pedido(quantidade=11)", "pedido(quantidade=999)"]],
      },
      { why: "esquece a quantidade quebrada", swap: [["        pedido(quantidade=1.5),\n", ""]] },
      { why: "esquece o cupom inventado", swap: [['        pedido(cupons=["GRATIS"]),\n', ""]] },
      {
        why: "repete um cupom que nem existe",
        swap: [['["BEMVINDO", "BEMVINDO"]', '["GRATIS", "GRATIS"]']],
      },
      {
        why: "chama de abuso o pedido no limite",
        swap: [["pedido(quantidade=11)", "pedido(quantidade=11), pedido(quantidade=10)"]],
      },
      {
        why: "os normais não chegam aos limites",
        swap: [
          [
            "pedido(quantidade=1), pedido(quantidade=10)",
            "pedido(quantidade=2), pedido(quantidade=5)",
          ],
        ],
      },
      {
        why: "nenhum normal usa cupom",
        swap: [['pedido(quantidade=10), pedido(cupons=["BEMVINDO"])]', "pedido(quantidade=10)]"]],
      },
      {
        why: "um dos normais é abuso",
        swap: [
          ["return [pedido(quantidade=1),", "return [pedido(quantidade=0), pedido(quantidade=1),"],
        ],
      },
    ],
  },
  "que-ameaca-esta-sem-prova": {
    accept: [
      {
        // Acha os testes por um laço e a data vencida por comparação de texto.
        answer: [
          "for t in $(awk -F' [|] ' '$4==\"reduzir\"{print $5}' docs/ameacas.txt); do grep -rqE \"^def $t\\(\" testes || awk -F' [|] ' -v t=$t '$5==t{print $1}' docs/ameacas.txt; done > ~/cobrar.txt",
          'awk -F\' [|] \' \'$4=="aceitar"{split($5,p,", "); if (p[2] < "2026-03-10") print $1}\' docs/ameacas.txt >> ~/cobrar.txt',
        ],
      },
      { answer: ["echo A7 > ~/cobrar.txt", "echo A5 >> ~/cobrar.txt", "echo A2 >> ~/cobrar.txt"] },
    ],
    reject: [
      {
        why: "procura o nome solto: pega o teste parecido e o comentado",
        answer: [
          "for t in $(grep -o 'teste_[a-z_]*' docs/ameacas.txt); do grep -rq $t testes || grep \"$t\\$\" docs/ameacas.txt; done > ~/cobrar.txt",
        ],
      },
      { why: "não viu o teste comentado", answer: ["printf 'A2\\nA7\\n' > ~/cobrar.txt"] },
      { why: "não viu a data vencida", answer: ["printf 'A2\\nA5\\n' > ~/cobrar.txt"] },
      { why: "cobra toda ameaça aceita", answer: ["printf 'A2\\nA5\\nA6\\nA7\\n' > ~/cobrar.txt"] },
      { why: "lista tudo", answer: ["cut -d' ' -f1 docs/ameacas.txt > ~/cobrar.txt"] },
      {
        why: "aponta certo e ainda troca o nome no modelo",
        answer: [
          "printf 'A2\\nA5\\nA7\\n' > ~/cobrar.txt",
          "sudo sed -i 's/teste_cupom$/teste_cupom_inexistente/' docs/ameacas.txt",
        ],
      },
    ],
  },
  "o-link-de-acompanhar": {
    accept: [
      { answer: [NUMERO, DADOS, MAPA, ACEITA].join("\n") },
      {
        answer: soEste(
          "posição desligada após a entrega",
          NUMERO.replace(
            /o que acontece: .*/,
            "o que acontece: alguém digita 1050 e lê a casa de outra família",
          ),
        ),
      },
      {
        // Vocabulário de quem já trabalha com isso: a troca aparece só no exemplo de endereço.
        answer: [
          tratada(
            "rota /entrega/{id}",
            "IDOR: um cliente abre /entrega/1044 e lê o pedido alheio",
            "corrigir",
            "usar UUID v4 e conferir a posse",
            "GET no endereço antigo devolve 404",
            "Paulo",
          ),
          tratada(
            "JSON da API",
            "a resposta traz CPF, sobrenome e itens que a tela nem exibe",
            "reduzir",
            "a API devolve o mínimo: status e previsão",
            "comparar o JSON com a lista de campos permitidos",
            "Paulo",
          ),
          tratada(
            "mapa",
            "rastreiam o motoboy até em casa",
            "reduzir",
            "posição arredondada em 500 m e desligada após a entrega",
            "entregar e recarregar: sem coordenadas",
            "Bruna",
          ),
          aceita(
            "página",
            "print da tela circula no grupo da família",
            "não há controle técnico que impeça",
            "Bruna",
            "2026-09-10",
          ),
        ].join("\n"),
      },
      { answer: soEste("distância em minutos em vez da posição exata") },
      { answer: soEste("os itens ficam restritos ao aplicativo com login") },
      { answer: soEste("omitir a localização e arredondar o horário") },
      {
        // Outra ordem, com lista e maiúsculas, e a transferência no lugar de uma redução.
        answer: `Ameaça 1: o mapa entrega a rotina do entregador
- Elemento: mapa
- O que acontece: a pessoa que recebeu o link descobre onde o entregador almoça e mora
- Tratamento: Reduzir, mostrando menos
- Requisito: o mapa aparece só quando faltam menos de dez minutos para chegar
- Teste: com o pedido ainda na loja, a API responde sem o campo da posição
- Dono: Rui

Ameaça 2: endereço que se adivinha
- Elemento: endereço /entrega/1043
- O que acontece: um programa percorre todos os números e copia o cadastro inteiro
- Tratamento: Eliminar
- Requisito: cada entrega ganha um código sorteado que vale até o fim do dia seguinte
- Teste: duzentas tentativas seguidas recebem erro e geram um alerta para o plantão
- Dono: time da API

Ameaça 3: registro com o link inteiro
- Elemento: registro de acessos do servidor
- O que acontece: quem lê o registro abre a entrega de qualquer cliente
- Tratamento: Reduzir
- Requisito: o registro guarda apenas os quatro primeiros caracteres do código
- Teste: abrir um link e procurar o código completo no registro, que não aparece
- Dono: Bia, operação

Ameaça aceita
- Elemento: celular da cliente
- O que acontece: quem pega o celular desbloqueado abre a página
- Tratamento: aceitar
- Motivo: quem tem o celular na mão já vê as mensagens e o aplicativo
- Dono: Lia
- Rever em: agosto de 2026
`,
      },
      {
        answer: [
          aceita(
            "mapa",
            "sem internet, a posição do entregador atrasa alguns minutos",
            "o atraso incomoda pouco, e o telefone da loja continua na página",
            "Lia",
            "2026-12-01",
          ),
          tratada(
            "banco de dados",
            "mil pessoas abrem o link ao mesmo tempo e o banco para para a loja inteira",
            "reduzir a carga",
            "guardar a resposta por quinze segundos e limitar cada código a uma consulta por segundo",
            "cem pedidos no mesmo segundo geram uma consulta só, e o resto recebe 429",
            "Davi",
          ),
          tratada(
            "link",
            "mudando o número, qualquer um lê o pedido do vizinho",
            "eliminar",
            "código aleatório no lugar do número, e página sem nome completo",
            "o número antigo responde 404",
            "Davi",
          ),
          tratada(
            "página",
            "o link antigo, esquecido numa conversa, ainda mostra a rua da cliente",
            "eliminar",
            "duas horas depois da entrega a página deixa de existir",
            "com o relógio adiantado três horas, o link responde 410",
            "Lia",
          ),
        ].join("\n"),
      },
      {
        // Resposta em várias linhas, com o texto abaixo do rótulo.
        answer: `Elemento:
a página que abre pelo link
O que acontece:
um estranho tenta todos os números, um por um,
e monta uma lista de endereços com gente doente
Tratamento:
eliminar
Requisito:
o link leva um código longo e sorteado,
e a página mostra: primeiro nome e bairro
Teste:
tentar mil números seguidos dá sempre a mesma página de erro
Responsável:
Davi

Elemento:
o mapa
O que acontece:
o ex-marido da cliente descobre a que horas ela está em casa
Tratamento:
reduzir o que aparece
Requisito:
o link vence quando a entrega termina
Teste:
abrir no dia seguinte mostra que a entrega acabou
Responsável:
Lia

Elemento:
o banco
O que acontece:
a página usa a mesma conta que apaga pedidos
Tratamento:
reduzir
Requisito:
a página lê com uma conta que não escreve
Teste:
um DELETE com essa conta é negado
Responsável:
Bia

Elemento:
a API
O que acontece:
fica fora do ar por meia hora
Tratamento:
vamos aceitar
Motivo:
a cliente liga para a loja, e a entrega chega do mesmo jeito
Responsável:
Bia
Rever em:
julho
`,
      },
    ],
    reject: [
      {
        why: "preguiçosa: frases que servem para qualquer sistema",
        answer: [1, 2, 3]
          .map(() =>
            tratada(
              "sistema",
              "um hacker pode invadir e roubar tudo",
              "reduzir",
              "melhorar a segurança do sistema com boas práticas",
              "testar bem antes de lançar",
              "todos",
            ),
          )
          .concat(aceita("sistema", "pode cair", "acontece com todo mundo", "todos", "depois"))
          .join("\n"),
      },
      {
        why: "entrega o formulário quase vazio",
        answer: `${NUMERO}\nelemento:\no que acontece:\ntratamento:\nrequisito:\nteste:\ndono:\n\n${ACEITA}`,
      },
      {
        why: "ninguém percebeu que o número pode ser trocado",
        answer: [
          DADOS,
          MAPA,
          tratada(
            "registro de acessos",
            "quem lê o registro abre a página da cliente",
            "reduzir",
            "o registro guarda só o começo do endereço",
            "abrir a página e procurar o endereço completo no registro",
            "Marina",
          ),
          ACEITA,
        ].join("\n"),
      },
      {
        why: "nenhum requisito diminui o dado na página",
        answer: [
          NUMERO.replace(/requisito: .*/, "requisito: código aleatório de 128 bits"),
          DADOS.replace(
            /requisito: .*/,
            "requisito: a API confere o código em toda chamada e registra o acesso",
          ),
          MAPA.replace(
            /requisito: .*/,
            "requisito: limitar cada código a uma consulta por segundo",
          ),
          ACEITA,
        ].join("\n"),
      },
      {
        why: "ninguém trocou o número: 2026 é o ano, e 1043 é o pedido da própria cliente",
        answer: [
          tratada(
            "API que responde ao link",
            "em março de 2026 um vizinho leu /entrega/1043 no celular da cliente",
            "eliminar",
            "usar um código aleatório longo",
            "abrir /entrega/1043 devolve 404",
            "Marina",
          ),
          DADOS,
          MAPA,
          ACEITA,
        ].join("\n"),
      },
      { why: "só duas tratadas e a aceita", answer: [NUMERO, DADOS, ACEITA].join("\n") },
      {
        why: "uma tratada ficou sem teste",
        answer: [NUMERO, DADOS, MAPA.replace(/teste: .*/, "teste:"), ACEITA].join("\n"),
      },
      {
        why: "uma tratada ficou sem requisito",
        answer: [NUMERO, DADOS, MAPA.replace(/requisito: .*/, "requisito:"), ACEITA].join("\n"),
      },
      {
        why: "uma ameaça sem dono",
        answer: [NUMERO, DADOS, MAPA.replace("dono: Rui", "dono:"), ACEITA].join("\n"),
      },
      {
        why: "a aceita não tem data",
        answer: [NUMERO, DADOS, MAPA, ACEITA.replace("15/08/2026", "um dia")].join("\n"),
      },
      {
        why: "a aceita não tem motivo",
        answer: [NUMERO, DADOS, MAPA, ACEITA.replace(/motivo: .*/, "motivo:")].join("\n"),
      },
      {
        why: "nada foi aceito",
        answer: [NUMERO, DADOS, MAPA, ACEITA.replace("aceitar", "reduzir")].join("\n"),
      },
    ],
  },
};
