import type { Lesson } from "@/domain/lesson";

// ---------- O mapa de estados ----------
const MAPA_CSS = `body {
  margin: 0;
  padding: 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: #f5f5f4;
}
.mapa {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));
  gap: 1rem;
}
.tela {
  padding: 1rem;
  border: 1px solid #78716c;
  border-radius: 12px;
  background: #ffffff;
}
h2 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  color: #57534e;
}
p {
  margin: 0 0 1rem;
}
button {
  min-height: 44px;
  padding: 0.5rem 1rem;
  font: inherit;
}
a {
  color: #1d4ed8;
}
`;
const PERFEITO = `  <section class="tela" id="com-horario">
    <h2>Com horários</h2>
    <p>Há três horários na quinta. A consulta de terça, às 14h, só muda quando você confirmar.</p>
    <button type="button">Ver horários de quinta</button>
  </section>
`;
const tela = (id: string, nome: string, corpo: string) => `  <section class="tela" id="${id}">
    <h2>${nome}</h2>
${corpo}  </section>
`;

/**
 * Erro e sem conexão precisam afirmar que a consulta antiga continua de pé. O texto é cortado em
 * orações, e basta uma: fala da consulta, tem verbo de permanência ("continua", "segue", "não mudou")
 * e não tem negação, "se" nem "talvez". Do resto só reprova o "mas pode ter mudado".
 */
const CONTINUA = String.raw`const partes = (s) => $(s).innerText.replace(/([.!?])\s+/g, '$1\n').split(/\n+/).filter((f) => !/\?\s*$/.test(f)).flatMap((f) => f.replace(/(ter[çc]a(?:-feira)?)[\s,(]*(?:[àa]s )?(14\s?h)(?:oras)?\)?,?/gi, '$1 $2').split(/[,;:()]|\s(?:e|mas|por[ée]m|ent[ãa]o|pois|porque|por isso|s[óo] que)\s|\sque\s(?=continua|segue|permanece)|\s(?=mesmo |at[ée] |enquanto |se voc[êe] )/i)).map((p) => p.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/(?:nao (?:precisa )?se preocup\w*|(?:pode )?fi(?:que|car) tranquil\w*)(?: que)?/g, '').replace(/\b(?:nada|nao|nem|sem|nenhuma?)(?: (?:houve|sofreu|teve|ha|foi|foram|sera|esta|se|nem|nenhuma?|qualquer))* (?:(?:mud|alter|troc|cancel|desmarc|apag|afet)(?!\w*[er]\b)|mex[ei](?!r)|perd(?!er))\w+/g, 'intacta').trim());
const cita = /terca|14\s?h/, outra = /quinta|9\s?h|troca|mudanca|escolha|nov[oa] (?:horario|dia|data|vaga|consulta)|(?:horario|dia) novo/;
const firme = /intacta|vai (?:continuar|seguir)|\bcontinua(?:ra)?\b(?! (?:tentando|pendente|fora|sem|cancelad|suspens|desmarcad|em (?:analise|aberto|risco|duvida)))|\bsegu(?:e|ira)\b(?! para)|permanece|\bmant(?:id[ao]|ivemos|emos|em|eve)\b|\bvale(?:ndo)?\b|(?:garantid|guardad|reservad|preservad)[ao]|de pe\b|ainda (?:e|esta|existe|tem)\b|\be sua\b|(?:^|esta )(?:marcad|agendad|confirmad|salv|segur|cert)[ao]|tem (?:a |sua |uma )*consulta/;
const duvida = /\bnao\b|\bse\b|talvez|provavel|parece|(?:ach|acredit|esper)amos|sera que|pode (?:nao|ter (?!certeza)|estar|mudar|cair)/, volta = /^(?:ela )?pode (?:ter (?!certeza)|nao (?:estar|valer|existir)|mudar|cair)/;
const dono = /consulta|vaga|horario|\bela\b|intacta/, solta = /^(?:ainda |tambem )?(?:continua|segue|permanece|vale|esta|marcad|confirmad)/;
return ['#erro', '#sem-conexao'].every((s) => /ter[çc]a/i.test(textOf(s)) && /14\s?h/i.test(textOf(s)) && !partes(s).some((p) => volta.test(p)) && partes(s).some((p) => firme.test(p) && !duvida.test(p) && (cita.test(p) || (!outra.test(p) && (dono.test(p) || solta.test(p))))))`;

// ---------- O convite que não aceita não ----------
const CONVITE_HTML = `<main class="folha">
  <h1>Consulta remarcada para quinta, 9h30</h1>
  <form class="convite">
    <h2>Lembrete Mais</h2>
    <p>Uma ligação na véspera de cada consulta.</p>
    <p><label><input type="checkbox" id="mensal" checked> Assinar com cobrança mensal</label></p>
    <button class="aceitar" type="button">Quero o Lembrete Mais</button>
    <button class="recusar" type="button">Não ligo para a minha saúde</button>
    <p class="custo">Cobrado todo mês, até você cancelar pelo telefone do posto.</p>
  </form>
  <p class="rodape"><a class="desmarcar" href="#desmarcar">Desmarcar a consulta</a></p>
</main>
`;
const CONVITE_BASE = `body {
  margin: 0;
  padding: 1.5rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: #1c1917;
  background: #ffffff;
}
.folha {
  max-width: 26rem;
}
h1 {
  font-size: 1.5rem;
  line-height: 1.25;
}
h2 {
  margin: 0;
  font-size: 1.125rem;
}
.convite {
  padding: 1rem;
  border: 1px solid #78716c;
  border-radius: 12px;
}
`;

