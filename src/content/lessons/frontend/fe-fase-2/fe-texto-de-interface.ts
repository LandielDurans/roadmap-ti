import type { Lesson } from "@/domain/lesson";

/**
 * O texto do botão abre mão da reserva? Vale um verbo de largar sem negação antes ("cancelar",
 * "ceder"), ou uma recusa sem esse verbo ("não quero", "não manter"). Verbo fora da lista não vale.
 */
const DESISTE = String.raw`const largar = '(?:cancel|desist|desmarc|exclu|encerr|liber|larg|solt|devolv|entreg|perd|remov|apag|anul|elimin|descart|dispens|abandon|ren[úu]nci|transfer|repass|desfa[zç]|delet|ced(?:er|o) |pass(?:ar|o) |tir(?:ar|o) |dar (?:a |minha )|fic(?:ar|o) sem|sai(?:r|o) da |deix(?:ar|o) (?!.*como est)|abr\\p{L}* m[ãa]o)'; const desiste = (t) => new RegExp('(?:^|\\P{L})' + largar, 'iu').test(t) ? !new RegExp('(?:n[ãa]o|nunca|sem) (?:\\p{L}+ ){0,2}' + largar, 'iu').test(t) : /n[ãa]o (?:quero|vou|preciso|mant|fic|continu|us)/i.test(t);`;
/**
 * A frase aponta o botão pela cor ou pelo lugar? Só conta a cor ou o lugar colado ao botão, ao nome
 * dele ou a um verbo de apertar. Ponto de referência no endereço não conta.
 */
const APONTA = String.raw`const nomes = $$('button').map((b) => nameOf(b).trim().replace(/[^\p{L}\d\s]/gu, '.')).filter(Boolean).join('|'); const bot = 'bot(?:ão|ao|ões|oes)';
const onde = '(?:verd|vermelh|azu[li]|amarel|laranja|rox[oi]|cinz|pret[oi]|branc|ros[ai]|escur|colorid|direit|esquerd|abaixo|acima|embaixo|debaixo|(?:em|de) baixo|(?:em|de) cima|(?:ao|do) lado|canto|topo|rodap|(?:fim|final|começo) d)';
const passo = '(?:\\s(?!(?:para|antes|se|e(?!\\s' + onde + '))\\s)\\p{L}+)'; const aperta = '(?:apert|toc|toque|cli[cq]|pression|selecion)\\p{L}*'; const liga = '(?:\\s(?:[oaàe]|[nd][oa]|ao|em|até|aí|ali|lá|aqui|logo|bem|mais))';
const re = new RegExp([bot + passo + '{0,4}\\s' + onde, '(?:' + nomes + '),?' + passo + '{0,2}\\s' + onde, onde + '\\p{L}*' + passo + '{0,4}\\s' + bot, '(?:primeir|segund|terceir|últim)[oa] bot', '(?:' + aperta + '|us[ae]r?)' + liga + '{0,4}\\s' + onde, onde + '\\p{L}*(?:\\s(?:direit|esquerd)[oa])?,?(?: e)? ' + aperta + '(?:\\.?$|\\spara\\s)'].join('|'), 'iu');
return textOf('#ficha') !== '' && !$('main').innerText.split(/[.!?;:]\s+|\n+/).some((f) => re.test(f))`;

const BASE = `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: #ffffff;
}
main {
  max-width: 28rem;
}
h1,
h2 {
  margin: 0 0 0.5rem;
  font-size: 1.375rem;
  line-height: 1.25;
}
p {
  margin: 0 0 1rem;
}
a {
  color: #1d4ed8;
}
button {
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 2px solid #166534;
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
  color: #14532d;
  background: #ffffff;
}
:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
`;
const FLUXO_CSS = `${BASE}section {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #a8a29e;
}
`;
const DIALOGO_CSS = `${BASE}dialog {
  box-sizing: border-box;
  width: min(24rem, calc(100% - 2rem));
  padding: 1.25rem;
  border: 1px solid #78716c;
  border-radius: 12px;
}
dialog::backdrop {
  background: rgb(0 0 0 / 0.5);
}
.saidas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 0;
}
`;
const DIALOGO_JS = `// Pronto: abre o diálogo e lê o \`value\` do botão tocado.
const dialogo = document.querySelector("dialog");
const reserva = document.querySelector("#reserva");
document.querySelector("#abrir").addEventListener("click", () => {
  dialogo.showModal();
});
for (const botao of dialogo.querySelectorAll("button")) {
  botao.addEventListener("click", () => {
    if (botao.value === "sim") {
      reserva.textContent = "Reserva cancelada. A furadeira foi para a próxima pessoa da fila.";
    }
    dialogo.close();
  });
}
`;

