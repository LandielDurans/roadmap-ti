import type { Lesson } from "@/domain/lesson";

const SOLTOS = `<h1>Lavanderia</h1>
<div>
  <input placeholder="Apartamento">
  <input placeholder="Dia">
  <button>Reservar</button>
</div>
`;
const FORMULARIO = `<h1>Lavanderia</h1>
<form>
  <label for="apto">Apartamento</label>
  <input id="apto" name="apto" required>

  <label for="dia">Dia</label>
  <input id="dia" name="dia" type="date" required>

  <label for="maquina">Máquina</label>
  <select id="maquina" name="maquina">
    <option value="1">Lavadora</option>
    <option value="2">Secadora</option>
  </select>

  <button>Reservar</button>
</form>
`;
const CSS_LIDO = `body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #0f2a37;
  background: #f1f7f9;
}
main {
  max-width: 40rem;
  margin: 0 auto;
}
form {
  display: grid;
  gap: 0.75rem;
}
input,
select,
button {
  font: inherit;
  padding: 0.6rem;
}
th,
td {
  padding: 0.4rem 1rem 0.4rem 0;
  text-align: left;
}
`;

const AVISO_HTML = `<main>
  <h1>Lavanderia do prédio</h1>
  <p>Cada reserva tem hora de começar e de acabar. Tire a roupa da máquina no fim do seu horário: quem vem depois também tem pressa, e roupa molhada esquecida vira conversa de elevador.</p>
  <form>
    <label for="apto">Apartamento</label>
    <input id="apto" name="apto">
    <label for="dia">Dia</label>
    <input id="dia" name="dia" type="date">
    <button>Reservar</button>
    <button type="reset">Limpar</button>
  </form>
</main>
`;
const APERTADO = `body {
  margin: 0;
  padding: 1rem;
  font-family: Verdana, sans-serif;
}
main {
  width: 960px;
}
form {
  display: grid;
}
input, button {
  padding: 0;
}
`;
const RESPIRA = `body {
  margin: 0;
  padding: 1rem;
  font-family: Verdana, sans-serif;
}
main {
  max-width: 40rem;
  margin: 0 auto;
  line-height: 1.5;
}
form {
  display: grid;
  gap: 1rem;
}
input, button {
  font: inherit;
  padding: 0.75rem;
}
`;

const FOLHA = `<main>
  <h1>Lavanderia</h1>

  <h2>Reservas de sábado</h2>
  <p>12, máquina 1, 08:00</p>
  <p>31, máquina 2, 08:00</p>
  <p>40, máquina 1, 10:00</p>

  <h2>Nova reserva</h2>
  <!-- o formulário entra aqui -->
</main>
`;
const PAGINA = `<main>
  <h1>Lavanderia</h1>

  <h2>Reservas de sábado</h2>
  <table>
    <tr><th>Apto</th><th>Máquina</th><th>Início</th></tr>
    <tr><td>12</td><td>1</td><td>08:00</td></tr>
    <tr><td>31</td><td>2</td><td>08:00</td></tr>
    <tr><td>40</td><td>1</td><td>10:00</td></tr>
  </table>

  <h2>Nova reserva</h2>
  <form action="/reservas" method="post">
    <label for="apto">Apartamento</label>
    <input id="apto" name="apto" required>

    <label for="dia">Dia</label>
    <input id="dia" name="dia" type="date" required>

    <label for="inicio">Início</label>
    <input id="inicio" name="inicio" type="time" required>

    <label for="fim">Fim</label>
    <input id="fim" name="fim" type="time" required>

    <label for="maquina">Máquina</label>
    <select id="maquina" name="maquina">
      <option value="1">Lavadora</option>
      <option value="2">Secadora</option>
    </select>

    <label for="obs">Observação, se houver</label>
    <input id="obs" name="obs">

    <button>Reservar</button>
  </form>
</main>
`;

/** Todo campo do formulário tem um rótulo com texto, ligado por `for` ou em volta. */
const ROTULOS = (minimo: number) =>
  `const c = $$('form input, form select, form textarea').filter((e) => !['submit', 'reset', 'button', 'hidden'].includes(e.type)); return c.length >= ${minimo} && c.every((e) => [...e.labels].some((l) => box(l).height > 0 && [...l.childNodes].some((n) => n !== e && n.nodeName !== 'SELECT' && n.textContent.trim() !== '')))`;

