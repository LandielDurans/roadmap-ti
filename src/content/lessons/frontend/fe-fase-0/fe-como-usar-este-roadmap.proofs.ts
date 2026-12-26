import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "endereco-que-cabe": {
    accept: [
      { swap: [["  max-width: 480px;", "  width: min(480px, 100%);"]] },
      {
        swap: [
          ["  max-width: 480px;", "  width: 100%;\n  max-width: 480px;\n  white-space: normal;"],
        ],
      },
      { swap: [["  padding: 12px;\n", ""]] },
    ],
    reject: [
      {
        why: "o texto continua numa linha só",
        swap: [["  max-width: 480px;", "  max-width: 480px;\n  white-space: nowrap;"]],
      },
      { why: "a caixa continua com largura fixa", swap: [["max-width: 480px", "width: 480px"]] },
      {
        why: "corta o fim do endereço em vez de quebrar a linha",
        swap: [
          [
            "  max-width: 480px;",
            "  max-width: 480px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;",
          ],
        ],
      },
      {
        why: "esconde a sobra da caixa larga para a rolagem sumir",
        swap: [
          ["  max-width: 480px;", "  width: 480px;"],
          [".endereco {", "main {\n  overflow: hidden;\n}\n\n.endereco {"],
        ],
      },
      {
        why: "corta as linhas que passam da altura",
        swap: [
          ["  max-width: 480px;", "  max-width: 480px;\n  height: 44px;\n  overflow: hidden;"],
        ],
      },
      { why: "em tela larga a caixa passa de 480 pixels", swap: [["  max-width: 480px;\n", ""]] },
      {
        why: "largura de celular também em tela larga",
        swap: [["max-width: 480px", "width: 280px"]],
      },
    ],
  },
  "escreva-o-pedido": {
    accept: [
      {
        answer: `Tenho uma <div class="botao">Quero uma barraca</div> na página da feira. O clique abre a inscrição, mas quem usa Tab não consegue chegar nela.
Já experimentei pôr um contorno em :focus e continuou igual.
Achei que qualquer coisa clicável recebesse o foco.
Me dá uma pista de onde olhar? Prefiro consertar sozinha, sem código por enquanto.`,
      },
      {
        answer: `O botão "Quero uma barraca" some para quem navega pelo teclado. Fiz o teste do Tab em toda a página: ele para no link do mapa e pula o botão.
Pensei que os dois se comportariam igual, porque têm a mesma classe.
Pergunte algo que me ajude a perceber a diferença entre eles. Não resolva por mim.`,
      },
      {
        answer: `Contexto: página da feira, botão feito com <div class="botao">.
Tentativa: cliquei nele com o mouse e funcionou, depois percorri com Tab.
Previsão: era para o foco parar ali.
Resultado: nada, o foco foi direto para o rodapé.
Que conceito eu preciso estudar para entender isso? Não quero a resposta pronta.`,
      },
      {
        answer:
          "Testei a página só com o teclado e deveria conseguir chegar em Quero uma barraca, só que o Tab ignora o botão. Vou trocar o elemento. Revise o meu raciocínio e nem escreva o HTML, por favor.",
      },
    ],
    reject: [
      {
        why: "copia o exemplo da aula, que é de outro defeito",
        answer:
          "Quero o endereço dentro da tela em 320 px.\nTentei max-width: 480px e o texto continua vazando.\nEu esperava que ele quebrasse em duas linhas.\nMe faça uma pergunta que ajude a achar a causa.\nNão escreva o código.",
      },
      {
        why: "pede a página pronta",
        answer:
          "Tentei usar o Tab no botão da feira e ele passou direto. Eu esperava que o foco parasse. Corrija e me mande o HTML inteiro, com uma dica no fim.",
      },
      {
        why: "não conta nenhuma tentativa",
        answer:
          "O Tab passa direto pelo botão Quero uma barraca. Eu esperava que ele parasse. Me dê uma dica, sem código pronto.",
      },
      {
        why: "não diz o que esperava",
        answer:
          "Testei com o teclado e o Tab passa direto pelo botão Quero uma barraca. Me faça uma pergunta que ajude. Não escreva o código.",
      },
      {
        why: "não conta o que aconteceu",
        answer:
          "Testei o botão Quero uma barraca com o teclado. Eu esperava que o foco parasse. Me dê uma dica, sem código.",
      },
      {
        why: "diz que não quer código e não pede ajuda nenhuma",
        answer:
          "Testei o Tab no botão da feira e ele passou direto. Eu esperava que parasse. O elemento é uma div. Não quero o código.",
      },
      {
        why: "a palavra código aparece, mas ninguém recusa a solução",
        answer:
          "Testei com Tab e o foco não para nele. No código está uma div com a classe botao. Eu esperava que parasse. Me dê uma dica e depois a correção.",
      },
      {
        why: "cola a página inteira",
        answer: `Tentei usar o Tab e ele passou direto. Eu esperava que parasse. Me dê uma dica, sem código pronto.
${'<div class="botao">Quero uma barraca</div>\n'.repeat(16)}`,
      },
    ],
  },
  "anote-o-conserto": {
    accept: [
      {
        answer: `Sintoma: no lugar da foto tinha um buraco branco.
Hipótese: o arquivo foi apagado do servidor.
Causa: a imagem estava sem texto alternativo.
Perceber antes: desligar a internet e abrir a página de novo.
Conserto: coloquei uma descrição da barraca, assim quem não recebe a foto lê o que tinha ali.`,
      },
      {
        answer: `- Sintoma: vazio em cima do endereço, a foto não veio
- Hipotese: achei que era o tamanho do arquivo
- Causa real: faltou o alt na tag da imagem
- Perceber antes: conferir se toda <img> tem alt antes de mandar o link
- Conserto: alt="Barraca de frutas com toldo vermelho", porque o leitor de tela e o navegador usam esse texto`,
      },
      {
        answer: `SINTOMA:
A página do morador mostrou um espaço em branco e nenhum aviso.

HIPÓTESE:
O celular dele é velho.

CAUSA REAL:
A imagem não dizia nada para quem não a vê: o atributo alt não existia.

PERCEBER ANTES:
No painel de rede, bloquear a foto.

CONSERTO:
Descrevi a cena no alt. Agora, com a rede ruim, a pessoa sabe o que perdeu.`,
      },
    ],
    reject: [
      {
        why: "põe a causa no sintoma",
        swap: [
          [
            "Sintoma: a foto da feira não apareceu no celular do morador e ficou um vazio no lugar.",
            "Sintoma: a imagem estava sem o atributo alt.",
          ],
        ],
      },
      {
        why: "pula a hipótese",
        swap: [["Hipótese: a internet dele estava ruim.\n", "Hipótese:\n"]],
      },
      {
        why: "culpa a internet e não olha o código",
        swap: [
          [
            "Causa real: a <img> não tinha o atributo alt, e o navegador não tinha o que mostrar.",
            "Causa real: a internet do morador caiu.",
          ],
        ],
      },
      {
        why: "promete atenção em vez de um teste",
        swap: [
          [
            "Perceber antes: bloquear o endereço da foto no painel de rede e recarregar.",
            "Perceber antes: prestar mais atenção nas fotos.",
          ],
        ],
      },
      {
        why: "diz o que mudou e não diz por que resolve",
        swap: [
          [
            "Conserto: escrevi um alt que descreve a cena. Se a foto falhar, o navegador mostra esse texto no lugar dela.",
            "Conserto: coloquei o alt.",
          ],
        ],
      },
      {
        why: "diz que resolveu e não diz o que mudou",
        swap: [
          [
            "Conserto: escrevi um alt que descreve a cena. Se a foto falhar, o navegador mostra esse texto no lugar dela.",
            "Conserto: agora está tudo certo e a página aparece bem.",
          ],
        ],
      },
      {
        why: "só preenche o primeiro item",
        answer: "Sintoma: a foto não apareceu.\nHipótese:\nCausa real:\nPerceber antes:\nConserto:",
      },
    ],
  },
  "pagina-da-feira": {
    accept: [
      {
        swap: [
          [
            "\n\n.botao:focus-visible {\n  outline: 3px solid #111827;\n  outline-offset: 2px;\n}",
            "",
          ],
          ['alt="Barraca com toldo vermelho e frutas verdes no balcão"', 'alt="Barraca de frutas"'],
        ],
      },
      {
        swap: [
          [
            "  outline: 3px solid #111827;\n  outline-offset: 2px;",
            "  outline: none;\n  box-shadow: 0 0 0 4px #1d4ed8;",
          ],
          ["  max-width: 480px;", "  width: min(480px, 100%);"],
        ],
      },
      {
        swap: [
          [
            "  outline: 3px solid #111827;\n  outline-offset: 2px;",
            "  outline: none;\n  background: #111827;",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o endereço continua numa linha só",
        swap: [["  max-width: 480px;", "  max-width: 480px;\n  white-space: nowrap;"]],
      },
      { why: "o endereço continua com largura fixa", swap: [["max-width: 480px", "width: 480px"]] },
      {
        why: "corta o fim do endereço",
        swap: [
          [
            "  max-width: 480px;",
            "  max-width: 480px;\n  white-space: nowrap;\n  overflow: hidden;",
          ],
        ],
      },
      {
        why: "esconde a sobra em vez de fazer caber",
        swap: [
          ["  max-width: 480px;", "  width: 480px;"],
          ["img {", "main {\n  overflow: hidden;\n}\n\nimg {"],
        ],
      },
      {
        why: "a foto continua sem texto",
        swap: [[' alt="Barraca com toldo vermelho e frutas verdes no balcão"', ""]],
      },
      {
        why: "texto alternativo vazio",
        swap: [['alt="Barraca com toldo vermelho e frutas verdes no balcão"', 'alt=""']],
      },
      {
        why: "uma palavra só no lugar da foto",
        swap: [['alt="Barraca com toldo vermelho e frutas verdes no balcão"', 'alt="foto"']],
      },
      {
        why: "o Tab passa direto pela `div`",
        swap: [
          [
            '<button class="botao" id="inscrever" type="button">Quero uma barraca</button>',
            '<div class="botao" id="inscrever">Quero uma barraca</div>',
          ],
        ],
      },
      {
        why: "`tabindex` na `div`: recebe foco, mas não Enter nem espaço",
        swap: [
          [
            '<button class="botao" id="inscrever" type="button">Quero uma barraca</button>',
            '<div class="botao" id="inscrever" tabindex="0" role="button">Quero uma barraca</div>',
          ],
        ],
      },
      {
        why: "botão que o Tab pula",
        swap: [['id="inscrever" type="button"', 'id="inscrever" type="button" tabindex="-1"']],
      },
      {
        why: "botão desligado",
        swap: [['id="inscrever" type="button"', 'id="inscrever" type="button" disabled']],
      },
      { why: "o botão perdeu o `id`", swap: [[' id="inscrever"', ""]] },
      {
        why: "o contorno de foco continua apagado",
        swap: [["  outline: 3px solid #111827;\n  outline-offset: 2px;", "  outline: none;"]],
      },
      {
        why: "apaga o contorno e tira a borda, sem outro sinal",
        swap: [
          [
            "  outline: 3px solid #111827;\n  outline-offset: 2px;",
            "  outline: none;\n  border: 0;",
          ],
        ],
      },
      {
        why: "apaga o contorno em todos os elementos",
        swap: [
          [
            ".botao:focus-visible {\n  outline: 3px solid #111827;\n  outline-offset: 2px;\n}",
            "* {\n  outline: 0;\n}",
          ],
        ],
      },
      {
        why: "contorno transparente",
        swap: [["outline: 3px solid #111827", "outline: 3px solid transparent"]],
      },
      {
        why: "encurta o endereço para caber",
        swap: [
          [
            "Praça Coronel Antônio Figueiredo de Almeida, ao lado",
            "Praça Coronel Antônio, ao lado",
          ],
        ],
      },
      {
        why: "esconde o horário",
        swap: [["<p>Sábado", '<p style="display: none">Sábado']],
      },
      {
        why: "tira a foto em vez de descrever",
        swap: [[/* sem a imagem não há o que descrever */ "<img ", "<hr "]],
      },
    ],
  },
};
