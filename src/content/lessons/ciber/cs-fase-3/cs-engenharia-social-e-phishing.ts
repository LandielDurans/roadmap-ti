import type { Lesson } from "@/domain/lesson";

const CORREIO = `Mar 10 08:55:10 correio postfix/qmgr[902]: 1B77D0: from=<cobranca@papel.example>, size=3980, nrcpt=1 (queue active)
Mar 10 08:55:11 correio postfix/local[915]: 1B77D0: to=<helena@coopvila.example>, relay=local, status=sent (delivered to mailbox)
Mar 10 09:12:01 correio postfix/qmgr[902]: 4A1F2C: from=<cobranca@papel-vila.example>, size=4120, nrcpt=3 (queue active)
Mar 10 09:12:02 correio postfix/local[915]: 4A1F2C: to=<bia@coopvila.example>, relay=local, status=sent (delivered to mailbox)
Mar 10 09:12:02 correio postfix/local[915]: 4A1F2C: to=<gil@coopvila.example>, relay=local, status=bounced (unknown user: "gil")
Mar 10 09:12:03 correio postfix/local[916]: 4A1F2C: to=<caio@coopvila.example>, relay=local, status=sent (delivered to mailbox)
Mar 10 09:13:40 correio postfix/qmgr[902]: 5C0E91: from=<rh@coopvila.example>, size=2210, nrcpt=1 (queue active)
Mar 10 09:13:41 correio postfix/local[915]: 5C0E91: to=<iara@coopvila.example>, relay=local, status=sent (delivered to mailbox)
Mar 10 09:31:20 correio postfix/qmgr[902]: 77D3AE: from=<cobranca@papel-vila.example>, size=4133, nrcpt=2 (queue active)
Mar 10 09:31:21 correio postfix/local[916]: 77D3AE: to=<davi@coopvila.example>, relay=local, status=sent (delivered to mailbox)
Mar 10 09:31:21 correio postfix/local[915]: 77D3AE: to=<bia@coopvila.example>, relay=local, status=sent (delivered to mailbox)
`;

const NAVEGACAO = `2026-03-10T09:15:02 helena GET papel.example/boletos 200
2026-03-10T09:20:11 caio GET entrar.papel-vila.example/ 200
2026-03-10T09:34:50 davi GET entrar.papel-vila.example/ 403
2026-03-10T09:41:07 eva GET entrar.papel-vila.example/ 200
2026-03-10T09:44:30 iara GET coopvila.example/ferias 200
`;

