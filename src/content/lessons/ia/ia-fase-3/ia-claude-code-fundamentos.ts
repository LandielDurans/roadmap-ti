import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-claude-code-fundamentos",
  opening:
    "A Marta cuida do site de um cineclube. Ela abriu o Claude Code, digitou `arruma a agenda` e foi buscar café. Na volta, a agenda estava certa, a cor do título tinha mudado, uma planilha de sessões tinha sumido e a mensagem dizia `Pronto!`. O Claude fez o que entendeu. Faltou ela dizer o que era pronto, até onde ele podia ir e como provar.",
  goal: "Você vai apontar em que etapa uma tarefa falhou, escrever um pedido que volta com prova, escolher o modo de permissão, montar as regras de um projeto e desfazer só o que saiu do combinado.",
  chapters: [
    {
      id: "um-agente-na-sua-pasta",
      title: "Um agente na sua pasta",
      covers: [
        "ia-claude-code-fundamentos--instalar-e-entrar",
        "ia-claude-code-fundamentos--ciclo-de-trabalho",
      ],
      blocks: [
        {
          k: "texto",
          text: "No chat, o Claude devolve texto e você leva para onde quiser. No Claude Code, ele trabalha dentro de uma pasta do seu computador: lê os arquivos, edita e roda comandos no terminal, a janela em que se digitam comandos. Existe também em aplicativo, na web e em editores de código, com o mesmo funcionamento por baixo.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Instalar no macOS, no Linux ou no WSL",
          code: `curl -fsSL https://claude.ai/install.sh | bash
claude --version
cd cineclube
claude`,
          notes: [
            {
              from: 1,
              text: "Baixa o instalador da página oficial e executa. No PowerShell do Windows é `irm https://claude.ai/install.ps1 | iex`.",
            },
            { from: 2, text: "Numa janela nova: se aparecer um número de versão, instalou." },
            {
              from: 3,
              to: 4,
              text: "Entre na pasta do projeto antes de abrir. É nela que ele vai trabalhar. No primeiro uso, ele pede login: assinatura compatível, conta do Console ou provedor de nuvem aceito.",
            },
          ],
        },
        {
          k: "texto",
          text: "A partir do seu pedido, ele repete três etapas: reunir contexto (buscar e ler arquivos), agir (editar, rodar comando) e verificar (rodar o teste, abrir a saída). Se a verificação falha, volta à primeira. `Esc` interrompe no meio, e o que já foi feito fica nos arquivos. Use sem cerimônia: se ele abriu a pasta errada ou começou a mexer onde não devia, pare e diga o que viu. Corrigir o rumo cedo sai mais barato que ler um resultado inteiro que não serve.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O Claude Code não roda nesta página",
          text: "Aqui você treina o que está em volta dele: pedido, regra, conferência e volta. Tela e atalho mudam rápido, então confira os detalhes em `code.claude.com/docs` e na própria sessão, com `/help`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-etapa-que-faltou",
            kind: "achar-linha",
            level: "aquecimento",
            title: "A etapa que faltou",
            prompt:
              "Este é o resumo da sessão da Marta. Uma das linhas afirma algo que nenhuma etapa do ciclo sustentou. Marque essa linha.",
            lang: "texto",
            code: `Marta: a sessão de sábado, 6 de março, aparece na sexta. Corrija.
Claude leu agenda.html e datas.js
Claude achou a conta do dia em datas.js
Claude editou datas.js
Claude: a data já aparece certa em todas as sessões
Marta: obrigada, vou publicar`,
            lines: [5],
            hints: [
              "Separe as linhas por etapa: quais são ler, qual é agir?",
              "Procure a verificação. Alguém rodou um teste ou abriu a agenda depois da edição?",
            ],
            explain:
              "Ele leu e editou, e parou aí. `Já aparece certa` é uma previsão com cara de resultado, porque nada foi executado depois da edição. A etapa que falhou é a verificação, e a resposta a ela é curta: `rode o teste e mostre a saída`.",
          },
        },
      ],
    },
    {
      id: "perguntar-antes-de-mudar",
      title: "Perguntar antes de mudar",
      covers: ["ia-claude-code-fundamentos--explorar-planejar-codar"],
      blocks: [
        {
          k: "texto",
          text: "Quando você não sabe onde mexer, mandar corrigir de saída é apostar que ele adivinhou o problema certo. Em mudança grande, divida a conversa em quatro momentos e só avance quando o anterior fizer sentido para você.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Explorar: `como a agenda decide o dia de cada sessão? não mude nada`.",
            "Planejar: `liste os arquivos que mudaria e em que ordem`. Você lê, corta e corrige.",
            "Codar: `faça o que está no plano, com um teste`. Se aparecer algo fora do plano, ele para e conta.",
            "Registrar: um commit, que é um ponto salvo no Git, o histórico de versões do projeto.",
          ],
        },
        {
          k: "texto",
          text: "Leia o plano procurando o que você não pediu: um arquivo que não tem relação com o assunto, uma biblioteca nova, uma etapa vaga como `ajustes gerais`. É muito mais fácil riscar uma linha do plano que desfazer dez arquivos.",
        },
        {
          k: "texto",
          text: "O plano custa tempo, e às vezes não vale. Se você já sabe descrever numa frase a mudança inteira, como trocar um texto do rodapé, peça direto. Planeje quando a mudança passa por vários arquivos, quando o terreno é desconhecido ou quando há mais de um caminho razoável.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-pede-plano",
            kind: "quiz",
            level: "pratica",
            title: "Qual pede um plano",
            prompt:
              "A Marta tem quatro pedidos para hoje. Em qual deles vale pedir um plano antes?",
            options: [
              {
                text: "Trocar `Entrada franca` por `Entrada gratuita` no rodapé, que fica num arquivo só",
                correct: false,
                feedback: "Uma frase descreve a mudança inteira. O plano seria mais longo que ela.",
              },
              {
                text: "Guardar as sessões num banco de dados em vez da planilha que três páginas leem",
                correct: true,
                feedback:
                  "Mexe em três páginas, tem mais de um desenho possível e erra caro. Leia o plano antes.",
              },
              {
                text: "Explicar o que faz a função que ordena as sessões, sem mudar nenhum arquivo do site",
                correct: false,
                feedback: "Isto já é explorar. Não há mudança para planejar.",
              },
              {
                text: "Aumentar de 14 para 16 o tamanho da letra da agenda, na linha que ela já encontrou",
                correct: false,
                feedback: "Lugar e valor já estão decididos. Peça direto e olhe o resultado.",
              },
            ],
            hints: [
              "Tente descrever cada mudança numa frase, com arquivo e tudo. Em qual você trava?",
            ],
            explain:
              "O tamanho do pedido engana. O que pede plano é decisão em aberto: onde guardar, quem lê, em que ordem trocar. Se ele errar numa escolha dessas, você só descobre depois de três páginas mudadas.",
          },
        },
      ],
    },
    {
      id: "um-pedido-que-volta-com-prova",
      title: "Um pedido que volta com prova",
      covers: ["ia-claude-code-fundamentos--pedido-com-prova"],
      blocks: [
        {
          k: "texto",
          text: "`Arruma a agenda` deixa quatro decisões para o Claude: o que está errado, onde olhar, o que não tocar e quando parar. Escreva as quatro. A última muda mais o resultado, porque um agente que consegue conferir o próprio trabalho corrige os erros dele antes de falar com você.",
        },
        {
          k: "comparacao",
          left: {
            title: "Deixa adivinhar",
            verdict: "evite",
            text: "`conserte o login`. Pode virar mudança de tela, de senha ou de sessão, e volta com `feito`.",
          },
          right: {
            title: "Diz o que é pronto",
            verdict: "prefira",
            text: "`quem fica parado 30 minutos vê erro 500 ao voltar; olhe src/auth; escreva um teste que reproduza a falha, corrija a causa e mostre o comando e a saída do teste`.",
          },
        },
        {
          k: "texto",
          text: "Repare na ordem do segundo: primeiro um teste que falha, depois a correção. Se o teste já passasse antes, ele não estaria medindo o defeito. E pedir `o comando e a saída` troca a palavra dele por algo que você lê. Projeto sem teste também tem prova: o endereço da página com a captura de tela, ou o antes e o depois de uma conta que você sabe fazer à mão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-da-inscricao",
            kind: "texto",
            level: "pratica",
            title: "O pedido da inscrição",
            prompt:
              "A Marta ditou isto: `o José não consegue se inscrever, e a Conceição também não; aparece nome inválido. O João Pedro do suporte acha que é acento. A inscrição mora em src/inscricao. A página de pagamento está em revisão com o banco, ninguém pode encostar nela.`\nEscreva o pedido ao Claude Code, em até 700 caracteres, com:\n- o que acontece hoje e com quem;\n- onde olhar;\n- o que não pode ser tocado;\n- como ele prova que terminou, com a saída à mostra.",
            starter: "arruma o formulário de inscrição",
            rules: [
              {
                name: "diz o que acontece e com quem",
                must: [
                  "(acent|jos[ée]|concei[çc][ãa]o|til\\b|cedilha)",
                  "(inv[áa]lid|erro|recus|rejeit|falha|n[ãa]o (consegue|aceita|passa|deixa|funciona)|barra|bloque)",
                ],
                fix: "Descreva o sintoma: que nomes são recusados e o que aparece na tela.",
              },
              {
                name: "aponta o lugar",
                must: ["src/inscri[çc][ãa]o"],
                fix: "Dê o caminho da pasta. Ele acharia sozinho, gastando leitura à toa.",
              },
              {
                name: "protege a página de pagamento",
                must: [
                  "(n[ãa]o|sem|nada|nem|nenhum|nunca|jamais|proibid|preserv|mant|evit|fora|intocad|exceto|menos|deixe|s[óo]|somente|apenas)[^.;\\n]{0,80}pagamento|pagamento[^.;\\n]{0,80}(n[ãa]o|sem|nada|nem|nenhum|nunca|jamais|proibid|fora|intocad|como est[áa]|quiet|igual)",
                ],
                fix: "Escreva o limite com todas as letras: o que não deve ser tocado.",
              },
              {
                name: "pede prova com a saída à mostra",
                must: [
                  "\\b(test\\w*|comando\\w*|execut\\w*|rod\\w+|preencha|digite|captura\\w*|print\\w*|screenshot\\w*)",
                  "(mostr|sa[íi]da|col[ea]|resultado|evid[êe]ncia|traga|envi|mand|devolv|apresent|exib|captura|print|screenshot|imprim|anex)",
                ],
                fix: "Peça algo que ele rode e o que ele deve mostrar no fim: um teste e a saída, por exemplo.",
              },
              {
                name: "cabe em 700 caracteres",
                minChars: 60,
                maxChars: 700,
                fix: "Corte o que não muda o trabalho dele, como quem levantou a suspeita.",
              },
            ],
            model: `Quem tem acento ou cedilha no nome, como José e Conceição, não consegue se inscrever: o formulário responde "nome inválido".
Olhe src/inscricao e ache onde o nome é validado.
Não altere a página de pagamento.
Escreva um teste com esses dois nomes, mostre que ele falha hoje, corrija a causa e mostre o comando e a saída com o teste passando.`,
            hints: [
              "Comece pelo que a pessoa vê na tela, sem dizer qual é a causa.",
              "Para a prova, pense no que você faria para conferir: digitar José e ver o que acontece. Peça isso como teste.",
            ],
            explain:
              "O corretor confere se as quatro partes estão lá; o julgamento é seu. O acento era palpite do João Pedro. Dizer `o suporte suspeita do acento` ajuda, e afirmar como causa fecha portas. O teste com os dois nomes resolve a dúvida: se falhar hoje e passar depois, o palpite estava certo.",
          },
        },
      ],
    },
    {
      id: "mostrar-em-vez-de-descrever",
      title: "Mostrar em vez de descrever",
      covers: ["ia-claude-code-fundamentos--entradas-ricas"],
      blocks: [
        {
          k: "texto",
          text: "Muita coisa se perde quando você conta um erro com as suas palavras. O Claude Code recebe o original de quatro jeitos, e cada um serve a uma situação.",
        },
        {
          k: "tabela",
          caption: "Quatro entradas",
          head: ["Entrada", "Como fica", "Quando usar"],
          rows: [
            ["Arquivo", "`@src/agenda/datas.js`", "Você sabe onde está e quer poupar a busca"],
            [
              "Imagem",
              "colar com `Ctrl+V`; no Windows e no WSL, `Alt+V`",
              "O defeito se vê: botão torto, texto cortado",
            ],
            [
              "Pipe, a barra `|`",
              '`cat erro.log | claude -p "explique a causa"`',
              "O que interessa é a saída de um comando",
            ],
            [
              "Modelo da casa",
              "`siga o padrão de @src/agenda/cartao.js`",
              "Já existe um igual, bem feito",
            ],
          ],
        },
        {
          k: "texto",
          text: "No pipe, o que o primeiro comando escreveria na tela entra no segundo. O `-p` responde uma vez e sai, sem abrir conversa. Dentro de uma sessão, começar a linha com `!`, como em `! npm test`, roda o comando na hora, e a saída entra na conversa. Antes de mandar um registro inteiro, olhe o que há nele: senha, chave de acesso e dado de sócio aparecem em log, e tudo o que você envia entra no contexto. Corte primeiro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-entrada-certa",
            kind: "associar",
            level: "aquecimento",
            title: "A entrada certa",
            prompt: "Ligue cada situação da Marta à entrada que leva o original até o Claude.",
            pairs: [
              {
                left: "No celular, o cartaz cobre o horário da sessão",
                right: "Uma captura de tela colada no pedido",
              },
              {
                left: "O servidor escreveu duzentas linhas antes de cair",
                right: "O texto filtrado e enviado por `|` para `claude -p`",
              },
              {
                left: "A página de cursos deve ficar igual à de filmes, que já funciona",
                right: "`siga o padrão de @` mais o caminho de quem serve de exemplo",
              },
              {
                left: "A conta errada está numa função que ela já localizou",
                right: "`@` com o caminho, seguido do sintoma",
              },
            ],
            hints: [
              "Em duas situações entra um caminho com `@`. Numa delas o arquivo é o defeito; na outra, é o exemplo.",
              "Pergunte o que se perderia ao contar cada caso por escrito: posição na tela, linhas exatas, estilo.",
            ],
            explain:
              "O par que mais se confunde é o dos dois `@`. Num deles, o arquivo é o lugar do conserto. No outro, ele não deve mudar: está ali como modelo, e convém dizer isso no pedido.",
          },
        },
      ],
    },
    {
      id: "quanto-ele-pergunta",
      title: "Quanto ele pergunta",
      covers: ["ia-claude-code-fundamentos--modos-de-permissao"],
      blocks: [
        {
          k: "texto",
          text: "O modo de permissão diz o que acontece quando uma ação não tem regra própria. O nome aparece na barra de status, embaixo do campo de digitação, e `Shift+Tab` alterna entre os mais comuns.",
        },
        {
          k: "tabela",
          caption: "Os seis modos",
          head: ["Modo", "O que ele faz", "Onde cabe"],
          rows: [
            [
              "`default` (manual)",
              "Lê à vontade e pergunta antes de editar ou rodar",
              "Projeto novo, assunto delicado",
            ],
            [
              "`acceptEdits`",
              "Aceita edições e comandos de arquivo na pasta, inclusive `rm`, que apaga",
              "Há um commit salvo, e você vai ler o diff, a lista do que mudou",
            ],
            [
              "`plan`",
              "Pesquisa e propõe, sem começar a mudança",
              "Mudança grande ou terreno desconhecido",
            ],
            [
              "`auto`",
              "Um classificador, outro modelo, avalia as ações no seu lugar",
              "Rotina num projeto com testes e Git",
            ],
            [
              "`dontAsk`",
              "Nega tudo o que faria uma pergunta",
              "Script, com a lista liberada pronta",
            ],
            [
              "`bypassPermissions`",
              "Pula quase todas as conferências",
              "Só máquina isolada e descartável",
            ],
          ],
        },
        {
          k: "texto",
          text: "A partir da versão 2.1.283, a sessão nova no terminal costuma abrir em `auto`. Foi assim que a cor mudou enquanto a Marta buscava café. O classificador reduz o risco e erra às vezes; ele não sabe que a agenda inteira sai daquela planilha. Olhe a barra antes do primeiro pedido. Para fixar outro início, use `defaultMode`, dentro de `permissions`, no arquivo de configuração.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Sem confirmação, só em ambiente isolado",
          text: "Em `bypassPermissions`, uma instrução escondida num arquivo ou numa página que ele leia pode virar comando na hora. Reserve para um contêiner ou máquina virtual, de preferência sem internet, sem senhas e sem nada que faça falta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-modo-da-hora",
            kind: "quiz",
            level: "pratica",
            title: "O modo da hora",
            prompt:
              "A Marta herdou o código da bilheteria. Ela não conhece o projeto, não há testes e o sistema está vendendo. Quer entender como o desconto é calculado e receber uma proposta. Como abrir a sessão?",
            options: [
              {
                text: "`auto`, porque o classificador barra o que for perigoso para as vendas",
                correct: false,
                feedback:
                  "Ele avalia o tipo de ação. Não tem como saber que a regra de desconto ficou errada.",
              },
              {
                text: "`plan`, porque hoje ela quer leitura e proposta, sem mudança nenhuma",
                correct: true,
                feedback: "O modo combina com o objetivo do dia. Mudar é decisão da próxima etapa.",
              },
              {
                text: "`acceptEdits`, porque depois ela pode ler o diff e desfazer o que não gostar",
                correct: false,
                feedback:
                  "Ela ainda não entende o código. O diff não diria se o desconto está certo.",
              },
              {
                text: "`dontAsk`, porque assim nenhuma pergunta interrompe a leitura do código",
                correct: false,
                feedback:
                  "É para script com lista pronta. Numa conversa, ele negaria sem ela decidir.",
              },
            ],
            hints: ["Ignore o que cada modo barra. O que ela quer ter na mão no fim do dia?"],
            explain:
              "Escolha o modo pelo que você consegue conferir. Sem testes e sem conhecer o código, ela não teria como julgar uma edição. Em `plan`, um comando de terminal ainda pode alterar arquivo, então a leitura do que ele pretende rodar continua valendo.",
          },
        },
      ],
    },
    {
      id: "regras-que-valem-sempre",
      title: "Regras que valem sempre",
      covers: ["ia-claude-code-fundamentos--regras-allow-ask-deny"],
      blocks: [
        {
          k: "texto",
          text: "O modo cobre o que ninguém previu. Para o que você já sabe, escreva regras em `.claude/settings.json`, na pasta do projeto. São três listas, lidas sempre na mesma ordem: `deny` nega, `ask` pergunta, `allow` libera. A primeira que casar decide, mesmo que outra seja mais específica.",
        },
        {
          k: "codigo",
          lang: "json",
          title: ".claude/settings.json",
          code: `{
  "permissions": {
    "allow": ["Bash(npm run lint)", "Bash(git log *)"],
    "ask": ["Bash(git commit *)"],
    "deny": ["Read(./chaves/**)", "Edit(./contratos/**)"]
  }
}`,
          notes: [
            {
              from: 3,
              text: "Sem `*`, só o comando exato. Com ` *` no fim, o comando com ou sem complemento.",
            },
            {
              from: 4,
              text: "Pergunta até no modo `auto`.",
            },
            {
              from: 5,
              text: "`/**` pega a pasta inteira. `Read` negado barra leitura e edição; `Edit` negado deixa ler. `Write(caminho)` não casa com nada: use `Edit`.",
            },
          ],
        },
        {
          k: "texto",
          text: "Cuidado com o alcance do `*`. `Bash(git *)` em `allow` libera também o que apaga histórico. No pedido de confirmação há uma opção de não perguntar de novo. Para comando, ela grava uma regra em `.claude/settings.local.json`, só sua; para edição de arquivo, vale até o fim da sessão. De tempos em tempos abra `/permissions`, que lista todas, e apague as que você aceitou com pressa. Em comando composto, como `npm test && git push`, cada parte é julgada: se uma pede confirmação, o conjunto pede.",
        },
        {
          k: "texto",
          text: "A regra compara texto. `Read(.env)` negado barra a leitura e `cat .env` em qualquer modo, mas um script que abra o arquivo por dentro passa. Quem limita isso no nível do sistema é o sandbox, um cercado em volta dos comandos, que você liga com `/sandbox` e que leva em conta os caminhos negados. Ele também tem frestas, então a melhor proteção é não deixar senha de produção na máquina em que o agente trabalha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-decide-aqui",
            kind: "prever",
            level: "pratica",
            title: "Quem decide aqui",
            prompt:
              "Para cada comando da lista, escreva o que as regras fazem. Uma palavra por linha, na ordem:\n- `roda`, se está liberado;\n- `pergunta`, se pede confirmação;\n- `nega`, se está proibido;\n- `modo`, se nenhuma regra casa e quem decide é o modo.",
            lang: "texto",
            code: `allow: Bash(npm test)   Bash(git *)
ask:   Bash(git push *)
deny:  Read(.env)

A) git status
B) npm test
C) git push origin main
D) npm test -- agenda
E) cat .env
F) npm test && git push`,
            accept: [
              "roda\nroda\npergunta\nmodo\nnega\npergunta",
              "A) roda\nB) roda\nC) pergunta\nD) modo\nE) nega\nF) pergunta",
              "a) roda\nb) roda\nc) pergunta\nd) modo\ne) nega\nf) pergunta",
              "A: roda\nB: roda\nC: pergunta\nD: modo\nE: nega\nF: pergunta",
              "A) Roda\nB) Roda\nC) Pergunta\nD) Modo\nE) Nega\nF) Pergunta",
              "a: roda\nb: roda\nc: pergunta\nd: modo\ne: nega\nf: pergunta",
              "Roda\nroda\npergunta\nmodo\nnega\npergunta",
              "Roda\nRoda\nPergunta\nModo\nNega\nPergunta",
            ],
            hints: [
              "Leia sempre de baixo para cima neste quadro: primeiro `deny`, depois `ask`, por último `allow`.",
              "`Bash(npm test)` não tem `*`. O que isso diz do comando D?",
              "No F, julgue as duas partes separadas e fique com a mais restrita.",
            ],
            explain:
              "O C casa com `git *` e com `git push *`, e `ask` vem antes de `allow`. O D tem complemento, e a regra sem `*` só aceita o comando exato. No F, metade está liberada e metade pergunta, então o conjunto pergunta.",
          },
        },
      ],
    },
    {
      id: "voltar-so-o-que-saiu",
      title: "Voltar só o que saiu do combinado",
      covers: ["ia-claude-code-fundamentos--desfazer"],
      blocks: [
        {
          k: "texto",
          text: "Cada pedido seu cria um ponto de retorno. `/rewind`, ou `Esc` duas vezes com o campo vazio, abre a lista: dá para voltar o código, a conversa ou os dois. É ótimo para o erro de agora há pouco. Dois cuidados: se você editou o mesmo arquivo à mão depois daquele ponto, a sua mudança pode ir junto; e nem tudo volta.",
        },
        {
          k: "tabela",
          caption: "O que o `/rewind` alcança",
          head: ["Mudança", "Volta?"],
          rows: [
            ["Edição feita pelas ferramentas de arquivo do Claude", "Sim"],
            ["Arquivo que só um comando mudou ou apagou, como `rm`", "Não"],
            ["Edição de um subagente, o ajudante com conversa própria", "Em geral, não"],
            ["E-mail enviado, site publicado, linha apagada no banco", "Não"],
          ],
        },
        {
          k: "texto",
          text: "Por isso, antes de tarefa grande, salve um commit. Com ele você compara tudo o que mudou, venha de onde vier, e recupera um arquivo de cada vez. Quem ainda não usa Git pode copiar a pasta, como a Marta fez. O Git não roda neste simulador, então a pasta `antes` faz o papel do commit: é a cópia do site tirada antes do pedido da Marta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "so-o-que-ela-nao-pediu",
            kind: "terminal",
            level: "pratica",
            title: "Só o que ela não pediu",
            prompt:
              "O pedido era corrigir a data, em `site/datas.js`. Compare `antes` com `site` e deixe a pasta `site` assim:\n- a correção de `datas.js` continua lá;\n- o que mudou fora do pedido volta a ser como em `antes`;\n- o que sumiu reaparece.\n`diff -rq antes site` lista os arquivos diferentes; `diff antes/X site/X` mostra as linhas; `cp origem destino` copia.",
            setup: {
              cwd: "/home/ana",
              files: {
                "/home/ana/antes/datas.js":
                  "export function dia(texto) {\n  return new Date(texto);\n}\n",
                "/home/ana/antes/agenda.html": '<h1>Agenda</h1>\n<ul id="sessoes"></ul>\n',
                "/home/ana/antes/estilo.css": "h1 { color: darkred; }\nli { margin: 8px; }\n",
                "/home/ana/antes/dados/filmes.csv": "Central do Brasil;1998\nBacurau;2019\n",
                "/home/ana/antes/dados/sessoes.csv":
                  "2027-03-06;19:00;Central do Brasil\n2027-03-13;19:00;Bacurau\n",
                "/home/ana/site/datas.js":
                  'export function dia(texto) {\n  return new Date(texto + "T12:00");\n}\n',
                "/home/ana/site/agenda.html": '<h1>Agenda</h1>\n<ul id="sessoes"></ul>\n',
                "/home/ana/site/estilo.css": "h1 { color: navy; }\nli { margin: 8px; }\n",
                "/home/ana/site/dados/filmes.csv": "Central do Brasil;1998\nBacurau;2019\n",
              },
            },
            goals: [
              {
                name: "a correção da data continua em `site/datas.js`",
                hint: "Copiar a pasta inteira desfaz também o que ela pediu. Copie arquivo por arquivo.",
                check: "grep -q 'T12:00' /home/ana/site/datas.js",
              },
              {
                name: "o que mudou sem ela pedir voltou ao que era",
                hint: "Rode `diff -rq antes site`. Tirando `datas.js`, que arquivo ainda difere?",
                check:
                  "cmp -s /home/ana/antes/estilo.css /home/ana/site/estilo.css && grep -q darkred /home/ana/site/estilo.css",
              },
              {
                name: "o arquivo que sumiu está de volta, igual",
                hint: "`Only in antes/dados` quer dizer que só existe na cópia. Copie para `site/dados`.",
                check:
                  "cmp -s /home/ana/antes/dados/sessoes.csv /home/ana/site/dados/sessoes.csv && grep -q Bacurau /home/ana/site/dados/sessoes.csv",
              },
            ],
            solution: [
              "diff -rq antes site",
              "cp antes/estilo.css site/estilo.css",
              "cp antes/dados/sessoes.csv site/dados/",
              "diff -rq antes site",
            ],
            hints: [
              "`diff -rq antes site` mostra três diferenças. Uma delas é a correção pedida.",
              "`Only in antes/dados: sessoes.csv` é um arquivo que existe na cópia e falta no site.",
              "A forma é `cp antes/ARQUIVO site/ARQUIVO`, uma vez para cada um que deve voltar.",
            ],
            explain:
              "A cor teria voltado com `/rewind`. A planilha, apagada por um comando, não. Com Git, o mesmo trabalho é `git diff` para ver e `git restore estilo.css` para voltar um arquivo só. Rode a comparação de novo no fim: sobrar apenas `datas.js` é a prova de que a entrega ficou do tamanho do pedido.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "fora-do-alcance",
            kind: "quiz",
            level: "pratica",
            title: "Fora do alcance",
            prompt:
              "Numa sessão, cinco coisas aconteceram. Quais delas o `/rewind` não traz de volta? Marque todas.",
            options: [
              {
                text: "O Claude trocou o título em `agenda.html` com a ferramenta de edição",
                correct: false,
                feedback:
                  "É o caso que ele cobre: edição de arquivo feita pela ferramenta do Claude.",
              },
              {
                text: "Um comando `rm` apagou a pasta `cartazes`, que ninguém tinha editado",
                correct: true,
                feedback: "Só um comando mexeu ali. Sem commit ou cópia, não há de onde trazer.",
              },
              {
                text: "O aviso de sessão extra saiu por e-mail para os sócios",
                correct: true,
                feedback: "O que saiu da máquina não volta com nenhum desfazer.",
              },
              {
                text: "O Claude criou `src/cartao.js` com a ferramenta de escrita",
                correct: false,
                feedback: "Criação pela ferramenta de arquivo também entra no ponto de retorno.",
              },
              {
                text: "Um script limpou a tabela de reservas no banco",
                correct: true,
                feedback: "Banco não é arquivo da sessão. Quem salva aqui é a cópia de segurança.",
              },
            ],
            hints: [
              "Pergunte quem fez cada mudança e onde ela mora: num arquivo do projeto ou fora?",
            ],
            explain:
              "O `/rewind` acompanha o que as ferramentas de arquivo do Claude fizeram. Para os outros três, a proteção vem antes: commit, cópia de segurança e uma regra `ask` no comando que envia ou apaga.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "as-regras-do-cineclube",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "As regras do cineclube",
    prompt:
      "Alguém escreveu as regras do projeto, e o programa mostra o que elas fazem. Edite só o texto JSON entre as aspas triplas, até que:\n- `npm test` e `npm run build` rodem sem perguntar;\n- `npm install`, com qualquer pacote, não esteja liberado;\n- `git push`, com ou sem complemento, peça confirmação;\n- `.env` e tudo o que está em `segredos/` não possam ser lidos;\n- `dados/socios.csv` possa ser lido, mas não editado;\n- o que está fora de `dados/`, como `src/agenda.js`, continue editável.\n`modo` na saída quer dizer que nenhuma regra casou.",
    setup: `import json
import re


def _listas(texto):
    try:
        dados = json.loads(texto)
    except json.JSONDecodeError as e:
        return None, f"JSON inválido perto da linha {e.lineno}: confira vírgulas, aspas e colchetes"
    regras = dados.get("permissions") if isinstance(dados, dict) else None
    if not isinstance(regras, dict):
        return None, "faltou o bloco permissions"
    saida = {}
    for nome in ("deny", "ask", "allow"):
        lista = regras.get(nome, [])
        if not isinstance(lista, list):
            return None, f"{nome} precisa ser uma lista, entre colchetes"
        saida[nome] = [str(r).strip() for r in lista]
    return saida, None


def _separa(regra):
    m = re.fullmatch(r"(\\w+)(?:\\((.*)\\))?", regra, re.S)
    if not m:
        return None, None
    alvo = m[2]
    return m[1], None if alvo in (None, "", "*") else alvo


def _casa_comando(regra, comando):
    ferramenta, alvo = _separa(regra)
    if ferramenta != "Bash":
        return False
    if alvo is None:
        return True
    if alvo.endswith(":*"):
        alvo = alvo[:-2] + " *"
    if alvo.endswith(" *") and alvo.count("*") == 1:
        return re.fullmatch(re.escape(alvo[:-2]) + r"(?: .*)?", comando, re.S) is not None
    return re.fullmatch(".*".join(re.escape(p) for p in alvo.split("*")), comando, re.S) is not None


def _casa_caminho(alvo, caminho, lista):
    if alvo is None:
        return True
    if alvo.startswith(("//", "~")):
        return False
    p = alvo[2:] if alvo.startswith("./") else alvo
    solta = "/" not in p.rstrip("/")
    if lista != "allow" and re.fullmatch(r"[^/*]+/\\*\\*", p):
        solta = True
    p = p.strip("/")
    exp, i = "", 0
    while i < len(p):
        if p.startswith("**/", i):
            exp, i = exp + "(?:.*/)?", i + 3
        elif p.startswith("**", i):
            exp, i = exp + ".*", i + 2
        elif p[i] == "*":
            exp, i = exp + "[^/]*", i + 1
        elif p[i] == "?":
            exp, i = exp + "[^/]", i + 1
        else:
            exp, i = exp + re.escape(p[i]), i + 1
    return re.fullmatch(("(?:.*/)?" if solta else "") + exp + "(?:/.*)?", caminho) is not None


def _casa_arquivo(regra, acao, caminho, lista):
    ferramenta, alvo = _separa(regra)
    if ferramenta == acao:
        return _casa_caminho(alvo, caminho, lista)
    if acao == "Edit" and ferramenta == "Read" and lista == "deny":
        return _casa_caminho(alvo, caminho, lista)
    return False


RESPOSTA = {"deny": "nega", "ask": "pergunta", "allow": "roda"}


def _uma(listas, casa):
    for nome in ("deny", "ask", "allow"):
        if any(casa(r, nome) for r in listas[nome]):
            return RESPOSTA[nome]
    return "modo"


def comando(texto, linha):
    """O que as regras fazem com um comando do terminal."""
    listas, erro = _listas(texto)
    if erro:
        return erro
    partes = [p.strip() for p in re.split(r"&&|\\|\\||[;|&\\n]", linha) if p.strip()]
    todas = [_uma(listas, lambda r, _n, p=p: _casa_comando(r, p)) for p in partes]
    for pior in ("nega", "pergunta", "modo"):
        if pior in todas:
            return pior
    return "roda"


def arquivo(texto, acao, caminho):
    """O que as regras fazem com Read ou Edit num arquivo."""
    listas, erro = _listas(texto)
    if erro:
        return erro
    return _uma(listas, lambda r, n: _casa_arquivo(r, acao, caminho, n))


def mostrar(texto):
    _, erro = _listas(texto)
    if erro:
        print(erro)
        return
    for c in ("npm test", "npm run build", "npm install pacote", "git push", "git push origin main"):
        print(f"{comando(texto, c):9}{c}")
    for a, c in (("Read", ".env"), ("Read", "segredos/banco.txt"), ("Read", "dados/socios.csv"), ("Edit", "dados/socios.csv")):
        print(f"{arquivo(texto, a, c):9}{'ler' if a == 'Read' else 'editar'} {c}")
`,
    starter: `configuracao = """
{
  "permissions": {
    "allow": ["Bash(npm *)"],
    "ask": ["Bash(git push)"],
    "deny": ["Read(.env)", "Write(dados/socios.csv)"]
  }
}
"""

mostrar(configuracao)
`,
    solution: `configuracao = """
{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(npm run build)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(.env)", "Read(segredos/**)", "Edit(dados/socios.csv)"]
  }
}
"""

mostrar(configuracao)
`,
    tests: [
      {
        name: "`npm test` e `npm run build` rodam sem perguntar",
        hint: "Uma regra para cada comando, em `allow`.",
        expr: `[comando(configuracao, c) for c in ("npm test", "npm run build")]`,
        expect: "['roda', 'roda']",
      },
      {
        name: "`npm install` não está liberado",
        hint: "`Bash(npm *)` libera tudo o que começa com `npm`. Troque pelos dois comandos exatos.",
        expr: `[c for c in ("npm install", "npm install pacote", "npm install -g outro") if comando(configuracao, c) not in ("modo", "pergunta", "nega")]`,
        expect: "[]",
      },
      {
        name: "`git push` pergunta, com ou sem complemento",
        hint: "Sem `*`, a regra só casa com o comando exato. E `deny` negaria em vez de perguntar.",
        expr: `[comando(configuracao, c) for c in ("git push", "git push origin main", "git push --force")]`,
        expect: "['pergunta', 'pergunta', 'pergunta']",
      },
      {
        name: "`.env` e a pasta `segredos/` não são lidos",
        hint: "A pasta inteira se escreve com `/**` no fim, em `deny`.",
        expr: `[arquivo(configuracao, "Read", c) for c in (".env", "segredos/banco.txt", "segredos/2027/chave.txt")]`,
        expect: "['nega', 'nega', 'nega']",
      },
      {
        name: "`dados/socios.csv` não é editado",
        hint: "`Write(caminho)` não casa com nada. Que ferramenta cobre toda edição?",
        expr: `arquivo(configuracao, "Edit", "dados/socios.csv")`,
        expect: "'nega'",
      },
      {
        name: "`dados/socios.csv` e o resto do projeto podem ser lidos",
        hint: "Negar `Read` tira a leitura junto. Negue só a edição.",
        expr: `[c for c in ("dados/socios.csv", "src/agenda.js", "LEIAME.txt") if arquivo(configuracao, "Read", c) not in ("modo", "roda")]`,
        expect: "[]",
      },
      {
        name: "o resto do projeto continua editável",
        hint: "`Edit` sozinho nega toda edição. Ponha entre parênteses o caminho da planilha.",
        expr: `[c for c in ("src/agenda.js", "LEIAME.txt") if arquivo(configuracao, "Edit", c) == "nega"]`,
        expect: "[]",
      },
    ],
    hints: [
      "Rode uma vez e compare a saída com a lista. São quatro consertos: um em `allow`, um em `ask` e dois em `deny`.",
      "Sobra e falta de `*` são defeitos opostos: em `allow` ele libera demais, em `ask` a falta dele deixa `git push origin main` escapar.",
    ],
    explain:
      "Você fechou `allow` nos comandos exatos e abriu `ask` com `*`, e a lógica é essa: liberar estreito, vigiar largo. O simulador imita a ordem e os padrões descritos na documentação; no projeto de verdade, confira com `/permissions`, que lista cada regra e o arquivo de onde ela veio. Um texto como `git -C . push` ainda escapa de `Bash(git push *)`. Por isso as regras andam junto com a leitura do diff e com a proteção da branch no servidor.",
  },
  recap: [
    "Reunir contexto, agir, verificar. Quando algo dá errado, diga qual das três faltou.",
    "Pedido completo tem sintoma, lugar, limite e prova: o comando e a saída.",
    "Olhe o modo na barra de status antes do primeiro pedido, e troque conforme o que você consegue conferir.",
    "`deny`, `ask`, `allow`, nessa ordem. Libere estreito e vigie largo.",
    "`/rewind` cobre as edições do Claude em arquivos. Para comando, banco e envio, a proteção vem antes: commit, cópia e regra `ask`.",
  ],
};