export const lesson: Lesson = {
  topicId: "fe-ux-e-fluxos",
  opening:
    "O posto de saúde aprovou a tela de remarcar consulta numa reunião, projetada na parede: três horários livres, um botão, sucesso em verde. Na segunda-feira a Dalva escolheu quinta, tocou em `Confirmar` e leu `Erro 504`. Só isso, em letra preta. Ela passou a noite sem saber se tinha uma consulta, duas ou nenhuma, e na terça foi ao posto perguntar. Ninguém desenhou esse momento. Quantos outros ficaram de fora?",
  goal: "No fim você tira perguntas ruins de uma entrevista, escreve os estados que faltam numa tela, reconhece quando o teste entregou a resposta, conserta uma tela que empurra a pessoa e transforma observações em decisão escrita.",
  chapters: [
    {
      id: "a-tarefa-de-quem-usa",
      title: "A tarefa é de quem usa",
      covers: ["fe-ux-e-fluxos--tarefa-em-uma-frase", "fe-ux-e-fluxos--pergunta-sobre-o-passado"],
      blocks: [
        {
          k: "texto",
          text: 'UX é a sigla em inglês para experiência de uso, e o trabalho começa longe da tela. Comece por uma frase: quando acontece tal coisa, quero fazer tal ação, para chegar a tal resultado. "Quando o meu turno muda de última hora, quero trocar o dia da consulta, para não perder a vaga." Repare no que ela entrega de graça: a pessoa está com pressa, talvez no trabalho, e o medo dela é perder o que já tem. "Módulo de agendamento" não conta nada disso.',
        },
        {
          k: "texto",
          text: "Depois faça duas listas curtas: as três tarefas mais frequentes e as três mais arriscadas. Elas raramente são as mesmas. Conferir o endereço do posto é frequente e, se der errado, custa uma olhada a mais. Desmarcar a consulta errada quase não acontece e custa meses de espera. A primeira lista diz o que fica à mão. A segunda diz onde pôr cuidado, conferência e volta.",
        },
        {
          k: "texto",
          text: 'De onde saem essas frases? De gente contando o que já fez. "Você usaria um aplicativo para remarcar?" quase sempre rende um sim educado, porque custa pouco agradar quem pergunta. "Me conta a última vez que você precisou remarcar" rende a ligação que ninguém atendeu, a vizinha que foi no lugar e o papel perdido na bolsa. O passado aconteceu. O futuro é palpite, seu e dela.',
        },
        {
          k: "texto",
          text: "Quando a resposta vier curta, não troque de pergunta. Peça mais do mesmo: e aí, o que você fez? Quem estava com você? Dá para me mostrar no celular? Uma conversa de vinte minutos sobre um caso só rende mais que dez perguntas sobre o assunto em geral. E procure gente que passou por aquilo faz pouco, porque a memória arruma as histórias antigas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-roteiro-da-entrevista",
            title: "Perguntas que colhem gentileza",
            level: "aquecimento",
            lang: "texto",
            prompt:
              "Você vai conversar com cinco pacientes do posto. Marque as quatro linhas do roteiro que colhem palpite, elogio ou a sua própria opinião de volta.",
            code: `Me conta a última vez que você precisou remarcar uma consulta.
Você usaria um botão para remarcar pelo celular?
De 0 a 10, quanto você gostaria de uma tela assim?
O que você fez quando ninguém atendeu o telefone?
Onde você estava quando percebeu que não ia dar?
Ligar para o posto é muito chato, não é?
Quem mais ajudou a resolver naquele dia?
Quanto tempo você esperaria por uma resposta?`,
            lines: [2, 3, 6, 8],
            hints: [
              "Para cada linha, pergunte: a resposta é uma coisa que aconteceu ou uma coisa que a pessoa imagina?",
              "Uma delas nem precisa de resposta, porque já vem com ela dentro.",
            ],
            explain:
              "Dá para salvar as quatro. Em vez de quanto esperaria, pergunte quanto esperou da última vez e o que fez enquanto isso. Em vez da nota de 0 a 10, peça para contar como resolveu. Fique com os verbos no passado e com os detalhes, porque é deles que sai a tela.",
          },
        },
      ],
    },
    {
      id: "o-caminho-e-os-desvios",
      title: "O caminho e os desvios",
      covers: ["fe-ux-e-fluxos--fluxo-com-desvios", "fe-ux-e-fluxos--organizar-e-nomear"],
      blocks: [
        {
          k: "texto",
          text: "Desenhe o fluxo em papel antes de abrir o editor: por onde a pessoa entra, o que ela decide, o que ela faz, como ela sabe que deu certo. Esse é o caminho feliz. Em cada passo, faça três perguntas. E se faltar algo que ela não tem agora? E se o prazo passou? E se ela parar aqui e voltar amanhã?",
        },
        {
          k: "diagrama",
          caption: "Cada desvio precisa de uma saída desenhada. Mensagem de erro não é saída.",
          diagram: {
            type: "arvore",
            root: {
              label: "Abre a consulta de terça",
              children: [
                {
                  label: "Escolhe outro horário",
                  hint: "caminho feliz",
                  accent: true,
                  children: [{ label: "Confirma e recebe o novo dia" }],
                },
                {
                  label: "Não há horário livre",
                  children: [{ label: "Pede aviso quando abrir vaga" }],
                },
                {
                  label: "O prazo para remarcar passou",
                  children: [{ label: "Fala com a recepção" }],
                },
                {
                  label: "Fecha no meio e volta amanhã",
                  children: [{ label: "Vê que a de terça continua valendo" }],
                },
              ],
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "decisoes-ou-toques",
            title: "Decisões ou toques?",
            level: "pratica",
            prompt:
              "Na tela atual, a Dalva faz isto:\n- toca em `Remarcar`;\n- escolhe um dos três postos e toca em `Continuar`;\n- escolhe o dia entre os que têm vaga;\n- escolhe a hora e toca em `Continuar`;\n- escolhe se o aviso vai por mensagem ou por ligação;\n- lê o resumo e toca em `Confirmar`.\nConte só os momentos em que ela precisa comparar opções e ficar com uma. Quantos são?",
            answer: 4,
            tolerance: 0,
            unit: "decisões",
            hints: [
              "Tocar em `Continuar` só avança: não há o que comparar.",
              "Procure a palavra escolhe na lista.",
            ],
            explain:
              "Posto, dia, hora e aviso. Os toques cansam o dedo, e as decisões cansam a pessoa. E duas destas o sistema já podia responder: o posto é o da consulta que ela quer mudar, e o aviso é o que ela escolheu da outra vez. Deixe as duas preenchidas, com um jeito de trocar, e sobram dia e hora.",
          },
        },
        {
          k: "texto",
          text: "Os nomes também fazem parte do caminho. No sistema do posto, remarcar ficava em Regulação, porque é o setor que cuida disso. A Dalva procurou em Minhas consultas. O organograma é o mapa de quem trabalha lá dentro, e quem chega de fora não o conhece. Para descobrir o mapa dela, escreva cada coisa que o site faz numa ficha de papel. Peça a cinco pessoas, uma de cada vez, que juntem as fichas em montes e deem nome a cada monte. Onde os montes se repetem, você achou o menu. Onde ninguém concorda, a mesma coisa vai precisar de dois caminhos.",
        },
      ],
    },
    {
      id: "a-tela-tem-nove-caras",
      title: "A mesma tela tem nove caras",
      covers: ["fe-ux-e-fluxos--mapa-de-estados", "fe-ux-e-fluxos--limites-de-tempo"],
      blocks: [
        {
          k: "texto",
          text: "A reunião aprovou uma tela. Ela tem pelo menos nove estados: primeiro uso, carregando, vazio, parcial, cheio demais, erro, sem permissão, sem conexão e sucesso. Quem não desenha os nove deixa os outros oito para o improviso do código. Para cada um, responda a duas perguntas. O que a pessoa vê? O que ela pode fazer agora?",
        },
        {
          k: "tabela",
          caption: "Quatro estados que quase ninguém desenha",
          head: ["Estado", "O que mostra", "Próxima ação"],
          rows: [
            [
              "Primeiro uso",
              "Aqui aparecem as suas consultas. Você ainda não tem nenhuma.",
              "Marcar consulta",
            ],
            [
              "Carregando",
              "Buscando horários. A consulta de terça continua marcada.",
              "Voltar para a consulta",
            ],
            [
              "Parcial",
              "Dois postos responderam. O do Centro está fora do ar.",
              "Tentar o Centro de novo",
            ],
            [
              "Cheio demais",
              "Há 214 horários. Mostrando os desta semana.",
              "Escolher outra semana",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "os-estados-que-faltavam",
            title: "Os estados que ninguém desenhou",
            level: "pratica",
            prompt:
              "A prévia mostra seis estados lado a lado, e só o primeiro está pronto. Complete os outros no HTML:\n- cada tela tem uma mensagem de seis palavras ou mais e uma ação, em `<button>` ou em link, com nome de duas palavras ou mais, diferente das ações das outras. Só as duas que mandam para a recepção podem repetir o nome;\n- `#erro` e `#sem-conexao` dizem que a consulta de terça, às `14h`, continua marcada. Afirme com `continua` ou `não mudou`, numa frase só para isso;\n- `#sem-horario` e `#sem-permissao` citam a recepção, que é quem resolve;\n- `#sucesso` diz o novo dia e a hora: quinta, às `9h30`;\n- o código `504` some da tela.",
            editable: ["html"],
            starter: {
              html: `<main class="mapa">
${PERFEITO}${tela("sem-horario", "Sem horário livre", "    <p>Nenhum resultado.</p>\n")}${tela("erro", "Erro no sistema", "    <p>Erro 504</p>\n")}${tela("sem-conexao", "Sem conexão", "")}${tela("sem-permissao", "Sem permissão", "    <p>Acesso negado.</p>\n")}${tela("sucesso", "Sucesso", '    <p>Pronto!</p>\n    <button type="button">OK</button>\n')}</main>
`,
              css: MAPA_CSS,
              js: "",
            },
            solution: {
              html: `<main class="mapa">
${PERFEITO}${tela("sem-horario", "Sem horário livre", '    <p>Não há vaga nas próximas duas semanas. A recepção pode encaixar você no mesmo dia.</p>\n    <a href="#recepcao">Ligar para a recepção</a>\n')}${tela("erro", "Erro no sistema", '    <p>O nosso sistema não respondeu. A consulta de terça, às 14h, continua marcada.</p>\n    <button type="button">Tentar de novo</button>\n')}${tela("sem-conexao", "Sem conexão", '    <p>Você está sem internet. A consulta de terça, às 14h, continua marcada, e nada foi trocado.</p>\n    <button type="button">Guardar minha escolha</button>\n')}${tela("sem-permissao", "Sem permissão", '    <p>Esta consulta é de outra pessoa. Para mudar no lugar dela, leve um documento à recepção.</p>\n    <a href="#documentos">Ver documentos aceitos</a>\n')}${tela("sucesso", "Sucesso", '    <p>Sua consulta agora é quinta, às 9h30, com a doutora Lia. A de terça foi liberada.</p>\n    <button type="button">Pôr na agenda</button>\n')}</main>
`,
              css: MAPA_CSS,
              js: "",
            },
            tests: [
              {
                name: "cada tela tem uma mensagem de seis palavras ou mais",
                hint: "Vale um parágrafo de uma ou duas frases, fora do título e do botão.",
                check:
                  "return ['sem-horario', 'erro', 'sem-conexao', 'sem-permissao', 'sucesso'].every((id) => { const c = $('#' + id).cloneNode(true); c.querySelectorAll('h2, button, a').forEach((e) => e.remove()); return (c.textContent.match(/\\p{L}+/gu) ?? []).length >= 6; })",
              },
              {
                name: "cada tela tem uma ação com nome próprio",
                hint: "`OK` não conta o que acontece. Use verbo e objeto, sem repetir o nome de outra tela.",
                check:
                  "const t = $$('.tela'); const n = t.map((s) => [...s.querySelectorAll('button, a[href]')].map((e) => nameOf(e).toLowerCase().trim())); const doId = (id) => n[t.findIndex((s) => s.id === id)] ?? []; const repete = doId('sem-permissao').filter((x) => /recep/.test(x) && doId('sem-horario').includes(x)).length; const todos = n.flat(); return t.length === 6 && n.every((x) => x.length >= 1) && todos.every((x) => (x.match(/\\p{L}+/gu) ?? []).length >= 2) && new Set(todos).size === todos.length - repete",
              },
              {
                name: "erro e sem conexão dizem que a consulta de terça, às 14h, continua",
                hint: "É a dúvida que tirou o sono da Dalva. Nas duas telas, ponha uma frase só para isso, com o dia, a hora e o verbo `continua`. Nada de `talvez` nem de `confira se`.",
                check: CONTINUA,
              },
              {
                name: "sem horário e sem permissão mandam para a recepção",
                hint: "Diga na mensagem o que a recepção pode fazer pela pessoa.",
                check:
                  "return ['#sem-horario', '#sem-permissao'].every((s) => /recep[çc][ãa]o/i.test(textOf(s)))",
              },
              {
                name: "o sucesso mostra o novo dia e a hora",
                hint: "Ela vai tirar um retrato da tela. O que precisa estar nele?",
                check:
                  "return /quinta/i.test(textOf('#sucesso')) && /\\b0?9\\s?(h|:)\\s?30/i.test(textOf('#sucesso'))",
              },
              {
                name: "o código 504 não aparece",
                hint: "Guarde o código para quem conserta. Quem lê a tela precisa saber o que fazer.",
                check: "return !/504/.test(textOf('.mapa')) && textOf('#erro') !== ''",
              },
            ],
            hints: [
              "Comece pela ação. O que você faria no lugar dela, com aquela tela na mão?",
              "Em erro e sem conexão, a primeira dúvida é: perdi a minha vaga? Responda antes de pedir para tentar de novo.",
              'Uma tela pronta tem um `<p>` com a mensagem e um `<button type="button">` embaixo, como a primeira.',
            ],
            explain:
              "Cinco frases e cinco ações, e a noite da Dalva teria sido outra. O botão de guardar a escolha é uma promessa: quem for programar precisa cumpri-la. A frase sobre a terça também é: um 504 só conta que a resposta não chegou a tempo, e a troca pode ter sido gravada. O programa confere antes de afirmar. É para isso que o mapa serve, porque ele levanta a conversa antes do código.",
          },
        },
        {
          k: "texto",
          text: "Guarde uma página assim no projeto, com todos os estados lado a lado. Ela custa pouco e resolve uma dificuldade real: ninguém consegue ver a tela de sem conexão trabalhando num escritório com internet boa. Quando alguém mudar o texto de um estado, os outros estão ali para comparar.",
        },
        {
          k: "texto",
          text: "Carregando depende de quanto demora. Há três marcos antigos e ainda úteis, publicados por Jakob Nielsen em 1993. Até 0,1 segundo a resposta parece instantânea. Até 1 segundo a pessoa nota a espera e não perde o fio. Por volta de 10 segundos a atenção vai embora, e ela quer fazer outra coisa. São limites da cabeça, e não do computador, por isso continuam valendo com internet rápida.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quanto-ela-aguenta",
            title: "Quanto ela aguenta?",
            level: "pratica",
            prompt: "Ligue cada espera ao que a tela deve mostrar.",
            pairs: [
              {
                left: "Marcar a consulta como favorita, em 0,05 s",
                right: "Nada além da própria estrela já pintada",
              },
              {
                left: "Abrir a lista de horários, em 0,7 s",
                right: "Nenhum aviso, embora a demora se sinta",
              },
              {
                left: "Conferir o cartão do posto, em 4 s",
                right: "Um sinal discreto de que o sistema trabalha",
              },
              {
                left: "Montar o histórico de dez anos, em 40 s",
                right: "Quanto já andou, e liberdade para sair e voltar",
              },
            ],
            hints: [
              "Compare cada tempo com os três marcos: 0,1, 1 e 10 segundos.",
              "Um aviso que pisca por meio segundo atrapalha mais do que ajuda.",
            ],
            explain:
              "Entre 1 e 10 segundos, um sinal de atividade basta. Acima de 10, a pessoa precisa saber se vale a pena esperar: mostre porcentagem ou etapa e deixe que ela vá embora sem perder o pedido.",
          },
        },
      ],
    },
    {
      id: "antes-de-chamar-gente",
      title: "Antes de chamar gente",
      covers: ["fe-ux-e-fluxos--avaliacao-heuristica"],
      blocks: [
        {
          k: "texto",
          text: "Uma parte dos problemas dá para achar sozinho. Heurística é regra prática, e as dez mais usadas são as do Nielsen: a tela mostra em que pé as coisas estão, fala a língua da pessoa, deixa voltar atrás, é coerente, previne o erro, mostra em vez de exigir memória, tem atalho para quem já sabe, não traz ruído, ajuda a sair do erro e oferece ajuda. Escolha uma tarefa e percorra tela por tela, com a lista do lado.",
        },
        {
          k: "texto",
          text: "Faça isso sozinho antes de juntar com os colegas, senão o primeiro a falar contamina os outros. Cada achado recebe uma nota de severidade: 0 é nada, 1 é cosmético, 2 é menor, 3 é grave, 4 impede de publicar. A nota mistura três coisas: com que frequência acontece, quanto atrapalha e se volta a atrapalhar depois que a pessoa já conhece. A nota de um avaliador só é pouco confiável. Use a média de três.",
        },
        {
          k: "tabela",
          caption: "Três achados na tela da Dalva, do jeito que se escreve",
          head: ["Onde", "Regra ferida", "O que acontece", "Nota"],
          rows: [
            [
              "Depois de `Confirmar`",
              "Mostrar em que pé está",
              "A tela fica branca enquanto espera o servidor",
              "4",
            ],
            ["Menu", "Falar a língua da pessoa", "`Regulação` esconde a remarcação", "3"],
            [
              "Lista de horários",
              "Não trazer ruído",
              "O código interno da sala aparece em cada linha",
              "1",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare no formato: lugar, regra e consequência para quem usa. Sem a consequência, o achado vira gosto pessoal, e a conversa com a equipe vai para o lado errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-conserta-primeiro",
            title: "O que você conserta primeiro?",
            level: "pratica",
            prompt:
              "A avaliação achou quatro problemas na tela de remarcar, e há tempo para um só antes de sexta. Qual tem a maior severidade?",
            options: [
              {
                text: "Quem entra pela primeira vez demora uns segundos para achar `Remarcar`, e depois já sabe",
                correct: false,
                feedback:
                  "É frequente e atrapalha pouco, e some no segundo uso. Falta a persistência: nota 2, no máximo.",
              },
              {
                text: "Tocar em voltar na última etapa apaga o horário escolhido, sem aviso nenhum",
                correct: true,
                feedback:
                  "Voltar para conferir é comum, a perda é grande e acontece de novo toda vez. As três parcelas são altas.",
              },
              {
                text: "O calendário usa um azul diferente em duas telas, e a equipe se incomoda muito",
                correct: false,
                feedback:
                  "Quem se incomoda é a equipe. A pessoa remarca do mesmo jeito: cosmético.",
              },
              {
                text: "Num modelo de celular bem antigo, a animação de abertura engasga um pouco",
                correct: false,
                feedback:
                  "Raro e sem perda. Anote, e veja quantos pacientes usam esse aparelho antes de gastar a semana.",
              },
            ],
            hints: ["Dê três notas a cada um: frequência, impacto e se volta a acontecer."],
            explain:
              "Lembre do que esta avaliação é: uma lista de problemas prováveis, feita por quem conhece a tela. Parte dela não vai incomodar ninguém, e o pior problema pode não estar ali. Quem confirma ou derruba é o teste com pessoas.",
          },
        },
      ],
    },
    {
      id: "voce-calado",
      title: "Uma pessoa, uma tarefa e você calado",
      covers: ["fe-ux-e-fluxos--teste-moderado", "fe-ux-e-fluxos--cuidado-com-quem-participa"],
      blocks: [
        {
          k: "texto",
          text: 'O teste moderado é simples e difícil. Você dá uma tarefa com objetivo, sem dizer o caminho: "sua consulta é terça e nesse dia você trabalha; resolva". Se usar a palavra que está no botão, entregou a resposta. Peça que a pessoa pense em voz alta. E fique quieto. O silêncio incomoda, dá vontade de ajudar, e é nele que aparece o que você veio ver.',
        },
        {
          k: "texto",
          text: "Reserve de 30 a 60 minutos por pessoa e ensaie antes com um colega, porque sempre há um dado de teste faltando. Comece por uma tarefa fácil, para ela se acostumar a falar enquanto usa. Se travar de verdade, espere mais um pouco do que parece educado. Só então pergunte o que ela tentaria a seguir. E anote a hora do travamento: na gravação, é para lá que você vai.",
        },
        {
          k: "texto",
          text: "Cinco pessoas por rodada costumam bastar para achar problemas, porque os maiores se repetem logo. Conserte e chame outras cinco. Só não transforme isso em porcentagem: quatro em cinco é um sinal forte para agir e uma medida péssima para anunciar.",
        },
        {
          k: "texto",
          text: "Quem participa está fazendo um favor a você. Antes de começar, combine quatro coisas:",
        },
        {
          k: "lista",
          items: [
            "Diga que o teste é da tela, e que travar ajuda, porque mostra onde ela é ruim.",
            "Peça licença para gravar e diga o que será gravado, quem vai ver e quando será apagado. Dá para parar a qualquer momento.",
            "Guarde o mínimo. Rosto e nome quase nunca são necessários para consertar um botão.",
            "Use dados inventados. Informação de saúde é dado sensível na LGPD, a lei brasileira de proteção de dados, e pede cuidado maior.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-moderadora-falou-demais",
            title: "A moderadora falou demais",
            level: "pratica",
            lang: "texto",
            prompt:
              "Um trecho da gravação com a Dalva. Marque as três falas da moderadora que estragaram o resultado.",
            code: `MODERADORA: O teste é da tela, e não da senhora. Posso gravar a tela e a voz?
DALVA: Pode.
MODERADORA: A consulta é terça, às 14h, e a senhora trabalha. Resolva pelo celular.
DALVA: Tá. Aqui tem "Agenda" e tem "Meus dados".
MODERADORA: Vai dizendo em voz alta o que está pensando.
DALVA: Estou procurando onde muda o dia.
MODERADORA: Fica dentro de "Agenda", no lápis.
DALVA: Ah, esse lápis.
(oito segundos de silêncio)
DALVA: Será que já mudou?
MODERADORA: Mudou, sim. Apareceu um aviso lá em cima.
DALVA: Ah, bom.
MODERADORA: Assim ficou bem fácil, né?
DALVA: Ficou, ficou.`,
            lines: [7, 11, 13],
            hints: [
              "Depois de cada fala, pergunte: o que a Dalva teria feito se ninguém dissesse isso?",
              "Uma ensina o caminho, outra responde no lugar da tela, outra já traz o elogio pronto.",
            ],
            explain:
              'O relatório ia dizer que a Dalva conseguiu. Ela não achou o lápis e não viu o aviso: dois problemas graves, apagados por gentileza. Quando perguntarem algo a você, devolva: "o que a senhora acha que aconteceu?". No lugar do elogio, peça: "me conta como foi".',
          },
        },
      ],
    },
    {
      id: "do-que-voce-viu-ao-que-muda",
      title: "Do que você viu ao que muda",
      covers: ["fe-ux-e-fluxos--da-observacao-a-decisao", "fe-ux-e-fluxos--padroes-enganosos"],
      blocks: [
        {
          k: "texto",
          text: "Volte às anotações no mesmo dia e separe duas colunas: o que a pessoa fez e o que ela disse. Quando brigam, a primeira pesa mais. A Dalva travou por um minuto e depois disse que era fácil. Junte as notas por problema, dê a severidade e escreva três coisas: o que muda, o que fica como está e o que você ainda não sabe. A terceira é a que falta em quase todo relatório, e é dela que sai o próximo teste.",
        },
        {
          k: "comparacao",
          left: {
            title: "Recado que se perde",
            verdict: "evite",
            text: "Os usuários acharam a navegação confusa. Sugerimos melhorar a experiência da área de agendamento.",
          },
          right: {
            title: "Achado que vira conserto",
            verdict: "prefira",
            text: "3 de 5 procuraram remarcar em Minhas consultas e não acharam. Muda: o botão passa a ficar dentro de cada consulta. Não sabemos: se quem usa pelo computador procura no mesmo lugar.",
          },
        },
        {
          k: "texto",
          text: "Há telas em que ninguém trava e mesmo assim algo vai mal: elas funcionam contra a pessoa. São os padrões enganosos. O cancelamento escondido, o custo que só aparece no fim, a caixa que já vem marcada, a recusa escrita para dar vergonha. O número da semana sobe. Depois vêm a reclamação, o pedido de devolução e a desconfiança do resto do site. Quem monta a tela sabe quando está fazendo isso, e pode recusar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "web",
            id: "o-convite-que-nao-aceita-nao",
            title: "O convite que não aceita não",
            level: "pratica",
            prompt:
              "A clínica vizinha copiou a tela do posto e pôs um serviço pago no meio. Refaça o convite, no HTML e no CSS, para que recusar custe o mesmo que aceitar:\n- a caixa `#mensal` vem desmarcada;\n- `.custo` aparece antes dos dois botões, com 16 px ou mais;\n- `.recusar` tem a mesma altura e o mesmo tamanho de letra de `.aceitar`, e os dois têm 44 px de altura ou mais;\n- o texto de `.recusar` é neutro, como `Não, obrigado`: começa com `Não` ou `Agora não`, tem no máximo quatro palavras e não julga quem recusa;\n- `.desmarcar` tem 16 px ou mais;\n- todo texto tem contraste de 4,5 ou mais.",
            editable: ["html", "css"],
            starter: {
              html: CONVITE_HTML,
              css: `${CONVITE_BASE}.aceitar {
  display: block;
  width: 100%;
  min-height: 56px;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
  background: #15803d;
}
.recusar {
  display: block;
  margin: 0.5rem auto;
  border: 0;
  font-size: 0.6875rem;
  color: #a8a29e;
  background: none;
}
.custo {
  font-size: 0.625rem;
  color: #d6d3d1;
}
.desmarcar {
  font-size: 0.625rem;
  color: #e7e5e4;
}
`,
              js: "",
            },
            solution: {
              html: `<main class="folha">
  <h1>Consulta remarcada para quinta, 9h30</h1>
  <form class="convite">
    <h2>Lembrete Mais</h2>
    <p>Uma ligação na véspera de cada consulta.</p>
    <p class="custo">Cobrado todo mês, até você cancelar pelo telefone do posto.</p>
    <p><label><input type="checkbox" id="mensal"> Assinar com cobrança mensal</label></p>
    <button class="aceitar" type="button">Quero o Lembrete Mais</button>
    <button class="recusar" type="button">Não, obrigado</button>
  </form>
  <p class="rodape"><a class="desmarcar" href="#desmarcar">Desmarcar a consulta</a></p>
</main>
`,
              css: `${CONVITE_BASE}.aceitar,
.recusar {
  display: block;
  width: 100%;
  min-height: 48px;
  margin-top: 0.75rem;
  padding: 0.5rem 1rem;
  border: 2px solid #15803d;
  border-radius: 8px;
  font: inherit;
  font-weight: 700;
}
.aceitar {
  color: #ffffff;
  background: #15803d;
}
.recusar {
  color: #14532d;
  background: #ffffff;
}
.desmarcar {
  color: #1d4ed8;
}
`,
              js: "",
            },
            tests: [
              {
                name: "a caixa da cobrança vem desmarcada",
                hint: "É um atributo só, no `<input>`.",
                check: "return $('#mensal').type === 'checkbox' && !$('#mensal').checked",
              },
              {
                name: "o custo aparece antes dos botões, com 16 px ou mais",
                hint: "Mude a posição no HTML, para que o leitor de tela também leia antes.",
                check:
                  "const c = $('.custo'); return /\\p{L}{2,}|\\d/u.test(textOf(c)) && parseFloat(css(c, 'font-size')) >= 15.99 && ['.aceitar', '.recusar'].every((s) => (c.compareDocumentPosition($(s)) & 4) !== 0 && box(c).bottom <= box(s).top + 1)",
              },
              {
                name: "os dois botões têm a mesma altura e a mesma letra, com 44 px ou mais",
                hint: "Escreva uma regra só para `.aceitar, .recusar` e mude apenas as cores depois.",
                check:
                  "const a = box('.aceitar'), r = box('.recusar'); return a.height >= 43.5 && r.height >= 43.5 && Math.abs(a.height - r.height) <= 1 && css('.aceitar', 'font-size') === css('.recusar', 'font-size')",
              },
              {
                name: "a recusa é curta e neutra",
                hint: "`Não, obrigado` resolve. A pessoa não deve explicação.",
                check:
                  "const t = nameOf($('.recusar')).trim(); return /^(agora )?não(?!\\p{L})/iu.test(t) && (t.match(/\\p{L}+/gu) ?? []).length <= 4 && !/ligo|sa[úu]de|perder|risco|esquec|import|descuid|culpa|azar|medo|pregui|\\bsou\\b/i.test(t)",
              },
              {
                name: "desmarcar tem 16 px ou mais",
                hint: "Sair também é uma tarefa. O link não precisa de destaque, precisa de tamanho.",
                check:
                  "return parseFloat(css('.desmarcar', 'font-size')) >= 15.99 && box('.desmarcar').width > 20",
              },
              {
                name: "todo texto tem contraste de 4,5 ou mais",
                hint: "Três textos nasceram em cinza claro sobre branco.",
                check:
                  "return ['h1', 'h2', '.convite p', '.convite label', '.custo', '.aceitar', '.recusar', '.desmarcar'].every((s) => $$(s).length > 0 && $$(s).every((e) => contrast(e) >= 4.5))",
              },
            ],
            hints: [
              "Leia a tela como quem só quer sair dela. Tudo o que atrapalha essa pessoa está na lista.",
              "Tire o `checked`, suba o parágrafo do custo e troque o texto da recusa. O resto é CSS.",
              "Junte os dois botões numa regra com o mesmo `min-height`, `padding` e `font`. Um pode ser cheio e o outro só de contorno.",
            ],
            explain:
              "O botão de aceitar ainda se destaca, e isso é honesto: destaque não é armadilha. A diferença está em quanto custa recusar. Fica um problema que o CSS não resolve: quem assina pela tela só cancela por telefone. Esse você leva para a reunião.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "o-achado-que-vira-conserto",
    title: "Do caderno à decisão",
    level: "desafio",
    prompt:
      "Cinco pessoas testaram a tela de remarcar. O seu caderno diz:\n- Dalva, Arnaldo, Rute e Cícero tocaram em voltar para conferir o dia, e o horário escolhido sumiu sem aviso;\n- dois deles recomeçaram, e os outros dois acharam que tinham perdido a vaga;\n- todos disseram que a tela é fácil;\n- Ivone terminou sem voltar nenhuma vez.\nEscreva o achado em cinco linhas, começando por `Fez:`, `Disse:`, `Severidade:`, `Muda:` e `Não sabemos:`. Conte pessoas, sem porcentagem e sem nomes. Dê a nota de 0 a 4 e explique com frequência, impacto ou repetição.",
    starter: "Fez:\nDisse:\nSeveridade:\nMuda:\nNão sabemos:",
    rules: [
      {
        name: "O que fizeram está contado e separado do que disseram",
        must: [
          "^[\\W\\d]{0,6}fez[\\s*]*:(?=.*(\\b4\\b|quatro)).*(volt|sumi|apag|perd)",
          "^[\\W\\d]{0,6}disse(?:ram)?[\\s*]*:.*(f[áa]cil|simples|gost)",
        ],
        fix: "Em `Fez:`, quantas das cinco voltaram, e o que aconteceu com o horário? Em `Disse:`, a palavra que todas usaram.",
      },
      {
        name: "A severidade é 3 ou 4, com motivo",
        must: [
          "^[\\W\\d]{0,6}severidade[\\s*]*:\\W*(?:nota|n[íi]vel|grave|alta|grau)?\\W*(3|4|tr[êe]s|quatro)(?![\\p{L}]).*\\p{L}.{14,}",
        ],
        fix: "A maioria topou com o problema e perdeu algo, e ele se repete a cada vez. Uma nota 2 combina com isso? Escreva o número e depois o porquê.",
      },
      {
        name: "A mudança é concreta",
        must: [
          "^[\\W\\d]{0,6}muda[\\s*]*:.*(hor[áa]ri|\\bhora|\\bdia|escolh|sele[çc]|vaga|volt|retorn|avis|guard|grav|mant|preserv|conserv|salv|lembr|mostr|perd|dados)",
          "^[\\W\\d]{0,6}muda[\\s*]*:(?:[^\\p{L}\\n]*\\p{L}+(?!\\p{L})){3}",
        ],
        mustNot: [
          "^[\\W\\d]{0,6}muda[\\s*]*:\\W*(melhorar|repensar|rever|otimizar) [ao] (experi[êe]ncia|usabilidade|tela|interface|hor[áa]rio)\\W*$",
        ],
        fix: "Quem for programar precisa saber o que fazer amanhã. O que acontece com o horário quando a pessoa toca em voltar?",
      },
      {
        name: "Há uma dúvida em aberto",
        must: ["^[\\W\\d]{0,6}n[ãa]o sabemos[\\s*]*:.*\\p{L}.{14,}"],
        fix: "Cinco pessoas não respondem tudo. O que você verificaria na próxima rodada?",
      },
      {
        name: "Sem porcentagem e sem nome de participante",
        must: [],
        mustNot: ["\\d\\s*%", "por cento", "\\b(dalva|arnaldo|rute|c[íi]cero|ivone)\\b"],
        fix: "Quatro de cinco é uma contagem honesta. Porcentagem promete uma precisão que cinco pessoas não dão, e os nomes ficam no seu caderno até serem apagados.",
      },
    ],
    model:
      "Fez: 4 de 5 tocaram em voltar para conferir o dia e perderam o horário escolhido, sem aviso; 2 delas acharam que tinham perdido a vaga.\nDisse: todas acharam a tela fácil.\nSeveridade: 4, porque atingiu quase todas, faz a pessoa duvidar da consulta e se repete a cada volta.\nMuda: voltar mantém o dia e a hora escolhidos, e a tela mostra que a consulta de terça continua marcada até confirmar.\nNão sabemos: se quem fecha o navegador no meio espera achar a escolha guardada no dia seguinte.",
    hints: [
      "Comece por `Fez:`, só com o que uma câmera teria visto.",
      "Em `Muda:`, descreva o que a tela passa a fazer. Um verbo como manter, guardar ou avisar ajuda.",
      "Em `Não sabemos:`, escreva a pergunta do próximo teste, por exemplo sobre quem abandona no meio.",
    ],
    explain:
      "Compare com o modelo: ele cabe em cinco linhas e decide alguma coisa. O elogio ficou registrado e não mandou em nada, porque quatro pessoas perderam o que tinham escolhido. A correção automática confere a forma do seu achado. Se a mudança resolve mesmo, só a próxima rodada diz.",
  },
  recap: [
    "Escreva a tarefa em uma frase e pergunte sobre o que já aconteceu.",
    "Desenhe o caminho com os desvios, conte decisões e use os nomes de quem usa.",
    "Cada tela tem uns nove estados, cada um com o que mostra e a próxima ação.",
    "0,1 segundo, 1 segundo e 10 segundos: a espera decide o que mostrar.",
    "Avalie sozinho com as heurísticas, depois teste com umas cinco pessoas, em silêncio e com cuidado.",
    "Separe o que a pessoa fez do que ela disse, decida o que muda e registre o que não sabe.",
  ],
};