export const lesson: Lesson = {
  topicId: "fe-texto-de-interface",
  opening:
    "A biblioteca de ferramentas do bairro empresta furadeira, escada e serra. A Iara reservou a furadeira para sábado, mudou de ideia na sexta e tocou em `Cancelar reserva`. Apareceu uma janela: Deseja cancelar? E dois botões, `Cancelar` e `OK`. Qual deles desiste da furadeira? Ela tocou em `Cancelar`, que fechou a janela e manteve a reserva. No sábado, a furadeira ficou parada na estante com quatro pessoas na fila.",
  goal: "No fim você reescreve os botões, links e títulos de um fluxo, conserta uma confirmação ambígua e escreve sozinho os textos de erro, vazio e espera de uma função nova.",
  chapters: [
    {
      id: "escreva-a-conversa",
      title: "Escreva a conversa antes da tela",
      covers: [
        "fe-texto-de-interface--texto-antes-do-layout",
        "fe-texto-de-interface--linguagem-simples",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quase toda tela nasce com o texto no fim: alguém desenha as caixas, enche de latim e pede que outra pessoa escreva dentro. Faça ao contrário. Abra um arquivo de texto e escreva a conversa, como se a Iara estivesse no balcão. Ela diz o que quer, o balcão responde, ela pergunta. O que ela nunca perguntaria sai da tela. O que ela perguntaria e ninguém respondeu entra.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Antes de existir qualquer caixa",
          code: `IARA: Tem furadeira para sábado?
SITE: Tem uma, de impacto. Você retira das 9h às 12h.
IARA: Preciso levar o quê?
SITE: Um documento com foto.
IARA: E se eu não puder ir?
SITE: Cancele até sexta às 20h, e ela vai para a próxima pessoa.`,
          notes: [
            {
              from: 1,
              to: 2,
              text: "Vira o título e a primeira linha da ficha.",
            },
            {
              from: 5,
              to: 6,
              text: "Ninguém tinha pensado nesta pergunta. Na tela antiga, ela virou a janela confusa.",
            },
          ],
        },
        {
          k: "texto",
          text: "Depois corte e arrume. Ponha o mais importante primeiro, porque muita gente lê só isso. Uma ideia por frase, na ordem direta: quem faz, o que faz, com o quê. Palavra do dia a dia no lugar da palavra de ofício. Verbo no lugar do substantivo que o esconde: devolver, e não efetuar a devolução. Sigla só depois do nome inteiro.",
        },
        {
          k: "comparacao",
          left: {
            title: "Do jeito do carimbo",
            verdict: "evite",
            text: "Informamos que a efetivação da retirada do item fica condicionada à apresentação de documento de identificação pelo solicitante no horário estabelecido.",
          },
          right: {
            title: "Do jeito do balcão",
            verdict: "prefira",
            text: "Retire a furadeira no sábado, das 9h às 12h. Leve um documento com foto.",
          },
        },
        {
          k: "texto",
          text: "No Brasil isso também é lei para uma parte dos sites. A Lei 15.263, de 2025, obriga a administração pública a escrever em linguagem simples e lista 18 técnicas, entre elas a ordem direta, a frase curta, a sigla explicada e o teste com quem vai ler. Uma associação de bairro não precisa cumprir. A lista serve do mesmo jeito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-que-ela-precisa-saber-antes",
            title: "O que vem primeiro no aviso?",
            level: "aquecimento",
            prompt:
              "Monte o aviso que a Iara recebe depois de reservar. A ordem é a da utilidade: o que aconteceu, o que ela faz, o que ela leva, o que fazer se mudar de ideia e, por último, a explicação que dá para pular.",
            items: [
              "A furadeira é sua neste sábado.",
              "Retire das 9h às 12h, na rua do Poço, 40.",
              "Leve um documento com foto.",
              "Se não puder ir, cancele até sexta às 20h.",
              "Abrimos só aos sábados porque todo mundo aqui é voluntário.",
            ],
            hints: [
              "Se ela ler uma linha só, qual precisa ser?",
              "A explicação sobre os voluntários é simpática e não muda nada no sábado dela.",
            ],
            explain:
              "Cada linha que ela deixar de ler custa menos que a anterior. Esse é o teste da ordem: corte o aviso em qualquer ponto e veja se a parte que sobrou ainda serve.",
          },
        },
      ],
    },
    {
      id: "a-mesma-palavra-ate-o-fim",
      title: "A mesma palavra até o fim",
      covers: [
        "fe-texto-de-interface--botao-que-diz-o-que-faz",
        "fe-texto-de-interface--link-fora-de-contexto",
      ],
      blocks: [
        {
          k: "texto",
          text: "O botão é a promessa do que vai acontecer. Verbo e objeto resolvem quase sempre: `Salvar rascunho`, `Enviar pedido`, `Reservar furadeira`. `OK`, `Enviar` e `Continuar` obrigam a pessoa a lembrar da pergunta. E a palavra escolhida segue até o fim: se o botão disse reservar, o título da próxima tela diz reserva, e o aviso final também. Trocar por agendamento e depois por solicitação, para não repetir, faz a pessoa procurar a diferença entre os três.",
        },
        {
          k: "texto",
          text: "Para achar o verbo, volte à conversa. A Iara disse que queria reservar, e ninguém no balcão fala em submeter ou finalizar. Quando dois botões vizinhos começam com o mesmo verbo, o objeto separa: `Salvar rascunho` e `Salvar e publicar`. E se o verbo certo não aparece, talvez o botão faça duas coisas. Divida.",
        },
        {
          k: "texto",
          text: 'Link tem um teste próprio. Quem usa leitor de tela costuma pedir a lista de links da página e ouvir um depois do outro, sem o texto em volta. "Clique aqui, aqui, saiba mais": a lista não diz nada. O critério 2.4.4 da WCAG, nível A, aceita que a frase em volta explique o destino. O 2.4.9, nível AAA, pede que o link baste sozinho. Mire no segundo, que fica melhor para todo mundo: quem corre os olhos também só lê o que está sublinhado.',
        },
        {
          k: "texto",
          text: 'E não mande ninguém apertar "o botão verde à direita". No celular ele está embaixo, no tema escuro mudou de cor, e quem ouve a página não tem direita. O critério 1.3.3, nível A, trata disso: a instrução não pode depender só de cor, forma ou lugar. Chame o botão pelo nome que está escrito nele.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "reservar-do-comeco-ao-fim",
            title: "Reservar, do começo ao fim",
            level: "pratica",
            prompt:
              "A prévia mostra as três telas do fluxo, uma embaixo da outra. Reescreva os textos no HTML:\n- os dois botões e os títulos de `#conferir` e `#feito` usam a mesma palavra, da família de reservar, e cada botão tem duas palavras ou mais;\n- `agendamento` e `solicitação` somem;\n- `#feito` diz o que foi reservado e o dia: a furadeira, no sábado;\n- cada um dos três links tem três palavras ou mais, faz sentido sozinho e é diferente dos outros;\n- nenhuma instrução manda apertar pela cor ou pelo lugar do botão. No endereço, ponto de referência pode.",
            editable: ["html"],
            starter: {
              html: `<main>
  <section id="ficha">
    <h1>Furadeira de impacto</h1>
    <p>Livre neste sábado. Para ver as regras de devolução, <a href="#regras">clique aqui</a>.</p>
    <p>Para continuar, aperte o botão verde à direita.</p>
    <button type="button">OK</button>
  </section>
  <section id="conferir">
    <h2>Confirmação de agendamento</h2>
    <p>Sábado, das 9h às 12h. Para mudar de dia, <a href="#dias">clique aqui</a>.</p>
    <button type="button">Enviar</button>
  </section>
  <section id="feito">
    <h2>Pronto!</h2>
    <p>Solicitação processada com sucesso. <a href="#endereco">Saiba mais</a></p>
  </section>
</main>
`,
              css: FLUXO_CSS,
              js: "",
            },
            solution: {
              html: `<main>
  <section id="ficha">
    <h1>Furadeira de impacto</h1>
    <p>Livre neste sábado. Antes, leia as <a href="#regras">regras de devolução</a>.</p>
    <button type="button">Reservar furadeira</button>
  </section>
  <section id="conferir">
    <h2>Confira a sua reserva</h2>
    <p>Furadeira de impacto, sábado, das 9h às 12h. <a href="#dias">Escolher outro dia</a></p>
    <button type="button">Confirmar reserva</button>
  </section>
  <section id="feito">
    <h2>Furadeira reservada</h2>
    <p>Retire no sábado, das 9h às 12h, com um documento. <a href="#endereco">Ver endereço no mapa</a></p>
  </section>
</main>
`,
              css: FLUXO_CSS,
              js: "",
            },
            tests: [
              {
                name: "a palavra é a mesma nos dois botões e nos dois títulos",
                hint: "Escolha entre reservar, reserva e reservada, conforme a frase.",
                check:
                  "return ['#ficha button', '#conferir button', '#conferir h2', '#feito h2'].every((s) => /reserv/i.test(textOf(s)))",
              },
              {
                name: "cada botão tem duas palavras ou mais",
                hint: "Verbo e objeto: o que faz, e com o quê.",
                check:
                  "return $$('button').length === 2 && $$('button').every((b) => (nameOf(b).match(/\\p{L}+/gu) ?? []).length >= 2)",
              },
              {
                name: "os outros nomes da mesma coisa sumiram",
                hint: "Procure `agendamento` e `solicitação` no HTML.",
                check:
                  "return !/agend|solicita/i.test(textOf('main')) && $$('section').length === 3",
              },
              {
                name: "a última tela diz o que foi reservado e quando",
                hint: "Ela vai fechar o site depois dessa frase. O que precisa ter lido?",
                check:
                  "return /furadeira/i.test(textOf('#feito')) && /s[áa]bado/i.test(textOf('#feito'))",
              },
              {
                name: "os três links fazem sentido sozinhos",
                hint: "Leia só os links, em voz alta, um depois do outro. Dá para saber aonde cada um leva?",
                check:
                  "const n = $$('a[href]').map((a) => nameOf(a).toLowerCase().trim()); const vazias = new Set('ver veja mais saiba saber quero leia ir abrir acessar acesse confira conheça este esta isto isso neste nesta link página site detalhe detalhes informação informações importante importantes sobre para por continuar agora tudo o a os as de do da dos das e em no na um uma'.split(' ')); return n.length === 3 && new Set(n).size === 3 && n.every((t) => { const p = t.match(/\\p{L}+/gu) ?? []; return p.length >= 3 && !/\\baqui\\b|clique/.test(t) && p.some((x) => !vazias.has(x)); })",
              },
              {
                name: "nenhuma instrução aponta o botão pela cor ou pelo lugar",
                hint: "Apague a frase inteira. O botão já diz o que faz.",
                check: APONTA,
              },
            ],
            hints: [
              "Comece pelo botão da primeira tela. Depois dele, os outros três textos só precisam acompanhar.",
              "Nos links, pegue as palavras da própria frase: regras de devolução já estava escrito ali.",
              "Um conjunto que funciona: `Reservar furadeira`, `Confira a sua reserva`, `Confirmar reserva` e `Furadeira reservada`.",
            ],
            explain:
              "A tela ficou menor, porque a instrução sobre o botão verde só existia para compensar um botão chamado `OK`. Faça o teste da lista no seu projeto: escreva todos os links num papel, sem o resto da página, e mostre a alguém.",
          },
        },
      ],
    },
    {
      id: "quando-da-errado",
      title: "Quando dá errado, quando não há nada",
      covers: [
        "fe-texto-de-interface--erro-que-conserta",
        "fe-texto-de-interface--vazio-com-saida",
        "fe-texto-de-interface--espera-e-sucesso",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Uma mensagem de erro tem duas partes: o que houve e como consertar. "Digite o CEP com 8 números, como 01310100." Está tudo ali, inclusive um exemplo para copiar o formato. "CEP inválido" só tem metade, e com uma palavra dura. Não ponha a culpa em quem digitou, não mostre um código sozinho e, quando a falha for do sistema, diga que foi sua. A WCAG pede a parte do conserto no critério 3.3.3, nível AA: se você sabe como corrigir, conte.',
        },
        {
          k: "tabela",
          caption: "Três erros, do que o programa sabe ao que a pessoa lê",
          head: ["O que o programa sabe", "O que a tela diz"],
          rows: [
            [
              "O campo de telefone está vazio",
              "Digite um telefone com DDD, para avisarmos quando chegar",
            ],
            ["A data é anterior a hoje", "Escolha uma data de hoje em diante"],
            [
              "O servidor não respondeu",
              "Não conseguimos salvar agora. O que você escreveu continua aqui: tente de novo em um minuto",
            ],
          ],
        },
        {
          k: "texto",
          text: "A última linha traz um cuidado que não é de texto: nunca apague o que a pessoa já digitou. Mensagem gentil em cima de um formulário vazio não consola ninguém. E repita na mensagem as palavras do rótulo do campo, para ela achar o lugar do conserto sem adivinhar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "mensagens-que-abandonam",
            title: "Mensagens que abandonam",
            level: "pratica",
            lang: "texto",
            prompt:
              "Estas mensagens saíram do site da biblioteca. Marque as quatro que não deixam a pessoa seguir, porque falta o conserto.",
            code: `CEP inválido.
Digite o telefone com DDD, como 11 91234-5678.
Ops! Algo deu errado por aqui.
Você digitou o número da carteirinha errado!
A furadeira já saiu neste sábado. A próxima vaga é dia 14.
Nosso sistema caiu. Sua reserva está guardada, e voltamos até as 15h.
Falha 0x80 na integração.
Escolha uma data de hoje em diante. A que está no campo já passou.`,
            lines: [1, 3, 4, 7],
            hints: [
              "Leia cada uma e responda: o que eu faço agora?",
              "Uma delas até diz qual é o campo, e mesmo assim só aponta o dedo.",
            ],
            explain:
              "A da linha 6 mostra que dá para falhar com educação: assume, tranquiliza sobre a reserva e diz quando volta. A da carteirinha se salva com um formato: digite os 6 números que estão embaixo do seu nome.",
          },
        },
        {
          k: "texto",
          text: 'Tela vazia também é mensagem, e há pelo menos três vazios diferentes. No primeiro uso, a pessoa não sabe o que devia estar ali. Numa busca sem resultado, ela quer saber se digitou errado ou se não existe. Quando ela terminou tudo, o vazio é uma boa notícia. "Nenhum registro encontrado" responde aos três com a mesma cara de defeito.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quatro-vazios",
            title: "Quatro vazios",
            level: "pratica",
            prompt: "Ligue cada tela vazia ao que o texto dela precisa fazer.",
            pairs: [
              {
                left: "Minhas reservas, no primeiro dia de cadastro",
                right: "Contar o que vai aparecer ali e mostrar por onde começar",
              },
              {
                left: "Busca por `furadera`",
                right: "Repetir o que foi digitado e sugerir o nome mais parecido",
              },
              {
                left: "Lista de devoluções, com tudo entregue",
                right: "Avisar que acabou e não pedir mais nada",
              },
              {
                left: "Ferramentas livres no sábado, com o filtro ligado e nenhuma disponível",
                right: "Oferecer outro dia ou a fila de espera",
              },
            ],
            hints: [
              "Em qual deles a pessoa pode ter errado uma letra?",
              "Em um deles não há problema nenhum, e um botão só atrapalharia.",
            ],
            explain:
              "Os quatro usam a mesma área da tela, e por isso costumam receber o mesmo texto. Quando for programar, você vai precisar saber qual vazio é qual. Comece pedindo textos separados.",
          },
        },
        {
          k: "texto",
          text: 'Na espera, diga o que está acontecendo com verbo e objeto: "Conferindo a carteirinha", "Chamando a próxima pessoa da fila". Se você sabe quanto costuma demorar, diga também. No sucesso, "Pronto!" sozinho não informa. Escreva o que ficou feito e o que vem depois: "Furadeira reservada. Retire no sábado, das 9h às 12h." Se um texto de sucesso pudesse servir para qualquer site, ele ainda não está escrito.',
        },
      ],
    },
    {
      id: "certeza-do-que",
      title: "Tem certeza do quê?",
      covers: ["fe-texto-de-interface--confirmacao-especifica"],
      blocks: [
        {
          k: "texto",
          text: 'Volte à janela da Iara. Ela falhou em três pontos: a pergunta não diz o que se perde, o verbo do botão é o mesmo da ação e do arrependimento, e `OK` não significa nada sem a pergunta. Compare com esta: "Excluir 3 fotos? Elas somem também dos álbuns." Os botões dizem `Excluir 3 fotos` e `Manter as fotos`. Quem ler só os botões já acerta.',
        },
        {
          k: "texto",
          text: "Use pouco. Quem confirma dez vezes por dia aprende a tocar sem ler, e a décima primeira era a importante. Guarde a pergunta para o que não tem volta ou atinge outra pessoa. Para o resto, faça na hora e ofereça desfazer por alguns segundos: é mais rápido para quem acertou e salva quem errou.",
        },
        {
          k: "pense",
          question:
            "Tirar uma ferramenta da lista de favoritos merece uma janela de confirmação? E cancelar a reserva da véspera?",
          answer:
            "Os favoritos, não: a pessoa refaz com um toque, e basta um aviso com `Desfazer`. A reserva, sim. Assim que ela desiste, a vez passa para outra pessoa, e nenhum botão de desfazer devolve o lugar na fila. A pergunta que decide é simples: se foi engano, quanto custa voltar?",
        },
        {
          k: "codigo",
          lang: "html",
          title: "O diálogo que o navegador já oferece",
          code: `<dialog aria-labelledby="pergunta">
  <h2 id="pergunta">Excluir 3 fotos?</h2>
  <p>Elas somem também dos álbuns.</p>
  <button type="button" value="sim">Excluir 3 fotos</button>
  <button type="button" value="nao" autofocus>Manter as fotos</button>
</dialog>`,
          notes: [
            { from: 1, text: "O leitor de tela anuncia o diálogo pelo título." },
            {
              from: 5,
              text: "`autofocus` decide onde o teclado começa. Quem apertar Enter sem ler cai na saída que não estraga nada.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "a-janela-da-iara",
            title: "A janela da Iara",
            level: "pratica",
            prompt:
              "Toque em `Cancelar reserva` na prévia e veja a janela. O JavaScript já funciona e lê o `value` de cada botão: `sim` desiste da reserva, `nao` só fecha. Mexa no HTML:\n- o título diz o que ela perde: a furadeira de sábado;\n- o parágrafo conta a consequência, que é passar a vez para a próxima pessoa da fila;\n- o botão `sim` diz que ela abre mão, com um verbo e a palavra reserva;\n- o botão `nao` tem duas palavras ou mais, sem o verbo cancelar, e não diz que ela desiste;\n- ao abrir, o foco está no botão `nao`.",
            editable: ["html"],
            starter: {
              html: `<main>
  <h1>Minha reserva</h1>
  <p id="reserva">Furadeira de impacto, sábado, das 9h às 12h.</p>
  <button type="button" id="abrir">Cancelar reserva</button>
</main>
<dialog aria-labelledby="pergunta">
  <h2 id="pergunta">Deseja cancelar?</h2>
  <p>Tem certeza?</p>
  <p class="saidas">
    <button type="button" value="sim">OK</button>
    <button type="button" value="nao">Cancelar</button>
  </p>
</dialog>
`,
              css: DIALOGO_CSS,
              js: DIALOGO_JS,
            },
            solution: {
              html: `<main>
  <h1>Minha reserva</h1>
  <p id="reserva">Furadeira de impacto, sábado, das 9h às 12h.</p>
  <button type="button" id="abrir">Cancelar reserva</button>
</main>
<dialog aria-labelledby="pergunta">
  <h2 id="pergunta">Desistir da furadeira de sábado?</h2>
  <p>Ela vai para a próxima pessoa da fila, e você volta para o fim.</p>
  <p class="saidas">
    <button type="button" value="sim">Cancelar a reserva</button>
    <button type="button" value="nao" autofocus>Manter minha vez</button>
  </p>
</dialog>
`,
              css: DIALOGO_CSS,
              js: DIALOGO_JS,
            },
            tests: [
              {
                name: "o título diz o que ela perde",
                hint: "Ponha a ferramenta e o dia na pergunta. Não tire o `id` do título.",
                check:
                  "await click('#abrir'); const d = $('dialog'); const t = document.getElementById(d.getAttribute('aria-labelledby') ?? '')?.textContent ?? d.getAttribute('aria-label') ?? ''; return $('dialog').open && /furadeira/i.test(t) && /s[áa]bado/i.test(t)",
              },
              {
                name: "o parágrafo conta a consequência para a fila",
                hint: "Quem fica com a furadeira se ela desistir?",
                check:
                  "await click('#abrir'); return $$('dialog p:not(:has(button))').some((p) => /fila|pr[óo]xim/i.test(textOf(p)) && (textOf(p).match(/\\p{L}+/gu) ?? []).length >= 5)",
              },
              {
                name: "o botão que desiste diz o que faz",
                hint: "Que verbo diz que ela abre mão? `Cancelar`, `desistir` e `liberar` servem. Ponha a palavra reserva junto dele.",
                check: `${DESISTE} await click('#abrir'); const t = nameOf($('dialog button[value=sim]')); return /reserva/i.test(t) && (t.match(/\\p{L}+/gu) ?? []).length >= 2 && desiste(t)`,
              },
              {
                name: "o outro botão não cancela nem desiste",
                hint: "O que ela faz ao fechar a janela? Mantém, continua, fica.",
                check: `${DESISTE} await click('#abrir'); const t = nameOf($('dialog button[value=nao]')); return (t.match(/\\p{L}+/gu) ?? []).length >= 2 && !/cancel/i.test(t) && !desiste(t)`,
              },
              {
                name: "ao abrir, o foco está no botão que não perde nada",
                hint: "`autofocus` no botão `nao`, ou esse botão antes do outro.",
                check:
                  "await click('#abrir'); return document.activeElement === $('dialog button[value=nao]')",
              },
              {
                name: "os dois botões continuam fazendo o seu trabalho",
                hint: "Mude só o texto. Os `value` precisam ficar.",
                check:
                  "await click('#abrir'); await click('dialog button[value=nao]'); const ficou = !$('dialog').open && /9h/.test(textOf('#reserva')); await click('#abrir'); await click('dialog button[value=sim]'); return ficou && /cancelada/.test(textOf('#reserva'))",
              },
            ],
            hints: [
              "Leia só os dois botões, sem a pergunta. Dá para saber qual é qual?",
              "O título pode ser uma pergunta com a ferramenta e o dia. Embaixo, uma frase sobre a fila.",
              "`Cancelar a reserva` num botão, `Manter minha vez` no outro, com `autofocus` neste.",
            ],
            explain:
              "Agora os dois botões se explicam sem a pergunta, e a Iara teria acertado até com pressa. Repare que o verbo cancelar continua ali, com o objeto do lado. O problema nunca foi a palavra: era não saber o que ela cancelava.",
          },
        },
      ],
    },
    {
      id: "a-voz-e-o-momento",
      title: "A voz é uma só, o momento muda",
      covers: ["fe-texto-de-interface--voz-e-tom", "fe-texto-de-interface--vicios-de-texto-gerado"],
      blocks: [
        {
          k: "texto",
          text: "A voz da biblioteca é a de um vizinho prático: frase curta, trata por você, sabe onde fica a broca. Isso não muda. O tom muda com a situação. No primeiro empréstimo cabe um sorriso. Quando a ferramenta não vai chegar e a pessoa já marcou o pedreiro, o sorriso vira deboche. Antes de escrever, pergunte como ela está ao ler aquilo.",
        },
        {
          k: "tabela",
          caption: "Uma voz, três momentos",
          head: ["Momento", "Como a pessoa está", "O que escrever"],
          rows: [
            ["Primeiro empréstimo", "Curiosa", "Boa obra! Devolva até sábado que vem."],
            [
              "Terceiro aviso de atraso",
              "Sem jeito",
              "A serra venceu no dia 6. Tem gente esperando: dá para trazer neste sábado?",
            ],
            [
              "Dado perdido por falha nossa",
              "Com raiva",
              "Perdemos o seu cadastro. O erro foi nosso, e já ligamos para refazer com você.",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-furadeira-quebrou",
            title: "A furadeira quebrou na sexta",
            level: "pratica",
            prompt:
              "A furadeira queimou na véspera, e a Iara tinha reserva para sábado de manhã. Qual mensagem mantém a voz e acerta o tom?",
            options: [
              {
                text: "Ih, a furadeira resolveu tirar férias! Mas não desanima: logo ela volta com tudo, tá bem?",
                correct: false,
                feedback:
                  "A graça chega na hora em que ela perdeu o sábado, e a frase não diz quando volta nem o que fazer.",
              },
              {
                text: "Comunicamos a indisponibilidade do item por motivo de força maior. Contamos com a compreensão.",
                correct: false,
                feedback:
                  "Mudou a voz: quem falava era um vizinho, e agora fala um cartório. E continua sem saída.",
              },
              {
                text: "A furadeira queimou hoje, e sua reserva caiu. Há outra em Vila Nova, livre no sábado: quer essa?",
                correct: true,
                feedback:
                  "Diz o que houve, assume, e a primeira coisa depois da má notícia é uma saída. A voz é a de sempre, sem piada.",
              },
              {
                text: "Não foi possível manter a reserva da furadeira. Tente novamente mais tarde ou escolha outro item.",
                correct: false,
                feedback:
                  "É educada e vazia. Mais tarde a furadeira continua queimada, e quem escreveu já sabia disso.",
              },
            ],
            hints: [
              "Depois de ler, a Iara sabe o que vai fazer no sábado de manhã?",
              "Tom sério não pede palavra difícil.",
            ],
            explain:
              "Guarde pares assim junto do projeto: a situação, um texto que serve e um que não serve. Ensina mais que uma lista de adjetivos sobre a marca, e também funciona como instrução para uma IA.",
          },
        },
        {
          k: "texto",
          text: 'Falando nela: peça um texto a um gerador e você vai reconhecer os cacoetes. "Desbloqueie o potencial", três adjetivos em fila, exclamação no lugar de motivo, a frase que serve para qualquer empresa. O conserto é sempre o mesmo. Pergunte que coisa concreta a pessoa recebe e escreva essa coisa. Se não houver nenhuma, apague a frase.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-texto-que-serve-para-tudo",
            title: "O texto que serve para qualquer site",
            level: "aquecimento",
            lang: "texto",
            prompt:
              "Pediram a uma IA o texto da página inicial da biblioteca, e um voluntário misturou frases dele. Marque as quatro que caberiam no site de qualquer empresa.",
            code: `São 214 ferramentas, de chave de fenda a betoneira.
Desbloqueie todo o potencial do seu lar!
Uma experiência moderna, prática e inovadora.
Retire aos sábados, das 9h às 12h, na rua do Poço.
Se quebrar na sua mão, avise. A gente conserta.
Soluções completas para todas as suas necessidades.
Você fica com a ferramenta por uma semana.
Mais que uma biblioteca: uma revolução no bairro.`,
            lines: [2, 3, 6, 8],
            hints: [
              "Troque biblioteca de ferramentas por academia. Quais frases continuam funcionando?",
              "As que ficam têm número, lugar, prazo ou uma regra.",
            ],
            explain:
              "As quatro que sobram já são uma boa página inicial: quanto há, quando, onde, por quanto tempo e o que acontece se quebrar. O voluntário achava o texto dele sem graça. Era o único que informava.",
          },
        },
      ],
    },
    {
      id: "o-texto-que-muda",
      title: "O texto que muda de tamanho",
      covers: ["fe-texto-de-interface--texto-que-varia"],
      blocks: [
        {
          k: "texto",
          text: 'Parte do texto só se completa na hora: um número, um nome, uma data. A tentação é colar pedaços, `"Faltam " + n + " dia(s)"`, e o resultado é "Faltam 1 dia(s)". Em português, quando a quantidade muda, mudam o verbo, o nome e o particípio. Escreva a frase inteira para cada caso e deixe só o valor de fora. Para gênero, prefira uma frase que não precise dele: em vez de "Bem-vindo", algo como "Que bom ver você".',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "um-e-varios",
            title: "Um e vários",
            level: "pratica",
            lang: "json",
            prompt:
              "Complete as frases inteiras, com o verbo faltar no prazo e o verbo esperar na fila. No lugar de `{n}` o programa põe o número, sempre 2 ou mais.",
            template: `{
  "prazo": {
    "um": "{{1}} 1 dia para devolver a serra.",
    "varios": "{{2}} {n} dias para devolver a serra."
  },
  "fila": {
    "um": "1 pessoa {{3}} a furadeira.",
    "varios": "{n} pessoas {{4}} a furadeira."
  }
}`,
            blanks: [
              { accept: ["Falta", "Resta", "Sobra"], ignoreCase: true },
              { accept: ["Faltam", "Restam", "Sobram"], ignoreCase: true },
              {
                accept: ["espera", "está esperando", "aguarda", "está aguardando"],
                ignoreCase: true,
              },
              {
                accept: ["esperam", "estão esperando", "aguardam", "estão aguardando"],
                ignoreCase: true,
              },
            ],
            hints: [
              "Leia em voz alta com o número 1 e depois com o 5. O ouvido corrige.",
              "Quem falta, no prazo, é o dia ou são os dias. Na fila, quem espera é a pessoa ou são as pessoas.",
            ],
            explain:
              "Quatro frases completas, e nenhuma delas precisa de parênteses. Quem traduzir o site também agradece: em outras línguas a ordem das palavras muda, e uma frase picada não se traduz.",
          },
        },
        {
          k: "texto",
          text: "Quem escolhe o caso pode ser o próprio navegador. `Intl` é o conjunto de ferramentas do JavaScript para números, datas, moedas, listas e plurais em cada língua. Você vai usá-lo na fase 3. Por enquanto, leia o que ele devolve em português do Brasil.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "O navegador sabe português",
          code: `const plural = new Intl.PluralRules("pt-BR");
console.log(plural.select(0), plural.select(1), plural.select(2));

const data = new Date(2027, 2, 6);
const formato = { weekday: "long", day: "numeric", month: "long" };
console.log(data.toLocaleDateString("pt-BR", formato));

console.log(new Intl.ListFormat("pt-BR").format(["furadeira", "serra", "escada"]));`,
          output: "one one other\nsábado, 6 de março\nfuradeira, serra e escada",
          notes: [
            {
              from: 2,
              text: "Surpresa: o zero cai em `one`, junto com o 1. Uma frase com o número 1 escrito à mão erraria no zero. Zero quase sempre merece uma frase só dele: nenhuma pessoa na fila.",
            },
            { from: 4, text: "Aqui os meses contam a partir do zero, então 2 é março." },
          ],
        },
        {
          k: "texto",
          text: 'Por fim, teste com o pior caso. Um nome de cinco sobrenomes. Uma ferramenta chamada "Parafusadeira e furadeira de impacto sem fio". O prazo de 1 dia e o de 120. Se a tela só fica bonita com "Ana" e "3 dias", ela ainda não está pronta.',
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "a-planilha-de-textos",
    title: "Os cinco textos que faltam",
    level: "desafio",
    prompt:
      "A biblioteca vai deixar renovar o empréstimo pelo site. Escreva os cinco textos, um por linha, começando pelo nome dele:\n- `Botão:` renova a furadeira por mais uma semana, em até seis palavras;\n- `Erro:` a pessoa digitou 5 números da carteirinha, e são 6; diga o formato e dê um exemplo;\n- `Vazio:` ela abre Meus empréstimos sem nunca ter pegado nada; diga o que vai aparecer ali e por onde começar;\n- `Confirmação:` ela vai desistir da furadeira, e há gente na fila; escreva a pergunta, a consequência e os dois botões entre colchetes, com duas palavras ou mais em cada um: `[...] [...]`;\n- `Espera:` o site chama a próxima pessoa da fila, o que leva uns 20 segundos; diga as duas coisas.",
    starter: "Botão:\nErro:\nVazio:\nConfirmação:\nEspera:",
    rules: [
      {
        name: "O botão tem verbo e objeto",
        must: [
          "^[\\W\\d]{0,6}bot[ãa]o[\\s*]*:.*(renov|estend|prorrog|fic|mant|continu|quero|usar|semana|dias|empr[ée]st|furadeira)",
          "^[\\W\\d]{0,6}bot[ãa]o[\\s*]*:[^\\p{L}\\n]*\\p{L}+[^\\p{L}\\n]+\\p{L}",
        ],
        mustNot: ["^[\\W\\d]{0,6}bot[ãa]o[\\s*]*:[* \\t]*(?![* \\t])(\\S+[ \\t]+){6,}\\S"],
        fix: "Comece pelo verbo da ação e diga o que ela renova, em até seis palavras.",
      },
      {
        name: "O erro diz o formato e dá um exemplo",
        must: [
          "^[\\W\\d]{0,6}erro[\\s*]*:.*(\\b6\\b|seis)",
          "^[\\W\\d]{0,6}erro[\\s*]*:.*\\d(?:[ .-]?\\d){5}(?!\\d)",
        ],
        mustNot: ["^[\\W\\d]{0,6}erro[\\s*]*:.*(inv[áa]lid|incorret|voc[êe] errou)"],
        fix: "Quantos números tem a carteirinha? Mostre uma de mentira, com todos eles, e deixe a culpa de fora.",
      },
      {
        name: "O vazio explica a tela e aponta um começo",
        must: [
          "^[\\W\\d]{0,6}vazio[\\s*]*:.*(empr[ée]st|ferramenta|peg|lev)",
          "^[\\W\\d]{0,6}vazio[\\s*]*:.*(ver|veja|escolh|procur|busc|comec|come[çc]|reserv|conhe[çc]|olh|explor)",
        ],
        mustNot: ["nenhum (registro|resultado|dado)"],
        fix: "Ela nunca viu esta tela cheia. O que vai aparecer aqui, e qual é o primeiro passo?",
      },
      {
        name: "A confirmação diz o que se perde, e os botões se explicam",
        must: [
          "^[\\W\\d]{0,6}confirma[çc][ãa]o[\\s*]*:(?=.*furadeira).*\\?",
          "^[\\W\\d]{0,6}confirma[çc][ãa]o[\\s*]*:.*(fila|pr[óo]xim)",
          "^[\\W\\d]{0,6}confirma[çc][ãa]o[\\s*]*:.*\\[[^\\]]*\\p{L}[^\\p{L}\\]]+\\p{L}[^\\]]*\\].*\\[[^\\]]*\\p{L}[^\\p{L}\\]]+\\p{L}[^\\]]*\\]",
        ],
        mustNot: ["\\[\\s*(ok|sim|n[ãa]o|cancelar|confirmar|voltar)\\W*\\]"],
        fix: "Cite a furadeira, conte para quem ela vai e dê verbo e objeto a cada botão. Leia só os colchetes: dá para escolher?",
      },
      {
        name: "A espera diz o que acontece e quanto demora",
        must: [
          "^[\\W\\d]{0,6}espera[\\s*]*:.*(cham|avis|procur|contat|busc|fal|lig|mand|pass|fila|pr[óo]xim|pessoa)",
          "^[\\W\\d]{0,6}espera[\\s*]*:.*(20|vinte|segundo|\\ds\\b|meio minuto)",
        ],
        mustNot: ["^[\\W\\d]{0,6}espera[\\s*]*:\\W*(carregando|aguarde|processando)\\W*$"],
        fix: "Carregando não conta nada. O que o site está fazendo pela fila, e em quanto tempo termina?",
      },
    ],
    model:
      "Botão: Renovar furadeira por 7 dias\nErro: A carteirinha tem 6 números. Copie o que está embaixo do seu nome, como 204518.\nVazio: As ferramentas que você pegar aparecem aqui, com o dia de devolver. Veja o que está livre neste sábado.\nConfirmação: Desistir da furadeira? Ela vai hoje para a próxima pessoa da fila. [Desistir da furadeira] [Ficar com ela]\nEspera: Chamando a próxima pessoa da fila. Leva uns 20 segundos, e você já pode fechar a página.",
    hints: [
      "Escreva como o balcão falaria e só depois encurte.",
      "No erro, comece pela carteirinha: quantos números ela tem e onde a pessoa encontra. Termine com um exemplo.",
      "Na confirmação, a ordem é pergunta com a furadeira, frase com a fila e dois botões de duas palavras ou mais.",
    ],
    explain:
      "Compare com o modelo e veja onde o seu ficou melhor. A correção automática confere se as informações estão lá. Se o tom acertou, só uma pessoa diz: leia os cinco em voz alta para alguém que nunca usou o site e peça que conte com as palavras dela o que vai acontecer.",
  },
  recap: [
    "Escreva a conversa primeiro. O mais importante vem antes, em ordem direta e com palavra comum.",
    "Botão com verbo e objeto, e a mesma palavra até o aviso final. Link que se entende fora da frase.",
    "Erro diz o que houve e como consertar. Vazio diz o que vai aparecer ali e por onde começar.",
    "Confirmação só para o que não tem volta, com a perda na pergunta e botões que se explicam sozinhos.",
    "A voz é constante, e o tom segue a situação de quem lê. Frase que serve para qualquer site sai.",
    "Frase inteira para cada quantidade, `Intl` para os formatos e teste com o nome mais comprido.",
  ],
};
