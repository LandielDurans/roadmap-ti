import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_07: Topic[] = [
  defineTopic("fs-arquivo-que-sobe", {
    summary:
      "Receber foto e documento sem passar os bytes pela sua aplicação: o servidor confere quem pede e assina uma autorização curta, e o navegador envia direto ao armazenamento de arquivos.",
    why: "O morador do 31 fotografa a poça embaixo da máquina, e o celular manda nove megabytes por um sinal fraco. Se isso atravessa a ação do servidor, ela fica presa, esbarra no limite do corpo e perde tudo na queda. Se a foto vai para uma coluna do banco, toda cópia de segurança passa a carregá-la. O caminho comum é outro: você autoriza, o navegador entrega em outro lugar e volta para avisar. Essa autorização é um cheque assinado, e o que você esquecer de escrever nele fica em branco para quem o recebeu.",
    subtopics: [
      {
        id: "fs-arquivo-que-sobe--por-onde-nao-passa",
        text: "Por onde não passa: a ação do Next.js aceita 1 MB por padrão e ficaria ocupada durante o envio inteiro; no banco, o arquivo engorda cópia e restauração; guarde na tabela só a ficha dele, com dono, chave, tamanho, tipo e situação",
      },
      {
        id: "fs-arquivo-que-sobe--pedir-autorizacao",
        text: "Pedir a autorização é uma ação como as outras: confere sessão, vínculo com o prédio e direito sobre aquele chamado, limita quantas por hora, grava a ficha como `aguardando` e só então assina; quem assina sem conferir publicou um depósito aberto",
      },
      {
        id: "fs-arquivo-que-sobe--o-que-assinar",
        text: "O que assinar: método, chave, prazo de poucos minutos, tamanho e tipo; confira a lista em `X-Amz-SignedHeaders`, porque no nosso teste o SDK em JavaScript não incluiu o tipo por padrão, e o mesmo endereço aceitou uma página HTML no lugar da foto até usarmos `signableHeaders`",
      },
      {
        id: "fs-arquivo-que-sobe--chave-do-arquivo",
        text: "A chave é sua, sorteada no servidor, como `chegada/{id}`, sem nada do nome original: nome de pessoa em endereço vaza em registro, e nome escolhido por quem envia permite escrever por cima do arquivo de outro",
      },
      {
        id: "fs-arquivo-que-sobe--vale-ate-vencer",
        text: "O endereço vale até vencer, e quantas vezes quiserem: a segunda subida substitui a primeira, inclusive no meio da conferência; por isso copie primeiro, uma vez só por ficha, para uma chave que nenhuma autorização de envio alcança, como `conferindo/{id}`, e confira e publique essa cópia; conferindo em `chegada/` e mudando depois, no nosso teste, o arquivo aprovado virou outro",
      },
      {
        id: "fs-arquivo-que-sobe--progresso",
        text: "Progresso, cancelar e repetir: `XMLHttpRequest` informa quanto já subiu, e `fetch` não tem evento equivalente para o envio; permita desistir, peça uma autorização nova quando a antiga vencer e libere para a sua origem, no armazenamento, só o método e os cabeçalhos que usa",
      },
      {
        id: "fs-arquivo-que-sobe--confirmar-e-limpar",
        text: "Confirmar e limpar: o “terminei” da tela é só um aviso e pode chegar repetido, então só o primeiro faz a cópia, e a ficha volta para `aguardando` se a cópia falhar; o servidor pergunta ao armazenamento se ela existe e com que tamanho; ficha `aguardando` há mais de um dia e arquivo sem ficha são órfãos, e uma tarefa diária apaga os dois",
      },
      {
        id: "fs-arquivo-que-sobe--na-sua-maquina",
        text: "Na sua máquina, um armazenamento que fala o protocolo do S3, como o Garage em contêiner, com a porta presa em `127.0.0.1` e um balde só de estudo; troque endereço e chaves por configuração e rode o mesmo código, testando também o vencido, o maior e o de outra chave",
      },
    ],
    tools: [
      "`@aws-sdk/s3-request-presigner`, para assinar o endereço",
      "Garage em contêiner, na sua máquina",
      "Aba Network, para ver que os bytes não passam pela aplicação",
      "`curl` (no Windows, `curl.exe`), para enviar fora da tela o que a tela não deixaria",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon S3: endereço assinado",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: envio de arquivo",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Garage: primeiros passos",
        url: "https://garagehq.deuxfleurs.fr/documentation/quick-start/",
        free: true,
        lang: "en",
        note: "Os comandos são de terminal Unix; no Windows, use o WSL.",
      },
    ],
    ai: {
      strategy:
        "Trate a autorização como contrato: mostre ao assistente o endereço gerado, sem a assinatura e sem a chave de acesso, e peça que ele diga o que o portador consegue fazer. Exemplo pronto de envio assinado costuma deixar tipo e tamanho de fora. Toda afirmação sobre o que está preso precisa virar um envio de teste recusado.",
      prompt:
        "Leia esta autorização de envio como um advogado do portador: o que ela permite que eu não quis permitir?\n\nParâmetros do endereço, com assinatura e credencial apagadas:\n[método, chave, X-Amz-Expires, X-Amz-SignedHeaders]\nCódigo que a gera:\n[cole sem segredos]\nO que eu pretendia permitir: [ex.: uma foto JPEG de até 10 MB, uma vez, por esta moradora]\n\n1. Faça duas listas: PRESO NA ASSINATURA e SÓ NA MINHA CABEÇA.\n2. Para cada item da segunda lista, descreva o envio que o explora e escreva o teste em Node com `fetch`, usando apenas o meu armazenamento local em [endereço].\n3. Diga o que acontece se o mesmo endereço for usado de novo enquanto eu confiro o arquivo, e depois. E se o “terminei” chegar duas vezes?\n4. Aponte o que falta antes de assinar: sessão, vínculo, limite por pessoa, ficha no banco.\n5. Descreva a limpeza dos órfãos, separando ficha sem arquivo de arquivo sem ficha.\n\nNão sugira aumentar o prazo para resolver envio lento. Se este for o problema, proponha outra saída e o custo dela.",
    },
    challenge:
      "Faça o envio da foto do chamado direto ao armazenamento local, com ficha no banco, progresso e cancelar. Ataque a própria autorização com seis envios: tipo trocado, tamanho maior, chave de outro arquivo, endereço vencido, segundo envio no meio da conferência, com um segundo “terminei”, e pedido de autorização para o chamado de outro prédio. Todos precisam falhar ou não ter efeito. Interrompa um envio na metade e rode a limpeza. Entregue a tabela dos seis casos com o código de resposta de cada um.",
    mastery: [
      "Explica, item por item, o que está preso na assinatura e o que não está.",
      "Mostra que os bytes não passam pela aplicação nem pelo banco.",
      "Impede que o arquivo seja trocado pelo mesmo endereço durante a conferência e depois dela.",
      "Limpa os envios abandonados sem apagar arquivo em uso.",
    ],
    selfCheck: [
      {
        question:
          "O endereço assinado vazou no registro do navegador de alguém. Qual é o tamanho do problema?",
        answer:
          "Do tamanho do que foi assinado: um método, uma chave e o tempo que resta. Quem o tiver pode enviar aquele arquivo até o prazo acabar, sem entrar na conta. Por isso minutos, e não dias. Se for preciso cortar antes, dá para revogar a credencial que assinou, o que derruba todos os endereços dela. Uma credencial só para envios, com permissão mínima, deixa esse corte viável.",
      },
      {
        question: "Por que conferir o tamanho no servidor se ele já foi assinado?",
        answer:
          "Porque a assinatura limita o que podia ser enviado, não prova que algo chegou. A pessoa pode fechar a aba, o envio pode falhar e a tela pode avisar mesmo assim. A pergunta ao armazenamento, feita sobre a cópia, responde o que existe de fato. Ela também pega o caso em que você mudou o código e deixou de assinar o tamanho sem perceber.",
      },
    ],
  }),

  defineTopic("fs-arquivo-depois-que-sobe", {
    summary:
      "Entre o arquivo que chegou e a foto que aparece: conferir o conteúdo de verdade, reduzir, tirar a localização, entregar com endereço que vence e apagar quando o dono for embora.",
    why: "A foto da poça chegou. Dentro dela podem vir a latitude da casa do morador, um tamanho que derruba o servidor ao abrir ou nem ser uma foto: a extensão é só o final do nome, e o tipo informado foi escrito por quem enviou. Mostrar na hora é tentador, porque funciona com todas as fotos que você testou. Entre chegar e aparecer existe uma sala de espera, e é nela que o arquivo vira algo que você aceita servir com o seu nome.",
    subtopics: [
      {
        id: "fs-arquivo-depois-que-sobe--quatro-estados",
        text: "Quatro estados na ficha: `chegou`, `conferindo`, `pronto`, `recusado`; só `pronto` aparece para os outros, e quem enviou vê o andamento e o motivo da recusa em português, sem o texto do erro da biblioteca",
      },
      {
        id: "fs-arquivo-depois-que-sobe--conteudo-de-verdade",
        text: "Conteúdo de verdade: abra a cópia que ninguém mais alcança e compare o formato encontrado com uma lista curta de aceitos; no nosso teste, a `sharp` recusou uma página HTML chamada `foto.jpg`, mas abriu um SVG sem reclamar, e SVG pode carregar script, então a lista precisa existir",
      },
      {
        id: "fs-arquivo-depois-que-sobe--refazer-a-imagem",
        text: "Refaça a imagem em vez de servir a original: decodificar e gravar de novo em WebP deixou para trás o texto que escondemos no fim de um JPEG válido; isso reduz o risco, não o zera, já que a biblioteca também lê entrada hostil e precisa estar em dia",
      },
      {
        id: "fs-arquivo-depois-que-sobe--limites-ao-abrir",
        text: "Limites ao abrir: poucos quilobytes podem virar bilhões de pontos na memória, então fixe `limitInputPixels`, um prazo e o número de imagens por vez, e rode isso no trabalhador à parte, longe do processo que responde às telas",
      },
      {
        id: "fs-arquivo-depois-que-sobe--localizacao-na-foto",
        text: "Localização na foto: o celular pode gravar latitude, hora e modelo no EXIF; a `sharp` descarta esses dados por padrão ao gravar, junto com a orientação, e por isso `autoOrient()` vem antes; prove lendo os metadados do resultado, e apague a original se não houver motivo para guardá-la",
      },
      {
        id: "fs-arquivo-depois-que-sobe--entregar",
        text: "Entregar com porta: balde privado, sua rota confere a permissão na hora e devolve um endereço de leitura que vence em minutos; quem recebeu pode repassar até lá, então documento sensível pede prazo menor ou passagem pela própria aplicação",
      },
      {
        id: "fs-arquivo-depois-que-sobe--nome-ao-baixar",
        text: "Nome seguro ao baixar: monte `Content-Disposition` com um nome limpo e, para acentos, `filename*=UTF-8''`; arquivo que você não refez sai como `attachment`, com `X-Content-Type-Options: nosniff` e, melhor ainda, por outro domínio, para não rodar com os cookies do seu",
      },
      {
        id: "fs-arquivo-depois-que-sobe--apagar-com-o-dono",
        text: "Apagar com o dono: a transação marca a ficha e põe na fila a remoção da original, da cópia conferida, das versões menores e do que estiver em cache; a regra de vencimento do armazenamento serve de rede para o que escapou, e as cópias de segurança têm prazo próprio, que você informa",
      },
    ],
    tools: [
      "Biblioteca `sharp`, fixada numa versão e atualizada de propósito",
      "Conjunto de arquivos de teste: SVG, HTML renomeado, imagem enorme, foto com localização",
      "Leitor de metadados, como o `metadata()` da própria `sharp`",
      "Regra de vencimento do armazenamento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "sharp: documentação",
        url: "https://sharp.pixelplumbing.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: envio de arquivo",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Amazon S3: ciclo de vida dos objetos",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para montar a coleção de arquivos ruins, que é a parte mais trabalhosa. Ele gera o código que cria cada um sem baixar nada de fora. Depois inverta: entregue a sua função de conferência e pergunte que arquivo passaria. Não envie fotos reais de moradores: elas trazem rosto, casa e localização.",
      prompt:
        "Monte uma coleção de arquivos de teste para a minha sala de espera, tudo gerado por código, nada baixado.\n\nAceito: [ex.: JPEG, PNG e WebP até 10 MB e 25 milhões de pontos]\nBiblioteca e versão: [ex.: sharp, versão x]\nMinha função de conferência:\n[cole]\n\nPara cada arquivo da coleção, escreva em Node: como criá-lo, o que ele finge ser, o que a minha função deveria responder e o que ela responde lendo o código que colei.\n\nInclua: extensão que não combina com o conteúdo, SVG, imagem válida com texto no fim, dimensões enormes em poucos bytes, arquivo cortado na metade, foto girada pelo EXIF, foto com localização inventada e arquivo vazio.\n\nDepois:\n- diga qual deles consome mais memória e como limitar;\n- mostre o teste que lê o resultado final e prova que a localização sumiu;\n- aponte o ponto em que um arquivo `recusado` ainda ficaria acessível por endereço direto.\n\nSe a biblioteca já tratar algum caso, prove com a opção e o nome dela, em vez de escrever código novo.",
    },
    challenge:
      "Ponha a sala de espera entre o envio e a tela do chamado. Passe por ela oito arquivos criados por você, entre eles um SVG, uma página HTML renomeada, uma imagem de dimensões absurdas e uma foto com localização inventada. Mostre a ficha de cada um e prove que a versão servida não traz a localização. Tente ver a foto de outro prédio e usar um endereço vencido. Exclua o chamado e mostre que todas as versões sumiram. Entregue a tabela e as provas.",
    mastery: [
      "Decide pelo conteúdo aberto, e não pela extensão ou pelo tipo informado.",
      "Serve a versão refeita, sem localização e na posição certa.",
      "Mantém o arquivo recusado fora do alcance de qualquer endereço.",
      "Apaga todas as versões quando o registro dono é excluído.",
    ],
    selfCheck: [
      {
        question: 'A tela já tem `accept="image/*"`. O que ele garante?',
        answer:
          "Nada para o servidor. É uma ajuda para a janela de escolha mostrar os arquivos prováveis, e a pessoa pode trocar o filtro. Quem envia por fora da tela nem passa por ele. Mantenha, porque melhora a experiência, e decida no servidor abrindo o conteúdo. O mesmo vale para o tipo no cabeçalho, que é um texto escrito por quem enviou.",
      },
      {
        question:
          "Depois de publicar, as fotos de alguns celulares aparecem deitadas. O que aconteceu?",
        answer:
          "A câmera gravou a imagem deitada e anotou no EXIF para girar na hora de mostrar. Ao refazer o arquivo, a biblioteca jogou fora os metadados, e a anotação foi junto. Aplique a rotação antes de gravar, com `autoOrient()`. É um bom lembrete de que limpar metadados tem efeito visível e de que o teste precisa de foto de celular de verdade.",
      },
    ],
  }),

  defineTopic("fs-trabalho-fora-do-clique", {
    summary:
      "Tirar do clique o que pode esperar: uma tabela de tarefas gravada na mesma transação, um trabalhador à parte, repetição com limite, hora marcada e andamento visível na tela.",
    why: "Ana cancela a reserva, e o produto precisa avisar quem está na fila. Se o e-mail sai dentro do clique, ela espera o provedor, e, se ele cair, o cancelamento cai junto. Se sai depois da resposta, uma publicação no segundo errado leva o aviso embora sem deixar rastro. A terceira opção é escrever “avisar o Leo” numa tabela, junto com o cancelamento. Papel escrito não some: outro processo lê, tenta, tenta de novo e, se não der, deixa num canto onde você o encontra.",
    subtopics: [
      {
        id: "fs-trabalho-fora-do-clique--o-que-espera",
        text: "O que pode esperar: e-mail, foto a reduzir, resumo do mês; o que não pode: a própria reserva, a permissão, a resposta que a pessoa está esperando; o critério é se a tela diria a verdade respondendo “feito” ou “recebido, avisamos quando terminar”",
      },
      {
        id: "fs-trabalho-fora-do-clique--depois-nao-e-fila",
        text: "“Depois da resposta” não é fila: o `after` do Next.js roda no mesmo processo, não repete e para se o servidor parar; serve para registrar uma visita, e a própria documentação manda usar tarefa de fundo para e-mail e pagamento",
      },
      {
        id: "fs-trabalho-fora-do-clique--mesma-transacao",
        text: "Na mesma transação: a `aviso_a_enviar` da fase 2 cresce e vira `tarefa`, com tipo e dado, e o `INSERT INTO tarefa` fica ao lado do `UPDATE` do cancelamento; se um for desfeito, o outro também é, e nunca haverá aviso de algo que não aconteceu; a tarefa guarda o id do registro, não uma cópia, porque ele pode ter mudado quando ela rodar",
      },
      {
        id: "fs-trabalho-fora-do-clique--um-pega",
        text: "Um pega, os outros pulam: `FOR UPDATE SKIP LOCKED` com `LIMIT 1` dá uma tarefa diferente a cada trabalhador (quatro deles fizeram 200 tarefas, nenhuma repetida); marque `presa_ate`, para que outro assuma quando o primeiro morrer no meio, e some um em `tentativas` já ao pegar; contando só na hora de anotar a falha, a tarefa que derruba o processo volta para sempre",
      },
      {
        id: "fs-trabalho-fora-do-clique--pode-rodar-duas-vezes",
        text: "Pode rodar duas vezes: o trabalhador cumpre a tarefa e cai antes de anotar, então a próxima tentativa a refaz; escreva cada tarefa de modo que a segunda vez não faça mal, conferindo o que já foi feito ou mandando ao serviço de fora a mesma chave",
      },
      {
        id: "fs-trabalho-fora-do-clique--repetir-e-parar",
        text: "Repetir e parar: espera que dobra com um sorteio no meio, número máximo de tentativas e um canto dos que falharam, com o erro e um botão de tentar de novo, que recebe também a tarefa que morreu na última tentativa sem anotar nada; erro que não melhora com o tempo, como e-mail inexistente, vai direto para o canto",
      },
      {
        id: "fs-trabalho-fora-do-clique--hora-marcada",
        text: "Hora marcada: o servidor costuma viver em UTC, e às 22h30 de São Paulo o dia já virou lá; guarde o fuso do prédio e, com dois servidores, dê à tarefa uma chave única como `fechamento:2027-03-20`, para que só um deles consiga criá-la",
      },
      {
        id: "fs-trabalho-fora-do-clique--andamento-na-tela",
        text: "Andamento na tela: a ação devolve o número da tarefa, a tela mostra esperando, fazendo, pronto ou falhou e sobrevive a um recarregamento; cancelar é um pedido que o trabalhador consulta entre etapas, e o que já saiu, saiu",
      },
      {
        id: "fs-trabalho-fora-do-clique--fila-que-cresce",
        text: "Fila que cresce: vigie a idade da tarefa mais velha, que diz mais que a quantidade; separe a rápida da demorada, para a foto não segurar o lembrete, apague as feitas depois de alguns dias e pense em outra ferramenta quando a medida pedir, não antes",
      },
    ],
    tools: [
      "Tabela `tarefa` no PostgreSQL, com `SKIP LOCKED`",
      "pg-boss, quando a tabela própria começar a pedir recursos",
      "Processo trabalhador separado, com comando próprio para subir",
      "Consulta salva com a tarefa mais velha e as que falharam",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: SELECT, com a parte de SKIP LOCKED",
        url: "https://www.postgresql.org/docs/current/sql-select.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: tarefas de fundo",
        url: "https://nextjs.org/docs/app/guides/background-jobs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Next.js: after e a sua garantia",
        url: "https://nextjs.org/docs/app/api-reference/functions/after",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pg-boss: fila sobre PostgreSQL",
        url: "https://pgboss.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva a primeira versão da fila à mão, porque são poucas linhas e você vai depender delas às três da manhã. Depois peça ao assistente que mate o trabalhador em cada linha do código e conte o que sobra. Se ele sugerir uma ferramenta nova, pergunte qual medida sua de hoje a justifica.",
      prompt:
        "Você vai desligar o meu trabalhador na tomada, uma linha de cada vez.\n\nTabela da fila:\n[cole o CREATE TABLE]\nLaço do trabalhador, com linhas numeradas:\n[cole]\nTarefa mais importante e o efeito dela no mundo: [ex.: manda o e-mail de vaga aberta]\n\nPara cada linha em que o processo pode morrer, preencha:\nlinha | estado da tarefa no banco | o que já aconteceu fora | quem percebe e quando | a retomada repete algum efeito?\n\nDepois responda:\n1. Existe alguma linha em que a tarefa fica presa para sempre? Mostre a consulta que a encontra.\n2. Existe alguma em que o efeito acontece duas vezes? Diga se dá para evitar e, se não der, qual lado do erro prefere e por quê.\n3. Com três cópias do trabalhador, o que muda na sua tabela?\n4. Uma tarefa que sempre falha consegue atrasar as outras?\n\nNão reescreva o trabalhador. Indique no máximo três mudanças, cada uma ligada a uma linha da tabela.",
    },
    challenge:
      "Mova três coisas do clique para a fila: o aviso de vaga, a redução da foto e o fechamento do dia. Prove: desfazer a transação leva a tarefa junto; quatro trabalhadores não repetem nenhuma; matar um deles no meio não perde trabalho; a tarefa que sempre falha vai para o canto sem segurar as outras; e dois servidores na mesma hora criam um fechamento só. Mostre o andamento na tela depois de recarregar. Entregue as provas e a consulta que revela a fila atrasada.",
    mastery: [
      "Grava a mudança e a tarefa juntas, ou nenhuma das duas.",
      "Recupera a tarefa de um trabalhador morto sem intervenção.",
      "Escreve tarefas que toleram rodar duas vezes e mostra a prova.",
      "Cria a tarefa da hora marcada uma vez só, no fuso de quem usa.",
    ],
    selfCheck: [
      {
        question:
          "A tarefa manda o e-mail e só depois marca `feita`. Trocar a ordem resolve o envio dobrado?",
        answer:
          "Troca um erro por outro. Marcando antes, uma queda no meio deixa a tarefa como feita e o e-mail sem sair. Marcando depois, a queda causa um segundo envio. Nenhuma ordem dá uma vez exata entre dois sistemas. Escolha pelo estrago: lembrete dobrado é incômodo, aviso perdido pode custar a vez. Se o provedor aceitar uma chave por mensagem, use o id da tarefa.",
      },
      {
        question:
          "Por que não abrir a transação, fazer o trabalho e fechar, segurando a linha com o `FOR UPDATE`?",
        answer:
          "Para um trabalho de milissegundos, funciona, e a queda solta a linha sozinha. Para reduzir uma foto ou chamar um provedor lento, a transação fica aberta por segundos ou minutos, ocupa uma conexão e atrapalha a limpeza do banco. Marcar a tarefa com prazo e fechar logo libera tudo. O preço é ter de cuidar do prazo vencido.",
      },
    ],
  }),

  defineTopic("fs-email-do-produto", {
    summary:
      "O e-mail como mais uma tela do produto: escrito para ser entendido fora dele, mandado pela fila, com o domínio autenticado, a devolução tratada e a saída da lista em um clique.",
    why: "O aviso de que a secadora liberou chega às 14h e cai no spam, e quem mandou nunca fica sabendo. E-mail não tem tela de erro: sai do seu sistema com “aceito” e desaparece numa caixa que você não vê. Quem decide se ele aparece é o provedor da pessoa, olhando se o domínio provou quem é e como os outros reagiram às mensagens anteriores. O texto pode estar perfeito; a fama do remetente se constrói antes, e se perde com pressa.",
    subtopics: [
      {
        id: "fs-email-do-produto--email-como-tela",
        text: "O e-mail como tela: assunto que já diz o fato (“Secadora 2 livre até 15h”), versão em texto puro junto do HTML, uma ação só e o motivo de a pessoa estar recebendo; muita gente lê apenas a notificação, então a informação não pode morar só no botão",
      },
      {
        id: "fs-email-do-produto--pela-fila",
        text: "Pela fila, com a chave do aviso: `vaga:81:leo` impede criar dois iguais, e um limite por pessoa e por hora segura o laço que mandaria quinhentos; antes de enviar, confira se o aviso ainda faz sentido, porque a vaga pode ter ido embora enquanto ele esperava",
      },
      {
        id: "fs-email-do-produto--caixa-de-mentira",
        text: "Caixa de mentira: o Mailpit recebe tudo na sua máquina e mostra numa página, sem entregar a ninguém; use endereços `.example`, e faça o ambiente de teste recusar qualquer destino fora de uma lista, para a cópia do banco real nunca escrever aos moradores",
      },
      {
        id: "fs-email-do-produto--texto-da-pessoa",
        text: "Texto escrito por pessoas entra como dado: o apelido do vizinho no assunto pode trazer quebra de linha e tentar criar um cabeçalho; o Nodemailer 11 neutralizou a nossa tentativa de acrescentar um destinatário oculto, e o HTML do corpo continua precisando de escape",
      },
      {
        id: "fs-email-do-produto--spf-dkim-dmarc",
        text: "Domínio que prova quem é: SPF lista quem pode enviar por ele, DKIM assina a mensagem e DMARC diz o que fazer quando o endereço visível não combina com nenhum dos dois; o Gmail pede SPF ou DKIM de todos, e os três de quem manda mais de 5.000 por dia",
      },
      {
        id: "fs-email-do-produto--devolucao-e-reclamacao",
        text: "Devolução e reclamação voltam por webhook do provedor: endereço inexistente entra numa lista de não enviar, caixa cheia ganha outra tentativa e quem marcou spam para de receber; mostre na conta “não conseguimos escrever para você”, com o jeito de trocar o endereço",
      },
      {
        id: "fs-email-do-produto--aviso-e-propaganda",
        text: "Aviso e propaganda são coisas separadas: confirmar a reserva faz parte do serviço, e a novidade do mês depende de a pessoa querer; use listas, preferências e, se possível, subdomínios diferentes, para a reclamação de uma não derrubar a entrega da outra",
      },
      {
        id: "fs-email-do-produto--sair-em-um-clique",
        text: "Sair em um clique (RFC 8058): os cabeçalhos `List-Unsubscribe` e `List-Unsubscribe-Post` fazem o provedor mandar um `POST` sem cookie, desde que a assinatura DKIM cubra os dois; a rota identifica a pessoa pelo código do endereço, não redireciona e fica fora da regra de origem, e o `GET` só abre a página, pois leitores automáticos visitam links",
      },
    ],
    tools: [
      "Mailpit em contêiner, com as portas em `127.0.0.1`",
      "Nodemailer, ou o SDK do provedor escolhido",
      "`nslookup -type=TXT`, para conferir os registros do domínio",
      "Mostrar original, no Gmail, para ler o resultado da autenticação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google: diretrizes para quem envia e-mail",
        url: "https://support.google.com/mail/answer/81126",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mailpit: documentação",
        url: "https://mailpit.axllent.org/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Nodemailer: documentação",
        url: "https://nodemailer.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8058: sair da lista em um clique",
        url: "https://www.rfc-editor.org/rfc/rfc8058.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para ler o e-mail como alguém na rua, com o celular na mão, vendo só a notificação. É um leitor útil justamente porque não conhece o seu produto. Para os registros de DNS, use-o como tradutor do que você já publicou, nunca como fonte do valor a publicar: esse vem do painel do seu provedor.",
      prompt:
        "Leia este e-mail em três momentos e me diga o que se perdeu em cada um.\n\nAssunto: [cole]\nPrimeira linha: [cole]\nCorpo em texto puro: [cole, com nomes inventados]\nQuando ele é enviado e o que a pessoa deve fazer: [descreva]\n\nMomento 1, notificação do celular: você vê remetente, assunto e umas seis palavras. O que entendeu? Precisa abrir?\nMomento 2, aberto às pressas: qual é a ação? O que acontece se eu não fizer nada? Há mais de uma ação disputando?\nMomento 3, três dias depois: o texto ainda é verdade? “Hoje”, “agora” e “sua vez” dizem quando?\n\nDepois troque de papel e seja alguém que nunca pediu este e-mail, porque digitaram o endereço errado: o texto revela algo de outra pessoa? Como faço para parar de receber?\n\nReescreva só o assunto e a primeira linha, em três versões de até 60 caracteres cada, sem ponto de exclamação e sem urgência inventada. Classifique a mensagem como aviso do serviço ou propaganda e defenda a escolha.",
    },
    challenge:
      "Faça três mensagens da lavanderia passarem pela fila até o Mailpit: vaga aberta, resumo semanal e troca de senha. Prove que o mesmo aviso não sai duas vezes, que a vaga já tomada não é anunciada e que um apelido com quebra de linha não cria cabeçalho. Implemente a saída em um clique para o resumo e teste com um `POST` sem cookie e com um `GET`. Simule uma devolução e uma reclamação. Se tiver domínio, leia os registros dele. Entregue as mensagens, em texto puro, e as provas.",
    mastery: [
      "Escreve assunto que informa sem precisar abrir a mensagem.",
      "Impede que o ambiente de teste escreva para uma pessoa real.",
      "Explica o papel de SPF, DKIM e DMARC lendo os registros do próprio domínio.",
      "Para de escrever a quem devolveu, reclamou ou saiu, sem perder o aviso essencial.",
    ],
    selfCheck: [
      {
        question: "O provedor respondeu “aceito”. O que dá para dizer à pessoa?",
        answer:
          "Que a mensagem foi enviada, e não que chegou. Aceito quer dizer que o provedor vai tentar. A devolução pode vir minutos depois, e o spam não avisa ninguém. Na tela, diga para qual endereço foi, ofereça outro caminho e atualize quando a devolução chegar por webhook. Se o aviso decide a vez de alguém, ele também precisa aparecer dentro do produto.",
      },
      {
        question: "O SPF passa, o DKIM passa e o DMARC falha. Como é possível?",
        answer:
          "Os dois primeiros podem ter passado para o domínio do provedor, e não para o seu. O DMARC compara com o domínio que a pessoa vê no remetente, e ele não combinou com nenhum. Configure o provedor para assinar o DKIM com o seu domínio e publique o registro que ele indicar. Depois leia o resultado no original da mensagem recebida.",
      },
    ],
  }),

  defineTopic("fs-servico-de-fora", {
    summary:
      "Depender de um serviço alheio sem cair junto: uma porta só, prazo curto, repetição que não duplica efeito, resposta conferida e uma tela que continua útil quando ele falta.",
    why: "A tela de reservas consulta a previsão do tempo para sugerir o varal. Um dia o serviço passa a responder em trinta segundos, sem erro nenhum. Cada visita prende um pedido, os pedidos ocupam as conexões, e a lavanderia inteira para por causa de um enfeite. Serviço fora do ar é fácil de notar; serviço lento derruba quem espera por ele. A sua parte é decidir de antemão quanto tempo ele merece e o que a pessoa vê quando o tempo acaba.",
    subtopics: [
      {
        id: "fs-servico-de-fora--uma-porta",
        text: "Uma porta por serviço: um módulo com funções no vocabulário do seu produto, como `previsaoDoVaral(predio)`, que esconde endereço, chave e formato; nenhuma tela importa o SDK de fora, e a troca de fornecedor mexe num arquivo só",
      },
      {
        id: "fs-servico-de-fora--prazo",
        text: "Prazo sempre: `fetch(url, { signal: AbortSignal.timeout(2000) })` cobre a conexão e também a leitura do corpo que pinga aos poucos (conferimos os dois casos); escolha pelo que a pessoa aguenta esperar, some os prazos em sequência e nunca chame de dentro de uma transação aberta",
      },
      {
        id: "fs-servico-de-fora--o-que-repetir",
        text: "O que pode repetir: leitura, sim; gravação, só com uma chave que o outro lado reconheça, porque o prazo que venceu não diz se ele fez; duas tentativas com espera sorteada bastam no clique, e três tentativas em cada uma de três camadas viram vinte e sete pedidos",
      },
      {
        id: "fs-servico-de-fora--limite-do-outro-lado",
        text: "O limite do outro lado: 429 e 503 podem trazer `Retry-After`, em segundos ou em data; respeite, guarde a resposta que serve para todos em vez de pedir de novo por visita e conte os seus pedidos para saber quão perto do teto você anda",
      },
      {
        id: "fs-servico-de-fora--conferir-a-resposta",
        text: "Confira a resposta com esquema, como faz com o que vem da tela: campo que sumiu, número que virou texto e página de erro em HTML com status 200 acontecem; aceite campos a mais, exija só os que usa e registre a diferença sem gravar dado pessoal",
      },
      {
        id: "fs-servico-de-fora--chave-e-endereco",
        text: "Chave só no servidor e endereço que não vem da pessoa: chave própria por ambiente, com a menor permissão; se o produto precisar mesmo buscar um endereço digitado, a folha da OWASP sobre SSRF vira leitura obrigatória, porque o servidor alcança redes que ela não alcança",
      },
      {
        id: "fs-servico-de-fora--modo-reduzido",
        text: "Modo reduzido escrito antes: enfeite some em silêncio, informação aparece com a hora da última consulta e ação essencial entra na fila com “vamos concluir quando o serviço voltar”; escolha uma das três por serviço, e nunca mostre zero no lugar de “não sei”",
      },
      {
        id: "fs-servico-de-fora--simular-e-saber",
        text: "Simular e saber primeiro: com o MSW, faça o serviço demorar, responder 503 e mandar lixo, em teste; em uso, registre tempo e erro por serviço, avise a você mesmo quando passar do normal e mantenha escrito o que trocar, por quem e em quantos dias",
      },
    ],
    tools: [
      "`AbortSignal.timeout`, do Node e do navegador",
      "MSW, para imitar o serviço em teste",
      "Zod, na saída da porta",
      "Página de situação do serviço, anotada junto da chave",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MSW: documentação",
        url: "https://mswjs.io/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: Retry-After",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: AbortSignal.timeout()",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: evitar que o servidor busque o que não deve (SSRF)",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente conhece o SDK popular e pode inventar o campo do serviço pequeno. Cole a resposta real, com os dados trocados, e peça o esquema a partir dela. A melhor pergunta não é como integrar, e sim o que a tela mostra em cada modo de falhar: faça-o preencher essa tabela e discorde das linhas em que ele mostrar “erro inesperado”.",
      prompt:
        "Vamos planejar a ausência deste serviço antes da presença dele.\n\nServiço e para que serve no meu produto: [ex.: previsão do tempo, sugere usar o varal]\nOnde é chamado: [no clique, na página, na fila]\nResposta real de exemplo, com dados trocados:\n[cole]\nTela que depende dele: [descreva]\n\nPreencha uma linha para cada situação: demora 30 segundos, recusa a conexão, 401, 429 com Retry-After, 500, 200 com HTML, campo que eu uso ausente, valor absurdo.\nColunas: o que o meu código percebe | em quanto tempo | tenta de novo? por quê | o que a pessoa lê, com as palavras exatas | o que fica registrado.\n\nRegras:\n- “Algo deu errado” não é aceito em nenhuma célula.\n- Se a chamada grava alguma coisa do outro lado, diga como saber se gravou quando o prazo vence.\n- Marque as linhas em que a melhor tela é não mostrar nada.\n\nEncerre com a assinatura da função que o resto do produto vai enxergar, com um tipo de retorno em que a ausência esteja escrita. Não escreva o miolo dela.",
    },
    challenge:
      "Ligue a lavanderia a um serviço público gratuito e documentado, como uma previsão do tempo, por uma porta só. Com o MSW, simule lentidão, 503 com `Retry-After`, resposta em HTML e campo ausente, e mostre a tela em cada caso. Meça o tempo da página com o serviço normal, lento e fora do ar: os três devem ficar dentro do limite que você escreveu antes. Entregue as medidas, a tabela de falhas com os textos e uma página com o plano para trocar de fornecedor.",
    mastery: [
      "Mostra que a página responde no prazo com o serviço parado.",
      "Explica quais chamadas podem repetir e o que acontece quando o prazo vence no meio.",
      "Recusa resposta fora do esquema sem quebrar a tela.",
      "Diz qual serviço falhou antes que alguém reclame.",
    ],
    selfCheck: [
      {
        question: "O prazo venceu ao criar um registro no serviço de fora. Ele foi criado?",
        answer:
          "Você não sabe, e o código precisa admitir isso. O pedido pode ter morrido na ida ou a resposta na volta. Com uma chave de repetição aceita por eles, mande de novo com a mesma chave. Sem ela, consulte pelo seu identificador antes de repetir. Se nem isso existir, registre como duvidoso e deixe uma tarefa conferir, em vez de contar com a sorte.",
      },
      {
        question:
          "Por que não guardar a última resposta boa e usá-la para sempre quando o serviço cair?",
        answer:
          "Porque a idade muda o sentido. A previsão de ontem engana, e a lista de feriados do ano serve por meses. Decida por dado até quando a cópia ainda ajuda e mostre a hora dela. Passado esse limite, dizer que não há informação é mais útil. E não use cópia velha para decidir permissão ou pagamento.",
      },
    ],
  }),

  defineTopic("fs-webhook-que-chega", {
    summary:
      "Uma porta para outra máquina bater: conferir a assinatura sobre os bytes recebidos, guardar e responder rápido, tratar repetição e desordem e descobrir o aviso que nunca veio.",
    why: "O provedor de pagamento avisa que a cobrança do 45 foi paga. O endereço que recebe isso é público, sem login, e quem o conhece pode escrever “pago” também. Além de falso, o aviso pode vir duas vezes, chegar depois do estorno ou não chegar. Programar para o caso feliz leva uma tarde e funciona na demonstração. A diferença aparece no fechamento do mês, quando a lista do provedor e a sua não batem e ninguém sabe desde quando.",
    subtopics: [
      {
        id: "fs-webhook-que-chega--porta-para-maquina",
        text: "Porta para máquina: rota própria por provedor, só `POST`, com limite de tamanho, fora da exigência de sessão e da regra de origem do site, porque ali quem prova a identidade é a assinatura; inscreva-se só nos eventos que você usa",
      },
      {
        id: "fs-webhook-que-chega--corpo-cru",
        text: "Assinatura sobre o corpo cru: leia com `await request.text()`, confira e só depois faça `JSON.parse`; refazer o JSON muda um espaço e a conta não fecha; compare com `timingSafeEqual`, que exige tamanhos iguais e lança erro quando não são",
      },
      {
        id: "fs-webhook-que-chega--o-que-esta-assinado",
        text: "O que está assinado muda por provedor: o Stripe e o padrão Standard Webhooks incluem horário e corpo; na documentação do Mercado Pago, a conferência usa `x-signature`, `x-request-id` e o id do dado, sem o corpo, então o resto do texto não prova nada e o pagamento é consultado na API",
      },
      {
        id: "fs-webhook-que-chega--horario",
        text: "O horário entra na conta e na regra: aviso assinado há mais de cinco minutos é recusado, o que limita o reenvio de um aviso verdadeiro capturado; cinco é a tolerância padrão das bibliotecas do Stripe, e o relógio do seu servidor precisa estar certo",
      },
      {
        id: "fs-webhook-que-chega--guardar-e-responder",
        text: "Guardar e responder: conferiu, grave na mesma transação o aviso em `aviso_recebido` (corpo e id do evento) e a tarefa que vai tratá-lo, e só então responda 200; separados, uma queda no meio deixa o aviso guardado e ninguém para tratar, e a repetição é descartada como já vista; o Mercado Pago espera 22 segundos e tenta de novo a cada 15 minutos, e o Stripe insiste por até três dias em produção (documentação lida em dezembro de 2026)",
      },
      {
        id: "fs-webhook-que-chega--repetido-e-fora-de-ordem",
        text: "Repetido e fora de ordem: a chave `(provedor, evento_id)` com `ON CONFLICT DO NOTHING` deixa passar um de dez iguais, e a ordem não é garantida; trate o aviso como “algo mudou nesta cobrança”, busque o estado atual no provedor e aplique só as mudanças que a sua máquina de estados aceita",
      },
      {
        id: "fs-webhook-que-chega--aviso-perdido",
        text: "Aviso perdido: uma conferência diária lista no provedor o que mudou nas últimas 48 horas e compara com o banco; ela trata a diferença pelo mesmo código do aviso e registra quantas achou, porque um número que cresce denuncia a porta quebrada",
      },
      {
        id: "fs-webhook-que-chega--maquina-e-segredo",
        text: "Na sua máquina e na troca de segredo: a ferramenta de linha de comando do provedor ou um túnel temporário entrega em `localhost`, com segredo próprio de teste; para trocar o segredo sem perder aviso, aceite o novo e o velho por um tempo, confira os dois e retire o velho com data marcada",
      },
    ],
    tools: [
      "`node:crypto`, com `createHmac` e `timingSafeEqual`",
      "Biblioteca oficial do provedor, para conferir a assinatura",
      "Tabela `aviso_recebido` e a fila de tarefas",
      "Aplicativo de linha de comando do provedor, em ambiente de teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Stripe: receber webhooks",
        url: "https://docs.stripe.com/webhooks",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "especificacao",
        title: "Standard Webhooks: assinatura aberta",
        url: "https://www.standardwebhooks.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mercado Pago: notificações por webhook",
        url: "https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente um remetente mal-intencionado para a sua própria porta, em teste, em vez de pedir a porta. O código que ele escreve para conferir assinatura costuma ler o corpo já interpretado; procure isso primeiro. Quando ele afirmar prazo ou número de tentativas de um provedor, exija a página, porque cada um tem os seus.",
      prompt:
        "Escreva um remetente de teste, em Node, que bata na minha porta local de webhook de todos os jeitos errados.\n\nEndereço: http://localhost:[porta]/[rota] (recuse gerar para qualquer outro endereço)\nEsquema de assinatura, copiado da documentação do provedor: [cole a descrição]\nSegredo: lido da variável de ambiente [nome], nunca escrito no código\nMáquina de estados que o aviso altera: [liste estados e passagens]\n\nCasos, um por função, cada um dizendo o status que eu devo responder e o que deve mudar no banco:\n1. certo\n2. corpo alterado em um espaço depois de assinado\n3. assinatura certa com horário de uma hora atrás\n4. assinatura de outro segredo, e assinatura com tamanho errado\n5. o mesmo evento dez vezes ao mesmo tempo\n6. estorno antes do pagamento\n7. evento de um tipo que eu não conheço\n8. corpo de 5 MB\n9. segredo antigo durante a troca, e depois da data de retirada\n\nNo fim, imprima uma tabela com esperado e obtido. Não escreva a porta: quero descobrir as falhas da minha.",
    },
    challenge:
      "Construa a porta de avisos de pagamento em ambiente de teste e um remetente seu que a ataque. Prove: corpo alterado, horário velho e segredo errado são recusados; dez avisos iguais mudam o estado uma vez; estorno antes do pagamento termina no estado certo. Desligue a porta durante três avisos e mostre a conferência diária achando os três. Troque o segredo com avisos chegando, sem recusar nenhum verdadeiro. Entregue a tabela de casos e o registro da conferência.",
    mastery: [
      "Confere a assinatura nos bytes recebidos e recusa o horário velho.",
      "Responde rápido e trata depois, sem perder o aviso se o processo cair.",
      "Chega ao estado certo com avisos repetidos e fora de ordem.",
      "Descobre no dia seguinte o aviso que não veio.",
    ],
    selfCheck: [
      {
        question:
          "O tratamento falha por um defeito seu. Responder 500 para o provedor tentar de novo é uma boa ideia?",
        answer:
          "Funciona por um tempo e entrega a sua fila na mão deles. As tentativas se espaçam, têm fim, e um dia ruim pode desativar a porta. Se o aviso foi conferido e guardado, com a tarefa dele, responda 200 e repita do seu lado, com o seu prazo e o seu registro. Deixe o erro 5xx para quando nem guardar foi possível, porque aí a nova tentativa é o que salva.",
      },
      {
        question:
          "Se a assinatura confere, por que ainda consultar o provedor antes de marcar como paga?",
        answer:
          "Porque a assinatura prova quem escreveu, não que aquilo ainda vale. O aviso pode ser antigo, ter passado na frente de outro ou não trazer o corpo dentro da assinatura. Consultar mostra o estado de agora, com valor e moeda para comparar com a sua cobrança. Custa uma chamada, feita pela fila, sem ninguém esperando na tela.",
      },
    ],
  }),

  defineTopic("fs-cobrar-em-ambiente-de-teste", {
    summary:
      "Cobrar sem dinheiro de verdade: cobrança como máquina de estados no seu banco, página do provedor para o cartão não passar por você e o aviso do servidor como única prova de pagamento.",
    why: "O morador do 52 compra cinco fichas da secadora, paga, e a internet cai antes de a tela voltar. Ele pagou e não tem ficha. No dia seguinte, outro descobre que abrir `/pagamento/sucesso` direto no navegador libera cinco de graça. Os dois casos nascem da mesma confusão: tratar a volta da tela como prova. O ambiente de teste do provedor deixa você errar assim quantas vezes quiser, com cartão de mentira e o fluxo inteiro, inclusive o estorno.",
    subtopics: [
      {
        id: "fs-cobrar-em-ambiente-de-teste--maquina-de-estados",
        text: "Máquina de estados na tabela `cobranca`: `criada`, `aguardando`, `paga`, `vencida`, `estornada`; cada passagem é um `UPDATE` que cita no `WHERE` os estados de origem aceitos, e o estorno aceita `paga` e também `aguardando`, porque o aviso dele pode chegar primeiro; com zero linhas, leia o estado: se já é o destino, alguém passou antes; se é outro, registre e investigue",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--pagina-do-provedor",
        text: "Página do provedor: a pessoa sai para pagar lá e volta, e o número do cartão nunca toca o seu formulário, o seu servidor nem o seu registro; as obrigações de quem cobra com cartão continuam existindo e pedem orientação profissional antes do primeiro pagamento real",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--valor-no-servidor",
        text: "Valor no servidor, em centavos inteiros: a tela manda o que a pessoa escolheu, nunca quanto custa; o preço sai da tabela, é gravado na cobrança antes de chamar o provedor e é comparado, com a moeda, quando o aviso chega",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--uma-intencao-uma-cobranca",
        text: "Uma intenção, uma cobrança: grave primeiro, chame o provedor com o id da cobrança como chave de repetição e guarde o id que voltar; no clique duplo ou na queda no meio, a segunda chamada encontra a primeira em vez de cobrar de novo",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--volta-nao-prova",
        text: "A volta da tela não prova nada: ela pode não acontecer, e qualquer um pode digitar o endereço; mostre “confirmando o pagamento” e consulte a sua cobrança, que muda pelo aviso; a entrega da ficha acontece uma vez, na mesma transação que marca `paga`",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--pix-que-vence",
        text: "Pix que vence: mostre o código, o botão de copiar e até quando vale, segundo o servidor; o pagamento é confirmado fora da sua tela, então ela espera pelo aviso; decida antes o que fazer se a confirmação chegar quando você já marcou `vencida`: entregar ou devolver",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--estorno",
        text: "Estorno é outro pedido, com vida própria: pode demorar e pode falhar, então a tela diz “devolução pedida” até o aviso confirmar; registre quem pediu, quanto e por quê, some as devoluções parciais e recuse passar do valor pago; o que fazer com a ficha já usada é regra sua",
      },
      {
        id: "fs-cobrar-em-ambiente-de-teste--duas-listas",
        text: "Duas listas no fim do dia: some as pagas do provedor e as suas, e investigue as que só existem de um lado ou têm valor diferente; use chaves separadas para teste, faça o programa parar se achar uma chave de produção no ambiente de estudo e não use cartão real em teste",
      },
    ],
    tools: [
      "Ambiente de teste do provedor escolhido, com chaves só dele",
      "Página de pagamento hospedada pelo provedor",
      "Cartões de teste publicados na documentação dele",
      "Consulta que compara a sua lista com a do provedor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Stripe: ambientes de teste",
        url: "https://docs.stripe.com/sandboxes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Stripe Checkout",
        url: "https://docs.stripe.com/payments/checkout",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Stripe: entregar o que foi pago",
        url: "https://docs.stripe.com/checkout/fulfillment",
        free: true,
        lang: "pt-BR",
        note: "Explica por que a página de volta não basta.",
      },
      {
        kind: "documentacao",
        title: "Mercado Pago: Checkout Pro",
        url: "https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/overview",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dinheiro pede desenho antes de código. Peça ao assistente que percorra a sua máquina de estados procurando passagens sem dono: quem muda, com qual prova, e o que acontece se vier duas vezes. Nunca cole chave de API nem dado de cartão, mesmo de teste, e leve dúvida de imposto, contrato ou norma de cartão a um profissional.",
      prompt:
        "Audite a minha máquina de estados de cobrança como quem procura dinheiro perdido. É ambiente de teste; não há valor real.\n\nEstados: [liste]\nPassagens: [de | para | quem dispara | qual prova | o que a pessoa ganha ou perde]\nProvedor e recurso: [ex.: página hospedada, ambiente de teste]\n\n1. Ache cada passagem cuja prova possa ser fabricada pela própria pessoa e diga como.\n2. Ache cada par de estado e aviso sem resposta escrita. Ex.: aviso de pago numa cobrança vencida.\n3. Conte a história destas quatro pessoas e diga em que estado cada uma termina e o que tem na mão: pagou e fechou a aba; clicou em pagar duas vezes; pagou depois do prazo; pediu devolução e usou a ficha antes de ela sair.\n4. Escreva a consulta que acha: paga sem ficha entregue, ficha entregue sem paga e cobrança parada há mais de um dia.\n5. Diga quais decisões não são de código e quem deveria tomá-las.\n\nResponda em tabelas. Se alguma regra depender do provedor, escreva CONFIRMAR NA DOCUMENTAÇÃO em vez de supor.",
    },
    challenge:
      "Venda fichas da secadora no ambiente de teste, com página do provedor e webhook. Prove sete casos: pagamento certo; cartão de teste recusado; aba fechada depois de pagar; página de sucesso aberta à mão; clique duplo; valor alterado no formulário; e estorno. Simule também o aviso que chega depois do vencimento. Rode a conferência das duas listas com uma diferença plantada. Entregue o desenho dos estados, a tabela dos casos com o que a pessoa tem na mão ao final e nenhuma chave no repositório.",
    mastery: [
      "Entrega o que foi vendido só com o aviso conferido, uma vez.",
      "Mostra que mudar o valor na tela não muda a cobrança.",
      "Explica o destino do pagamento atrasado e do estorno que falha.",
      "Acha sozinho a cobrança que só existe de um lado.",
    ],
    selfCheck: [
      {
        question:
          "A pessoa volta para a página de sucesso e o aviso ainda não chegou. O que mostrar?",
        answer:
          "Que o pagamento está sendo confirmado, com o número da cobrança e a promessa de avisar. A página consulta o estado no seu banco e muda sozinha quando ele mudar. Se demorar, o seu servidor pode perguntar ao provedor pela cobrança, pelo mesmo caminho do aviso. O que ela não faz é marcar como paga porque alguém chegou naquele endereço.",
      },
      {
        question: "Por que a ficha precisa ser entregue na mesma transação que marca `paga`?",
        answer:
          "Para não existir o meio do caminho. Se a marca é gravada e o processo cai antes da ficha, o próximo aviso encontra a cobrança já paga, não faz nada, e a pessoa fica sem o que comprou. Juntas, ou as duas acontecem ou nenhuma, e a repetição resolve. Quando a entrega é fora do banco, grave no lugar dela uma tarefa na fila.",
      },
    ],
  }),
];
