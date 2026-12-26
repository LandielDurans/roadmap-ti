import type { LessonProofs } from "../../proofs";

const NOME = "Maria Aparecida do Nascimento Cavalcanti";
const RECADO =
  "Trazer touca, chinelo e a autorização assinada. Quem chegar depois das oito espera a próxima turma.";
const VAZIA = "Nenhuma reposição marcada. Quando você faltar, combine um novo dia na recepção.";
const HORA = '<p class="atualizado">Atualizado às 6h40</p>';

export const proofs: LessonProofs = {
  "quero-um-aplicativo": {
    accept: [
      {
        answer:
          "Quem: o ciclista que usa a bike para ir ao trabalho\nSituação: terça cedo, ainda em casa, sem saber se vai de ônibus\nQuer: descobrir se já pode buscar\nAtrapalha: só dá para saber telefonando, e o mecânico está com a mão na graxa\nSinal: de 22 ligações por dia para menos de 10",
      },
      {
        answer:
          "1. Quem: clientes que deixaram a bicicleta na segunda\n2. Situacao: na manhã de terça, com hora para chegar\n3. Quer: uma resposta de sim ou não antes de sair\n4. Atrapalha: a informação fica presa num caderno\n5. Sinal: hoje são 22 telefonemas; em um mês, zero",
      },
      // O ponto de vista do dono também é um problema bem escrito.
      {
        answer:
          "Quem: o dono da oficina, que conserta e atende sozinho\nSituação: no meio de um conserto, com o telefone tocando\nQuer: terminar o serviço sem parar a cada pergunta\nAtrapalha: ninguém além dele sabe o que está escrito no caderno\nSinal: as vinte e duas interrupções de ontem caem pela metade, ou seja, 11",
      },
    ],
    reject: [
      {
        why: "o Sinal não traz os dois números",
        answer:
          "Quem: quem deixou a bicicleta no conserto\nSituação: na manhã seguinte, antes de sair\nQuer: saber se a bicicleta ficou pronta\nAtrapalha: a resposta só existe no caderno\nSinal: os clientes ficam mais satisfeitos",
      },
      {
        why: "o Sinal só repete o número de hoje",
        swap: [
          ["as 22 ligações por dia caem para 5 em um mês", "as 22 ligações diminuem bastante"],
        ],
      },
      {
        why: "a palavra proibida aparece: o problema já traz a solução dentro",
        swap: [["saber se a bicicleta já ficou pronta", "um aplicativo que avise da bicicleta"]],
      },
      {
        why: "um dos cinco campos ficou sem resposta",
        swap: [
          [
            "Atrapalha: a resposta só existe no caderno da oficina, e perguntar interrompe o conserto",
            "Atrapalha:",
          ],
        ],
      },
    ],
  },
  "a-resposta-primeiro": {
    accept: [
      {
        swap: [
          ["--letra-do-aviso: 36px", "--letra-do-aviso: 40px"],
          ["  color: #ffffff;\n", "  color: #ffffff;\n  text-transform: uppercase;\n"],
        ],
      },
      {
        swap: [
          ["--letra-do-aviso: 36px", "--letra-do-aviso: 2rem"],
          ["--letra-das-novidades: 20px", "--letra-das-novidades: 1.25rem"],
          [".fotos {", ".novidades {\n  text-transform: uppercase;\n}\n.fotos {"],
        ],
      },
      // Quem não quer diminuir as novidades aumenta mais o aviso.
      {
        swap: [
          ["--letra-do-aviso: 36px", "--letra-do-aviso: 44px"],
          ["--letra-das-novidades: 20px", "--letra-das-novidades: 32px"],
        ],
      },
    ],
    reject: [
      {
        why: "o aviso continua depois das novidades no HTML",
        swap: [
          ['  <p class="hoje">Hoje não tem aula: temporal</p>\n', ""],
          ["  </section>\n", '  </section>\n  <p class="hoje">Hoje não tem aula: temporal</p>\n'],
        ],
      },
      {
        why: "o título das novidades empata com o aviso",
        swap: [["--letra-das-novidades: 20px", "--letra-das-novidades: 36px"]],
      },
      {
        why: "a letra enorme não cabe no alto da tela",
        swap: [["--letra-do-aviso: 36px", "--letra-do-aviso: 100px"]],
      },
      {
        why: "o aviso some no fundo",
        swap: [["  background: #9f1239;\n", "  background: #f8fafc;\n"]],
      },
      {
        why: "o aviso não aparece",
        swap: [["  background: #9f1239;\n", "  display: none;\n"]],
      },
      {
        why: "as novidades perderam uma das notícias",
        swap: [["        <figcaption>Fotos do festival de março</figcaption>\n", ""]],
      },
      {
        why: "as novidades foram escondidas",
        swap: [[".fotos {", ".novidades {\n  display: none;\n}\n.fotos {"]],
      },
    ],
  },
  "quebre-o-cartao": {
    accept: [
      {
        swap: [
          [NOME, "Bartholomeu Schwarzenberger-Vasconcelos"],
          [">120<", ">10 de 12<"],
        ],
      },
      {
        swap: [
          [NOME, "Maximiliano Gonçalves Vasconcellos"],
          [">120<", ">12/15<"],
        ],
      },
      { swap: [[">120<", ">1.200<"]] },
      { swap: [[">120<", ">Lotada<"]] },
      {
        swap: [
          [">120<", ">Sem vagas!<"],
          [
            RECADO,
            "A piscina abre às 9h por causa da limpeza. Pais, esperem na arquibancada, por favor. Não esqueçam a touca!",
          ],
        ],
      },
    ],
    reject: [
      { why: "o nome ainda cabe", swap: [[NOME, "Ana Paula Souza"]] },
      { why: "as vagas ainda cabem no quadrado", swap: [[">120<", ">12<"]] },
      { why: "as vagas ficaram vazias", swap: [[">120<", "><"]] },
      { why: "o aviso aparece inteiro", swap: [[RECADO, "Trazer touca e chinelo."]] },
      {
        why: "letra triplicada não é dado de escola",
        swap: [[NOME, "aaa bbb ccc ddd eee fff ggg hhh iii jjj kkk"]],
      },
      {
        why: "a mesma palavra em sequência não é um recado",
        swap: [[RECADO, "abc ".repeat(24).trim()]],
      },
      {
        why: "palavra de 40 letras não existe",
        swap: [[NOME, "Mariaaparecidadonascimentocavalcantilima"]],
      },
    ],
  },
  "passe-no-pre-mortem": {
    accept: [
      // Maiúsculas por CSS e a hora por extenso.
      {
        swap: [
          ["  color: var(--cor-do-aviso);", "  color: #7f1d1d;\n  text-transform: uppercase;"],
          [".livre {", ".professor,\n.estado {\n  text-transform: uppercase;\n}\n.livre {"],
          ["Atualizado às 6h40", "Atualizado às 6 h 40 min"],
        ],
      },
      {
        swap: [
          [HORA, '<p class="atualizado">Última atualização: <time>06:40</time></p>'],
          [">Tem vaga<", ">3 lugares<"],
          [">Lotada<", ">Turma cheia<"],
          [
            VAZIA,
            "Nada para repor por enquanto. Se faltar, ligue para a recepção e escolha o dia.",
          ],
        ],
      },
      {
        swap: [
          [">Tem vaga<", ">Disponível<"],
          [VAZIA, "Você está em dia com as aulas. Quando faltar, marque outro dia na recepção."],
        ],
      },
      {
        swap: [
          [">Tem vaga<", ">Vagas abertas<"],
          [">Lotada<", ">Fila de espera<"],
          [VAZIA, "Sem reposições por agora. Faltou? Combine outro dia na recepção."],
        ],
      },
      // A turma empilhada, com o nome em cima.
      {
        swap: [
          [
            "  display: flex;\n  gap: 0.75rem;\n  align-items: center;\n",
            "  display: grid;\n  gap: 0.25rem;\n  justify-items: start;\n",
          ],
          [">Tem vaga<", ">Com lugar<"],
          [">Lotada<", ">Completa<"],
        ],
      },
      // A hora dentro do próprio aviso, em `<small>`, e a lista em dois parágrafos sem ponto.
      {
        swap: [
          [
            '<p class="aviso">Hoje não tem aula: temporal</p>',
            '<p class="aviso">Hoje não tem aula: temporal <small>Atualizado 6h40</small></p>',
          ],
          [`    ${HORA}\n`, ""],
          [
            `<p class="lista">${VAZIA}</p>`,
            "<p>Nenhuma reposição marcada</p><p>Faltou? Fale com a recepção</p>",
          ],
        ],
      },
      { swap: [["  padding: 0.2rem 0.75rem;\n", ""]] },
    ],
    reject: [
      {
        why: "causa 1: o aviso continua claro no branco",
        swap: [["--cor-do-aviso: #9f1239", "--cor-do-aviso: #94a3b8"]],
      },
      {
        why: "causa 1: o aviso foi escondido",
        swap: [["  color: var(--cor-do-aviso);", "  display: none;"]],
      },
      { why: "causa 2: nada diz a hora", swap: [["Atualizado às 6h40", "Atualizado hoje"]] },
      {
        why: "causa 2: a hora não é a da atualização",
        swap: [["Atualizado às 6h40", "Volta às 7h"]],
      },
      {
        why: "causa 2: a hora tem o mesmo peso do aviso",
        swap: [
          ["aula: temporal<", "aula: temporal. Atualizado às 6h40<"],
          [`    ${HORA}\n`, ""],
        ],
      },
      {
        why: "causa 3: o sobrenome continua cortado",
        swap: [
          [
            "  flex: 1;\n  line-height: 1.25;\n",
            "  flex: 1;\n  line-height: 1.25;\n  overflow: hidden;\n  white-space: nowrap;\n",
          ],
        ],
      },
      {
        why: "causa 3: o nome foi abreviado no lugar de aparecer inteiro",
        swap: [["Nascimento Figueiredo", "N. Figueiredo"]],
      },
      { why: "causa 4: só a cor diz o estado", swap: [[">Lotada<", "><"]] },
      { why: "causa 4: as duas turmas dizem o mesmo", swap: [[">Lotada<", ">Tem vaga<"]] },
      { why: "causa 4: a turma com lugar diz que lotou", swap: [[">Tem vaga<", ">Turma cheia<"]] },
      {
        why: "causa 4: a palavra vaza da bolinha",
        swap: [["  padding: 0.2rem 0.75rem;\n", "  width: 16px;\n  height: 16px;\n"]],
      },
      {
        why: "causa 4: letra de 6 pixels para caber na etiqueta",
        swap: [["  padding: 0.2rem 0.75rem;\n", "  font-size: 6px !important;\n"]],
      },
      {
        why: "causa 4: a etiqueta perdeu o contraste",
        swap: [["  background: #fca5a5;\n", "  color: #ffffff;\n  background: #fca5a5;\n"]],
      },
      {
        why: "causa 5: a lista não diz o que fazer",
        swap: [[VAZIA, "Nenhuma reposição para mostrar aqui nesta lista agora."]],
      },
      { why: "causa 5: a lista continua vazia", swap: [[VAZIA, ""]] },
    ],
  },
  "critica-em-quatro-partes": {
    accept: [
      {
        answer:
          "Na tela: dezoito campos com o mesmo peso visual; os cinco obrigatórios aparecem salpicados entre os demais.\nEfeito: a mãe que se matricula de pé no balcão lê tudo para achar o que precisa.\nCritério: pedir primeiro só o indispensável.\nTeste: observar duas mães usando a tela no balcão.",
      },
      {
        answer:
          "Na tela: 18 campos iguais e só 5 obrigatórios, sem marca que os separe.\nEfeito: quem faz a matrícula com uma mão só, porque a outra está carregada de sacolas, desiste no décimo campo.\nCritério: a WCAG pede que o campo obrigatório seja identificado (3.3.2).\nTeste: pedir a três pais que preencham e contar onde param.",
      },
      // Cita a palavra do colega para recusá-la.
      {
        answer:
          "Na tela: 18 campos com o mesmo destaque e 5 obrigatórios misturados.\nEfeito: em vez de dizer que ficou confusa, digo o que vi: o responsável em pé rola três telas e não sabe quais 5 preencher.\nCritério: reconhecer é mais fácil que lembrar, a sexta heurística de Nielsen.\nTeste: cronometrar cinco matrículas no celular e comparar com o papel.",
      },
      {
        answer:
          "1. Na tela: 18 campos com o mesmo destaque; 13 deles são opcionais.\n2. Efeito: o usuário em pé no balcão gasta tempo em campos que ninguém exige.\n3. Critério: visibilidade do que importa, heurística 8.\n4. Teste: gravar a tela de quatro usuários e ver onde o dedo para.",
      },
    ],
    reject: [
      {
        why: "a primeira linha não mostra o que está na tela, com os dois números",
        answer:
          "Na tela: tem 18 coisas ali que não ajudam muito as pessoas.\nEfeito: a pessoa não consegue enviar direito e isso é ruim para todo mundo.\nCritério: deveria ser melhor do que está agora.\nTeste: medir se melhorou depois de mexer.",
      },
      {
        why: "gosto no lugar da observação",
        answer:
          "Na tela: 18 campos num visual cansativo e sem graça, que eu não gosto.\nEfeito: a pessoa acha ruim preencher porque o design é antiquado e pesado demais.\nCritério: precisa ficar com cara de aplicativo atual.\nTeste: mostrar para o chefe e ver se ele gosta.",
      },
      {
        why: "não conta o que acontece com a pessoa",
        swap: [
          [
            "Efeito: quem se matricula em pé, no balcão, lê os 18 para descobrir que só precisava preencher 5.",
            "Efeito: ruim para quem usa",
          ],
        ],
      },
      {
        why: "falta o critério",
        swap: [
          [
            "a matrícula deveria pedir primeiro o que é indispensável e deixar o resto para depois.",
            "bom senso",
          ],
        ],
      },
      {
        why: "o teste não diz o que fazer",
        swap: [
          [
            "peça a três pessoas que façam a matrícula no celular e conte quantos campos elas preenchem sem precisar.",
            "testar de novo",
          ],
        ],
      },
    ],
  },
  "registro-de-decisao": {
    accept: [
      {
        answer:
          "Escolha: cartaz na porta da rua, do lado de fora, onde quem deixa o filho também passa.\nDescartadas: página (2 de 6 avós não acharam o site); telefone (7 horas de uma pessoa só).\nEvidência: 60 famílias não entram na escola, mas param na porta.\nFaria rever: mais de 10 crianças no horário velho na segunda-feira.\nData: 9/4",
      },
      {
        answer:
          "Escolha: a página de consulta, com o link enviado hoje para todas as famílias.\nDescartadas: o cartaz perde quem não entra; ligar ocupa a recepção por sete horas.\nEvidências: fica pronta em quatro dias, antes da troca, e serve para a próxima mudança também.\nFaria rever: metade das famílias sem abrir a página até sexta.\nData: quinta-feira, 9 de abril",
      },
      {
        answer:
          "1. Escolha: ligações, em três turnos, com roteiro de uma frase.\n2. Descartadas: Site - avós não acharam; Cartaz - não alcança quem fica no carro.\n3. Evidência: é a única que chega às cento e quarenta famílias.\n4. Faria rever: se três famílias seguidas não atenderem no primeiro turno.\n5. Data: hoje, 9 de abril",
      },
    ],
    reject: [
      {
        why: "não diz qual opção foi escolhida",
        swap: [
          [
            "Escolha: ligar para as 140 famílias entre hoje e sexta, com a recepção e uma professora dividindo a lista.",
            "Escolha: a opção que atende melhor todas as famílias da escola.",
          ],
        ],
      },
      {
        why: "as descartadas não têm nome nem motivo",
        swap: [
          [
            "cartaz (60 famílias não entram na escola); página de consulta (fica pronta em cima da hora, e 2 de 6 avós não acharam o site).",
            "as outras duas, porque não são tão boas quanto a que foi escolhida.",
          ],
        ],
      },
      {
        why: "só uma das descartadas aparece",
        swap: [
          [
            "cartaz (60 famílias não entram na escola); página de consulta (fica pronta em cima da hora, e 2 de 6 avós não acharam o site).",
            "o cartaz, porque 60 famílias deixam o filho na porta e não entram na escola.",
          ],
        ],
      },
      {
        why: "a evidência é uma opinião",
        swap: [
          [
            "a ligação é a única que alcança as 140; são 420 minutos, 7 horas de telefone que cabem em quatro dias.",
            "achamos que telefonar é mais humano e as famílias preferem assim.",
          ],
        ],
      },
      {
        why: "o sinal para rever não dá para contar",
        swap: [
          [
            "menos de 35 famílias avisadas até o fim do primeiro dia.",
            "se a gente perceber que não está dando certo.",
          ],
        ],
      },
      { why: "falta a data", swap: [["Data: 9 de abril.", "Data:"]] },
    ],
  },
};
