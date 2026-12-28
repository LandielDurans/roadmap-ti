import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "fe-ferramentas-e-build",
  opening:
    "O site do festival de cinema funciona no seu notebook. Na sexta, uma hora antes da abertura, você publica: os cartazes somem, e a meia-entrada sai pelo preço da inteira. No histórico há um commit do agente com 23 arquivos e a mensagem `ajustes`. Todas as ferramentas do projeto terminaram em verde. O que cada uma delas conferiu, e o que ninguém conferiu?",
  goal: "No fim você descobre que versão cada máquina vai instalar, decide se um pacote merece entrar, diz qual checagem barra cada defeito, calcula quantos testes separam você do commit que quebrou tudo e tira uma chave secreta do que foi publicado.",
  chapters: [
    {
      id: "a-versao-que-mudou-sozinha",
      title: "A versão que mudou sozinha",
      covers: ["fe-ferramentas-e-build--pacotes-e-trava"],
      blocks: [
        {
          k: "texto",
          text: "O `package.json` guarda um pedido, e não uma versão. `^4.1.0` quer dizer esta ou uma mais nova que prometa não quebrar nada. Quem instala hoje e quem instala daqui a um mês podem receber códigos diferentes com o mesmo arquivo.",
        },
        {
          k: "texto",
          text: "Quem registra o que veio de fato é o arquivo de trava, `package-lock.json`: a versão exata de cada pacote e dos pacotes de que ele depende. Ele vai para o Git junto com o resto. O `npm install` lê a trava e a reescreve quando o `package.json` pede outra coisa. O `npm ci` apaga a pasta `node_modules`, instala exatamente o que está na trava e, se os dois arquivos discordam, para. No servidor, use o segundo.",
        },
        {
          k: "terminal",
          title: "O package.json mudou, a trava não (começo da saída)",
          lines: [
            { cmd: "npm ci" },
            {
              out: "npm error code EUSAGE\nnpm error\nnpm error `npm ci` can only install packages when your package.json and package-lock.json are in sync. Please update your lock file with `npm install` before continuing.\nnpm error\nnpm error Missing: date-fns@4.4.0 from lock file",
            },
          ],
        },
        {
          k: "texto",
          text: "O pedido era `^4.1.0`, e o npm foi buscar a 4.4.0. O erro parece um estorvo e é o contrário: ele apareceu antes da publicação, e não depois. O conserto é rodar `npm install` na sua máquina e registrar os dois arquivos no mesmo commit.",
        },
        {
          k: "texto",
          text: "O `package.json` separa `dependencies` de `devDependencies`, e muita gente lê isso como o que vai para a página e o que não vai. Numa página montada por build, quem decide é o `import`: só o que o seu código importa entra no arquivo final, esteja em que lista estiver. A separação serve para quem lê e para servidores que instalam só a primeira lista.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-a-faixa-aceita",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O que a faixa aceita",
            prompt:
              "Escreva `serve(faixa, versao)`, que diz se o npm pode instalar aquela versão. São três números, `maior.menor.correção`:\n- `2.3.1`: só ela mesma\n- `~2.3.1`: os dois primeiros iguais, e o terceiro igual ou mais novo\n- `^2.3.1`: o primeiro igual, e o resto igual ou mais novo\n- `^0.4.2`: quando o primeiro é zero, o `^` vale como o `~`, porque antes da 1.0 o número do meio pode quebrar tudo\n\nNenhum teste usa faixa que comece com `^0.0`.",
            starter: `function serve(faixa, versao) {
  return versao >= faixa.replace(/[\\^~]/, "");
}

console.log(serve("^4.1.0", "4.4.0"));
console.log(serve("^4.1.0", "5.0.0"));
`,
            solution: `function serve(faixa, versao) {
  const sinal = faixa.match(/^[\\^~]/)?.[0] ?? "";
  const [maior, menor, correcao] = faixa.slice(sinal.length).split(".").map(Number);
  const [a, b, c] = versao.split(".").map(Number);

  if (a !== maior) return false;
  if (sinal === "") return b === menor && c === correcao;
  if (sinal === "~" || maior === 0) return b === menor && c >= correcao;
  return b > menor || (b === menor && c >= correcao);
}

console.log(serve("^4.1.0", "4.4.0"));
console.log(serve("^4.1.0", "5.0.0"));
`,
            tests: [
              {
                name: "sem sinal, só a própria versão",
                expr: `["2.3.1", "2.3.2", "2.4.1", "3.3.1"].map((v) => serve("2.3.1", v))`,
                expect: "[true, false, false, false]",
              },
              {
                name: "`~` aceita só correções mais novas",
                expr: `["2.3.1", "2.3.9", "2.3.0", "2.4.0", "3.3.1"].map((v) => serve("~2.3.1", v))`,
                expect: "[true, true, false, false, false]",
              },
              {
                name: "`^` aceita tudo até antes do próximo número maior",
                hint: "A 2.9.0 serve para `^2.3.1`, mesmo com a correção menor que 1. Só compare o terceiro número quando o segundo for igual.",
                expr: `["2.3.1", "2.9.0", "2.3.0", "2.2.9", "3.0.0", "1.9.9"].map((v) => serve("^2.3.1", v))`,
                expect: "[true, true, false, false, false, false]",
              },
              {
                name: "10 é mais novo que 9",
                hint: 'Como texto, `"10"` vem antes de `"9"`. Converta cada pedaço com `Number`.',
                expr: `[serve("^2.9.0", "2.10.0"), serve("~2.3.9", "2.3.10"), serve("^2.10.0", "2.9.0")]`,
                expect: "[true, true, false]",
              },
              {
                name: "com zero na frente, `^` só aceita correções",
                hint: "Antes da 1.0, trate `^` como `~`.",
                expr: `["0.4.2", "0.4.9", "0.4.1", "0.5.0", "1.0.0"].map((v) => serve("^0.4.2", v))`,
                expect: "[true, true, false, false, false]",
              },
            ],
            hints: [
              "Separe o sinal dos números e transforme os dois lados em três números cada.",
              "O primeiro número precisa ser igual nos quatro casos. Resolva isso numa linha só, no começo.",
              "Para o `^` comum: `b > menor || (b === menor && c >= correcao)`.",
            ],
            explain:
              "Nenhuma dessas regras olha o código do pacote. Elas confiam que quem publicou numerou direito, e gente erra: uma correção pode quebrar o seu site. A trava protege você desse erro, porque a versão só muda quando você pede, num commit que dá para revisar e desfazer.",
          },
        },
      ],
    },
    {
      id: "antes-de-instalar",
      title: "Antes de instalar",
      covers: ["fe-ferramentas-e-build--antes-de-instalar"],
      blocks: [
        {
          k: "texto",
          text: "Cada pacote é código de um desconhecido rodando no seu site e no seu computador. A primeira pergunta elimina boa parte deles: o navegador já faz isso? Formatar data e número, abrir uma janela, copiar um texto, tudo isso vem pronto. Se não faz, abra a página do pacote e veja quem mantém, quando saiu a última versão, qual é a licença e quanto ele pesa na página.",
        },
        {
          k: "texto",
          text: "Agentes trazem um risco novo: sugerem, com toda a segurança, pacotes que não existem. Se o nome soa natural, alguém pode registrá-lo com código malicioso e esperar. Por isso, existir no registro ainda não prova nada. Desconfie de pacote recente, sem repositório, ou com nome quase igual ao de um famoso.",
        },
        {
          k: "terminal",
          title: "O registro não conhece este nome (começo da saída)",
          lines: [
            { cmd: "npm view react-festival-tickets-hook-xyz version" },
            {
              out: "npm error code E404\nnpm error 404 Not Found - GET https://registry.npmjs.org/react-festival-tickets-hook-xyz - Not found",
            },
          ],
        },
        {
          k: "texto",
          text: "Um pacote também pode trazer um script que roda já na instalação, antes de você importar qualquer coisa. O npm 12 bloqueia os que você não aprovou e avisa quais eram. Versões mais antigas rodam sem perguntar. Aprove um por um, sabendo o que cada script faz, e instale cada pacote novo num commit só dele, fácil de desfazer.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-botao-de-copiar",
            kind: "quiz",
            level: "aquecimento",
            title: "O botão de copiar",
            prompt:
              "A página da sessão precisa de um botão que copia o endereço. O agente quer instalar um pacote que você nunca viu, e que existe no registro. Qual é o primeiro passo?",
            options: [
              {
                text: "Instalar e rodar `npm audit` para ver se há falhas",
                correct: false,
                feedback:
                  "O `npm audit` conhece falhas já relatadas. Um pacote malicioso novo passa em branco, e a essa altura ele já está na sua máquina.",
              },
              {
                text: "Trocar por outro pacote com mais downloads por semana",
                correct: false,
                feedback:
                  "Popular é melhor que desconhecido, e continua sendo código a mais para algo que talvez nem precise de pacote.",
              },
              {
                text: "Ver se o navegador já copia um texto sem pacote",
                correct: true,
                feedback:
                  "Copia: `navigator.clipboard.writeText(endereco)`, em página segura. Uma linha sua no lugar de uma dependência.",
              },
              {
                text: "Aceitar, porque a trava fixa a versão instalada",
                correct: false,
                feedback:
                  "A trava garante que todos recebem o mesmo código. Se ele for ruim, todos recebem o mesmo código ruim.",
              },
            ],
            hints: ["Qual das quatro pode terminar sem nenhum código de fora no projeto?"],
            explain:
              "Necessidade vem antes de segurança, licença e peso, porque responde a todas de uma vez: o que não entra não precisa ser vigiado. Quando a resposta for que precisa mesmo, aí sim faça a visita à página do pacote.",
          },
        },
      ],
    },
    {
      id: "dois-sites-com-o-mesmo-codigo",
      title: "Dois sites com o mesmo código",
      covers: [
        "fe-ferramentas-e-build--desenvolvimento-e-build",
        "fe-ferramentas-e-build--tipo-nao-e-build",
      ],
      blocks: [
        {
          k: "texto",
          text: "O site do seu notebook e o publicado são feitos de jeitos diferentes. No desenvolvimento, o Vite entrega cada arquivo na hora em que o navegador pede, direto da pasta `src`. No build, ele segue os `import` a partir da página, junta os módulos, descarta o que ninguém usa, divide o resto em arquivos e grava tudo em `dist`. Só essa pasta vai para o servidor.",
        },
        {
          k: "terminal",
          title: "O build do festival, com um erro de tipo dentro",
          lines: [
            { cmd: "npx vite build | grep -E 'dist|built'" },
            {
              out: "dist/index.html                0.25 kB │ gzip: 0.19 kB\ndist/assets/index-BMxdUDk3.js  0.91 kB │ gzip: 0.53 kB\n✓ built in 140ms",
            },
            { cmd: "npx tsc --noEmit --pretty false" },
            {
              out: "src/main.ts(4,7): error TS2322: Type 'string' is not assignable to type 'number'.",
            },
          ],
        },
        {
          k: "texto",
          text: "Duas coisas para notar. O `BMxdUDk3` do nome é um resumo do conteúdo: mude uma letra do código, e o nome muda. Assim o navegador pode guardar o arquivo por muito tempo sem nunca mostrar um velho. E o build passou com um erro de tipo dentro. O Vite apaga os tipos, um arquivo por vez, sem conferir. Quem confere é o `tsc`, e ele precisa ser um passo à parte, no editor e no servidor.",
        },
        {
          k: "texto",
          text: "Repare no que falta na lista: os cartazes. O build só leva o que ele consegue ver num `import`, no HTML, no CSS ou na pasta `public`, que é copiada inteira. Um endereço montado como texto dentro do JavaScript passa despercebido.",
        },
        {
          k: "texto",
          text: 'Você também escolhe onde cortar. Com `await import("./comprar")` dentro do clique, a tela de compra vira um arquivo separado, que só é baixado por quem clica. Numa página que quase todo mundo só lê, isso tira peso da abertura. Compare os tamanhos que o build imprime antes e depois de cada pacote novo: num projeto de teste desta aula, importar uma função que formata datas levou o arquivo principal de 2,46 para 21,34 kB.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-cartaz-que-ficou-em-casa",
            kind: "achar-linha",
            level: "pratica",
            title: "O cartaz que ficou em casa",
            prompt:
              "Este arquivo é `src/main.ts`. No desenvolvimento, os cartazes aparecem. Depois do build, nenhum. Que linha só funciona no seu notebook?",
            lang: "ts",
            code: `import { sessoes } from "./sessoes";
import logo from "./marca/logo.svg";

const app = document.querySelector("#app");
document.querySelector("#logo")?.setAttribute("src", logo);

for (const sessao of sessoes) {
  const cartaz = document.createElement("img");
  cartaz.src = \`/src/cartazes/\${sessao.id}.svg\`;
  cartaz.alt = \`Cartaz de \${sessao.filme}\`;
  app?.append(sessao.filme, cartaz);
}`,
            lines: [9],
            hints: [
              "Que pasta existe no notebook e não existe em `dist`?",
              "O logo também é uma imagem e aparece nos dois. O que ele tem que o cartaz não tem?",
            ],
            explain:
              "O texto `/src/cartazes/…` vai para o navegador como está, e a pasta `src` não foi publicada. Ponha os cartazes em `public/cartazes` e use `/cartazes/…`, ou escreva `new URL(…, import.meta.url)` com o caminho relativo, que o Vite reconhece. Para pegar esse tipo de defeito antes, abra o que foi construído: `npm run build` e `npm run preview`.",
          },
        },
      ],
    },
    {
      id: "quem-barra-o-que",
      title: "Quem barra o quê",
      covers: ["fe-ferramentas-e-build--lint-e-formatador"],
      blocks: [
        {
          k: "texto",
          text: "O formatador cuida da aparência do código: espaço, aspas, quebra de linha. Ele não acha defeito nenhum, e seu valor é acabar com a discussão e deixar o diff só com o que mudou. O lint lê o código à procura de padrões que costumam dar errado: variável que ninguém usa, imagem sem texto alternativo, botão sem `type`. O Biome faz os dois. ESLint com Prettier também é uma dupla comum.",
        },
        {
          k: "codigo",
          lang: "json",
          title: "package.json: uma ordem só para conferir tudo",
          code: `{
  "scripts": {
    "tipos": "tsc --noEmit",
    "lint": "biome check .",
    "teste": "vitest run",
    "build": "vite build",
    "confere": "npm run tipos && npm run lint && npm run teste && npm run build"
  }
}`,
          notes: [
            {
              from: 7,
              text: "O `&&` para no primeiro erro. É este comando que o servidor roda a cada envio, depois do `npm ci`, e é a saída dele que você pede ao agente.",
            },
          ],
        },
        {
          k: "texto",
          text: "As mesmas checagens cabem em três lugares. No editor, você vê enquanto escreve. Antes do commit, pega o que o editor não mostrou. No servidor, que roda a cada envio, ninguém consegue pular nem esquecer. Só o último vale como garantia, porque parte de uma máquina limpa, sem os arquivos que existem só no seu notebook.",
        },
        {
          k: "texto",
          text: "Às vezes a regra está errada para aquele caso. Desligue só naquela linha, com o motivo: `biome-ignore lint/suspicious/noExplicitAny: o script do mapa não traz tipos`. O Biome recusa o comentário sem os dois pontos e a explicação. Desligar a regra no projeto inteiro para calar um aviso é o que um agente apressado faz, e é o que você procura no diff do arquivo de configuração.",
        },
        {
          k: "texto",
          text: "Nem toda regra vem ligada. A que acusa promessa solta, o `await` esquecido, precisa conhecer os tipos do projeto, e muitas configurações a deixam de fora. Descubra o que o seu lint não vê: escreva o defeito de propósito e rode.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pega-cada-defeito",
            kind: "associar",
            level: "pratica",
            title: "Quem pega cada defeito?",
            prompt:
              "Cada defeito desta lista chegou à sexta-feira. Ligue cada um à primeira checagem que o teria barrado.",
            pairs: [
              {
                left: "Uma função que espera número recebe um texto",
                right: "`tsc --noEmit`",
              },
              { left: "Uma imagem sem o atributo `alt`", right: "Lint" },
              {
                left: "O `package.json` pede algo que a trava não tem",
                right: "`npm ci`",
              },
              {
                left: "A meia-entrada sai pelo preço da inteira",
                right: "Teste automatizado",
              },
              {
                left: "O cartaz só some na versão publicada",
                right: "Abrir o site com `npm run preview`",
              },
              { left: "Cada arquivo com um recuo diferente", right: "Formatador" },
            ],
            hints: [
              "Uma conta errada com os tipos certos passa pelo compilador e pelo lint. Quem sabe quanto deveria dar?",
              "Dois deles olham o código sem rodar: um conhece os tipos do projeto inteiro, o outro conhece maus hábitos.",
            ],
            explain:
              "Agora a pergunta da abertura tem resposta. O projeto tinha build e formatador, e os dois ficaram verdes, porque nenhum deles olha preço nem abre a página. Verde quer dizer que passou no que foi conferido. O agente que diz que terminou precisa mostrar em que comandos se baseou.",
          },
        },
      ],
    },
    {
      id: "commits-que-se-explicam",
      title: "Commits que se explicam",
      covers: ["fe-ferramentas-e-build--git-em-passos-pequenos"],
      blocks: [
        {
          k: "texto",
          text: "Um commit de 23 arquivos só pode ser aceito ou desfeito inteiro. Faça um por ideia: um para o cartaz, outro para o preço. Antes de registrar, leia `git diff --staged`, que mostra exatamente o que vai entrar. É a hora de achar o `console.log` esquecido e o arquivo que você não lembra de ter tocado.",
        },
        {
          k: "texto",
          text: "Quando o agente entregar tudo misturado, separe antes de registrar: `git add -p` mostra um trecho por vez e pergunta se ele entra. E, se um commit já publicado estragou algo, `git revert` cria outro que desfaz só aquele, sem reescrever a história de ninguém. Com um commit por ideia, desfazer o preço não derruba o cartaz.",
        },
        {
          k: "texto",
          text: "A recompensa vem quando algo quebra e ninguém sabe quando. Você diz ao Git um commit ruim e um bom, e o `git bisect` escolhe o do meio. Se ele está bom, o defeito entrou depois; se está ruim, entrou ali ou antes. Cada resposta corta metade. Com um comando que sai com código 0 quando está tudo certo, ele procura sozinho.",
        },
        {
          k: "terminal",
          title: "Que commit estragou a meia-entrada?",
          lines: [
            { cmd: "git bisect start && git bisect bad && git bisect good quinta" },
            {
              out: "status: waiting for both 'good' and 'bad' commits\nstatus: waiting for 'good' commit(s), 'bad' commit known\nBisecting: 7 revisions left to test after this (roughly 3 steps)\n[b7bc0cf2c14fc036e5f18071880e9a5425cdd0ad] Ícone de acessibilidade",
            },
            { cmd: "git bisect run node confere.mjs 2>/dev/null | grep 'is the first'" },
            { out: "c629d3f0be2445aff0000f04f96f1667bdcb4845 is the first 'bad' commit" },
            { cmd: "git show -s --format=%s c629d3f" },
            { out: "Junta meia e inteira numa conta" },
            { cmd: "git bisect reset 2>/dev/null" },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantos-testes-ate-o-culpado",
            kind: "numero",
            level: "pratica",
            title: "Quantos testes até o culpado?",
            prompt:
              "O site estava bom na versão de quinta. Depois dela entraram 64 commits, e o último está com defeito. No pior caso, quantos commits o `git bisect` precisa testar para dizer qual foi o primeiro ruim?",
            answer: 6,
            tolerance: 0,
            unit: "testes",
            hints: [
              "São 64 suspeitos. Depois do primeiro teste, sobram quantos?",
              "64, 32, 16… Conte os cortes até restar um.",
            ],
            explain:
              "Seis testes para 64 suspeitos, e com o dobro de commits seria só um a mais. Só funciona bem se cada commit roda sozinho e faz uma coisa só. No commit de 23 arquivos, o `git bisect` chega depressa a ele e para ali: os 23 arquivos continuam por sua conta.",
          },
        },
        {
          k: "texto",
          text: "Outro comando ajuda a comparar. `git worktree add ../festival-novo` abre uma segunda pasta do mesmo repositório, em outro ramo. Você deixa os dois sites no ar, lado a lado, sem guardar nada pela metade. Serve também para dar a um agente uma pasta só dele.",
        },
      ],
    },
    {
      id: "o-segredo-que-foi-junto",
      title: "O segredo que foi junto",
      covers: ["fe-ferramentas-e-build--segredo-no-pacote"],
      blocks: [
        {
          k: "texto",
          text: "Chaves e endereços que mudam de um lugar para outro ficam num arquivo `.env`, fora do código. Mas o navegador não lê esse arquivo. Para o código da página usar um valor, o build precisa copiá-lo para dentro do JavaScript, e ele só faz isso com nomes que têm um prefixo: `VITE_` no Vite, `NEXT_PUBLIC_` no Next.js. O prefixo quer dizer público.",
        },
        {
          k: "terminal",
          title: "Duas chaves no `.env`, uma no arquivo publicado",
          lines: [
            { cmd: "cat .env" },
            { out: "VITE_CHAVE_DO_MAPA=sk-mapa-7f3a\nCHAVE_DA_BILHETERIA=sk-bilhete-91c2" },
            { cmd: "npx vite build > /dev/null; grep -ro 'sk-[a-z]*-[0-9a-f]*' dist" },
            { out: "dist/assets/index-BMxdUDk3.js:sk-mapa-7f3a" },
          ],
        },
        {
          k: "texto",
          text: "Quem abrir o site lê a chave do mapa. Tirar o `.env` do repositório é certo e não resolve isso, porque o valor foi publicado no `dist`. Chave que dá acesso a algo pago ou privado fica no servidor, e a página pede ao servidor. E, se uma já saiu, troque: cancele a antiga no serviço e gere outra. Apagar do código ou do histórico não recolhe a cópia que alguém já fez.",
        },
        {
          k: "texto",
          text: "Existe exceção. Alguns serviços, como os de mapa, dão uma chave feita para ficar na página, que só funciona no endereço do seu site e tem limite de uso. Confirme isso na documentação do serviço e configure a restrição no painel dele. Sem ela, qualquer um usa a sua chave por conta própria.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-alarme-de-segredo",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O alarme de segredo",
            prompt:
              "Escreva a checagem que roda depois do build. `vazou(ambiente, arquivos)` recebe um objeto com nomes e valores do `.env` e uma lista de `{ nome, texto }` com o que será publicado. Ela devolve uma lista de frases `NOME em ARQUIVO`:\n- uma para cada variável e arquivo em que o valor dela aparece, com ou sem prefixo\n- na ordem do ambiente e, dentro dela, na ordem dos arquivos\n- cada par uma vez só, mesmo que o valor se repita no arquivo\n- valor com menos de 8 caracteres é ignorado: `true` ou `3000` apareceriam em qualquer lugar\n\nA frase não mostra o valor, porque o registro do servidor também é lido por muita gente.",
            starter: `function vazou(ambiente, arquivos) {
  const nomes = Object.keys(ambiente);
  return nomes.filter((nome) => nome.startsWith("VITE_"));
}

const ambiente = { VITE_CHAVE_DO_MAPA: "sk-mapa-7f3a", CHAVE_DA_BILHETERIA: "sk-bilhete-91c2" };
const arquivos = [
  { nome: "index.html", texto: "<main id='app'></main>" },
  { nome: "assets/index-BMxdUDk3.js", texto: "console.log('sk-mapa-7f3a',void 0)" },
];
console.log(vazou(ambiente, arquivos));
`,
            solution: `function vazou(ambiente, arquivos) {
  const achados = [];
  for (const [nome, valor] of Object.entries(ambiente)) {
    if (valor.length < 8) continue;
    for (const arquivo of arquivos) {
      if (arquivo.texto.includes(valor)) achados.push(\`\${nome} em \${arquivo.nome}\`);
    }
  }
  return achados;
}

const ambiente = { VITE_CHAVE_DO_MAPA: "sk-mapa-7f3a", CHAVE_DA_BILHETERIA: "sk-bilhete-91c2" };
const arquivos = [
  { nome: "index.html", texto: "<main id='app'></main>" },
  { nome: "assets/index-BMxdUDk3.js", texto: "console.log('sk-mapa-7f3a',void 0)" },
];
console.log(vazou(ambiente, arquivos));
`,
            tests: [
              {
                name: "diz a variável e o arquivo",
                expr: `vazou({ VITE_MAPA: "sk-mapa-7f3a", OUTRA: "sk-outra-0000" }, [{ nome: "a.js", texto: "x" }, { nome: "b.js", texto: "f('sk-mapa-7f3a')" }])`,
                expect: `["VITE_MAPA em b.js"]`,
              },
              {
                name: "nome sem prefixo também conta, se o valor apareceu",
                hint: "Alguém pode ter colado a chave direto no código. Procure o valor, e não o nome.",
                expr: `vazou({ BILHETERIA: "sk-bilhete-91c2" }, [{ nome: "a.js", texto: "const k='sk-bilhete-91c2'" }])`,
                expect: `["BILHETERIA em a.js"]`,
              },
              {
                name: "um valor em dois arquivos dá duas linhas, na ordem pedida",
                expr: `vazou({ B: "segredo-dois", A: "segredo-um" }, [{ nome: "1.js", texto: "segredo-um segredo-dois segredo-dois" }, { nome: "2.js", texto: "segredo-dois" }])`,
                expect: `["B em 1.js", "B em 2.js", "A em 1.js"]`,
              },
              {
                name: "valor curto ou vazio não dispara o alarme, e o de 8 letras dispara",
                hint: "Todo texto contém o texto vazio. Confira o tamanho antes de procurar.",
                expr: `vazou({ VAZIO: "", DEPURAR: "true", PORTA: "3000", SETE: "abcdefg", OITO: "12345678" }, [{ nome: "a.js", texto: "true 3000 abcdefg 12345678" }])`,
                expect: `["OITO em a.js"]`,
              },
              {
                name: "ponto e cifrão no valor são letras comuns",
                hint: "Se você montou uma expressão regular com o valor, o ponto casa com qualquer letra. `includes` não tem esse problema.",
                expr: `vazou({ X: "chave.com$1", Y: "a+b(c)d*e" }, [{ nome: "a.js", texto: "chaveXcom$1 a+b(c)d*e" }])`,
                expect: `["Y em a.js"]`,
              },
              {
                name: "nada publicado, nada achado",
                expr: `[vazou({ X: "sk-mapa-7f3a" }, []), vazou({}, [{ nome: "a.js", texto: "x" }])]`,
                expect: "[[], []]",
              },
            ],
            hints: [
              "Dois laços, um dentro do outro: por fora as variáveis, por dentro os arquivos.",
              "`Object.entries(ambiente)` dá pares de nome e valor. `texto.includes(valor)` responde se apareceu.",
            ],
            explain:
              "Se a lista não vier vazia, o passo termina com erro e a publicação para. Nem todo achado é vazamento: o título do site também mora no `.env`, e é público de propósito. Uma lista curta de nomes permitidos resolve, e cada nome novo nela passa por revisão.",
          },
        },
      ],
    },
    {
      id: "uma-pergunta-um-painel",
      title: "Uma pergunta, um painel",
      covers: ["fe-ferramentas-e-build--devtools-por-pergunta"],
      blocks: [
        {
          k: "texto",
          text: "O DevTools intimida pela quantidade de abas. Comece pela pergunta, e ela escolhe a aba.",
        },
        {
          k: "tabela",
          caption: "Onde cada pergunta tem resposta no Chrome",
          head: ["Pergunta", "Painel", "O que olhar"],
          rows: [
            [
              "Por que está desenhado assim?",
              "Elements",
              "a regra de CSS que venceu e as riscadas; o HTML como ele está agora",
            ],
            [
              "O que chegou, e quando?",
              "Network",
              "status, tipo, tamanho e o conteúdo da resposta; simule conexão lenta",
            ],
            ["O que travou a tela?", "Performance", "grave o gesto e procure a tarefa longa"],
            [
              "Por onde o código passou?",
              "Sources",
              "clique no número da linha para parar ali e veja as variáveis",
            ],
            [
              "E para quem usa tema escuro ou menos movimento?",
              "Rendering",
              "simule `prefers-color-scheme` e `prefers-reduced-motion`",
            ],
          ],
        },
        {
          k: "texto",
          text: "Em Sources, o código publicado vem espremido numa linha só. Um arquivo `.map`, o source map, liga cada pedaço ao original. O Vite não gera esse arquivo no build se você não pedir. Se for publicá-lo, saiba que o seu código original vai junto, legível para qualquer um.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duzentos-e-nenhuma-imagem",
            kind: "quiz",
            level: "pratica",
            title: "Status 200 e nenhuma imagem",
            prompt:
              "Você abre o build com `npm run preview` e vai ao Network. O pedido `/src/cartazes/abertura.svg` está lá, com status 200 e tipo `text/html`, e o cartaz aparece quebrado. O que houve?",
            options: [
              {
                text: "O SVG chegou certo, e uma regra de CSS o escondeu",
                correct: false,
                feedback:
                  "Um SVG chegaria com o tipo `image/svg+xml`. E imagem escondida não aparece quebrada.",
              },
              {
                text: "O servidor não achou o arquivo e mandou a página inicial",
                correct: true,
                feedback:
                  "O preview responde assim a todo caminho desconhecido, para servir sites de uma página só. A aba Response mostra o HTML.",
              },
              {
                text: "O navegador usou uma cópia velha do cartaz que tinha guardado",
                correct: false,
                feedback: "Uma cópia velha ainda seria uma imagem, com tipo de imagem.",
              },
              {
                text: "O build trocou o nome do arquivo e esqueceu de avisar",
                correct: false,
                feedback:
                  "O build troca o nome dos arquivos que ele conhece e ajusta quem os usa. Este ele nem viu.",
              },
            ],
            hints: ["Compare o que foi pedido com o tipo do que chegou."],
            explain:
              "O status sozinho diria que está tudo bem. É o mesmo engano do `fetch` que recebe uma página de entrar no lugar do dado. Em outro servidor, o mesmo defeito pode aparecer como 404. Em Network, leia sempre três colunas juntas: status, tipo e tamanho.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-chave-que-foi-ao-ar",
    kind: "terminal",
    level: "desafio",
    title: "A chave que foi ao ar",
    prompt:
      "A chave da bilheteria foi publicada com o site. A empresa já cancelou a antiga e deixou a nova em `~/chave-nova.txt`. Você está na pasta do projeto, com a última publicação em `dist` (os arquivos foram encurtados).\n1. Grave em `~/achados.txt` o caminho de cada arquivo de `dist` que contém a chave antiga, um por linha.\n2. No `.env`, deixe só a chave nova, com o nome `CHAVE_DA_BILHETERIA`, que o build não copia para a página. O título continua como está.\n3. Faça o Git ignorar o `.env`, sem perder o que ele já ignora.\n4. Grave em `~/versao.txt` a versão do `date-fns` que o `npm ci` vai instalar, só o número.\n5. Apague a pasta `dist`: ela será refeita no próximo build.",
    setup: {
      cwd: "/home/ana/festival",
      files: {
        "/home/ana/chave-nova.txt": "sk-bilhete-d40b18\n",
        "/home/ana/festival/.env":
          "VITE_CHAVE_DA_BILHETERIA=sk-bilhete-91c2e7\nVITE_TITULO=Festival do Rio Negro\n",
        "/home/ana/festival/.gitignore": "node_modules\ndist\n*.log\n",
        "/home/ana/festival/package.json": `{
  "name": "festival",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "typescript": "~7.1.2",
    "vite": "^8.4.5"
  },
  "dependencies": {
    "date-fns": "^4.1.0"
  }
}
`,
        "/home/ana/festival/package-lock.json": `{
  "name": "festival",
  "version": "0.0.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "festival",
      "version": "0.0.0",
      "dependencies": {
        "date-fns": "^4.1.0"
      },
      "devDependencies": {
        "typescript": "~7.1.2",
        "vite": "^8.4.5"
      }
    },
    "node_modules/date-fns": {
      "version": "4.4.0",
      "resolved": "https://registry.npmjs.org/date-fns/-/date-fns-4.4.0.tgz",
      "license": "MIT"
    },
    "node_modules/typescript": {
      "version": "7.1.2",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-7.1.2.tgz",
      "dev": true,
      "license": "Apache-2.0"
    },
    "node_modules/vite": {
      "version": "8.4.6",
      "resolved": "https://registry.npmjs.org/vite/-/vite-8.4.6.tgz",
      "dev": true,
      "license": "MIT"
    }
  }
}
`,
        "/home/ana/festival/src/bilheteria.ts": `// A página pergunta ao nosso servidor, e é ele que usa a chave.
export async function vagas(sessao: string): Promise<number> {
  const resposta = await fetch(\`/api/vagas/\${sessao}\`);
  return (await resposta.json()).livres;
}
`,
        "/home/ana/festival/dist/index.html": `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Festival de cinema</title>
    <script type="module" crossorigin src="/assets/index-IMnDGrHG.js"></script>
  </head>
  <body>
    <main id="app"></main>
  </body>
</html>
`,
        "/home/ana/festival/dist/assets/index-IMnDGrHG.js": `document.title=\`Festival do Rio Negro\`;var o=await async function(e){return(await(await fetch(\`https://bilheteria.example/vagas/\${e}\`,{headers:{Authorization:\`Bearer sk-bilhete-91c2e7\`}})).json()).livres}(\`abertura\`);document.querySelector(\`#app\`)?.append(\`\${o} lugares\`);\n`,
        "/home/ana/festival/dist/assets/comprar-DWqeLWzu.js":
          "async function e(e){await fetch(`https://bilheteria.example/compras?chave=sk-bilhete-91c2e7`,{method:`POST`,body:JSON.stringify({sessao:e})})}export{e as comprar};\n",
        "/home/ana/festival/dist/assets/mapa-CpwW7F9v.js":
          "function e(){window.open(`https://www.openstreetmap.org/`,`_blank`)}export{e as abrirMapa};\n",
      },
    },
    goals: [
      {
        name: "`~/achados.txt` tem os dois arquivos com a chave antiga, e só eles",
        hint: "`grep -rl` lista o caminho dos arquivos em vez das linhas. Faça isso antes de apagar `dist`.",
        check:
          "f=/home/ana/achados.txt; grep -q 'index-IMnDGrHG\\.js *$' $f && grep -q 'comprar-DWqeLWzu\\.js *$' $f && [ \"$(grep -c . $f)\" = 2 ]",
      },
      {
        name: "O `.env` tem só a chave nova, sem o prefixo",
        hint: "O nome começa em `CHAVE_`. Copie o valor de `~/chave-nova.txt`, e confira se a linha antiga saiu.",
        check:
          "f=/home/ana/festival/.env; grep -qxE \"CHAVE_DA_BILHETERIA=[\\\"']?sk-bilhete-d40b18[\\\"']? *\" $f && ! grep -qE 'sk-bilhete-91c2e7|VITE_CHAVE' $f",
      },
      {
        name: "O título continua no `.env`",
        hint: "`VITE_TITULO` é público de propósito, e a página precisa dele com o prefixo.",
        check: "grep -qx 'VITE_TITULO=Festival do Rio Negro' /home/ana/festival/.env",
      },
      {
        name: "O Git ignora o `.env` e tudo o que já ignorava",
        hint: "Acrescente uma linha ao `.gitignore`. Com `>` no lugar de `>>`, as antigas somem.",
        check:
          "f=/home/ana/festival/.gitignore; grep -qE '^[/*]*\\.env\\*? *$' $f && grep -qx 'node_modules' $f && grep -qx 'dist' $f && grep -qxF '*.log' $f",
      },
      {
        name: "`~/versao.txt` tem a versão que o `npm ci` instala",
        hint: "O `package.json` guarda o pedido. Qual arquivo guarda o que veio?",
        check: "[ \"$(tr -d '[:space:]' < /home/ana/versao.txt)\" = 4.4.0 ]",
      },
      {
        name: "A pasta `dist` saiu, e o código continua",
        hint: "`rm -r dist`, depois de anotar os achados.",
        check:
          "[ ! -e /home/ana/festival/dist ] && [ -s /home/ana/festival/src/bilheteria.ts ] && [ -s /home/ana/festival/package-lock.json ]",
      },
    ],
    solution: [
      "grep -rl sk-bilhete-91c2e7 dist > ~/achados.txt",
      'sed -i "s/^VITE_CHAVE_DA_BILHETERIA=.*/CHAVE_DA_BILHETERIA=$(cat ~/chave-nova.txt)/" .env',
      "echo .env >> .gitignore",
      "grep -A1 '\"node_modules/date-fns\"' package-lock.json",
      "echo 4.4.0 > ~/versao.txt",
      "rm -r dist",
    ],
    hints: [
      "Comece olhando: `ls -a`, `cat .env`, `cat .gitignore`. Pastas e arquivos com ponto na frente só aparecem com `-a`.",
      "`grep -rl CHAVE dist` procura em todos os arquivos da pasta. Para editar o `.env`, use `nano .env` ou `sed -i`.",
      "Na trava, procure `node_modules/date-fns` e leia a linha `version` logo abaixo.",
    ],
    explain:
      "A chave estava em dois arquivos, e um deles só é baixado quando alguém clica em comprar: olhar apenas a página inicial deixaria esse passar. Renomear a variável evita o próximo vazamento, e quem resolve este é o cancelamento da chave antiga, que já tinha sido feito. Se o `.env` já estivesse no Git, faltaria um passo: `git rm --cached .env`, porque ignorar não vale para arquivo que o Git já acompanha.",
  },
  recap: [
    "`package.json` pede uma faixa, a trava registra o que veio, e o servidor instala com `npm ci`.",
    "Antes de instalar: o navegador já faz? Se não, veja quem mantém, licença, peso e scripts.",
    "O build é outro site. Abra o `preview` antes de publicar.",
    "Quem apaga tipos não confere tipos. `tsc`, lint, teste e build são quatro passos.",
    "Commit pequeno é o que faz o `git bisect` valer. Cada teste corta metade dos suspeitos.",
    "Prefixo `VITE_` ou `NEXT_PUBLIC_` quer dizer público. Chave que saiu se cancela.",
  ],
};