export const lesson: Lesson = {
  topicId: "cs-engenharia-social-e-phishing",
  opening:
    "O pedido chegou pelo e-mail do fornecedor de sempre: trocar a conta em que ele recebe. Mesmo endereço, mesma conversa de meses, mesmo jeito de assinar. SPF, DKIM e DMARC: tudo aprovado. O financeiro trocou, pagou, e três semanas depois o fornecedor verdadeiro ligou para cobrar. Ninguém foi descuidado, e nenhuma barreira falhou. O que faltou?",
  goal: "No fim você liga cada gatilho do golpe à mudança que o desarma, lê o que SPF, DKIM e DMARC garantem e o que não cobrem, acha quem recebeu e quem abriu uma mensagem, e escreve uma regra em que uma pessoa enganada, sozinha, não causa o dano.",
  chapters: [
    {
      id: "gente-boa-tambem-cai",
      title: "Gente boa também cai",
      covers: ["cs-engenharia-social-e-phishing--gatilhos-e-pretextos"],
      blocks: [
        {
          k: "texto",
          text: "Engenharia social é conseguir algo convencendo uma pessoa, em vez de quebrar um sistema. Ela funciona porque usa o que faz alguém ser bom no trabalho: responder rápido, ajudar o colega, respeitar a chefia, não atrasar o pagamento de ninguém. Treinar as pessoas para não terem essas qualidades é impossível, e seria ruim para a empresa.",
        },
        {
          k: "texto",
          text: "O golpe tem duas partes. O pretexto é a história, e a boa história encaixa num processo que já existe: boleto, currículo, entrega, suporte. O gatilho é o que faz a pessoa agir sem parar: urgência, autoridade, medo, recompensa, vontade de ajudar, rotina. A rotina é a menos comentada. Quem processa quarenta notas por dia não investiga a quadragésima primeira.",
        },
        {
          k: "texto",
          text: "Isso muda a pergunta de quem defende. Em vez de perguntar como fazer a pessoa perceber, pergunte que passo do processo tira a força do gatilho. Pressa perde o sentido quando a regra diz que ninguém faz aquilo no mesmo dia.",
        },
        {
          k: "texto",
          text: "Faça o exercício com um golpe que você já recebeu. Que processo real ele imitava? Que passo faltou nesse processo? Quase sempre a resposta é uma confirmação que todos achavam que outra pessoa fazia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "desarme-o-gatilho",
            title: "Desarme o gatilho",
            level: "aquecimento",
            prompt:
              "Ligue cada gatilho à mudança de processo que tira a força dele, sem depender de a pessoa desconfiar.",
            pairs: [
              {
                left: "Urgência: precisa ser agora",
                right: "Alteração de cadastro só vale no dia útil seguinte",
              },
              {
                left: "Autoridade: é a diretora pedindo",
                right: "A regra vale para todos, e a chefia assinou embaixo",
              },
              {
                left: "Medo: sua conta será bloqueada",
                right: "O suporte publica que nunca avisa isso por mensagem",
              },
              {
                left: "Ajuda: esqueci a senha, me empresta a sua?",
                right: "Recuperação de acesso em cinco minutos, para ninguém precisar de favor",
              },
              {
                left: "Rotina: mais uma nota igual às outras",
                right: "O sistema destaca o que mudou em relação ao mês passado",
              },
            ],
            hints: [
              "Para cada gatilho, imagine que a pessoa acreditou na história. Que regra ainda segura?",
              "Um deles se resolve com tecnologia que chama a atenção, e outro com um serviço interno rápido.",
            ],
            explain:
              "Nenhuma das cinco pede que alguém seja mais esperto. A da autoridade só funciona se a diretora cumprir também: no dia em que ela pedir uma exceção e conseguir, a regra acabou, e o golpista vai usar o nome dela.",
          },
        },
      ],
    },
    {
      id: "muda-o-canal",
      title: "Muda o canal, o pedido é o mesmo",
      covers: ["cs-engenharia-social-e-phishing--formas-do-golpe"],
      blocks: [
        {
          k: "lista",
          items: [
            "Phishing em massa: a mesma mensagem para milhares, com um pretexto genérico.",
            "Dirigido: poucas pessoas, com nomes e detalhes reais. É para isso que serve o que se publica sobre a empresa.",
            "Por SMS, por ligação e por aplicativo de conversa: no celular, o endereço completo quase não aparece.",
            "Por QR code: o endereço fica escondido na imagem, e a pessoa sai do computador protegido para o telefone pessoal.",
            "Falso chefe ou fornecedor: pede um pagamento ou uma troca de conta. Às vezes não tem link nem anexo, então nenhum filtro reclama.",
          ],
        },
        {
          k: "texto",
          text: "Voz e vídeo gerados por computador acabaram com um conselho antigo, o de reconhecer a pessoa pela voz. A ligação pode soar como o diretor, com o nome dele no visor. O que não dá para imitar é você ligar de volta, para um número que já tinha antes.",
        },
        {
          k: "texto",
          text: "Por trás de tantas formas, o pedido é quase sempre um destes quatro: dinheiro, senha ou código, abrir algo, ou mudar um cadastro. Ensine os quatro. Quem decora formas é surpreendido pela próxima.",
        },
        {
          k: "texto",
          text: "Combine isso com antecedência, em dia calmo. Quem lida com dinheiro precisa ouvir da própria diretoria que pode desligar na cara dela e ligar de volta. Sem essa permissão dita em voz alta, a pessoa vai obedecer à voz.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-voz-do-diretor",
            title: "A voz do diretor",
            level: "aquecimento",
            prompt:
              "Sexta, 17h40. Uma ligação com a voz do diretor pede um pagamento fora do sistema e diz que ele estará sem sinal pelas próximas horas. O que faz a pessoa do financeiro?",
            options: [
              {
                text: "Faz uma pergunta pessoal que só o diretor saberia responder",
                correct: false,
                feedback:
                  'Muita resposta "que só ele sabe" está numa rede social. E a pessoa decide sob pressão, durante a ligação, que é o que o golpista quer.',
              },
              {
                text: "Desliga e liga para o número do diretor que está no cadastro",
                correct: true,
                feedback:
                  "O canal foi escolhido por ela, e não por quem ligou. Se ninguém atender, o pagamento espera segunda.",
              },
              {
                text: "Pede que ele mande o mesmo pedido por e-mail, para registrar",
                correct: false,
                feedback:
                  "O golpista manda. Um segundo canal só confirma alguma coisa se quem escolheu foi você.",
              },
              {
                text: "Paga e anota a hora, porque a voz e o número conferem",
                correct: false,
                feedback: "Voz se imita, e o número que aparece no visor também se falsifica.",
              },
            ],
            hints: [
              "Quem escolheu o canal em cada opção?",
              "Procure a resposta que continua boa mesmo que a voz seja perfeita.",
            ],
            explain:
              "Repare no detalhe do sinal: a história já vinha com uma desculpa para a pessoa não conferir. Pedido que tenta impedir a confirmação é o sinal mais forte que existe, e vale mais que qualquer erro de português.",
          },
        },
      ],
    },
    {
      id: "o-que-olhar",
      title: "O que olhar, sem virar detetive",
      covers: ["cs-engenharia-social-e-phishing--reconhecer-sem-paranoia"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém examina cem mensagens por dia com lupa. Ensine a pessoa a parar em poucos casos, sempre os mesmos: o pedido mexe com dinheiro, senha, código ou cadastro; ele sai do processo normal; ou alguém tem pressa demais. Nesses casos ela confirma por outro canal. Nos demais, trabalha em paz.",
        },
        {
          k: "texto",
          text: "Do endereço, vale ler o domínio da direita para a esquerda. Em `papel.example.conta-segura.example`, quem manda é `conta-segura.example`; o começo é decoração. Em `papel-vila.example`, o traço faz outro domínio, sem relação com `papel.example`. E o nome que aparece antes do endereço não prova nada: quem envia escreve o que quiser.",
        },
        {
          k: "texto",
          text: "Aposente o conselho de procurar erro de português. Texto impecável custa zero hoje, e muita mensagem legítima tem erro.",
        },
        {
          k: "texto",
          text: "Confirmar também precisa ser barato. Se a ligação leva vinte minutos e o cadastro está desatualizado, a equipe pula a etapa na primeira semana cheia. Telefone conferido uma vez por ano e um campo no sistema para anotar com quem se falou fazem mais pela segurança que um cartaz.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quais-param-para-confirmar",
            title: "Quais param para confirmar?",
            level: "pratica",
            prompt:
              "Fila de pedidos do financeiro. O cadastro diz que a papelaria usa `papel.example` e a gráfica, `grafica.example`. A regra da casa: confirma por outro canal todo pedido que mude cadastro, peça senha ou código, ou venha de domínio que não é o do cadastro. Marque as linhas que param.",
            lang: "texto",
            code: `09:02 | cobranca@papel.example        | segunda via da nota 311, urgente, vence hoje
09:10 | contato@grafica.example       | nova conta bancária a partir deste mês
09:15 | cobranca@papel-vila.example   | nota 312, valor igual ao do mês passado
09:31 | rh@coopvila.example           | lembrete: entregar o recibo de férias
09:40 | notas@avisos.papel.example    | nota 313 disponível no portal de sempre
09:52 | cobranca@papel.example.br-nota.example | nota 314 em anexo
10:05 | suporte@coopvila.example      | confirme o código que chegou no seu celular`,
            lines: [2, 3, 6, 7],
            hints: [
              "Leia o domínio do fim para o começo. `avisos.papel.example` pertence a quem?",
              "Urgência sozinha não está na regra. Domínio certo com pedido perigoso está.",
            ],
            explain:
              "A primeira tem pressa e é normal: mesma empresa, mesmo processo. A segunda vem do domínio certo e para mesmo assim, porque muda a conta. Foi esse o caso da abertura. A última parece interna, e suporte nenhum precisa do código que chegou para você: ele existe para provar que você é você.",
          },
        },
      ],
    },
    {
      id: "tres-siglas",
      title: "O que três siglas garantem",
      covers: ["cs-engenharia-social-e-phishing--barreiras-no-email"],
      blocks: [
        {
          k: "texto",
          text: "O e-mail nasceu sem conferir remetente. Três registros no DNS consertam parte disso. O SPF lista que servidores podem enviar pelo domínio, e olha o endereço técnico do envio, que a pessoa não vê. O DKIM põe uma assinatura na mensagem, com o nome do domínio que assinou. O DMARC liga os dois ao que a pessoa vê: exige que ao menos um tenha passado para o mesmo domínio do remetente visível.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Registro em _dmarc.coopvila.example",
          code: "v=DMARC1; p=quarantine; adkim=s; aspf=r; rua=mailto:dmarc@coopvila.example",
          notes: [
            {
              from: 1,
              text: "`p` diz o que fazer com o que falha: `none` só observa, `quarantine` trata como suspeito, `reject` recusa. `adkim` e `aspf` dizem se o domínio precisa ser idêntico (`s`) ou basta ser da mesma organização (`r`, o padrão). `rua` recebe os relatórios.",
            },
          ],
        },
        {
          k: "texto",
          text: "Comece em `none` e leia os relatórios, porque sempre aparece um sistema esquecido que envia em seu nome. Onde pessoas podem escrever em listas de discussão, a norma atual, a RFC 9989, desaconselha o `reject`, porque ele derruba mensagens que passam por essas listas. Quem quiser mesmo assim passa antes ao menos um mês em `none` e outro tanto em `quarantine`, e compara os resultados.",
        },
        {
          k: "texto",
          text: "Agora os limites. O DMARC protege o seu domínio de ser imitado exatamente. Ele não diz nada sobre um domínio parecido, que o golpista registrou e configurou direito. E não diz nada sobre a conta verdadeira de um fornecedor, usada por quem roubou a senha. Passar nos três significa que a mensagem saiu de onde diz ter saído. O pedido continua sem verificação.",
        },
        {
          k: "texto",
          text: "Para o domínio parecido, há o que fazer fora do e-mail: registrar as variações mais óbvias do seu nome, ser avisado quando alguém registra outra e mostrar um aviso nas mensagens que vêm de fora. O aviso ajuda pouco se aparecer em todas; reserve para o primeiro contato de um endereço novo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-juiz-do-dmarc",
            title: "O juiz do DMARC",
            level: "pratica",
            runtime: "python",
            prompt:
              "Escreva `julga(visivel, spf, dkim, politica)`. `visivel` é o domínio do remetente que a pessoa vê. `spf` é um par `(passou, dominio)`. `dkim` é uma lista de pares iguais, porque a mensagem pode ter várias assinaturas. `politica` é um dicionário com `p` e, às vezes, `aspf` e `adkim`.\n- Está alinhado quem passou e tem o mesmo domínio do visível: idêntico no modo `s`; da mesma organização no modo `r`, que vale quando o campo falta.\n- Um alinhado, de qualquer um dos dois, basta: devolva `'passa'`.\n- Sem nenhum, devolva `'observa'`, `'suspeito'` ou `'recusa'`, conforme `p` for `none`, `quarantine` ou `reject`.\nUse `organizacao(dominio)`, que já está pronta.",
            starter: `def organizacao(dominio):
    """Aqui, os dois ultimos nomes. Na vida real ha regras para casos como com.br."""
    return ".".join(dominio.lower().split(".")[-2:])


def julga(visivel, spf, dkim, politica):
    if spf[0] or any(passou for passou, _ in dkim):
        return "passa"
    return "recusa"


POLITICA = {"p": "quarantine", "adkim": "s"}
print(julga("coopvila.example", (True, "envio.coopvila.example"), [], POLITICA))
print(julga("coopvila.example", (True, "golpe.example"), [(True, "golpe.example")], POLITICA))
print(julga("papel-vila.example", (True, "papel-vila.example"), [], {"p": "reject"}))
`,
            solution: `def organizacao(dominio):
    """Aqui, os dois ultimos nomes. Na vida real ha regras para casos como com.br."""
    return ".".join(dominio.lower().split(".")[-2:])


def alinhado(visivel, resultado, modo):
    passou, dominio = resultado
    if not passou:
        return False
    if modo == "s":
        return dominio.lower() == visivel.lower()
    return organizacao(dominio) == organizacao(visivel)


def julga(visivel, spf, dkim, politica):
    if alinhado(visivel, spf, politica.get("aspf", "r")):
        return "passa"
    if any(alinhado(visivel, d, politica.get("adkim", "r")) for d in dkim):
        return "passa"
    return {"none": "observa", "quarantine": "suspeito", "reject": "recusa"}[politica["p"]]


POLITICA = {"p": "quarantine", "adkim": "s"}
print(julga("coopvila.example", (True, "envio.coopvila.example"), [], POLITICA))
print(julga("coopvila.example", (True, "golpe.example"), [(True, "golpe.example")], POLITICA))
print(julga("papel-vila.example", (True, "papel-vila.example"), [], {"p": "reject"}))
`,
            tests: [
              {
                name: "passar em nome de outro domínio não vale",
                hint: "SPF e DKIM do golpista passam, para o domínio do golpista. Compare com o visível.",
                expr: `julga("a.example", (True, "b.example"), [(True, "b.example")], {"p": "reject"})`,
                expect: "'recusa'",
              },
              {
                name: "domínio parecido, que só termina igual, não vale",
                hint: "`papel-vila.example` termina com `vila.example` e é outro domínio. Compare a organização inteira.",
                expr: `julga("vila.example", (True, "papel-vila.example"), [(True, "papel-vila.example")], {"p": "reject"})`,
                expect: "'recusa'",
              },
              {
                name: "um dos dois alinhado basta",
                expr: `[julga("a.example", (True, "a.example"), [(False, "a.example")], {"p": "reject"}), julga("a.example", (False, "a.example"), [(True, "a.example")], {"p": "reject"})]`,
                expect: "['passa', 'passa']",
              },
              {
                name: "domínio certo que não passou não conta",
                expr: `julga("a.example", (False, "a.example"), [(False, "a.example")], {"p": "reject"})`,
                expect: "'recusa'",
              },
              {
                name: "sem o campo, vale o modo da mesma organização",
                hint: "`politica.get('aspf', 'r')` dá o padrão quando o campo falta.",
                expr: `[julga("a.example", (True, "envio.a.example"), [], {"p": "reject"}), julga("loja.a.example", (False, ""), [(True, "a.example")], {"p": "reject"})]`,
                expect: "['passa', 'passa']",
              },
              {
                name: "no modo exato, subdomínio não serve, e cada campo cuida do seu",
                hint: "`aspf` vale para o SPF e `adkim` para o DKIM. Um pode ser `s` e o outro `r`.",
                expr: `[julga("a.example", (True, "x.a.example"), [], {"p": "reject", "aspf": "s"}), julga("a.example", (False, ""), [(True, "x.a.example")], {"p": "reject", "adkim": "s"}), julga("a.example", (True, "x.a.example"), [], {"p": "reject", "adkim": "s"}), julga("a.example", (False, ""), [(True, "x.a.example")], {"p": "reject", "aspf": "s"})]`,
                expect: "['recusa', 'recusa', 'passa', 'passa']",
              },
              {
                name: "a segunda assinatura também conta",
                hint: "Uma lista de discussão ou um serviço de envio acrescenta a dele. Olhe todas.",
                expr: `julga("a.example", (False, ""), [(True, "envios.example"), (True, "a.example")], {"p": "reject"})`,
                expect: "'passa'",
              },
              {
                name: "a política decide o destino de quem falha",
                expr: `[julga("a.example", (False, ""), [], {"p": p}) for p in ("none", "quarantine", "reject")]`,
                expect: "['observa', 'suspeito', 'recusa']",
              },
            ],
            hints: [
              "Escreva uma função para uma pergunta só: este resultado passou e é do domínio visível?",
              "No modo `s`, compare os domínios. No modo `r`, compare `organizacao` dos dois.",
              "`any(...)` percorre as assinaturas. O destino de quem falha cabe num dicionário.",
            ],
            explain:
              "Olhe a terceira linha do exemplo: `papel-vila.example` passou, com nota máxima. É um domínio de verdade, configurado com capricho, que não é o do seu fornecedor. O DMARC respondeu certo à pergunta que sabe responder. Quem compara com o cadastro é o seu processo.",
          },
        },
      ],
    },
    {
      id: "uma-pessoa-sozinha",
      title: "O que uma pessoa sozinha consegue?",
      covers: ["cs-engenharia-social-e-phishing--barreiras-na-conta"],
      blocks: [
        {
          k: "texto",
          text: "Parta do princípio de que alguém vai acreditar. O que essa pessoa consegue fazer sozinha? Se ela consegue entregar a conta, use uma forma de entrar que não dê para entregar. A chave de segurança e a passkey só respondem ao endereço em que foram cadastradas, então num site parecido elas simplesmente não funcionam. O NIST escreve que senha, código de aplicativo e confirmação por SMS não resistem a phishing: a pessoa pode digitar tudo no lugar errado.",
        },
        {
          k: "texto",
          text: "Ponha também um alarme para o que o invasor faz depois. Com uma caixa de e-mail na mão, ele pode criar uma regra que encaminha ou esconde as respostas, para conversar em paz com as vítimas. Regra de encaminhamento nova para fora da empresa merece aviso na hora. E desligue as formas antigas de login que não pedem o segundo fator.",
        },
        {
          k: "texto",
          text: "Se ela consegue pagar, divida o passo. Uma pessoa pede a mudança, outra confirma por telefone e aprova. Não é desconfiança de ninguém: é o que faz com que enganar uma não baste.",
        },
        {
          k: "texto",
          text: "Olhe para o seu suporte com a mesma pergunta. Se basta ligar chorando para ganhar uma senha nova, a chave de segurança de todo mundo foi contornada por telefone. Troca de fator pede conferência com o gestor, num canal interno que o suporte escolhe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-teria-parado",
            title: "O que teria parado o pagamento?",
            level: "pratica",
            prompt:
              "Volte à abertura: o pedido saiu da conta verdadeira do fornecedor, invadida, e passou em SPF, DKIM e DMARC. Marque o que, na cooperativa, teria evitado o prejuízo.",
            options: [
              {
                text: "Ligar para o telefone do contrato antes de trocar a conta",
                correct: true,
                feedback:
                  "O fornecedor teria dito que não pediu nada. E teria descoberto ali que a caixa dele estava invadida.",
              },
              {
                text: "Subir o DMARC da cooperativa para `p=reject`",
                correct: false,
                feedback:
                  "Isso dificulta que alguém escreva em nome da cooperativa. Aqui o remetente era outro, e legítimo.",
              },
              {
                text: "Segunda pessoa aprovando toda mudança de dados bancários",
                correct: true,
                feedback:
                  "Desde que ela confira de fato, com o cadastro na mão. Aprovação de olhos fechados é só um clique a mais.",
              },
              {
                text: "Chave de segurança nas contas da cooperativa",
                correct: false,
                feedback:
                  "Protege as contas dela. A invadida era a do fornecedor, e a pessoa do financeiro não entregou senha nenhuma.",
              },
              {
                text: "Responder ao e-mail perguntando se a mudança é verdadeira",
                correct: false,
                feedback:
                  "Quem responde é o invasor, que está com a caixa aberta. Por isso o outro canal precisa ser outro mesmo.",
              },
              {
                text: "Conta nova só recebe depois de um prazo, com aviso ao contato antigo",
                correct: true,
                feedback:
                  "O prazo tira a força da pressa, e o aviso por outro caminho chega ao fornecedor de verdade.",
              },
            ],
            hints: [
              "Para cada medida, pergunte de quem é a conta que ela protege.",
              "As três certas são de processo.",
            ],
            explain:
              "As outras medidas continuam valendo a pena, contra outros golpes. O erro é achar que uma barreira cobre tudo. Monte a lista ao contrário: escolha o dano, e veja o que ainda fica no caminho quando a mensagem é perfeita.",
          },
        },
      ],
    },
    {
      id: "a-primeira-hora",
      title: "A primeira hora depois do aviso",
      covers: ["cs-engenharia-social-e-phishing--reportar-e-responder"],
      blocks: [
        {
          k: "texto",
          text: "Alguém avisou. A primeira resposta é obrigado, e a segunda é o que aconteceu depois. Quem avisa e não ouve nada para de avisar. O caminho precisa ser um só, fácil e conhecido, e com uma alternativa por telefone, porque o computador de quem caiu pode estar comprometido.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Pergunte o que a pessoa fez: só leu, abriu, digitou senha, aprovou algo, pagou.",
            "Se houve pagamento, ligue para o banco antes de qualquer análise. Minutos contam.",
            "Se digitou senha, encerre as sessões abertas, troque a credencial e procure regra de encaminhamento nova.",
            "Procure quem mais recebeu, retire a mensagem das caixas e bloqueie o endereço de destino.",
            "Fale com quem abriu, um por um, e avise os demais com o sinal que denunciava.",
          ],
        },
        {
          k: "texto",
          text: "Anote as horas enquanto age: quando chegou, quando alguém avisou, quando a mensagem saiu das caixas. Se houver dados pessoais expostos, a pessoa que cuida de privacidade entra na conversa no mesmo dia, porque pode haver prazo para comunicar.",
        },
        {
          k: "texto",
          text: "Trocar a senha sem encerrar as sessões deixa o invasor dentro, porque a sessão que ele abriu continua valendo. E quem avisou raramente é a única vítima: o quarto passo é o que transforma um aviso em proteção para todos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "quem-mais-recebeu",
            title: "Quem mais recebeu?",
            level: "pratica",
            prompt:
              "A Bia avisou: a mensagem de `cobranca@papel-vila.example` é golpe. No `/var/log/mail.log`, cada mensagem tem um código de fila. A linha com `from=` traz o remetente, e as linhas com o mesmo código e `to=` trazem os destinatários e se foi entregue (`status=sent`). O `~/navegacao.log` mostra quem abriu que endereço, com o código da resposta.\n- Grave em `~/recebeu.txt` o login de cada pessoa que recebeu a mensagem, sem repetir. O login é o que vem antes do `@`.\n- Grave em `~/abriu.txt` o login de quem abriu `entrar.papel-vila.example` e recebeu a página (código 200).\nUm login por linha, em qualquer ordem. O fornecedor verdadeiro usa `papel.example`.",
            setup: {
              files: {
                "/var/log/mail.log": CORREIO,
                "/home/ana/navegacao.log": NAVEGACAO,
              },
            },
            goals: [
              {
                name: "A lista de quem recebeu está completa e sem sobra",
                check:
                  "[ \"$(sed 's/ *$//' /home/ana/recebeu.txt | grep . | sort)\" = \"$(printf 'bia\\ncaio\\ndavi')\" ]",
                hint: "O remetente mandou mais de uma vez: ache todos os códigos dele. Depois busque as linhas `to=` desses códigos com `status=sent`, e tire os repetidos.",
              },
              {
                name: "A lista de quem abriu a página está certa",
                check:
                  "[ \"$(sed 's/ *$//' /home/ana/abriu.txt | grep . | sort)\" = \"$(printf 'caio\\neva')\" ]",
                hint: "`grep entrar.papel-vila ~/navegacao.log` mostra três acessos. Um deles foi bloqueado.",
              },
            ],
            solution: [
              "grep 'from=<cobranca@papel-vila.example>' /var/log/mail.log",
              "grep -E '4A1F2C|77D3AE' /var/log/mail.log | grep 'status=sent'",
              "grep -E '4A1F2C|77D3AE' /var/log/mail.log | grep 'status=sent' | sed 's/.*to=<//; s/@.*//' | sort -u > ~/recebeu.txt",
              "grep 'entrar.papel-vila.example' ~/navegacao.log | grep ' 200$' | cut -d' ' -f2 > ~/abriu.txt",
              "cat ~/recebeu.txt ~/abriu.txt",
            ],
            hints: [
              "Primeiro os códigos: `grep papel-vila /var/log/mail.log`. São dois.",
              "`grep -E 'CODIGO1|CODIGO2' /var/log/mail.log | grep status=sent` mostra as entregas.",
              "Você pode escrever os arquivos com `nano`. O que vale é a lista.",
            ],
            explain:
              'Compare as duas listas: a Eva abriu a página e não recebeu a mensagem. Alguém encaminhou para ela. Quem só limpasse as caixas dos destinatários deixaria a Eva de fora, com a senha talvez entregue. O Davi foi salvo pelo bloqueio, e vale contar isso a ele. Agora são duas conversas, e nenhuma começa com "por que você clicou?".',
          },
        },
      ],
    },
    {
      id: "meca-o-aviso",
      title: "Meça o aviso, não o clique",
      covers: ["cs-engenharia-social-e-phishing--treinar-e-medir"],
      blocks: [
        {
          k: "texto",
          text: "Palestra anual, sozinha, muda pouco. Prefira dez minutos por mês, com um caso real e sem nomes. Leve o golpe que a empresa recebeu na semana passada, pergunte onde cada um teria parado e termine com o jeito de avisar. O CERT.br publica fascículos e slides prontos em português.",
        },
        {
          k: "texto",
          text: "Simulação é opcional, e delicada. O centro de segurança do governo britânico, o NCSC, lembra que nenhum treino ensina a reconhecer tudo, que punir quem clica não funciona e que há risco legal. Se fizer, tenha autorização, RH e jurídico cientes, e nada de tema cruel: aviso de demissão ou de bônus falso ensina a equipe a desconfiar de você.",
        },
        {
          k: "texto",
          text: "O número de cliques depende de quão difícil foi a mensagem, então comparar meses engana. O que protege é o aviso. Meça quantos avisaram, em quanto tempo chegou o primeiro, e quantos de quem clicou contaram. Esse último mede confiança.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quem-clicou-e-contou",
            title: "Quem clicou e contou",
            level: "aquecimento",
            prompt:
              "Numa simulação autorizada, 120 pessoas receberam a mensagem, 18 clicaram e 30 avisaram. Desses 30 avisos, 6 vieram de quem tinha clicado. Que porcentagem de quem clicou contou? Responda com uma casa depois da vírgula.",
            answer: 33.3,
            tolerance: 0.1,
            unit: "%",
            hints: ["O total é o de quem clicou, e não o de quem recebeu.", "6 dividido por 18."],
            explain:
              "Um terço contou, e doze pessoas clicaram e ficaram quietas. Numa mensagem de verdade seriam doze contas abertas que ninguém está olhando. Esse número melhora quando quem avisa é bem tratado, e piora na primeira vez em que alguém é exposto.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "a-regra-de-uma-pagina",
    title: "A regra de uma página",
    level: "desafio",
    prompt:
      "Escreva a regra da cooperativa para pedidos de mudança de dados bancários. Quem lê é a equipe do financeiro, e o texto fica na parede. Diga:\n- para que número se liga antes de mudar, e que o número da mensagem não serve;\n- que duas pessoas participam, e o que cada uma faz;\n- que a regra vale também para pedido da diretoria e para pedido urgente;\n- por onde avisar, e a quem;\n- o que fazer primeiro se o pagamento já saiu;\n- que quem avisa não é punido, mesmo que tenha errado.\nFale com a pessoa, em frases curtas, entre 400 e 1.300 caracteres. Não escreva exemplo de mensagem de golpe.",
    starter: `Mudança de dados bancários de fornecedor

Antes de mudar:

Quem faz o quê:

Exceções:

Desconfiou? Avise:

O pagamento já saiu?

Se você errou:
`,
    rules: [
      {
        name: "Confirma por telefone que já estava no cadastro ou no contrato",
        must: ["(lig(ue|ar|a|amos)|telefon)", "(cadastro|contrato)"],
        fix: "Diga para onde ligar: o telefone que já está no cadastro ou no contrato, e não um que chegou agora.",
      },
      {
        name: "Avisa que o número e a resposta da própria mensagem não servem",
        must: [
          "(n[ãa]o|nunca|jamais)[^.\\n]{0,60}(mensagem|e-?mail|pedido)|(mensagem|e-?mail|pedido)[^.\\n]{0,60}(n[ãa]o (serve|vale|use|confirma)|nunca)",
        ],
        fix: "Escreva que não se usa o número que veio na mensagem, nem se responde a ela para confirmar.",
      },
      {
        name: "Duas pessoas, cada uma com a sua parte",
        must: [
          "(duas pessoas|(segund[ao]|outr[ao]) (pessoa|colega|funcion[áa]ri[ao])|dois (colegas|funcion[áa]rios)|uma pessoa[^.\\n]*(outra|segunda))",
          "(aprova|confere|confirma|libera|autoriza)",
        ],
        fix: "Uma pessoa registra o pedido, e outra confere e aprova. Diga as duas partes.",
      },
      {
        name: "Vale para a diretoria e para pedido urgente",
        must: [
          "(diretor|diretoria|chefia|presid[êe]n|ger[êe]ncia)",
          "(urgen|pressa|hoje mesmo|imediat)",
        ],
        fix: "Cite as duas exceções que o golpe tenta usar, e diga que a regra vale para elas também.",
      },
      {
        name: "Diz por onde avisar",
        must: [
          "(avis|report|comuni|(chame|fale com|mande)(?![^\\n]{0,30}(fornecedor|banco)))[^\\n]{0,120}(ramal|bot[ãa]o|canal|telefone|seguranca@|segurança@|suporte|equipe|ti\\b)",
        ],
        fix: 'Dê um caminho concreto: um ramal, um botão, um endereço. "Avise o responsável" não ajuda quem está nervoso.',
      },
      {
        name: "Se já pagou, o banco vem primeiro",
        must: [
          "(pag(ou|amento|o|uei)|saiu|transfer)[^\\n]{0,160}banco|banco[^\\n]{0,160}(pag(ou|amento|o|uei)|saiu|transfer|devolu|bloque)",
        ],
        fix: "O primeiro passo é ligar para o banco e pedir o bloqueio ou a devolução. A análise vem depois.",
      },
      {
        name: "Quem avisa não é punido",
        must: [
          "(ningu[ée]m|nenhum|n[ãa]o|sem|nunca|nem)[^.\\n]{0,60}(puni|culpa|bronca|advert|castig|penal|problema)",
        ],
        mustNot: [
          "(?<!(?:n[ãa]o|nunca|ningu[ée]m|nem|nenhum[^.\\n]{0,30}) )(ser[áa]|v[ãa]o ser|pode ser|est[áa] sujeit[oa] a) (punid|advertid|demitid|responsabilizad|descontad|puni[çc]|demiss|desconto)",
        ],
        fix: "Diga claramente que avisar não traz punição, mesmo que a pessoa tenha errado. E tire qualquer ameaça.",
      },
      {
        name: "Cabe na parede e fala com a pessoa",
        minChars: 400,
        maxChars: 1300,
        mustNot: ["(caro|prezad[oa]s?) (cliente|fornecedor|parceiro)", "https?:"],
        fix: "Entre 400 e 1.300 caracteres, sem modelo de mensagem de golpe e sem link.",
      },
    ],
    hints: [
      "Escreva para alguém cansado, numa sexta à tarde. Uma ordem por frase.",
      "O modelo da tela já traz os seis assuntos. Preencha cada um com uma ação que dê para fazer.",
      "Teste com a abertura da aula: a regra teria parado aquele pagamento?",
    ],
    model: `Mudança de dados bancários de fornecedor

Antes de mudar: ligue para o telefone que está no contrato. O número que veio na mensagem não serve. Responder ao e-mail também não confirma nada.

Quem faz o quê: uma pessoa registra o pedido e faz a ligação. Outra pessoa confere o cadastro, anota com quem se falou e aprova. A conta nova só vale no dia útil seguinte.

Exceções: nenhuma. A regra vale para pedido da diretoria e para pedido urgente. Se alguém tiver pressa, mostre esta folha.

Desconfiou? Avise a segurança no ramal 200 ou pelo botão de denúncia do e-mail. Não apague a mensagem.

O pagamento já saiu? Ligue agora para o banco e peça o bloqueio e a devolução. Depois avise o ramal 200.

Se você errou, conte logo. Ninguém é punido por avisar, e cada minuto ajuda a recuperar o dinheiro.`,
    explain:
      'Leia a sua regra com a voz de quem quer furá-la: "sou a diretora, é urgente, o telefone do contrato mudou". Se ela ainda segura, está pronta. A frase sobre punição não é gentileza. Ela decide se você vai saber do próximo caso em cinco minutos ou em três semanas. Peça que a diretoria assine embaixo.',
  },
  recap: [
    "O golpe usa pressa, autoridade e rotina. Mude o processo para que o gatilho perca a força.",
    "Dinheiro, senha, código e cadastro param sempre, e se confirmam num canal que você escolheu.",
    "SPF, DKIM e DMARC dizem de que domínio a mensagem saiu. Domínio parecido e conta invadida passam.",
    "Chave de segurança e passkey não funcionam em site parecido. Código digitado funciona.",
    "Depois do aviso: banco, sessões, quem mais recebeu, quem abriu. E obrigado a quem contou.",
    "Meça quantos avisam e em quanto tempo. Medo de punição esconde o próximo caso.",
  ],
};
