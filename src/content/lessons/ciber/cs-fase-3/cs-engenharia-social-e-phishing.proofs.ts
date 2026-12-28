import type { LessonProofs } from "../../proofs";

const listas = (recebeu: string[], abriu: string[]) => [
  `printf '${recebeu.join("\\n")}\\n' > ~/recebeu.txt`,
  `printf '${abriu.join("\\n")}\\n' > ~/abriu.txt`,
];

const BASE = `Vai mudar a conta de um fornecedor?
1. Ligue para o telefone do cadastro. Não use o número que veio na mensagem.
2. São duas pessoas: uma anota o pedido e liga, a outra confere e aprova.
3. Pedido da diretoria ou com urgência segue a mesma regra. Sem exceção.
4. Achou estranho? Avise a equipe de TI pelo ramal 200.
5. Já pagou? Ligue primeiro para o banco e peça a devolução.
6. Errou? Conte. Aqui não há punição para quem avisa, e a pressa em contar é o que salva o dinheiro.
Dúvida é motivo suficiente para parar.`;

export const proofs: LessonProofs = {
  "quais-param-para-confirmar": {
    accept: [{ answer: ["7", "6", "3", "2"] }],
    reject: [
      { why: "para pela pressa, que não está na regra", answer: ["1", "2", "3", "6", "7"] },
      { why: "confia no domínio certo com pedido perigoso", answer: ["3", "6"] },
      { why: "acusa o subdomínio legítimo", answer: ["2", "3", "5", "6", "7"] },
      { why: "lê o domínio pelo começo", answer: ["2", "3", "7"] },
    ],
  },
  "o-juiz-do-dmarc": {
    accept: [
      {
        answer: `def organizacao(dominio):
    return ".".join(dominio.lower().split(".")[-2:])


def julga(visivel, spf, dkim, politica):
    todos = [(spf, politica.get("aspf") or "r")] + [(d, politica.get("adkim") or "r") for d in dkim]
    for (ok, dominio), modo in todos:
        a, b = visivel, dominio
        if modo == "r":
            a, b = organizacao(a), organizacao(b)
        if ok and a == b:
            return "passa"
    if politica["p"] == "none":
        return "observa"
    return "suspeito" if politica["p"] == "quarantine" else "recusa"
`,
      },
    ],
    reject: [
      {
        why: "aceita quem passou por qualquer domínio",
        swap: [["    return organizacao(dominio) == organizacao(visivel)", "    return True"]],
      },
      {
        why: "não olha se passou",
        swap: [["    if not passou:\n        return False\n", ""]],
      },
      {
        why: "ignora o modo exato",
        swap: [['if modo == "s":', "if False:"]],
      },
      {
        why: "usa o modo exato quando o campo falta",
        swap: [
          ['politica.get("aspf", "r")', 'politica.get("aspf", "s")'],
          ['politica.get("adkim", "r")', 'politica.get("adkim", "s")'],
        ],
      },
      {
        why: "troca os campos dos dois mecanismos",
        swap: [
          ['politica.get("aspf", "r")', 'politica.get("X", "r")'],
          ['politica.get("adkim", "r")', 'politica.get("aspf", "r")'],
          ['politica.get("X", "r")', 'politica.get("adkim", "r")'],
        ],
      },
      {
        why: "só olha a primeira assinatura",
        swap: [["for d in dkim)", "for d in dkim[:1])"]],
      },
      {
        why: "exige os dois",
        swap: [
          [
            '    if alinhado(visivel, spf, politica.get("aspf", "r")):\n        return "passa"\n    if any(',
            '    if alinhado(visivel, spf, politica.get("aspf", "r")) and any(',
          ],
        ],
      },
      {
        why: "recusa sempre, sem ler a política",
        swap: [['[politica["p"]]', '["reject"]']],
      },
      {
        why: "aceita o domínio parecido, que só termina igual",
        swap: [
          [
            "return organizacao(dominio) == organizacao(visivel)",
            "return dominio.endswith(visivel) or visivel.endswith(dominio)",
          ],
        ],
      },
    ],
  },
  "quem-mais-recebeu": {
    accept: [
      {
        answer: [
          "for q in $(awk '/from=<cobranca@papel-vila.example>/ {print $6}' /var/log/mail.log); do grep \" $q to=\" /var/log/mail.log | grep status=sent | grep -oP 'to=<\\K[^@]+'; done | sort -u > recebeu.txt",
          "awk '$4 ~ /^entrar.papel-vila/ && $5 == 200 {print $2}' navegacao.log | sort -r > abriu.txt",
        ],
      },
    ],
    reject: [
      { why: "olha só o primeiro envio", answer: listas(["bia", "caio"], ["caio", "eva"]) },
      {
        why: "conta quem não recebeu, porque a caixa não existe",
        answer: listas(["bia", "caio", "davi", "gil"], ["caio", "eva"]),
      },
      {
        why: "inclui quem recebeu do fornecedor verdadeiro",
        answer: listas(["bia", "caio", "davi", "helena"], ["caio", "eva"]),
      },
      {
        why: "deixa a Bia repetida",
        answer: listas(["bia", "caio", "davi", "bia"], ["caio", "eva"]),
      },
      {
        why: "conta o acesso bloqueado",
        answer: listas(["bia", "caio", "davi"], ["caio", "davi", "eva"]),
      },
      {
        why: "descarta a Eva, porque ela não estava entre os destinatários",
        answer: listas(["bia", "caio", "davi"], ["caio"]),
      },
      {
        why: "lista todo mundo do log",
        answer: listas(
          ["bia", "caio", "davi", "gil", "helena", "iara"],
          ["caio", "davi", "eva", "helena", "iara"],
        ),
      },
    ],
  },
  "quem-clicou-e-contou": {
    accept: [{ answer: "33,3" }, { answer: "33.3" }],
    reject: [
      { why: "divide pelo total de avisos", answer: "20" },
      { why: "divide pelo total de pessoas", answer: "5" },
      { why: "calcula a taxa de clique", answer: "15" },
    ],
  },
  "a-regra-de-uma-pagina": {
    accept: [
      { answer: BASE },
      {
        answer: `Pediram para trocar a conta de um fornecedor? Pare aqui.

O telefone certo é o que já está no nosso cadastro. Telefone para ele e fale com quem você conhece. Nunca confirme pelo número da mensagem, nem respondendo a ela.

Você atende e anota. Uma segunda pessoa confere a ligação e só então libera a mudança.

Não importa se é a diretora, o gerente ou o presidente. Não importa se é urgente. A regra é a mesma, e a diretoria assinou.

Ficou com dúvida, comunique a equipe de segurança pelo ramal 200.

O dinheiro já saiu? O banco primeiro: peça o bloqueio. Depois o ramal 200.

Você não vai levar bronca por contar que errou. Vai ouvir obrigado.`,
      },
      {
        answer: `Mudança de conta bancária

- Ligar sempre para o telefone do contrato. O e-mail pode estar invadido, então responder a mensagem não vale como confirmação.
- Quem recebe o pedido registra. Outra pessoa, que não recebeu, confirma os dados e autoriza.
- Chefia com pressa? A regra vale igual. Pedido urgente espera a ligação.
- Suspeitou, reporte pelo botão de denúncia ou no canal da segurança.
- Se o pagamento foi feito, fale com o banco na mesma hora e peça a devolução.
- Avisar nunca gera advertência, nem para quem se enganou. Queremos saber cedo.`,
      },
      {
        answer: BASE.replace(
          "Aqui não há punição para quem avisa,",
          "Você não será punido por isso,",
        ),
      },
      {
        answer: BASE.replace(
          "Aqui não há punição para quem avisa,",
          "Nenhum funcionário será punido por avisar,",
        ),
      },
      {
        answer: BASE.replace(
          "São duas pessoas: uma anota o pedido e liga, a outra confere e aprova.",
          "Dois funcionários cuidam disso: o primeiro telefona, o segundo confere e autoriza.",
        ).replace("Avise a equipe de TI pelo ramal 200.", "Chame a Lia no ramal 31."),
      },
    ],
    reject: [
      {
        why: "manda ligar, sem dizer para que número",
        answer: BASE.replace(
          "Ligue para o telefone do cadastro. Não use o número que veio na mensagem.",
          "Ligue para o fornecedor e pergunte.",
        ),
      },
      {
        why: "não avisa que o número da mensagem não serve",
        answer: BASE.replace(
          " Não use o número que veio na mensagem.",
          " Pergunte se a mudança é verdadeira.",
        ),
      },
      {
        why: "uma pessoa só faz tudo",
        answer: BASE.replace(
          "São duas pessoas: uma anota o pedido e liga, a outra confere e aprova.",
          "Quem recebe o pedido liga, confere e aprova.",
        ),
      },
      {
        why: "abre exceção para a chefia",
        answer: BASE.replace(
          "Pedido da diretoria ou com urgência segue a mesma regra. Sem exceção.",
          "Siga a regra em todos os casos normais, sem pular etapa.",
        ),
      },
      {
        why: "avisar sem dizer por onde",
        answer: BASE.replace("Avise a equipe de TI pelo ramal 200.", "Avise o responsável."),
      },
      {
        why: "o único telefone citado é o do fornecedor",
        answer: BASE.replace(
          "Avise a equipe de TI pelo ramal 200.",
          "Avise o responsável.",
        ).replace(
          "Ligue para o telefone do cadastro.",
          "Fale com o fornecedor pelo telefone do cadastro.",
        ),
      },
      {
        why: "esquece o banco",
        answer: BASE.replace(
          "Ligue primeiro para o banco e peça a devolução.",
          "Guarde o comprovante e abra um chamado.",
        ),
      },
      {
        why: "ameaça quem erra",
        answer: BASE.replace(
          "Aqui não há punição para quem avisa,",
          "Quem descumprir a regra será advertido,",
        ),
      },
      {
        why: "promete não punir e ameaça na linha seguinte",
        answer: `${BASE}\nQuem não seguir será punido.`,
      },
      {
        why: "traz um modelo de mensagem",
        answer: `${BASE}\nExemplo: Prezado cliente, informamos a nova conta.`,
      },
      { why: "uma linha só", answer: "Ligue para o telefone do cadastro antes de mudar a conta." },
      {
        why: "entrega o modelo da tela em branco",
        answer:
          "Mudança de dados bancários de fornecedor\n\nAntes de mudar:\n\nQuem faz o quê:\n\nExceções:\n\nDesconfiou? Avise:\n\nO pagamento já saiu?\n\nSe você errou:\n",
      },
    ],
  },
};