export const lesson: Lesson = {
  topicId: "fs-pagina-que-recolhe-dados",
  opening:
    "Na porta da lavanderia há uma folha presa com fita. Nela se lê `ap 12 sáb cedo`, `12B??` e `a grande, 9h`. Você troca o papel por uma página, com um campo para cada coisa, e na segunda-feira chegam vinte reservas sem apartamento. O campo estava lá, bem no alto, e todo mundo preencheu. O que se perdeu entre a tela e o outro lado?",
  goal: "No fim você escreve uma página com uma tabela e um formulário, prevê campo por campo o que vai chegar ao servidor e ajusta o visual para caber no celular.",
  chapters: [
    {
      id: "etiquetas-que-dizem-o-que-e",
      title: "Etiquetas que dizem o que é",
      covers: ["fs-pagina-que-recolhe-dados--esqueleto"],
      blocks: [
        {
          k: "texto",
          text: "Uma página é um arquivo de texto, `index.html`, escrito em HTML. A ideia da linguagem cabe numa frase: cada pedaço do texto fica entre uma etiqueta que abre e uma que fecha, e a etiqueta diz o que aquilo é. `<h1>Lavanderia</h1>` é um título, `<p>` é um parágrafo. A que fecha leva uma barra.",
        },
        {
          k: "codigo",
          lang: "html",
          title: "Uma página inteira",
          code: '<!doctype html>\n<html lang="pt-BR">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Lavanderia</title>\n</head>\n<body>\n  <h1>Lavanderia</h1>\n  <table>\n    <tr><th>Apto</th><th>Início</th></tr>\n    <tr><td>12</td><td>08:00</td></tr>\n  </table>\n</body>\n</html>',
          notes: [
            {
              from: 1,
              to: 2,
              text: "Diz ao navegador que isto é HTML atual e que o texto está em português, o que ajuda o leitor de tela e o tradutor.",
            },
            {
              from: 4,
              text: "Avisa como as letras foram gravadas. Sem isto, `Início` pode aparecer como `InÃ­cio`.",
            },
            {
              from: 5,
              text: "Pede ao celular que use a largura dele. Sem isto, ele finge ser um monitor e encolhe tudo.",
            },
            {
              from: 10,
              to: 13,
              text: "`table` é a tabela, `tr` é uma linha, `th` é o título de uma coluna e `td` é um dado.",
            },
          ],
        },
        {
          k: "texto",
          text: "Entre `<head>` e `</head>` ficam informações sobre a página. Entre `<body>` e `</body>` fica o que se vê. As etiquetas se encaixam como caixas: a linha dentro da tabela, o dado dentro da linha. Para uma lista simples existe `<ul>`, com um `<li>` para cada item. Use a tabela quando cada item tem as mesmas informações, como apartamento e hora.",
        },
        {
          k: "texto",
          text: "Salve esse texto como `index.html` na pasta `publico`, abra o arquivo com o navegador e a página aparece. Não precisa de servidor nem de internet para isso. Mudou o arquivo? Salve e recarregue. Escolha a etiqueta pelo que o pedaço é, e não pelo tamanho da letra: um leitor de tela pula de título em título e anuncia em que coluna da tabela a pessoa está, e só consegue isso se o título e a tabela forem mesmo título e tabela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "feche-o-que-abriu",
            kind: "lacunas",
            lang: "html",
            level: "aquecimento",
            title: "Feche o que abriu",
            prompt:
              "Falta terminar a tabela do domingo. A primeira linha traz os títulos das colunas, e a segunda, a reserva do 31. Complete com o nome das etiquetas, sem os sinais `<` e `>`.",
            template:
              "<h2>Domingo<{{1}}>\n<table>\n  <tr><{{2}}>Apto</th><th>Início</th></tr>\n  <{{3}}><td>31</td><{{4}}>14:00</td></tr>\n<{{5}}>",
            blanks: [
              { accept: ["/h2"], ignoreCase: true },
              { accept: ["th"], ignoreCase: true },
              { accept: ["tr"], ignoreCase: true },
              { accept: ["td"], ignoreCase: true },
              { accept: ["/table"], ignoreCase: true },
            ],
            hints: [
              "Para cada lacuna, procure o par: a etiqueta que abre ou a que fecha aquele mesmo pedaço.",
              "Duas lacunas fecham alguma coisa, então começam com barra.",
            ],
            explain:
              "`h2` é um título de segundo nível, abaixo do `h1`. O navegador é tolerante: se você esquecer de fechar, ele tenta adivinhar e não reclama. É por isso que o defeito aparece longe, como metade da página em negrito. Recuar cada caixa com dois espaços ajuda a ver a que ficou aberta.",
          },
        },
      ],
    },
    {
      id: "o-nome-que-viaja",
      title: "O nome que viaja",
      covers: [
        "fs-pagina-que-recolhe-dados--formulario",
        "fs-pagina-que-recolhe-dados--atributo-name",
      ],
      blocks: [
        {
          k: "texto",
          text: "Mostrar é metade do trabalho. Para recolher, há o formulário: `<form>` junta os campos que viajam juntos, `<input>` é um campo de digitar, `<select>` é uma lista de escolhas, com um `<option>` para cada uma, e `<button>` envia. `<input>` não tem etiqueta de fechar, porque não guarda nada dentro.",
        },
        {
          k: "texto",
          text: 'Algumas etiquetas levam atributos, informações escritas dentro delas no formato `nome="valor"`. O mais importante desta aula se chama `name`. Quem está do outro lado não vê a sua tela, nem a ordem dos campos, nem o texto ao lado deles. Recebe pares, um nome e um valor:',
        },
        {
          k: "comparacao",
          left: {
            title: "O que a pessoa vê",
            verdict: "neutro",
            text: "Apartamento, um campo com 12. Máquina, a opção Secadora.",
          },
          right: {
            title: "O que o servidor recebe",
            verdict: "neutro",
            text: "`apto=12` e `maquina=2`",
          },
        },
        {
          k: "codigo",
          lang: "html",
          title: "De onde saem os pares",
          code: '<form>\n  Apartamento <input name="apto">\n  Máquina\n  <select name="maquina">\n    <option value="1">Lavadora</option>\n    <option value="2">Secadora</option>\n  </select>\n  <button>Reservar</button>\n</form>',
          notes: [
            { from: 2, text: "O nome do par é `apto`. O valor é o que a pessoa digitar." },
            {
              from: 6,
              text: "A pessoa lê Secadora, e o que viaja é o `value`, 2. Assim dá para trocar a palavra na tela sem avisar o servidor.",
            },
          ],
        },
        {
          k: "texto",
          text: "Está aí a segunda-feira das vinte reservas. Campo sem `name` aparece, aceita digitação e não é enviado. Campo fora do `<form>` também não. Nenhum dos dois dá erro, em lugar nenhum.",
        },
        {
          k: "texto",
          text: "Escolha nomes que os dois lados consigam digitar sem pensar: curtos, em minúsculas, sem acento e sem espaço. `apto` é melhor que `Nº do Apartamento`. O rótulo é que precisa ser claro para gente. E o `id`, que você verá em seguida, não faz esse papel: ele serve para a própria página achar o campo, e não viaja.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "campos-que-nao-chegam",
            kind: "achar-linha",
            lang: "html",
            level: "pratica",
            title: "Os campos que não chegam",
            prompt:
              "Este formulário do mural de avisos perde duas informações no caminho, sem dar erro. Marque as duas linhas dos campos que nunca chegam ao servidor.",
            code: '<h1>Mural do prédio</h1>\nApartamento <input name="apto">\n<form>\n  Título <input name="titulo">\n  Recado <input id="recado">\n  Assunto\n  <select name="assunto">\n    <option value="achado">Achados e perdidos</option>\n    <option value="obra">Obra</option>\n  </select>\n  <button>Publicar</button>\n</form>',
            lines: [2, 5],
            hints: [
              "São dois motivos diferentes, um para cada linha.",
              "Veja onde o `<form>` começa. Depois procure o campo que tem outro atributo no lugar do `name`.",
            ],
            explain:
              "Na linha 2 o nome está certo e o campo ficou do lado de fora. Na linha 5 ele está dentro, e o `id` parece um nome sem ser. O servidor receberia só `titulo` e `assunto`. Quem testa olhando a tela aprova os quatro campos.",
          },
        },
      ],
    },
    {
      id: "o-campo-certo",
      title: "O campo certo para cada resposta",
      covers: [
        "fs-pagina-que-recolhe-dados--rotulo-ligado",
        "fs-pagina-que-recolhe-dados--tipo-e-obrigatorio",
      ],
      blocks: [
        {
          k: "texto",
          text: 'Texto solto ao lado do campo é só vizinhança. Para ligar os dois, use `<label for="apto">Apartamento</label>` com `<input id="apto" name="apto">`: o `for` repete o `id`. Agora tocar na palavra já leva ao campo, e quem usa leitor de tela ouve o que preencher. O `placeholder`, aquele texto cinza dentro do campo, some na primeira letra e não faz esse papel.',
        },
        {
          k: "texto",
          text: "O `type` ajuda quem digita e, principalmente, quem recebe. A folha da porta tinha `sáb cedo` porque o papel aceita tudo. Com o tipo certo, cem pessoas escrevem o dia do mesmo jeito.",
        },
        {
          k: "tabela",
          caption: "Três atributos que evitam `sáb cedo`",
          head: ["Escreva", "Na tela", "O que chega"],
          rows: [
            [
              '`type="date"`',
              "Um calendário, no costume de quem olha",
              "Sempre ano, mês e dia: `2027-03-20`",
            ],
            ['`type="time"`', "Horas e minutos", "Sempre com dois dígitos: `08:00`"],
            [
              "`required`",
              "Não deixa enviar em branco",
              "Um valor, quando o envio veio desta tela",
            ],
          ],
        },
        {
          k: "texto",
          text: "A última linha tem uma ressalva. Essas regras valem só na sua página, e qualquer pessoa pode apagar um `required` com as ferramentas do navegador ou enviar um pedido sem abrir a página. Além disso, `required` se contenta com pouco: um espaço em branco já conta como preenchido. Elas evitam o erro honesto. O servidor, que você escreve daqui a dois tópicos, confere tudo outra vez.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "da-folha-para-o-formulario",
            kind: "web",
            level: "pratica",
            title: "Da folha para o formulário",
            prompt:
              "Dois campos soltos fingem ser um formulário. Reescreva o HTML para que o servidor receba o que precisa:\n- três campos dentro de um `<form>`, com os nomes `apto`, `dia` e `maquina`;\n- `maquina` é uma lista de escolhas, com os valores `1` e `2`;\n- o dia abre um calendário;\n- cada campo tem um rótulo ligado a ele;\n- sem apartamento ou sem dia, o navegador não deixa enviar.",
            editable: ["html"],
            starter: { html: SOLTOS, css: CSS_LIDO, js: "" },
            solution: { html: FORMULARIO, css: CSS_LIDO, js: "" },
            tests: [
              {
                name: "o envio leva `apto`, `dia` e `maquina`, com estes nomes",
                hint: "Confira o `name` de cada campo e se os três estão entre `<form>` e `</form>`. Cada `<option>` leva o seu `value`.",
                check:
                  "const f = $('form'); if (!f) return false; await type('[name=apto]', '12'); await type('[name=dia]', '2027-03-20'); const d = new FormData(f); const m = $('[name=maquina]'); return d.get('apto') === '12' && d.get('dia') === '2027-03-20' && m.matches('form select') && ['1', '2'].every((v) => [...m.options].some((o) => o.value === v)) && [null, '', '1', '2'].includes(d.get('maquina'))",
              },
              {
                name: "cada campo tem um rótulo ligado",
                hint: "O `for` do rótulo repete o `id` do campo. O outro jeito é pôr o campo dentro do `<label>`.",
                check: ROTULOS(3),
              },
              {
                name: "o dia abre um calendário",
                hint: "É o `type` do campo.",
                check: "return $('[name=dia]').type === 'date'",
              },
              {
                name: "sem apartamento ou sem dia, o navegador não envia",
                hint: "Falta um atributo sem valor nos dois campos.",
                check:
                  "const f = $('form'); const m = $('[name=maquina]'); m.value = '1'; if (f.checkValidity()) return false; await type('[name=apto]', '12'); if (f.checkValidity()) return false; await type('[name=apto]', ''); await type('[name=dia]', '2027-03-20'); if (f.checkValidity()) return false; await type('[name=apto]', '12'); return f.checkValidity()",
              },
              {
                name: "há um botão que envia o formulário",
                hint: "O `<button>` também fica dentro do `<form>`.",
                check:
                  "return $$('form button, form input[type=submit]').some((b) => b.type === 'submit')",
              },
            ],
            hints: [
              "Troque a `<div>` por um `<form>` e resolva um campo inteiro antes de passar ao próximo.",
              '`<label for="dia">Dia</label>` e `<input id="dia" name="dia" type="date" required>`.',
              'A lista: `<select id="maquina" name="maquina">`, com `<option value="1">Lavadora</option>` e outra para o `2`.',
            ],
            explain:
              "O nome que você escolheu aqui vira um acordo. O servidor vai procurar `apto`, com essas quatro letras, e a tabela vai ter uma coluna para ele. Se um dia alguém trocar para `apartamento` só na página, nada reclama e as reservas chegam sem dono. Toda a costura entre as pontas começa neste atributo.",
          },
        },
      ],
    },
    {
      id: "preveja-antes-de-enviar",
      title: "Preveja antes de enviar",
      covers: ["fs-pagina-que-recolhe-dados--prever-o-envio"],
      blocks: [
        {
          k: "texto",
          text: "Dá para ver os pares sem ter servidor. Abra a página no navegador, preencha, aperte F12 e vá à aba Console, a janela em que se digita uma linha de JavaScript por vez. Digite esta e aperte Enter. Se preferir colar, o navegador pode barrar na primeira vez e pedir que você digite `allow pasting`: é um freio contra quem convence os outros a colar código sem ler. `FormData` é a mesma coleção de pares que o envio usaria.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "No Console, com a página aberta",
          code: "Object.fromEntries(new FormData(document.querySelector('form')))\n// { apto: '12', dia: '2027-03-20', maquina: '2' }",
        },
        {
          k: "texto",
          text: "Repare nas aspas em volta do 12: tudo chega como texto, até número. E há ausências que não são defeito. Caixa de marcar que ficou vazia não aparece na lista. Campo com o atributo `disabled`, travado, fica de fora. Já o campo de texto em branco aparece, com valor vazio, e o servidor precisa saber distinguir uma coisa da outra.",
        },
        {
          k: "texto",
          text: "Um último caso engana. Dois campos com o mesmo `name` enviam dois pares, os dois valem, e a linha do Console mostra só o último, porque ela monta uma ficha em que cada nome cabe uma vez. Para ver todos, use `[...new FormData(document.querySelector('form'))]`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-cada-campo-entrega",
            kind: "associar",
            level: "aquecimento",
            title: "O que cada campo entrega",
            prompt: "Ligue o que a pessoa fez na tela ao que chega do outro lado.",
            pairs: [
              { left: "Escolheu 5 de abril no calendário", right: "`dia=2027-04-05`" },
              { left: "Marcou três da tarde no campo de hora", right: "`inicio=15:00`" },
              { left: "Escolheu Secadora, que tem `value` 2", right: "`maquina=2`" },
              { left: "Não marcou a caixa Lavagem silenciosa", right: "Nada, o par nem existe" },
              { left: "Deixou a observação em branco", right: "`obs=`, um par sem conteúdo" },
            ],
            hints: [
              "Os três primeiros são uma tradução: o que a tela mostra não é o que viaja.",
              "Vazio e ausente são diferentes. Qual dos dois tipos de campo some?",
            ],
            explain:
              "O calendário mostra 05/04/2027 a quem está no Brasil e envia ano, mês e dia, nessa ordem. Assim ninguém do outro lado precisa adivinhar se é abril ou maio. E, nesse formato, pôr os textos em ordem alfabética já os põe em ordem de tempo.",
          },
        },
        {
          k: "pense",
          question:
            "Na folha de papel, muita gente escrevia `tanto faz` no lugar da máquina. Como a sua lista de escolhas pode aceitar isso sem confundir o servidor?",
          answer:
            'Com uma terceira opção que tenha o seu próprio valor, como `<option value="qualquer">Tanto faz</option>`. O que não serve é deixar o valor vazio e torcer: do outro lado, vazio também é o que chega quando a pessoa esqueceu de escolher. Duas situações diferentes pedem dois valores diferentes.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "escreva-os-pares",
            kind: "prever",
            lang: "html",
            level: "pratica",
            title: "Escreva os pares",
            prompt:
              "A página abre com os campos já preenchidos pelo atributo `value`. A pessoa não muda nada e envia. Escreva os pares que saem, um por linha, no formato `nome=valor` e na ordem dos campos.",
            code: '<form>\n  <input name="apto" value="12">\n  <input id="telefone" value="5550-0000">\n  <input name="dia" type="date" value="2027-03-20">\n  <input name="silenciosa" type="checkbox"> Lavagem silenciosa\n  <input name="predio" value="Bloco A" disabled>\n  <input name="obs">\n  <button>Reservar</button>\n</form>',
            accept: [
              "apto=12\ndia=2027-03-20\nobs=",
              'apto=12\ndia=2027-03-20\nobs=""',
              "apto=12\ndia=2027-03-20\nobs=vazio",
              "apto=12\ndia=2027-03-20\nobs= (vazio)",
              "apto=12\ndia=2027-03-20\nobs",
            ],
            hints: [
              "Passe campo por campo com três perguntas: tem `name`? está travado? é uma caixa que ninguém marcou?",
              "Sobram três pares. O último tem nome e não tem nada depois do sinal de igual.",
            ],
            explain:
              "Seis campos na tela, três pares no envio. O telefone se perde por falta de `name`, a caixa por estar desmarcada e o prédio por estar travado. Se o prédio for necessário, há o atributo `readonly`, que impede a digitação e deixa o valor viajar.",
          },
        },
      ],
    },
    {
      id: "enviar-sem-javascript",
      title: "Enviar sem JavaScript",
      covers: ["fs-pagina-que-recolhe-dados--envio-sem-javascript"],
      blocks: [
        {
          k: "texto",
          text: "O formulário já sabe enviar sozinho, com dois atributos. `action` diz o endereço que recebe, como `/reservas`. `method` diz de que forma os pares vão, e só há duas que interessam aqui.",
        },
        {
          k: "comparacao",
          left: {
            title: 'method="get"',
            verdict: "neutro",
            text: "Os pares vão no próprio endereço: `/reservas?dia=2027-03-20&maquina=2`. Dá para guardar nos favoritos, mandar por mensagem e repetir à vontade. Serve para buscar.",
          },
          right: {
            title: 'method="post"',
            verdict: "neutro",
            text: "Os pares vão dentro do pedido, no corpo, fora do endereço. Ao recarregar, o navegador pergunta se é para reenviar. Serve para gravar.",
          },
        },
        {
          k: "codigo",
          lang: "http",
          title: "O que sai do navegador com post, resumido",
          code: "POST /reservas HTTP/1.1\nContent-Type: application/x-www-form-urlencoded\n\napto=12&dia=2027-03-20&obs=roupa+de+cama",
          notes: [
            {
              from: 1,
              text: "A forma, o endereço e a versão do combinado entre os dois programas.",
            },
            { from: 2, text: "Um aviso sobre o formato do que vem abaixo: pares de formulário." },
            {
              from: 4,
              text: "O corpo. Os pares são colados com `&`, e o espaço vira `+`, porque o texto não pode ter espaço ali. Quem recebe desfaz a troca.",
            },
          ],
        },
        {
          k: "texto",
          text: "Sem `method`, vale o `get`, e isso surpreende. Uma reserva enviada assim fica no histórico do navegador com o apartamento à vista, e abrir o link outra vez faz o pedido de novo. Escolha pelo que a ação faz: se muda alguma coisa do outro lado, é `post`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "no-endereco-ou-no-corpo",
            kind: "quiz",
            level: "pratica",
            title: "No endereço ou no corpo?",
            prompt: "Cinco formulários do sistema do prédio. Marque os que devem usar `get`.",
            options: [
              {
                text: "Procurar horários livres num dia",
                correct: true,
                feedback: "Só lê. O link da busca pode ser guardado e enviado ao vizinho.",
              },
              {
                text: "Cancelar a reserva número 87",
                correct: false,
                feedback:
                  "Muda algo do outro lado. Num link, bastaria alguém abri-lo de novo para o cancelamento ser pedido outra vez.",
              },
              {
                text: "Filtrar o mural por assunto",
                correct: true,
                feedback: "Filtro é leitura: o mural continua igual para todo mundo.",
              },
              {
                text: "Entrar com apartamento e senha",
                correct: false,
                feedback:
                  "Nada é gravado para sempre, e ainda assim a senha não pode aparecer no endereço nem ficar no histórico.",
              },
              {
                text: "Publicar um aviso no mural",
                correct: false,
                feedback: "Cria uma linha nova. Cada repetição criaria outra.",
              },
            ],
            hints: [
              "Imagine o link desse envio colado no grupo do prédio, com dez pessoas abrindo.",
              "São dois. Um dos outros não grava nada, mas carrega um segredo.",
            ],
            explain:
              "A pergunta que decide é o que acontece se o mesmo pedido for feito dez vezes. Se nada muda e nada vaza, `get`. No próximo capítulo de código, no servidor, você vai ver essas mesmas duas palavras chegando do outro lado, em maiúsculas.",
          },
        },
      ],
    },
    {
      id: "cinco-linhas-de-css",
      title: "Cinco linhas para caber na mão",
      covers: [
        "fs-pagina-que-recolhe-dados--css-de-leitura",
        "fs-pagina-que-recolhe-dados--no-celular",
      ],
      blocks: [
        {
          k: "texto",
          text: "HTML diz o que cada pedaço é, e CSS diz como aparece. Uma regra tem um alvo e, entre chaves, propriedades com valores: `p { line-height: 1.5; }` afasta as linhas de todo parágrafo. Existe muito mais, e a área de Front-end trata disso. Para esta fase bastam cinco:",
        },
        {
          k: "tabela",
          caption: "O CSS que basta para ler e tocar",
          head: ["Regra", "Onde", "Que problema resolve"],
          rows: [
            [
              "`max-width: 40rem; margin: 0 auto`",
              "No bloco principal",
              "Linha comprida demais no monitor. O bloco para de crescer e fica no meio",
            ],
            ["`line-height: 1.5`", "No bloco principal", "Linhas grudadas"],
            [
              "`font: inherit`",
              "Nos campos e botões",
              "Eles nascem com letra própria e menor; assim usam a da página",
            ],
            ["`padding: 0.75rem`", "Nos campos e botões", "Alvo pequeno demais para o polegar"],
            [
              "`gap: 1rem`",
              "No formulário, com `display: grid`",
              "Um campo colado no outro. O `grid` empilha os itens, e o `gap` os separa",
            ],
          ],
        },
        {
          k: "texto",
          text: 'As regras moram num arquivo à parte, `estilo.css`, na mesma pasta da página. Quem liga os dois é uma linha dentro do `<head>`: `<link rel="stylesheet" href="estilo.css">`. Se nada mudar na tela, confira primeiro o nome nessa linha: arquivo de estilo que não foi achado também não dá erro na página, só uma falha na aba Rede.',
        },
        {
          k: "texto",
          text: "`rem` é uma medida que acompanha o tamanho de letra que a pessoa escolheu no navegador: 1rem costuma ser 16 pixels. E `max-width` é um teto, diferente de `width`, que trava. Um bloco com `width: 960px` não cabe num celular de 360, e a página ganha uma barra de rolagem para o lado. Esse é o defeito que você mais vai caçar.",
        },
        {
          k: "texto",
          text: "Para testar estreito sem sair da cadeira, abra as ferramentas do navegador e ligue o modo de aparelho, com largura de 360. Depois abra num celular de verdade: ali o teclado cobre metade da tela, e o polegar não tem a pontaria do mouse.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cabe-na-mao",
            kind: "web",
            level: "pratica",
            title: "Cabe na mão?",
            prompt:
              "O HTML está pronto e só dá para ler num monitor. Mexa no CSS até que:\n- numa tela larga, o `main` tenha no máximo `40rem` e fique centralizado;\n- numa tela de 360 pixels, nada passe para o lado;\n- o parágrafo tenha linhas com altura de 1,5 vez a letra, ou mais;\n- os campos e botões usem a letra da página e tenham pelo menos 44 pixels de altura;\n- entre um item do formulário e o seguinte haja pelo menos 12 pixels.",
            editable: ["css"],
            starter: { html: AVISO_HTML, css: APERTADO, js: "" },
            solution: { html: AVISO_HTML, css: RESPIRA, js: "" },
            tests: [
              {
                name: "na tela larga, o bloco para em 40rem e fica no centro",
                hint: "Troque `width` por `max-width` e deixe a margem dos lados em `auto`.",
                check:
                  "const c = box('main'); const dentro = c.width - parseFloat(css('main', 'padding-left')) - parseFloat(css('main', 'padding-right')); return dentro <= 640.5 && c.width > 400 && Math.abs(c.left - (document.documentElement.clientWidth - c.right)) < 2",
              },
              {
                name: "em 360 pixels, nada passa para o lado",
                hint: "Procure uma largura fixa, em pixels, maior que a tela.",
                check:
                  "await width(360); return document.documentElement.scrollWidth <= document.documentElement.clientWidth && box('main').width > 250",
              },
              {
                name: "as linhas do parágrafo respiram",
                hint: "A regra pode ficar no `main` ou no `p`. O valor não leva unidade.",
                check:
                  "const p = $('main p'); return parseFloat(css(p, 'line-height')) >= 1.48 * parseFloat(css(p, 'font-size'))",
              },
              {
                name: "campos e botões usam a letra da página, no mesmo tamanho",
                hint: "`font: inherit` copia a letra de fora para dentro do campo.",
                check:
                  "return $$('input, button').every((e) => css(e, 'font-family') === css('main', 'font-family') && parseFloat(css(e, 'font-size')) >= parseFloat(css('main', 'font-size')) - 0.5)",
              },
              {
                name: "todo campo e botão tem 44 pixels de altura ou mais",
                hint: "Aumente o `padding` da regra que já existe.",
                check: "return $$('input, button').every((e) => box(e).height >= 44)",
              },
              {
                name: "há espaço entre um item e o outro",
                hint: "O formulário já é `grid`. Falta dizer o tamanho do intervalo.",
                check:
                  "const c = $$('form > *'); return c.slice(1).every((e, i) => box(e).top - box(c[i]).bottom >= 11.5 || box(e).left - box(c[i]).right >= 11.5)",
              },
            ],
            hints: [
              "São cinco linhas da tabela, e cada uma resolve um item da lista. Comece pelo `main`.",
              "No `main`: `max-width: 40rem; margin: 0 auto; line-height: 1.5;`, no lugar de `width: 960px;`.",
              "No `form`, acrescente `gap: 1rem;`. Em `input, button`, use `font: inherit;` e `padding: 0.75rem;`.",
            ],
            explain:
              "Nenhuma dessas linhas é enfeite. O teto evita que o olho se perca ao voltar para o começo da linha, e o espaço evita que alguém toque em Limpar querendo Reservar. Quando uma página sua sair da tela, volte a esta lista antes de procurar algo complicado.",
          },
        },
        {
          k: "texto",
          text: "O desafio junta o que você tem: a tabela, o formulário e a previsão do que viaja. O visual já vem pronto, porque ali o que importa é o HTML. Antes de verificar, escreva num papel os pares que o envio vai produzir e veja se a lista do servidor bate com a sua.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-pagina-da-lavanderia",
    kind: "web",
    level: "desafio",
    title: "A página da lavanderia",
    prompt:
      "Esta é a folha da porta, passada para a tela sem pensar. Transforme o HTML na página que o servidor do prédio vai entregar.\n- As três reservas viram uma tabela: uma linha de títulos e uma linha para cada reserva, com apartamento, máquina e início em colunas separadas.\n- Abaixo, um formulário envia para `/reservas` com o método que serve para gravar.\n- Os pares se chamam `apto`, `dia`, `inicio`, `fim`, `maquina` e `obs`, e nenhum outro viaja.\n- O dia usa calendário, o início e o fim usam campo de hora, e a máquina é uma lista com os valores `1` e `2`.\n- Apartamento, dia, início e fim são obrigatórios. A observação não é.\n- Todo campo tem rótulo ligado, e um botão envia.",
    editable: ["html"],
    starter: { html: FOLHA, css: CSS_LIDO, js: "" },
    solution: { html: PAGINA, css: CSS_LIDO, js: "" },
    tests: [
      {
        name: "a tabela tem títulos e uma linha para cada reserva",
        hint: "`<tr>` para cada linha. Na primeira, três `<th>`; nas outras, um `<td>` para cada informação.",
        check:
          "const linhas = $$('table tr').filter((l) => l.querySelector('td')).map((l) => [...l.cells].map((c) => textOf(c))); const tem = (a, m, h) => linhas.some((l) => l.length === 3 && l.some((t) => new RegExp('^(ap(to|artamento)?[.]? )?' + a + '$', 'i').test(t)) && l.some((t) => new RegExp('^(m[áa]quina )?' + m + '$', 'i').test(t)) && l.some((t) => new RegExp('^0?' + h + '(:00| ?h)$', 'i').test(t))); return linhas.length === 3 && [...$('table').rows[0].cells].filter((c) => c.matches('th')).length === 3 && tem('12', '1', '8') && tem('31', '2', '8') && tem('40', '1', '10')",
      },
      {
        name: "o envio leva os seis pares, e só eles",
        hint: "Rode a previsão de cabeça: que campos têm `name`, estão dentro do `<form>` e não estão travados?",
        check:
          "const f = $('form'); if (!f) return false; await type('[name=apto]', '31'); await type('[name=dia]', '2027-03-21'); await type('[name=inicio]', '14:00'); await type('[name=fim]', '16:00'); await type('[name=maquina]', '2'); await type('[name=obs]', 'edredom'); const d = [...new FormData(f)].map(([n, v]) => n + '=' + v).sort().join('&'); return d === 'apto=31&dia=2027-03-21&fim=16:00&inicio=14:00&maquina=2&obs=edredom'",
      },
      {
        name: "dia, início, fim e máquina usam o campo certo",
        hint: "São dois valores de `type`, um deles usado duas vezes, e um `<select>` com duas opções.",
        check:
          "const m = $('[name=maquina]'); return $('[name=dia]').type === 'date' && $('[name=inicio]').type === 'time' && $('[name=fim]').type === 'time' && m.matches('select') && ['1', '2'].every((v) => [...m.options].some((o) => o.value === v))",
      },
      {
        name: "o formulário envia para `/reservas`, gravando",
        hint: "Dois atributos do `<form>`: um diz para onde, o outro diz de que forma. Sem o segundo, os pares iriam no endereço.",
        check:
          "const f = $('form'); return f.method === 'post' && (f.getAttribute('action') ?? '').trim() === '/reservas'",
      },
      {
        name: "quatro campos são obrigatórios, e a observação não",
        hint: "`required` no apartamento, no dia, no início e no fim.",
        check:
          "const f = $('form'); const cheio = { apto: '12', dia: '2027-03-20', inicio: '08:00', fim: '10:00' }; for (const n in cheio) await type('[name=' + n + ']', cheio[n]); await type('[name=maquina]', '1'); if (!f.checkValidity()) return false; for (const n in cheio) { await type('[name=' + n + ']', ''); if (f.checkValidity()) return false; await type('[name=' + n + ']', cheio[n]); } return f.checkValidity()",
      },
      {
        name: "todo campo tem rótulo ligado, e há um botão que envia",
        hint: "Conte: seis campos, seis rótulos. O `for` de cada um repete o `id` do campo dele.",
        check: `if (!$$('form button, form input[type=submit]').some((b) => b.type === 'submit')) return false; ${ROTULOS(6)}`,
      },
    ],
    hints: [
      "Faça a tabela primeiro e confira na prévia. Depois copie o formulário do terceiro capítulo e acrescente o que falta.",
      '`<form action="/reservas" method="post">`. O início é `<input id="inicio" name="inicio" type="time" required>`, e o fim é igual, com o nome dele.',
      "A observação leva `name`, `id` e rótulo, e não leva `required`. Se um teste diz que sobra um par, procure um campo a mais com `name`.",
    ],
    explain:
      "Guarde este arquivo: é ele que o seu servidor vai entregar daqui a dois tópicos. Por enquanto o envio não tem quem o receba, e tudo bem. Você já sabe dizer, letra por letra, o que ele vai receber, e é essa lista que os dois lados precisam combinar antes de qualquer código.",
  },
  recap: [
    "HTML diz o que cada pedaço é, com etiquetas que abrem e fecham.",
    "O par que viaja é `name` e valor. Sem `name`, ou fora do `<form>`, o campo não chega e ninguém avisa.",
    "Rótulo se liga por `for` e `id`. O tipo certo faz todo mundo escrever do mesmo jeito.",
    "`get` põe os pares no endereço e serve para buscar. `post` os leva no corpo e serve para gravar.",
    "Preveja os pares e confira com o `FormData` no Console, antes de culpar o servidor.",
    "Teste em 360 pixels: barra para o lado quer dizer largura fixa em algum lugar.",
  ],
};
