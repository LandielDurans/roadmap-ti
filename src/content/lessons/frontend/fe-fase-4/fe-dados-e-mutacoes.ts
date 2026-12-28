import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "fe-dados-e-mutacoes",
  opening:
    "Sete da manhã na Praia do Farol. O Caio pegou o celular na véspera, passou o próprio turno do posto 5 para o 3, e a tela mostrou 3 na hora. O servidor tinha recusado: a Bia já estava lá. Ninguém contou isso à tela. Agora há dois salva-vidas no posto 3, nenhum no 5, e o quadro da sala da chefia ainda mostra a escala de ontem. São dois defeitos, e nenhum deles é de desenho.",
  goal: "No fim você decide o que pode ser guardado e por quanto tempo, renova só o que mudou, escreve uma ação que desconfia de quem a chama, monta um formulário que não apaga o que foi digitado e trata pedido repetido, conflito e volta atrás.",
  chapters: [
    {
      id: "tres-perguntas-antes-do-cache",
      title: "Três perguntas antes do cache",
      covers: ["fe-dados-e-mutacoes--tres-perguntas"],
      blocks: [
        {
          k: "texto",
          text: "Cache é uma resposta guardada para não refazer o trabalho. Antes de guardar qualquer dado, responda a três perguntas. Quem pode ver isto? Por quanto tempo pode estar velho? O que faz com que ele mude? Se você não sabe responder à terceira, a tela vai mostrar dado velho e ninguém vai saber por quê.",
        },
        {
          k: "tabela",
          caption: "As respostas da Praia do Farol",
          head: ["Dado", "Quem vê", "Pode estar velho", "O que o muda"],
          rows: [
            ["Mapa dos cinco postos", "qualquer pessoa", "semanas", "uma obra na praia"],
            [
              "Escala do dia",
              "a equipe",
              "alguns minutos, se a troca aparecer na hora",
              "uma troca de posto",
            ],
            ["Telefone e folgas do Caio", "ele e a chefia", "nada", "ele mesmo"],
          ],
        },
        {
          k: "texto",
          text: "A primeira pergunta é a que machuca. Uma resposta guardada é entregue a quem fizer o mesmo pedido. Se ela depende de quem está logado e a pessoa não faz parte do pedido, a segunda visita recebe os dados da primeira. Dado pessoal fica fora do cache comum.",
        },
        {
          k: "pense",
          question:
            "A escala mostra o nome de cada salva-vidas para a equipe, e só `Posto ocupado` para o banhista. Dá para guardar uma resposta só para os dois?",
          answer:
            "Não, porque o conteúdo depende de quem olha. Guarde duas: uma função pública, que nem lê os nomes, e outra para a equipe, chamada depois de conferir a sessão. Guardar a completa e esconder os nomes na tela manda todos eles ao navegador do banhista.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-da-para-guardar",
            kind: "quiz",
            level: "aquecimento",
            title: "O que dá para guardar?",
            prompt:
              "A página de entrada da equipe está lenta. Ela mostra quatro coisas. Qual pode ir para um cache comum a todos, com prazo de dias, sem dar a ninguém uma informação errada ou alheia?",
            options: [
              {
                text: "A frase `Olá, Caio`, montada com o nome lido da sessão",
                correct: false,
                feedback: "A segunda pessoa a entrar seria recebida como Caio.",
              },
              {
                text: "A lista de quem está em cada posto agora",
                correct: false,
                feedback:
                  "É igual para todos, mas muda a cada troca. Com prazo de dias e nada que a renove, repete a história da abertura.",
              },
              {
                text: "O mapa com a posição dos cinco postos",
                correct: true,
                feedback: "Igual para todos, muda quase nunca, e uma obra tem data para avisar.",
              },
              {
                text: "O total de folgas que ainda restam ao salva-vidas",
                correct: false,
                feedback: "É de uma pessoa só. Num cache comum, cada um veria o total de outro.",
              },
            ],
            hints: ["Faça as três perguntas a cada item. Um só passa nas três."],
            explain:
              "Repare que a escala do dia não é proibida. Ela pode ser guardada por pouco tempo, desde que a troca de posto a renove na hora. É disso que tratam os dois próximos capítulos.",
          },
        },
      ],
    },
    {
      id: "guardar-com-prazo-e-etiqueta",
      title: "Guardar com prazo e etiqueta",
      covers: ["fe-dados-e-mutacoes--cache-no-servidor"],
      blocks: [
        {
          k: "texto",
          text: "No Next.js 16, com `cacheComponents` ligado no `next.config.ts`, você marca uma função com `use cache`. `cacheLife` diz a duração, com um nome pronto como `minutes` ou `days`, e `cacheTag` cola uma etiqueta para você achar aquela resposta depois.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "lib/escala.ts",
          code: `import { cacheLife, cacheTag } from "next/cache";

export async function escalaDoDia(dia: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("escala", \`escala:\${dia}\`);
  return banco.turnos.listar({ dia });
}`,
          notes: [
            {
              from: 3,
              text: "O argumento faz parte da chave: cada dia tem a própria resposta guardada.",
            },
            {
              from: 5,
              text: "Refaz por trás depois de um minuto, e descarta de vez depois de uma hora.",
            },
            { from: 6, text: "Duas etiquetas: uma para a escala toda, outra para um dia só." },
          ],
        },
        {
          k: "texto",
          text: "No servidor, a duração tem dois tempos. Passado o primeiro, `revalidate`, quem chega ainda recebe a resposta guardada, e uma nova é feita por trás para o próximo. Passado o segundo, `expire`, a resposta velha não serve mais, e a pessoa espera. É por isso que uma tela pode atualizar só na segunda visita. Há um terceiro tempo, `stale`: por quanto tempo o navegador reusa o que já recebeu sem perguntar ao servidor. Em `minutes`, são 5 minutos.",
        },
        {
          k: "diagrama",
          caption:
            "A vida, no servidor, de uma resposta guardada com `cacheLife('minutes')`, no Next.js 16.5. Os dois limites vêm da documentação dessa versão.",
          diagram: {
            type: "linha-do-tempo",
            events: [
              { label: "0 a 1 min", text: "Fresca: a guardada, sem consultar o banco." },
              {
                label: "1 min a 1 h",
                text: "Passada: quem chega vê a guardada, e a nova é feita por trás.",
              },
              { label: "Depois de 1 h", text: "Vencida: quem chega espera pela nova." },
            ],
          },
        },
        {
          k: "texto",
          text: "Um dado que precisa ser sempre o de agora não leva `use cache`. Ele fica num componente dentro de `<Suspense>`, como a ficha da casa na aula anterior, e a página em volta continua rápida. Essa é a escolha padrão quando você está em dúvida: um pouco mais lento e certo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-cache-em-miniatura",
            kind: "codigo",
            runtime: "js",
            level: "pratica",
            title: "Um cache em miniatura",
            prompt:
              'Escreva `criarCache(agora)`, um modelo pequeno do que o Next faz. `agora()` devolve os segundos do relógio. O objeto devolvido tem `ler(chave, regra, buscar)` e `marcar(etiqueta)`.\n- `chave` é uma lista, como `["escala", "sexta"]`. Outra lista com o mesmo conteúdo é a mesma chave\n- sem resposta guardada, `ler` chama `buscar()`, guarda e devolve o resultado\n- com idade menor que `regra.revalidate`, devolve o guardado sem buscar\n- dali até `regra.expire`, devolve o guardado e já deixa o resultado de um novo `buscar()` para a próxima leitura\n- com idade igual ou maior que `regra.expire`, busca e devolve o novo\n- `marcar(etiqueta)` faz as respostas que têm essa etiqueta em `regra.tags` serem buscadas na próxima leitura, sem mostrar a velha',
            setup: `const __cena = () => { let t = 0, n = 0; const c = criarCache(() => t); const regra = { revalidate: 60, expire: 3600, tags: ["escala", "escala:sexta"] }; return { c, regra, ir: (x) => { t = x; }, buscar: () => "v" + ++n, vezes: () => n }; };`,
            starter: `function criarCache(agora) {
  const guardados = new Map();
  return {
    ler(chave, regra, buscar) {
      if (!guardados.has(chave)) guardados.set(chave, buscar());
      return guardados.get(chave);
    },
    marcar(etiqueta) {
      guardados.clear();
    },
  };
}

let segundos = 0;
let consultas = 0;
const cache = criarCache(() => segundos);
const regra = { revalidate: 60, expire: 3600, tags: ["escala"] };
const lerSexta = () => cache.ler(["escala", "sexta"], regra, () => "consulta " + ++consultas);

console.log(lerSexta());
segundos = 90;
console.log(lerSexta());
console.log(lerSexta());
`,
            solution: `function criarCache(agora) {
  const guardados = new Map();
  return {
    ler(chave, regra, buscar) {
      const nome = JSON.stringify(chave);
      const renovar = () => {
        const novo = { valor: buscar(), feito: agora(), tags: regra.tags };
        guardados.set(nome, novo);
        return novo.valor;
      };

      const guardado = guardados.get(nome);
      if (!guardado) return renovar();
      const idade = agora() - guardado.feito;
      if (idade >= regra.expire) return renovar();
      if (idade >= regra.revalidate) renovar();
      return guardado.valor;
    },
    marcar(etiqueta) {
      for (const [nome, guardado] of guardados) {
        if (guardado.tags.includes(etiqueta)) guardados.delete(nome);
      }
    },
  };
}

let segundos = 0;
let consultas = 0;
const cache = criarCache(() => segundos);
const regra = { revalidate: 60, expire: 3600, tags: ["escala"] };
const lerSexta = () => cache.ler(["escala", "sexta"], regra, () => "consulta " + ++consultas);

console.log(lerSexta());
segundos = 90;
console.log(lerSexta());
console.log(lerSexta());
`,
            tests: [
              {
                name: "a mesma chave em outra lista usa a mesma resposta",
                hint: "Duas listas iguais são objetos diferentes para o `Map`. Transforme a chave em texto.",
                expr: `(() => { const s = __cena(); const l = (...k) => s.c.ler(k, s.regra, s.buscar); return [l("escala", "sexta"), l("escala", "sexta"), l("escala", "sabado"), l("escala", "sexta"), s.vezes()]; })()`,
                expect: `["v1", "v1", "v2", "v1", 2]`,
              },
              {
                name: "partes diferentes não se confundem ao virar texto",
                hint: "Juntar tudo sem separador faz `ab` e `c` virarem `a` e `bc`. `JSON.stringify` guarda a divisão.",
                expr: `(() => { const s = __cena(); const l = (...k) => s.c.ler(k, s.regra, s.buscar); return [l("ab", "c"), l("a", "bc"), l("ab,c")]; })()`,
                expect: `["v1", "v2", "v3"]`,
              },
              {
                name: "depois de `revalidate`, mostra a velha uma vez e a nova em seguida",
                hint: "Guarde o valor antigo antes de renovar, e devolva o antigo.",
                expr: `(() => { const s = __cena(); const l = () => s.c.ler(["x"], s.regra, s.buscar); const r = [l()]; s.ir(59); r.push(l()); s.ir(60); r.push(l(), l()); s.ir(119); r.push(l()); s.ir(120); r.push(l(), l()); return r; })()`,
                expect: `["v1", "v1", "v1", "v2", "v2", "v2", "v3"]`,
              },
              {
                name: "depois de `expire`, não mostra a velha",
                expr: `(() => { const s = __cena(); const l = () => s.c.ler(["x"], s.regra, s.buscar); const r = [l()]; s.ir(3600); r.push(l(), l()); return [...r, s.vezes()]; })()`,
                expect: `["v1", "v2", "v2", 2]`,
              },
              {
                name: "`marcar` renova só o que tem a etiqueta, já na próxima leitura",
                hint: "Percorra o que está guardado e apague só quem tem a etiqueta em `tags`.",
                expr: `(() => { const s = __cena(); const outra = { ...s.regra, tags: ["postos"] }; const e = () => s.c.ler(["escala"], s.regra, s.buscar), p = () => s.c.ler(["postos"], outra, s.buscar); const r = [e(), p()]; s.c.marcar("escala:sexta"); r.push(e(), p()); s.c.marcar("escala:sex"); r.push(e()); return r; })()`,
                expect: `["v1", "v2", "v3", "v2", "v3"]`,
              },
              {
                name: "resposta vazia também fica guardada",
                hint: "Um valor como `null` ou 0 é uma resposta. Pergunte se há registro, e não se o valor é verdadeiro.",
                expr: `(() => { const s = __cena(); let n = 0; const l = () => s.c.ler(["x"], s.regra, () => { n++; return null; }); return [l(), l(), n]; })()`,
                expect: "[null, null, 1]",
              },
            ],
            hints: [
              "Guarde um objeto por chave: o valor, a hora em que foi feito e as etiquetas.",
              "Escreva uma função `renovar()`, que busca, guarda e devolve. Três das quatro saídas a usam.",
              "No meio-termo, chame `renovar()` e devolva `guardado.valor`, que ainda é o antigo.",
            ],
            explain:
              "Seu cache responde às três perguntas com a chave, a duração e a etiqueta. Repare no segundo teste: uma chave malfeita entrega a resposta de um a outro. No Next, a chave sai dos argumentos e dos valores que a função usa de fora, e por isso um `use cache` não pode ler `cookies()` por dentro. Leia fora e passe por argumento.",
          },
        },
      ],
    },
    {
      id: "renovar-so-o-que-mudou",
      title: "Renovar só o que mudou",
      covers: ["fe-dados-e-mutacoes--invalidar-com-intencao"],
      blocks: [
        {
          k: "texto",
          text: "Depois de gravar, alguém precisa dizer que o guardado envelheceu. O Next tem quatro jeitos, e a escolha depende de quem vai olhar primeiro. `updateTag` derruba o que tem a etiqueta e já devolve a tela nova na resposta da ação: quem salvou vê o que salvou. `revalidateTag` com `'max'` só marca, e o próximo visitante ainda pode ver a versão anterior uma vez.",
        },
        {
          k: "texto",
          text: "`refresh` refaz a tela atual sem mexer no que está guardado, para o dado que nunca foi para o cache. `revalidatePath` renova por endereço, quando você não sabe quais dados a página usa. Se sabe, a etiqueta acerta mais, porque atinge o mesmo dado em todas as telas.",
        },
        {
          k: "texto",
          text: "Dê às etiquetas nomes que digam o assunto, e use duas por resposta: a geral, `escala`, e a específica, `escala:sexta`. A troca do Caio derruba só a sexta. A mudança de temporada derruba a escala toda. E escreva a etiqueta num lugar só, uma função `etiquetaDoDia(dia)`, porque um erro de digitação aqui não dá erro nenhum: a tela só fica velha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-jeito-de-renovar",
            kind: "associar",
            level: "pratica",
            title: "Qual jeito de renovar?",
            prompt:
              "Todas as situações acontecem no servidor, logo depois de gravar. Ligue cada uma à chamada certa.",
            pairs: [
              {
                left: "O Caio salvou um turno e precisa ver o resultado na mesma resposta",
                right: "`updateTag('escala:sexta')`",
              },
              {
                left: "A estação do tempo avisou, por um `route.ts`, que o mar virou, e uma visita de atraso não faz mal",
                right: "`revalidateTag('mares', 'max')`",
              },
              {
                left: "A ação marcou um recado como lido, e o contador do topo não usa cache",
                right: "`refresh()`",
              },
              {
                left: "Um endereço só mostra o texto antigo, e ninguém etiquetou o que ele lê",
                right: "`revalidatePath('/regras')`",
              },
            ],
            hints: [
              "`updateTag` só funciona dentro de uma ação de servidor. Qual situação não está numa?",
              "Se não há nada guardado, não há etiqueta para derrubar. Basta refazer a tela.",
            ],
            explain:
              "Em exemplos antigos você vai ver `revalidateTag` com um argumento só. No Next.js 16, essa forma está em desuso, e o TypeScript reclama. Outro detalhe que derruba gente: `redirect` interrompe a função, então renove antes dele.",
          },
        },
      ],
    },
    {
      id: "a-acao-que-desconfia",
      title: "A ação que desconfia",
      covers: ["fe-dados-e-mutacoes--acao-de-servidor"],
      blocks: [
        {
          k: "texto",
          text: "`'use server'` transforma a função num endereço da internet. O formulário a chama com educação, mas qualquer pessoa pode mandar o próprio `POST`, com os argumentos que quiser. O tipo do TypeScript não ajuda: ele não existe mais quando o pedido chega.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Quem é? Leia a sessão no servidor.",
            "Pode mexer nisto? Compare o dono do registro com a sessão, nunca com um campo do pedido.",
            "O dado presta? Confira tipo, faixa e tamanho, e use só os campos que você conferiu.",
            "O que devolver? Só o que a tela vai mostrar. A resposta inteira fica legível no navegador.",
          ],
        },
        {
          k: "texto",
          text: 'Para o terceiro item, um esquema de validação poupa trabalho e erro. Bibliotecas como o Zod descrevem o formato uma vez, e dali saem a conferência e o tipo. Tudo o que vem de um `FormData` é texto ou arquivo, inclusive o número: `formData.get("posto")` devolve `"3"`, ou `null` se o campo não veio.',
        },
        {
          k: "pense",
          question:
            "O botão `Trocar` só aparece para quem é dono do turno. A ação ainda precisa conferir o dono?",
          answer:
            "Precisa. O botão decide o que a pessoa vê, e o endereço da ação continua aceitando pedidos. Basta copiar um envio seu no painel Network, trocar o número do turno e mandar de novo. Faça esse teste no seu projeto: ele leva dois minutos e mostra mais que uma revisão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-acao-que-acredita",
            kind: "achar-linha",
            level: "pratica",
            title: "A ação que acredita em tudo",
            prompt:
              "Um agente escreveu esta ação, e ela passa no teste feito pela tela. Marque as três linhas em que ela acredita no pedido sem conferir ou entrega mais do que devia.",
            lang: "ts",
            code: `"use server";

export async function mudarPosto(pedido: Pedido) {
  const sessao = await lerSessao();
  if (!sessao) return { ok: false, motivo: "entrar" };

  const turno = await banco.turnos.buscar(pedido.turnoId);
  if (!turno) return { ok: false, motivo: "não encontrado" };
  if (turno.pessoaId !== pedido.pessoaId) {
    return { ok: false, motivo: "não encontrado" };
  }

  await banco.turnos.gravar(turno.id, { ...pedido });
  updateTag(\`escala:\${turno.dia}\`);
  return { ok: true, turno };
}`,
            lines: [9, 13, 15],
            hints: [
              "A sessão é lida e conferida. Ela é usada depois disso?",
              "Procure o objeto que vai inteiro de um lado para o outro. Há um na entrada e outro na saída.",
            ],
            explain:
              "Na linha 9, basta mandar o `pessoaId` do Caio para mexer no turno dele: compare com `sessao.pessoaId`. Na 13, os três pontos gravam qualquer campo que vier, até `horasExtras`. Na 15, o turno sai com telefone e observações da chefia. A resposta igual para turno inexistente e turno alheio está certa: não conta a um estranho quais números existem.",
          },
        },
      ],
    },
    {
      id: "o-formulario-que-responde",
      title: "O formulário que responde",
      covers: [
        "fe-dados-e-mutacoes--formulario-com-estado",
        "fe-dados-e-mutacoes--erro-esperado-e-inesperado",
      ],
      blocks: [
        {
          k: "texto",
          text: "`<form action={…}>` aceita uma função. O `useActionState` liga essa função à tela e devolve três coisas: o último resultado, a ação para pôr no formulário e um valor que diz se ela está em andamento. A sua função passa a receber dois argumentos, nesta ordem: o resultado anterior e o `FormData`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "nao-apague-o-que-ela-escreveu",
            kind: "lacunas",
            level: "pratica",
            title: "Não apague o que ela escreveu",
            prompt:
              "Quando a ação termina, o React limpa os campos do formulário, mesmo que o servidor tenha recusado. A ação `trocar` devolve `{ erro, posto }`, com o texto que a pessoa mandou. Complete para o campo voltar preenchido e o botão travar durante o envio.",
            lang: "ts",
            template: `const inicio = { erro: "", posto: "" };

export function Troca() {
  const [estado, enviar, enviando] = {{1}}(trocar, inicio);

  return (
    <form {{2}}={enviar}>
      <label htmlFor="posto">Novo posto</label>
      <input id="posto" name="posto" {{3}}={estado.posto} aria-describedby="erro" />
      <p id="erro" role="alert">{estado.erro}</p>
      <button disabled={{{4}}}>{enviando ? "Trocando…" : "Trocar"}</button>
    </form>
  );
}`,
            blanks: [
              { accept: ["useActionState", "React.useActionState"] },
              { accept: ["action"] },
              { accept: ["defaultValue"] },
              { accept: ["enviando", "enviando === true"] },
            ],
            hints: [
              "A segunda é o atributo do formulário que recebe a função.",
              "Com `value`, o campo travaria no texto do estado. Que prop dá só o valor de partida?",
            ],
            explain:
              'Rodei este formulário no React 19.3 com um segundo campo sem `defaultValue`: depois da recusa, o posto voltou com o 3 digitado, e o outro voltou vazio. O `role="alert"` já está na tela, vazio, para o leitor de tela anunciar o texto quando ele entra.',
          },
        },
        {
          k: "texto",
          text: "Repare que `erro` veio no retorno. Posto ocupado, campo em branco e prazo vencido são respostas possíveis do trabalho: devolva e mostre perto do campo. Banco fora do ar é outra coisa. Deixe a exceção subir até o `error.tsx`, que oferece tentar de novo, e registre-a. Um `try/catch` que transforma os dois em `algo deu errado` tira da pessoa a chance de corrigir e de você a chance de saber.",
        },
        {
          k: "texto",
          text: "Vazio também não é falha. `Nenhum turno na sexta` é uma informação, com um botão para criar o primeiro. Se a consulta quebrou e a tela diz `Nenhum turno`, a praia fica sem ninguém e o sistema parece saudável.",
        },
      ],
    },
    {
      id: "mostrar-antes-de-saber",
      title: "Mostrar antes de saber",
      covers: [
        "fe-dados-e-mutacoes--otimismo-com-volta",
        "fe-dados-e-mutacoes--envio-duplo-e-conflito",
      ],
      blocks: [
        {
          k: "texto",
          text: "Atualização otimista é mostrar o resultado antes de o servidor confirmar. O `useOptimistic` faz isso com a volta incluída: o valor provisório vale enquanto a ação roda. Quando ela acaba, a tela mostra o que a prop disser, tenha ela mudado ou não.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-cinco-que-nao-ficou",
            kind: "prever",
            level: "pratica",
            title: "O 5 que não ficou",
            prompt:
              "O turno está no posto 3, e a linha `posto 3` já saiu no console. A pessoa clica. O servidor responde `ocupado` meio segundo depois, e a prop `posto` continua 3. Escreva as três linhas que aparecem a partir do clique.",
            lang: "ts",
            code: `function Turno({ posto, trocar }: Props) {
  const [visto, setVisto] = useOptimistic(posto);

  async function mover() {
    setVisto(5);
    const resposta = await trocar(5);
    console.log(resposta);
  }

  console.log("posto", visto);
  return (
    <form action={mover}>
      <button>Ir para o 5</button>
    </form>
  );
}`,
            accept: ["posto 5\nocupado\nposto 3"],
            hints: [
              "`setVisto(5)` pede uma renderização agora, sem esperar o servidor.",
              "Depois da resposta, a ação termina. O que vale para `visto` quando nenhuma ação está em andamento?",
            ],
            explain:
              "A volta foi automática, e silenciosa demais. A pessoa viu 5, guardou o celular e não viu o 3 reaparecer. Era esta a tela do Caio, com um defeito a mais: ela usava `useState`, e nem voltar voltava. Mostre a recusa em texto e diga o que fazer. E não use otimismo onde o engano custa caro, como pagamento ou uma praia sem ninguém no posto.",
          },
        },
        {
          k: "texto",
          text: "O segundo problema é o pedido repetido. A conexão cai depois que o servidor gravou, a tela não fica sabendo e a pessoa tenta de novo. Travar o botão ajuda contra o clique duplo, mas não contra isso. A saída é uma chave de idempotência: a tela cria um identificador por intenção e o manda em toda tentativa. O servidor que já viu aquela chave devolve a mesma resposta, sem gravar outra vez.",
        },
        {
          k: "codigo",
          lang: "ts",
          title: "A chave nasce com a intenção, e não com o envio",
          code: `const [chave, setChave] = useState(() => crypto.randomUUID());

async function enviar(posto: string) {
  const resposta = await trocar({ chave, turnoId, posto, versao });
  if (resposta.ok) setChave(crypto.randomUUID());
}`,
          notes: [
            {
              from: 4,
              text: "Se a rede cair aqui, a chave continua a mesma, e a nova tentativa é reconhecida.",
            },
            { from: 5, text: "Deu certo: a próxima troca é outra intenção e ganha outra chave." },
          ],
        },
        {
          k: "texto",
          text: "O terceiro é o conflito. A chefia mudou o turno enquanto a tela do Caio estava aberta. Se a dele gravar por cima, a mudança dela some sem aviso. Mande junto o número da versão que a pessoa estava vendo: se o registro já está em outra, o servidor recusa e devolve o estado atual, para ela decidir de novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-fila-das-trocas",
            kind: "numero",
            level: "pratica",
            title: "A fila das trocas",
            prompt:
              "Da mesma tela, a chefe dispara três ações de servidor: aos 0, 100 e 200 ms. Cada uma leva 500 ms no servidor. O Next manda as ações de um mesmo cliente uma por vez. Em quantos milissegundos, contando do primeiro clique, a terceira termina? Ignore o tempo da rede.",
            answer: 1500,
            tolerance: 10,
            unit: "ms",
            hints: ["A segunda só sai quando a primeira volta. A que horas isso acontece?"],
            explain:
              "Se corressem juntas, a terceira acabaria em 700. Na fila, terminam aos 500, 1.000 e 1.500. Para mudar vários turnos de uma vez, faça uma ação só, que recebe a lista. E não conte com essa fila como proteção: ela existe em cada tela, e duas pessoas em dois celulares não esperam uma pela outra.",
          },
        },
      ],
    },
    {
      id: "quando-o-navegador-guarda",
      title: "Quando o navegador guarda",
      covers: ["fe-dados-e-mutacoes--cache-no-navegador"],
      blocks: [
        {
          k: "texto",
          text: "Página que busca no servidor resolve a maioria das telas. Uma biblioteca de dados no navegador, como o TanStack Query, faz sentido quando a tela vive sozinha: um painel que se atualiza a cada poucos segundos, uma lista que cresce com a rolagem, muitas edições sem trocar de página. Ela traz chave, prazo e renovação, as mesmas três peças do seu cache.",
        },
        {
          k: "texto",
          text: "O cuidado é não criar dois donos. Se a página já trouxe a escala do servidor e o navegador guarda outra cópia, `updateTag` renova uma e deixa a outra velha. Escolha quem manda em cada dado e escreva isso. Se o servidor entrega os dados iniciais à biblioteca, daí em diante quem os renova é ela.",
        },
        {
          k: "pense",
          question:
            "Um projeto que você herdou busca tudo em `useEffect`, guarda em `useState` e repete `carregando` e `erro` em vinte telas. O que você muda primeiro?",
          answer:
            "Separe as telas em dois grupos. As que só mostram dados passam a buscar no servidor, e o efeito some. As que precisam se renovar sozinhas vão para a biblioteca, que já traz espera, erro e nova tentativa. Mude uma tela de cada grupo, compare e só então siga com as outras. O que você não deve fazer é escrever a sua própria biblioteca no meio do caminho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "uma-biblioteca-a-mais",
            kind: "quiz",
            level: "pratica",
            title: "Uma biblioteca a mais?",
            prompt:
              "Quatro telas do sistema da praia. Em qual delas o cache no navegador paga o próprio peso?",
            options: [
              {
                text: "A página de regras, com texto e três fotos",
                correct: false,
                feedback: "Nada muda enquanto a pessoa lê. O cache do servidor basta.",
              },
              {
                text: "O formulário de cadastro, que grava e volta à lista",
                correct: false,
                feedback: "Uma ação e `updateTag` dão conta. Não há nada para manter vivo na tela.",
              },
              {
                text: "O quadro da chefia, aberto o dia todo e renovado a cada 15 segundos",
                correct: true,
                feedback:
                  "Busca repetida, pausa quando a aba some, nova tentativa e aviso de dado velho: é o trabalho que a biblioteca já traz pronto.",
              },
              {
                text: "A lista de turnos da semana, aberta uma vez por dia para consulta",
                correct: false,
                feedback:
                  "O HTML já chega com a lista. Uma biblioteca acrescentaria JavaScript e uma segunda cópia.",
              },
            ],
            hints: ["Em qual delas o dado precisa mudar sem que a pessoa toque em nada?"],
            explain:
              "Mesmo no quadro, a primeira carga pode vir do servidor. O que decide é o tempo que a tela passa aberta e quem precisa saber da mudança. No projeto que não usa Next nem outra base com servidor, a biblioteca costuma ser a primeira escolha.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-troca-de-posto",
    kind: "codigo",
    runtime: "js",
    level: "desafio",
    title: "A troca de posto",
    prompt:
      'Escreva `trocar(banco, sessao, pedido)`, o miolo da ação que falhou com o Caio. `sessao` é `null` ou `{ pessoaId, papel }`. `pedido` vem de um formulário: os campos `chave`, `turnoId`, `posto` e `versao` deveriam ser textos, mas podem faltar ou trazer qualquer coisa. Cada recusa é `{ ok: false, motivo }`, e a primeira que valer é a resposta:\n1. sem sessão: `"entrar"`\n2. `chave` ou `turnoId` que não seja texto com algo dentro, `posto` que não seja de `"1"` a `"5"`: `"dados"`\n3. turno que não existe, ou que é de outra pessoa e quem pede não tem o papel `"chefe"`: `"não encontrado"`\n4. a mesma pessoa já fez uma troca com essa `chave`: devolva a mesma resposta daquela vez e não mude nada\n5. `versao` diferente da do turno: `"conflito"`, com `turno` como está agora\n6. já há outra pessoa naquele `posto`, no mesmo `dia`: `"ocupado"`\n\nSe nada recusou, mude `posto` e some 1 à `versao` do turno, chame `banco.renovar("escala:" + dia)` e devolva `{ ok: true, turno }`. O `turno` das respostas tem só `id`, `dia`, `posto` e `versao`. `banco.feitas` é um `Map` vazio, para você guardar o que precisar.',
    setup: `const __banco = () => { const b = { feitas: new Map(), renovadas: [], renovar(t) { b.renovadas.push(t); }, turnos: [
  { id: "t1", pessoaId: "bia", dia: "sexta", posto: 3, versao: 7, telefone: "5550-0101" },
  { id: "t2", pessoaId: "caio", dia: "sexta", posto: 5, versao: 2, telefone: "5550-0102" },
  { id: "t3", pessoaId: "duda", dia: "sabado", posto: 1, versao: 1, telefone: "5550-0103" },
  { id: "t4", pessoaId: "caio", dia: "sabado", posto: 4, versao: 1, telefone: "5550-0102" },
] }; return b; };
const __caio = { pessoaId: "caio", papel: "guarda" }, __bia = { pessoaId: "bia", papel: "guarda" }, __lia = { pessoaId: "lia", papel: "chefe" };
const __p = (mais = {}) => ({ chave: "k1", turnoId: "t2", posto: "2", versao: "2", ...mais });
const __foto = (b) => b.turnos.map((t) => t.id + ":" + t.posto + ":" + t.versao + ":" + t.pessoaId).join(" ");
const __quieto = (b) => __foto(b) === __foto(__banco()) && b.renovadas.length === 0;
const banco = __banco();`,
    starter: `function trocar(banco, sessao, pedido) {
  const turno = banco.turnos.find((t) => t.id === pedido.turnoId);
  Object.assign(turno, pedido);
  return { ok: true, turno };
}

const caio = { pessoaId: "caio", papel: "guarda" };
const pedido = { chave: "k1", turnoId: "t2", posto: "3", versao: "2" };
console.log(trocar(banco, caio, pedido));
console.log(trocar(banco, caio, { ...pedido, posto: "2" }));
`,
    solution: `const publico = ({ id, dia, posto, versao }) => ({ id, dia, posto, versao });
const recusa = (motivo, mais) => ({ ok: false, motivo, ...mais });
const preenchido = (valor) => typeof valor === "string" && valor !== "";

function trocar(banco, sessao, pedido) {
  if (!sessao) return recusa("entrar");

  const { chave, turnoId, posto, versao } = pedido;
  if (!preenchido(chave) || !preenchido(turnoId)) return recusa("dados");
  if (!["1", "2", "3", "4", "5"].includes(posto)) return recusa("dados");

  const turno = banco.turnos.find((t) => t.id === turnoId);
  const pode = turno && (turno.pessoaId === sessao.pessoaId || sessao.papel === "chefe");
  if (!pode) return recusa("não encontrado");

  const marca = JSON.stringify([sessao.pessoaId, chave]);
  if (banco.feitas.has(marca)) return banco.feitas.get(marca);

  if (versao !== String(turno.versao)) return recusa("conflito", { turno: publico(turno) });

  const novo = Number(posto);
  const ocupado = banco.turnos.some(
    (t) => t.dia === turno.dia && t.posto === novo && t.pessoaId !== turno.pessoaId,
  );
  if (ocupado) return recusa("ocupado");

  turno.posto = novo;
  turno.versao += 1;
  banco.renovar("escala:" + turno.dia);
  const resposta = { ok: true, turno: publico(turno) };
  banco.feitas.set(marca, resposta);
  return resposta;
}

const caio = { pessoaId: "caio", papel: "guarda" };
const pedido = { chave: "k1", turnoId: "t2", posto: "3", versao: "2" };
console.log(trocar(banco, caio, pedido));
console.log(trocar(banco, caio, { ...pedido, posto: "2" }));
`,
    tests: [
      {
        name: "a troca muda o posto e a versão, renova o dia e devolve só o combinado",
        hint: "Monte o `turno` da resposta campo a campo. O posto chega como texto e é guardado como número.",
        expr: `(() => { const b = __banco(); const r = trocar(b, __caio, __p()); return [r.ok, r.turno.id, r.turno.dia, Number(r.turno.posto), Number(r.turno.versao), Object.keys(r.turno).length, __foto(b), b.renovadas]; })()`,
        expect: `[true, "t2", "sexta", 2, 3, 4, "t1:3:7:bia t2:2:3:caio t3:1:1:duda t4:4:1:caio", ["escala:sexta"]]`,
      },
      {
        name: "campo a mais no pedido não entra no turno",
        hint: "Mude só `posto` e `versao`, sem copiar o pedido inteiro.",
        expr: `(() => { const b = __banco(); trocar(b, __caio, __p({ telefone: "x", dia: "sexta", horasExtras: "40" })); const t = b.turnos.find((x) => x.id === "t2"); return [Object.keys(t).sort().join(), t.telefone]; })()`,
        expect: `["dia,id,pessoaId,posto,telefone,versao", "5550-0102"]`,
      },
      {
        name: "sem sessão, nada acontece",
        expr: `(() => { const b = __banco(); return [trocar(b, null, __p()), trocar(b, null, {}).motivo, __quieto(b)]; })()`,
        expect: `[{ "ok": false, "motivo": "entrar" }, "entrar", true]`,
      },
      {
        name: "dado que não presta é recusado sem gravar",
        hint: 'Compare `posto` com os cinco textos possíveis. `Number("")` é 0, e `Number("2.5")` passa por número.',
        expr: `(() => { const b = __banco(); const ruins = [{ posto: "6" }, { posto: "0" }, { posto: "" }, { posto: "2.5" }, { posto: undefined }, { posto: ["2"] }, { chave: "" }, { chave: undefined }, { turnoId: 7 }, { chave: { a: 1 } }]; return [ruins.map((r) => trocar(b, __caio, __p(r)).motivo).filter((m) => m !== "dados").length, __quieto(b)]; })()`,
        expect: "[0, true]",
      },
      {
        name: "turno alheio e turno inexistente recebem a mesma resposta",
        hint: "Compare o dono do turno com `sessao.pessoaId`. O pedido não sabe quem é quem.",
        expr: `(() => { const b = __banco(); return [trocar(b, __caio, __p({ turnoId: "t1", versao: "7" })), trocar(b, __caio, __p({ turnoId: "t99" })), trocar(b, __caio, __p({ turnoId: "t1", versao: "7", pessoaId: "bia", papel: "chefe" })).motivo, __quieto(b)]; })()`,
        expect: `[{ "ok": false, "motivo": "não encontrado" }, { "ok": false, "motivo": "não encontrado" }, "não encontrado", true]`,
      },
      {
        name: "a chefe muda o turno de qualquer pessoa, sem virar dona dele",
        expr: `(() => { const b = __banco(); return [trocar(b, __lia, __p()).ok, __foto(b)]; })()`,
        expect: `[true, "t1:3:7:bia t2:2:3:caio t3:1:1:duda t4:4:1:caio"]`,
      },
      {
        name: "repetir o pedido devolve a mesma resposta, sem trocar de novo",
        hint: "Procure a chave antes de comparar a versão: na segunda tentativa, a versão do pedido já é antiga.",
        expr: `(() => { const b = __banco(); const a = trocar(b, __caio, __p()); const texto = JSON.stringify(a); const d = trocar(b, __caio, __p({ chave: "k2", posto: "1", versao: "3" })); const r = trocar(b, __caio, __p()); return [d.ok, JSON.stringify(r) === texto, __foto(b).includes("t2:1:4:"), b.renovadas.length]; })()`,
        expect: "[true, true, true, 2]",
      },
      {
        name: "a chave vale por pessoa",
        hint: "Guarde a resposta sob a pessoa e a chave juntas.",
        expr: `(() => { const b = __banco(); trocar(b, __caio, __p()); const r = trocar(b, __bia, __p({ turnoId: "t1", posto: "4", versao: "7" })); return [r.ok, r.turno?.id, b.turnos[0].posto]; })()`,
        expect: `[true, "t1", 4]`,
      },
      {
        name: "tela velha recebe `conflito` e o turno atual",
        hint: "A versão do pedido é texto, e a do turno é número.",
        expr: `(() => { const b = __banco(); const r = trocar(b, __caio, __p({ versao: "1" })); const s = trocar(b, __caio, __p({ versao: undefined })); return [r.motivo, r.turno && Object.keys(r.turno).sort().join(), Number(r.turno?.posto), s.motivo, __quieto(b)]; })()`,
        expect: `["conflito", "dia,id,posto,versao", 5, "conflito", true]`,
      },
      {
        name: "posto com outra pessoa no mesmo dia é recusado, e em outro dia, não",
        hint: "Olhe `dia` e `posto` juntos, e lembre que o posto do banco é número.",
        expr: `(() => { const b = __banco(); const r = trocar(b, __caio, __p({ posto: "3" })); const q = __quieto(b); const s = trocar(b, __caio, __p({ posto: "1" })); return [r, q, s.ok]; })()`,
        expect: `[{ "ok": false, "motivo": "ocupado" }, true, true]`,
      },
      {
        name: "a primeira recusa da lista que valer é a resposta",
        hint: "Siga a ordem: dados, dono do turno, chave repetida, versão e só então o posto.",
        expr: `(() => { const b = __banco(); const a = [__p({ turnoId: "t1", posto: "6" }), __p({ posto: "3", versao: "1" })].map((p) => trocar(b, __caio, p).motivo); trocar(b, __caio, __p()); return [...a, trocar(b, __caio, __p({ turnoId: "t1", versao: "7" })).motivo, trocar(b, __caio, __p({ turnoId: "t4", versao: "1" })).turno?.id]; })()`,
        expect: `["dados", "conflito", "não encontrado", "t2"]`,
      },
      {
        name: "ocupado compara com o dono do turno, e não com quem pede",
        hint: "A chefe também pode ter turno. Quem não conta como outra pessoa é o dono do turno que muda.",
        expr: `(() => { const b = __banco(); b.turnos.push({ id: "t5", pessoaId: "lia", dia: "sexta", posto: 1, versao: 1, telefone: "5550-0104" }); return [trocar(b, __lia, __p({ posto: "1" })).motivo, trocar(b, __lia, __p({ posto: "5" })).ok]; })()`,
        expect: `["ocupado", true]`,
      },
      {
        name: "recusa não gasta a chave",
        hint: "Guarde a resposta só quando a troca aconteceu.",
        expr: `(() => { const b = __banco(); const a = trocar(b, __caio, __p({ posto: "3" })).motivo; b.turnos[0].posto = 1; return [a, trocar(b, __caio, __p({ posto: "3" })).ok]; })()`,
        expect: `["ocupado", true]`,
      },
    ],
    hints: [
      "Siga a ordem da lista: cada item é um `if` com `return`. Só depois do último você mexe no banco.",
      "Escreva `publico(turno)`, que devolve `{ id, dia, posto, versao }`. Ela serve ao sucesso e ao conflito.",
      "Para a chave: `JSON.stringify([sessao.pessoaId, chave])` no `Map`. Procure antes da versão e guarde só no fim, quando deu certo.",
    ],
    explain:
      "Com esta ação, o Caio teria lido `ocupado` na véspera, com o telefone ainda na mão. No servidor de verdade falta uma peça: entre a conferência e a gravação, outro pedido pode entrar. Quem fecha essa fresta é o banco, com uma regra que proíbe dois turnos no mesmo dia e posto e com a gravação e a chave na mesma transação. Você verá isso na fase de back-end. Na tela, um aviso por motivo.",
  },
  recap: [
    "Antes de guardar: quem vê, quanto pode envelhecer e o que renova.",
    "Os argumentos formam a chave, `cacheLife` dá a duração e `cacheTag` dá o nome.",
    "`updateTag` para quem acabou de salvar ver o resultado. `revalidateTag` quando um atraso não faz mal.",
    "Ação de servidor confere sessão, dono e dados, e devolve só o que a tela mostra.",
    "Erro esperado volta como estado, perto do campo. O inesperado sobe até o `error.tsx`.",
    "Chave de idempotência contra repetição, versão contra conflito, e a recusa sempre dita em texto.",
  ],
};
