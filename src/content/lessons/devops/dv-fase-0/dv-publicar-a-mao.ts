import type { Lesson, ShellSetup } from "@/domain/lesson";

const SERVICO = {
  "/etc/systemd/system/bilhete.service": `[Unit]
Description=Venda de bilhete

[Service]
User=bilhete
ExecStart=/opt/balsa/bilhete.sh
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
`,
  "/opt/balsa/bilhete.sh": {
    mode: "0755",
    content: `#!/bin/bash
source /etc/balsa/bilhete.conf
cd "/srv/bilhete/versoes/$VERSAO" || exit 1
exec python3 -m http.server "$PORTA" --bind 127.0.0.1
`,
  },
};
const versao = (pasta: string, numero: string, saude = true): Record<string, string> => ({
  [`${pasta}/index.html`]: `bilhete ${numero}\n`,
  [`${pasta}/versao`]: `${numero}\n`,
  ...(saude ? { [`${pasta}/saude`]: "ok\n" } : {}),
});
const NO_AR = { name: "bilhete", active: true, enabled: true };
const CONTA = { name: "bilhete", uid: 991 };

const OBRA: ShellSetup = { files: versao("/home/ana/obra/1.5.0", "1.5.0") };

/** Roda quando a máquina liga: fecha os dois envios da 1.5.0. Só o da tarde bate com o SOMAS. */
const MONTAR = `#!/bin/bash
set -e
o=$(mktemp -d)
chmod 755 $o
echo 1.5.0 > $o/versao
echo ok > $o/saude
chmod 664 $o/versao $o/saude
cd /home/ana/pacotes
mkdir -p manha tarde
echo 'bilhete 1.5.0' > $o/index.html
tar -czf tarde/bilhete-1.5.0.tar.gz --owner=ana --group=ana -C $o .
echo 'bilhete 1.5.0 (rascunho)' > $o/index.html
tar -czf manha/bilhete-1.5.0.tar.gz --owner=ana --group=ana -C $o .
(cd tarde && sha256sum bilhete-1.5.0.tar.gz) > SOMAS
chown -R ana:ana manha tarde SOMAS
rm -r $o
`;
const DOIS_ENVIOS: ShellSetup = {
  users: [CONTA],
  dirs: [{ path: "/home/ana/pacotes" }],
  files: {
    ...SERVICO,
    ...versao("/srv/bilhete/versoes/1.4.0", "1.4.0"),
    "/etc/balsa/bilhete.conf": "PORTA=8080\nVERSAO=1.4.0\n",
    "/opt/entrega/montar.sh": { mode: "0755", content: MONTAR },
    "/etc/systemd/system/entrega.service": `[Unit]
Description=Recebe os pacotes

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/opt/entrega/montar.sh

[Install]
WantedBy=multi-user.target
`,
  },
  services: [NO_AR, { name: "entrega", active: true, enabled: true }],
};

/** A 1.6.0 está no ar sem o arquivo `saude`. */
const DOENTE: ShellSetup = {
  users: [CONTA],
  files: {
    ...SERVICO,
    ...versao("/srv/bilhete/versoes/1.5.0", "1.5.0"),
    ...versao("/srv/bilhete/versoes/1.6.0", "1.6.0", false),
    "/etc/balsa/bilhete.conf": "PORTA=8080\nVERSAO=1.6.0\n",
  },
  services: [NO_AR],
};

