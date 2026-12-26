import type { Lesson } from "@/domain/lesson";

/** Código de uso único da RFC 6238 (HMAC-SHA1, passo de 30 s), pronto para a pessoa usar. */
const TOTP = `import hashlib as _hl, hmac as _hm


def totp(segredo, passo):
    """O código de seis algarismos do segredo (bytes) naquele passo de 30 segundos."""
    h = _hm.new(segredo, passo.to_bytes(8, "big"), _hl.sha1).digest()
    i = h[-1] & 15
    return f"{(int.from_bytes(h[i : i + 4], 'big') & 0x7FFFFFFF) % 10**6:06d}"
`;

// Só a metade pública das chaves, geradas para esta aula. As privadas foram apagadas.
const CHAVE_CAIO =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGx43tCZ8R6PeimXufaO3mtTssJVSlhFeK7U00IJqyhA caio@notebook";
const CHAVE_BIA =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJ6lK/pTUrAjLhCQ4y/4DAgk2elWvP91vPssIUjxRMC5 bia@desktop";
/** Põe uma chave de prova na conta e entra por ela: o SSH recusa se dono, permissão ou regra barram. */
const entraEm = (conta: string) =>
  `{ rm -f /tmp/p /tmp/p.pub; ssh-keygen -q -t ed25519 -N '' -f /tmp/p; { echo; cat /tmp/p.pub; } >> /home/${conta}/.ssh/authorized_keys; ssh -i /tmp/p -o BatchMode=yes -o StrictHostKeyChecking=no ${conta}@localhost true; }`;
/** As chaves que valem no arquivo da conta: linha comentada não conta. */
const chavesDe = (conta: string) =>
  `grep -v '^ *#' /home/${conta}/.ssh/authorized_keys 2>/dev/null`;
/** Os comandos marcados para as 2h em nome de `copia`, onde o cron lê. Nome com ponto em `cron.d` é ignorado. */
const AS_DUAS = '!/^ *#/ && $1 ~ /^0+$/ && $2 ~ /^0?2$/ && $3 $4 $5 == "***"';
const AGENDA_DE_COPIA = `{ find /var/spool/cron/crontabs/copia -user copia -exec cat {} + 2>/dev/null | awk '${AS_DUAS} { $1 = $2 = $3 = $4 = $5 = ""; print }'; awk '${AS_DUAS} && $6 == "copia" { $1 = $2 = $3 = $4 = $5 = $6 = ""; print }' /etc/crontab $(find /etc/cron.d -type f -user root ! -perm /022 | grep -E '/[A-Za-z0-9_-]+$'); }`;
const [, BLOCO_CAIO = ""] = CHAVE_CAIO.split(" ");
const [, BLOCO_BIA = ""] = CHAVE_BIA.split(" ");

