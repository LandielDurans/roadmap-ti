import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_03: Topic[] = [
  defineTopic("fs-tela-em-componentes", {
    summary:
      "O mínimo de React que esta área usa: dividir a tela em componentes, passar dado para baixo, avisar para cima quando algo acontece e guardar como estado só o que não dá para calcular.",
    why: "Na primeira fatia, cada gravação apagava a lista e a desenhava de novo, linha por linha, com código para cada pedaço. Com filtro, aviso, botão desligado e contador, essa manutenção cresce mais que a própria tela, e é fácil um pedaço ficar para trás. O React inverte a tarefa: você descreve como a tela deve ficar para cada estado, e ele cuida de chegar lá. O preço é aprender a decidir o que é estado, e essa decisão pesa mais que a sintaxe.",
    subtopics: [
      {
        id: "fs-tela-em-componentes--funcao-que-devolve-tela",
        text: "Componente é uma função com inicial maiúscula que devolve a tela: `function Linha({ reserva }: { reserva: Reserva }) { return <li>{reserva.apto}</li>; }`. O que parece HTML é JSX, uma forma de escrever isso em JavaScript; as chaves abrem espaço para um valor. O texto entra protegido: uma etiqueta digitada pela pessoa aparece como texto",
      },
      {
        id: "fs-tela-em-componentes--dado-desce-evento-sobe",
        text: "Dado desce por propriedade, evento sobe por função: a lista passa `reserva` para a linha, e a linha chama `aoCancelar(reserva.id)` quando o botão é tocado. A linha não grava nem sabe quem grava. Propriedade recebida não se altera: quem é dono do dado muda, e a tela acompanha",
      },
      {
        id: "fs-tela-em-componentes--lista-com-chave",
        text: "Lista vem de `map`, e cada item leva uma `key` única e estável: `reservas.map((r) => <Linha key={r.id} reserva={r} />)`. Ela diz ao React quem é quem quando a ordem muda. Usar a posição como chave faz o texto digitado numa linha aparecer em outra depois que a primeira é removida",
      },
      {
        id: "fs-tela-em-componentes--estado",
        text: 'Estado é o que o componente precisa lembrar entre um desenho e outro: `const [filtro, setFiltro] = useState("")`. Chamar `setFiltro` pede um novo desenho; mudar a variável direto não muda nada na tela. O valor só é novo no próximo desenho, então ler `filtro` logo após `setFiltro` ainda mostra o antigo',
      },
      {
        id: "fs-tela-em-componentes--calcular-em-vez-de-guardar",
        text: "Não é estado o que se calcula do resto. A lista filtrada sai de `reservas` e `filtro`, a cada desenho; o total sai de `visiveis.length`. Guardar os três obriga a atualizar os três juntos, e um dia alguém esquece. Pergunte: dá para obter isto do que já tenho?",
      },
      {
        id: "fs-tela-em-componentes--subir-o-estado",
        text: "Quando dois componentes precisam do mesmo valor, ele mora no pai mais próximo dos dois, que o passa para baixo. O filtro que muda a lista e o contador não pode ficar preso na caixa de texto. Suba até onde é necessário e pare, porque estado no topo redesenha mais e explica menos",
      },
      {
        id: "fs-tela-em-componentes--formulario",
        text: "Formulário não precisa de um estado por campo: o navegador já guarda o que foi digitado, e `FormData` lê no envio. Ligue o campo ao estado, com `value` e `onChange`, quando a tela reage a cada letra, como num filtro. Campo com `value` e sem `onChange` trava e não aceita digitação",
      },
      {
        id: "fs-tela-em-componentes--sem-efeito",
        text: "`useEffect` serve para sincronizar com algo fora do React, como um relógio ou uma conexão. Não serve para calcular um valor a partir de outro nem para reagir a um clique: o primeiro é uma conta no próprio desenho, o segundo vai na função do evento. Efeito que muda estado por causa de outro estado costuma ser sinal de estado a mais",
      },
      {
        id: "fs-tela-em-componentes--condicao-na-tela",
        text: 'Mostrar conforme o caso: `{enviando ? "Gravando" : "Reservar"}`, ou um `if` com `return` antes. Uma pegadinha: `{lista.length && <Lista />}` escreve um `0` solto na tela quando a lista está vazia; compare com `lista.length > 0`. E a lista vazia merece uma frase, não um espaço em branco',
      },
    ],
    tools: [
      'React, com TypeScript: `npx create-next-app@latest` cria o projeto; até o próximo tópico explicar, ponha `"use client"` na primeira linha da página',
      "React Developer Tools, a extensão do navegador que mostra propriedades e estado",
      "O plugin de lint `eslint-plugin-react-hooks`, que acusa uso errado de hooks",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: início rápido",
        url: "https://pt-br.react.dev/learn",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "React: pensando em React",
        url: "https://pt-br.react.dev/learn/thinking-in-react",
        free: true,
        lang: "pt-BR",
        note: "O passo 3 traz as perguntas para decidir o que é estado.",
      },
      {
        kind: "documentacao",
        title: "React: estado, a memória de um componente",
        url: "https://pt-br.react.dev/learn/state-a-components-memory",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "React: você talvez não precise de um efeito",
        url: "https://pt-br.react.dev/learn/you-might-not-need-an-effect",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir código, escreva a lista do que a tela precisa lembrar e deixe a IA tentar cortar itens. O código que ela gera tende a ter estado demais e `useEffect` ligando um no outro; conte os dois e pergunte o motivo de cada um.",
      prompt:
        "Jogo do corte. Quero a menor lista possível de estados para esta tela:\n\n[ex.: reservas do dia com filtro por apartamento, contador, botão de cancelar que fica desligado enquanto grava e aviso de recusa]\n\nMinha lista, com quem é o dono de cada um: [nome, tipo, componente]\nMeu código, se já existir: [cole]\n\nPara cada item, tente eliminá-lo com uma destas provas: chega por propriedade; dá para calcular dos outros; o navegador já guarda; mudou uma vez e nunca mais muda. Se conseguir, mostre a expressão que o substitui, em uma linha. Se não conseguir, diga qual gesto da pessoa o altera.\n\nDepois olhe cada `useEffect`: com que coisa de FORA do React ele conversa? Se a resposta for “nenhuma”, diga para onde a linha vai.\n\nPor fim, aponte se algum dono está alto ou baixo demais, desenhando a árvore só com nomes.\n\nNão acrescente biblioteca de estado, memorização nem componente novo. Não reescreva o arquivo: responda com a lista final, e eu faço a mudança e trago para conferir.",
    },
    challenge:
      "Refaça a lista de reservas da fase 0 em componentes: `Filtro`, `Lista`, `Linha` e `Formulario`, com contador, botão desligado durante a gravação e recusa na tela. Não use `useEffect`. Entregue a árvore com o dono de cada estado, a lista do que você cortou por ser calculado e uma demonstração do defeito da chave: use a posição como `key`, ponha um campo de texto em cada linha, remova a primeira e mostre o texto no lugar errado; depois troque por `id` e mostre o certo.",
    mastery: [
      "Lista o estado mínimo de uma tela e diz como calcular o resto.",
      "Passa dado para baixo e evento para cima sem alterar o que recebeu.",
      "Explica com um exemplo por que a chave não pode ser a posição.",
      "Troca um efeito desnecessário por uma conta ou por uma função de evento.",
    ],
    selfCheck: [
      {
        question:
          'Chamei `setFiltro("31")` e, na linha de baixo, `filtro` ainda era vazio. É defeito do React?',
        answer:
          "Não. A variável `filtro` pertence ao desenho atual e não muda no meio dele. `setFiltro` agenda um novo desenho, em que a função roda de novo com o valor novo. Se a próxima linha precisa do valor, use o que você acabou de passar, numa constante. Se o novo valor depende do anterior, passe uma função: `setN((n) => n + 1)`.",
      },
      {
        question:
          "Um componente guarda `reservas`, `reservasFiltradas` e `total`. O que você muda?",
        answer:
          "Fica só `reservas`, se ela mudar ali, e o texto do filtro. A lista filtrada e o total são contas sobre os dois e podem ser refeitas a cada desenho, em duas linhas comuns. Guardados, eles exigem que todo caminho que altera a lista lembre de atualizar os outros. O sintoma típico é cancelar uma reserva e o contador continuar igual.",
      },
      {
        question: "Quando ligar o campo ao estado, e quando deixar com o navegador?",
        answer:
          "Se a tela só precisa do valor no envio, deixe com o navegador e leia com `FormData`: menos código e, se o formulário tiver um destino no servidor, ele funciona mesmo antes de o JavaScript carregar. Ligue ao estado quando cada letra muda algo visível, como filtrar a lista ou mostrar quantos caracteres faltam. Misturar no mesmo formulário é normal, campo por campo.",
      },
    ],
  }),

  defineTopic("fs-onde-cada-parte-roda", {
    summary:
      "Saber em que computador cada linha executa quando tela e servidor moram no mesmo projeto: o que lê o banco, o que vai para o navegador e o que nunca deveria atravessar entre os dois.",
    why: "Num framework como o Next.js, um componente lê o banco e outro, ao lado, reage ao clique, no mesmo projeto e quase com a mesma cara. A conveniência é real, e o risco também: passar o objeto inteiro da máquina para um botão que só mostra o nome manda o preço interno e o que mais houver para o aparelho de todo mundo. Nada quebra, nada avisa. Quem sabe onde cada parte roda enxerga a fronteira antes de cruzá-la.",
    subtopics: [
      {
        id: "fs-onde-cada-parte-roda--o-que-o-framework-assume",
        text: "O framework assume o que você fez à mão na fase 0: casar endereço com código (a pasta `app/reservas/page.tsx` vira `/reservas`), montar o HTML, servir arquivos, empacotar o JavaScript e ligar o formulário ao servidor. A conta aparece quando algo falha: é preciso saber qual dessas partes está falando",
      },
      {
        id: "fs-onde-cada-parte-roda--componente-de-servidor",
        text: "No Next.js, componente é de servidor por padrão. Ele pode ser `async`, ler o banco direto e usar segredo, porque o código dele não vai para o navegador; vai o resultado. Em troca, não tem `useState`, `onClick` nem acesso a `window`",
      },
      {
        id: "fs-onde-cada-parte-roda--a-fronteira",
        text: '`"use client"` no topo do arquivo marca a fronteira: ele e tudo que ele importa entram no pacote do navegador. Ponha a marca na folha que reage, como o botão, e não na página. O nome engana: esse componente também roda no servidor, na primeira visita, para gerar o HTML inicial',
      },
      {
        id: "fs-onde-cada-parte-roda--o-que-atravessa",
        text: "O que passa da parte de servidor para a de navegador vira texto dentro da página, visível em “ver código-fonte”. Texto, número, data e lista atravessam; função comum, não. Passe `{ nome: m.nome }`, e não `m`: no nosso teste, a versão com o objeto inteiro levou o campo `centavos`, que nenhum lugar da tela mostrava",
      },
      {
        id: "fs-onde-cada-parte-roda--camada-de-dados",
        text: "Camada de acesso a dados: uma pasta só, `dados/`, em que cada função confere quem pede, consulta e devolve só os campos permitidos. Página, rota e ação passam por ela. Com a consulta espalhada pelas telas, a conferência de permissão vira algo que cada tela precisa lembrar",
      },
      {
        id: "fs-onde-cada-parte-roda--trava-server-only",
        text: '`import "server-only"` no topo dessa pasta transforma descuido em erro: se um componente de navegador importar o arquivo, a compilação falha e diz de onde veio. Variável de ambiente tem trava parecida: só a que começa com `NEXT_PUBLIC_` chega ao navegador, e então ela é pública de verdade',
      },
      {
        id: "fs-onde-cada-parte-roda--conferir-o-que-vazou",
        text: "Confira com os próprios olhos: abra o código-fonte da página, procure por um campo que não deveria estar ali e faça o mesmo na aba Rede ao navegar. Melhor ainda, escreva um teste que pede a página e falha se achar `email` ou `centavos` no texto",
      },
      {
        id: "fs-onde-cada-parte-roda--so-no-navegador",
        text: "Nem toda tela precisa de servidor montando HTML. Um painel interno, atrás de login, que conversa com uma API pronta, pode ser uma aplicação só de navegador, servida como arquivos. Página pública, que precisa abrir rápido e ser achada em busca, ganha com HTML pronto. A escolha pode ser por rota",
      },
    ],
    tools: [
      "Next.js, com a pasta `app`",
      "Código-fonte da página e aba Rede do navegador",
      "O pacote `server-only`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: componentes de servidor e de navegador",
        url: "https://nextjs.org/docs/app/getting-started/server-and-client-components",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: a fronteira entre servidor e navegador",
        url: "https://nextjs.org/docs/app/guides/server-and-client-boundary",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: segurança dos dados e camada de acesso",
        url: "https://nextjs.org/docs/app/guides/data-security",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "React: criar uma aplicação, com e sem framework",
        url: "https://react.dev/learn/creating-a-react-app",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Peça que a IA pinte cada arquivo de uma cor, servidor ou navegador, antes de escrever qualquer coisa. Quando aparece um erro de fronteira, a solução preguiçosa é pôr `"use client"` no topo da página, e ela leva tudo junto; exija a menor folha possível.',
      prompt:
        "Pinte de duas cores, servidor e navegador, cada arquivo deste projeto Next.js (versão [x], pasta `app`).\n\nArquivos: [cole página, componentes e a função que lê o banco]\nCampos que nenhum morador pode ver: [ex.: telefone, observação interna, preço de custo]\n\nEtapa 1. Tabela com uma linha por arquivo: roda no servidor, no navegador ou nos dois; por que motivo (padrão, marca própria ou importado por quem tem a marca).\n\nEtapa 2. Tabela com uma linha por propriedade que cruza a fronteira: componente de destino, campos enviados, campos realmente usados na tela, diferença. A coluna da diferença é o que interessa.\n\nEtapa 3. Diga três textos que eu devo procurar no código-fonte da página para provar ou derrubar a sua tabela. Eu procuro e colo o resultado.\n\nSó então proponha mudanças, começando por mover a marca para a menor folha e por trocar objeto por campos. Não crie rota nova, não mude a consulta e não use memorização. Se não souber como a minha versão se comporta em algum ponto, peça a página da documentação em vez de supor.",
    },
    challenge:
      "Passe a grade de máquinas para o Next.js com a página lendo o banco no servidor e só o botão de reservar no navegador. Crie a camada `dados/` com `server-only` e uma função que devolve apenas os campos da tela. Faça de propósito a versão que vaza, passando o objeto inteiro, e ache o campo no código-fonte. Entregue as duas versões, um teste que pede a página e falha se o campo proibido aparecer, o erro da compilação quando o botão importa a camada de dados e a árvore pintada de duas cores.",
    mastery: [
      "Diz onde cada arquivo de uma tela executa e por qual motivo.",
      "Coloca a fronteira na menor folha que precisa reagir.",
      "Prova com um teste que um campo interno não chega ao navegador.",
      "Decide, por rota, se vale montar o HTML no servidor.",
    ],
    selfCheck: [
      {
        question: "O campo não aparece em lugar nenhum da tela. Como ele foi parar no navegador?",
        answer:
          "Ele foi dentro do objeto passado por propriedade para um componente de navegador. O framework escreve essas propriedades na página, para que o componente continue de onde o servidor parou, e escreve todas, usadas ou não. Escolha os campos na passagem ou, melhor, na camada de dados, para que o objeto completo nem chegue à página.",
      },
      {
        question:
          'Coloquei `"use client"` na página para usar `useState` num filtro, e a leitura do banco parou de funcionar. Por quê?',
        answer:
          "Porque a página inteira, e tudo que ela importa, passou para o lado do navegador, e lá não existe conexão com o banco. Deixe a página no servidor, lendo os dados, e mova o filtro para um componente pequeno com a marca, que recebe a lista por propriedade. A fronteira anda até onde está a interação, e não o contrário.",
      },
      {
        question:
          'Um componente com `"use client"` pode guardar uma chave de API, já que também roda no servidor?',
        answer:
          "Não. Ele roda no servidor só para produzir o HTML da primeira visita, mas o código dele é enviado ao navegador, com qualquer valor escrito ali. O Next.js ajuda um pouco: variável sem `NEXT_PUBLIC_` chega vazia ao navegador, então o defeito aparece como chave em branco. Quem precisa da chave é uma função no servidor, chamada pelo componente.",
      },
    ],
  }),

  defineTopic("fs-escolher-a-costura", {
    summary:
      "Comparar três formas de ligar a tela ao servidor, função no servidor, rota HTTP e chamada tipada, pela mesma ação e pelas mesmas perguntas: quem chama, quem mantém e o que pode ser guardado.",
    why: "Cancelar uma reserva pode ser um formulário ligado a uma função, um `DELETE` numa rota ou uma chamada que parece local. As três funcionam na demonstração. A diferença aparece quando o painel do elevador quer usar a mesma ação, quando uma aba antiga chama uma função que não existe mais, ou quando alguém percebe que a função “interna” atende qualquer pessoa na internet. Escolher a costura é escolher quem poderá usá-la e o que você promete manter.",
    subtopics: [
      {
        id: "fs-escolher-a-costura--funcao-no-servidor",
        text: 'Função no servidor: marcada com `"use server"` e ligada ao formulário por `<form action={cancelar}>`. O framework cria o pedido, o endereço e a volta. No Next.js o formulário funciona até antes de o JavaScript carregar. É a costura mais curta quando a única cliente é a própria tela',
      },
      {
        id: "fs-escolher-a-costura--porta-publica",
        text: "Função no servidor também é porta pública: por trás há um `POST` que qualquer pessoa pode repetir com outro `id`. Sem página, sem botão, sem a sua conferência da tela. Dentro dela, sempre, nesta ordem: quem é, se pode, se o dado presta, e só então gravar",
      },
      {
        id: "fs-escolher-a-costura--rota-http",
        text: "Rota HTTP: `app/api/reservas/route.ts` com `export async function POST(pedido: Request)`. Endereço, método e código são seus, e qualquer programa consegue chamar: aplicativo, painel do elevador, outro sistema. É também o que um serviço de fora exige para avisar você de algo. Dá mais trabalho e cobra o contrato da fase 1",
      },
      {
        id: "fs-escolher-a-costura--chamada-tipada",
        text: "Chamada tipada, como a do tRPC: o servidor exporta o tipo das suas operações, e a tela as chama com o editor completando nomes e campos, sem arquivo gerado. Exige TypeScript nas duas pontas e o tipo ao alcance da tela. Para quem está fora do projeto, vale pouco",
      },
      {
        id: "fs-escolher-a-costura--versao-antiga",
        text: "Quem versiona: a rota tem um endereço que você promete manter. A função no servidor tem um identificador que muda entre publicações, e a aba de ontem pode chamar um que não existe mais; a tela precisa tratar isso com “recarregue a página”, sem perder o que foi digitado",
      },
      {
        id: "fs-escolher-a-costura--leitura-e-cache",
        text: "Ler e gravar pedem costuras diferentes. Leitura por `GET` tem endereço próprio e pode ser guardada em cache pelo navegador e pelo caminho. Função no servidor viaja por `POST` e, no Next.js, as chamadas de uma mesma tela saem uma de cada vez: boa para gravar, ruim para buscar cinco coisas juntas",
      },
      {
        id: "fs-escolher-a-costura--regra-fora-da-costura",
        text: "A regra fica fora da costura: `cancelarReserva(quem, id)` não conhece formulário, cabeçalho nem código HTTP. Cada costura só traduz a entrada, chama e traduz o resultado. Assim a mesma ação atende às três, o teste não precisa de rede e trocar de costura não mexe na regra",
      },
      {
        id: "fs-escolher-a-costura--tabela-de-decisao",
        text: "Quatro perguntas decidem: alguém de fora vai chamar? A resposta pode ser guardada em cache? As duas pontas são TypeScript no mesmo projeto? É publicado junto? Se há gente de fora, rota. Se é só a sua tela gravando, função. Se são muitas leituras e gravações internas com tela rica, chamada tipada entra na conversa",
      },
    ],
    tools: [
      'Next.js, com `"use server"` e `route.ts`',
      "tRPC, para a chamada tipada",
      "`fetch` num arquivo Node, para chamar a porta sem passar pela tela",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "React: funções no servidor",
        url: "https://react.dev/reference/rsc/server-functions",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: guia de Server Actions",
        url: "https://nextjs.org/docs/app/guides/server-actions",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: servidor a serviço da tela, com rotas públicas",
        url: "https://nextjs.org/docs/app/guides/backend-for-frontend",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "tRPC: documentação",
        url: "https://trpc.io/docs",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Faça a IA defender cada costura em turnos, com a mesma ação e o mesmo cenário futuro, e decida você. Ela tende a preferir a que está na moda no treino. Cobre, em todo código que ela escrever para `"use server"`, a conferência de quem está chamando.',
      prompt:
        "Três advogados e um juiz. O juiz sou eu.\n\nAção: [ex.: cancelar uma reserva]\nQuem usa hoje: [ex.: só a tela dos moradores]\nQuem pode usar em um ano: [ex.: painel do elevador, feito por outra empresa]\nProjeto: [pilha, tamanho do time, como publica]\nFunção com a regra: [cole a assinatura]\n\nCada advogado defende uma costura: função no servidor, rota HTTP, chamada tipada. Em até seis linhas por vez, responda a estas acusações, uma por rodada:\n1. Uma pessoa sem conta descobriu o pedido na aba Rede e o repetiu com outro id.\n2. Uma aba aberta desde ontem usou a versão anterior.\n3. A empresa do elevador quer usar, e programa em outra linguagem.\n4. A tela precisa de seis leituras ao abrir.\n\nNinguém pode dizer que a sua costura “cuida disso” sem mostrar a linha de código ou a página da documentação.\n\nNo fim, sem escolher por mim, escreva o que eu perderia com cada uma e o esforço para trocar depois, sabendo que a regra está fora da costura. Se ela não estiver, aponte o que precisa sair dali primeiro.",
    },
    challenge:
      "Escreva `cancelarReserva(quem, id)` com a regra e ligue-a de três formas: função no servidor num formulário, `DELETE` numa rota e chamada tipada. Em cada uma, tente cancelar a reserva de outra pessoa a partir de um arquivo Node, sem abrir a tela, e mostre a recusa. Compare linhas de tradução, o que aparece na aba Rede e o que acontece com o JavaScript desligado. Entregue o código, as três recusas, a tabela de decisão preenchida para a lavanderia e a frase que faria você mudar de escolha.",
    mastery: [
      "Chama por fora uma função no servidor e mostra que ela se defende sozinha.",
      "Mantém a regra numa função que não conhece a costura.",
      "Escolhe a costura respondendo quem chama, quem mantém e o que dá para guardar.",
      "Prevê o que cada costura faz diante de uma aba da versão anterior.",
    ],
    selfCheck: [
      {
        question:
          "A função `cancelar` só é usada numa página que exige login. Preciso conferir a permissão dentro dela?",
        answer:
          "Precisa. A página e a função são dois pedidos diferentes: conferir na primeira não diz nada sobre quem envia o segundo. Quem copiar o pedido da aba Rede consegue repeti-lo com outro `id`, sem visitar a página. Confira quem está chamando e se aquela reserva é dele, na própria função ou na camada de dados que ela usa.",
      },
      {
        question: "O Next.js recusa ação vinda de outra origem. Isso não resolve a segurança?",
        answer:
          "Resolve um ataque específico: outro site usando o navegador da pessoa para enviar o formulário em nome dela. O framework compara o cabeçalho `Origin` com o endereço do servidor e aborta. Quem envia o pedido por um programa escreve o cabeçalho que quiser. A comparação é uma camada; identificar e autorizar continuam por sua conta.",
      },
      {
        question: "Vale começar com rota HTTP para tudo, já pensando no futuro?",
        answer:
          "Costuma ser trabalho pago antes da hora: contrato, códigos, cliente e compatibilidade para um consumidor que talvez não venha. Se a regra está numa função separada, criar a rota no dia em que o painel do elevador aparecer é escrever a tradução, e não refazer a ação. O que não dá para adiar é essa separação.",
      },
    ],
  }),

  defineTopic("fs-lista-no-endereco", {
    summary:
      "Construir uma lista que aguenta volume e uso real: busca, filtro, ordem e página guardados no endereço, conferidos no servidor e atendidos por um índice, para que voltar e compartilhar funcionem.",
    why: "A síndica filtra os avisos de vazamento, abre um, volta, e a lista recomeçou do zero. Ela manda o link para a zeladoria, e do outro lado aparece a lista inteira. O filtro vivia na memória da tela. No endereço, ele sobrevive a voltar, recarregar e compartilhar, e passa a ser também uma entrada que qualquer um pode editar. É por isso que esta lista atravessa tudo: da barra do navegador até a ordem das colunas de um índice.",
    subtopics: [
      {
        id: "fs-lista-no-endereco--morar-no-endereco",
        text: "Filtro, busca, ordem e página moram na busca do endereço: `/avisos?tipo=vazamento&ordem=recente`. O teste é simples: copiar o endereço para outra janela mostra a mesma lista? O que é passageiro, como um menu aberto, fica no estado do componente",
      },
      {
        id: "fs-lista-no-endereco--formulario-get",
        text: 'Um formulário com `method="get"` já faz isso sem JavaScript. Com código, `URLSearchParams` monta e codifica: `p.set("tipo", "secar")`. Ao mudar um filtro, apague a página, com `p.delete("pagina")`, senão a pessoa cai na página 4 de um resultado que só tem uma',
      },
      {
        id: "fs-lista-no-endereco--conferir-o-que-veio",
        text: "O que vem do endereço é entrada de fora: `?pagina=-3`, `?ordem=xyz`, `?tipo=a&tipo=b`. No Next.js, `searchParams` precisa de `await`, e cada valor pode ser texto, lista de textos ou ausente. Aqui, corrija para o padrão em vez de recusar: um link velho deve abrir uma lista, e não um erro",
      },
      {
        id: "fs-lista-no-endereco--ordem-por-lista",
        text: 'Nome de coluna não viaja como parâmetro do SQL, então a ordem sai de uma lista escrita por você: `{ recente: "criado_em DESC, id DESC", titulo: "titulo ASC, id ASC" }`. Consulte com `Object.hasOwn`, porque `ordem=constructor` acha algo em qualquer objeto. Colar o texto do endereço no `ORDER BY` é injeção de SQL',
      },
      {
        id: "fs-lista-no-endereco--desempate",
        text: "Toda ordem termina numa coluna única. Se três avisos têm a mesma hora, o banco pode devolvê-los em ordens diferentes a cada consulta, e um deles aparece em duas páginas enquanto outro some. `ORDER BY criado_em DESC, id DESC` fecha a questão",
      },
      {
        id: "fs-lista-no-endereco--pagina-ou-marca",
        text: "Página por número usa `OFFSET`: permite pular para a 7, mas o banco percorre tudo o que descarta, e um aviso novo empurra a lista e repete um item. Página por marca leva a última linha vista, `(criado_em, id) < ($1, $2)`: custo constante e sem repetição, só que anda apenas para o lado. Leve a hora como o banco a escreveu, com `criado_em::text`: o `Date` do JavaScript corta os microssegundos, e a diferença faz avisos sumirem entre duas páginas. Num teste local com 200 mil avisos, a página distante levou 19 ms de um jeito e 0,12 ms do outro",
      },
      {
        id: "fs-lista-no-endereco--total-caro",
        text: "“1.284 resultados” obriga o banco a contar todos a cada visita. Pergunte se alguém usa o número. Para saber se há próxima página, peça uma linha a mais do que mostra: 21 para exibir 20. Se o total for mesmo necessário, um teto resolve: “mais de 1.000”",
      },
      {
        id: "fs-lista-no-endereco--busca-sem-acento",
        text: "Quem digita `maquina` espera achar “Máquina”. No PostgreSQL, compare os dois lados sem acento, com a extensão `unaccent`, e use `ILIKE '%termo%'`. Escape `%` e `_` do que a pessoa digitou, senão “50%” acha tudo que tem 50. Trecho no meio da palavra pede índice próprio, `gin` com `gin_trgm_ops`, que com uma ou duas letras não ajuda. O índice não aceita `unaccent` direto: crie `sem_acento(t text)`, uma função `IMMUTABLE` que chama `public.unaccent('public.unaccent', t)`, e use-a no índice e na consulta",
      },
      {
        id: "fs-lista-no-endereco--indice-da-lista",
        text: "O índice segue a consulta: primeiro o que filtra por igualdade, depois a ordem, `(predio_id, criado_em DESC, id DESC)`. Assim o banco lê vinte linhas já em ordem e para. No mesmo teste local, a primeira página foi de 35 ms para 0,1 ms. Cada índice deixa a gravação mais lenta, então crie para lista que existe",
      },
    ],
    tools: [
      "`URLSearchParams`, do próprio JavaScript",
      "PostgreSQL, com `pg_trgm`, `unaccent` e `EXPLAIN (ANALYZE)`",
      "`generate_series`, para criar volume",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: URLSearchParams",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: LIMIT e OFFSET",
        url: "https://www.postgresql.org/docs/current/queries-limit.html",
        free: true,
        lang: "en",
        note: "Diz com todas as letras por que a ordem precisa ser única.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_trgm, busca por trecho",
        url: "https://www.postgresql.org/docs/current/pgtrgm.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE INDEX",
        url: "https://www.postgresql.org/docs/current/sql-createindex.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê endereços estranhos e peça à IA que preveja a consulta e a tela de cada um; depois abra-os. Em desempenho, só aceite conclusão com a saída do `EXPLAIN (ANALYZE)` do seu banco, com volume parecido com o real. Ela costuma recomendar três índices quando um basta.",
      prompt:
        "Vou te dar uma lista e você vai abusar da barra de endereço.\n\nEndereço normal: [ex.: /avisos?tipo=vazamento&ordem=recente&pagina=2]\nFunção que lê os parâmetros: [cole]\nConsulta montada: [cole]\nÍndices da tabela e número de linhas: [cole]\n\nParte A. Escreva doze endereços: parâmetro repetido, página negativa, página 99999, ordem inexistente, ordem chamada `constructor`, busca com `%`, busca só com espaços, busca de mil letras, acento, filtro que não existe mais, tudo vazio, dois filtros que se contradizem. Para cada um, diga a lista que deveria aparecer e a que o meu código produziria.\n\nParte B. Conte a história de uma pessoa: filtra, vai à página 3, abre um item, alguém publica dois avisos, ela volta. O que ela vê repetido, o que ela perde?\n\nParte C. Olhe a consulta e o índice. Sem o plano de execução você não pode dizer “lento” nem “rápido”: escreva o comando que devo rodar e espere eu colar a saída.\n\nProponha no máximo uma mudança por parte, a que mais ajuda quem usa.",
    },
    challenge:
      "Monte a lista de avisos do prédio com 200 mil linhas geradas: filtro por tipo, busca sem acento, duas ordens e as duas formas de paginar. Tudo no endereço, funcionando ao recarregar, voltar e abrir em outra janela. Crie um índice e compare antes e depois com `EXPLAIN (ANALYZE)`, na primeira página e numa distante. Entregue a função que confere os parâmetros com doze casos, a prova do item repetido quando chega um aviso novo, as medidas e a decisão entre número e marca, com o motivo do ponto de vista de quem usa.",
    mastery: [
      "Mantém a lista igual ao recarregar, voltar e compartilhar o endereço.",
      "Confere cada parâmetro e escolhe a ordem numa lista permitida.",
      "Escolhe entre página por número e por marca explicando o que cada uma perde.",
      "Cria o índice que atende à lista e prova com o plano de execução.",
    ],
    selfCheck: [
      {
        question:
          "O mesmo aviso apareceu no fim da página 1 e no começo da 2. Quais são as duas causas possíveis?",
        answer:
          "A primeira é ordem sem desempate: com horas iguais, cada consulta pode embaralhar os empatados. Acrescente `id` ao final. A segunda é um aviso novo que chegou entre as duas páginas e empurrou todos uma posição, coisa que `OFFSET` não percebe. A paginação por marca resolve essa, porque pede “o que vem depois deste item”, e não “pule vinte”.",
      },
      {
        question: "Por que corrigir um parâmetro ruim da lista, se na gravação a regra é recusar?",
        answer:
          "Porque o risco e a expectativa são outros. Numa leitura, trocar uma ordem desconhecida pela padrão não estraga nada, e a pessoa que abriu um link antigo recebe algo útil. Numa gravação, adivinhar a intenção pode registrar o que ninguém pediu. O que as duas têm em comum é conferir: em nenhum caso o texto recebido entra direto no SQL.",
      },
      {
        question: "Criei o índice de trechos e a busca por `va` continua lenta. O que falta?",
        answer:
          "Nada: esse índice trabalha com grupos de três letras, e duas não formam um grupo que ajude a separar, então o banco volta a ler tudo. Peça ao menos três letras antes de buscar, e diga isso na tela, ou trate termo curto como começo de palavra. Confira também se a consulta usa a mesma expressão do índice, com a mesma função que tira o acento.",
      },
    ],
  }),

  defineTopic("fs-espera-vazio-e-recusa", {
    summary:
      "Tratar os cinco finais de uma leitura, chegou, está vindo, veio vazio, não pode e falhou, decidindo no servidor o que ele precisa contar para que a tela não minta em nenhum deles.",
    why: "O banco caiu e a tela disse “você não tem reservas”. A moradora acreditou e marcou outra. O código tinha um `catch` que devolvia lista vazia, para não quebrar. Uma tela tem mais finais do que o desenho mostra, e boa parte deles só o servidor sabe diferenciar. Se ele responde igual para vazio, proibido e quebrado, nenhuma frase bem escrita conserta depois.",
    subtopics: [
      {
        id: "fs-espera-vazio-e-recusa--cinco-finais",
        text: "Cinco finais para cada leitura: chegou, está vindo, veio vazio, não pode, falhou. Escreva os cinco ao lado de cada parte da tela antes de programar. Os três últimos parecem iguais, uma área sem itens, e pedem coisas opostas da pessoa: começar, pedir acesso ou esperar",
      },
      {
        id: "fs-espera-vazio-e-recusa--o-servidor-diz-qual",
        text: "O servidor diz qual é: 200 com `[]` é vazio de verdade; 401, não sei quem você é; 403, sei e não pode; 404, não existe; 429, pedidos demais; 5xx, falha minha. `catch` que devolve lista vazia transforma falha em mentira. Deixe o erro subir até quem sabe mostrá-lo",
      },
      {
        id: "fs-espera-vazio-e-recusa--dois-vazios",
        text: "Vazio tem mais de um sentido. Sem nenhuma reserva ainda, ofereça a primeira; com filtro ligado, diga o que está filtrado e ofereça limpar. Para diferenciar, a tela precisa saber se existe algo fora do filtro: mande junto um `temAlguma`, que custa bem menos que o total",
      },
      {
        id: "fs-espera-vazio-e-recusa--nao-existe-e-nao-e-seu",
        text: "“Não existe” e “não é seu” com a mesma cara: se `/reservas/512` dá 403 e a 513 dá 404, alguém descobre quais existem. Para registro que a pessoa não tem como saber que existe, responda 404 nos dois casos, com o mesmo texto e tempo parecido. Guarde o 403 para o que ela já vê, como o painel do síndico ou a reserva do vizinho na grade",
      },
      {
        id: "fs-espera-vazio-e-recusa--mostrar-aos-poucos",
        text: "Está vindo: com `<Suspense fallback={…}>` do React, o servidor manda a parte pronta e completa o resto quando chega. No Next.js, um `loading.tsx` faz isso com a página inteira. Reserve o espaço do que vem, para nada pular, e não mostre espera em algo que responde num piscar",
      },
      {
        id: "fs-espera-vazio-e-recusa--codigo-depois-do-envio",
        text: "O código da resposta vai no começo. Se a página já começou a ser enviada, um “não encontrado” tardio chega com 200: no nosso teste, a mesma rota deu 404 sem `loading.tsx` e 200 com ele. A pessoa vê a tela certa, e o buscador e o monitoramento, não. Confira a existência antes de começar a enviar",
      },
      {
        id: "fs-espera-vazio-e-recusa--falha-de-uma-parte",
        text: "Falhou uma parte, a outra continua: a previsão do tempo fora do ar não derruba a grade de máquinas. No Next.js, `error.tsx` cerca um trecho e recebe `retry` para tentar de novo. Recusa esperada, como horário ocupado, não passa por ali: volta como resultado da ação e aparece junto do formulário",
      },
      {
        id: "fs-espera-vazio-e-recusa--provocar-de-proposito",
        text: "Provoque cada final: rede lenta nas ferramentas do navegador, conta sem reserva, filtro impossível, banco desligado, id de outra pessoa. Só em desenvolvimento, um parâmetro como `?simular=falha` poupa tempo. Estado que ninguém viu funcionando é um estado que não existe",
      },
    ],
    tools: [
      "Aba Rede, com rede lenta e modo sem conexão",
      "Next.js: `loading.tsx`, `error.tsx` e `not-found.tsx`",
      "`curl -i`, para ver o código que a página de fato devolveu",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Next.js: tratamento de erros",
        url: "https://nextjs.org/docs/app/getting-started/error-handling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: envio aos poucos (streaming)",
        url: "https://nextjs.org/docs/app/guides/streaming",
        free: true,
        lang: "en",
        note: "Procure a parte sobre o código da resposta depois que o envio começa.",
      },
      {
        kind: "documentacao",
        title: "MDN: 429, pedidos demais, e o cabeçalho Retry-After",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para preencher a grade de finais, uma linha por parte da tela, e para achar os `catch` que escondem falha. Quando ela sugerir uma mensagem única para tudo, devolva a grade e peça a ação da pessoa em cada célula.",
      prompt:
        "Você é uma moradora que só acredita no que a tela diz. Vou descrever o que o servidor respondeu e o que o meu código mostra; você conta o que concluiu e o que fez em seguida.\n\nPartes da tela: [ex.: grade do dia, minhas reservas, avisos do prédio]\nCódigo de cada leitura e de cada área: [cole]\n\nPara cada parte, passe por estas situações: demorou oito segundos; lista vazia de quem acabou de chegar; lista vazia por causa do filtro; sessão vencida; item de outro apartamento; excesso de pedidos; banco fora do ar.\n\nFormato da resposta: situação | o que o servidor mandou | o que apareceu | o que eu concluí | o que eu fiz.\n\nMarque com ENGANO as linhas em que a conclusão não bate com a verdade. Só para essas, diga se o conserto é no servidor, porque ele não contou, ou na tela, porque ela não perguntou.\n\nDepois me dê a receita para eu provocar cada ENGANO no meu computador. Não proponha texto novo nem desenho: aqui interessa que informação faltou no caminho.",
    },
    challenge:
      "Escolha a tela “minhas reservas” e escreva a grade: três partes da tela por cinco finais. Implemente todos, com a espera por partes, os dois vazios, a mesma resposta para reserva inexistente e reserva de outro prédio e a falha isolada de uma área. Entregue a grade preenchida, uma imagem de cada final, a saída do `curl -i` para um id que não existe com e sem o envio aos poucos, e um teste que desliga o banco e garante que a tela nunca diz “você não tem reservas”.",
    mastery: [
      "Lista os cinco finais de uma leitura e a ação da pessoa em cada um.",
      "Diferencia no servidor vazio, proibido e falha, sem `catch` que mente.",
      "Responde igual para o que não existe e para o que a pessoa não tem como saber que existe.",
      "Provoca cada estado de propósito e mostra que foi visto funcionando.",
    ],
    selfCheck: [
      {
        question:
          "O `catch` devolve `[]` para a página não quebrar. Por que isso é pior do que quebrar?",
        answer:
          "Porque a tela passa a afirmar algo falso com aparência de normal. A pessoa age em cima disso: marca de novo, liga para o síndico, desiste. E você não fica sabendo, porque não há erro no registro nem no monitoramento. Deixe a falha subir até um limite que mostre “não consegui carregar” com um jeito de tentar de novo, e registre o erro.",
      },
      {
        question:
          "A página de item inexistente mostra a tela certa, mas o monitoramento só vê 200. O que houve?",
        answer:
          "O envio começou antes da descoberta. Com uma espera na tela, o servidor manda o cabeçalho com 200 e a parte pronta; quando a consulta diz que o item não existe, só dá para trocar o conteúdo. Faça a verificação de existência antes da primeira espera, na própria página, e deixe para depois só o que é acessório.",
      },
      {
        question:
          "Responder 404 para a reserva de outro prédio não confunde quem tem direito e errou de conta?",
        answer:
          "Confunde um pouco, e dá para compensar na frase: “Não encontramos essa reserva na sua conta. Confira se você entrou com o usuário certo.” Ela vale para os dois casos e não confirma que a reserva existe. O detalhe, com o número do pedido e o motivo real, fica no registro, para o suporte responder a quem reclamar.",
      },
    ],
  }),

  defineTopic("fs-tela-que-se-sustenta", {
    summary:
      "Uma receita curta para quem programa e não é designer: uma tarefa por tela, ordem de leitura, poucos espaços e uma cor de ação, do celular para cima, com teclado e contraste conferidos.",
    why: "Quem faz o sistema inteiro também faz a tela, e muitas vezes ninguém vai revisar o desenho. O resultado típico é uma página em que tudo tem o mesmo peso: oito botões, três tons de azul e a tabela que some para o lado no celular. Não é falta de talento, é falta de decisão. Meia dúzia de regras, aplicadas sempre do mesmo jeito, deixam a tela clara o bastante para a pessoa reservar com uma mão, no elevador.",
    subtopics: [
      {
        id: "fs-tela-que-se-sustenta--uma-tarefa",
        text: "Uma tarefa por tela, escrita numa frase antes de começar: “reservar um horário hoje”. O que não serve a ela sai ou desce. O título diz onde a pessoa está, e o botão principal diz o que vai acontecer, “Reservar das 14h às 15h”, em vez de “Enviar”",
      },
      {
        id: "fs-tela-que-se-sustenta--ordem-que-vem-do-dado",
        text: "Ordem de leitura vem do dado: o que a pessoa procura primeiro abre a linha. Na grade, horário e situação; na lista do síndico, máquina e tempo parada. A resposta do servidor já deve trazer isso pronto. Se a tela precisa de três pedidos para montar a primeira linha, o problema está na consulta",
      },
      {
        id: "fs-tela-que-se-sustenta--escala-de-espaco",
        text: "Espaço em escala: escolha cinco valores, como 4, 8, 16, 24 e 48 pixels, guarde em variáveis do CSS, `--e2: 0.5rem`, e não use outro. O que é do mesmo grupo fica perto, o que é de outro fica longe. Uma linha desenhada costuma ser um espaço que faltou",
      },
      {
        id: "fs-tela-que-se-sustenta--cor-e-contraste",
        text: "Uma cor de ação, usada só no que se toca; o resto em tons neutros. Situação nunca só pela cor: “Ocupada” escrito, além do vermelho. Meça o contraste nas ferramentas do navegador: a WCAG 2.2, no nível AA, pede 4,5 para 1 em texto comum e 3 para 1 em texto grande",
      },
      {
        id: "fs-tela-que-se-sustenta--do-celular-para-cima",
        text: "Comece pela tela estreita, em uma coluna, e acrescente colunas com `@media (min-width: 48rem)`. Verifique em 320 pixels de largura, sem rolagem para o lado. O alvo de toque tem no mínimo 24 por 24 pixels pela WCAG 2.2, e 44 é bem mais confortável para o polegar",
      },
      {
        id: "fs-tela-que-se-sustenta--tabela-vira-lista",
        text: "Tabela larga vira lista no celular: cada linha é um bloco com o principal em cima e o resto abaixo, com rótulo. Decida quais duas ou três informações sobrevivem, e peça ao servidor só as da lista; o detalhe abre em outra tela. Em tabela de verdade, `<th>` com `scope` diz a quem escuta de que coluna é o valor",
      },
      {
        id: "fs-tela-que-se-sustenta--teclado-e-rotulo",
        text: "Guarde o mouse e use a tela com Tab, Enter e Esc: a ordem faz sentido, dá para ver onde você está, o diálogo fecha e devolve o foco. Não apague o contorno de foco sem pôr outro melhor. Botão é `<button>` e link é `<a>`, porque um `<div>` com clique não existe para o teclado",
      },
      {
        id: "fs-tela-que-se-sustenta--componentes-prontos",
        text: "Componente pronto vale para o que é difícil de acertar: diálogo, menu, calendário, combinação de busca com lista. Prefira os que vêm sem aparência e cuidam de foco e teclado, e escreva o estilo com as suas variáveis. Teste antes de adotar: teclado, leitor de tela e o peso que acrescenta à página",
      },
    ],
    tools: [
      "Ferramentas do navegador: modo de aparelho, contraste e árvore de acessibilidade",
      "Um celular de verdade",
      "Leitor de tela do sistema: NVDA no Windows, VoiceOver no macOS, Orca no Linux",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: layout com CSS",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "web.dev: Learn Accessibility",
        url: "https://web.dev/learn/accessibility",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "W3C WAI: conferência rápida de acessibilidade",
        url: "https://www.w3.org/WAI/test-evaluate/preliminary/",
        free: true,
        lang: "en",
        note: "Um roteiro de verificações que dá para fazer sem ferramenta especial.",
      },
      {
        kind: "curso",
        title: "web.dev: Learn CSS",
        url: "https://web.dev/learn/css",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Envie uma imagem da tela, sem dado de morador, com a tarefa escrita numa frase, e peça cortes em vez de enfeites. A IA julga bem a ordem e mal o contraste e o teclado: esses dois você mede. Recuse sugestão que acrescente cor, sombra ou ícone sem dizer que dúvida ela tira.",
      prompt:
        "Olhe esta tela por cinco segundos e depois me diga o que lembrou. Só use a imagem; não leia o código ainda.\n\n[anexe a imagem em 360 pixels de largura, com nomes inventados]\n\nTarefa da tela, numa frase: [ex.: reservar uma máquina hoje]\n\n1. O que você acha que esta tela faz? Onde tocaria primeiro? Responda antes de ler a minha frase de novo.\n2. Liste tudo que compete com a ação principal e dê a cada item um destino: fica, desce, vai para outra tela, some.\n3. Agrupe os espaços que você enxerga em no máximo cinco tamanhos e aponte onde a distância contradiz o grupo.\n4. Se a tabela virasse lista, quais três informações ficariam na linha e por quê?\n\nAgora o código: [cole o HTML]. Escreva o roteiro do que alguém ouviria num leitor de tela, na ordem do Tab.\n\nVocê tem direito a cinco mudanças, em ordem de efeito, e cada uma precisa remover ou mover algo. Não sugira cor nova, sombra, animação nem biblioteca. Diga o que eu preciso medir por conta própria, porque uma imagem não prova contraste nem foco.",
    },
    challenge:
      "Pegue a pior tela da sua lavanderia e refaça com a receita: frase da tarefa, cinco espaços, uma cor de ação, uma coluna no celular e tabela que vira lista. Percorra só com o teclado e com um leitor de tela, e meça o contraste de cada par de cores. Peça a duas pessoas que reservem no celular delas, em silêncio, e anote onde hesitaram. Entregue antes e depois em 320 pixels e em tela larga, a tabela de contraste, o roteiro do teclado e o que você mudou por causa das duas pessoas.",
    mastery: [
      "Resume a tela numa tarefa e justifica cada elemento por ela.",
      "Mantém espaços e cores dentro de uma escala pequena e nomeada.",
      "Usa a tela inteira só com o teclado, vendo sempre onde está o foco.",
      "Transforma uma tabela larga em lista de celular sem esconder o essencial.",
    ],
    selfCheck: [
      {
        question: "O texto cinza claro ficou elegante, e o contraste deu 3,2 para 1. Posso manter?",
        answer:
          "Em texto comum, não: o nível AA pede 4,5 para 1. A diferença aparece no sol, em tela barata e para quem enxerga menos, que são situações comuns numa lavanderia. Escureça o cinza até passar e use tamanho ou posição para mostrar que a informação é secundária. O valor não se arredonda: 4,49 ainda reprova.",
      },
      {
        question: "Fiz o botão com `<div onClick>` e ele funciona. Qual é o problema?",
        answer:
          "Funciona com mouse e com toque. O Tab não para nele, Enter e espaço não fazem nada, e o leitor de tela o lê como texto solto. Daria para refazer tudo com atributos e código, e o resultado seria um botão pior. O elemento `<button>` já traz foco, teclado, estado desligado e envio de formulário; a aparência você muda no CSS.",
      },
      {
        question: "Por que mexer no servidor, se o assunto é a aparência da tela?",
        answer:
          "Porque a lista do celular mostra três informações e a consulta traz quinze, ou porque a situação da máquina chega como três campos que a tela precisa interpretar. Decidir o que abre a linha define a consulta, o tamanho da resposta e a velocidade em rede móvel. Quem cuida das duas pontas resolve isso uma vez, no lugar certo.",
      },
    ],
  }),
];
