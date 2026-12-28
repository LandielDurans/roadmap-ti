import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const FS_FASE_00: Topic[] = [
  defineTopic("fs-caminho-de-um-clique", {
    summary:
      "Seguir uma ação do começo ao fim: o que acontece no navegador, no servidor e no banco de dados quando alguém toca em Reservar, o que volta para a tela e onde olhar quando a resposta não chega.",
    why: "Uma moradora toca em Reservar, a tela congela e ela toca de novo. A reserva entrou ou não entrou? Quem só conhece a tela responde “deu erro”. Quem conhece o caminho sabe que há três lugares envolvidos, que a gravação pode ter dado certo mesmo sem resposta e que existe um lugar para conferir. Esse mapa é a base de todo o resto: cada tópico desta área cuida de um trecho dele.",
    subtopics: [
      {
        id: "fs-caminho-de-um-clique--tres-lugares",
        text: "Três lugares, três papéis: o navegador mostra a página e recolhe o que a pessoa faz; o servidor é um programa em outro computador que recebe o pedido e decide; o banco de dados é o programa que guarda e devolve a informação",
      },
      {
        id: "fs-caminho-de-um-clique--duas-viagens",
        text: "Cada ação são duas viagens: o pedido sai do navegador para o servidor e a resposta faz a volta. O servidor não procura o navegador por conta própria neste modelo: sem pedido, não há resposta",
      },
      {
        id: "fs-caminho-de-um-clique--seis-passos",
        text: "Os seis passos de uma reserva: clicar e enviar, no navegador; conferir se o horário está livre, no servidor; gravar, no banco; responder, no servidor; mostrar, no navegador. Mostrar antes de gravar é prometer o que ainda não existe",
      },
      {
        id: "fs-caminho-de-um-clique--quem-confere",
        text: "Quem confere de verdade é o servidor: a tela roda no aparelho da pessoa e pode ser alterada por ela, então o aviso “horário ocupado” do navegador é gentileza, e o do servidor é a regra",
      },
      {
        id: "fs-caminho-de-um-clique--tela-travada",
        text: "Tela travada não diz onde parou: se o pedido se perdeu na ida, nada foi gravado; se a resposta se perdeu na volta, a reserva já existe. Por isso a primeira atitude é consultar a lista, e não clicar outra vez",
      },
      {
        id: "fs-caminho-de-um-clique--onde-olhar",
        text: "Onde olhar, nesta ordem: a aba Rede das ferramentas do navegador (tecla F12) mostra se o pedido saiu e o que voltou; o registro do servidor, as linhas que o programa escreve enquanto trabalha, mostra se ele chegou; a tabela no banco mostra se foi gravado",
      },
      {
        id: "fs-caminho-de-um-clique--palavras",
        text: "Seis palavras que voltam em todos os tópicos: endereço (para onde o pedido vai), pedido, resposta, código de resposta (o número que resume o resultado, como 200 para deu certo), tabela e registro",
      },
      {
        id: "fs-caminho-de-um-clique--trabalho-full-stack",
        text: "O que faz uma pessoa full stack: leva uma funcionalidade pequena por todas as camadas, da tela à tabela, e responde por ela funcionando. Não precisa dominar cada camada como quem vive só nela; precisa saber onde uma encosta na outra",
      },
    ],
    tools: [
      "Navegador com as ferramentas de desenvolvedor (tecla F12), aba Rede",
      "Papel e caneta, para desenhar os três lugares",
      "Um site qualquer que você já usa, só para observar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: como a web funciona",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: visão geral de cliente e servidor",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview",
        free: true,
        lang: "en",
        note: "A parte “Anatomy of a dynamic request” segue um pedido até o banco e de volta.",
      },
      {
        kind: "documentacao",
        title: "MDN: visão geral do HTTP, o combinado entre navegador e servidor",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como parceira de detetive: ela inventa o defeito e você diz onde olhar. Não peça a explicação pronta do caminho; desenhe o seu primeiro e peça que ela procure o passo que faltou.",
      prompt:
        "Vamos treinar investigação. Eu estou começando e conheço três lugares: navegador, servidor e banco de dados.\n\nCena: a lavanderia de um prédio em que moradores reservam máquina pelo celular.\n\nSorteie um defeito em segredo, em um destes pontos: o pedido não saiu; o pedido saiu e o servidor recusou; gravou e a resposta se perdeu; respondeu e a tela não mostrou.\n\nRegras:\n1. Conte só o que a moradora vê na tela, em duas frases.\n2. Eu posso fazer até quatro perguntas do tipo “o que aparece em [aba Rede, registro do servidor ou tabela]?”. Responda só o que se veria ali.\n3. Não diga se estou perto. Espere o meu palpite, com a pista que me convenceu.\n4. No fim, diga qual pergunta resolveria mais rápido e por quê.\n5. Fale sem jargão: se precisar de uma palavra técnica nova, explique na mesma frase.\n\nMeu desenho do caminho, para você corrigir antes de começar: [descreva os seis passos com o lugar de cada um].",
    },
    challenge:
      "Escolha um site em que você já tem conta e faça uma ação que grava algo sem importância, como salvar um item numa lista. Antes, abra a aba Rede e limpe a lista de pedidos. Entregue um desenho com os três lugares e as setas numeradas, a linha do pedido que gravou com o código da resposta e três frases: o que teria acontecido se a internet caísse antes do pedido, durante a gravação e antes da resposta. Não copie para o desenho nenhum dado pessoal que aparecer ali.",
    mastery: [
      "Desenha os seis passos de uma ação e escreve em que lugar cada um acontece.",
      "Explica por que uma tela travada não prova que nada foi gravado.",
      "Escolhe onde olhar primeiro a partir do que a pessoa relatou.",
      "Acha na aba Rede o pedido de uma ação e lê o código da resposta.",
    ],
    selfCheck: [
      {
        question:
          "A tela ficou girando e a moradora fechou a página. Dá para afirmar que a reserva não entrou?",
        answer:
          "Não. O navegador só sabe que a resposta não chegou. Se a falha foi na ida, nada foi gravado; se foi na volta, a linha já está no banco e outra pessoa que abrir a lista vai vê-la. A única forma de saber é consultar o que está gravado. Mais adiante você aprende a fazer com que repetir o clique não crie uma segunda reserva.",
      },
      {
        question:
          "Se a tela já esconde os horários ocupados, por que o servidor precisa conferir de novo?",
        answer:
          "Porque a tela mostra uma foto antiga. Entre a lista aparecer e o toque em Reservar, outra pessoa pode ter pego o horário. Além disso, qualquer um consegue enviar um pedido sem passar pela sua página. O servidor recebe os pedidos de todo mundo, no momento em que chegam, e é ali que a regra vale.",
      },
      {
        question:
          "Na aba Rede, o pedido aparece com resposta 200, mas a lista na tela não mudou. Em qual lugar está o problema?",
        answer:
          "O mais provável é o último passo, no navegador: o servidor recebeu e respondeu que deu certo, e a página não usou a resposta para se atualizar. Recarregue: se a reserva aparecer, gravar funcionou e o defeito está em mostrar. Se não aparecer, o servidor disse “deu certo” sem ter gravado, e o próximo lugar a olhar é a tabela.",
      },
    ],
  }),

  defineTopic("fs-oficina-pronta", {
    summary:
      "Preparar o computador para programar: editor, terminal, Node.js, Git e uma pasta de projeto que outra pessoa consegue baixar e rodar, com o que não deve ser publicado separado desde o primeiro dia.",
    why: "O primeiro obstáculo costuma aparecer antes da primeira linha de código: o programa não é encontrado, a porta está ocupada, a pasta só funciona no computador de quem criou. São problemas pequenos com mensagens assustadoras. Resolver isso uma vez, entendendo o que cada peça faz, evita que toda aula seguinte comece com meia hora de conserto. E separar segredos e arquivos pesados antes do primeiro registro é muito mais fácil do que tirá-los depois.",
    subtopics: [
      {
        id: "fs-oficina-pronta--editor-e-terminal",
        text: "Editor e terminal: o editor, como o VS Code, escreve arquivos de texto; o terminal é a janela em que você dá ordens digitando. `pwd` diz em que pasta você está, `ls` lista, `cd nome` entra, `mkdir -p lavanderia/publico` cria pasta dentro de pasta e `mv` muda de lugar. No Windows, use o Git Bash, que vem com o Git, para que esses comandos sejam os mesmos",
      },
      {
        id: "fs-oficina-pronta--node-lts",
        text: "Node.js: o programa que executa JavaScript fora do navegador. Baixe a versão marcada como LTS (suporte longo) no site oficial e confira com `node -v`. Esta área usa recursos do Node 26, que é LTS; quem tiver outra versão verá avisos nos tópicos em que isso muda o comando",
      },
      {
        id: "fs-oficina-pronta--package-json",
        text: '`package.json` é a ficha do projeto: nome, comandos e bibliotecas. `npm init -y` cria uma, e `npm pkg set type=module` liga o modo de módulos usado aqui. Em `scripts`, `"dev": "node --watch servidor.js"` faz `npm run dev` reiniciar o programa a cada arquivo salvo',
      },
      {
        id: "fs-oficina-pronta--arquivo-de-trava",
        text: "Biblioteca é código pronto que o `npm install` baixa para `node_modules`. O `package.json` anota a faixa aceita e o `package-lock.json`, o arquivo de trava, anota a versão exata. Rode `npm install` uma vez mesmo sem biblioteca nenhuma: é ele que cria a trava, e sem ela o `npm ci` para com erro. A trava entra no repositório, a pasta do projeto com o histórico do Git; a `node_modules`, não: `npm ci` a refaz igual em qualquer máquina",
      },
      {
        id: "fs-oficina-pronta--gitignore-primeiro",
        text: "Antes do primeiro registro, crie o `.gitignore`, a lista do que o Git deve fingir que não vê: uma linha `node_modules`, uma `.env` (o arquivo onde vão ficar as senhas) e uma `*.db`. Ele não apaga o passado: arquivo já registrado continua no histórico, mesmo que você o acrescente à lista depois",
      },
      {
        id: "fs-oficina-pronta--commit-ramo-volta",
        text: 'Git guarda fotos do projeto. Na primeira vez, diga quem assina: `git config --global user.name "Bia"` e `git config --global user.email "bia@example.com"`; sem isso o primeiro registro é recusado, e o e-mail fica visível em repositório público. `git init` começa, `git status` mostra o que mudou, `git add` escolhe e `git commit -m` registra com uma frase. `git switch -c formulario` abre um ramo, uma linha paralela para tentar; `git restore servidor.js` desfaz o que ainda não foi registrado, e o que foi desfeito assim não volta',
      },
      {
        id: "fs-oficina-pronta--juntar-e-clonar",
        text: "Juntar e copiar: `git switch -` volta ao ramo em que você estava, e `git merge formulario` traz para ele o que foi feito no outro. Na pasta de cima, `git clone lavanderia copia` cria uma segunda pasta só com o que foi registrado; é assim que se descobre o arquivo que faltou",
      },
      {
        id: "fs-oficina-pronta--porta-ocupada",
        text: "Porta é o número em que um programa espera pedidos. `EADDRINUSE` quer dizer que outro já está nela; veja primeiro se não é o seu, esquecido em outra janela. Ache o número do processo com `ss -ltnp` (Linux, em que o Node 26 aparece como `node-MainThread` e o 24, como `MainThread`), `lsof -i :3000 -sTCP:LISTEN` (macOS) ou `netstat -ano` (Windows) e encerre só ele, com `kill 2101` ou, no PowerShell, `taskkill /PID 2101 /F`. `pkill node` derruba todos, inclusive o que estava trabalhando",
      },
      {
        id: "fs-oficina-pronta--ler-o-erro",
        text: "Mensagem de erro se lê em três pontos: o nome e a frase (`Error: Cannot find module`), o primeiro arquivo que é seu, com linha e coluna, e o código entre chaves. As linhas que começam com `node:` são o interior do Node e podem ser puladas na primeira leitura",
      },
      {
        id: "fs-oficina-pronta--sem-instalar",
        text: "Sem permissão para instalar nada? O GitHub Codespaces abre editor, terminal, Node e Git dentro do navegador, num computador emprestado. A conta gratuita tem uma cota mensal de uso: confira a sua na página de cobrança e desligue o ambiente ao terminar. Confira o `node -v` ali também: se vier o 24, `nvm install 26` traz a versão usada aqui",
      },
    ],
    tools: [
      "Node.js, versão LTS",
      "Git (no Windows, com o Git Bash)",
      "VS Code ou outro editor de texto para código",
      "GitHub Codespaces, para quem não pode instalar",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Pro Git, em português: capítulos 1 a 3",
        url: "https://git-scm.com/book/pt-br/v2",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: noções básicas do Git",
        url: "https://docs.github.com/pt/get-started/git-basics",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "ferramenta",
        title: "Node.js: baixar",
        url: "https://nodejs.org/en/download",
        free: true,
        lang: "en",
        note: "Escolha a versão marcada como LTS e o seu sistema.",
      },
      {
        kind: "documentacao",
        title: "Node.js: calendário de versões",
        url: "https://nodejs.org/en/about/previous-releases",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole a mensagem de erro inteira, o comando que você digitou e o sistema que usa; sem os três, o conselho vira chute. Desconfie de sugestão que apaga pasta, usa `--force` ou encerra todos os programas: peça antes o que cada comando faz e como voltar atrás. Tire da mensagem o seu nome de usuário e qualquer senha.",
      prompt:
        "Estou montando a minha oficina de programação e travei.\n\nSistema: [Windows, macOS ou Linux]. Terminal: [Git Bash, PowerShell, outro].\nO que eu queria: [ex.: iniciar o servidor do projeto].\nComando exato: [cole].\nMensagem inteira, sem nome de usuário nem senha: [cole].\nSaída de `node -v`, `npm -v` e `git --version`: [cole].\n\nFaça nesta ordem:\n1. Aponte a única linha da mensagem que importa e traduza para português simples.\n2. Dê até três causas, da mais provável para a menos, e um comando que só OLHA, sem mudar nada, para separar uma da outra.\n3. Pare e espere eu colar o resultado.\n4. Só então proponha o conserto, dizendo o que ele altera e como desfazer.\n\nProibido: apagar pastas, usar `--force`, encerrar programas por nome ou mandar reinstalar tudo sem que o passo 2 tenha apontado para isso.",
    },
    challenge:
      "Monte a pasta `lavanderia` com `package.json`, `.gitignore`, um `servidor.js` que só escreve uma frase e uma pasta `publico` com um `index.html`. Rode `npm install` para criar a trava e registre em dois commits, um deles feito num ramo e trazido de volta com `git merge`. Depois copie o projeto com `git clone` para outra pasta, rode `npm ci` e `npm run dev` e veja se funciona sem nada escondido. Entregue a saída de `git log --oneline`, a de `git status` limpa e a prova de que um `.env` de teste, com uma palavra inventada, não aparece no repositório.",
    mastery: [
      "Cria um projeto do zero e o roda numa segunda pasta a partir do clone.",
      "Explica o papel do `package.json`, do arquivo de trava e da pasta `node_modules`.",
      "Libera uma porta encerrando só o processo que a ocupa.",
      "Aponta, numa mensagem de erro, a linha que é sua e a frase que importa.",
    ],
    selfCheck: [
      {
        question:
          "Você registrou o `.env` ontem e hoje o acrescentou ao `.gitignore`. O segredo está protegido?",
        answer:
          "Não. O `.gitignore` só vale para arquivos que o Git ainda não acompanha. Use `git rm --cached .env` para parar de acompanhar, mas a versão de ontem continua no histórico. Se o repositório já foi publicado, trate o segredo como conhecido e troque-o no serviço de origem. Reescrever o histórico ajuda na limpeza e não desfaz as cópias que outras pessoas já baixaram.",
      },
      {
        question:
          "Por que guardar o `package-lock.json` se o `package.json` já lista as bibliotecas?",
        answer:
          "Porque o `package.json` costuma guardar uma faixa, como `^6.0.2`, que aceita versões mais novas da mesma família. Duas pessoas que instalem em meses diferentes podem receber códigos diferentes. O arquivo de trava registra a versão exata e uma impressão digital de cada pacote, e `npm ci` instala aquilo ou falha avisando que os dois arquivos discordam.",
      },
      {
        question:
          "A porta 3000 está ocupada e um tutorial manda rodar `pkill node`. O que pode dar errado?",
        answer:
          "O comando encerra todos os programas Node do seu usuário, não só o que prende a porta. Se outro projeto estava gravando um arquivo, ele cai junto. Descubra o número do processo que escuta na 3000 e encerre só ele. Se for um programa que você não reconhece, use outra porta em vez de encerrá-lo.",
      },
    ],
  }),

  defineTopic("fs-pagina-que-recolhe-dados", {
    summary:
      "Escrever uma página que mostra uma lista e recebe dados de quem usa: o HTML da reserva, o formulário com nome, rótulo e tipo em cada campo, e o CSS que basta para ler e tocar no celular.",
    why: "Na porta da lavanderia há uma folha em que cada um escreve como quer: “ap 12”, “12B?”, “sábado de manhã”. Um formulário resolve isso quando pede uma coisa por campo e do jeito certo. O nome que você dá a cada campo é o que o servidor vai procurar depois, então a combinação entre as duas pontas começa aqui, em HTML puro, antes de existir servidor.",
    subtopics: [
      {
        id: "fs-pagina-que-recolhe-dados--esqueleto",
        text: 'HTML descreve o que cada pedaço é, com etiquetas que abrem e fecham: `<h1>` para o título, `<p>` para parágrafo, `<ul>` com `<li>` para lista, `<table>` para dados em linhas e colunas. O começo do arquivo leva `<!doctype html>`, `lang="pt-BR"`, `<meta charset="utf-8">` para os acentos e o `<meta name="viewport">` para o celular não encolher a página',
      },
      {
        id: "fs-pagina-que-recolhe-dados--formulario",
        text: "`<form>` junta campos que viajam juntos. `<input>` é um campo, `<select>` com `<option>` é uma lista de escolhas e `<button>` dentro do formulário envia por padrão. Um campo fora do `<form>` aparece na tela e não vai a lugar nenhum",
      },
      {
        id: "fs-pagina-que-recolhe-dados--atributo-name",
        text: 'O atributo `name` é o nome com que o valor viaja: `<input name="apto">` com 12 digitado vira `apto=12`. Campo sem `name` não é enviado, e a tela não avisa. O `id` é outra coisa: serve para a própria página achar o campo',
      },
      {
        id: "fs-pagina-que-recolhe-dados--rotulo-ligado",
        text: '`<label for="apto">Apartamento</label>` ligado ao campo de `id="apto"`: tocar no texto foca o campo, e quem usa leitor de tela ouve o que preencher. O `placeholder`, texto cinza dentro do campo, some ao digitar e não substitui o rótulo',
      },
      {
        id: "fs-pagina-que-recolhe-dados--tipo-e-obrigatorio",
        text: '`type="date"` abre um calendário e entrega sempre `2027-03-20`, mesmo que a tela mostre 20/03/2027; `type="time"` entrega `08:00`; `required` impede o envio vazio. São ajudas do navegador, e o servidor ainda terá de conferir',
      },
      {
        id: "fs-pagina-que-recolhe-dados--envio-sem-javascript",
        text: 'Sem uma linha de JavaScript o formulário já envia: `action` diz o endereço e `method`, a forma. Com `method="get"` os valores aparecem no endereço, como `?apto=12&dia=2027-03-20`, o que serve para busca; com `method="post"` vão no corpo do pedido, o que serve para gravar',
      },
      {
        id: "fs-pagina-que-recolhe-dados--prever-o-envio",
        text: "Preveja o que sai antes de enviar: `Object.fromEntries(new FormData(document.querySelector('form')))`, digitado no Console do navegador, mostra os pares. Tudo chega como texto, caixa de seleção desmarcada não aparece e campo com `disabled` fica de fora",
      },
      {
        id: "fs-pagina-que-recolhe-dados--css-de-leitura",
        text: "CSS diz como aparece. Para esta fase bastam cinco linhas: `max-width: 40rem` e `margin: 0 auto` no corpo para a linha não ficar longa, `font: inherit` nos campos, `padding` para dar área de toque, `gap` para separar um campo do outro e `line-height: 1.5` para o texto respirar",
      },
      {
        id: "fs-pagina-que-recolhe-dados--no-celular",
        text: "Teste estreito: o modo de aparelho das ferramentas do navegador mostra a página com 360 pixels de largura. Se aparecer barra de rolagem para o lado, algo tem largura fixa; se dois botões ficam colados, o polegar vai errar. Depois confira num celular de verdade, porque o teclado cobre metade da tela",
      },
    ],
    tools: [
      "Navegador, com o Console e o modo de aparelho",
      "Editor de texto",
      "MDN, para consultar cada etiqueta",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: formulários web, visão geral",
        url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Forms",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "MDN: o seu primeiro formulário",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Your_first_form",
        free: true,
        lang: "en",
        note: "A seção “Sending form data to your web server” explica o papel do `name`.",
      },
      {
        kind: "documentacao",
        title: "MDN: FormData, os pares que o formulário entrega",
        url: "https://developer.mozilla.org/en-US/docs/Web/API/FormData",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "web.dev: Learn Forms",
        url: "https://web.dev/learn/forms",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escreva o primeiro formulário à mão e use a IA para conferir, um campo por vez. Ela tende a entregar página bonita com campo sem `name` ou sem rótulo; a sua conferência é o `FormData` no Console, não a aparência.",
      prompt:
        "Confira este formulário como se você fosse o servidor que vai recebê-lo. Você não vê a tela: só recebe pares de nome e valor.\n\nPara que serve: [ex.: reservar uma máquina da lavanderia do prédio].\nHTML:\n[cole o formulário]\n\n1. Liste os pares que chegariam se a pessoa preenchesse tudo, no formato `nome=valor`, e os que chegariam se ela deixasse em branco o que não é obrigatório.\n2. Aponte campo que não chegaria e diga o motivo exato.\n3. Para cada campo, diga se o `type` ajuda ou atrapalha quem digita no celular.\n4. Diga quais rótulos não estão ligados ao campo.\n\nNão reescreva o formulário inteiro: mostre só a linha a trocar, antes e depois. Não acrescente biblioteca, classe nem JavaScript. Se um nome de campo for ambíguo para quem lê do outro lado, sugira um e explique.\n\nVou comparar a sua lista do item 1 com o que o Console mostrar; se divergir, eu colo o resultado e você corrige.",
    },
    challenge:
      "Faça a página da lavanderia com título, uma tabela de três reservas inventadas e um formulário com apartamento, dia, máquina (lista de escolhas), início, fim e observação opcional. Antes de abrir, escreva num papel os pares que o envio vai produzir. Abra o arquivo no navegador, preencha e compare com o `FormData` no Console. Entregue o HTML, a previsão, o resultado e duas imagens da página, em 360 pixels e em tela larga, sem rolagem para o lado. Peça a alguém que nunca viu a página para reservar sem ajuda e anote onde parou.",
    mastery: [
      "Prevê os pares que um formulário envia, inclusive os que somem.",
      "Liga cada rótulo ao seu campo e escolhe o tipo certo para dia, hora e lista.",
      "Diz quando usar `get` e quando usar `post` a partir do que a ação faz.",
      "Ajusta a página para 360 pixels sem rolagem para o lado.",
    ],
    selfCheck: [
      {
        question:
          'O campo aparece, a pessoa preenche, e o valor nunca chega. O HTML é `<input id="apto">`. O que falta?',
        answer:
          "Falta o `name`. O `id` identifica o campo dentro da página; quem viaja é o par formado por `name` e valor. Sem ele o navegador ignora o campo no envio e não mostra erro. A forma rápida de descobrir é criar um `FormData` do formulário no Console: o que não aparecer ali não será enviado.",
      },
      {
        question:
          'O `required` e o `type="date"` já impedem dado ruim. O servidor pode confiar no que receber?',
        answer:
          "Não. Essas regras valem só na página, e qualquer pessoa pode apagar o atributo nas ferramentas do navegador ou enviar um pedido sem abrir a página. Elas evitam erro honesto e economizam uma viagem. A conferência que protege os dados fica no servidor, e as duas convivem.",
      },
      {
        question: 'Por que o `type="date"` entrega `2027-03-20` se a tela mostra 20/03/2027?',
        answer:
          "A tela segue o costume de quem olha; o valor segue um formato único, com ano, mês e dia. Assim o servidor não precisa adivinhar se 03/04 é março ou abril. Uma vantagem extra: nesse formato, ordenar como texto é o mesmo que ordenar no tempo. Mostre do jeito da pessoa, envie e guarde do jeito que não deixa dúvida.",
      },
    ],
  }),

  defineTopic("fs-regra-em-javascript", {
    summary:
      "Aprender a programar construindo uma regra só, do primeiro valor à função pronta: dada a lista de reservas de uma máquina, dizer se um horário novo pode entrar.",
    why: "O síndico resolve no olho: “das 9 às 11 não dá, a Bia está das 10 às 12”. Um programa precisa da mesma decisão escrita sem espaço para dúvida, inclusive nos casos que ninguém fala em voz alta: um horário que engole o outro, um que começa quando o outro termina, uma reserva cancelada. É nesse exercício que variável, lista, condição e função deixam de ser vocabulário e viram ferramenta. E é essa função que o servidor vai chamar antes de gravar.",
    subtopics: [
      {
        id: "fs-regra-em-javascript--valor-e-variavel",
        text: 'Valor é o dado: `8` é número, `"31B"` é texto, `true` e `false` respondem sim ou não. `const inicio = 8` dá um nome ao valor. Use `const` por padrão e `let` só quando o nome precisar apontar para outro valor depois',
      },
      {
        id: "fs-regra-em-javascript--objeto-e-lista",
        text: 'Objeto junta o que pertence à mesma coisa: `{ apto: "12", maquina: 1, inicio: 8, fim: 10, cancelada: false }`, e `r.inicio` lê um campo. Lista guarda vários em ordem, entre colchetes; a contagem começa em zero, então `lista[0]` é o primeiro e `lista.length` diz quantos há',
      },
      {
        id: "fs-regra-em-javascript--condicao-e-funcao",
        text: 'Condição escolhe o caminho: `if (fim <= inicio) return "horário inválido"`. Função é uma regra com nome, que recebe valores e devolve um com `return`; depois do `return`, nada mais dela é executado. Resolver primeiro o caso inválido deixa o resto mais simples',
      },
      {
        id: "fs-regra-em-javascript--dois-horarios",
        text: "Dois horários se cruzam quando cada um começa antes de o outro terminar: `a.inicio < b.fim && a.fim > b.inicio`. O sinal é estrito de propósito: 8 às 9 e 9 às 10 só encostam, e as duas pessoas cabem. Comparar apenas os inícios deixa passar 8 às 12 por cima de 9 às 10",
      },
      {
        id: "fs-regra-em-javascript--percorrer-a-lista",
        text: "Percorrer com `for (const r of reservas)`: a cada volta, `r` é uma reserva. Um erro fácil de cometer é responder “ok” dentro do laço, já na primeira que não cruza; só se pode dizer “ok” depois de olhar todas. Pule com `continue` as de outra máquina e as canceladas",
      },
      {
        id: "fs-regra-em-javascript--texto-ou-numero",
        text: 'Texto e número se confundem: `"8" + 1` é `"81"`, e `"10" < "9"` é verdadeiro porque compara letra por letra. O que vem de formulário é texto: converta com `Number(texto)` e confira com `Number.isInteger`, porque `Number("")` dá `0` e `Number("abc")` dá `NaN`. Compare com `===`, que não converte escondido como o `==`',
      },
      {
        id: "fs-regra-em-javascript--map-filter-find-some",
        text: "Quatro atalhos sobre listas, cada um com uma pergunta: `filter` devolve as que passam no teste, `map` transforma cada uma, `find` devolve a primeira ou `undefined` se não houver, e `some` responde se alguma passa. Nenhum deles muda a lista original",
      },
      {
        id: "fs-regra-em-javascript--async-e-await",
        text: "Ler um arquivo ou falar com outro computador demora. Uma função assíncrona, marcada com `async`, devolve uma promessa de resposta, e `await` espera por ela. Esquecer o `await` não dá erro na hora: você recebe `Promise {…}` no lugar da lista, e a condição seguinte dá sempre verdadeiro",
      },
      {
        id: "fs-regra-em-javascript--arquivos-e-pilha",
        text: 'Dividir em arquivos: `export function cruza(…)` em `regra.js` e `import { cruza } from "./regra.js"`, com ponto, barra e extensão. Quando quebrar, leia a pilha do erro, a lista de quem chamou quem: a primeira linha com arquivo seu, como `servidor.js:4:52`, dá a linha e a coluna',
      },
    ],
    tools: [
      "Node.js, com `node regra.js` e `node --watch`",
      "Console do navegador, para experimentar uma linha",
      "Papel quadriculado, para desenhar os horários",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: guia de JavaScript",
        url: "https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide",
        free: true,
        lang: "pt-BR",
        note: "Para esta fase: tipos, controle de fluxo, laços e funções.",
      },
      {
        kind: "curso",
        title: "MDN: programação com JavaScript, módulo para iniciantes",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Node.js: introdução",
        url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça casos de teste, e não a função. Quem escreve a regra é você; a IA serve para lembrar do caso que você esqueceu e para apontar em qual deles o seu código erra. Se ela mostrar a solução, feche e reescreva sem olhar.",
      prompt:
        'Quero escrever sozinho a função `podeReservar(reservas, nova)`, que devolve "ok", "ocupada" ou "horário inválido". Estou aprendendo a programar com ela.\n\nCada reserva é `{ apto, maquina, inicio, fim, cancelada }`, com hora inteira de 0 a 24. Encostar não é cruzar.\n\nMeu código de agora:\n[cole, mesmo que não funcione]\n\nO que fazer:\n1. Escreva dez casos em uma tabela: reservas existentes, reserva nova, resposta esperada. Inclua lista vazia, horário que engole outro, outra máquina, cancelada, fim igual ao início e o conflito que só está na segunda reserva.\n2. Siga o meu código à mão em cada caso e marque só quais falham. Não diga por quê.\n3. Espere a minha explicação de um dos que falharam. Depois diga se ela está certa.\n4. Se eu pedir ajuda, faça uma pergunta sobre uma linha específica.\n\nProibido mostrar a função corrigida, mesmo em pedaços, até eu escrever a palavra “solução”.',
    },
    challenge:
      "Escreva `podeReservar(reservas, nova)` em `regra.js` e, em `provas.js`, uma lista de dez casos com a resposta esperada; o programa percorre a lista e escreve “passou” ou “falhou: esperava X, veio Y”. Depois quebre a função de três jeitos, um por vez: compare só os inícios, troque `<` por `<=` e responda dentro do laço. Entregue os dois arquivos e uma tabela dizendo qual caso pegou cada defeito. Se algum defeito passar sem ser notado, falta um caso: escreva-o.",
    mastery: [
      "Escreve de memória a condição de dois horários que se cruzam e a explica com um desenho.",
      "Escolhe entre `filter`, `map`, `find` e `some` pela pergunta que precisa responder.",
      "Prevê o resultado de comparar texto com número e converte antes de usar.",
      "Acha a linha do defeito lendo a pilha do erro.",
    ],
    selfCheck: [
      {
        question:
          "Uma reserva vai das 8 às 9 e outra das 9 às 10, na mesma máquina. Por que a regra usa `<` e não `<=`?",
        answer:
          "Com `<=`, o fim de uma igual ao começo da outra contaria como choque, e a máquina ficaria parada sem necessidade entre todas as reservas vizinhas. O combinado é que o horário inclui o início e não inclui o fim. Se o prédio quiser uma folga para esvaziar a máquina, isso é outra regra, escrita às claras: some os minutos de folga ao fim.",
      },
      {
        question:
          'O formulário mandou `"10"` e `"9"`, e a regra deixou passar um horário invertido. O que aconteceu?',
        answer:
          'Os dois valores são texto, e texto se compara caractere por caractere: `"1"` vem antes de `"9"`, então `"10" < "9"` é verdadeiro. Converta para número assim que receber, com `Number`, e recuse o que não for inteiro. Horas no formato `08:00` escapam do problema porque têm sempre dois dígitos.',
      },
      {
        question: "O código diz `if (buscarReservas()) recusar()`, e tudo é recusado. Por quê?",
        answer:
          "Se `buscarReservas` é assíncrona, sem `await` ela devolve uma promessa, e uma promessa conta como verdadeira. Falta o `await`. Há um segundo defeito escondido: mesmo com ele, uma lista vazia também conta como verdadeira. A condição certa olha o conteúdo, com `reservas.length > 0` ou com `some`.",
      },
    ],
  }),

  defineTopic("fs-servidor-que-responde", {
    summary:
      "Construir o programa que fica do outro lado do pedido, só com o que o Node já traz: ler método, endereço e corpo, decidir e devolver um código de resposta que diz a verdade.",
    why: "Um framework, a estrutura pronta que muita equipe usa, faz este trabalho em uma linha, e quem começa por ele não sabe o que foi feito. Escrever o servidor uma vez à mão mostra que o pedido chega em pedaços, que o endereço é só texto e que um dado torto derruba o programa para o prédio inteiro. Depois disso, qualquer ferramenta parece um atalho conhecido em vez de mágica.",
    subtopics: [
      {
        id: "fs-servidor-que-responde--criar-e-escutar",
        text: 'O menor servidor: `http.createServer((pedido, resposta) => resposta.end("oi")).listen(3000)`, com `import http from "node:http"`. A função roda uma vez para cada pedido, o programa não termina sozinho e `Ctrl+C` o encerra. O endereço para testar é `http://localhost:3000`, em que `localhost` quer dizer este computador. Para testar sem página, `fetch` é o pedido feito por código: num arquivo `pedir.js`, `const r = await fetch("http://localhost:3000"); console.log(r.status, await r.text())`',
      },
      {
        id: "fs-servidor-que-responde--metodo-e-endereco",
        text: 'Duas perguntas decidem o caminho: `pedido.method` diz a intenção (`GET` para ler, `POST` para criar) e `pedido.url` diz o alvo. O `url` traz a busca junto, como `/reservas?dia=2027-03-20`, então separe com `new URL(pedido.url, "http://localhost").pathname` antes de comparar; no lugar de `pathname`, `searchParams.get("dia")` lê o dia',
      },
      {
        id: "fs-servidor-que-responde--corpo-em-pedacos",
        text: "O corpo chega em pedaços, na ordem, e só está completo no fim: guarde-os numa lista e junte com `Buffer.concat(pedacos).toString()`. Somar cada pedaço como texto estraga acento, porque o “á” ocupa dois bytes e pode ser partido ao meio. O atalho pronto é `json(pedido)`, de `node:stream/consumers`",
      },
      {
        id: "fs-servidor-que-responde--json-de-ida-e-volta",
        text: 'JSON é o texto combinado para levar listas e objetos: `JSON.stringify` transforma em texto antes de enviar e `JSON.parse` desfaz na chegada. Avise o que está mandando no cabeçalho, uma linha de informação que acompanha a resposta: `resposta.setHeader("Content-Type", "application/json; charset=utf-8")`, antes do `end`',
      },
      {
        id: "fs-servidor-que-responde--codigo-que-diz-a-verdade",
        text: "O código resume o resultado: 200 leu, 201 criou, 404 o endereço não existe, 405 o endereço existe e não aceita esse método, 422 o dado chegou inteiro e não serve. Sem dizer nada, o Node responde 200, inclusive quando você devolve uma mensagem de erro. Para mudar, escreva `resposta.statusCode = 422` antes do `end`",
      },
      {
        id: "fs-servidor-que-responde--conferir-antes-de-gravar",
        text: 'Confira antes de guardar, e confira o tipo: `typeof corpo.inicio !== "number"` recusa a falta. Já `!corpo.inicio` recusaria também a meia-noite, porque o zero conta como falso. E `corpo` pode ser `null`, que é um JSON válido: `corpo?.apto` lê sem quebrar',
      },
      {
        id: "fs-servidor-que-responde--memoria-que-some",
        text: "Uma lista numa variável vive na memória do programa: reiniciou, sumiu. Serve para aprender o servidor sem banco e mostra o problema que a tabela vai resolver. Outra consequência: se dois programas iguais rodarem ao mesmo tempo, cada um terá a sua lista",
      },
      {
        id: "fs-servidor-que-responde--mesmo-endereco",
        text: 'Sirva a página e os dados do mesmo lugar: `/` devolve o arquivo `publico/index.html`, lido com `readFile`, e `/reservas` devolve JSON. Assim a página pede `"/reservas"` sem escrever o nome do computador e o navegador não a trata como visita de outro site. Nunca monte o caminho do arquivo com o que veio no endereço: `../` sai da pasta',
      },
      {
        id: "fs-servidor-que-responde--nao-cair",
        text: "Um pedido ruim não pode derrubar os outros: numa função `async`, um erro sem `try` e `catch` encerra o processo do Node, e o prédio inteiro fica sem sistema. Em `try { … } catch (erro) { … }`, o segundo bloco só roda se algo quebrar no primeiro, e o programa continua. Cerque assim o tratamento, escreva o erro no registro com `console.error` e responda 500 com uma frase neutra. Limite também o tamanho do corpo, com 413 para o que passar",
      },
    ],
    tools: [
      "Node.js, módulo `node:http`",
      "Aba Rede do navegador",
      "Um arquivo `pedir.js` com `fetch`, para testar igual em qualquer sistema",
      "`curl`, no Git Bash ou no terminal do Linux e do macOS",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Node.js: anatomia de uma transação HTTP",
        url: "https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction",
        free: true,
        lang: "en",
        note: "Mostra o corpo em pedaços e os erros que derrubam o programa.",
      },
      {
        kind: "documentacao",
        title: "Node.js: referência do módulo http",
        url: "https://nodejs.org/docs/latest/api/http.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MDN: visão geral do HTTP",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Deixe a IA no papel de quem ataca o servidor. Ela propõe pedidos malfeitos, você prevê o código da resposta e só depois executa. Quando ela sugerir trocar tudo por um framework, recuse: a finalidade desta etapa é ver as peças.",
      prompt:
        'Você vai tentar derrubar o meu servidor de estudo, que roda só no meu computador.\n\nEle é feito com `node:http`, sem bibliotecas, e atende `GET /reservas` e `POST /reservas` com corpo `{ "apto": "12", "maquina": 1, "dia": "2027-03-20", "inicio": 8, "fim": 10 }`.\nCódigo:\n[cole]\n\nMonte doze pedidos em `fetch`, num arquivo só que eu rode com `node atacar.js`, imprimindo para cada um: descrição, código esperado e código recebido.\n\nInclua: corpo vazio, JSON quebrado, corpo `null`, lista no lugar de objeto, `inicio` como texto, `inicio` zero (que é válido), endereço com barra no fim, endereço com busca, método não aceito, corpo de 200 mil letras e dois pedidos bons depois dos ruins.\n\nRegras:\n1. O endereço alvo é `http://localhost:3000` e nada mais.\n2. Não corrija o meu código. Para cada falha, diga em uma frase o que a pessoa do outro lado sentiria.\n3. O último pedido bom prova que o servidor continua de pé. Se ele falhar, esse é o primeiro problema a discutir.',
    },
    challenge:
      "Escreva `servidor.js` sem biblioteca, com `GET /`, que entrega a página do tópico anterior, `GET /reservas` e `POST /reservas`, guardando numa lista em memória. Escreva `pedir.js` com oito pedidos em `fetch`: três bons e cinco ruins, cada um com o código esperado. Entregue a saída com os oito acertos, o registro do servidor durante o teste e a prova de que um pedido bom funciona logo depois do JSON quebrado. Reinicie o programa, liste de novo e escreva uma frase sobre o que sumiu.",
    mastery: [
      "Explica por que o corpo precisa ser juntado antes de virar texto.",
      "Escolhe entre 201, 404, 405 e 422 para um caso novo e justifica.",
      "Mantém o servidor de pé depois de JSON quebrado, corpo nulo e corpo enorme.",
      "Mostra o que se perde quando os dados ficam só na memória.",
    ],
    selfCheck: [
      {
        question:
          'O servidor devolve `{ erro: "horário ocupado" }` com código 200. Se a frase está lá, qual é o problema?',
        answer:
          "Quem recebe olha primeiro o código. Com 200, o `fetch` da página marca a resposta como bem-sucedida, a tela limpa o formulário e a pessoa acha que reservou. O registro também fica cheio de sucessos falsos. O código é o resumo em que programas confiam, e o corpo é o detalhe para gente: os dois precisam contar a mesma história.",
      },
      {
        question:
          "Uma reserva à meia-noite é recusada com 422, e `inicio` chegou como 0. Onde está o erro?",
        answer:
          'A conferência provavelmente é `if (!corpo.inicio)`. Em JavaScript, zero, texto vazio e `null` contam como falso, então a pergunta “veio alguma coisa?” respondeu não para um valor bom. Pergunte pelo tipo: `typeof corpo.inicio !== "number"`. Depois confira a faixa, de 0 a 23, em outra linha.',
      },
      {
        question:
          "Um morador mandou um JSON quebrado e, a partir dali, ninguém mais conseguiu usar o sistema. Por quê?",
        answer:
          "`JSON.parse` lançou um erro dentro de uma função assíncrona e ninguém o segurou. O Node encerra o processo nesse caso, e todos os pedidos passam a encontrar a porta fechada. Segure o erro de leitura e responda 400 ou 422; segure também o resto com um `catch` geral que responde 500. Reiniciar sozinho ajuda, mas não substitui isso.",
      },
    ],
  }),

  defineTopic("fs-guardar-em-tabela", {
    summary:
      "Trocar a lista que some por uma tabela que fica: criar, inserir, listar, alterar e apagar com SQL, primeiro no SQLite que vem no Node e depois no PostgreSQL, sem nunca colar texto da pessoa dentro do comando.",
    why: "O caderno da portaria tem uma vantagem sobre a variável do tópico anterior: continua lá depois da queda de luz. A tabela junta as duas coisas, a permanência do papel e a rapidez da memória, e ainda recusa linha incompleta. É também onde nasce um dos defeitos mais antigos da web: montar o comando juntando pedaços de texto, o que deixa um nome digitado virar ordem para o banco. Aprender do jeito certo no primeiro dia custa uma interrogação.",
    subtopics: [
      {
        id: "fs-guardar-em-tabela--linha-coluna-chave",
        text: "Tabela é um conjunto de linhas com as mesmas colunas. Cada coluna tem um tipo, como `INTEGER` para inteiro e `TEXT` para texto, e `NOT NULL` proíbe deixar vazia. A chave primária, `id INTEGER PRIMARY KEY`, dá a cada linha um número próprio, porque dois moradores podem ter reservas idênticas no resto",
      },
      {
        id: "fs-guardar-em-tabela--criar-e-inserir",
        text: "SQL é a língua dos bancos de tabela. `CREATE TABLE IF NOT EXISTS reserva (…)` cria uma vez só, e `INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES (…)` acrescenta uma linha. Escreva os nomes das colunas no `INSERT`: sem eles, uma coluna nova no meio troca os valores de lugar",
      },
      {
        id: "fs-guardar-em-tabela--listar-com-filtro",
        text: "`SELECT inicio, fim, maquina, apto FROM reserva WHERE dia = '2027-03-20' AND cancelada = 0` pede quatro colunas das linhas que passam no filtro. Em SQL, texto vai entre aspas simples, e o igual é um só. Esquecer a cancelada é mostrar como ocupado um horário livre",
      },
      {
        id: "fs-guardar-em-tabela--ordem-pedida",
        text: "Tabela não tem ordem própria: sem `ORDER BY`, o banco devolve como for mais fácil, e a ordem que você viu no teste pode mudar. `ORDER BY inicio, maquina` ordena por hora e desempata pela máquina, para a lista não trocar de posição entre um carregamento e outro",
      },
      {
        id: "fs-guardar-em-tabela--alterar-e-apagar",
        text: "`UPDATE reserva SET cancelada = 1 WHERE id = 7` muda e `DELETE FROM reserva WHERE id = 7` apaga. Sem `WHERE`, atingem a tabela inteira, sem perguntar. Rode antes um `SELECT` com o mesmo `WHERE` e confira depois quantas linhas mudaram: zero quer dizer que aquele `id` não existe",
      },
      {
        id: "fs-guardar-em-tabela--parametro",
        text: 'Valor da pessoa entra por parâmetro: `banco.prepare("INSERT INTO reserva (apto) VALUES (?)").run(apto)`. O comando e o dado seguem separados. Colar o texto no meio quebra com `O\'Neill` e, onde o banco aceita vários comandos de uma vez, o texto certo apaga a tabela; o nome disso é injeção de SQL',
      },
      {
        id: "fs-guardar-em-tabela--sqlite-no-node",
        text: 'SQLite guarda tudo num arquivo e já vem no Node: `import { Database } from "node:sqlite"` e `new Database("lavanderia.db")`. No Node 24 a classe se chama `DatabaseSync`, nome antigo que o 26 ainda aceita. `exec` roda um comando, `prepare` cria um que se repete, `.all()` traz a lista, `.get()` traz uma linha e `.run()` grava',
      },
      {
        id: "fs-guardar-em-tabela--postgresql-depois",
        text: "PostgreSQL é um programa à parte, que atende vários ao mesmo tempo; é o banco do resto da área. O que muda por enquanto: os parâmetros são `$1`, `$2`, existe `boolean` de verdade e o tipo é cobrado. O SQLite comum aceita `'abc'` numa coluna `INTEGER`, salvo se a tabela terminar com `STRICT`; o PostgreSQL recusa",
      },
      {
        id: "fs-guardar-em-tabela--ver-o-dado",
        text: "Veja com os próprios olhos antes de culpar a tela: `node -e` com um `SELECT`, uma extensão de SQLite no editor ou o `psql` no PostgreSQL. A regra da investigação continua a mesma: se a linha está na tabela, o defeito está depois dela; se não está, está antes",
      },
    ],
    tools: [
      "SQLite, pelo módulo `node:sqlite`",
      "PostgreSQL, instalado ou em contêiner, a partir da fase 2",
      "Extensão de SQLite para o editor, ou o programa `sqlite3`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Node.js: referência do módulo sqlite",
        url: "https://nodejs.org/docs/latest/api/sqlite.html",
        free: true,
        lang: "en",
        note: "Confira no topo a estabilidade do módulo na sua versão do Node.",
      },
      {
        kind: "documentacao",
        title: "SQLite: a linguagem, comando por comando",
        url: "https://www.sqlite.org/lang.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
        free: true,
        lang: "en",
        note: "Para agora, o capítulo 2: criar, inserir, consultar, alterar e apagar.",
      },
    ],
    ai: {
      strategy:
        "Treine leitura de consulta: a IA mostra uma tabela pequena e um comando, e você escreve o resultado antes de rodar. Todo comando sugerido que altera dados passa primeiro por um `SELECT` com o mesmo filtro. E recuse código que monte SQL somando textos, mesmo que funcione.",
      prompt:
        "Seja o meu banco de dados de papel.\n\nTabela `reserva`: id, apto, maquina, dia (texto AAAA-MM-DD), inicio e fim (inteiros), cancelada (0 ou 1).\nInvente oito linhas para dois dias, com duas canceladas, dois inícios iguais em máquinas diferentes e os ids fora da ordem dos horários. Mostre a tabela.\n\nDepois, seis rodadas. Em cada uma:\n1. Dê um pedido em português, como o síndico falaria, sem citar coluna.\n2. Eu escrevo o SQL.\n3. Execute no papel exatamente o que escrevi, com os meus defeitos, e mostre as linhas que sairiam. Se eu não pedi ordem, embaralhe.\n4. Diga só “era isso” ou “o síndico estranhou” e espere eu corrigir.\n\nNa quinta rodada, peça uma alteração e, se eu esquecer o `WHERE`, mostre a tabela inteira alterada. Na sexta, o valor digitado pela pessoa terá um apóstrofo, e eu preciso mostrar como o código em Node passa esse valor.\n\nNível: [primeira vez com SQL, ou já fiz alguns `SELECT`].",
    },
    challenge:
      "Troque a lista em memória do seu servidor por uma tabela `reserva` no SQLite, com apartamento, máquina, dia, início, fim e a marca de cancelada. Faça as cinco operações num arquivo `banco.js`: criar a tabela, inserir, listar um dia em ordem, cancelar e apagar. Entregue a saída antes e depois de reiniciar o programa, a lista sem as canceladas, o teste com o apartamento `O'Neill` gravado certo e a contagem de linhas ao cancelar um `id` que não existe. Num arquivo descartável, repita com texto colado e mostre o que quebra.",
    mastery: [
      "Lista as reservas de um dia, sem as canceladas, na ordem e com desempate.",
      "Mostra por que o parâmetro protege e o texto colado não, com um caso executado.",
      "Confere o filtro com um `SELECT` antes de alterar ou apagar.",
      "Prova que o dado sobrevive ao reinício do programa.",
    ],
    selfCheck: [
      {
        question:
          "Por que não basta apagar os apóstrofos do que a pessoa digitou em vez de usar parâmetro?",
        answer:
          "Porque isso estraga dado bom, como o sobrenome O'Neill, e protege só do caso que você lembrou. O parâmetro resolve a causa: o banco recebe o comando pronto e, à parte, os valores, que nunca são lidos como ordem. É mais curto e vale para todo tipo de valor. O que não dá para passar assim, como nome de coluna, se escolhe de uma lista escrita por você.",
      },
      {
        question:
          "A lista veio na ordem certa em todos os testes, sem `ORDER BY`. Posso deixar assim?",
        answer:
          "Não. A ordem que você viu é acaso: depende de como as linhas foram gravadas e de como o banco decidiu lê-las. Uma alteração, um índice novo ou outra versão mudam o resultado, e a tela passa a embaralhar horários sem que ninguém tenha mexido no código. Se a ordem importa para quem lê, ela precisa estar escrita na consulta.",
      },
      {
        question: "O `UPDATE` rodou sem erro e nada mudou. O que olhar?",
        answer:
          "Quantas linhas foram atingidas. Um filtro que não encontra ninguém não é erro para o banco: ele altera zero linhas e segue. No Node, `run()` devolve um objeto com `changes`; se vier 0, o `id` não existe ou o tipo do valor não bate. O servidor deve transformar esse zero numa resposta 404, em vez de dizer que cancelou.",
      },
    ],
  }),

  defineTopic("fs-primeira-fatia", {
    summary:
      "Ligar as três peças que você já tem, página, servidor e tabela, num programa pequeno que grava, lista e recusa, e abri-lo no celular de outra pessoa.",
    why: "Página pronta, servidor pronto e tabela pronta ainda não são um sistema: os defeitos que faltam moram nas emendas. A lista mostra o que a tela acha que gravou, a recusa do servidor não aparece, o endereço só funciona no seu computador. Fechar a fatia obriga a passar por todas elas uma vez. E ver o vizinho do 31 reservar no aparelho dele ensina mais do que dez páginas perfeitas que só você abriu.",
    subtopics: [
      {
        id: "fs-primeira-fatia--segurar-o-envio",
        text: 'O código da página fica num `<script type="module">` no fim do `index.html`, ou num `tela.js` que o servidor também entrega, e `const form = document.querySelector("form")` acha o formulário. Segure o envio: `form.addEventListener("submit", async (evento) => { evento.preventDefault(); … })`. Sem o `preventDefault`, o navegador envia do jeito dele e recarrega a página no meio do seu `fetch`. Ouça o `submit` do formulário, e não o clique do botão, para que a tecla Enter também funcione',
      },
      {
        id: "fs-primeira-fatia--enviar-com-fetch",
        text: '`fetch` é o pedido feito por código: `await fetch("/reservas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) })`, com `dados` vindo de `Object.fromEntries(new FormData(form))`. Tudo o que sai dali é texto, até a hora e a máquina',
      },
      {
        id: "fs-primeira-fatia--acertar-os-tipos",
        text: 'A hora viaja como o campo entrega, `"08:00"`, e não como o número 8 dos tópicos anteriores. Crie de novo o arquivo do banco, com `inicio` e `fim` em `TEXT`, e no servidor confira o formato com `/^\\d\\d:\\d\\d$/.test(corpo.inicio)`: dois dígitos, dois-pontos, dois dígitos. A regra continua valendo, porque hora com dois dígitos se compara certo como texto. A máquina também chega como texto: passe por `Number` antes de comparar, senão `"1" === 1` dá falso e nenhum choque aparece',
      },
      {
        id: "fs-primeira-fatia--ouvir-a-recusa",
        text: "Antes de gravar, o servidor chama `podeReservar` com as reservas daquele dia: “horário inválido” vira 422, e “ocupada” vira 409, código de conflito, sempre com uma frase. `fetch` só dá erro quando o pedido não se completa, e o 409 chega como resposta normal. Quem separa é `resposta.ok`, verdadeiro de 200 a 299. Se não for, leia o corpo e escreva a frase do servidor na tela, sem limpar o que a pessoa digitou",
      },
      {
        id: "fs-primeira-fatia--lista-do-servidor",
        text: "A lista vem sempre do servidor: ao abrir a página e depois de cada gravação, peça de novo o dia, como em `/reservas?dia=2027-03-20`, e refaça. Acrescentar na tela o que foi digitado mostra ` 31b ` onde o banco guardou `31B`, e esconde a reserva que outra pessoa fez no meio-tempo",
      },
      {
        id: "fs-primeira-fatia--texto-nao-e-html",
        text: 'Esvazie a lista com `lista.replaceChildren()` e, para cada reserva, crie a linha com `document.createElement("li")`, escreva nela com `textContent`, e não com `innerHTML`, e ponha na lista com `append`. O `textContent` trata o que a pessoa digitou como texto; o `innerHTML` o trata como página, e um recado com etiquetas HTML passaria a rodar código no aparelho dos outros moradores',
      },
      {
        id: "fs-primeira-fatia--quando-a-lista-nao-muda",
        text: "Lista parada depois de gravar tem três suspeitos, em ordem: o pedido saiu e foi aceito? a linha está na tabela? a página pediu a lista de novo depois da resposta? Esquecer um `await` faz a leitura sair antes da gravação, e o defeito aparece só às vezes",
      },
      {
        id: "fs-primeira-fatia--abrir-no-celular",
        text: "No celular, `localhost` é o próprio celular. Na mesma rede, use o endereço do computador, que `node -p \"Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && i.internal === false).map(i => i.address)\"` mostra, seguido de `:3000`. Se não abrir, o firewall, o porteiro da rede do computador, é o primeiro suspeito. Rede de visitante costuma isolar os aparelhos",
      },
      {
        id: "fs-primeira-fatia--porta-encaminhada",
        text: "No Codespaces, a porta em uso ganha um endereço `https` próprio. Ela nasce privada, só para você; ao marcar como pública, quem tiver o endereço entra. Feche quando terminar. Vale para os dois caminhos: ainda não há login, então nada de dado verdadeiro de morador",
      },
      {
        id: "fs-primeira-fatia--leia-me-e-primeiro-clone",
        text: "README de cinco linhas: o que é, a versão do Node, `npm ci`, o comando que inicia e o endereço para abrir. A prova é outra pessoa rodar a partir do repositório sem perguntar nada. O arquivo `.db` fica de fora, e o programa cria a tabela sozinho ao iniciar",
      },
    ],
    tools: [
      "O servidor, a página e a tabela dos tópicos anteriores",
      "Aba Rede do navegador, com a opção de rede lenta",
      "Um celular na mesma rede, ou a porta encaminhada do Codespaces",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "MDN: fazer pedidos de rede com JavaScript",
        url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Network_requests",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Codespaces: encaminhar portas",
        url: "https://docs.github.com/en/codespaces/developing-in-a-codespace/forwarding-ports-in-your-codespace",
        free: true,
        lang: "en",
        note: "Explica a diferença entre porta privada e pública.",
      },
      {
        kind: "documentacao",
        title: "Node.js: referência do módulo http",
        url: "https://nodejs.org/docs/latest/api/http.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Junte as peças você mesmo e use a IA para revisar as emendas. Mande os três arquivos e peça a lista do que um lado supõe sobre o outro. Se ela quiser reescrever tudo num modelo novo, peça de volta só o ponto em que as partes discordam.",
      prompt:
        "Revise só as emendas do meu primeiro programa completo. Ele tem três partes, sem framework:\n\nPágina (HTML e JavaScript): [cole]\nServidor em Node: [cole]\nComandos SQL: [cole]\n\nMonte uma tabela com uma linha por informação que atravessa: apartamento, máquina, início e fim, id, mensagem de recusa. Colunas: nome e formato na página | no pedido | no servidor | na tabela | na resposta. Marque onde o nome ou o formato muda sem conversão.\n\nDepois responda com sim ou não, citando a linha do meu código:\n1. A tela mostra a frase que o servidor mandou no 409?\n2. A lista é pedida de novo depois de gravar, e só depois?\n3. O que a pessoa digita pode virar HTML na tela de outra?\n4. Algum endereço está preso a `localhost`?\n\nNão reescreva os arquivos. Para cada “não”, mostre no máximo três linhas de conserto. Se faltar um arquivo para responder, peça em vez de supor.",
    },
    challenge:
      "Entregue a reserva de máquina funcionando de ponta a ponta: formulário, lista, recusa de horário já ocupado com a frase na tela e dados que continuam depois de reiniciar. Peça a alguém que abra no aparelho dele e reserve; em seguida, tente o mesmo horário no seu. Grave um vídeo curto ou três imagens com a reserva dele, a sua recusa e a lista igual nos dois. No repositório, o README de cinco linhas testado por outra pessoa e uma nota com o defeito de emenda que mais demorou para achar.",
    mastery: [
      "Explica o caminho de uma reserva citando a linha de código de cada passo.",
      "Mostra na tela a recusa do servidor sem apagar o que foi digitado.",
      "Abre o programa em outro aparelho e resolve quando ele não carrega.",
      "Entrega um repositório que outra pessoa roda só com o README.",
    ],
    selfCheck: [
      {
        question:
          "O servidor recusou com 409 e a tela mostrou “Reserva feita”. O `try` e o `catch` estão lá. O que faltou?",
        answer:
          "Faltou olhar `resposta.ok`. O `fetch` só cai no `catch` quando o pedido não se completa, como na queda da rede; uma recusa é uma resposta entregue com sucesso. Confira `ok` antes de comemorar, leia o corpo e mostre o motivo. O `catch` continua necessário para o outro caso, com uma frase diferente: ali não se sabe se gravou.",
      },
      {
        question:
          "Funciona em `localhost:3000` no computador e não abre no celular com o mesmo endereço. Por quê?",
        answer:
          "`localhost` quer dizer “este aparelho”, então o celular procura um servidor nele mesmo. Use o endereço do computador na rede, com os dois no mesmo Wi-Fi. Se ainda não abrir, veja se o firewall pediu permissão para o Node e se a rede é de visitante. Confira também o código da página: um `fetch` preso a `http://localhost:3000` falha pelo mesmo motivo.",
      },
      {
        question:
          "Para a tela parecer rápida, você põe a reserva na lista antes de o servidor responder. O que se perde nesta fase?",
        answer:
          "Perde-se a verdade. Se o servidor recusar, a tela mostra uma reserva que não existe, e quem fechar a página vai descer com a roupa. Adiantar o resultado é uma técnica válida quando existe também o caminho de voltar atrás e avisar, e ela tem um tópico próprio na fase 4. Aqui, espere a resposta e mostre que está gravando.",
      },
    ],
  }),
];
