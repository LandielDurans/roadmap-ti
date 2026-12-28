import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_04: Topic[] = [
  defineTopic("fs-formulario-de-ponta-a-ponta", {
    summary:
      "Seguir uma gravação inteira: o formulário que envia mesmo sem JavaScript, a ação que confere quem pediu e o que veio, a transação que grava e o redirecionamento que evita o reenvio.",
    why: "A secadora parou no meio do ciclo e alguém abre um chamado pelo celular, no subsolo, com um traço de sinal. A página apareceu, mas o JavaScript ainda não chegou. Se o formulário depende dele, o botão não faz nada e a pessoa acha que avisou. Se a ação grava o chamado e falha antes de marcar a máquina como parada, o próximo morador perde a ficha. Gravar é a hora em que todas as camadas precisam concordar, e cada uma pode falhar sozinha.",
    subtopics: [
      {
        id: "fs-formulario-de-ponta-a-ponta--sem-javascript",
        text: 'Comece pelo que o navegador já sabe fazer: `<form method="post" action="/chamados">` envia sozinho todo campo que tem `name`; o JavaScript entra depois para melhorar a espera, e o teste é desligá-lo no DevTools e ainda conseguir gravar',
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--o-que-chega",
        text: 'O que chega é texto ou nada: caixa desmarcada não vai no envio (`get` devolve `null`), número em branco vai como `""`, e `Number("")` dá 0; por isso "não escolheu a máquina" vira máquina 0 se o esquema não exigir valor mínimo. Para várias marcações com o mesmo nome, use `getAll`',
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--ordem-da-acao",
        text: "A ordem dentro da ação não muda: quem pediu, se pode mexer nesta máquina, se o dado passa no esquema, gravação em transação, aviso de que a lista ficou velha e só então a resposta; conferir depois de gravar é descobrir tarde",
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--campo-escondido",
        text: 'Campo escondido também é digitável: `<input type="hidden" name="maquinaId">` e o argumento preso com `bind` chegam pela mão de quem enviou; aceite o id da máquina como pergunta e releia no banco o prédio, a situação e o dono, em vez de receber isso pronto da tela',
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--duas-tabelas",
        text: "Uma transação para a ação inteira: inserir em `chamado` e mudar a situação em `maquina` com a mesma conexão; se o segundo comando falhar, o chamado também não existe, e a tela pode dizer com honestidade que nada foi gravado",
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--recusa-do-banco",
        text: "Recusa do banco vira frase no campo: no `pg`, o erro traz `code` (`23503` quando a máquina não existe, `23505` quando algo único se repete, `23P01` quando o horário cruza) e `constraint`, o nome da regra; monte um mapa de nome da regra para campo e mande o que não estiver no mapa para o erro geral, com registro",
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--redirecionar-depois",
        text: "Gravar, redirecionar, mostrar: a resposta 303 manda o navegador buscar a página do chamado com `GET`, e recarregar passa a repetir a leitura, não o envio; no Next.js, `redirect()` funciona lançando um erro interno, então fica fora do `try`, e a invalidação vem antes dele",
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--uma-viagem",
        text: "O que volta numa viagem só: no Next.js, a resposta da ação traz o valor devolvido e também a página redesenhada quando você chama `updateTag`, `revalidatePath`, `refresh`, `redirect` ou `revalidateTag` com `{ expire: 0 }`, ou mexe num cookie; sem nada disso, volta só o valor e a lista na tela continua a antiga",
      },
      {
        id: "fs-formulario-de-ponta-a-ponta--seguir-a-gravacao",
        text: "Seguir uma gravação da tecla à linha: o corpo do pedido na aba de rede, uma linha no registro do servidor com o número do pedido, a linha no banco com a hora e a resposta 303; quando algo falha, a pergunta é em qual desses quatro pontos a história parou",
      },
    ],
    tools: [
      "Aba Network do DevTools, com a opção de manter o registro entre páginas",
      "Comando Disable JavaScript do DevTools",
      "PostgreSQL com `pg` e `BEGIN`, `COMMIT` e `ROLLBACK` à vista",
      "Zod, para o esquema do formulário",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: formulários com ações no servidor",
        url: "https://nextjs.org/docs/app/guides/forms",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: como as ações no servidor funcionam",
        url: "https://nextjs.org/docs/app/guides/server-actions",
        free: true,
        lang: "en",
        note: "Leia a parte sobre a resposta que traz dado e tela juntos.",
      },
      {
        kind: "documentacao",
        title: "React: o componente form",
        url: "https://react.dev/reference/react-dom/components/form",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: redirect",
        url: "https://nextjs.org/docs/app/api-reference/functions/redirect",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: código 303 See Other",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/303",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe os quatro pontos da gravação (pedido, registro, linha, resposta) antes de abrir o assistente. Use-o para procurar a etapa que falta na sua ação, não para escrever a ação inteira: a versão pronta costuma vir com a conferência de identidade num comentário e ninguém volta para preencher.",
      prompt:
        "Abaixo está uma ação de servidor que grava um formulário. Aja como a pessoa que vai receber a ligação quando ela falhar.\n\nO que a tela faz: [ex.: morador abre chamado de máquina quebrada]\nTabelas tocadas e regras do banco: [cole os CREATE TABLE]\nCódigo da ação:\n[cole o código, sem dado pessoal]\n\nPercorra a ação linha por linha e preencha uma tabela: etapa | linha onde acontece | o que a pessoa vê se falhar aqui | o que fica gravado se falhar aqui.\nEtapas obrigatórias: identidade, permissão sobre este registro, esquema, transação, tradução da recusa do banco, invalidação, redirecionamento.\n\nRegras:\n1. Etapa ausente é AUSENTE. Não suponha que outra camada resolve.\n2. Aponte todo valor que veio do formulário e foi usado sem ser relido no banco.\n3. Diga se `redirect` está dentro de um `try` que o engoliria.\n4. Não reescreva a ação inteira: proponha a menor mudança para cada linha AUSENTE.\n5. Termine com três envios que eu devo fazer com o JavaScript desligado e o resultado esperado de cada um.",
    },
    challenge:
      "Construa a tela de chamado de defeito da lavanderia: máquina, sintoma e uma caixa para dizer se a roupa ficou presa. A ação grava o chamado e marca a máquina como parada na mesma transação. Prove quatro coisas: envia com o JavaScript desligado; recarregar a página seguinte não cria outro chamado; um id de máquina inexistente, trocado no HTML pelo DevTools, volta como erro no campo; e um erro provocado no segundo comando não deixa chamado órfão. Entregue as quatro provas com a contagem de linhas antes e depois.",
    mastery: [
      "Envia o formulário sem JavaScript e mostra a linha gravada.",
      "Recita a ordem das conferências da ação e diz o que quebra se duas trocarem de lugar.",
      "Transforma o nome de uma regra do banco na mensagem do campo certo.",
      "Explica por que a página seguinte pode ser recarregada sem medo.",
    ],
    selfCheck: [
      {
        question:
          "O chamado foi gravado, mas a pessoa vê uma tela de erro. O `redirect` está dentro do `try`. O que houve?",
        answer:
          "No Next.js, `redirect()` interrompe a função lançando um erro especial. O `catch` da sua ação pegou esse erro como se fosse falha e devolveu a mensagem genérica, com o registro já confirmado no banco. A pessoa tenta de novo e cria outro. Guarde o resultado numa variável, saia do bloco e redirecione depois.",
      },
      {
        question: "Por que não basta esconder o campo `maquinaId` e conferir que ele é um número?",
        answer:
          "Porque o esquema confere a forma, não o direito. Qualquer pessoa troca o valor no DevTools ou monta o envio à mão, e 14 continua sendo um número válido, só que da máquina de outro prédio. O servidor busca a máquina 14, descobre a que prédio pertence e compara com o de quem pediu. O que veio da tela serve para achar o registro; o resto sai do banco.",
      },
      {
        question:
          "A ação grava e devolve `{ ok: true }`, mas a lista atrás do formulário não muda. O banco está certo. Onde procurar?",
        answer:
          "Na resposta. Se a ação não invalidou nada, não redirecionou e não mexeu em cookie, o framework devolve só o valor, sem redesenhar a página. A lista é a cópia de antes. Diga o que ficou velho com `updateTag` ou `revalidatePath`, ou peça só o redesenho da rota com `refresh` quando não há cache no meio.",
      },
    ],
  }),

  defineTopic("fs-erro-no-campo-certo", {
    summary:
      "Conferir no navegador para ajudar e no servidor para valer: um esquema dividido, erros que voltam com o campo, com o que foi digitado e com o foco no lugar certo.",
    why: "Uma moradora preenche seis campos para reservar as duas máquinas de sexta, envia e recebe “dados inválidos” sobre um formulário vazio. Ela não sabe qual campo errou nem o que tinha escrito. Do outro lado, o servidor sabia exatamente: o fim vinha antes do início. A informação existia e se perdeu na costura. Pior é o caso em que a tela aprova e o servidor recusa, porque a regra mudou ontem e a aba está aberta desde anteontem.",
    subtopics: [
      {
        id: "fs-erro-no-campo-certo--um-esquema-dois-lados",
        text: "Um arquivo de esquema importado pelas duas pontas: a tela roda para responder rápido, o servidor roda para decidir; mantenha esse arquivo sem import de banco nem de segredo, porque ele viaja para o navegador",
      },
      {
        id: "fs-erro-no-campo-certo--so-o-servidor-sabe",
        text: "O que só o servidor sabe: se o horário ainda está livre, quantas reservas o apartamento já fez na semana, se a máquina foi para conserto; essas recusas nascem depois do esquema e precisam voltar no mesmo formato, ou a tela terá dois jeitos de mostrar erro",
      },
      {
        id: "fs-erro-no-campo-certo--formato-da-volta",
        text: "Uma resposta só para toda recusa: `{ campos: { fim: [...] }, geral: [...], valores: {...} }`; no Zod 4, `z.flattenError(erro)` já separa `fieldErrors` de `formErrors`, e a recusa do banco entra na mesma gaveta. É o formato da fase 1 visto pelo formulário: `codigo` e `pedido` continuam, `campos` passa a aceitar mais de uma frase, e entram `geral` e `valores`",
      },
      {
        id: "fs-erro-no-campo-certo--devolver-o-digitado",
        text: "Devolver o que foi digitado: no React 19, os campos sem controle são limpos quando a ação termina, inclusive se ela devolveu um erro; mande os valores de volta no estado e use-os em `defaultValue` (na caixa de marcar, `defaultChecked`); na lista de escolha ele só define a opção inicial, então ponha também uma `key` que mude com o valor, como `key={valores.maquinaId}`, para o React montar o `select` de novo; e devolva o texto como a pessoa escreveu, e não a versão convertida",
      },
      {
        id: "fs-erro-no-campo-certo--regra-entre-campos",
        text: "Regra que olha dois campos: “fim depois do início” pertence a um deles, então diga qual com `path`; no Zod, essa regra nem roda se faltar um campo ou se o tipo estiver errado, e a pessoa descobre o segundo problema só na segunda tentativa: teste esse caso de propósito",
      },
      {
        id: "fs-erro-no-campo-certo--erro-do-todo",
        text: "Erro que não é de campo nenhum: limite semanal atingido, prédio em manutenção, sessão vencida; vai para o topo, com o que dá para fazer agora, e nunca pendurado no último campo só porque ele estava por perto",
      },
      {
        id: "fs-erro-no-campo-certo--foco-e-resumo",
        text: "Para onde a tela leva a pessoa: resumo no topo com a mesma frase do campo e um link até ele, foco movido para o resumo e a palavra “Erro” no começo do `title`; é o que orienta o sistema de design do governo britânico, e serve também a quem amplia a tela",
      },
      {
        id: "fs-erro-no-campo-certo--aba-antiga",
        text: "A regra mudou e a aba é velha: a tela antiga aceita reserva até 23h e o servidor já limita a 22h; quem manda é o servidor, e a recusa leva o código da regra e o valor novo, para a tela corrigir o limite sem pedir para a pessoa recarregar no escuro",
      },
      {
        id: "fs-erro-no-campo-certo--o-que-nao-volta",
        text: 'O que não volta preenchido: senha nunca é devolvida na resposta, e `input type="file"` não aceita valor vindo de script; se o arquivo já subiu, guarde a referência dele e mostre “foto anexada”, em vez de pedir o envio de novo por causa do número do apartamento',
      },
    ],
    tools: [
      "Zod 4: `safeParse`, `refine` com `path` e `z.flattenError`",
      "`useActionState`, do React",
      "Atributo `novalidate` no formulário, só para provar o caminho do servidor",
      "Teclado e leitor de tela do sistema, para conferir foco e resumo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: useActionState",
        url: "https://react.dev/reference/react/useActionState",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: resumo de erros",
        url: "https://design-system.service.gov.uk/components/error-summary/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C: avisos e erros em formulários",
        url: "https://www.w3.org/WAI/tutorials/forms/notifications/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Zod: formatar os erros",
        url: "https://zod.dev/error-formatting",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: conferência de formulário no navegador",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Form_validation",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente é bom em inventar envios tortos que você não pensaria. Peça a ele a lista de casos e o campo em que cada erro deveria aparecer, rode todos e compare. Não aceite uma segunda cópia da regra escrita à mão na tela: o ganho do tópico é ter um lugar só.",
      prompt:
        "Preciso achar buracos entre a conferência da tela e a do servidor.\n\nEsquema dividido:\n[cole o esquema Zod]\nRegras que só o servidor conhece: [ex.: horário livre, limite por semana, silêncio depois das 22h]\nFormato da recusa: { campos, geral, valores }\n\nMonte 14 envios em formato de FormData, cada um com um único motivo de existir. Inclua: campo ausente (não vazio, ausente), só espaços, número em branco, dois erros ao mesmo tempo, regra entre dois campos com um deles faltando, valor que a tela antiga aceitaria e a regra nova não, e um envio certo.\n\nPara cada envio, uma linha: o que mando | quem deve recusar (esquema, regra do servidor ou banco) | onde a mensagem aparece (campo ou topo) | quais valores precisam voltar preenchidos.\n\nNão escreva a implementação. No fim, marque os envios em que o meu esquema, do jeito que está, mostraria só metade dos problemas na primeira tentativa, e explique pela ordem em que as regras rodam.",
    },
    challenge:
      "Faça o formulário de reserva dupla (lavadora e secadora, dia, início e fim) com um arquivo de esquema só. Ligue `novalidate` e envie doze casos tortos, entre eles: fim antes do início com o apartamento em branco, horário já ocupado e limite de silêncio que mudou depois de a aba abrir. Em nenhum deles a pessoa pode perder o que digitou, fora o campo de arquivo. Entregue a tabela dos doze casos com o campo que acendeu, o que voltou preenchido e para onde foi o foco.",
    mastery: [
      "Mostra o mesmo formato de erro para recusa do esquema, da regra e do banco.",
      "Mantém o texto original no campo depois de uma recusa, inclusive sem JavaScript.",
      "Explica por que uma regra entre dois campos pode ficar calada na primeira tentativa.",
      "Faz uma aba antiga aprender o limite novo a partir da recusa.",
    ],
    selfCheck: [
      {
        question: "Se o servidor sempre confere, por que manter a conferência na tela?",
        answer:
          "Pela viagem que ela poupa. Quem esqueceu o apartamento descobre na hora, sem esperar a rede do subsolo. Mas isso é conforto, não proteção: o envio pode sair de uma aba antiga, de um navegador sem JavaScript ou de um programa. Se um dia você precisar escolher só uma, fica a do servidor.",
      },
      {
        question:
          "Você converteu `maquinaId` para número e devolveu o valor convertido depois do erro. Onde isso incomoda?",
        answer:
          "Em quem deixou em branco ou digitou “2a”. O branco volta como 0, um valor que a pessoa não escreveu, e o “2a” pode voltar como nada. Guarde a entrada crua para repor nos campos e use a convertida só depois que o esquema aprovou. A tela precisa mostrar o erro da pessoa, não o do conversor.",
      },
      {
        question:
          "Um colega quer resolver a aba antiga recarregando a página em toda recusa. O que se perde?",
        answer:
          "Tudo o que foi digitado, e a chance de explicar. A recusa pode dizer “o silêncio agora começa às 22h” e corrigir o limite do campo, mantendo o resto. Recarregar só faz sentido quando a própria ação deixou de existir naquela versão do servidor, e mesmo aí o rascunho precisa sobreviver.",
      },
    ],
  }),

  defineTopic("fs-clique-duplo", {
    summary:
      "Garantir que uma intenção deixe um registro só, mesmo com clique duplo, aba duplicada ou reenvio depois da queda: a chave nasce na tela, o banco segura a repetição e a resposta guardada volta igual.",
    why: "O morador compra uma ficha extra de secagem. O celular fica parado, ele toca de novo, e de novo. Foram três fichas ou uma? Para o servidor, os três pedidos são idênticos e todos válidos. Dessa vez não existe horário que se cruza para o banco recusar: comprar duas fichas é permitido. Só quem estava na tela sabe se foi uma vontade ou três, e essa informação precisa viajar junto do pedido.",
    subtopics: [
      {
        id: "fs-clique-duplo--botao-ajuda-nao-garante",
        text: "Botão travado durante o envio evita o dedo nervoso e mais nada: não alcança a aba duplicada, o voltar do navegador, o reenvio automático nem o pedido que chegou, foi gravado e perdeu a resposta no caminho",
      },
      {
        id: "fs-clique-duplo--unicidade-natural",
        text: "Pergunte primeiro se o próprio dado já é único: uma vaga por apartamento na fila de espera se resolve com `UNIQUE`, sem chave nenhuma; a chave da intenção entra quando dois registros iguais são legítimos, como duas fichas no mesmo dia",
      },
      {
        id: "fs-clique-duplo--quando-a-chave-nasce",
        text: "A chave nasce quando a tela abre, não quando o botão é clicado: gerada no clique, cada toque ganha uma chave nova e a proteção some; o servidor entrega um `crypto.randomUUID()` num campo escondido, o que funciona sem JavaScript, e uma compra nova pede uma tela nova",
      },
      {
        id: "fs-clique-duplo--restricao-decide",
        text: "Quem decide é a restrição, não a consulta: “procurar a chave e, se não achar, gravar” deixa passar envios simultâneos; `INSERT ... ON CONFLICT (chave) DO NOTHING` faz um só vencer, e os outros esperam a transação dele terminar para saber o resultado",
      },
      {
        id: "fs-clique-duplo--mesma-transacao",
        text: "Chave, registro e resposta na mesma transação: se a compra falhar e desfizer, a chave some junto, e tentar de novo é seguro; gravar a chave antes, em transação separada, cria a intenção que nunca aconteceu e nunca mais pode acontecer",
      },
      {
        id: "fs-clique-duplo--devolver-a-mesma-resposta",
        text: "Guarde o código e o corpo da primeira resposta e devolva os mesmos na repetição: quem perdeu a resposta quer saber qual ficha comprou, e um “já processado” sem o número deixa a pessoa tão perdida quanto antes",
      },
      {
        id: "fs-clique-duplo--chave-com-outro-dado",
        text: "Mesma chave com outro conteúdo é engano, não repetição: guarde um resumo (hash) do que foi pedido e responda 422 se não bater; confira também o dono da chave, porque devolver a resposta guardada a quem só copiou o número entrega a compra de outra pessoa",
      },
      {
        id: "fs-clique-duplo--prazo-e-prova",
        text: "Dê prazo e prove: apague chaves velhas com uma tarefa, sabendo que depois do prazo o reenvio volta a gravar (a API v1 da Stripe guarda por pelo menos 24 horas); a prova é disparar vinte envios com `Promise.all` e contar uma linha e vinte respostas com o mesmo id",
      },
    ],
    tools: [
      "`crypto.randomUUID()`, no Node e no navegador (em HTTPS ou localhost)",
      "`INSERT ... ON CONFLICT` no PostgreSQL",
      "Roteiro em Node com `Promise.all`, para disparar os envios juntos",
      "Perfil de rede lenta do DevTools, para perder a resposta de propósito",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Stripe: pedidos que podem ser repetidos",
        url: "https://docs.stripe.com/api/idempotent_requests",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: INSERT e a cláusula ON CONFLICT",
        url: "https://www.postgresql.org/docs/current/sql-insert.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "IETF: rascunho do cabeçalho Idempotency-Key",
        url: "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/",
        free: true,
        lang: "en",
        note: "Ainda é rascunho: use para entender as situações, e confira se virou RFC antes de citar como norma.",
      },
      {
        kind: "documentacao",
        title: "MDN: crypto.randomUUID",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para atacar a sua proteção, não para elogiá-la. Dê a ele o SQL e a ordem dos comandos e cobre a sequência exata de dois pedidos que quebraria tudo. Depois rode a sequência: corrida entre pedidos se prova com contagem de linhas, nunca com leitura.",
      prompt:
        "Tenho uma tabela de chaves para que uma compra de ficha não se repita. Quero que você tente furá-la.\n\nTabelas: [cole os CREATE TABLE]\nPasso a passo da ação, com os comandos SQL na ordem e onde a transação começa e termina:\n[cole]\nOnde a chave é gerada: [na abertura da tela / no clique / no servidor]\n\nEscreva até seis sequências de dois ou três pedidos, em linha do tempo (t1, t2, t3), que terminem em: duas fichas, nenhuma ficha com a chave queimada, resposta de outra pessoa ou resposta diferente para a mesma intenção.\nPara cada uma: o estado das tabelas em cada instante, a linha do meu passo a passo que permitiu e o menor conserto.\n\nSe uma sequência não for possível com essas restrições, diga IMPOSSÍVEL e qual restrição impede: isso também me ajuda.\nPor último, escreva o roteiro em Node que dispara vinte envios iguais com Promise.all e imprime quantas linhas existem e quantos ids diferentes voltaram.",
    },
    challenge:
      "Monte a compra de ficha extra com chave criada na abertura da tela. Escreva três versões: sem proteção, com busca antes da gravação e com `ON CONFLICT`. Dispare vinte envios juntos contra cada uma e anote as linhas criadas. Depois ataque a versão final: mesma chave com quantidade diferente, chave de outro apartamento, erro provocado no meio seguido de nova tentativa, e resposta perdida com a rede cortada. Entregue a tabela com as linhas e os códigos de resposta de cada ataque.",
    mastery: [
      "Prova com contagem que vinte envios iguais deixam uma ficha e vinte respostas iguais.",
      "Explica o que muda se a chave nascer no clique em vez de na abertura da tela.",
      "Distingue o caso em que uma restrição do próprio dado dispensa a chave.",
      "Recusa a chave repetida com outro conteúdo ou de outro dono.",
    ],
    selfCheck: [
      {
        question: "Por que procurar a chave antes de gravar não resolve, se a busca é instantânea?",
        answer:
          "Porque entre a busca e a gravação cabe outra busca. Vinte pedidos juntos perguntam “existe?”, os vinte ouvem “não” e os vinte gravam. Medimos isso no PostgreSQL 19 com dez conexões: saíram vinte linhas. Com a coluna única e `ON CONFLICT DO NOTHING`, a pergunta e a gravação viram um passo só, e sobrou uma linha.",
      },
      {
        question:
          "A gravação foi recusada porque o apartamento não tinha saldo. A chave deve ficar guardada?",
        answer:
          "Depende do que você quer que aconteça na próxima tentativa. Se a recusa desfaz a transação, a chave some, e a pessoa coloca saldo e tenta de novo na mesma tela: costuma ser o melhor aqui. Guardar a recusa faz sentido quando repetir o pedido precisa dar sempre a mesma resposta, e aí a tela tem de gerar chave nova depois de cada recusa.",
      },
    ],
  }),

  defineTopic("fs-duas-pessoas-editando", {
    summary:
      "Impedir que a última gravação apague a anterior sem aviso: um número de versão que sai na leitura, volta na gravação e transforma o conflito em recusa que a tela sabe explicar.",
    why: "A síndica abre as regras da lavanderia às 9h e começa a reescrever o parágrafo do sabão. O zelador abre a mesma tela às 9h05, corrige o telefone da assistência e salva. Às 9h20 ela salva o texto dela, montado sobre a versão das 9h, e o telefone volta a ser o errado. Ninguém recebeu erro. Os dois viram “salvo”. Daqui a um mês, com a máquina vazando, alguém liga para o número antigo.",
    subtopics: [
      {
        id: "fs-duas-pessoas-editando--gravacao-que-apaga",
        text: "Reconheça o formato do estrago: leitura, tempo parado na tela e gravação do registro inteiro; a transação não ajuda, porque cada gravação, sozinha, está correta, e a leitura aconteceu vinte minutos antes, em outro pedido",
      },
      {
        id: "fs-duas-pessoas-editando--numero-de-versao",
        text: "Um inteiro resolve: a coluna `versao` vai com o dado para a tela, fica num campo escondido e volta no envio; conta que só sobe é melhor que data de alteração, que pode empatar ou perder casas decimais na ida ao JavaScript",
      },
      {
        id: "fs-duas-pessoas-editando--update-condicional",
        text: "`UPDATE regra SET texto = $1, versao = versao + 1 WHERE id = $2 AND versao = $3`: se nenhuma linha mudou, alguém passou na frente; a condição mora dentro do comando, porque ler a versão e comparar no código reabre a corrida",
      },
      {
        id: "fs-duas-pessoas-editando--zero-linhas",
        text: "Zero linhas tem dois significados: a versão mudou ou o registro foi apagado; leia de novo na mesma transação para saber qual foi, porque “alguém editou antes” e “isto não existe mais” pedem telas diferentes",
      },
      {
        id: "fs-duas-pessoas-editando--if-match",
        text: 'Em rota HTTP, o protocolo já tem as palavras: a leitura devolve `ETag: "7"`, a gravação manda `If-Match: "7"` e o servidor responde 412 se a versão andou; 428 serve para recusar quem não mandou condição nenhuma, e etiqueta fraca (`W/`) nunca casa em `If-Match`',
      },
      {
        id: "fs-duas-pessoas-editando--tela-do-conflito",
        text: "A recusa mostra três textos: o que você leu, o que o outro gravou e o que você escreveu; ofereça ficar com o seu, ficar com o dele ou juntar, e mande a versão nova na próxima tentativa, senão a pessoa é recusada para sempre",
      },
      {
        id: "fs-duas-pessoas-editando--so-o-que-mudou",
        text: "Envie só o campo alterado: telefone e texto do sabão deixam de brigar, porque cada gravação toca uma coluna; mantenha a versão quando os campos dependem um do outro, como início e fim do silêncio, em que duas mudanças certas dão um resultado errado",
      },
      {
        id: "fs-duas-pessoas-editando--reservar-a-edicao",
        text: "Travar para uma pessoa por vez custa caro: exige dono, prazo, renovação e um jeito de tomar a vez de quem fechou o notebook; guarde para edição longa e difícil de juntar, e nunca segure uma transação aberta enquanto alguém digita",
      },
    ],
    tools: [
      "Duas janelas do navegador, uma delas anônima, lado a lado",
      "`UPDATE ... WHERE versao` com `rowCount` no `pg`",
      "Cabeçalhos `ETag` e `If-Match`",
      "Biblioteca de comparação de textos, só para destacar a diferença na tela",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: If-Match",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: pedidos condicionais",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 9110: semântica do HTTP",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
        note: "Seção 13: pedidos condicionais.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: UPDATE",
        url: "https://www.postgresql.org/docs/current/sql-update.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva os dois personagens e o relógio, e peça que o assistente narre o que cada um vê. Conflito fica claro em história e some em código. Só depois peça a revisão do `UPDATE`. Se ele sugerir comparar datas ou ler antes de gravar, faça-o montar a corrida que quebra a própria sugestão.",
      prompt:
        "Duas pessoas editam o mesmo registro. Quero ver o conflito acontecer no papel antes de testar.\n\nRegistro e campos: [ex.: regras da lavanderia: texto, telefone, início e fim do silêncio]\nPessoa A: abre às [hora], muda [campo], salva às [hora]\nPessoa B: abre às [hora], muda [campo], salva às [hora]\nMeu comando de gravação hoje: [cole o UPDATE]\n\nNarre em ordem de relógio, com três colunas: tela da A, tela da B, linha no banco. Marque o instante em que algo se perde sem aviso.\n\nEm seguida:\n1. Diga quais pares de campos podem ser gravados separados sem dano e quais dependem um do outro. Justifique com um exemplo de resultado absurdo.\n2. Repita a narração com número de versão e mostre o que cada tela recebe.\n3. Escreva o texto da tela de conflito em até 60 palavras, sem a palavra “versão” e sem culpar ninguém.\n4. Aponte uma situação deste registro em que nem a versão basta.",
    },
    challenge:
      "Faça a tela de regras da lavanderia com texto, telefone da assistência e horário de silêncio. Primeiro, reproduza a perda com duas janelas e guarde as capturas. Depois acrescente a versão e a tela de conflito com os três textos. Prove com um roteiro que dispara duas gravações simultâneas sobre a mesma versão: uma passa e a outra recebe a recusa. Entregue a perda antes, a recusa depois e a lista dos campos que você decidiu gravar separados, com o motivo.",
    mastery: [
      "Reproduz a gravação perdida com duas janelas e aponta o instante da perda.",
      "Escreve a gravação condicional e interpreta zero linhas alteradas.",
      "Desenha a recusa que preserva o texto de quem perdeu a corrida.",
      "Decide campo por campo o que pode ser gravado separado.",
    ],
    selfCheck: [
      {
        question:
          "A gravação já está dentro de uma transação. Por que o telefone corrigido sumiu mesmo assim?",
        answer:
          "Porque a transação protege o que acontece entre `BEGIN` e `COMMIT`, e a leitura da síndica foi em outro pedido, vinte minutos antes. O banco viu duas gravações completas, uma depois da outra, sem nada de errado. A ligação entre a leitura antiga e a gravação nova só existe se você a carregar junto, e é isso que o número de versão faz.",
      },
      {
        question:
          "Depois da recusa, a pessoa clica em “ficar com o meu” e é recusada de novo. O que faltou?",
        answer:
          "A tela reenviou a versão antiga. Ao mostrar o conflito, ela precisa guardar a versão que acabou de receber, porque a pessoa agora decidiu olhando para aquele texto. Se ainda assim houver outra recusa, é porque uma terceira gravação passou no meio, e mostrar de novo é o certo: ela não viu essa mudança.",
      },
      {
        question: "Gravar só o campo alterado dispensa a versão?",
        answer:
          "Dispensa quando os campos são independentes, como telefone e texto do sabão. Não dispensa quando o sentido está no par: uma pessoa muda o começo do silêncio para as 23h, a outra muda o fim para as 22h30, e o resultado é um silêncio que termina antes de começar. Aí vale a versão, ou uma regra `CHECK` que segure o absurdo.",
      },
    ],
  }),

  defineTopic("fs-mostrar-antes-de-confirmar", {
    summary:
      "Decidir quais ações podem aparecer prontas antes da resposta do servidor, marcar o que ainda é provisório e desfazer com explicação quando a gravação não acontece.",
    why: "Tocar em “roupa retirada” e esperar dois segundos para a máquina ficar verde irrita. Adiantar a tela resolve, e a mesma ideia aplicada à última vaga de sábado faz estrago: a pessoa vê “reservado”, guarda o celular e desce com o cesto, enquanto o servidor respondia que outro apartamento chegou antes. Adiantar é uma promessa. A questão deste tópico é quais promessas o seu banco costuma cumprir.",
    subtopics: [
      {
        id: "fs-mostrar-antes-de-confirmar--o-que-pode",
        text: "Três perguntas antes de adiantar: o servidor quase nunca recusa isto? Se recusar, a pessoa ainda está olhando? Desfazer é inofensivo? “Roupa retirada” passa nas três; reserva da última vaga, pagamento e convite enviado, não",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--disputa-nao-se-adianta",
        text: "Disputa não se adianta: quando duas pessoas querem a mesma vaga, só a restrição do banco sabe quem ganhou, e nenhuma tela pode saber antes; mostre “tentando reservar” e responda rápido, em vez de mostrar “reservado” e retirar",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--cara-de-provisorio",
        text: "O item provisório tem cara de provisório: texto “enviando”, sem as ações que dependem do id definitivo; compartilhar ou cancelar uma linha que o banco ainda não conhece gera um segundo erro, mais estranho que o primeiro",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--trocar-pelo-gravado",
        text: "Troque pelo que o servidor gravou, não pelo que você imaginou: hora, ordem na fila e nome arrumado vêm da resposta; case o provisório com o definitivo pela chave da intenção, e não pelo texto, senão a lista mostra os dois por um instante",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--voltar-com-motivo",
        text: "Voltar atrás com motivo: se o item só desaparece, a pessoa acha que foi impressão; devolva o conteúdo ao formulário, diga o que aconteceu perto de onde ela tocou e ofereça tentar de novo com a mesma chave",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--duas-ao-mesmo-tempo",
        text: "Duas ações no ar: guardar “como estava antes” e restaurar na falha apaga a segunda ação, que deu certo; desfaça só a mudança que falhou, sobre o estado atual, ou busque a lista de novo quando a última pendente terminar",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--busca-que-atropela",
        text: "A nova busca que atropela: uma leitura que saiu antes da gravação pode chegar depois e pôr o valor antigo na tela por um segundo; bibliotecas de busca pedem para cancelar as leituras em andamento antes de adiantar, e o servidor pode mandar a versão para a tela descartar a mais velha",
      },
      {
        id: "fs-mostrar-antes-de-confirmar--quem-nao-ve",
        text: "Quem ouve a tela recebe o quê? Anuncie o resultado confirmado e a volta atrás numa região de status que já existia na página; anunciar também o provisório faz o leitor dizer “retirada” e, logo depois, “não foi possível”, sem ligação entre as duas frases",
      },
    ],
    tools: [
      "`useOptimistic`, do React, ou a atualização otimista do TanStack Query",
      "Atraso e falha simulados no servidor, ligados por variável de ambiente",
      "Perfil de rede lenta do DevTools",
      "Leitor de tela do sistema",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: useOptimistic",
        url: "https://react.dev/reference/react/useOptimistic",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TanStack Query: atualização otimista",
        url: "https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: regiões que anunciam mudança",
        url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes do código, classifique as ações do seu produto numa folha: adiantar, mostrar espera ou bloquear a tela. Peça ao assistente que discorde da sua lista com um caso concreto por item. A mecânica ele escreve bem; a decisão de prometer algo que o banco pode negar é sua.",
      prompt:
        "Classifique estas ações do meu produto e tente mudar a minha opinião.\n\nProduto: lavanderia de um prédio, [quantas] máquinas, [quantos] apartamentos.\nAções e a minha escolha inicial (ADIANTAR, ESPERAR ou CONFIRMAR ANTES):\n[ex.: marcar roupa retirada: ADIANTAR]\n[ex.: reservar a última vaga: ADIANTAR]\n[ex.: trocar o apelido do apartamento: ESPERAR]\n\nPara cada ação responda numa linha: motivo real pelo qual o servidor recusaria | o que a pessoa faz nos dez segundos seguintes ao toque | dano se a tela voltar atrás | veredito, igual ao meu ou não.\n\nOnde discordar, conte a cena do estrago com horário e personagem, em até três frases. Se não conseguir contar uma cena plausível, aceite a minha escolha.\n\nPara as que ficarem em ADIANTAR, escreva a frase da volta atrás. Ela precisa dizer o que não aconteceu e o que a pessoa pode fazer, sem “ops” e sem código de erro.",
    },
    challenge:
      "Na lista de máquinas, adiante “roupa retirada” e “entrar na fila de espera”. Faça o servidor atrasar três segundos e recusar uma em cada quatro ações. Marque duas máquinas em seguida e force a recusa da primeira: a segunda precisa continuar marcada. Recarregue uma leitura antiga por cima da gravação e mostre que a tela não pisca para trás. Entregue um vídeo curto ou capturas de quatro momentos, a tabela de ações classificadas e o que o leitor de tela falou na falha.",
    mastery: [
      "Classifica ações e recusa adiantar as que dependem de disputa ou dinheiro.",
      "Desfaz uma ação que falhou sem apagar outra que deu certo.",
      "Substitui o item provisório pelo gravado sem duplicar a linha.",
      "Escreve a volta atrás com motivo e próximo passo.",
    ],
    selfCheck: [
      {
        question:
          "Reservar a última vaga quase sempre dá certo nos seus testes. Por que não adiantar?",
        answer:
          "Porque a recusa se concentra na hora em que mais importa: sábado de manhã, com várias pessoas de olho no mesmo horário. A taxa média engana. E o custo de voltar atrás é alto, já que a pessoa pode ter saído da tela e descido com a roupa. Aqui vale uma espera curta e honesta.",
      },
      {
        question:
          "Você guardou a lista inteira antes de adiantar e restaura essa cópia na falha. Onde isso quebra?",
        answer:
          "Com duas ações no ar. A primeira guarda a lista sem nada marcado, a segunda marca outra máquina e dá certo. Quando a primeira falha, a cópia antiga volta e apaga da tela a segunda, que está gravada. A pessoa marca de novo sem precisar. Reverta só o item que falhou ou peça a lista atual ao servidor quando nada mais estiver pendente.",
      },
    ],
  }),

  defineTopic("fs-apagar-arquivar-desfazer", {
    summary:
      "Separar três decisões que cabem no mesmo botão: remover de vez, tirar de vista e guardar a história. Mais o que acontece com o que apontava para o registro e como oferecer volta.",
    why: "A secadora velha foi embora. O síndico toca em “apagar” e o banco recusa, porque há oitocentas reservas apontando para ela. Alguém então liga a exclusão em cascata, tudo funciona, e o relatório de uso do ano some junto. Ou alguém cria uma coluna de apagado e esquece dela na tela de reserva, onde a máquina fantasma continua aparecendo. “Apagar” é uma palavra na tela e quatro ou cinco escolhas no banco.",
    subtopics: [
      {
        id: "fs-apagar-arquivar-desfazer--tres-decisoes",
        text: "Pergunte o que a pessoa quer dizer: errei e quero que nunca tenha existido (remover); não uso mais, mas aconteceu (arquivar); mudei de ideia (cancelar, que é uma situação do registro e não um sumiço); o texto do botão deve dizer qual das três é",
      },
      {
        id: "fs-apagar-arquivar-desfazer--marca-de-apagado",
        text: "A marca guarda quando e quem: `apagado_em` e `apagado_por` dizem mais que um verdadeiro ou falso e permitem limpar por idade; deixe `NULL` significar “ativo”, e escreva numa linha do README quem pode ver os marcados",
      },
      {
        id: "fs-apagar-arquivar-desfazer--consulta-que-esquece",
        text: "A consulta que esquece da marca é o defeito desta escolha: aparece na busca, na contagem, no relatório e na regra de limite por apartamento; concentre a leitura numa função ou numa visão `maquina_ativa` e escreva um teste que grava um item apagado e procura por ele em cada tela",
      },
      {
        id: "fs-apagar-arquivar-desfazer--unico-e-apagado",
        text: "Regra única e linha apagada brigam: o nome “Secadora 1” continua ocupado pela máquina que saiu; um índice único parcial, com `WHERE apagado_em IS NULL`, libera o nome, e em troca restaurar pode ser recusado se outro já o pegou",
      },
      {
        id: "fs-apagar-arquivar-desfazer--quem-aponta",
        text: "Decida para cada ligação: `ON DELETE RESTRICT` segura a máquina com reservas, `CASCADE` serve à parte que não existe sem o todo, como a foto do chamado, e `SET NULL` solta o vínculo; a chave estrangeira não enxerga a marca de apagado, então reserva nova para máquina arquivada quem recusa é você",
      },
      {
        id: "fs-apagar-arquivar-desfazer--desfazer-com-prazo",
        text: "Desfazer no lugar de “tem certeza?”: a confirmação vira reflexo e a pessoa aceita sem ler; grave a marca na hora, mostre “cancelada, desfazer” e aceite a volta só dentro do prazo, conferido no servidor, pois o relógio da tela é da pessoa",
      },
      {
        id: "fs-apagar-arquivar-desfazer--volta-que-nao-cabe",
        text: "A volta pode não caber mais: ao cancelar a reserva das 8h, o horário ficou livre e o 31 já o pegou; desfazer é uma gravação nova, que passa pela mesma regra de cruzamento e pode ser recusada, então a tela precisa ter a frase para isso",
      },
      {
        id: "fs-apagar-arquivar-desfazer--limpeza-por-prazo",
        text: "Marcado não é guardado para sempre: uma tarefa remove de verdade depois do prazo; a LGPD manda eliminar o dado pessoal quando o tratamento termina, com exceções listadas no artigo 16, e esconder na tela não é eliminar",
      },
    ],
    tools: [
      "`ON DELETE` e índice único parcial no PostgreSQL",
      "Visão (`CREATE VIEW`) para a leitura dos ativos",
      "Mensagem temporária na tela com botão de desfazer alcançável por teclado",
      "Tarefa de limpeza que primeiro só conta o que apagaria",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições e o que fazer ao apagar",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: índices parciais",
        url: "https://www.postgresql.org/docs/current/indexes-partial.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "Câmara dos Deputados: Lei 13.709/2018 (LGPD), texto atualizado",
        url: "https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html",
        free: true,
        lang: "pt-BR",
        note: "Artigos 15 e 16: fim do tratamento e o que pode ser conservado.",
      },
      {
        kind: "documentacao",
        title: "GOV.UK: conferir as respostas antes de enviar",
        url: "https://design-system.service.gov.uk/patterns/check-answers/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como leitor de esquema: ele acha rápido todas as tabelas que apontam para a que você quer apagar. O que cada ligação deve fazer é regra do prédio, e quem responde é você. Peça também as consultas que vão esquecer da marca, e confira a lista procurando no código.",
      prompt:
        "Vou acrescentar um botão de remover à tela de [ex.: máquinas] e quero decidir antes de programar.\n\nEsquema atual:\n[cole os CREATE TABLE envolvidos]\nQuem usa a informação depois de removida: [ex.: relatório anual, cobrança, ninguém]\nDado pessoal envolvido: [quais colunas]\n\nEtapa 1, só perguntas: faça até cinco perguntas sobre o que a pessoa quer dizer com remover aqui. Pare e espere.\n\nEtapa 2, depois das respostas:\na) Tabela com uma linha por chave estrangeira que chega neste registro: de onde vem | bloquear, levar junto, soltar ou manter | consequência visível para um morador.\nb) Lista de consultas e regras de unicidade que passam a errar se existir uma marca de apagado.\nc) O que acontece se alguém restaurar o registro uma semana depois: quais regras podem recusar?\nd) Três frases para o botão e para a mensagem com desfazer, sem usar “excluir” quando o dado continua guardado.\n\nNão afirme prazo legal de guarda: diga onde eu devo confirmar.",
    },
    challenge:
      "Implemente três botões na lavanderia: retirar máquina de uso (arquivar), apagar aviso criado por engano (remover) e cancelar reserva com desfazer em dez segundos. Prove que a máquina arquivada não aparece em nenhuma tela de escolha, mas continua no relatório; que outra pode usar o mesmo nome; que desfazer no décimo primeiro segundo é recusado pelo servidor, mesmo com a tela adulterada; e que desfazer é recusado quando o horário já foi tomado. Entregue a tabela de decisões por ligação e as quatro provas.",
    mastery: [
      "Distingue remover, arquivar e cancelar e escolhe o texto de cada botão.",
      "Escolhe o comportamento de cada chave estrangeira e explica o efeito para o morador.",
      "Escreve o teste que pega a consulta que esqueceu da marca.",
      "Trata a volta recusada porque o lugar foi ocupado.",
    ],
    selfCheck: [
      {
        question: "Por que não marcar tudo como apagado e nunca remover nada, por garantia?",
        answer:
          "Porque a garantia cobra juros. Toda consulta nova precisa lembrar da marca, as regras de unicidade precisam de exceção e o dado pessoal fica guardado sem finalidade, o que a LGPD não aceita. A marca é boa quando existe um prazo para voltar atrás ou uma história para contar. Para o aviso digitado errado há um minuto, remover é o honesto.",
      },
      {
        question:
          "Você arquivou a máquina 3 e mesmo assim entrou uma reserva nova para ela. A chave estrangeira não deveria impedir?",
        answer:
          "Não. A chave estrangeira confere se a linha existe, e ela existe. A marca de arquivada é uma coluna como outra qualquer. A ação de reservar precisa ler a situação da máquina na mesma transação, travando a linha com `FOR SHARE` ou `FOR UPDATE` para que ninguém a arquive entre a leitura e a gravação.",
      },
      {
        question: "A tela esconde o botão de desfazer depois de dez segundos. Falta alguma coisa?",
        answer:
          "Falta o servidor concordar. Esconder o botão não impede o pedido: a aba pode estar parada, o relógio adiantado ou o envio montado à mão. O comando de desfazer leva a condição de prazo e de dono dentro dele, e zero linhas alteradas vira a resposta “o prazo terminou”.",
      },
    ],
  }),

  defineTopic("fs-rascunho-e-etapas", {
    summary:
      "Dividir um pedido longo em etapas com endereço próprio, guardar o andamento no servidor, conferir a parte e o todo e limpar o que ficou parado.",
    why: "O morador novo do 52 precisa cadastrar a mudança: dados do apartamento, quem lava, se quer horário fixo, quais dias, aceite das regras. Na quarta tela o caminhão chega e ele fecha o notebook. À noite, pelo celular, está tudo em branco. Guardar no navegador resolve metade, porque o celular é outro aparelho. Guardar no servidor resolve o resto e abre perguntas novas: por quanto tempo, quem vê e o que vale quando ele muda uma resposta lá do começo.",
    subtopics: [
      {
        id: "fs-rascunho-e-etapas--etapa-com-endereco",
        text: "Cada etapa tem endereço, como `/mudanca/{id}/dias`: o voltar do navegador funciona, o link retoma no ponto certo e uma etapa quebrada não derruba as outras; como o endereço abre dado pessoal, o servidor confere em cada etapa de quem é o rascunho; com tudo numa tela só, em estado do React, qualquer recarregamento volta ao começo",
      },
      {
        id: "fs-rascunho-e-etapas--onde-guardar",
        text: "Três lugares, três alcances: `sessionStorage` dura a aba, `localStorage` dura o navegador e fica à vista de quem usar o mesmo computador, e a linha no servidor acompanha a pessoa em outro aparelho; o do prédio, no salão, pede servidor e nada local",
      },
      {
        id: "fs-rascunho-e-etapas--rascunho-separado",
        text: "Rascunho mora em tabela própria, com as respostas em `jsonb`, a etapa e a data: a tabela definitiva mantém seus campos obrigatórios, e nenhuma lista, contagem ou limite precisa lembrar de excluir pedido pela metade",
      },
      {
        id: "fs-rascunho-e-etapas--parte-e-todo",
        text: "Duas conferências: ao sair da etapa, o esquema daquela parte; ao enviar, o esquema do todo, sobre o que está gravado; quem abre o endereço da última etapa sem passar pelas outras tem de ser mandado para a primeira pendente",
      },
      {
        id: "fs-rascunho-e-etapas--resposta-velha",
        text: "Resposta que ficou velha: a pessoa marcou horário fixo, escolheu quartas e depois voltou e trocou para reserva avulsa; não apague as quartas na hora, mas descarte-as no envio, com um esquema por tipo (`z.discriminatedUnion`), para que não virem dado que ninguém pediu",
      },
      {
        id: "fs-rascunho-e-etapas--revisar-antes",
        text: "Página de revisão com cada resposta e um link de alterar que leva à etapa e traz de volta à revisão, sem refazer o caminho; o que ela mostra vem do servidor, e o botão final envia só o id do rascunho, não uma segunda cópia das respostas",
      },
      {
        id: "fs-rascunho-e-etapas--salvar-sem-atropelar",
        text: "Salvar sozinho pede cuidado: espere uma pausa na digitação, mostre “salvo às 14h32” com a hora do servidor e leve a versão junto, porque o celular e o notebook podem estar abertos no mesmo rascunho",
      },
      {
        id: "fs-rascunho-e-etapas--prazo-e-dado-parado",
        text: "Rascunho é dado pessoal parado: guarde só o que a etapa já pediu, diga na tela até quando fica, apague por prazo e apague também ao concluir: na mesma transação, `DELETE FROM rascunho WHERE id = $1 AND morador_id = $2 RETURNING respostas` vem primeiro, e o pedido nasce com `rascunho_id` único; quem chega depois não acha o rascunho, procura o pedido por `rascunho_id` e dono e devolve o que já existe",
      },
    ],
    tools: [
      "Coluna `jsonb` no PostgreSQL para as respostas parciais",
      "`z.discriminatedUnion` do Zod para os caminhos que se dividem",
      "Dois aparelhos, ou duas janelas com perfis diferentes",
      "Tarefa de limpeza por data",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GOV.UK: conferir as respostas",
        url: "https://design-system.service.gov.uk/patterns/check-answers/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: localStorage",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: formulários com ações no servidor",
        url: "https://nextjs.org/docs/app/guides/forms",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tipos JSON",
        url: "https://www.postgresql.org/docs/current/datatype-json.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente o mapa dos caminhos, não as telas. Um fluxo de cinco etapas com duas bifurcações tem combinações que ninguém testa à mão, e listar é o que ele faz bem. Depois escolha você os caminhos que valem um teste e jogue fora a etapa que só existe porque o formulário antigo tinha.",
      prompt:
        "Ajude-me a mapear um pedido em etapas antes de eu desenhar as telas.\n\nO pedido: [ex.: cadastro de mudança no prédio]\nPerguntas, na ordem de hoje: [liste]\nRespostas que mudam o caminho: [ex.: horário fixo ou avulso]\nO que é dado pessoal: [liste]\n\n1. Conteste cada pergunta: quem usa a resposta e o que acontece sem ela? Sugira cortes antes de sugerir etapas.\n2. Desenhe os caminhos em texto, como `apartamento > quem lava > (fixo > dias) ou (avulso) > revisão`. Diga quantos caminhos completos existem.\n3. Para cada bifurcação, descreva a pessoa que volta e troca de lado: quais respostas perdem sentido e o que a revisão deve mostrar.\n4. Liste os endereços que alguém pode abrir fora de ordem e para onde mandar em cada caso.\n5. Proponha o que guardar no servidor, por quanto tempo e o que não vale a pena guardar.\n\nNada de código nesta conversa. Se faltar informação para algum item, pergunte em vez de completar.",
    },
    challenge:
      "Construa o cadastro de mudança do 52 com cinco etapas, uma bifurcação e revisão. Comece no computador e termine no celular ou em outro perfil do navegador. Demonstre: abrir a última etapa direto leva à primeira pendente; trocar de horário fixo para avulso não grava os dias escolhidos antes; enviar o mesmo rascunho cinco vezes juntas gera um cadastro, e as cinco respostas trazem o mesmo número; e o rascunho some ao concluir. Entregue o mapa dos caminhos, as quatro demonstrações e a frase da tela que diz até quando o rascunho fica guardado.",
    mastery: [
      "Retoma o preenchimento em outro aparelho na etapa certa.",
      "Confere o conjunto no envio sem confiar que as etapas foram visitadas em ordem.",
      "Descarta a resposta que perdeu o sentido depois de uma troca de caminho.",
      "Justifica o prazo do rascunho e mostra a limpeza funcionando.",
    ],
    selfCheck: [
      {
        question:
          "Por que não gravar direto na tabela definitiva, com uma coluna dizendo que está incompleto?",
        answer:
          "Porque a tabela definitiva perderia as garantias. Para aceitar metade, os campos obrigatórios precisariam aceitar nulo, e daí em diante todo código que lê um cadastro teria de desconfiar dele. Além disso, cada lista e cada limite precisaria filtrar os incompletos. Com uma tabela de rascunho, a linha definitiva só nasce inteira.",
      },
      {
        question: "Todas as etapas foram aprovadas. Por que conferir tudo de novo no envio?",
        answer:
          "Porque cada etapa foi aprovada num momento diferente, com as respostas daquele momento. A pessoa pode ter voltado e mudado o que sustentava a escolha seguinte, pulado uma etapa pelo endereço ou deixado o rascunho parado enquanto a regra mudava. Só no envio existe o conjunto, e é o conjunto que vai para o banco.",
      },
    ],
  }),
];
