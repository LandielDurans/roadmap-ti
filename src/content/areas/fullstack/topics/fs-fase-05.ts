import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_05: Topic[] = [
  defineTopic("fs-sessao-por-dentro", {
    summary:
      "Construir uma vez, à mão, o que acontece entre o botão de entrar e o servidor saber quem é você: número sorteado, linha na tabela de sessão, cookie bem fechado, prazo e saída.",
    why: "O HTTP não lembra de ninguém. Cada pedido da tela da lavanderia chega como se fosse o primeiro, e o servidor precisa descobrir de novo que ali está a Ana do 12. Quem só usa a biblioteca não sabe responder quando a pessoa sai e continua dentro, quando o celular roubado ainda reserva ou quando uma troca de permissão demora a valer. Todas essas respostas estão numa linha de tabela e em um cookie.",
    subtopics: [
      {
        id: "fs-sessao-por-dentro--caminho-completo",
        text: "O caminho completo, em ordem: a senha confere, o servidor sorteia um número, grava a sessão, devolve o número num cookie e, em cada pedido seguinte, troca o cookie pela pessoa numa consulta; a tela nunca informa quem é, só apresenta o cookie",
      },
      {
        id: "fs-sessao-por-dentro--numero-sem-significado",
        text: "O número não diz nada: `randomBytes(32).toString('base64url')` dá 43 caracteres sem id, apartamento ou papel dentro; a OWASP pede gerador criptográfico e pelo menos 128 bits, e `Math.random()` não serve, porque a sequência dele pode ser prevista",
      },
      {
        id: "fs-sessao-por-dentro--resumo-no-banco",
        text: "Guarde no banco só o resumo do número (SHA-256) e procure por ele: quem vazar a tabela `sessao` recebe valores que não abrem nada, porque o cookie precisa do original; aqui um hash rápido basta, já que o número é sorteado e comprido, ao contrário de uma senha",
      },
      {
        id: "fs-sessao-por-dentro--cookie-fechado",
        text: "O cookie fechado: `HttpOnly` tira do alcance do JavaScript, `Secure` exige HTTPS (em `localhost` o navegador abre exceção; em outro nome sem HTTPS, o cookie é recusado), `SameSite=Lax` não viaja no envio disparado por outro site, e o prefixo `__Host-` faz o navegador recusar o cookie se faltar `Secure`, se houver `Domain` ou se o caminho não for `/`, o que barra um subdomínio que queira plantar o dele",
      },
      {
        id: "fs-sessao-por-dentro--trocar-ao-entrar",
        text: "Número novo a cada entrada: nunca promova a sessão anônima nem aceite o valor que o navegador já trazia, senão alguém planta um número conhecido no computador do salão e espera a vítima entrar com ele; troque também quando a pessoa confirma a senha para uma ação grave",
      },
      {
        id: "fs-sessao-por-dentro--dois-prazos",
        text: "Dois relógios, ambos conferidos no `WHERE` da consulta: parada há muito tempo (por exemplo, 7 dias sem uso) e idade máxima, mesmo com uso diário; a NIST sugere no máximo 30 dias para o nível mais simples, e o prazo do cookie sozinho não vale, porque quem copiou o cookie não obedece a ele",
      },
      {
        id: "fs-sessao-por-dentro--sair-de-verdade",
        text: "Sair é apagar a linha e depois o cookie: apagar só o cookie deixa viva a cópia que alguém tenha feito; faça o teste guardando o valor, saindo e mandando um pedido com o valor antigo, que precisa ser tratado como anônimo",
      },
      {
        id: "fs-sessao-por-dentro--por-que-nao-jwt",
        text: "Por que não JWT (um cartão assinado que carrega os dados dentro) nesta sessão: ele vale até vencer, e tirar o papel de síndico ou derrubar o celular perdido exige uma lista de cancelados, consultada a cada pedido, que é a tabela que você queria evitar",
      },
      {
        id: "fs-sessao-por-dentro--depois-a-biblioteca",
        text: "Depois de construir, troque por uma biblioteca mantida, que é o que o guia do Next.js recomenda, e leia a configuração com outros olhos: no Better Auth, por exemplo, o cache de sessão em cookie faz uma sessão revogada continuar valendo até o cache vencer",
      },
    ],
    tools: [
      "`node:crypto`: `randomBytes` e `createHash`",
      "Aba Application (ou Storage) do DevTools, para ler os atributos do cookie",
      "Tabela `sessao` no PostgreSQL",
      "Better Auth, na etapa de comparar com o que você fez",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: gestão de sessão",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: cookies e seus atributos",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: Set-Cookie e os prefixos de nome",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: guia de autenticação",
        url: "https://nextjs.org/docs/app/guides/authentication",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Better Auth: gestão de sessão",
        url: "https://better-auth.com/docs/concepts/session-management",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão sem assistente: são umas quarenta linhas, e é aqui que a compreensão nasce. Depois peça que ele tente entrar sem credencial lendo só o seu código. Em sessão, resposta que “parece certa” não vale; aceite apenas ataque com o pedido exato e rode cada um contra a sua máquina.",
      prompt:
        "Escrevi uma sessão à mão para aprender. Ela vai rodar só na minha máquina, e quero que você tente entrar.\n\nTabela sessao: [cole]\nFunção que cria a sessão: [cole]\nFunção que transforma cookie em pessoa: [cole]\nSaída: [cole]\nCabeçalho Set-Cookie exato, com valor trocado por XXXX: [cole]\n\nExamine nesta ordem e responda a cada item com SEGURO, FURADO ou NÃO DÁ PARA SABER, citando a linha:\n1. O número pode ser previsto ou carrega informação?\n2. Quem ler a tabela inteira consegue entrar?\n3. O número que o navegador trazia antes de entrar continua valendo depois?\n4. Os dois prazos são conferidos no servidor?\n5. Depois de sair, o valor antigo ainda identifica alguém?\n6. Falta algum atributo no cookie, e o que cada falta permite na prática?\n\nPara cada FURADO, descreva a sequência de pedidos contra o meu endereço local que prova a falha e o resultado que eu devo ver depois do conserto. Não proponha trocar tudo por JWT nem por biblioteca: essa etapa vem depois.",
    },
    challenge:
      "Construa entrar, saber quem é e sair com uma tabela `sessao`, sem biblioteca. Ataque a própria obra e guarde a saída de seis tentativas: usar o valor que está no banco como cookie; usar o cookie depois de sair; plantar um cookie antes de entrar; voltar depois do prazo parado; voltar depois do prazo máximo com uso contínuo; e ler o cookie pelo console. As seis precisam falhar. Em seguida refaça com uma biblioteca, numa cópia do projeto, e rode as mesmas tentativas.",
    mastery: [
      "Narra o caminho do cookie até a pessoa apontando cada linha do próprio código.",
      "Derruba uma sessão pelo banco e mostra o próximo pedido chegando como anônimo.",
      "Justifica cada atributo do cookie pelo ataque que ele fecha.",
      "Compara a configuração da biblioteca com as decisões que tomou à mão.",
    ],
    selfCheck: [
      {
        question: "Se o cookie tem prazo de 7 dias, para que conferir o prazo no servidor?",
        answer:
          "Porque o prazo do cookie é um pedido ao navegador, e só o navegador educado obedece. Quem copiou o valor manda o cabeçalho com um programa qualquer, no ano que vem. O limite que vale é a condição `vence_em > now()` dentro da consulta que troca o número pela pessoa.",
      },
      {
        question:
          "A senha pede função lenta e o número de sessão usa SHA-256 simples. Não é descuido?",
        answer:
          "Não. A função lenta existe porque gente escolhe senha adivinhável, e cada tentativa precisa custar caro. O número de sessão tem 256 bits sorteados: não há lista de palpites para testar, por mais rápida que seja a conta. E ele é conferido em todo pedido, então uma função de dezenas de milissegundos pesaria sem ganho.",
      },
      {
        question:
          "Você tirou o papel de síndico do Leo e ele continuou aprovando por meia hora. Onde está a cópia?",
        answer:
          "Em algum lugar que não a tabela: dentro de um JWT, no cache de sessão em cookie da biblioteca ou num valor guardado ao entrar. A sessão deve responder só “quem é”. O papel se lê do banco no momento da ação. Se um cache for mesmo necessário, o prazo dele passa a ser o seu atraso máximo, e isso precisa ser uma decisão escrita.",
      },
    ],
  }),

  defineTopic("fs-senha-e-recuperacao", {
    summary:
      "Cadastro e recuperação que não viram porta dos fundos: senha longa conferida contra vazamentos, guardada com função lenta, link de uso único e respostas que não contam quem tem conta.",
    why: "O morador do 31 esqueceu a senha e pede o link. Um curioso digita o e-mail da vizinha na mesma tela e lê “conta não encontrada”. Pronto: ele já sabe quem usa o sistema. A recuperação é uma segunda forma de entrar, com menos cuidado que a primeira, e o link esquecido num e-mail de seis meses atrás pode ainda funcionar. Uma senha forte não adianta nada se o botão “esqueci” abre a mesma porta com menos esforço.",
    subtopics: [
      {
        id: "fs-senha-e-recuperacao--regra-de-hoje",
        text: "A regra atual da NIST (SP 800-63B-4) é tamanho, não enfeite: no mínimo 15 caracteres quando a senha é a única prova e 8 quando há um segundo fator, aceitar pelo menos 64, sem exigir mistura de maiúscula e símbolo e sem troca periódica; trocar à força, só com indício de vazamento",
      },
      {
        id: "fs-senha-e-recuperacao--lista-de-vazadas",
        text: "Compare com senhas vazadas sem revelar a senha: calcule o SHA-1, mande só os 5 primeiros caracteres para `api.pwnedpasswords.com/range/` e procure o resto na lista que volta; se o serviço cair, decida antes se o cadastro espera ou segue com uma lista local menor",
      },
      {
        id: "fs-senha-e-recuperacao--funcao-lenta",
        text: "Guarde com função lenta e sal próprio: a OWASP indica Argon2id com 19 MiB, 2 passagens e paralelismo 1, disponível em `crypto.argon2` desde o Node 24.7; grave os parâmetros junto do resultado, para subir o custo depois, no próximo login de cada pessoa",
      },
      {
        id: "fs-senha-e-recuperacao--resposta-igual",
        text: "Resposta igual para quem tem e quem não tem conta, no texto, no código e no tempo: numa medida nossa, sem cuidado, a conta que existe levou 56 ms e a que não existe, 1 ms; conferir contra um hash falso aproxima os dois, e na recuperação basta responder antes e mandar o e-mail depois",
      },
      {
        id: "fs-senha-e-recuperacao--cadastro-que-nao-entrega",
        text: "O cadastro também conta segredos: em vez de “este e-mail já existe”, responda sempre “enviamos um link” e mande à conta existente um aviso de que alguém tentou",
      },
      {
        id: "fs-senha-e-recuperacao--quem-cadastrou",
        text: "Quem cadastrou pode não ser quem lê o e-mail: até confirmar o endereço, a conta não ganha outra forma de entrar, não troca de e-mail e não aceita convite; e o link de confirmação pede uma senha nova ali mesmo e descarta a do cadastro, com as sessões abertas, senão a dona confirma com um clique a senha que outra pessoa escolheu",
      },
      {
        id: "fs-senha-e-recuperacao--link-de-uso-unico",
        text: "O link leva um número sorteado, guardado só como resumo, com prazo curto; consumir é um `UPDATE ... SET usada_em = now() WHERE resumo = $1 AND usada_em IS NULL AND vence_em > now()`, para que dez cliques juntos valham um; e o endereço do site vem da configuração, nunca do cabeçalho `Host`, que quem pede escolhe; a página que ele abre leva `Referrer-Policy: no-referrer`, e só o envio do formulário consome o link, nunca o `GET`",
      },
      {
        id: "fs-senha-e-recuperacao--o-que-cai-junto",
        text: "Senha nova derruba o que veio antes, na mesma transação: todas as sessões, os aparelhos lembrados e os outros links pendentes, inclusive o de trocar de e-mail; se o endereço ainda não estava confirmado, apague também as outras formas de entrar, que podem ser de quem criou a conta; se já estava, mostre-as para a pessoa tirar a que não reconhece; mande um aviso ao e-mail e não entre com a pessoa automaticamente, como orienta a OWASP, porque isso cria mais um caminho de abrir sessão para manter seguro",
      },
      {
        id: "fs-senha-e-recuperacao--login-no-meio",
        text: "Login no meio da troca: conferir a senha leva dezenas de milissegundos, e quem começou com a velha pode gravar a sessão depois que a troca já limpou todas; em vinte tentativas nossas, mais da metade deixou uma sessão aberta; grave-a com `INSERT INTO sessao ... SELECT ... FROM pessoa WHERE id = $1 AND senha = $2 FOR SHARE`, que espera a troca terminar e confere de novo o hash; isso só funciona se a troca gravar primeiro a senha nova e só depois apagar as sessões, e vale também para o link de confirmação: na ordem contrária, um login entra no meio e a sessão dele fica",
      },
      {
        id: "fs-senha-e-recuperacao--limite-de-tentativas",
        text: "Limite por conta e por origem: contar só por endereço IP não segura quem troca de endereço, e contar só por conta deixa um vizinho trancar o outro; use espera que dobra a cada erro e um teto (a NIST aceita no máximo 100 erros seguidos), e mantenha a recuperação aberta para o dono",
      },
    ],
    tools: [
      "`crypto.argon2` (Node 24.7 em diante) ou `crypto.scrypt` nas versões anteriores",
      "API de senhas vazadas do Have I Been Pwned, pela busca por prefixo",
      "Mailpit, para ler na sua máquina o e-mail que o produto manda",
      "Cronômetro em Node com a mediana de vinte tentativas",
    ],
    resources: [
      {
        kind: "norma",
        title: "NIST SP 800-63B-4: autenticação",
        url: "https://pages.nist.gov/800-63-4/sp800-63b.html",
        free: true,
        lang: "en",
        note: "Seção 3.1.1, sobre senhas, e a de limite de tentativas.",
      },
      {
        kind: "documentacao",
        title: "OWASP: esqueci a senha",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: guardar senhas",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: autenticação",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Have I Been Pwned: busca por prefixo",
        url: "https://haveibeenpwned.com/API/v3",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Trate a recuperação como um segundo login e peça ao assistente que compare os dois lado a lado. Ele costuma repetir regras antigas de senha, com símbolo obrigatório e troca a cada 90 dias: exija a seção da norma e abra você mesmo. Nunca cole hash, senha ou e-mail de gente de verdade na conversa.",
      prompt:
        "Compare duas portas do meu sistema: o login e a recuperação de senha.\n\nLogin, passo a passo: [descreva]\nRecuperação, passo a passo, do formulário ao “senha trocada”: [descreva]\nCadastro e confirmação de e-mail: [descreva]\n\nMonte uma tabela com oito linhas: o que revela sobre a existência da conta | tempo de resposta | limite de tentativas | validade da prova | quantas vezes vale | onde fica guardada | o que derruba ao terminar | quem é avisado. Uma coluna para o login, outra para a recuperação, e uma terceira dizendo qual das duas é a porta mais fraca naquela linha.\n\nDepois:\n1. Faça o papel de um vizinho curioso, sem ferramenta especial: que perguntas sobre outros moradores ele responde só usando os meus formulários?\n2. Diga o que acontece com um link pedido ontem quando a senha é trocada hoje por outro caminho.\n3. Faça o papel de quem cadastrou, ontem, uma conta com o e-mail de outra pessoa. Hoje a dona clica no link de confirmação ou pede a recuperação. Liste tudo o que ainda abre a conta para você: senha, sessão, outra forma de entrar, troca de e-mail pendente.\n4. Se você citar regra de tamanho, composição ou troca de senha, indique a seção da NIST SP 800-63B-4. Sem seção, escreva NÃO CONFIRMADO.\n\nNão escreva código. Quero a lista de consertos em ordem de estrago.",
    },
    challenge:
      "Monte cadastro, confirmação e recuperação com o Mailpit recebendo os e-mails. Prove seis coisas: a mediana do tempo de resposta não separa conta que existe da que não existe; dez envios juntos do mesmo link trocam a senha uma vez; um segundo link, pedido antes, morre junto; a sessão aberta em outro navegador cai; um pedido com o cabeçalho `Host` adulterado não muda o endereço do link; e quem cadastrou antes com o e-mail de outra pessoa fica sem senha e sem sessão quando ela confirma ou recupera a conta. Entregue as medidas, as saídas e as três mensagens que a pessoa lê.",
    mastery: [
      "Aplica a regra de tamanho atual e recusa uma senha vazada explicando o motivo.",
      "Mostra por medida que a tela não conta quem tem conta.",
      "Garante uso único do link mesmo com pedidos simultâneos.",
      "Lista tudo o que cai quando a senha muda.",
    ],
    selfCheck: [
      {
        question:
          "Seu formulário responde “se houver conta, enviamos o link” nos dois casos. Ainda dá para descobrir quem tem conta?",
        answer:
          "Dá, pelo relógio. Se a conta existe, o servidor gera o número, grava e espera o provedor de e-mail; se não existe, responde na hora. A diferença aparece em poucas tentativas. Responda antes e deixe o envio para depois, numa fila. Confira também o cadastro e a troca de e-mail, que costumam entregar a mesma informação por outra frase.",
      },
      {
        question: "Por que guardar o resumo do número do link, se ele vence em meia hora?",
        answer:
          "Porque meia hora basta. Quem conseguir ler a tabela, por uma cópia ou por uma consulta mal feita, pede a recuperação de qualquer conta e lê o número ali mesmo. Com o resumo guardado, ler a tabela não entrega o link. É o mesmo motivo de não guardar o número da sessão às claras.",
      },
      {
        question:
          "Um colega propõe bloquear a conta por uma hora depois de cinco erros. Qual é o efeito colateral?",
        answer:
          "Qualquer pessoa que saiba o e-mail da síndica consegue deixá-la de fora, de propósito e quantas vezes quiser. Espera crescente atrapalha menos o dono e ainda trava o palpite em massa. Some limite por origem, guarde os aparelhos já conhecidos como caminho separado e não feche a recuperação junto com o login.",
      },
      {
        question:
          "A Ana recebe um link de confirmação de um cadastro que não fez e, sem pensar, clica. O que não pode acontecer?",
        answer:
          "A conta passar a valer com a senha de quem a criou. O clique prova que ela lê aquele e-mail, e nada diz sobre quem preencheu o formulário. Por isso a página do link pede uma senha nova, descarta a antiga e derruba as sessões. Se a Ana só fechar a página, nada muda: a conta continua sem confirmação e sem poder nenhum.",
      },
    ],
  }),

  defineTopic("fs-entrar-com-conta-de-fora", {
    summary:
      "Entrar com Google ou outro provedor: a viagem de ida e volta com código, `state` e PKCE, e a decisão delicada do que fazer quando o e-mail já pertence a uma conta sua.",
    why: "O botão “Entrar com Google” parece poupar trabalho, e poupa. Ele também muda quem decide que a Ana é a Ana. Se o seu código junta contas só porque o e-mail é igual, alguém cria hoje um cadastro com o e-mail dela, sem confirmar, e espera. Quando a Ana entrar pelo Google na semana que vem, os dois estarão na mesma conta: ela com o botão, ele com a senha que escolheu.",
    subtopics: [
      {
        id: "fs-entrar-com-conta-de-fora--ida-e-volta",
        text: "Quatro passos entre três lugares: seu servidor guarda um `state` e manda o navegador ao provedor; a pessoa autoriza lá; o navegador volta com um código curto; seu servidor troca o código por uma identidade, de servidor para servidor. A senha do Google nunca passa por você, e o segredo do aplicativo nunca passa pelo navegador",
      },
      {
        id: "fs-entrar-com-conta-de-fora--state-e-pkce",
        text: "`state` amarra a volta ao navegador que saiu, para ninguém terminar no seu navegador um login que começou no dele; PKCE manda na ida o resumo de um segredo e mostra o segredo só na troca, o que inutiliza um código roubado; no OpenID Connect, o `nonce` amarra a identidade a este pedido. Os três são sorteados a cada tentativa",
      },
      {
        id: "fs-entrar-com-conta-de-fora--cookie-da-ida",
        text: "Onde guardar o `state` e o segredo do PKCE: num cookie `HttpOnly` de poucos minutos com `SameSite=Lax`; com `Strict` ele não acompanha a volta, que vem de outro site, e o login falha sempre com “estado inválido”; apague-o assim que usar",
      },
      {
        id: "fs-entrar-com-conta-de-fora--retorno-exato",
        text: "O endereço de retorno é comparado letra por letra pelo provedor, então cadastre um para cada ambiente e para cada provedor, o que também impede um deles de se passar pelo outro na volta; o destino final (“voltar para a reserva das 14h”) viaja preso ao `state` do seu lado, e passa pela mesma conferência de qualquer redirecionamento, para não levar a pessoa a outro site",
      },
      {
        id: "fs-entrar-com-conta-de-fora--sub-e-a-identidade",
        text: "Quem identifica a pessoa é o par provedor e `sub`, guardado em `conta_externa` com chave única; o Google avisa que o e-mail pode mudar e não serve de identificador, então atualize o e-mail para contato e nunca procure a pessoa por ele nas próximas entradas",
      },
      {
        id: "fs-entrar-com-conta-de-fora--email-igual",
        text: "E-mail igual não prova que é a mesma pessoa: se já existe conta com aquele endereço, peça que ela entre do jeito antigo e ligue o provedor de dentro da conta; juntar sozinho, mesmo com `email_verified`, só depois de garantir que a conta antiga também tinha o endereço confirmado, com a senha escolhida depois da confirmação; quem não reconhece a conta antiga usa a recuperação, que põe para fora quem a criou",
      },
      {
        id: "fs-entrar-com-conta-de-fora--ligar-e-desligar",
        text: "Ligar e desligar exigem sessão aberta, endereço confirmado e prova recente de identidade, conferidos na mesma transação que grava, com a linha da pessoa travada: conferindo antes e gravando depois, no nosso teste, o golpista ligou o provedor dele enquanto a dona confirmava a conta; antes de desligar, conte as formas de entrar que sobram e recuse tirar a última, senão a pessoa se tranca do lado de fora com um clique",
      },
      {
        id: "fs-entrar-com-conta-de-fora--provedor-fora-do-ar",
        text: "Prepare a tela para o provedor que não responde, para quem clicou em “cancelar” lá e para a conta que o dono do domínio desligou; peça só `openid email profile`, porque cada permissão a mais aparece na tela de consentimento e assusta quem só queria lavar roupa",
      },
    ],
    tools: [
      "Console do provedor, com um aplicativo só para o ambiente local",
      "Biblioteca de cliente OpenID Connect ou o módulo social do Better Auth",
      "Aba Network com registro preservado, para ver a ida e a volta",
      "Tabela `conta_externa`, com chave única em provedor e `sub`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: OpenID Connect, passo a passo",
        url: "https://developers.google.com/identity/openid-connect/openid-connect",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9700: boas práticas de segurança do OAuth 2.0",
        url: "https://www.rfc-editor.org/rfc/rfc9700.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: OAuth 2.0",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "OpenID Connect Core 1.0",
        url: "https://openid.net/specs/openid-connect-core-1_0.html",
        free: true,
        lang: "en",
        note: "Seção 3.1.3.7: o que conferir no ID Token.",
      },
      {
        kind: "documentacao",
        title: "Better Auth: contas e ligação de provedores",
        url: "https://better-auth.com/docs/concepts/users-accounts",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para interpretar o papel do golpista paciente, aquele que prepara a conta antes de a vítima chegar. O fluxo com o provedor uma biblioteca resolve; juntar contas é decisão sua, e é nela que mora o estrago. Confira a configuração padrão da biblioteca: algumas ligam contas sozinhas quando o e-mail bate.",
      prompt:
        "Quero decidir quando duas formas de entrar pertencem à mesma pessoa.\n\nFormas de entrar no meu produto: [senha com e-mail confirmado, Google, …]\nTabelas: [cole pessoa e conta_externa]\nRegra atual de ligação: [descreva em uma frase, ou cole a configuração da biblioteca]\n\nPreencha a matriz abaixo. Linhas: a conta que já existe tem e-mail confirmado e senha escolhida depois / confirmado, com a senha de antes / não confirmado / não existe conta. Colunas: o provedor diz e-mail verificado / não verificado / não manda e-mail / o `sub` já está ligado a outra pessoa. Em cada célula: CRIAR, ENTRAR, PEDIR LOGIN ANTIGO ou RECUSAR, com o motivo em até dez palavras.\n\nEm seguida, conte duas histórias de sequestro de conta em ordem de dias, uma em que o golpista chega antes da dona e outra em que chega depois, e diga em qual célula cada uma é barrada.\n\nPor fim, escreva a frase que a tela mostra em PEDIR LOGIN ANTIGO, sem revelar qual forma de entrar a outra conta usa.\nSe a minha regra atual contrariar a matriz, comece por isso.",
    },
    challenge:
      "Ligue um provedor de verdade no ambiente local, com uma conta sua de teste. Depois ataque a ligação de contas: crie um cadastro com senha e o e-mail da vítima fictícia, tente ligar outro provedor sem confirmar e então entre como a vítima por três caminhos: o provedor com o mesmo endereço, o link de confirmação e a recuperação; em nenhum deles quem criou a senha pode chegar à conta final. Teste ainda: `state` trocado, volta usada duas vezes, destino final apontando para outro site, cancelamento na tela do provedor e retirada da última forma de entrar. Entregue a matriz de decisão e as oito saídas.",
    mastery: [
      "Desenha a ida e a volta e diz o que passa pelo navegador e o que não passa.",
      "Explica o que `state` e PKCE impedem, cada um com um ataque diferente.",
      "Defende a regra de ligação de contas contra quem preparou o cadastro antes.",
      "Recupera a tela de origem sem abrir redirecionamento para fora.",
    ],
    selfCheck: [
      {
        question:
          "O Google garante que o e-mail foi verificado. Por que isso não basta para juntar com a conta que já existe?",
        answer:
          "Porque a garantia cobre um lado só. O Google confirma que quem está entrando agora controla o endereço. Nada diz sobre quem criou a conta antiga: se ela nunca foi confirmada, pode ter sido feita por outra pessoa, com uma senha que essa outra pessoa conhece. Juntar as duas entrega a conta a ambos. Exija confirmação dos dois lados, com a senha escolhida depois dela, ou o login antigo.",
      },
      {
        question:
          "Na volta, o código chega certo, mas o seu servidor diz que não há `state` guardado. O que examinar primeiro?",
        answer:
          "O atributo `SameSite` do cookie temporário. A volta é uma navegação iniciada em outro site, e um cookie `Strict` não acompanha esse pedido. Use `Lax`, que acompanha navegação com `GET`. Se o provedor estiver configurado para devolver por `POST`, nem `Lax` acompanha, e é melhor escolher a volta por endereço.",
      },
    ],
  }),

  defineTopic("fs-chave-de-acesso", {
    summary:
      "Trocar a senha por uma chave guardada no aparelho: o que fica de cada lado, como registrar e entrar com desafio de uso único e o que fazer quando o celular some.",
    why: "Um morador recebe a mensagem “sua reserva foi cancelada, entre para confirmar”, com um endereço quase igual ao do prédio. Ele digita a senha, e o golpista entra no site verdadeiro com ela no mesmo minuto. Nem o código por SMS ajuda, porque ele digitaria também. A chave de acesso (passkey) tira a pessoa dessa armadilha: o aparelho só assina para o endereço certo, e não há nada para digitar no errado.",
    subtopics: [
      {
        id: "fs-chave-de-acesso--dois-lados",
        text: "Duas metades: o aparelho guarda a chave privada, que não sai dali às claras, e o servidor guarda a pública, com o id da credencial e a pessoa; vazar a tabela `chave_acesso` não permite entrar, porque a chave pública só confere assinatura, não assina",
      },
      {
        id: "fs-chave-de-acesso--desafio",
        text: "Desafio de uso único: o servidor sorteia um valor (a especificação pede ao menos 16 bytes), guarda ligado a este navegador, com prazo de minutos, e apaga ao primeiro uso; aceitar o desafio que o próprio cliente devolve, sem comparar com o guardado, deixa repetir uma assinatura antiga",
      },
      {
        id: "fs-chave-de-acesso--site-falso",
        text: "Por que o site falso não funciona: o navegador escreve a origem dentro do que é assinado e só oferece a chave ao domínio dela; confira no servidor a origem e o domínio esperados, vindos da configuração, porque é essa conferência que transforma a promessa em trava",
      },
      {
        id: "fs-chave-de-acesso--registrar",
        text: "Registrar com a pessoa já dentro da conta, com o endereço confirmado e com prova recente (menos na criação da conta por um provedor, quando ainda não há o que proteger): `navigator.credentials.create()` recebe o desafio, um id de usuário sem dado pessoal e a lista de chaves que ela já tem, para o mesmo aparelho não se cadastrar duas vezes; grave o apelido que ela der, como “celular azul”; quando a chave servir de prova recente, peça `userVerification: 'required'` e confira no servidor que o aparelho verificou a pessoa, por dedo, rosto ou código",
      },
      {
        id: "fs-chave-de-acesso--entrar",
        text: 'Entrar sem perguntar quem é: a chave localizável traz o id do usuário, e o campo com `autocomplete="username webauthn"` oferece a chave junto das sugestões do navegador; o que o servidor devolve no fim é a mesma sessão de sempre, com cookie e prazo iguais',
      },
      {
        id: "fs-chave-de-acesso--contador",
        text: "O contador não é alarme: chaves sincronizadas entre aparelhos podem mandar sempre zero, e tratar isso como cópia clandestina tranca gente honesta; se um dos valores for diferente de zero e não subir, registre e peça outra prova, em vez de apagar a chave sozinho",
      },
      {
        id: "fs-chave-de-acesso--oferecer-sem-obrigar",
        text: "Ofereça, não empurre: o melhor momento é logo depois de um login bem-sucedido; aceite várias chaves por conta, mostre a data do último uso de cada uma e mantenha outro caminho para quem usa o computador do salão, que não deve guardar chave de ninguém",
      },
      {
        id: "fs-chave-de-acesso--aparelho-perdido",
        text: "Aparelho perdido é o teste de verdade: se a recuperação cair num link por e-mail, a conta inteira vale o que vale aquele e-mail; ofereça uma segunda chave ou códigos de recuperação guardados no papel, avise por outro canal e deixe a pessoa revogar a chave antiga",
      },
    ],
    tools: [
      "Painel WebAuthn do DevTools do Chrome, com autenticador virtual",
      "Biblioteca de servidor que confere a assinatura, como a SimpleWebAuthn",
      "Tabelas `chave_acesso` e `desafio`",
      "Módulo de passkey do Better Auth, para comparar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: Web Authentication API",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "web.dev: registrar uma chave de acesso",
        url: "https://web.dev/articles/passkey-registration",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Chrome DevTools: emular autenticadores",
        url: "https://developer.chrome.com/docs/devtools/webauthn",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "W3C: Web Authentication, nível 3",
        url: "https://www.w3.org/TR/webauthn-3/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "FIDO Alliance: chaves de acesso",
        url: "https://fidoalliance.org/passkeys/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça explicação e perguntas, não a conferência da assinatura: esse código precisa vir de biblioteca mantida. O ponto em que o assistente ajuda mais é a recuperação, que não tem resposta única. Descreva quem são os seus moradores e discuta qual atalho cada caminho abre.",
      prompt:
        "Sou responsável pelo login da lavanderia do prédio e quero oferecer chave de acesso.\n\nPúblico: [ex.: 40 apartamentos, idades variadas, um computador comum no salão]\nFormas de entrar hoje: [senha, Google]\nRecuperação hoje: [link por e-mail]\n\nParte 1. Faça seis perguntas curtas, uma por vez, para descobrir se eu entendi o que fica no aparelho, o que fica no servidor e por que um site parecido não consegue usar a chave. Corrija cada resposta em até duas frases antes da próxima.\n\nParte 2. Com as respostas, escreva quatro histórias de perda: celular quebrado, celular roubado e desbloqueado, troca de sistema, conta do provedor de sincronização invadida. Para cada uma diga como a pessoa volta, quanto tempo leva e qual é o atalho que um golpista tentaria no mesmo caminho.\n\nParte 3. Aponte qual das minhas formas de entrar continua sendo a mais fraca depois da chave, porque é ela que define a força da conta.\n\nNão escreva código de criptografia. Se citar o contador de assinaturas, lembre que ele pode ficar sempre em zero.",
    },
    challenge:
      "Com o autenticador virtual do DevTools, registre duas chaves para a mesma pessoa e entre com cada uma. Prove no servidor três recusas: desafio já usado, origem diferente da configurada e credencial de outra pessoa. Depois simule a perda: revogue uma chave, entre com a outra e faça a recuperação de quem perdeu as duas. Entregue o diagrama do que fica em cada lado, as três recusas e um parágrafo dizendo qual caminho de entrada ficou mais fraco no conjunto.",
    mastery: [
      "Explica a um vizinho por que a chave não funciona no site parecido.",
      "Recusa desafio repetido e origem errada com teste escrito.",
      "Trata contador zerado sem bloquear a pessoa.",
      "Desenha a volta de quem perdeu o aparelho e nomeia o atalho que ela abre.",
    ],
    selfCheck: [
      {
        question: "Se a tabela de chaves públicas vazar, o que o invasor consegue?",
        answer:
          "Saber que contas existem e quantas chaves cada uma tem, o que já é ruim para a privacidade. Entrar, não. Para isso ele precisaria produzir uma assinatura nova sobre um desafio novo, e só a chave privada, que está no aparelho, faz isso. Compare com um vazamento de senhas, em que cada hash pode ser testado com calma.",
      },
      {
        question:
          "Você ligou chaves de acesso e manteve “esqueci a senha” por e-mail. A conta ficou mais segura?",
        answer:
          "Ficou mais segura para quem é enganado por página falsa, porque essa pessoa não digita mais nada. Mas quem tomar o e-mail ainda troca a senha e entra. A força do conjunto é a do caminho mais fraco que ficou aberto. Vale oferecer que a própria pessoa desligue a senha quando já tiver duas chaves guardadas em lugares diferentes.",
      },
    ],
  }),

  defineTopic("fs-permissao-na-fatia-inteira", {
    summary:
      "Fazer o botão, a ação e a consulta darem a mesma resposta para a mesma pergunta: esta pessoa pode fazer isto com este registro? Negar quando ninguém respondeu.",
    why: "O botão “cancelar reserva” some da tela de quem não é dono, e todos dormem tranquilos. Só que esconder não é proibir: basta trocar o número no pedido para cancelar a reserva do vizinho. O erro contrário também irrita, quando o botão aparece e o servidor recusa. As duas falhas têm a mesma origem, a regra escrita em três lugares por três pessoas. Permissão boa mora num lugar e é consultada pelos outros.",
    subtopics: [
      {
        id: "fs-permissao-na-fatia-inteira--pergunta-completa",
        text: "A pergunta tem três partes: quem, o quê, em qual registro; “moradores podem cancelar reservas” está incompleta, e a versão certa diz “a própria reserva, antes do início, ou qualquer uma do prédio se for síndico”",
      },
      {
        id: "fs-permissao-na-fatia-inteira--negar-por-padrao",
        text: "Negar por padrão: a função devolve sim só nos casos escritos, e papel desconhecido, ação nova ou registro sem dono caem no não; um `switch` que termina em `return true` libera tudo o que ninguém lembrou de tratar",
      },
      {
        id: "fs-permissao-na-fatia-inteira--uma-funcao",
        text: "Uma função pura, `pode(pessoa, 'reserva:cancelar', reserva)`, sem banco nem tela dentro: a ação a chama antes de gravar, a tela a usa para decidir o botão e o teste passa por ela em tabela; quem precisa do motivo recebe “já começou”, não só verdadeiro ou falso",
      },
      {
        id: "fs-permissao-na-fatia-inteira--condicao-na-gravacao",
        text: "Leve a regra até o comando: `UPDATE reserva SET cancelada_em = now() WHERE id = $1 AND pessoa_id = $2` não cancela a do vizinho nem se a conferência anterior foi esquecida; quando a decisão depende de um valor que pode mudar, leia o registro com trava na mesma transação que grava",
      },
      {
        id: "fs-permissao-na-fatia-inteira--lista-ja-filtrada",
        text: "Lista filtra na consulta, não na tela: buscar as reservas do prédio inteiro e esconder as dos outros manda todas para o navegador, e ainda estraga a contagem e a paginação; a condição de dono entra no `WHERE`, junto das outras",
      },
      {
        id: "fs-permissao-na-fatia-inteira--403-ou-404",
        text: "403 ou 404: diga 403 quando a pessoa já sabe que o registro existe e 404 quando a existência é a informação, como a reserva de outro prédio; o corpo e o tempo precisam ser os mesmos do “não existe”, e o motivo real vai para o registro do servidor",
      },
      {
        id: "fs-permissao-na-fatia-inteira--perto-do-dado",
        text: "Confira perto do dado: no Next.js, o layout não é redesenhado a cada navegação e não impede a página de rodar, e o `proxy.ts` serve para um desvio rápido, não como única defesa; a camada de acesso a dados é o lugar por onde todos passam",
      },
      {
        id: "fs-permissao-na-fatia-inteira--mudou-com-a-tela-aberta",
        text: "Permissão que muda com a tela aberta: o Leo deixou de ser síndico e o botão continua lá; a recusa precisa chegar com uma frase que explique e com a tela redesenhada, e o papel é lido do banco na hora da ação, nunca de um campo guardado no login",
      },
    ],
    tools: [
      "Módulo único de regras, sem import de banco nem de React",
      "`node:test` ou Vitest com a tabela papel, ação e registro",
      "Duas contas abertas em perfis diferentes do navegador",
      "Copiar pedido como `fetch`, na aba Network, para repetir com outro id",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: autorização",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: segurança de dados",
        url: "https://nextjs.org/docs/app/guides/data-security",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: autorização no guia de autenticação",
        url: "https://nextjs.org/docs/app/guides/authentication#authorization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Top 10:2025",
        url: "https://top10.owasp.org/2025/",
        free: true,
        lang: "en",
        note: "Abra o item de controle de acesso quebrado.",
      },
    ],
    ai: {
      strategy:
        "Escreva você a tabela de papéis e ações: ela é a regra do prédio, e o assistente não mora lá. Depois peça que ele ache no código os caminhos que não passam por ela. Rota esquecida de exportação ou de pré-visualização é onde ele rende mais, desde que receba a lista completa de rotas.",
      prompt:
        "Tenho uma tabela de permissões e um projeto. Quero saber onde os dois discordam.\n\nTabela (papel x ação, com a condição sobre o registro):\n[ex.: morador | cancelar reserva | só a própria, antes do início]\n[ex.: zelador | marcar máquina parada | qualquer uma do prédio]\n\nTodas as portas de entrada do servidor (páginas, ações, rotas, tarefas):\n[cole a lista de arquivos ou o resultado da busca]\nCódigo da função `pode` e da camada de dados:\n[cole]\n\nProduza:\n1. Porta | ação da tabela que ela realiza | onde a permissão é conferida (arquivo e linha) | o registro é relido do banco antes? | a condição também está no SQL?\n2. As portas que não correspondem a nenhuma linha da tabela, separadas: ou falta regra, ou sobra porta.\n3. As listas que buscam mais do que mostram.\n4. Os pontos em que o papel vem do cookie, do formulário ou de cache em vez do banco.\n\nResponda NÃO VI quando o trecho não estiver no que eu colei. Não escreva a correção: marque só a linha e o tipo de falha, que eu corrijo e testo.",
    },
    challenge:
      "Escreva a tabela de permissões da lavanderia com quatro papéis (visitante, morador, zelador, síndico) e seis ações. Implemente `pode` e use-a no botão, na ação e na consulta. Com duas contas abertas, copie da aba Network o pedido de uma e repita com o id da outra, em cada ação de escrita e em cada leitura por id. Tire o papel de alguém com a tela aberta e clique. Entregue a tabela, o teste que percorre todas as combinações e o registro das tentativas recusadas.",
    mastery: [
      "Formula a regra com pessoa, ação e registro, sem pular a condição.",
      "Mostra o mesmo resultado no botão, na ação e na consulta a partir de uma função.",
      "Repete o pedido com id alheio e prova a recusa em leitura e em escrita.",
      "Escolhe entre 403 e 404 e explica o que cada um revela.",
    ],
    selfCheck: [
      {
        question:
          "A função `pode` é chamada na ação. Por que repetir a condição no `WHERE` do `UPDATE`?",
        answer:
          "Porque entre a conferência e a gravação o registro pode mudar, e porque amanhã alguém escreve outra ação e esquece de chamar `pode`. A condição no comando transforma o esquecimento em zero linhas alteradas, em vez de dano. Não é a mesma regra escrita duas vezes por descuido: é a trava que sobra quando a primeira falha.",
      },
      {
        question:
          "Seu layout confere a sessão e manda o visitante para o login. As páginas de dentro estão protegidas?",
        answer:
          "Não dá para contar com isso. No Next.js, o layout é mantido ao navegar entre páginas irmãs, e ele não impede que a página de dentro seja executada. Além disso, as ações no servidor são chamadas por `POST`, sem passar pelo desenho da tela. A conferência precisa estar na função que busca ou grava o dado.",
      },
      {
        question:
          "Um morador pede a reserva 901, que é de outro prédio. Você responde 403 com “você não tem acesso a esta reserva”. O que vazou?",
        answer:
          "Que a 901 existe. Percorrendo os números, dá para estimar quantas reservas o sistema tem e quando foram criadas. Responda 404, igual a um id inventado, no texto e no formato. O 403 fica para o que a pessoa já enxerga, como a reserva do vizinho que aparece no calendário do prédio dela.",
      },
    ],
  }),

  defineTopic("fs-varios-clientes-um-banco", {
    summary:
      "Atender vários prédios com um banco só: organização, vínculo e papel, a coluna do prédio em toda tabela e em toda consulta, e uma segunda trava dentro do PostgreSQL.",
    why: "O sistema deu certo e o condomínio vizinho quer usar. Uma pessoa é síndica no Bloco A e moradora no B. Basta uma consulta sem a condição do prédio para o relatório de um mostrar os nomes do outro, e esse tipo de erro não aparece no teste de quem tem um prédio só. Separar clientes é uma regra que precisa valer na centésima consulta, escrita com pressa, tanto quanto na primeira.",
    subtopics: [
      {
        id: "fs-varios-clientes-um-banco--tres-tabelas",
        text: "Três tabelas no lugar da antiga `morador`: `pessoa` (quem é), `predio` (o cliente, que outros sistemas chamam de organização ou inquilino) e `vinculo` (qual pessoa, em qual prédio, com qual papel); o papel fica no vínculo, porque a mesma pessoa é síndica em um e moradora em outro",
      },
      {
        id: "fs-varios-clientes-um-banco--coluna-em-toda-tabela",
        text: "`predio_id` em toda tabela do cliente, mesmo onde daria para chegar por junção: a condição fica simples de escrever e de conferir, e a chave estrangeira composta `(predio_id, maquina_id)` impede no banco uma reserva do prédio 1 na máquina do prédio 2",
      },
      {
        id: "fs-varios-clientes-um-banco--de-onde-vem-o-predio",
        text: "O prédio do endereço é uma escolha, não uma prova: `/p/bloco-a/reservas` diz o que a pessoa quer ver, e o servidor confere o vínculo em todo pedido; cabeçalho, campo escondido e subdomínio são o mesmo tipo de palpite",
      },
      {
        id: "fs-varios-clientes-um-banco--segunda-trava",
        text: "Segunda trava no PostgreSQL: `ENABLE ROW LEVEL SECURITY` com uma política que compara `predio_id` à variável `app.predio`, escrita como `nullif(current_setting('app.predio', true), '')::int`, porque ela volta vazia, e não nula, na conexão que já foi usada, e sem o `nullif` a consulta dá erro; sem contexto, a consulta devolve zero linhas, e a consulta esquecida deixa de vazar para apenas voltar vazia, o que se percebe e se conserta",
      },
      {
        id: "fs-varios-clientes-um-banco--furos-da-segunda-trava",
        text: "Três jeitos de achar que ela está ligada: conectar como dono da tabela (o dono passa direto, salvo com `FORCE`), usar superusuário ou ler por uma visão comum, que roda com o direito de quem a criou; crie um usuário próprio para a aplicação e teste com ele",
      },
      {
        id: "fs-varios-clientes-um-banco--contexto-na-transacao",
        text: "O contexto vive na transação: `set_config('app.predio', $1, true)` depois de `BEGIN`; com `SET` comum o valor fica na conexão, ela volta ao grupo e o próximo pedido, de outro prédio, herda a visão do anterior: foi o vazamento que reproduzimos com um grupo de uma conexão",
      },
      {
        id: "fs-varios-clientes-um-banco--convite",
        text: "Convite com prazo, uso único e dono certo: grave prédio, e-mail, papel e o resumo do número; aceitar exige entrar com uma conta cujo e-mail confirmado seja o convidado, e quem convida não pode dar um papel acima do seu; link encaminhado no grupo do prédio não pode virar zelador novo",
      },
      {
        id: "fs-varios-clientes-um-banco--trocar-e-sair",
        text: "Trocar de prédio muda tudo o que estava na tela, inclusive a outra aba: deixe o prédio no endereço e não na sessão; ao tirar alguém, apague o vínculo e decida o que acontece com as reservas futuras, e recuse a saída do último síndico travando a linha do prédio, porque dois podem sair ao mesmo tempo",
      },
      {
        id: "fs-varios-clientes-um-banco--fora-do-banco",
        text: "A separação continua fora do banco: chave de cache, pasta de arquivo, tarefa na fila, canal de aviso e nome do relatório levam o prédio; uma tarefa que só recebe o id da reserva precisa descobrir o prédio antes de abrir o contexto",
      },
    ],
    tools: [
      "PostgreSQL com segurança por linha e um usuário só da aplicação",
      "Dados de exemplo com dois prédios que têm apartamentos de mesmo número",
      "`pg` com uma função que abre a transação e define o prédio",
      "Módulo de organização do Better Auth, para comparar convite e papéis",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: segurança com vários clientes",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: políticas de segurança por linha",
        url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Better Auth: organizações, convites e papéis",
        url: "https://better-auth.com/docs/plugins/organization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: vários clientes",
        url: "https://nextjs.org/docs/app/guides/multi-tenant",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente o esquema e as consultas e peça a lista das que não mencionam o prédio: é trabalho de busca, e ele não cansa. Não aceite a segurança por linha como substituta da condição na consulta. Peça que ele explique por qual usuário do banco a sua aplicação conecta, porque é ali que a trava costuma estar desligada.",
      prompt:
        "Meu sistema atende [quantos] prédios no mesmo banco PostgreSQL. Procure o caminho por onde um vê o outro.\n\nEsquema: [cole os CREATE TABLE e as políticas]\nComo a aplicação conecta: usuário [nome], dono das tabelas? [sim/não], tamanho do grupo de conexões [n]\nFunção que define o contexto do prédio: [cole]\nConsultas e tarefas: [cole]\n\nEntregue quatro listas:\nA) Tabelas sem a coluna do prédio, separando as que são mesmo comuns a todos das que são esquecimento.\nB) Ligações entre tabelas que permitem juntar registros de prédios diferentes, com a chave composta que impediria.\nC) Consultas e tarefas em que o prédio vem do pedido sem conferir o vínculo.\nD) Situações em que a política por linha não se aplica à minha conexão.\n\nPara cada item de C e D, descreva um teste com dois prédios chamados A e B, ambos com um apartamento 12, e diga o que o teste deve encontrar se houver vazamento.\nNão invente nome de coluna: use só o que está no esquema.",
    },
    challenge:
      "Transforme a lavanderia num sistema para dois prédios, ambos com um apartamento 12. Ligue a segurança por linha com um usuário próprio da aplicação. Depois tente atravessar: consulta sem condição, id do vizinho no endereço, reserva própria com máquina do outro prédio, convite aceito com a conta errada, cinco aceites ao mesmo tempo e um `SET` comum num grupo de uma conexão, para ver o vazamento acontecer. Entregue o resultado de cada tentativa antes e depois da correção.",
    mastery: [
      "Atende a mesma pessoa com papéis diferentes em dois prédios.",
      "Prova que a consulta sem a condição do prédio volta vazia, e não com dados do vizinho.",
      "Reproduz e fecha o vazamento de contexto entre pedidos.",
      "Emite convite que só o convidado aceita, e uma vez.",
    ],
    selfCheck: [
      {
        question:
          "Você ligou a segurança por linha, mas a aplicação ainda enxerga tudo. Qual é a primeira suspeita?",
        answer:
          "Que ela conecta como dona das tabelas ou como superusuário. Acontece fácil em projeto pequeno, em que o mesmo usuário roda as migrações e atende os pedidos. Crie dois: um para migrar, outro para a aplicação, só com as permissões de que ela precisa. Se precisar manter o dono, use `FORCE ROW LEVEL SECURITY`, que não vale para superusuário.",
      },
      {
        question:
          "Com a segurança por linha ligada, dá para parar de escrever `WHERE predio_id = $1`?",
        answer:
          "Não é boa troca. A condição escrita mostra a intenção a quem lê e permite que o banco use o índice com clareza. A política é a rede embaixo. Se um dia a tarefa noturna rodar com outro usuário, ou alguém criar uma visão, a rede some em silêncio, e a condição continua lá. O valor está em ter as duas.",
      },
      {
        question:
          "A síndica convidou `leo@exemplo.test`, mas quem abriu o link estava logado como Ana. O que deve acontecer?",
        answer:
          "Nada muda no banco. O convite foi feito para um endereço, e a conta aberta tem outro. A tela explica que o convite é de outra conta e oferece trocar, sem mostrar o e-mail completo do convidado. Aceitar só porque alguém tem o link transformaria um repasse no grupo em acesso de zelador.",
      },
    ],
  }),

  defineTopic("fs-ataque-na-costura", {
    summary:
      "Cinco falhas que nascem entre a tela e o servidor: pedido disparado por outro site, campo a mais, resposta que fala demais, retorno que leva embora e id adivinhado. Uma prova e um teste para cada.",
    why: "Nenhuma dessas falhas exige gênio. O formulário de perfil aceita `nome`, alguém manda também `papel=sindico` e o código grava tudo. A lista de reservas devolve o objeto inteiro, com telefone, e a tela só mostra o nome. A tela funciona, o servidor funciona, e o buraco está no que um supôs sobre o outro. A forma de fechar é sempre igual: provocar uma vez na sua máquina e deixar um teste vigiando.",
    subtopics: [
      {
        id: "fs-ataque-na-costura--pedido-de-outro-site",
        text: "Pedido de outro site (CSRF): uma página qualquer tem um formulário escondido que envia para o seu endereço, e o navegador pode juntar o cookie da pessoa; ninguém roubou a sessão, só a usou; por isso nada que muda o banco pode responder a `GET`, nem “sair” nem “cancelar pelo link do e-mail”",
      },
      {
        id: "fs-ataque-na-costura--defesas-de-hoje",
        text: "As defesas somadas: cookie `SameSite=Lax`, e no servidor recusar todo envio cujo `Sec-Fetch-Site` não seja `same-origin`; se o cabeçalho faltar, compare `Origin` com o endereço da configuração por igualdade exata, porque `https://lavanderia.exemplo.mal.exemplo` começa igual ao seu; sem nenhum dos dois, recuse",
      },
      {
        id: "fs-ataque-na-costura--o-que-o-framework-confere",
        text: "O que o framework já confere e o que não: o Next.js compara a origem com o host nas ações, mas deixa passar o pedido que vem sem `Origin`, e as rotas que você escreve à mão ficam por sua conta; a ficha sorteada no formulário (token) é a alternativa clássica, e nenhuma delas resiste a código injetado na sua página",
      },
      {
        id: "fs-ataque-na-costura--cors-nao-e-tranca",
        text: "CORS não é tranca: ele diz ao navegador se outra página pode ler a resposta; o envio simples de formulário acontece e grava antes disso, e um programa fora do navegador ignora o assunto; liberar qualquer origem com cookie, copiando o `Origin` recebido, abre a leitura de tudo",
      },
      {
        id: "fs-ataque-na-costura--campo-a-mais",
        text: "Campo a mais: `UPDATE pessoa SET ...` montado com as chaves que chegaram transforma `papel` em coluna gravável; o esquema de cada ação lista só o que a pessoa pode mudar, e papel e prédio saem da sessão e do vínculo, nunca do corpo",
      },
      {
        id: "fs-ataque-na-costura--resposta-que-fala-demais",
        text: "Resposta que fala demais: `SELECT *` devolvido à tela leva telefone, papel e o que for criado amanhã; no componente que roda no navegador, a propriedade inteira aparece no código da página; monte a resposta campo por campo e teste a lista exata de chaves",
      },
      {
        id: "fs-ataque-na-costura--retorno-que-leva-embora",
        text: "Retorno que leva embora: em `?voltar=`, começar com `/` não prova nada, pois `//mal.exemplo` e `/\\mal.exemplo` vão para fora; resolva com `URL.parse(valor, ORIGEM)`, que devolve `null` no endereço quebrado, compare `origin` e também `protocol` com os da `ORIGEM` e devolva o `href` inteiro, porque devolver só o `pathname` reabre a porta: `/.//mal.exemplo` vira `//mal.exemplo`",
      },
      {
        id: "fs-ataque-na-costura--id-adivinhado",
        text: "Id adivinhado: trocar 14 por 15 no endereço não exige ferramenta nem conhecimento; id sorteado (UUID) diminui o palpite e não substitui a pergunta “esta pessoa pode?”, já que o endereço circula por e-mail, histórico e captura de tela",
      },
      {
        id: "fs-ataque-na-costura--uma-prova-um-teste",
        text: "Uma prova, um teste: para cada falha, um pedido que antes passava, a correção e o teste que manda aquele pedido e espera a recusa e o banco igual; conferir só o código 403 engana, porque a gravação pode ter acontecido antes da resposta",
      },
    ],
    tools: [
      "Segunda página local, em outra porta e outro nome, fazendo o papel do site alheio",
      "Vitest chamando a ação ou a rota com cabeçalhos escolhidos",
      "`curl.exe` no Windows, ou `curl` nos outros sistemas, para pedidos sem navegador",
      "`z.object` e `z.strictObject`, do Zod",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP: defesa contra pedido de outro site",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: atribuição em massa",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: redirecionamento sem conferência",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: CORS",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: Sec-Fetch-Site",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Limite o assistente ao seu código e à sua máquina, e diga isso no pedido. O melhor uso é pedir o teste que falha antes da correção. Desconfie quando ele resolver tudo com uma biblioteca de CORS: pergunte qual das cinco falhas aquilo fecha, e a resposta honesta costuma ser nenhuma.",
      prompt:
        "Revise a costura entre a minha tela e o meu servidor. O código é meu e os testes rodam só em localhost.\n\nTrecho (uma ação ou rota): [cole]\nEsquema de entrada: [cole ou escreva NÃO TEM]\nO que a rota devolve, com um exemplo inventado: [cole]\nCookie de sessão, sem o valor: [atributos]\n\nTrabalhe em cinco rodadas, uma por falha: pedido de outro site, campo a mais, resposta a mais, destino de retorno, id de outra pessoa. Em cada rodada:\na) VULNERÁVEL, PROTEGIDO ou NÃO SE APLICA, com a linha que decide;\nb) um teste em Vitest que envia o pedido problemático e confere duas coisas: a resposta e o estado do banco depois;\nc) a menor correção.\n\nPare no fim de cada rodada e espere eu dizer se o teste falhou antes da correção. Se ele passar sem correção, o seu diagnóstico estava errado: reconheça e refaça.\nNão sugira CORS como defesa de gravação e não proponha testes contra endereços que não sejam o meu.",
    },
    challenge:
      "Escreva de propósito uma tela de perfil com as cinco falhas. Explore cada uma na sua máquina: uma página em outro nome local que envia o formulário, `papel` a mais no corpo, telefone sobrando na resposta, `?voltar=/.//mal.exemplo` e o perfil do vizinho pelo id. Corrija uma por vez. Entregue cinco testes que falhavam antes e passam agora, cada um conferindo também que nada mudou no banco, e uma frase por falha dizendo qual suposição entre tela e servidor estava errada.",
    mastery: [
      "Dispara contra si mesmo um envio de outro site e mostra a recusa.",
      "Explica o que CORS controla e por que ele não protege a gravação.",
      "Fecha o redirecionamento sem cair na armadilha do caminho com duas barras.",
      "Escreve teste de ataque que confere o banco, não só o código de resposta.",
    ],
    selfCheck: [
      {
        question:
          "Com `SameSite=Lax` no cookie de sessão, por que ainda conferir a origem no servidor?",
        answer:
          "Porque `Lax` cobre muito, não tudo. Ele deixa o cookie ir em navegação com `GET` vinda de fora, então um endereço que muda algo por `GET` continua exposto. E, para ele, subdomínios são o mesmo site: uma página comprometida em `blog.` do mesmo domínio envia com o cookie. A conferência de `Sec-Fetch-Site` e de `Origin` fecha essas duas frestas.",
      },
      {
        question: "O Zod já descarta campo desconhecido. O campo `papel` a mais está resolvido?",
        answer:
          "Está nesta porta, se você usar o resultado do `parse`, e não o corpo original. `z.object` devolve só o que o esquema lista. Volta a furar se alguém reaproveitar o esquema da tela do síndico, que tem `papel`, na tela do morador. Um esquema por ação, e o papel sempre decidido pelo servidor.",
      },
      {
        question:
          "Você confere que o destino tem a mesma origem e redireciona para `url.pathname`. Onde está o problema?",
        answer:
          "`new URL('/.//mal.exemplo', ORIGEM)` tem a sua origem e passa na conferência, mas o `pathname` dela é `//mal.exemplo`. No cabeçalho `Location`, isso é um endereço de outro site. Você conferiu uma coisa e usou outra. Redirecione para `url.href`, que é exatamente o que foi conferido, ou escolha o destino numa lista fechada.",
      },
    ],
  }),

  defineTopic("fs-sair-exportar-e-excluir", {
    summary:
      "Dar à pessoa o controle da própria conta: ver e derrubar aparelhos, provar de novo quem é antes do que é grave, levar os dados num formato útil e excluir sabendo o que fica e por quê.",
    why: "O casal do 45 se separou e um dos dois ainda está conectado no tablet da casa. A outra pessoa quer sair de tudo, baixar o histórico de cobranças e encerrar a conta. Se o botão de excluir só apaga a linha de `pessoa`, ou o banco recusa por causa das reservas, ou some junto o que o condomínio precisa guardar. E se qualquer sessão aberta consegue excluir, o tablet esquecido também consegue.",
    subtopics: [
      {
        id: "fs-sair-exportar-e-excluir--lista-de-aparelhos",
        text: "Lista de aparelhos a partir da tabela `sessao`: navegador e sistema em palavras simples, última atividade, cidade só se você tiver motivo para guardar, e “este aparelho” marcado; cada linha tem um código próprio para derrubar, aceito só junto da pessoa dona da sessão, porque o número da sessão não pode aparecer na tela",
      },
      {
        id: "fs-sair-exportar-e-excluir--sair-de-todos",
        text: "Sair de todos apaga as linhas e vale no próximo pedido de cada aparelho; a tela aberta lá continua mostrando o que já estava nela, então pedidos recusados por sessão ausente precisam limpar a tela, e canais abertos de aviso precisam ser fechados pelo servidor",
      },
      {
        id: "fs-sair-exportar-e-excluir--prova-de-novo",
        text: "Prova recente antes do que é grave (excluir, trocar e-mail, ligar provedor, exportar): pedir a senha ou a chave de novo e guardar na sessão a hora dessa prova, válida por poucos minutos; ir ao Google e voltar não é prova, nem quando a pessoa acabou de entrar por lá, porque ele devolve na hora quem já está conectado: só vale se o `sub` for o já ligado à conta e o `auth_time`, a hora do último login lá, for de minutos atrás; sem isso, peça a chave de acesso",
      },
      {
        id: "fs-sair-exportar-e-excluir--trocar-de-email",
        text: "Trocar de e-mail é trocar a chave da recuperação: o endereço novo só vale quando o link enviado a ele é aberto por quem está dentro da conta, o antigo recebe um aviso e os links de recuperação pendentes caem; sem isso, alguém põe o e-mail da Ana na conta dele, e o clique dela a confirma",
      },
      {
        id: "fs-sair-exportar-e-excluir--exportar-util",
        text: "Exportação que serve para algo: JSON ou CSV com nomes de campo legíveis, datas com fuso e uma folha explicando cada arquivo; só os dados da pessoa, sem o nome de quem trocou horário com ela; a LGPD garante o acesso e prevê declaração completa em até 15 dias do pedido, e a Resolução CD/ANPD 2/2022 dobra prazos para agente de pequeno porte que não faça tratamento de alto risco (consulta em dezembro de 2026)",
      },
      {
        id: "fs-sair-exportar-e-excluir--montada-fora-do-clique",
        text: "Montada fora do clique: o pedido cria uma tarefa, a tela diz que o aviso virá por e-mail e o arquivo fica num endereço que exige sessão e vence em dias; mandar os dados anexados deixa uma cópia parada numa caixa que você não controla",
      },
      {
        id: "fs-sair-exportar-e-excluir--mapa-da-exclusao",
        text: "Mapa da exclusão, tabela por tabela: remover (sessões, chaves, foto), desligar da pessoa (reservas antigas que contam no uso das máquinas) ou guardar com motivo e prazo escritos (cobrança, registro de acesso); trocar o nome por “morador 45” não anonimiza, porque todos sabem quem mora lá",
      },
      {
        id: "fs-sair-exportar-e-excluir--o-que-a-lei-manda-guardar",
        text: "O que fica por obrigação: a LGPD (artigo 16) permite conservar para cumprir obrigação legal, e o Marco Civil (artigo 15) manda a empresa que explora aplicação com fim econômico guardar registros de acesso por 6 meses, sob sigilo; confirme o seu caso com orientação jurídica e mostre à pessoa o que ficará",
      },
      {
        id: "fs-sair-exportar-e-excluir--copias-e-terceiros",
        text: "O dado também está fora: cópia de segurança, provedor de e-mail, armazenamento de arquivo, registro de erro; apague onde dá para chamar, e para a cópia de segurança guarde a lista de ids excluídos fora do banco que ela protege, senão a restauração traz também a lista de ontem; reaplique-a a cada restauração, até a cópia vencer",
      },
      {
        id: "fs-sair-exportar-e-excluir--prazo-e-aviso",
        text: "Um prazo antes do fim e um aviso por e-mail protegem de arrependimento e de invasor: a conta é fechada na hora, com as sessões derrubadas, e removida dias depois, com um link para desfazer; ao vencer o prazo, a tarefa roda uma vez e pode ser repetida sem dano",
      },
    ],
    tools: [
      "Tabela `sessao` com data de uso e da última prova de identidade",
      "Tarefa em segundo plano para montar a exportação e executar a remoção",
      "Planilha com uma linha por tabela e a decisão de cada uma",
      "Mailpit, para ler os avisos",
    ],
    resources: [
      {
        kind: "norma",
        title: "Câmara dos Deputados: Lei 13.709/2018 (LGPD), texto atualizado",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Artigos 16, 18 e 19: conservação, direitos e prazos.",
      },
      {
        kind: "norma",
        title: "Câmara dos Deputados: Lei 12.965/2014 (Marco Civil da Internet)",
        url: "https://www2.camara.leg.br/legin/fed/lei/2014/lei-12965-23-abril-2014-778630-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Artigo 15: guarda de registros de acesso a aplicações.",
      },
      {
        kind: "documentacao",
        title: "ANPD: guias e materiais educativos",
        url: "https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Google: hora do último login na conta",
        url: "https://developers.google.com/identity/siwg/security-bundle",
        free: true,
        lang: "en",
        note: "O `auth_time`, como ligá-lo e o aviso de que o Google não refaz o login a pedido.",
      },
      {
        kind: "documentacao",
        title: "OWASP: gestão de sessão, prova de novo após risco",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a pergunta incômoda sobre cada tabela: por que isto ainda está aqui? Ele é bom em lembrar de cópias que você esqueceu. Prazo legal não se decide na conversa. Use-a para montar a planilha com as lacunas e leve as lacunas a quem responde pelo condomínio ou a um profissional.",
      prompt:
        "Vou escrever o mapa de exclusão de conta do meu produto. Você faz o papel da pessoa que pediu para sair e desconfia de tudo.\n\nTabelas com alguma ligação com a pessoa: [liste com as colunas]\nServiços de fora que recebem dado dela: [ex.: e-mail, arquivos, captura de erro]\nCópias de segurança: [de quanto em quanto tempo, por quanto tempo ficam]\nO que o condomínio diz que precisa guardar: [liste, com o motivo dado]\n\n1. Para cada tabela e serviço, pergunte: o que daqui ainda aponta para mim depois que eu sair? Espere a minha resposta antes de continuar.\n2. Classifique: REMOVER, DESLIGAR DA PESSOA ou GUARDAR. Em GUARDAR, exija motivo, prazo e quem consulta. Se eu não souber, escreva LACUNA.\n3. Mostre onde desligar da pessoa não basta, porque o resto da linha permite reconhecê-la num prédio pequeno.\n4. Diga a ordem de execução e o que acontece se a tarefa parar no meio e rodar de novo.\n5. Escreva a tela de confirmação em até 80 palavras, dizendo o que some, o que fica e até quando.\n\nNão afirme prazo de lei de memória: marque como LACUNA e diga em que norma eu devo procurar.",
    },
    challenge:
      "Construa a página “minha conta” com aparelhos, exportação e exclusão. Prove: derrubar o outro navegador vale no pedido seguinte; exportar e excluir são recusados com uma sessão antiga, sem prova nova, e também depois da ida e volta a um provedor simulado que já estava conectado ou que devolve outra pessoa; o arquivo exportado não traz dado de outro morador e exige a sessão da dona; rodar a remoção duas vezes dá o mesmo resultado; e restaurar uma cópia de ontem não ressuscita a conta excluída. Entregue o mapa tabela por tabela, com motivo e prazo, e as cinco provas.",
    mastery: [
      "Derruba um aparelho específico sem expor o número da sessão.",
      "Exige prova recente nas ações graves e explica o cenário do tablet esquecido.",
      "Entrega uma exportação que outra pessoa entende sem ajuda.",
      "Defende cada linha do mapa de exclusão com motivo e prazo.",
    ],
    selfCheck: [
      {
        question:
          "A pessoa tem uma sessão válida. Por que pedir a senha de novo para excluir a conta?",
        answer:
          "Porque a sessão prova que alguém entrou naquele aparelho em algum momento, não que a dona está ali agora. Um tablet na sala, um computador do salão ou um celular emprestado têm sessão válida. A prova recente custa alguns segundos uma vez na vida da conta, e separa um incômodo de uma perda que não volta.",
      },
      {
        question:
          "A pessoa só entra com Google. Ela foi ao provedor e voltou em um segundo, sem digitar nada. Vale como prova recente?",
        answer:
          "Não. O tablet esquecido faz o mesmo, porque o Google continua conectado nele, e ele não atende pedido para a pessoa se identificar de novo. O `auth_time` mostra a hora do último login lá, mas só vem se você o pedir e ligar nas configurações, o que exige aplicativo publicado e verificado (dezembro de 2026). Se ele for antigo, a pessoa sai do Google, entra lá de novo e volta, ou usa a chave de acesso, que por isso vale oferecer já na criação da conta, quando ainda não há o que proteger. Código por e-mail não resolve: no tablet, a caixa também pode estar aberta. Quem não tiver nenhum dos dois é atendido por gente.",
      },
      {
        question: "Trocar o nome por “morador do 45” nas reservas antigas resolve a exclusão?",
        answer:
          "Não. Num prédio pequeno, o número do apartamento identifica a pessoa tão bem quanto o nome, e a data confirma. Se a finalidade é medir o uso das máquinas, guarde máquina e horário e solte o apartamento. Se alguma linha precisa continuar ligada a ela, isso é guardar, e pede motivo e prazo.",
      },
    ],
  }),
];
