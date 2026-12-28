import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "fe-nextjs",
  opening:
    "Na imobiliária Telhado Azul, um comprador ofereceu pela casa da ladeira o valor exato que a dona aceitaria. Esse número nunca apareceu na tela. Ele abriu o código da página no navegador, procurou por `minimo` e achou, ao lado do telefone da dona. Ninguém tinha escrito aquilo num texto. Alguém só passou `imovel` para um botão de favorito. Como o banco de dados foi parar no HTML?",
  goal: "No fim você monta rotas com pastas, escolhe o que a pessoa vê enquanto o resto carrega, sabe quais arquivos vão para o navegador e impede que um campo vaze por uma prop.",
  chapters: [
    {
      id: "pastas-que-viram-enderecos",
      title: "Pastas que viram endereços",
      covers: ["fe-nextjs--rotas-por-pastas"],
      blocks: [
        {
          k: "texto",
          text: "No Next.js com App Router, a pasta `app` é o mapa do site. Cada pasta é um pedaço do endereço, e ela só vira página quando tem um `page.tsx`. `app/imoveis/page.tsx` responde em `/imoveis`. Colchetes criam um pedaço variável: `app/imoveis/[id]/page.tsx` atende `/imoveis/7` e `/imoveis/tanto-faz`. Parênteses só arrumam a casa: `app/(site)/sobre/page.tsx` responde em `/sobre`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O site da Telhado Azul",
          code: `app/
  layout.tsx    moldura
  page.tsx      /
  (site)/
    sobre/
      page.tsx  /sobre
  imoveis/
    page.tsx    /imoveis
    [id]/
      page.tsx  /imoveis/7
      loading.tsx
      error.tsx
      not-found.tsx`,
        },
        {
          k: "texto",
          text: "Os outros nomes também são combinados. O `layout.tsx` envolve as páginas da pasta e não é refeito quando a pessoa passa de uma para outra: o que ela digitou numa busca do topo continua lá. Os três últimos cobrem os momentos em que a página não pode aparecer, e você não chama nenhum deles. O Next os encaixa em volta da página.",
        },
        {
          k: "pense",
          question:
            "Você cria `app/imoveis/Cartao.tsx` e `app/imoveis/calculos.ts` ao lado da página. Eles viram endereços?",
          answer:
            "Não. Só os nomes combinados viram algo público, como `page.tsx` e `route.ts`. Pode guardar perto da página tudo o que só ela usa. Para deixar claro que uma pasta inteira é particular, comece o nome dela com `_`, como em `_partes`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-arquivo-aparece",
            kind: "associar",
            level: "aquecimento",
            title: "Qual arquivo aparece?",
            prompt:
              "Seis momentos de quem visita `/imoveis/7`. Ligue cada um ao arquivo que o Next usa.",
            pairs: [
              { left: "O banco demora dois segundos para responder", right: "`loading.tsx`" },
              { left: "O banco caiu, e a consulta lançou uma exceção", right: "`error.tsx`" },
              {
                left: "Não há casa com esse número, e a página chamou `notFound()`",
                right: "`not-found.tsx`",
              },
              { left: "O menu do topo segue igual ao trocar de casa", right: "`layout.tsx`" },
              { left: "Tudo respondeu, e a ficha entra na tela", right: "`page.tsx`" },
              { left: "O aplicativo do corretor pede a lista em JSON", right: "`route.ts`" },
            ],
            hints: [
              "Separe a falha da ausência: numa o banco não respondeu, na outra ele respondeu que não existe.",
              "Só um destes não desenha nada. É o que atende programas em vez de pessoas.",
            ],
            explain:
              "Falha e ausência merecem arquivos diferentes porque pedem ações diferentes: tentar de novo, no `error.tsx`, ou voltar à lista. O `error.tsx` é sempre componente de cliente, já que tem um botão. E ele não cobre um erro do `layout.tsx` da mesma pasta: esse sobe para a pasta de cima.",
          },
        },
      ],
    },
    {
      id: "a-casca-e-o-que-vem-depois",
      title: "A casca e o que vem depois",
      covers: ["fe-nextjs--parametros-sao-promessas", "fe-nextjs--casca-e-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "Uma página do Next pode ser enviada em partes. Primeiro vai a casca: menu, título, molduras, tudo o que é igual para todo mundo. O resto chega pela mesma conexão, quando fica pronto. Quem marca o corte é o `<Suspense>`: o que está dentro dele pode atrasar, e o `fallback` ocupa o lugar enquanto isso.",
        },
        {
          k: "texto",
          text: "O número da casa só existe quando alguém pede a página. Por isso `params`, `searchParams`, `cookies()` e `headers()` são promessas. Num projeto antigo, ou numa resposta de IA, você vai ver `params.id` sem `await`. No Next.js 16, isso é `undefined`. Onde pôr o `await` importa: tudo o que vem abaixo dele espera. No topo do layout, é o site inteiro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-espera-no-lugar-certo",
            kind: "lacunas",
            level: "pratica",
            title: "A espera no lugar certo",
            prompt:
              "O cabeçalho tem de aparecer na hora, e só a ficha espera pelo banco. A página repassa a promessa sem abrir, e quem precisa do número é quem espera por ele. Complete.",
            lang: "ts",
            template: `export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main>
      <Cabecalho />
      <Suspense {{1}}={<p>Carregando a casa…</p>}>
        <Casa params={{{2}}} />
      </Suspense>
    </main>
  );
}

{{3}} function Casa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = {{4}} params;
  const imovel = await buscarImovel(id);
  if (!imovel) notFound();
  return <h1>{imovel.titulo}</h1>;
}`,
            blanks: [
              { accept: ["fallback"] },
              { accept: ["params"] },
              { accept: ["async"] },
              { accept: ["await"] },
            ],
            hints: [
              "A primeira é a prop do `<Suspense>` que diz o que mostrar enquanto o conteúdo não chega.",
              "Um componente de servidor pode ser uma função que espera. Que palavra vem antes de `function`?",
            ],
            explain:
              "`Pagina` não espera por nada e por isso entra na casca. Se o `await` estivesse nela, o cabeçalho ficaria preso ao banco sem usar um dado sequer dele. Um `loading.tsx` faz a versão grossa desse corte: envolve a página inteira num `<Suspense>`.",
          },
        },
        {
          k: "diagrama",
          caption:
            "O que a pessoa recebe pela mesma conexão. A casca não espera o banco, e cada pedaço entra no lugar do próprio aviso.",
          diagram: {
            type: "sequencia",
            actors: ["Navegador", "Next.js", "Banco"],
            messages: [
              { from: 0, to: 1, label: "pede /imoveis/7" },
              { from: 1, to: 0, label: "casca, com Carregando…" },
              { from: 1, to: 2, label: "busca a casa 7" },
              { from: 2, to: 1, label: "a casa", dashed: true },
              { from: 1, to: 0, label: "a ficha, no lugar do aviso" },
            ],
          },
        },
        {
          k: "texto",
          text: "Dois blocos lentos pedem dois `<Suspense>`. Se dividirem um só, o mais rápido espera pelo outro. E escolha o que espera junto pensando em quem lê: o preço que chega antes do nome da casa não ajuda ninguém, e dez avisos piscando em ordem sorteada cansam mais que um.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-a-pagina-se-completa",
            kind: "numero",
            level: "pratica",
            title: "Quando a página se completa?",
            prompt:
              "A página espera 200 ms pela casa. Depois mostra o título e, abaixo dele, dois blocos, cada um no próprio `<Suspense>`: as fotos levam 500 ms, e os dados do bairro, 900 ms. Antes da mudança, os três `await` ficavam um embaixo do outro, no topo. Contando do pedido, em quantos milissegundos o último bloco aparece agora?",
            answer: 1100,
            tolerance: 20,
            unit: "ms",
            hints: [
              "Os dois blocos só começam depois dos 200 ms, porque a página ainda não os tinha desenhado.",
              "Fotos e bairro começam juntos. Qual dos dois termina por último?",
            ],
            explain:
              "Antes, nada aparecia até 200 + 500 + 900 = 1.600 ms. Agora o título sai com 200, as fotos com 700, e o bairro fecha em 1.100. Montei esta página no Next.js 16.5 e medi: 219, 719 e 1.121 ms. A pessoa ganhou o título um segundo e meio mais cedo, e o banco não ficou nem um pouco mais rápido.",
          },
        },
        {
          k: "texto",
          text: "O que muda pouco pode entrar na casca, com a diretiva `use cache`, assunto da próxima aula. Isso vale com a opção `cacheComponents` ligada no `next.config.ts`, e os projetos novos já nascem com ela. Com ela ligada, o build também recusa a página que espera por dado da requisição fora de um `<Suspense>`: ele para e diz qual rota ficou presa. Um projeto sem a opção segue regras anteriores, com outros nomes. Abra esse arquivo antes de aceitar qualquer conselho sobre cache.",
        },
      ],
    },
    {
      id: "quem-vai-para-o-navegador",
      title: "Quem vai para o navegador",
      covers: ["fe-nextjs--servidor-por-padrao", "fe-nextjs--fronteira-do-cliente"],
      blocks: [
        {
          k: "texto",
          text: "Toda página começa como componente de servidor. Ela roda perto do banco, pode usar um segredo e manda ao navegador o resultado, sem mandar o próprio código. O preço: não tem `useState`, efeito nem `onClick`, porque não há ninguém clicando no servidor.",
        },
        {
          k: "texto",
          text: "Para reagir à pessoa, um arquivo começa com `'use client'`. Repare que a marca vale mais que o arquivo: ela abre uma porta. Tudo o que ele importa passa junto, e o que esses importam também, sem marca nenhuma. O nome confunde num ponto: componente de cliente também roda no servidor, para gerar o primeiro HTML.",
        },
        {
          k: "comparacao",
          left: {
            title: "A marca no alto",
            verdict: "evite",
            text: "Um botão precisava de `useState`, e a ficha inteira foi junto: a biblioteca de datas, o texto, tudo.",
            code: {
              lang: "ts",
              code: `"use client";
import { formatar } from "./datas";
import { Favorito } from "./Favorito";

export function Ficha() { /* … */ }`,
            },
          },
          right: {
            title: "A marca na folha",
            verdict: "prefira",
            text: "`Ficha.tsx` fica no servidor, sem marca. Só o botão atravessa.",
            code: {
              lang: "ts",
              code: `"use client";
import { useState } from "react";

export function Favorito() { /* … */ }`,
            },
          },
        },
        {
          k: "texto",
          text: "E quando a peça interativa fica por fora, como as abas que envolvem o histórico da casa? Quem importa as duas é a página: `<Abas><Historico /></Abas>`. O arquivo das abas nunca importa o histórico. Recebe em `children` algo que o servidor já desenhou, e o código do histórico fica em casa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-foi-no-pacote",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "O que foi no pacote",
            prompt:
              "Escreva `pacote(arquivos, entrada)`, que diz quais arquivos o navegador recebe. `arquivos` guarda, por nome, `{ usa, cliente, soServidor }`: `usa` é a lista do que o arquivo importa, e os outros dois só existem quando são `true`. A `entrada` é a página.\n- um arquivo com `cliente` vai para o navegador, e tudo o que ele usa vai junto, direta ou indiretamente\n- o que só arquivos de servidor usam fica no servidor\n- devolva os nomes numa lista, sem repetir, em qualquer ordem\n- se um arquivo com `soServidor` for parar no navegador, lance um `Error` com o nome dele na mensagem\n- dois arquivos podem se importar em círculo",
            setup: `const __ver = (a, e) => { const r = pacote(a, e); return Array.isArray(r) ? [...r].sort() : r; };`,
            starter: `const site = {
  "pagina.tsx": { usa: ["ficha.tsx", "abas.tsx", "historico.tsx", "banco.ts"] },
  "ficha.tsx": { usa: ["favorito.tsx", "datas.ts"] },
  "favorito.tsx": { cliente: true, usa: ["icones.ts"] },
  "abas.tsx": { cliente: true, usa: ["icones.ts"] },
  "historico.tsx": { usa: ["datas.ts"] },
  "banco.ts": { soServidor: true, usa: [] },
  "datas.ts": { usa: [] },
  "icones.ts": { usa: [] },
};

function pacote(arquivos, entrada) {
  return Object.keys(arquivos).filter((nome) => arquivos[nome].cliente);
}

console.log(pacote(site, "pagina.tsx"));
`,
            solution: `const site = {
  "pagina.tsx": { usa: ["ficha.tsx", "abas.tsx", "historico.tsx", "banco.ts"] },
  "ficha.tsx": { usa: ["favorito.tsx", "datas.ts"] },
  "favorito.tsx": { cliente: true, usa: ["icones.ts"] },
  "abas.tsx": { cliente: true, usa: ["icones.ts"] },
  "historico.tsx": { usa: ["datas.ts"] },
  "banco.ts": { soServidor: true, usa: [] },
  "datas.ts": { usa: [] },
  "icones.ts": { usa: [] },
};

function pacote(arquivos, entrada) {
  const noServidor = new Set();
  const noNavegador = new Set();

  function visitar(nome, passouDaPorta) {
    const arquivo = arquivos[nome];
    const navegador = passouDaPorta || arquivo.cliente === true;
    const vistos = navegador ? noNavegador : noServidor;
    if (vistos.has(nome)) return;
    vistos.add(nome);
    if (navegador && arquivo.soServidor) throw new Error(nome + " é só do servidor");
    for (const outro of arquivo.usa) visitar(outro, navegador);
  }

  visitar(entrada, false);
  return [...noNavegador];
}

console.log(pacote(site, "pagina.tsx"));
`,
            tests: [
              {
                name: "a folha marcada leva o que importa, e o resto fica",
                hint: "Ao entrar num arquivo com `cliente`, avise os próximos que a porta já ficou para trás.",
                expr: `__ver({ p: { usa: ["a", "b"] }, a: { cliente: true, usa: ["x"] }, b: { usa: ["y"] }, x: { usa: ["z"] }, y: { usa: [] }, z: { usa: [] } }, "p")`,
                expect: `["a", "x", "z"]`,
              },
              {
                name: "com a marca na página, vai tudo",
                expr: `__ver({ p: { cliente: true, usa: ["a", "b"] }, a: { usa: [] }, b: { usa: ["y"] }, y: { usa: [] } }, "p")`,
                expect: `["a", "b", "p", "y"]`,
              },
              {
                name: "sem marca nenhuma, a lista é vazia",
                expr: `__ver({ p: { usa: ["a"] }, a: { soServidor: true, usa: [] } }, "p")`,
                expect: "[]",
              },
              {
                name: "o arquivo usado dos dois lados vai para o navegador, uma vez só",
                hint: "Se ele já foi visto pelo lado do servidor, ainda precisa ser visitado pelo outro.",
                expr: `__ver({ p: { usa: ["d", "a", "b"] }, d: { usa: ["e"] }, a: { cliente: true, usa: ["d"] }, b: { cliente: true, usa: ["d"] }, e: { usa: [] } }, "p")`,
                expect: `["a", "b", "d", "e"]`,
              },
              {
                name: "arquivo marcado que a página não alcança fica de fora",
                hint: "Comece pela `entrada` e siga o `usa`, em vez de percorrer todos os nomes.",
                expr: `__ver({ p: { usa: [] }, solto: { cliente: true, usa: [] } }, "p")`,
                expect: "[]",
              },
              {
                name: "arquivo só do servidor no navegador vira erro com o nome dele",
                hint: "Confira `soServidor` em todo arquivo que chega depois da porta.",
                expr: `(() => { try { pacote({ p: { usa: ["a"] }, a: { cliente: true, usa: ["m"] }, m: { usa: ["cofre.ts"] }, "cofre.ts": { soServidor: true, usa: [] } }, "p"); return "passou"; } catch (e) { return e instanceof Error && e.message.includes("cofre.ts"); } })()`,
                expect: "true",
              },
              {
                name: "importação em círculo não trava",
                hint: "Guarde quem já foi visitado e saia cedo na segunda vez.",
                expr: `__ver({ p: { usa: ["a"] }, a: { cliente: true, usa: ["b"] }, b: { usa: ["a", "p"] } }, "p")`,
                expect: `["a", "b", "p"]`,
              },
            ],
            hints: [
              "Faça uma função que visita um arquivo e chama a si mesma para cada nome em `usa`. Ela leva um segundo valor: já passei da porta?",
              "O valor vira `true` quando o arquivo tem `cliente` e continua `true` dali para baixo.",
              "Use dois conjuntos de visitados, um por lado. Com um só, o arquivo que os dois lados usam é pulado na segunda vez.",
            ],
            explain:
              "No site do exemplo, vão `favorito.tsx`, `abas.tsx` e `icones.ts`. O histórico fica, embora apareça dentro das abas, porque quem o importa é a página. Agora ponha `cliente: true` em `ficha.tsx` e rode de novo: as datas passam a viajar. O Next de verdade faz essa conta com os `import` e ainda descarta o que ninguém usa.",
          },
        },
      ],
    },
    {
      id: "a-mala-que-o-navegador-abre",
      title: "A mala que o navegador abre",
      covers: ["fe-nextjs--o-que-cruza-a-fronteira"],
      blocks: [
        {
          k: "texto",
          text: "O componente de cliente precisa das props no navegador para rodar lá. O servidor então as escreve dentro da página, em texto. Isso explica duas coisas. A primeira: só passa o que se consegue escrever, como texto, número, data, lista, objeto simples e promessa. Função comum não passa. Ação de servidor é a exceção.",
        },
        {
          k: "texto",
          text: "A segunda é a história da abertura. A prop inteira é escrita, e não só os campos que o botão usa. Este é um trecho do HTML que o Next.js 16.5 gerou quando a ficha passou `{...imovel}` ao favorito:",
        },
        {
          k: "codigo",
          lang: "html",
          title: "No código da página, com uma quebra de linha a mais para caber aqui",
          code: `[\\"$\\",\\"$L19\\",null,{\\"id\\":\\"7\\",\\"titulo\\":\\"Casa da ladeira\\",
\\"minimo\\":412000,\\"telefoneDono\\":\\"5550-0177\\",\\"favorito\\":false}]`,
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-esta-na-mala",
            kind: "achar-linha",
            level: "pratica",
            title: "O que está na mala?",
            prompt:
              "O `imovel` tem `minimo` e `telefoneDono`, que só a equipe pode ver. Marque as três linhas que mandam algum dos dois ao navegador na versão publicada. Os comentários dizem de que lado cada peça roda.",
            lang: "ts",
            code: `// sem marca, rodam no servidor: Titulo, Historico
// com 'use client': Favorito, Mapa, Abas, Visita, Oferta
export async function Ficha({ id }: { id: string }) {
  const imovel = await buscarImovel(id);
  const livres = await horariosLivres(id);
  return (
    <article>
      <Titulo imovel={imovel} />
      <Favorito id={imovel.id} marcado={imovel.favorito} />
      <Mapa {...imovel} />
      <Abas>
        <Historico imovel={imovel} />
      </Abas>
      <Visita dados={{ imovel, livres }} />
      <Oferta aceita={imovel.minimo > 0} sugestao={imovel.minimo} />
    </article>
  );
}`,
            lines: [10, 14, 15],
            hints: [
              "Passar o imóvel inteiro de um componente de servidor a outro não atravessa nada. Risque esses primeiro.",
              "`Abas` é de cliente, mas o que ela recebe em `children` já vem desenhado pelo servidor.",
              "O nome do campo não precisa aparecer: três pontos e um objeto dentro de outro também levam tudo.",
            ],
            explain:
              "`Titulo` e `Historico` usam o imóvel no servidor e mandam só o que desenham. As outras três atravessam. A regra para revisar: olhe só as peças de cliente e pergunte o que há dentro de cada prop.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Confiar em quem escreve a tela",
            verdict: "evite",
            text: "Cada componente novo precisa lembrar quais campos são secretos. Um dia alguém esquece.",
            code: {
              lang: "ts",
              code: `return banco.imoveis.buscar(id);`,
            },
          },
          right: {
            title: "Devolver só o público",
            verdict: "prefira",
            text: "A tela não tem o que vazar. A equipe usa outra função, que confere quem está pedindo.",
            code: {
              lang: "ts",
              code: `const casa = await banco.imoveis.buscar(id);
return { id, titulo: casa.titulo, quartos: casa.quartos };`,
            },
          },
        },
        {
          k: "texto",
          text: "Há ainda o arquivo de servidor importado por engano num componente de cliente. Ponha `import 'server-only'` na primeira linha de tudo o que fala com o banco ou usa segredo, e o build passa a recusar esse engano. Variáveis de ambiente têm a própria marca: só as que começam com `NEXT_PUBLIC_` vão ao navegador, e vão para valer.",
        },
      ],
    },
    {
      id: "o-mesmo-html-dos-dois-lados",
      title: "O mesmo HTML dos dois lados",
      covers: ["fe-nextjs--hidratacao"],
      blocks: [
        {
          k: "texto",
          text: "O HTML chega pronto, com o botão de favorito desenhado e sem vida. Dar vida a ele se chama hidratação: o React roda os componentes de cliente no navegador e encaixa os eventos no HTML que já está lá. Para isso, o que ele calcula agora tem de bater com o que o servidor escreveu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-html-ao-clique",
            kind: "ordenar",
            level: "aquecimento",
            title: "Do HTML ao clique",
            prompt:
              "A pessoa abre `/imoveis/7` pela primeira vez, numa conexão lenta. Ponha em ordem o que acontece com o botão de favorito.",
            items: [
              "O servidor chama `Favorito` e escreve o botão no HTML",
              "O navegador mostra a página, e o clique ainda não muda nada",
              "O JavaScript de `Favorito` termina de baixar",
              "O React chama `Favorito` de novo e compara com o HTML",
              "Os efeitos rodam, e já se pode ler o `localStorage`",
            ],
            hints: [
              "`Favorito` é chamado duas vezes, em máquinas diferentes.",
              "Efeito roda depois que a tela está de acordo com o componente.",
            ],
            explain:
              "Entre o segundo passo e o quarto existe um botão que parece pronto e não está. É mais um motivo para mandar pouco código: quanto menor o pacote, mais curto esse intervalo.",
          },
        },
        {
          k: "texto",
          text: "A diferença entre os dois lados quase sempre vem de um valor que muda com o lugar ou com a hora: `new Date()`, `Math.random()`, uma data formatada no fuso de cada máquina, um `typeof window` no meio da renderização. No desenvolvimento, o React mostra `Hydration failed` e as duas versões lado a lado. Na publicada, ele refaz aquele pedaço no navegador, e a tela pisca.",
        },
        {
          k: "tabela",
          caption: "De onde vem a diferença e o que fazer",
          head: ["No componente", "Troque por"],
          rows: [
            [
              "`data.toLocaleString()`",
              "um formato com idioma e `timeZone` escritos, ou a data já em texto, vinda do servidor",
            ],
            ["`Math.random()` para um id", "`useId()`"],
            [
              "`localStorage.getItem(…)`",
              "`useSyncExternalStore`, com o valor do servidor no terceiro argumento",
            ],
          ],
        },
        {
          k: "texto",
          text: "Existe um atributo que cala o aviso, `suppressHydrationWarning`. Ele serve para um texto que você sabe que vai diferir, como um relógio. Usado para sossegar o console, esconde o próximo defeito.",
        },
      ],
    },
    {
      id: "tres-portas-para-o-servidor",
      title: "Três portas para o servidor",
      covers: ["fe-nextjs--acoes-rotas-e-proxy"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui o servidor só mostrou. Para receber, há três portas. A ação de servidor é uma função assíncrona marcada com `'use server'`, que o formulário chama como se fosse local. O `route.ts` responde a quem não é a sua tela: o aplicativo do corretor, um aviso do banco. E o `proxy.ts` roda antes da página, para desviar um endereço antigo ou mandar à entrada quem chegou sem sessão.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "app/api/imoveis/route.ts",
          code: `import { listarPublicos } from "../../../lib/imoveis";

export async function GET() {
  const imoveis = await listarPublicos();
  return Response.json(imoveis);
}`,
          notes: [
            {
              from: 3,
              text: "O nome da função é o método HTTP. Um `POST` seria outra função no mesmo arquivo.",
            },
            {
              from: 4,
              text: "A sua própria página não precisa passar por aqui: ela chama `listarPublicos` direto, sem uma volta pela rede.",
            },
          ],
        },
        {
          k: "texto",
          text: "O `proxy.ts` se chamava `middleware.ts` até o Next.js 15. Na 16, arquivo e função mudaram de nome, e o antigo ainda funciona com um aviso. É um dos pontos em que a resposta da IA mais atrasa.",
        },
        {
          k: "texto",
          text: "Para escolher entre as três, pergunte quem está do outro lado. Um formulário seu usa a ação. Um programa usa o `route.ts`. E o `proxy.ts` fica por último: ele roda em todo endereço que casar com o `matcher`, então cada consulta lenta posta ali atrasa todos eles.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Quem chama a ação",
          text: "Ação de servidor parece função, mas é um endereço que aceita `POST` de qualquer pessoa. Esconder o botão não fecha a porta. Quem confere sessão, permissão e dados é a própria ação, a cada chamada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-pode-ver-as-propostas",
            kind: "quiz",
            level: "pratica",
            title: "Quem pode ver as propostas?",
            prompt:
              "As propostas de uma casa só podem ser lidas pela corretora responsável. Três páginas, uma ação e um `route.ts` usam `buscarPropostas(casaId)`. Onde a conferência protege as cinco portas?",
            options: [
              {
                text: "No `proxy.ts`, que olha o endereço antes de qualquer página",
                correct: false,
                feedback:
                  "Ele depende de uma lista de endereços, e a ação responde no endereço da página em que é usada. Basta esquecer um caminho. Serve para desviar cedo quem não tem sessão.",
              },
              {
                text: "No `layout.tsx` da área da equipe, que envolve as três páginas",
                correct: false,
                feedback:
                  "O layout não roda de novo quando a pessoa passa de uma página a outra, e a ação e o `route.ts` nem passam por ele.",
              },
              {
                text: "Dentro de `buscarPropostas`, junto da consulta ao banco",
                correct: true,
                feedback:
                  "Quem quer o dado passa por ela. Uma sexta porta, criada no ano que vem, já nasce protegida.",
              },
              {
                text: "Na tela, mostrando o botão só para a corretora responsável",
                correct: false,
                feedback: "Isso melhora a tela, e o pedido continua podendo ser feito sem ela.",
              },
            ],
            hints: ["Por qual lugar as cinco são obrigadas a passar?"],
            explain:
              "A documentação chama isso de camada de acesso a dados: poucos arquivos com `server-only`, que recebem o pedido, conferem quem está pedindo e devolvem só os campos permitidos. É também a parte menor de revisar quando se procura um vazamento.",
          },
        },
      ],
    },
    {
      id: "a-documentacao-que-voce-ja-tem",
      title: "A documentação que você já tem",
      covers: ["fe-nextjs--documentacao-da-versao"],
      blocks: [
        {
          k: "texto",
          text: "O Next.js muda de nome e de regra entre versões, e a internet guarda todas misturadas. Desde a 16.2, o pacote traz a documentação da versão que você instalou, em `node_modules/next/dist/docs/`. O `llms.txt` é o índice.",
        },
        {
          k: "terminal",
          title: "Num projeto com o Next.js 16.5",
          lines: [
            { cmd: "grep -i 'proxy.js' node_modules/next/dist/docs/llms.txt | head -1" },
            {
              out: "- [proxy.js](app/api-reference/file-conventions/proxy.md): API reference for the proxy.js file.",
            },
          ],
        },
        {
          k: "texto",
          text: "O `next dev` também escreve no `AGENTS.md` um bloco que manda o agente ler esses guias antes de programar. Deixe o bloco lá e peça, na revisão, o caminho do guia que sustenta cada decisão. Assine ainda os avisos de segurança do blog oficial. Parte do seu front agora roda num servidor, e uma falha ali se resolve atualizando no mesmo dia.",
        },
        {
          k: "pense",
          question:
            "O agente responde que `fetch` guarda a resposta por padrão no Next e cita um artigo. O seu projeto está na 16.5. Como você confere em um minuto?",
          answer:
            "Procure `fetch` no `llms.txt` instalado e abra o guia. Nesta versão, ele diz que os pedidos não são guardados por padrão. O artigo podia estar certo quando foi escrito: na 14, o padrão era guardar. Peça ao agente a versão junto com a fonte.",
        },
        {
          k: "texto",
          text: "No desafio, você arruma o projeto pelo terminal. Quatro comandos bastam, além do `nano`: `mv 'de' 'para'` renomeia pasta ou arquivo; `sed -i '1d' arquivo` apaga a primeira linha; `sed -i '1i texto' arquivo` põe uma linha antes da primeira; `sed -i 's|velho|novo|' arquivo` troca um trecho. Nome com colchetes vai entre aspas, porque para o shell `[id]` é um padrão de busca.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-ficha-sem-segredo",
    kind: "terminal",
    level: "desafio",
    title: "A ficha sem segredo",
    prompt:
      "Você está no projeto da Telhado Azul, em Next.js 16. O endereço `/imoveis/7` responde 404, e o HTML da ficha leva o mínimo e o telefone da dona. Comece por `ls -R app components lib` e leia os arquivos com `cat`. Não precisa instalar nem rodar o projeto.\n1. Faça a página que está em `app/imoveis/id` atender qualquer número de imóvel.\n2. `Ficha.tsx` deve rodar só no servidor. A marca de cliente fica só em `Favorito.tsx`, na primeira linha.\n3. `Ficha` entrega a `Favorito` apenas `id` e `favorito`.\n4. O build deve recusar quem importar `lib/imoveis.ts` num componente de cliente.\n5. Crie a tela de espera da ficha num `loading.tsx`, na mesma pasta da página. Ela mostra um texto com a palavra `Carregando`.\n6. Passe o `middleware.ts` para o nome da versão 16, no arquivo e na função. O desvio de `/casas` continua funcionando.",
    setup: {
      cwd: "/home/ana/telhado",
      files: {
        "/home/ana/telhado/package.json": `{
  "name": "telhado",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "16.5.3",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  }
}
`,
        "/home/ana/telhado/next.config.ts": `import type { NextConfig } from "next";

const config: NextConfig = { cacheComponents: true, partialPrefetching: true };

export default config;
`,
        "/home/ana/telhado/middleware.ts": `import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const novo = request.nextUrl.pathname.replace("/casas", "/imoveis");
  return NextResponse.redirect(new URL(novo, request.url));
}

export const config = { matcher: "/casas/:id" };
`,
        "/home/ana/telhado/app/layout.tsx": `export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
`,
        "/home/ana/telhado/app/imoveis/id/page.tsx": `import { notFound } from "next/navigation";
import { Ficha } from "../../../components/Ficha";
import { buscarImovel } from "../../../lib/imoveis";

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const imovel = await buscarImovel(id);
  if (!imovel) notFound();
  return <Ficha imovel={imovel} />;
}
`,
        "/home/ana/telhado/components/Ficha.tsx": `"use client";
import type { Imovel } from "../lib/imoveis";
import { Favorito } from "./Favorito";

export function Ficha({ imovel }: { imovel: Imovel }) {
  return (
    <article>
      <h1>{imovel.titulo}</h1>
      <Favorito {...imovel} />
    </article>
  );
}
`,
        "/home/ana/telhado/components/Favorito.tsx": `import { useState } from "react";

export function Favorito({ id, favorito }: { id: string; favorito: boolean }) {
  const [marcado, setMarcado] = useState(favorito);
  return (
    <button type="button" aria-pressed={marcado} onClick={() => setMarcado(!marcado)}>
      Guardar a casa {id}
    </button>
  );
}
`,
        "/home/ana/telhado/lib/imoveis.ts": `import { connection } from "next/server";

export type Imovel = {
  id: string;
  titulo: string;
  minimo: number;
  telefoneDono: string;
  favorito: boolean;
};

// No projeto de verdade, uma consulta ao banco.
const IMOVEIS: Imovel[] = [
  { id: "7", titulo: "Casa da ladeira", minimo: 412000, telefoneDono: "5550-0177", favorito: false },
];

export async function buscarImovel(id: string) {
  await connection();
  return IMOVEIS.find((imovel) => imovel.id === id);
}
`,
      },
    },
    goals: [
      {
        name: "A página atende qualquer número de imóvel",
        hint: "O nome da pasta é o pedaço do endereço. Entre colchetes, ele vira variável: `mv app/imoveis/id 'app/imoveis/[id]'`.",
        check:
          "cd /home/ana/telhado/app/imoveis; grep -q 'await params' '[id]/page.tsx' && [ ! -e id/page.tsx ]",
      },
      {
        name: "`Ficha.tsx` roda só no servidor, e `Favorito.tsx` abre a porta",
        hint: 'A marca vai na primeira linha do arquivo: `"use client";`. Apague só a de `Ficha.tsx`: os imports dos dois arquivos ficam.',
        check:
          'cd /home/ana/telhado/components; ! grep -qE "^ *[\\"\']use client" Ficha.tsx && f=$(tr "\\n" " " < Ficha.tsx) && { ! echo "$f" | grep -qE ": *Imovel\\b" || echo "$f" | grep -qE "(import [^;\\"\']*|type +|interface +)\\bImovel\\b"; } && echo "$f" | grep -qE "import [^;\\"\']*\\bFavorito\\b" && tr "\\n" " " < Favorito.tsx | grep -qE "import [^;\\"\']*\\b(useState|React)\\b" && grep -m1 . Favorito.tsx | grep -qE "^ *([\\"\'])use client\\1 *;? *$" && grep -q \'useState(favorito)\' Favorito.tsx',
      },
      {
        name: "`Favorito` recebe só `id` e `favorito`",
        hint: "Os três pontos levam todos os campos. Escreva um por um, como em `id={imovel.id}`.",
        check:
          "f=$(tr '\\n' ' ' < /home/ana/telhado/components/Ficha.tsx); t=$(echo \"$f\" | grep -oE '<Favorito[^>]*>'); echo \"$t\" | grep -qE ' id=\\{ *(imovel\\.)?id *\\}' && echo \"$t\" | grep -qE ' favorito=\\{ *(imovel\\.)?favorito *\\}' && [ \"$(echo \"$t\" | grep -o '=' | grep -c .)\" = 2 ] && ! echo \"$t\" | grep -q '\\.\\.\\.' && echo \"$f\" | grep -q '<h1>'",
      },
      {
        name: "O build recusa `lib/imoveis.ts` no navegador",
        hint: 'Uma linha a mais no começo do arquivo: `import "server-only";`.',
        check:
          "f=/home/ana/telhado/lib/imoveis.ts; grep -qE \"^ *import +([\\\"'])server-only\\1 *;? *$\" $f && { ! grep -q 'connection()' $f || tr '\\n' ' ' < $f | grep -qE 'import [^;(]*\\bconnection\\b'; } && grep -q 'export async function buscarImovel' $f",
      },
      {
        name: "A ficha tem uma tela de espera",
        hint: "Na mesma pasta da página, um `loading.tsx` que exporta por padrão um componente: `export default function Espera() { … }`.",
        check:
          "f='/home/ana/telhado/app/imoveis/[id]/loading.tsx'; grep -q 'export default' \"$f\" && sed -E 's/(function|const) +[A-Za-z]+//g; s/default +[A-Za-z]+//g' \"$f\" | grep -qi 'carregando' && grep -q '<' \"$f\"",
      },
      {
        name: "O desvio de `/casas` usa o nome novo",
        hint: "Mude o nome do arquivo para `proxy.ts` e o da função para `proxy`.",
        check:
          "cd /home/ana/telhado; [ ! -e middleware.ts ] && grep -qE 'export +(default +)?(async +)?(function|const) +proxy\\b' proxy.ts && ! grep -q middleware proxy.ts && grep -q '/casas/:id' proxy.ts && grep -q 'NextResponse.redirect' proxy.ts",
      },
    ],
    solution: [
      "mv app/imoveis/id 'app/imoveis/[id]'",
      "sed -i '1d' components/Ficha.tsx",
      "sed -i '1i \"use client\";' components/Favorito.tsx",
      "sed -i 's|{...imovel}|id={imovel.id} favorito={imovel.favorito}|' components/Ficha.tsx",
      "sed -i '1i import \"server-only\";' lib/imoveis.ts",
      "echo 'export default function Espera() { return <p>Carregando a casa…</p>; }' > 'app/imoveis/[id]/loading.tsx'",
      "mv middleware.ts proxy.ts",
      "sed -i 's|function middleware|function proxy|' proxy.ts",
    ],
    hints: [
      "Faça um item por vez e confira com `cat` antes de passar ao próximo. O `nano` serve para todos.",
      "Marca: `sed -i '1d' components/Ficha.tsx` apaga a de cima, e `sed -i '1i \"use client\";' components/Favorito.tsx` cria a outra.",
      "Props: troque `{...imovel}` por `id={imovel.id} favorito={imovel.favorito}`. Espera: `echo 'export default function Espera() { return <p>Carregando…</p>; }' > 'app/imoveis/[id]/loading.tsx'`.",
    ],
    explain:
      "Fiz o build deste projeto no Next.js 16.5. Só com a pasta renomeada e a tela de espera criada, o HTML de `/imoveis/7` trazia o mínimo e o telefone. Depois dos seus consertos, nenhum dos dois aparece, e `/casas/7` leva à ficha. Sem a tela de espera, o build nem terminaria: ele acusa que a rota espera por dado fora de um `<Suspense>`. No seu projeto, repita a prova do comprador: abra o código da página publicada e procure pelo nome de um campo que ninguém deveria ver.",
  },
  recap: [
    "A pasta é o endereço, `[id]` é a parte variável, e só existe página onde há `page.tsx`.",
    "Ponha o `await` o mais fundo possível, dentro de um `<Suspense>`.",
    "`'use client'` abre uma porta, e os imports do arquivo passam por ela.",
    "Toda prop de componente de cliente chega legível ao navegador, inclusive o campo que ele não usa.",
    "O primeiro HTML tem de ser igual nos dois lados.",
    "Permissão se confere junto do dado. O `proxy.ts` só desvia.",
  ],
};