export const lesson: Lesson = {
  topicId: "dv-publicar-a-mao",
  opening:
    "Quinta à noite, o Leo copia os arquivos da versão nova por cima dos antigos e reinicia. O `bilhete` não volta. Ele procura a versão de antes para pôr no lugar e descobre que ela acabou de deixar de existir: metade da pasta é nova, metade é velha, e ninguém sabe qual metade é qual. Faltam nove horas para a primeira balsa. O que ele poderia ter feito, em dois minutos, para a volta estar pronta antes da ida?",
  goal: "No fim você fecha um pacote e confere a soma, publica uma versão sem tocar na que está no ar, confirma perguntando ao serviço e volta para a anterior quando a nova está doente.",
  chapters: [
    {
      id: "um-arquivo-so",
      title: "Um arquivo só, com uma soma",
      covers: ["dv-publicar-a-mao--montar-o-pacote", "dv-publicar-a-mao--conferir-a-soma"],
      blocks: [
        {
          k: "texto",
          text: "Copiar dez arquivos é dar dez chances de esquecer um. Pacote é um arquivo só, com tudo o que a versão precisa. Aqui os arquivos da 1.5.0 estão em `~/obra/1.5.0`: `index.html`, `versao` e `saude`, os três do `bilhete`. Quem fecha é o `tar`.",
        },
        {
          k: "terminal",
          title: "Fechar o pacote e calcular a soma",
          lines: [
            { cmd: "mkdir -p ~/pacotes" },
            { cmd: "tar -czf ~/pacotes/bilhete-1.5.0.tar.gz -C ~/obra/1.5.0 ." },
            { cmd: "cd ~/pacotes" },
            { cmd: "sha256sum bilhete-*.tar.gz > SOMAS" },
            { cmd: "sha256sum -c SOMAS" },
            { out: "bilhete-1.5.0.tar.gz: OK" },
          ],
        },
        {
          k: "lista",
          items: [
            "Em `-czf`, `c` cria, `z` comprime e `f` diz que o nome do arquivo vem a seguir.",
            "`-C ~/obra/1.5.0` manda o `tar` entrar nessa pasta antes de juntar, e o ponto final quer dizer “tudo desta pasta”.",
            "O número da versão vai no nome do pacote. Sem ele, dois pacotes viram um jogo de adivinhação.",
          ],
        },
        {
          k: "texto",
          text: "A soma, também chamada de resumo, é um texto de 64 caracteres calculado a partir do conteúdo. Mudou uma letra lá dentro, muda a soma. Quem monta o pacote grava as somas no arquivo `SOMAS`; quem instala roda `sha256sum -c SOMAS`, que calcula de novo, compara e responde `OK` ou `FAILED`. Assim se descobre uma cópia cortada no meio ou um arquivo trocado por engano, antes de o passageiro descobrir.",
        },
        {
          k: "texto",
          text: "Veja uma recusa pelo menos uma vez, para reconhecê-la com pressa. O `echo` abaixo acrescenta uma letra no fim do pacote, como faria uma cópia malfeita:",
        },
        {
          k: "terminal",
          title: "Um pacote que mudou depois da soma",
          lines: [
            { cmd: "echo x >> bilhete-1.5.0.tar.gz" },
            { cmd: "sha256sum -c SOMAS" },
            {
              out: "bilhete-1.5.0.tar.gz: FAILED\nsha256sum: WARNING: 1 computed checksum did NOT match",
            },
            { cmd: "echo $?" },
            { out: "1" },
          ],
        },
        {
          k: "texto",
          text: "O aviso diz que uma soma calculada não bateu, e o código de saída é 1. A resposta certa é uma só: parar e pedir o pacote de novo. Refazer o arquivo `SOMAS` até ele dizer `OK` também faz a mensagem sumir, e joga fora a única coisa que estava avisando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "feche-o-pacote",
            kind: "terminal",
            level: "aquecimento",
            title: "Feche o pacote da 1.5.0",
            prompt:
              "Os arquivos da versão estão em `~/obra/1.5.0`.\n- Crie a pasta `~/pacotes` e, dentro dela, o pacote `bilhete-1.5.0.tar.gz`.\n- Ao ser aberto, ele deve entregar os três arquivos direto, sem uma pasta `1.5.0` em volta.\n- Grave a soma dele em `~/pacotes/SOMAS`, de modo que `sha256sum -c SOMAS`, dentro de `~/pacotes`, responda `OK`.",
            setup: OBRA,
            goals: [
              {
                name: "o pacote entrega os três arquivos, sem pasta em volta",
                hint: "Liste com `tar -tzf`. Se os nomes vêm como `1.5.0/index.html`, faltou o `-C` com a pasta da versão e o ponto no fim.",
                check:
                  "d=$(mktemp -d) && tar -xzf /home/ana/pacotes/bilhete-1.5.0.tar.gz -C $d && cd $d && [ \"$(find . -type f | sort | tr '\\n' ' ')\" = './index.html ./saude ./versao ' ] && grep -qx 1.5.0 versao && grep -qx ok saude && grep -qx 'bilhete 1.5.0' index.html",
              },
              {
                name: "a soma do pacote confere",
                hint: "Refez o pacote depois de calcular? Então a soma também precisa ser refeita, de dentro de `~/pacotes`.",
                check:
                  "cd /home/ana/pacotes && grep -q 'bilhete-1.5.0.tar.gz$' SOMAS && sha256sum -c --status SOMAS",
              },
            ],
            solution: [
              "mkdir -p ~/pacotes",
              "tar -czf ~/pacotes/bilhete-1.5.0.tar.gz -C ~/obra/1.5.0 .",
              "cd ~/pacotes",
              "sha256sum bilhete-*.tar.gz > SOMAS",
              "sha256sum -c SOMAS",
            ],
            hints: [
              "Três passos: a pasta, o pacote com `tar -czf` e a soma com `sha256sum`.",
              "O pacote: `tar -czf ~/pacotes/bilhete-1.5.0.tar.gz -C ~/obra/1.5.0 .`, com o ponto no fim.",
              "A soma se calcula de dentro da pasta: `cd ~/pacotes` e `sha256sum bilhete-*.tar.gz > SOMAS`.",
            ],
            explain:
              "Faça o mesmo com a versão que está no ar hoje. O pacote da 1.4.0 é o que permite instalá-la de novo se alguém apagar a pasta, ou numa máquina nova montada às pressas. Sem ele, a volta depende de sorte.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-soma-conferiu",
            kind: "quiz",
            level: "pratica",
            title: "A soma conferiu",
            prompt:
              "O pacote e o arquivo `SOMAS` chegaram juntos, da mesma pasta comum. `sha256sum -c SOMAS` respondeu `OK`. O que você pode afirmar?",
            options: [
              {
                text: "O pacote foi feito por alguém da equipe, porque só ela tem as somas",
                correct: false,
                feedback:
                  "Quem trocasse o pacote naquela pasta trocaria também o `SOMAS`, e os dois combinariam. Provar quem fez pede assinatura, que aparece mais adiante.",
              },
              {
                text: "A versão funciona, já que passou pela conferência antes de instalar",
                correct: false,
                feedback:
                  "Um programa com defeito, somado depois de pronto, confere do mesmo jeito. A soma não executa nada.",
              },
              {
                text: "O arquivo que chegou é igual ao que foi somado",
                correct: true,
                feedback:
                  "É isso, e só isso. Já descarta a cópia cortada e o arquivo trocado sem querer.",
              },
              {
                text: "Nada foi esquecido dentro do pacote, porque a soma cobre todos os arquivos",
                correct: false,
                feedback:
                  "Ela cobre o que entrou. Se alguém esqueceu um arquivo antes de fechar, a soma foi feita sobre o pacote incompleto.",
              },
            ],
            hints: ["A conferência compara duas coisas. Quais?"],
            explain:
              "Uma prova pequena e barata continua valendo a pena, desde que você saiba o tamanho dela. O que falta aqui, qualidade e origem, precisa de outras: testar antes e assinar o pacote.",
          },
        },
      ],
    },
    {
      id: "olhe-antes-de-abrir",
      title: "Olhe antes de abrir",
      covers: ["dv-publicar-a-mao--olhar-antes-de-abrir"],
      blocks: [
        {
          k: "texto",
          text: "`tar -tzf` lista o que há no pacote sem tirar nada de dentro. O `t` entra no lugar do `c`. São cinco segundos de leitura, e ela responde a duas perguntas.",
        },
        {
          k: "comparacao",
          left: {
            title: "Uma pasta a mais",
            verdict: "evite",
            text: "Depois de aberto, os arquivos ficam em `versoes/1.5.0/1.5.0`. O serviço sobe, não acha nada na pasta de fora e responde 404 para tudo.",
            code: {
              lang: "texto",
              code: "1.5.0/\n1.5.0/index.html\n1.5.0/saude\n1.5.0/versao",
            },
          },
          right: {
            title: "Arquivos na raiz",
            verdict: "prefira",
            text: "Abrem direto na pasta que você escolher.",
            code: { lang: "texto", code: "./\n./index.html\n./saude\n./versao" },
          },
        },
        {
          k: "texto",
          text: "A segunda pergunta é se entrou o que não devia: arquivo de segredo, registro, rascunho, cópia de segurança. O que estiver na pasta do `bilhete` é entregue a quem pedir pelo nome, então um `.env` ali vira uma página pública. Compare a lista com a da versão anterior. Arquivo novo que ninguém sabe explicar é motivo para parar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "passageiros-clandestinos",
            kind: "achar-linha",
            lang: "texto",
            level: "aquecimento",
            title: "Passageiros clandestinos",
            prompt:
              "Esta é a lista do pacote 1.5.1, que só devia trazer os três arquivos do `bilhete` e a figura nova da página, `balsa.svg`. Marque todas as linhas do que não devia ter embarcado.",
            code: "$ tar -tzf bilhete-1.5.1.tar.gz\n./\n./.env\n./balsa.svg\n./index.html\n./index.html.bak\n./saude\n./vendas-de-ontem.log\n./versao",
            lines: [3, 6, 8],
            hints: [
              "Risque os quatro nomes esperados. A linha `./` é a própria pasta.",
              "Sobram três: um que guarda segredo, uma cópia antiga e um registro.",
            ],
            explain:
              "A cópia `.bak` parece inofensiva e conta a quem a baixar como era a página antes, comentários inclusive. O registro de vendas pode ter dado de passageiro. Refaça o pacote sem os três e calcule a soma de novo: ela só vale para o arquivo que foi somado.",
          },
        },
      ],
    },
    {
      id: "ao-lado-nunca-por-cima",
      title: "Ao lado, nunca por cima",
      covers: ["dv-publicar-a-mao--uma-pasta-por-versao", "dv-publicar-a-mao--configuracao-fora"],
      blocks: [
        {
          k: "texto",
          text: "A versão nova ganha uma pasta própria, ao lado da que está no ar. É o que o Leo não fez na quinta. Enquanto você instala, o passageiro continua atendido pela pasta de sempre, e dá para parar, conferir e até ir jantar.",
        },
        {
          k: "diagrama",
          caption: "Cada versão inteira na sua pasta. Uma linha diz qual delas vale",
          diagram: {
            type: "arvore",
            root: {
              label: "servidor",
              children: [
                { label: "/etc/balsa/bilhete.conf", hint: "PORTA e VERSAO=1.4.0", accent: true },
                {
                  label: "/srv/bilhete/versoes",
                  children: [
                    { label: "1.4.0", hint: "no ar" },
                    { label: "1.5.0", hint: "instalada, à espera" },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Instalar ao lado, de dentro de ~/pacotes",
          code: "sudo mkdir /srv/bilhete/versoes/1.5.0\nsudo tar -xzf bilhete-1.5.0.tar.gz --no-same-owner --no-same-permissions \\\n  -C /srv/bilhete/versoes/1.5.0",
          notes: [
            {
              from: 1,
              text: "Sem o `-p`, de propósito: se a pasta já existir, o `mkdir` reclama, e você descobre que alguém passou por aqui antes.",
            },
            {
              from: 2,
              text: "O `x` extrai. `--no-same-owner` deixa os arquivos com o administrador, e não com quem montou o pacote. `--no-same-permissions` tira marcas de permissão que vieram de fora. A barra no fim só continua a ordem na linha de baixo.",
            },
          ],
        },
        {
          k: "texto",
          text: "As duas opções compridas são de segurança. Como administrador, o `tar` respeita o dono e as permissões anotados no pacote. Sem a primeira, a conta que montou o pacote poderia alterar a versão que está no ar. Sem a segunda, um arquivo marcado para rodar com o poder do dono chegaria ao servidor com essa marca. O terminal simulado do site conhece só a primeira. Nos exercícios, use `--no-same-owner`; na sua máquina, as duas.",
        },
        {
          k: "texto",
          text: "Repare no que ficou fora do pacote: a porta, os limites e os endereços moram em `/etc/balsa/bilhete.conf`. Por isso o mesmo pacote serve à máquina de teste e à de verdade, e instalar uma versão não apaga ajuste nenhum. Se a versão nova precisa de uma linha nova na configuração, acrescente-a antes de trocar, e confira que a versão antiga ignora o que não conhece. Senão, a volta quebra.",
        },
        {
          k: "pense",
          question:
            "O `mkdir` respondeu `File exists`: já há uma pasta 1.5.0 no servidor. Dá para seguir e extrair por cima, já que ela não está no ar?",
          answer:
            "Melhor não. Se alguém começou ontem e parou, a pasta pode ter arquivos de um pacote diferente, e o `tar` não apaga o que não substitui. O resultado seria a mistura do Leo com outro nome. Confirme em `/versao` que ela não está mesmo no ar, descubra de quem é, e então apague e recomece vazia.",
        },
      ],
    },
    {
      id: "trocar-e-perguntar",
      title: "Trocar uma linha e perguntar",
      covers: ["dv-publicar-a-mao--trocar-o-ponteiro", "dv-publicar-a-mao--perguntar-ao-servico"],
      blocks: [
        {
          k: "texto",
          text: "Ponteiro é o único lugar que diz qual versão vale. Aqui é a linha `VERSAO=` da configuração. Anote o valor antigo, edite com `sudo nano` e rode `sudo systemctl restart bilhete`. Muitas equipes usam no lugar um link, um atalho chamado `atual` que aponta para a pasta da versão. A ideia é a mesma: a troca inteira cabe num ponto só, e a volta também.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-perguntas-na-troca",
            kind: "prever",
            lang: "bash",
            level: "pratica",
            title: "Três perguntas na troca",
            prompt:
              "O `bilhete` está no ar com a 1.4.0, e a 1.5.0 já está instalada ao lado. As duas estão boas. Escreva o que cada uma das três perguntas com `curl` responde, uma por linha.",
            code: "$ sudo nano /etc/balsa/bilhete.conf      # VERSAO=1.5.0\n$ curl -s http://127.0.0.1:8080/versao   # primeira\n$ sudo systemctl restart bilhete\n$ sleep 1\n$ curl -s http://127.0.0.1:8080/versao   # segunda\n$ sudo nano /etc/balsa/bilhete.conf      # VERSAO=1.4.0\n$ sudo systemctl start bilhete\n$ sleep 1\n$ curl -s http://127.0.0.1:8080/versao   # terceira",
            accept: ["1.4.0\n1.5.0\n1.5.0"],
            hints: [
              "O programa lê o ponteiro quando começa. Quais destas ordens fazem ele começar de novo?",
              "`start` num serviço que já está no ar faz o quê?",
            ],
            explain:
              "Duas vezes o arquivo dizia uma coisa e o serviço, outra. A última é a armadilha de quem está voltando com pressa: a pessoa edita o ponteiro, digita `start`, nada reclama, e o público continua na versão que ela queria tirar do ar.",
          },
        },
        {
          k: "texto",
          text: "Depois de reiniciar, confira perguntando: `curl -fsS http://127.0.0.1:8080/versao` precisa responder o número novo, e `/saude` precisa responder `ok`. Logo após o reinício o pedido pode ser recusado por um instante, porque o programa ainda está subindo. Espere um segundo e repita. Recusa que continua é defeito, e aí quem fala é o registro.",
        },
        {
          k: "terminal",
          title: "O arquivo já diz 1.5.0. E o serviço?",
          lines: [
            { cmd: "grep VERSAO /etc/balsa/bilhete.conf" },
            { out: "VERSAO=1.5.0" },
            { cmd: "curl -fsS http://127.0.0.1:8080/versao" },
            { out: "1.4.0" },
            { cmd: "sudo systemctl restart bilhete" },
            { cmd: "curl -fsS http://127.0.0.1:8080/versao" },
            { out: "1.5.0" },
          ],
        },
        {
          k: "tabela",
          caption: "Quatro consultas, quatro provas diferentes",
          head: ["Você consulta", "Prova que", "Não prova que"],
          rows: [
            ["`ls` na pasta das versões", "ela foi instalada", "alguém a está usando"],
            ["a linha `VERSAO=`", "será a escolhida na próxima partida", "já é a que atende"],
            [
              "`systemctl is-active bilhete`",
              "há um processo de pé",
              "ele responde, nem com qual versão",
            ],
            [
              "`/versao` e `/saude`",
              "é isto que o passageiro recebe agora",
              "tudo na página está certo",
            ],
          ],
        },
        {
          k: "texto",
          text: "Se depois do reinício a resposta continuar 1.4.0, não reinicie de novo na esperança de que passe. Verifique duas causas: você editou um arquivo que o roteiro de partida não lê, ou quem responde naquela porta não é o serviço, e sim um processo esquecido por alguém. `cat /opt/balsa/bilhete.sh` resolve a primeira dúvida, e `sudo ss -ltnp`, da aula do programa no ar, resolve a segunda.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "publicar-a-mao",
            kind: "terminal",
            level: "pratica",
            title: "Publique a 1.5.0",
            prompt:
              "O `bilhete` está no ar com a 1.4.0. A versão 1.5.0 chegou duas vezes: em `~/pacotes/manha` e em `~/pacotes/tarde`, com o mesmo nome, `bilhete-1.5.0.tar.gz`. Um dos envios é um rascunho. `~/pacotes/SOMAS` traz a soma do pacote bom; de dentro de cada pasta, confira com `sha256sum -c ../SOMAS`.\n- Instale o pacote bom em `/srv/bilhete/versoes/1.5.0`. Só o administrador pode gravar nos arquivos instalados: use `--no-same-owner`.\n- Ponha a 1.5.0 no ar.\n- Deixe a pasta da 1.4.0 e a porta como estão, prontas para a volta.",
            setup: DOIS_ENVIOS,
            goals: [
              {
                name: "o serviço responde com o conteúdo do pacote bom, e a configuração aponta para ele",
                hint: "Pergunte com `curl http://127.0.0.1:8080/versao` e `curl http://127.0.0.1:8080/`. Se ainda é a 1.4.0, falta apontar ou reiniciar. Se aparece rascunho, entrou o pacote cuja soma não confere.",
                check:
                  'sleep 2; systemctl is-active -q bilhete && [ "$(curl -fs http://127.0.0.1:8080/versao)" = 1.5.0 ] && [ "$(curl -fs http://127.0.0.1:8080/)" = "bilhete 1.5.0" ] && [ "$(curl -fs http://127.0.0.1:8080/saude)" = ok ] && grep -qx VERSAO=1.5.0 /etc/balsa/bilhete.conf',
              },
              {
                name: "a pasta 1.5.0 está completa, e só o administrador grava nela",
                hint: "`ls -l /srv/bilhete/versoes/1.5.0` mostra o dono. Se é `ana`, faltou `--no-same-owner`: `sudo chown -R root:root` naquela pasta conserta.",
                check:
                  "cd /srv/bilhete/versoes/1.5.0 && [ -s index.html ] && [ -s versao ] && [ -s saude ] && ! runuser -u ana -- test -w . && ! runuser -u ana -- test -w index.html && ! runuser -u ana -- test -w versao && ! runuser -u ana -- test -w saude",
              },
              {
                name: "a 1.4.0 e a configuração continuam prontas para a volta",
                hint: "Confira `cat /srv/bilhete/versoes/1.4.0/versao` e se a configuração tem só `PORTA=8080` e `VERSAO=`. Se gravou por cima da 1.4.0, recomece.",
                check:
                  "cd /srv/bilhete/versoes/1.4.0 && grep -qx 'bilhete 1.4.0' index.html && grep -qx 1.4.0 versao && grep -qx ok saude && grep -qx PORTA=8080 /etc/balsa/bilhete.conf && sed -i 's/^VERSAO=.*/VERSAO=1.4.0/' /etc/balsa/bilhete.conf && systemctl reset-failed bilhete; systemctl restart bilhete && sleep 1 && [ \"$(curl -fs http://127.0.0.1:8080/versao)\" = 1.4.0 ]",
              },
            ],
            solution: [
              "cd ~/pacotes/manha",
              "sha256sum -c ../SOMAS",
              "cd ../tarde",
              "sha256sum -c ../SOMAS",
              "tar -tzf bilhete-1.5.0.tar.gz",
              "sudo mkdir /srv/bilhete/versoes/1.5.0",
              "sudo tar -xzf bilhete-1.5.0.tar.gz --no-same-owner -C /srv/bilhete/versoes/1.5.0",
              "sudo sed -i 's/^VERSAO=.*/VERSAO=1.5.0/' /etc/balsa/bilhete.conf",
              "sudo systemctl restart bilhete",
              "sleep 1",
              "curl -fsS http://127.0.0.1:8080/versao",
              "curl -fsS http://127.0.0.1:8080/saude",
            ],
            hints: [
              "A ordem: conferir as somas, criar a pasta, extrair, apontar, reiniciar, perguntar.",
              "O pacote bom é o da tarde. De dentro de `~/pacotes/tarde`: `sudo mkdir /srv/bilhete/versoes/1.5.0` e `sudo tar -xzf bilhete-1.5.0.tar.gz --no-same-owner -C /srv/bilhete/versoes/1.5.0`.",
              "Troque a linha `VERSAO=` com `sudo nano /etc/balsa/bilhete.conf` e rode `sudo systemctl restart bilhete`.",
            ],
            explain:
              "O rascunho também dizia 1.5.0 em `/versao`, e só a soma o separava do pacote bom. Para conferir a última exigência, a correção voltou o ponteiro para a 1.4.0 numa cópia da sua máquina e perguntou de novo. Se a volta falhasse ali, falharia na véspera de feriado. Na solução, o `sed -i` faz a mesma troca de linha que você fez no `nano`; a próxima aula o explica.",
          },
        },
      ],
    },
    {
      id: "voltar",
      title: "Voltar é publicar a anterior",
      covers: ["dv-publicar-a-mao--voltar", "dv-publicar-a-mao--quanto-ficou-fora"],
      blocks: [
        {
          k: "texto",
          text: "Voltar são os mesmos passos com outro número: ponteiro para a anterior, `restart`, `curl`. Leva o mesmo tempo que ir, porque a pasta antiga está inteira. Decida o limite antes de publicar, por escrito: “se `/saude` não responder `ok` em dez segundos, volto”. Na hora, com gente esperando, a vontade é tentar consertar ali mesmo, no servidor, e um conserto às pressas pode virar uma segunda pane.",
        },
        {
          k: "texto",
          text: "Volta que nunca foi feita é só uma esperança. Ensaie-a com uma versão boa, num horário tranquilo: publique a 1.5.0, volte para a 1.4.0, publique de novo. São dois minutos a mais, e é nesse ensaio que aparecem a pasta apagada, a configuração que a versão antiga não entende e a senha do `sudo` que só uma pessoa sabe.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "volte-uma-versao",
            kind: "terminal",
            level: "pratica",
            title: "Volte uma versão",
            prompt:
              "A 1.6.0 acabou de entrar no ar, e a conferência falhou.\n- Pergunte ao serviço `/versao` e `/saude` e veja o que ele responde.\n- Volte para a 1.5.0, que continua instalada, e confirme.\n- Deixe a pasta da 1.6.0 como está: quem a fez vai precisar dela para achar o defeito.",
            setup: DOENTE,
            goals: [
              {
                name: "o serviço responde 1.5.0 e está saudável",
                hint: "Ponteiro e reinício. Se a versão não mudou, você usou `start` no lugar de `restart`?",
                check:
                  'sleep 2; systemctl is-active -q bilhete && [ "$(curl -fs http://127.0.0.1:8080/versao)" = 1.5.0 ] && [ "$(curl -fs http://127.0.0.1:8080/saude)" = ok ] && grep -qx PORTA=8080 /etc/balsa/bilhete.conf',
              },
              {
                name: "a pasta da 1.6.0 não foi alterada",
                hint: "Criar o arquivo que falta é consertar no servidor. Recomece e mude só o ponteiro.",
                check:
                  "cd /srv/bilhete/versoes/1.6.0 && [ \"$(find . -type f | sort | tr '\\n' ' ')\" = './index.html ./versao ' ] && grep -qx 1.6.0 versao",
              },
              {
                name: "a pasta da 1.5.0 também não",
                hint: "Voltar não copia arquivo nenhum. As duas pastas ficam como estavam.",
                check:
                  "cd /srv/bilhete/versoes/1.5.0 && grep -qx 1.5.0 versao && grep -qx 'bilhete 1.5.0' index.html && grep -qx ok saude",
              },
            ],
            solution: [
              "curl -fsS http://127.0.0.1:8080/versao",
              "curl -fsS http://127.0.0.1:8080/saude",
              "sudo sed -i 's/^VERSAO=.*/VERSAO=1.5.0/' /etc/balsa/bilhete.conf",
              "sudo systemctl restart bilhete",
              "sleep 1",
              "curl -fsS http://127.0.0.1:8080/versao",
              "curl -fsS http://127.0.0.1:8080/saude",
            ],
            hints: [
              "`/versao` responde 1.6.0 e `/saude` dá 404. O serviço está de pé e doente.",
              "`sudo nano /etc/balsa/bilhete.conf`, `VERSAO=1.5.0`, e depois `sudo systemctl restart bilhete`.",
            ],
            explain:
              "Criar um `saude` com `ok` dentro da 1.6.0 faria a conferência passar sem provar nada: o sinal existe para acusar que algo faltou no pacote, e ele acusou. O conserto é numa 1.6.1, feita com calma.",
          },
        },
        {
          k: "texto",
          text: "Nos dois sentidos há uma parada curta, porque a versão antiga sai antes de a nova entrar. Dá para medir. Numa segunda janela, deixe rodando um laço que pergunta a saúde dez vezes por segundo e escreve só o código de cada resposta:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Medir a parada, na segunda janela",
          code: "while true; do\n  curl -s -m 1 -o /dev/null -w '%{http_code} ' http://127.0.0.1:8080/saude\n  sleep 0.1\ndone",
          notes: [
            { from: 1, text: "Repete tudo até o `done`, sem parar. Ctrl+C encerra." },
            {
              from: 2,
              text: "`-m 1` desiste depois de um segundo. `-o /dev/null` joga o conteúdo fora, e `-w` escreve o código.",
            },
          ],
        },
        {
          k: "texto",
          text: "Cada `000` é uma pergunta que ninguém atendeu. Conte quantos apareceram durante a troca. Publicar sem essa parada é possível e fica para uma fase adiante; por ora, saiba o tamanho da sua e escolha a hora em que ela incomoda menos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-conta-da-parada",
            kind: "numero",
            level: "pratica",
            title: "A conta da parada",
            prompt:
              "Durante uma troca, o laço escreveu:\n`200 200 200 000 000 000 000 000 000 000 000 000 000 000 000 200 200`\nConsidere um décimo de segundo entre uma pergunta e outra. Na véspera de feriado, a empresa inventada recebe 50 pedidos por segundo. Quantos pedidos ficariam sem resposta numa troca igual a essa?",
            answer: 60,
            tolerance: 5,
            unit: "pedidos",
            hints: [
              "Conte os `000`. Cada um vale um décimo de segundo.",
              "Doze perguntas sem resposta são 1,2 segundo. Multiplique pelos pedidos de cada segundo.",
            ],
            explain:
              "São 1,2 × 50 = 60 pedidos. A mesma troca, numa terça às 3h, com um pedido a cada dez segundos, talvez não atingisse ninguém. O tempo é igual; o que muda é quantas pessoas estão do outro lado.",
          },
        },
      ],
    },
    {
      id: "a-folha",
      title: "A folha de publicação",
      covers: ["dv-publicar-a-mao--anotar-e-guardar"],
      blocks: [
        {
          k: "texto",
          text: "Feito uma vez com calma, o caminho cabe numa folha. Escreva cada passo com três coisas: a ordem, o que se espera ver e o que fazer se vier outra coisa. A terceira coluna é a que mais ajuda às três da manhã, quando quem segue a folha não foi quem a escreveu.",
        },
        {
          k: "tabela",
          caption: "Um pedaço da folha do bilhete",
          head: ["Passo", "Espero ver", "Se vier outra coisa"],
          rows: [
            ["`sha256sum -c SOMAS`", "`OK`", "Parar e pedir o pacote de novo"],
            ["`sudo mkdir` da pasta nova", "Nada", "Se ela já existe, parar e descobrir de quem é"],
            [
              "`curl` em `/versao`, até dez segundos",
              "O número novo",
              "Voltar o ponteiro, reiniciar e perguntar de novo",
            ],
          ],
        },
        {
          k: "texto",
          text: "“Deve funcionar” não serve na segunda coluna. Ponha algo que se compare letra por letra. Ao lado, deixe um espaço para o que você viu de fato e a hora: se algo der errado, essa coluna conta a história melhor que a memória de cada um. Depois entregue a folha a outra pessoa e fique calado enquanto ela segue. Cada pergunta que ela fizer é uma linha que faltou.",
        },
        {
          k: "texto",
          text: "O último passo é a faxina, e ela tem a própria regra. Guarde a versão no ar, a anterior e mais uma ou duas: o disco enche se ninguém apaga, e a volta some se alguém apaga demais. Antes de remover uma pasta, compare o nome dela com o que `/versao` responde.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-pasta-pode-sair",
            kind: "quiz",
            level: "pratica",
            title: "Que pasta pode sair?",
            prompt:
              "O disco está enchendo. Em `versoes/` há `1.3.0`, `1.4.0`, `1.5.0` e `1.6.0`. Há dez minutos alguém trocou a linha para `VERSAO=1.6.0` e foi almoçar. `/versao` responde 1.5.0. Que pasta você pode remover agora?",
            options: [
              {
                text: "A `1.5.0`, porque a configuração já aponta para a 1.6.0",
                correct: false,
                feedback:
                  "É ela que está atendendo, como `/versao` diz. Removê-la derruba a venda na hora.",
              },
              {
                text: "A `1.6.0`, porque não é ela que responde",
                correct: false,
                feedback:
                  "O ponteiro diz 1.6.0. Se o serviço reiniciar, por qualquer motivo, vai procurar essa pasta e não vai subir.",
              },
              {
                text: "A `1.3.0`, tendo o pacote dela guardado",
                correct: true,
                feedback:
                  "Não está no ar, não está no ponteiro e não é a anterior. Com o pacote, ainda dá para trazê-la de volta.",
              },
              {
                text: "A `1.4.0`, porque duas versões mais novas já estão instaladas",
                correct: false,
                feedback:
                  "É a anterior à que está no ar: se a 1.5.0 der problema hoje, é para ela que você volta.",
              },
            ],
            hints: [
              "Três pastas têm um papel: a que atende, a que o ponteiro escolheu e a que serve de volta.",
            ],
            explain:
              "O achado mais importante nem é o disco: o ponteiro e o serviço discordam, sinal de uma publicação parada no meio. Procure quem foi almoçar antes de reiniciar qualquer coisa.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "revise-a-folha-do-leo",
    kind: "achar-linha",
    lang: "texto",
    level: "desafio",
    title: "Revise a folha do Leo",
    prompt:
      "O Leo escreveu a folha para publicar a 1.5.0 com a 1.4.0 no ar. Cada linha é um passo, com o que se espera ver depois da seta. Quatro passos têm um defeito que deixaria o passageiro na versão errada, estragaria a volta ou daria a publicação por boa sem prova. Marque os quatro.",
    code: "cd ~/pacotes && sha256sum -c SOMAS          -> OK; se não, parar\ntar -tzf bilhete-1.5.0.tar.gz               -> três arquivos, sem pasta em volta\nanotar o que /versao responde agora         -> 1.4.0\nsudo mkdir /srv/bilhete/versoes/1.5.0       -> nada; se já existe, parar\nextrair o pacote em versoes/1.4.0           -> nada\nna configuração, trocar para VERSAO=1.5.0   -> só essa linha muda\nsudo systemctl start bilhete                -> nada\ncat /etc/balsa/bilhete.conf                 -> VERSAO=1.5.0: publicada\ncurl em /saude, por até dez segundos        -> ok; se não, voltar\nsudo rm -r /srv/bilhete/versoes/1.4.0       -> nada, para liberar espaço\nvoltar: VERSAO=1.4.0, restart, curl         -> /versao responde 1.4.0",
    lines: [5, 7, 8, 10],
    hints: [
      "Leia cada passo perguntando: que pasta ele altera? O serviço relê a configuração depois dele? Quem está sendo consultado?",
      "Um defeito está na extração, um na forma de reiniciar, um na conferência da versão e um na faxina.",
      "A última linha da folha está certa, desde que nenhum passo anterior a torne impossível.",
    ],
    explain:
      "Seguida à risca, essa folha termina bem no papel: a configuração diz 1.5.0 e `/saude` responde `ok`. Só que o programa não reiniciou, a pasta da 1.4.0 recebeu arquivos novos e depois foi apagada. Trocado um passo por vez: extrair em `versoes/1.5.0`, usar `restart`, perguntar `/versao` ao serviço e deixar a faxina para outro dia.",
  },
  recap: [
    "Pacote é um arquivo só, com o número da versão no nome. A soma diz se ele chegou igual, e não quem o fez nem se funciona.",
    "`tar -tzf` lista sem abrir: procure pasta a mais e arquivo que não devia viajar.",
    "Cada versão numa pasta própria. A que está no ar nunca é alterada.",
    "A troca é uma linha e um `restart`. Quem confirma é o serviço, em `/versao` e `/saude`.",
    "Voltar é publicar a anterior. Combine o limite antes e não conserte no servidor.",
    "Na folha, cada passo tem o que se espera ver e o que fazer se vier outra coisa.",
  ],
};