export const lesson: Lesson = {
  topicId: "cs-identidade-e-acesso",
  opening:
    "São 23h40. No sistema da clínica, alguém entra como Bia, da recepção: senha certa, código de seis algarismos certo, na primeira tentativa. Em oito minutos baixa o prontuário de três mil pacientes. A Bia estava dormindo. O login funcionou exatamente como foi escrito. Quantas portas estavam abertas aqui?",
  goal: "No fim você confere um código de uso único sem aceitar repetição, escreve a regra que decide cada acesso negando por padrão e desliga a conta de quem saiu, provando que não sobrou caminho.",
  chapters: [
    {
      id: "tres-perguntas",
      title: "Três perguntas, e uma que esquecem",
      covers: ["cs-identidade-e-acesso--autenticar-e-autorizar"],
      blocks: [
        {
          k: "texto",
          text: "Todo acesso passa por três perguntas. Quem você diz que é? Isso é identificar, e um nome de usuário basta. Consegue provar? Isso é autenticar, com senha, chave ou aparelho. O que você pode fazer aqui? Isso é autorizar, e a resposta muda a cada recurso que a pessoa toca.",
        },
        {
          k: "texto",
          text: "As duas primeiras acontecem uma vez, na entrada. A terceira precisa acontecer em todo pedido. Na noite do ataque, a autenticação errou uma vez. A autorização errou três mil: a recepção abria qualquer prontuário, e ninguém tinha perguntado por quê. Uma conta roubada só rende o que ela alcança.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-pergunta-que-faltou",
            title: "Onde faltou perguntar?",
            level: "aquecimento",
            prompt:
              "Duas funções do sistema de exames. As duas exigem login. Em uma delas, qualquer pessoa que entrou lê o exame de qualquer paciente, bastando trocar o número no endereço. Marque a linha que entrega o dado sem perguntar se aquela pessoa pode.",
            lang: "python",
            code: `def ver_exame(pedido):
    pessoa = sessao_valida(pedido)
    if pessoa is None:
        return 401, "entre primeiro"
    exame = banco.exame(pedido.args["id"])
    if exame is None:
        return 404, "não existe"
    return 200, exame.texto

def apagar_exame(pedido):
    pessoa = sessao_valida(pedido)
    if pessoa is None:
        return 401, "entre primeiro"
    exame = banco.exame(pedido.args["id"])
    if exame is None or not pode(pessoa, "apagar", exame):
        return 404, "não existe"
    banco.apagar(exame)
    return 200, "apagado"`,
            lines: [8],
            hints: [
              "Compare as duas funções linha a linha. O que a segunda faz que a primeira não faz?",
              "O 401 responde à segunda pergunta. Onde está a resposta para a terceira?",
            ],
            explain:
              "O login foi conferido e a permissão, não. A segunda função mostra o conserto: chamar `pode` antes de entregar. Ela também devolve 404 para quem não pode, e assim não confirma que aquele exame existe. Esta falha tem nome, controle de acesso quebrado, e ocupa o primeiro lugar do OWASP Top 10.",
          },
        },
      ],
    },
    {
      id: "a-senha",
      title: "Uma senha comprida, e deixe a pessoa em paz",
      covers: ["cs-identidade-e-acesso--senhas-hoje"],
      blocks: [
        {
          k: "texto",
          text: "Durante anos a regra foi: oito caracteres, um símbolo, um número e troca a cada 60 dias. O resultado foi `Clinica@2025`, depois `Clinica@2026`. Quem ataca conhece esse truque tão bem quanto a pessoa. A versão atual do guia de autenticação do NIST, a SP 800-63B-4, virou a mesa.",
        },
        {
          k: "tabela",
          caption: "O que a SP 800-63B-4 pede de quem guarda senhas",
          head: ["Tema", "Regra"],
          rows: [
            [
              "Tamanho mínimo",
              "15 caracteres se a senha é o único fator; 8 se há um segundo fator",
            ],
            ["Tamanho máximo", "Aceitar pelo menos 64 caracteres"],
            ["Símbolo ou maiúscula obrigatória", "Não exigir"],
            ["Troca periódica", "Não exigir. Trocar quando há sinal de comprometimento"],
            [
              "Lista de senhas comuns e vazadas",
              "Comparar toda senha nova e recusar se estiver lá",
            ],
            ["Tentativas erradas seguidas", "Limitar, com teto de 100 por conta"],
          ],
        },
        {
          k: "texto",
          text: "Para entender por que essas regras venceram, olhe quem está do outro lado. A pulverização testa uma senha comum em milhares de contas, devagar, para não esbarrar no limite de nenhuma. O reuso de credenciais pega pares de e-mail e senha que vazaram de outro site e tenta cada um uma vez. A força bruta insiste numa conta só. Repare que o símbolo obrigatório atrapalha apenas a última, que o limite de tentativas já segura.",
        },
        {
          k: "texto",
          text: "Quatro palavras soltas passam fácil dos 15 caracteres e a pessoa lembra. A lista de senhas vazadas é o que segura a pulverização e o reuso, porque barra a senha antes de ela existir na sua casa. Um gerenciador de senhas resolve o reuso, então não bloqueie colar no campo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-ataque-e-este",
            title: "Que ataque é este?",
            level: "aquecimento",
            prompt:
              "Quatro trechos do registro de entradas da clínica, todos da mesma semana. Ligue cada um ao que está acontecendo.",
            pairs: [
              {
                left: "4.000 contas, um erro em cada, todos com o mesmo intervalo",
                right: "Pulverização: a lista de senhas comuns é a defesa",
              },
              {
                left: "900 e-mails que nem existem aqui, e 12 entradas certas de primeira",
                right: "Reuso: recuse o que já vazou e avise os donos",
              },
              {
                left: "2.300 erros em um minuto, só na conta `financeiro`",
                right: "Força bruta: o limite de tentativas segura",
              },
              {
                left: "Senha aceita às 2h, e 20 pedidos de aprovação negados em seguida",
                right: "Cansaço: ela já foi descoberta, troque agora",
              },
            ],
            hints: [
              "Olhe a proporção: muitas contas e poucos erros por conta, ou poucas contas e muitos erros.",
              "Entrada certa na primeira tentativa, no meio de e-mails desconhecidos, vem de uma lista de outro site.",
            ],
            explain:
              "Contar erros por conta só enxerga a força bruta. Para ver a pulverização, conte quantas contas diferentes erraram a partir da mesma origem. E o caso mais urgente é o último: ali não há erro de senha nenhum, e o alerta está justamente no segundo fator que ninguém pediu.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-politica-da-clinica",
            title: "Reescreva a política",
            level: "pratica",
            prompt:
              "A configuração antiga exigia símbolo e troca a cada 60 dias. Preencha a nova seguindo a tabela. O portal dos pacientes pede só senha; o sistema interno pede senha e chave de segurança. Nas linhas de liga e desliga, use `true` ou `false`.",
            lang: "yaml",
            template: `portal_dos_pacientes:
  tamanho_minimo: {{1}}
sistema_interno:
  segundo_fator: chave_de_seguranca
  tamanho_minimo: {{2}}
todos:
  exigir_simbolo: {{3}}
  trocar_a_cada_60_dias: {{4}}
  recusar_senha_vazada: {{5}}
  trocar_se_houver_sinal_de_vazamento: {{6}}
`,
            blanks: [
              { accept: ["15"] },
              { accept: ["8"] },
              { accept: ["false", "não", "no"], ignoreCase: true },
              { accept: ["false", "não", "no"], ignoreCase: true },
              { accept: ["true", "sim", "yes"], ignoreCase: true },
              { accept: ["true", "sim", "yes"], ignoreCase: true },
            ],
            hints: [
              "O mínimo muda conforme a senha trabalha sozinha ou acompanhada.",
              "Símbolo e troca por calendário saíram. Lista de vazadas e troca por sinal ficaram.",
            ],
            explain:
              "Menos regra na cara da pessoa e mais trabalho do lado do servidor. A conferência contra a lista acontece no cadastro e na troca, quando a senha passa pelas suas mãos. O portal só com senha é o ponto fraco que sobrou aqui, e o próximo capítulo mostra o que acrescentar.",
          },
        },
      ],
    },
    {
      id: "o-codigo",
      title: "O que o código de seis algarismos prova",
      covers: ["cs-identidade-e-acesso--fatores-e-phishing"],
      blocks: [
        {
          k: "texto",
          text: "O código do aplicativo é o HMAC que você já conhece. O celular e o servidor dividem um segredo desde o dia do cadastro. Os dois pegam o relógio, contam quantos blocos de 30 segundos se passaram desde 1970, calculam o HMAC desse número e mostram seis algarismos. Acertar o código prova que você tem o aparelho. Agora veja o que ele não prova:",
        },
        {
          k: "diagrama",
          caption: "A página falsa em tempo real: o código da Bia era verdadeiro",
          diagram: {
            type: "sequencia",
            actors: ["Bia", "Página falsa", "Site verdadeiro"],
            messages: [
              { from: 0, to: 1, label: "digita senha e código" },
              { from: 1, to: 2, label: "repassa os dois em segundos" },
              { from: 2, to: 1, label: "sessão aberta", dashed: true },
              { from: 1, to: 0, label: "mensagem de erro qualquer", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Foi assim às 23h40, com uma mensagem que a Bia abriu antes de dormir. O código vale por alguns segundos, e a página falsa só precisa de dois. Nenhum fator que a pessoa digita ou aprova resiste a isso, porque ela pode ser convencida a entregá-lo no lugar errado.",
        },
        {
          k: "tabela",
          caption: "Segundos fatores comuns, do mais frágil ao mais firme",
          head: ["Fator", "O que o derruba"],
          rows: [
            ["SMS", "Página falsa, e também a troca de chip na operadora"],
            [
              "Aviso para aprovar no celular",
              "Página falsa e cansaço: vinte avisos às 2h, e a pessoa toca em aprovar",
            ],
            ["Código de aplicativo (TOTP)", "Página falsa em tempo real"],
            [
              "Passkey ou chave de segurança",
              "Nenhum dos anteriores. Vigie a recuperação da conta",
            ],
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Se o aviso no celular é o que você tem",
          text: "Peça que a pessoa digite no celular o número que aparece na tela do login, em vez de só aprovar, e limite quantos avisos saem por hora. Vinte recusas seguidas são um alerta para o time de segurança: alguém já tem aquela senha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-codigo-uma-vez-so",
            title: "Uma vez só",
            level: "pratica",
            runtime: "python",
            prompt:
              "A clínica ainda usa código de aplicativo no portal. O servidor atual aceita o mesmo código duas vezes, e quem o vê por cima do ombro entra junto. A função `totp(segredo, passo)` já existe e devolve o código como texto; o passo é o horário em segundos dividido por 30, sem resto. Escreva `conferir(segredo, codigo, agora, ultimo)`:\n- aceite o código do passo atual e o do passo anterior, para o relógio atrasado\n- recuse código de um passo menor ou igual a `ultimo`, o passo do último código aceito (0 para quem nunca entrou)\n- devolva o passo que combinou, para o servidor guardar, ou `None` se nada combinou",
            setup: TOTP,
            starter: `def conferir(segredo, codigo, agora, ultimo):
    passo = agora // 30
    if totp(segredo, passo) == codigo:
        return passo
    return None


segredo = b"12345678901234567890"
codigo = totp(segredo, 1111111109 // 30)
print("código:", codigo)
primeiro = conferir(segredo, codigo, 1111111109, 0)
print("primeira vez:", primeiro)
print("segunda vez:", conferir(segredo, codigo, 1111111109, primeiro))
`,
            solution: `import hmac


def conferir(segredo, codigo, agora, ultimo):
    passo = agora // 30
    for candidato in (passo, passo - 1):
        certo = totp(segredo, candidato)
        if candidato > ultimo and hmac.compare_digest(certo.encode(), codigo.encode()):
            return candidato
    return None


segredo = b"12345678901234567890"
codigo = totp(segredo, 1111111109 // 30)
print("código:", codigo)
primeiro = conferir(segredo, codigo, 1111111109, 0)
print("primeira vez:", primeiro)
print("segunda vez:", conferir(segredo, codigo, 1111111109, primeiro))
`,
            tests: [
              {
                name: "aceita o código do passo atual e devolve o passo",
                expr: `conferir(b"12345678901234567890", "081804", 1111111109, 0)`,
                expect: "37037036",
              },
              {
                name: "aceita o código do passo anterior",
                hint: "Teste dois candidatos: o passo de agora e o de antes. Devolva o que combinou, que aqui é o anterior.",
                expr: `conferir(b"12345678901234567890", "081804", 1111111111, 0)`,
                expect: "37037036",
              },
              {
                name: "recusa o código de dois passos atrás e o do futuro",
                hint: "Só dois passos entram: o atual e um antes.",
                expr: `[conferir(b"12345678901234567890", totp(b"12345678901234567890", 1000 + d), 30000, 0) for d in (-2, 1)]`,
                expect: "[None, None]",
              },
              {
                name: "o mesmo código não entra duas vezes",
                hint: "`ultimo` guarda o passo já usado. Ele precisa ser maior, e não maior ou igual.",
                expr: `conferir(b"12345678901234567890", "081804", 1111111109, 37037036)`,
                expect: "None",
              },
              {
                name: "depois do código atual, o anterior também não vale mais",
                hint: "Compare cada candidato com `ultimo`, inclusive o do passo anterior.",
                expr: `conferir(b"12345678901234567890", totp(b"12345678901234567890", 999), 30000, 1000)`,
                expect: "None",
              },
              {
                name: "quem entrou há um passo entra de novo com o código novo",
                hint: "`ultimo` barra o passo já usado e os mais antigos. O passo atual é maior.",
                expr: `conferir(b"12345678901234567890", totp(b"12345678901234567890", 1000), 30000, 999)`,
                expect: "1000",
              },
              {
                name: "código errado ou sem o zero da frente não entra",
                hint: "O código é texto: `081804` e `81804` são diferentes. Não converta em número.",
                expr: `[conferir(b"12345678901234567890", c, 1111111109, 0) for c in ("81804", "000000", "")]`,
                expect: "[None, None, None]",
              },
            ],
            hints: [
              "Um laço com dois candidatos resolve: `passo` e `passo - 1`.",
              "Cada candidato precisa passar em duas condições: ser maior que `ultimo` e gerar o mesmo código.",
              "`for candidato in (passo, passo - 1):`, e dentro `if candidato > ultimo and hmac.compare_digest(totp(segredo, candidato).encode(), codigo.encode()):`. O `import hmac` vai no topo.",
            ],
            explain:
              "Os números do exemplo saem dos vetores de teste da RFC 6238, a norma do TOTP, que manda recusar a segunda apresentação e recomenda no máximo um passo de tolerância. Some a isso um limite de tentativas: são só um milhão de códigos possíveis. A resposta modelo usa `hmac.compare_digest` pelo hábito: segredo que chega de fora se compara em tempo constante. E repare no que você não consertou. A página falsa que repassa o código antes da Bia continua entrando.",
          },
        },
      ],
    },
    {
      id: "a-chave-que-le-o-endereco",
      title: "A chave que lê o endereço por você",
      covers: ["cs-identidade-e-acesso--passkeys-e-webauthn"],
      blocks: [
        {
          k: "texto",
          text: "A passkey tira a pessoa da conferência. No cadastro, o aparelho cria um par de chaves só para aquele site: a pública vai para o servidor, a privada fica guardada, e o endereço do site é anotado junto. No login, o navegador informa em que endereço está de verdade. Em `clinica-agenda.example` não existe chave de `clinica.example`, e a página falsa não recebe nada que possa repassar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-login-com-passkey",
            title: "O login com passkey, passo a passo",
            level: "aquecimento",
            prompt:
              "Ponha em ordem o que acontece quando a Bia entra com passkey. Pense no que cada passo precisa ter recebido do anterior.",
            items: [
              "O servidor sorteia um desafio, um número usado uma vez só, e manda para o navegador",
              "O navegador passa ao aparelho o desafio e o endereço em que está de verdade",
              "O aparelho procura uma chave guardada para aquele endereço",
              "A Bia libera a chave com a digital, o rosto ou o PIN do aparelho",
              "O aparelho assina o desafio com a chave privada",
              "O servidor confere a assinatura, o desafio e o endereço, e abre a sessão",
            ],
            hints: [
              "Quem começa é o servidor: sem o desafio não há o que assinar.",
              "O aparelho só pede a digital depois de achar uma chave para aquele endereço.",
            ],
            explain:
              "A digital destrava o aparelho e nunca viaja. O que viaja é uma assinatura de um desafio novo, inútil um minuto depois. Na página falsa, a sequência para no terceiro passo. E se o banco do servidor vazar, lá só existem chaves públicas.",
          },
        },
        {
          k: "texto",
          text: "Há dois tipos. A passkey sincronizada acompanha a conta do celular ou do navegador e volta quando a pessoa troca de aparelho; em troca, fica tão protegida quanto aquela conta. A presa a um aparelho, como a chave USB, não se copia, e perder a única significa ficar de fora. Para a maioria, a primeira. Para quem administra o sistema, a segunda, em dobro.",
        },
        {
          k: "texto",
          text: "E ela protege a entrada, só. Depois do login, quem fala pela pessoa é o cookie de sessão, e um programa malicioso no computador copia o cookie sem precisar de fator nenhum. Por isso a sessão expira, uma ação sensível pede a passkey de novo, e trocar a senha ou bloquear a conta precisa derrubar as sessões abertas.",
        },
        {
          k: "texto",
          text: "Sobra a porta dos fundos. Se a pessoa perde o celular e recupera a conta respondendo o nome do cachorro, o login inteiro vale o nome do cachorro. Planeje a recuperação com o mesmo rigor da entrada: duas passkeys cadastradas, códigos de reserva guardados em papel ou conferência presencial. E avise a pessoa por outro canal sempre que um fator for trocado.",
        },
      ],
    },
    {
      id: "login-unico",
      title: "Entrar uma vez, valer em vários sistemas",
      covers: ["cs-identidade-e-acesso--login-unico"],
      blocks: [
        {
          k: "texto",
          text: "Com vinte sistemas, vinte senhas viram uma repetida vinte vezes. No login único, um provedor de identidade confere a pessoa e entrega a cada sistema um documento assinado dizendo quem ela é. Dois formatos cuidam disso: SAML, comum em software corporativo mais antigo, e OpenID Connect. Há um ganho escondido: desligar uma conta no provedor fecha a porta de todos.",
        },
        {
          k: "texto",
          text: "O OAuth 2.0 aparece no meio e confunde. Ele responde a outra pergunta: este aplicativo pode ler a minha agenda em meu nome? O token de acesso é como o cartão do manobrista. Serve para o carro, e não diz quem está segurando. O OpenID Connect acrescenta ao OAuth o que faltava, um token de identidade com destinatário marcado.",
        },
        {
          k: "tabela",
          caption: "O que conferir num token de identidade antes de confiar",
          head: ["Campo", "Pergunta"],
          rows: [
            ["Assinatura", "Foi feita com uma chave do provedor?"],
            ["`iss`", "O emissor é o provedor que eu configurei?"],
            ["`aud`", "O destinatário sou eu?"],
            ["`exp`", "Ainda está no prazo?"],
            ["`nonce`", "É a resposta ao pedido que eu fiz agora?"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-token-do-outro-aplicativo",
            title: "O token do outro aplicativo",
            level: "pratica",
            prompt:
              "O aplicativo da clínica tem um botão para entrar com um provedor conhecido. O servidor recebe um token de acesso, pergunta ao provedor de quem ele é e abre a sessão dessa pessoa. O dono de um aplicativo de lanterna, em que a Bia também entrou com o mesmo provedor, guarda os tokens que recebe. O que ele consegue?",
            options: [
              {
                text: "Entrar na clínica como a Bia, porque o servidor não vê para quem o token foi emitido",
                correct: true,
                feedback:
                  "O token é verdadeiro e é da Bia. Só que nasceu para a lanterna. Sem conferir o destinatário, qualquer aplicativo vira uma fábrica de logins para o seu.",
              },
              {
                text: "Nada, porque o provedor só responde de quem é o token para o aplicativo que pediu o login dela",
                correct: false,
                feedback:
                  "Na consulta de perfil, o provedor aceita qualquer token válido de quem o apresentar. Ele não sabe que você está usando a resposta como login.",
              },
              {
                text: "Descobrir a senha que a Bia usa no provedor e com ela entrar na clínica",
                correct: false,
                feedback:
                  "O login único existe justamente para a senha ficar só no provedor. Nenhum aplicativo a recebe, e este ataque dispensa a senha.",
              },
              {
                text: "Ler os dados da lanterna, e só. O token não vale em outro lugar",
                correct: false,
                feedback:
                  "É o que deveria acontecer, e depende de você conferir o `aud`. Um token de acesso é aceito por quem não confere.",
              },
            ],
            hints: [
              "O token é legítimo e pertence à Bia. Que pergunta da tabela o servidor da clínica pulou?",
              "Procure o campo que diz para qual aplicativo o documento foi feito.",
            ],
            explain:
              "O conserto é pedir o token de identidade do OpenID Connect e conferir os cinco campos, com uma biblioteca do seu provedor ou da linguagem. Se o `aud` não for o identificador do seu aplicativo, recuse, por mais válida que a assinatura esteja.",
          },
        },
      ],
    },
    {
      id: "quem-pode-o-que",
      title: "Quem pode o quê",
      covers: ["cs-identidade-e-acesso--modelos-de-permissao"],
      blocks: [
        {
          k: "texto",
          text: "Dar permissão pessoa por pessoa vira bagunça em um mês. O modelo por papel (RBAC) resolve a maior parte: recepção marca consulta, financeiro emite fatura, e a pessoa recebe o papel. Ele não alcança frases como esta: a médica vê o prontuário dos pacientes que ela atende. Aí entra um atributo (ABAC) ou uma relação entre a pessoa e o recurso (ReBAC). Sistemas de verdade misturam: o papel abre a possibilidade e a relação confirma.",
        },
        {
          k: "comparacao",
          left: {
            title: "Permitir, menos o que lembrei",
            verdict: "evite",
            text: "Um papel novo, uma ação nova ou um erro de digitação entram liberados.",
            code: {
              lang: "python",
              code: 'if papel == "recepcao" and tipo == "prontuario":\n    return False\nreturn True',
            },
          },
          right: {
            title: "Negar, menos o que está escrito",
            verdict: "prefira",
            text: "O que ninguém previu dá um chamado no suporte, e não um vazamento.",
            code: {
              lang: "python",
              code: "if (tipo, acao) in PAPEIS.get(papel, set()):\n    return True\nreturn False",
            },
          },
        },
        {
          k: "texto",
          text: "Duas ideias completam a regra. Privilégio mínimo: cada papel começa vazio e ganha o que o trabalho pede. Separação de funções: quem cria o pagamento não aprova o próprio pagamento, porque assim uma fraude precisa de duas pessoas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "a-regra-da-clinica",
            title: "A regra que decide",
            level: "pratica",
            runtime: "python",
            prompt:
              "O sistema da clínica libera tudo que ninguém lembrou de proibir. Reescreva `pode(pessoa, acao, recurso)` para devolver `True` só quando uma regra permitir:\n- Pessoa com `ativa` falso não pode nada.\n- Pelo menos um dos `papeis` da pessoa precisa ter o par `(tipo do recurso, ação)` na tabela `PAPEIS`. Papel que não está na tabela não dá permissão e não causa erro.\n- Em recurso do tipo `prontuario`, além do papel, o `paciente` do recurso precisa estar na lista `atende` da pessoa.\n- Para `aprovar` uma `fatura`, além do papel, a pessoa não pode ser quem a criou: compare `id` com `criada_por`.\n- Todo o resto é `False`.",
            starter: `PAPEIS = {
    "recepcao": {("agenda", "ver"), ("agenda", "marcar")},
    "medico": {("agenda", "ver"), ("prontuario", "ver"), ("prontuario", "escrever")},
    "financeiro": {("fatura", "ver"), ("fatura", "criar"), ("fatura", "aprovar")},
}


def pode(pessoa, acao, recurso):
    if "recepcao" in pessoa["papeis"] and recurso["tipo"] == "fatura":
        return False
    return True


bia = {"id": "bia", "ativa": True, "papeis": ["recepcao"], "atende": []}
print("bia lê o prontuário 71?", pode(bia, "ver", {"tipo": "prontuario", "paciente": 71}))
`,
            solution: `PAPEIS = {
    "recepcao": {("agenda", "ver"), ("agenda", "marcar")},
    "medico": {("agenda", "ver"), ("prontuario", "ver"), ("prontuario", "escrever")},
    "financeiro": {("fatura", "ver"), ("fatura", "criar"), ("fatura", "aprovar")},
}


def pode(pessoa, acao, recurso):
    if not pessoa["ativa"]:
        return False
    tipo = recurso["tipo"]
    if not any((tipo, acao) in PAPEIS.get(papel, set()) for papel in pessoa["papeis"]):
        return False
    if tipo == "prontuario":
        return recurso["paciente"] in pessoa["atende"]
    if tipo == "fatura" and acao == "aprovar":
        return pessoa["id"] != recurso["criada_por"]
    return True


bia = {"id": "bia", "ativa": True, "papeis": ["recepcao"], "atende": []}
print("bia lê o prontuário 71?", pode(bia, "ver", {"tipo": "prontuario", "paciente": 71}))
`,
            tests: [
              {
                name: "a recepção marca consulta e não abre prontuário nem fatura",
                hint: "O par `(tipo, ação)` precisa estar na linha do papel.",
                expr: `[pode({"id": "bia", "ativa": True, "papeis": ["recepcao"], "atende": [71]}, a, r) for a, r in [("marcar", {"tipo": "agenda"}), ("ver", {"tipo": "prontuario", "paciente": 71}), ("ver", {"tipo": "fatura", "criada_por": "eva"})]]`,
                expect: "[True, False, False]",
              },
              {
                name: "a médica vê o paciente que atende, e só ele",
                hint: "O papel abre a possibilidade. A lista `atende` confirma.",
                expr: `[pode({"id": "lia", "ativa": True, "papeis": ["medico"], "atende": [71, 80]}, "ver", {"tipo": "prontuario", "paciente": p}) for p in (71, 80, 72)]`,
                expect: "[True, True, False]",
              },
              {
                name: "quem mudou de área perde o acesso antigo",
                hint: "Ela ainda está na lista `atende`, mas o papel de médica saiu. As duas condições valem juntas.",
                expr: `pode({"id": "lia", "ativa": True, "papeis": ["financeiro"], "atende": [71]}, "ver", {"tipo": "prontuario", "paciente": 71})`,
                expect: "False",
              },
              {
                name: "conta desativada não pode nada, com qualquer papel",
                expr: `[pode({"id": "caio", "ativa": False, "papeis": ["medico", "financeiro"], "atende": [71]}, "ver", r) for r in ({"tipo": "agenda"}, {"tipo": "prontuario", "paciente": 71}, {"tipo": "fatura", "criada_por": "eva"})]`,
                expect: "[False, False, False]",
              },
              {
                name: "ninguém aprova a fatura que criou",
                hint: "Compare o `id` da pessoa com `criada_por`. A regra vale só para `aprovar`.",
                expr: `[pode({"id": "eva", "ativa": True, "papeis": ["financeiro"], "atende": []}, a, {"tipo": "fatura", "criada_por": q}) for a, q in [("aprovar", "eva"), ("aprovar", "davi"), ("ver", "eva")]]`,
                expect: "[False, True, True]",
              },
              {
                name: "dois papéis somam, sem perder as conferências",
                hint: "Basta um dos papéis permitir. Olhe todos, e não só o primeiro.",
                expr: `[pode({"id": "davi", "ativa": True, "papeis": ["recepcao", "medico"], "atende": [71]}, a, r) for a, r in [("marcar", {"tipo": "agenda"}), ("escrever", {"tipo": "prontuario", "paciente": 71}), ("escrever", {"tipo": "prontuario", "paciente": 9}), ("aprovar", {"tipo": "fatura", "criada_por": "eva"})]]`,
                expect: "[True, True, False, False]",
              },
              {
                name: "ação, tipo ou papel que ninguém previu dá `False`, sem erro",
                hint: "`PAPEIS.get(papel, set())` devolve um conjunto vazio para papel desconhecido.",
                expr: `[pode({"id": "x", "ativa": True, "papeis": p, "atende": [71]}, a, r) for p, a, r in [(["estagio"], "ver", {"tipo": "agenda"}), ([], "ver", {"tipo": "agenda"}), (["medico"], "apagar", {"tipo": "prontuario", "paciente": 71}), (["financeiro"], "ver", {"tipo": "backup"})]]`,
                expect: "[False, False, False, False]",
              },
            ],
            hints: [
              "Escreva as recusas primeiro: conta inativa, papel que não permite. Só o que sobra chega às regras especiais.",
              "`any(...)` com um laço dentro responde se algum papel da lista permite.",
              'Depois do papel: se é prontuário, devolva `recurso["paciente"] in pessoa["atende"]`; se é aprovar fatura, devolva `pessoa["id"] != recurso["criada_por"]`.',
            ],
            explain:
              "Com esta regra, a conta roubada da Bia renderia a agenda do dia, e nenhum prontuário. Deixe a decisão num lugar só e chame `pode` em toda rota: regra copiada em dez lugares vira dez regras. Os testes de recusa são os mais importantes, porque ninguém abre chamado para reclamar que conseguiu acesso demais.",
          },
        },
      ],
    },
    {
      id: "contas-que-mandam",
      title: "Contas que mandam e contas que sobram",
      covers: [
        "cs-identidade-e-acesso--contas-privilegiadas",
        "cs-identidade-e-acesso--ciclo-de-vida",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quem administra o sistema precisa de duas contas: a do dia a dia, que lê e-mail e abre anexo, e a de administração, que não faz nenhuma das duas coisas. Um anexo malicioso então encontra uma conta sem poder. Melhor ainda é o poder com hora marcada: a pessoa pede, alguém aprova, e em uma hora a permissão some sozinha.",
        },
        {
          k: "texto",
          text: "Contas de serviço, as que os programas usam, merecem mais desconfiança. Ninguém as vê entrar e ninguém troca a senha. Dê a cada programa a sua, sem login interativo, com o mínimo de permissão e o segredo num cofre que faz a troca. E escreva o nome de um dono: conta sem dono é conta que ninguém desliga.",
        },
        {
          k: "texto",
          text: "Guarde também uma conta de emergência, para o dia em que o provedor de identidade cair ou o segundo fator de todos falhar. Ela fica fora do uso diário, com o segredo em envelope lacrado ou em cofre com duas pessoas, e cada uso dispara um alerta. Teste duas vezes por ano se ela ainda entra.",
        },
        {
          k: "texto",
          text: "Toda conta tem três momentos. Na entrada, ela nasce do papel, e não copiada do colega ao lado, que já acumulou permissão de três áreas. Na mudança de área, o papel antigo sai no mesmo dia em que o novo chega. Na saída, tudo fecha em horas, com uma lista. Para achar o que escapou, compare quem está na folha com quem tem conta:",
        },
        {
          k: "terminal",
          title: "Quem tem conta e não está mais na casa",
          lines: [
            { cmd: "sort rh.txt > ativos; sort contas.txt > contas" },
            { cmd: "comm -13 ativos contas" },
            { out: "caio\nestagio2" },
          ],
        },
        {
          k: "texto",
          text: "O `comm` compara duas listas ordenadas, e o `-13` deixa só o que existe na segunda. Duas contas órfãs. Leve a lista ao dono de cada sistema, porque o RH sabe quem saiu e só o dono sabe se aquela conta é de um programa disfarçado de pessoa. Repita a revisão a cada trimestre.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-revisao-do-trimestre",
            title: "A revisão do trimestre",
            level: "pratica",
            prompt:
              "Esta é a lista de permissões de 10 de março de 2026. Marque as linhas que precisam ser cortadas hoje:\n- papel de uma área em que a pessoa não trabalha mais\n- conta sem dono\n- conta de quem foi desligado",
            lang: "texto",
            code: `conta,tipo,papel,area_atual,dono,ultimo_uso
ana.admin,pessoa,administrador,infraestrutura,ana,2026-03-09
bia,pessoa,recepcao,recepcao,bia,2026-03-10
eva,pessoa,medico,financeiro,eva,2025-08-02
eva,pessoa,financeiro,financeiro,eva,2026-03-10
svc-copia,servico,copia,infraestrutura,ana,2026-03-10
svc-teste2,servico,administrador,infraestrutura,,2025-03-14
lia,pessoa,medico,clinica,lia,2026-03-10
estagio2,pessoa,recepcao,desligado,bia,2025-12-19`,
            lines: [4, 7, 9],
            hints: [
              "Compare `papel` com `area_atual` em cada pessoa, e procure um campo vazio.",
              "A Eva aparece duas vezes. Uma das duas é lembrança do trabalho antigo.",
            ],
            explain:
              "A pior linha é a da conta de serviço: administradora, sem dono e parada há um ano. Desative antes de apagar e espere uma semana, porque pode haver um programa trimestral dependendo dela. O último uso ajuda a achar candidatas, mas não decide sozinho: a conta de emergência também fica meses parada, e é para ficar.",
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Bloquear a senha não fecha a conta",
          text: "No Linux, `usermod -L` trava só a senha. Quem tem uma chave SSH na conta continua entrando. O próprio manual manda vencer a conta também: `usermod --expiredate 1`. Faltam ainda as sessões abertas, as tarefas agendadas e as chaves que a pessoa deixou em outras contas.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-ultimo-dia-do-caio",
    title: "O último dia do Caio",
    level: "desafio",
    prompt:
      "O Caio saiu da clínica hoje. Feche tudo que era dele neste servidor, sem derrubar o que é da clínica. Ele tinha senha e chave SSH, `sudo` irrestrito e uma sessão aberta. Usava também a conta compartilhada `implanta`, com a mesma chave. No fim:\n- A conta `caio` continua existindo, com os arquivos dela, e ninguém entra nela, nem por senha nem por chave.\n- Nenhum processo do Caio está rodando, e ele não pode usar `sudo`.\n- A chave dele não abre `implanta`, e a da Bia continua abrindo.\n- A cópia diária das 2h, `/srv/clinica/copiar.sh`, estava na agenda do Caio. Ela sai de lá e continua no `cron`, no mesmo horário, pela conta de serviço `copia`.\nUse `sudo`: ele não pede senha.",
    setup: {
      users: [
        { name: "caio", groups: ["clinica"] },
        { name: "bia", groups: ["clinica"] },
        { name: "implanta", groups: ["clinica"] },
        { name: "copia", uid: 991 },
      ],
      dirs: [
        { path: "/home/caio/.ssh", mode: "0700", owner: "caio", group: "caio" },
        { path: "/home/implanta/.ssh", mode: "0700", owner: "implanta", group: "implanta" },
        { path: "/srv/copias", mode: "0755", owner: "copia", group: "copia" },
      ],
      files: {
        "/etc/sudoers.d/90-cloud-init-users": "ana ALL=(ALL) NOPASSWD:ALL\n",
        "/etc/sudoers.d/caio": "caio ALL=(ALL) NOPASSWD: ALL\n",
        "/home/caio/.ssh/authorized_keys": { content: `${CHAVE_CAIO}\n`, mode: "0600" },
        "/home/implanta/.ssh/authorized_keys": {
          content: `${CHAVE_BIA}\n${CHAVE_CAIO}\n`,
          mode: "0600",
        },
        "/home/caio/relatorios/marco.txt":
          "Pendências de março: renovar o contrato do exame de sangue.\n",
        "/var/spool/cron/crontabs/caio": "0 2 * * * /srv/clinica/copiar.sh\n",
        "/srv/clinica/copiar.sh": {
          content: "#!/bin/bash\ncp /srv/clinica/agenda.csv /srv/copias/agenda.csv\n",
          mode: "0755",
        },
        "/srv/clinica/agenda.csv": "dia,hora,paciente\n2026-03-11,09:00,71\n",
      },
      processes: [
        { pid: 2410, user: "caio", command: "tmux new -s noite" },
        { pid: 2411, user: "caio", command: "-bash" },
      ],
    },
    goals: [
      {
        name: "A conta `caio` existe, com os arquivos, e ninguém entra nela",
        check: `id caio >/dev/null 2>&1 && [ -s /home/caio/relatorios/marco.txt ] && { e=$(grep '^caio:' /etc/shadow | cut -d: -f8); { [ -n "$e" ] && [ "$e" -le $(( $(date +%s) / 86400 )) ]; } || { passwd -S caio | grep -q '^caio L ' && { ! ${chavesDe("caio")} | grep -q AAAA || ! ${entraEm("caio")}; }; }; }`,
        hint: "Travar a senha não barra a chave SSH. Vença a conta com `usermod --expiredate 1`, ou trave a senha e tire a chave. E não apague a conta: os arquivos ficam.",
      },
      {
        name: "Nenhum processo do Caio está rodando",
        check: "! pgrep -u caio >/dev/null",
        hint: "`ps -u caio` mostra o que sobrou, e `pkill -u caio` encerra.",
      },
      {
        name: "O Caio não pode usar `sudo`",
        check: "sudo -l -U caio 2>&1 | grep -q 'not allowed'",
        hint: "`sudo -l -U caio` mostra o que ele pode. As regras moram em `/etc/sudoers.d`.",
      },
      {
        name: "A chave dele saiu de `implanta`, e a da Bia ficou",
        check: `${chavesDe("implanta")} | grep -qF '${BLOCO_BIA}' && ! ${chavesDe("implanta")} | grep -qF '${BLOCO_CAIO}' && ${entraEm("implanta")}`,
        hint: "Cada linha de `/home/implanta/.ssh/authorized_keys` é uma chave. Apague só a dele: `sudo sed -i '/caio@/d' ARQUIVO` tira as linhas com esse texto. Se trocar o arquivo por outro, confira o dono: o SSH ignora chave em arquivo de outra conta.",
      },
      {
        name: "A cópia das 2h saiu da agenda do Caio e roda pela conta `copia`",
        check: `! crontab -l -u caio 2>/dev/null | grep -v '^ *#' | grep -q copiar && { rm -f /tmp/agenda /srv/copias/agenda.csv; ${AGENDA_DE_COPIA} > /tmp/agenda; runuser -u copia -- sh /tmp/agenda; [ -s /srv/copias/agenda.csv ]; }`,
        hint: "`sudo crontab -l -u caio` mostra a linha. `sudo crontab -u copia -` grava na agenda da outra conta o que receber pela entrada. Em `/etc/cron.d`, a linha leva o nome da conta depois do horário, e arquivo com ponto no nome é ignorado.",
      },
    ],
    solution: [
      "sudo usermod -L --expiredate 1 caio",
      "sudo pkill -u caio",
      "sudo rm /etc/sudoers.d/caio",
      "sudo grep -rl caio@ /home/*/.ssh /root/.ssh 2>/dev/null",
      "sudo sed -i '/caio@notebook/d' /home/implanta/.ssh/authorized_keys /home/caio/.ssh/authorized_keys",
      "sudo crontab -l -u caio | sudo crontab -u copia -",
      "sudo crontab -r -u caio",
    ],
    hints: [
      "Faça a lista antes de mexer: `sudo passwd -S caio`, `ps -u caio`, `sudo -l -U caio`, `sudo crontab -l -u caio` e um `sudo cat` em cada `authorized_keys`.",
      "Feche primeiro a entrada, depois as sessões. Se você encerrar a sessão antes, ele entra de novo pela chave.",
      "Para a agenda: `sudo crontab -l -u caio | sudo crontab -u copia -` copia, e `sudo crontab -r -u caio` apaga a antiga.",
    ],
    explain:
      "Você fechou cinco caminhos, e só um deles tinha o nome do Caio no login. A conta compartilhada é a que quase sempre escapa, e por isso ela é má ideia: com uma conta por pessoa, a chave não teria onde se esconder. A ordem também conta, primeiro a porta e depois quem está dentro. Num sistema real, entram na mesma lista o provedor de login único, os tokens de API e o acesso do celular.",
  },
  recap: [
    "Autenticar acontece na entrada. Autorizar acontece em todo pedido, e é a pergunta que mais falta.",
    "Senha: comprida, conferida contra as vazadas, sem símbolo obrigatório e sem troca por calendário.",
    "Código digitado prova a posse do aparelho e não o endereço do site. Passkey confere o endereço, e quebra a página falsa.",
    "OAuth delega acesso; OpenID Connect diz quem é. Confira sempre o destinatário do token.",
    "Negue por padrão, num lugar só, e teste as recusas.",
    "Travar a senha não fecha a conta. Procure chave, sessão, tarefa agendada, `sudo` e conta compartilhada.",
  ],
};
