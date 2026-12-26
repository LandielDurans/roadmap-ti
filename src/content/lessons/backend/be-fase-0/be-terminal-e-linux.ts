import type { Lesson } from "@/domain/lesson";

const LOG = `2026-03-10 13:58:02 INFO Servidor no ar na porta 8080
2026-03-10 14:03:12 ERROR Pagamento: tempo esgotado
2026-03-10 14:03:40 INFO Pedido 301 gravado
2026-03-10 14:05:09 ERROR Pagamento: tempo esgotado
2026-03-10 14:05:33 WARN Fila com 40 recados
2026-03-10 14:06:01 ERROR Banco: conexão recusada
2026-03-10 14:07:21 ERROR Pagamento: tempo esgotado
2026-03-10 14:09:55 INFO Busca por livro: TERROR NA SERRA
2026-03-10 14:11:18 ERROR Frete: endereço não encontrado
2026-03-10 14:12:02 ERROR Banco: conexão recusada
2026-03-10 14:12:47 ERROR Pagamento: tempo esgotado
2026-03-10 14:15:30 INFO Pedido 302 gravado
`;

const INICIAR = `#!/bin/bash
set -euo pipefail
: "\${BANCO_SENHA:?defina antes de iniciar}"
log=/var/log/pedidos/app.log
/opt/banco/entrar >> "$log"
echo "$(date +%T) INFO API de pedidos no ar" >> "$log"
echo "API de pedidos no ar"
`;

/** O banco de mentira: confere a senha que veio no ambiente sem trazê-la escrita. */
const BANCO = `#!/bin/bash
resumo=$(printf %s "$BANCO_SENHA" | sha256sum | cut -c 1-16)
if [ "$resumo" != 24eca23408938e32 ]; then
  echo "banco: senha recusada para a conta pedidos" >&2
  exit 1
fi
echo "$(date +%T) INFO conectado ao banco"
`;

export const lesson: Lesson = {
  topicId: "be-terminal-e-linux",
  opening:
    "Domingo, onze da noite. A API de pedidos parou, e os clientes não. Você entra no servidor pela rede e encontra um cursor piscando. Não há janela, não há IDE, não há botão de Executar. A pista do que quebrou está ali dentro, em algum arquivo. O que você digita primeiro?",
  goal: "No fim você acha o erro no meio do log, encerra quem ocupa uma porta sem perder dados, põe no ar uma aplicação que recusava subir e escreve um script de diagnóstico que falha cedo e explica por quê.",
  chapters: [
    {
      id: "onde-estou",
      title: "Onde estou, e o que vou tocar",
      covers: ["be-terminal-e-linux--navegacao-e-arquivos"],
      blocks: [
        {
          k: "texto",
          text: "Comece com comandos que só leem. Num servidor em apuros, a primeira regra é não piorar. O próprio cursor já conta três coisas: em `ana@lab:~/pedidos$`, `ana` é a conta, `lab` é a máquina e `~/pedidos` é a pasta em que você está. O `~` é a sua pasta pessoal.",
        },
        {
          k: "terminal",
          title: "Olhar em volta",
          lines: [
            { cmd: "pwd" },
            { out: "/home/ana/pedidos" },
            { cmd: "ls -l" },
            {
              out: "total 16\n-rw-r--r-- 1 ana ana   15 Mar  9 18:32 LEIAME.txt\ndrwxr-xr-x 2 ana ana 4096 Mar  9 18:32 config\n-rwxr-xr-x 1 ana ana   20 Mar  9 18:32 iniciar.sh\ndrwxr-xr-x 2 ana ana 4096 Mar  9 18:32 log",
            },
            { cmd: "cd log" },
            { cmd: "tail -n 3 app.log" },
            {
              out: "2026-03-10 14:12:02 ERROR Banco: conexão recusada\n2026-03-10 14:12:47 ERROR Pagamento: tempo esgotado\n2026-03-10 14:15:30 INFO Pedido 302 gravado",
            },
          ],
        },
        {
          k: "texto",
          text: "Todo arquivo tem um endereço que começa em `/`, a raiz: é o caminho absoluto, e funciona de qualquer lugar. O caminho relativo parte de onde você está. `log/app.log` só existe se você estiver em `~/pedidos`. Dois pontos seguidos sobem um nível, um ponto só é a pasta atual, e `cd` sozinho leva para casa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "bash",
            id: "onde-fui-parar",
            title: "Onde fui parar?",
            level: "aquecimento",
            prompt:
              "Todas as pastas citadas existem. Siga os três `cd` e escreva o que o último comando mostra.",
            code: "cd /srv/loja/log\ncd ../config\ncd ./banco\npwd",
            accept: ["/srv/loja/config/banco"],
            hints: [
              "`..` tira o último pedaço do caminho atual. Depois `config` entra no lugar.",
              "Depois da segunda linha você está em `/srv/loja/config`. O ponto quer dizer a partir daqui.",
            ],
            explain:
              "Um script que usa caminho relativo depende de onde a pessoa estava quando o chamou. É por isso que ele funciona na sua máquina e falha na tarefa agendada, que começa em outra pasta. Em script, prefira o caminho absoluto.",
          },
        },
        {
          k: "tabela",
          caption: "Mexer em arquivos",
          head: ["Comando", "O que faz", "Cuidado"],
          rows: [
            ["`cp app.env app.env.bak`", "Copia", "Faça antes de editar uma configuração"],
            [
              "`mv novo.txt leia.txt`",
              "Move ou renomeia",
              "Se `leia.txt` já existe, é substituído",
            ],
            ["`rm app.env.bak`", "Apaga", "Não existe lixeira nem desfazer"],
            ["`rm -r pasta`", "Apaga a pasta e tudo dentro", "Rode `ls` no mesmo caminho antes"],
            [
              "`find . -name '*.log'`",
              "Procura pelo nome, daqui para baixo",
              "Só lê, a menos que você peça mais",
            ],
          ],
        },
        {
          k: "texto",
          text: "Achou na internet um comando que não conhece? Antes de rodar, abra `man` seguido do nome, ou o comando com `--help`, e procure cada opção. Leva um minuto, e é o que separa consertar de torcer. No `man`, a barra `/` busca uma palavra e `q` sai.",
        },
      ],
    },
    {
      id: "uma-pergunta-por-linha",
      title: "Uma pergunta por linha",
      covers: ["be-terminal-e-linux--pipes-e-redirecionamento"],
      blocks: [
        {
          k: "texto",
          text: "Cada programa do terminal tem três canais: uma entrada, uma saída para o resultado e uma saída separada para os erros. As duas saídas aparecem na mesma tela e parecem uma só. Você pode desviar cada uma, e a barra vertical `|` liga a saída de um programa à entrada do próximo. Assim, programas pequenos se juntam para responder a uma pergunta.",
        },
        {
          k: "terminal",
          title: "Quais erros mais se repetem?",
          lines: [
            { cmd: "grep ' ERROR ' log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn" },
            {
              out: "      4 Pagamento: tempo esgotado\n      2 Banco: conexão recusada\n      1 Frete: endereço não encontrado",
            },
          ],
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "`grep ' ERROR '` deixa passar só as linhas com aquele texto. As aspas guardam os espaços, que fazem parte da busca.",
            "`cut -d' ' -f4-` corta cada linha nos espaços e fica do quarto pedaço em diante. Sobra a mensagem, sem data, hora e nível.",
            "`sort` põe as iguais uma ao lado da outra.",
            "`uniq -c` junta as vizinhas iguais e conta. Sem o `sort` antes, ele contaria errado.",
            "`sort -rn` ordena por número, do maior para o menor.",
          ],
        },
        {
          k: "texto",
          text: "Monte uma linha dessas aos poucos: rode só o `grep`, olhe, acrescente o `cut`, olhe de novo. Quando o resultado sai estranho, tire o último pedaço e veja o que chegava nele. `head` mostra o começo, `tail` mostra o fim e `wc -l` conta as linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-que-mais-quebra",
            title: "O que mais quebra?",
            level: "pratica",
            prompt:
              "O arquivo `log/app.log` tem doze linhas, e o de verdade teria doze mil. Grave em `~/erros.txt` cada mensagem de erro com a contagem na frente:\n- só linhas de nível `ERROR`;\n- sem data, hora e nível;\n- da mais frequente para a menos frequente.\nCuidado com uma busca de cliente que tem a palavra no meio.",
            setup: {
              cwd: "/home/ana/pedidos",
              files: { "/home/ana/pedidos/log/app.log": LOG },
            },
            goals: [
              {
                name: "As três mensagens estão lá, com a contagem certa",
                check:
                  "[ \"$(sed -E 's/^ +//; s/^([0-9]+)[[:space:]]+/\\1 /; s/ +$//' /home/ana/erros.txt 2>/dev/null | grep -E '^[0-9]' | grep -v 'TERROR' | sort)\" = \"$(printf '1 Frete: endereço não encontrado\\n2 Banco: conexão recusada\\n4 Pagamento: tempo esgotado')\" ]",
                hint: "Rode a linha inteira sem gravar e compare com o exemplo do capítulo. Falta tirar a data, a hora e o nível?",
              },
              {
                name: "A busca por um livro não virou erro",
                check:
                  "[ -s /home/ana/erros.txt ] && ! grep -qiE 'serra|busca' /home/ana/erros.txt",
                hint: "A palavra TERROR contém ERROR. Os espaços em volta fazem diferença na busca.",
              },
              {
                name: "A mais frequente vem primeiro",
                check:
                  "[ \"$(awk 'NF {print $1}' /home/ana/erros.txt 2>/dev/null | tr '\\n' ' ')\" = '4 2 1 ' ]",
                hint: "O último `sort` precisa comparar números e inverter a ordem.",
              },
            ],
            solution: [
              "grep ' ERROR ' log/app.log | cut -d' ' -f4- | sort | uniq -c | sort -rn > ~/erros.txt",
            ],
            hints: [
              "A linha do capítulo faz quase tudo. O que muda é para onde vai a saída.",
              "Um `>` no fim da linha manda o resultado para um arquivo em vez da tela: `> ~/erros.txt`.",
            ],
            explain:
              "Metade dos erros é tempo esgotado no pagamento. Com doze mil linhas, este comando responde em um segundo o que ninguém veria rolando a tela, e já diz por onde começar. Guarde a linha: você vai usá-la com outros arquivos, trocando o texto do `grep` e o número do `cut`.",
          },
        },
        {
          k: "texto",
          text: "O número 2 é o nome do canal de erros. Por isso `2>` desvia só os erros, e `2>&1` manda os erros para onde a saída normal estiver indo naquele momento. A ordem conta: em `./iniciar.sh > app.log 2>&1` os dois vão para o arquivo. Ao contrário, `2>&1 > app.log` deixa os erros na tela, porque a saída ainda ia para a tela quando eles foram ligados a ela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "para-onde-vai",
            title: "Para onde vai cada coisa?",
            level: "aquecimento",
            prompt:
              "`./x` escreve um resultado e uma mensagem de erro. O arquivo `f` já tem conteúdo de ontem. Ligue cada linha ao que acontece.",
            pairs: [
              { left: "`./x > f`", right: "O erro aparece na tela, e o de ontem some do arquivo" },
              { left: "`./x >> f`", right: "O erro aparece na tela, e o de ontem continua lá" },
              { left: "`./x 2> f`", right: "O resultado aparece na tela, e só a falha é gravada" },
              { left: "`./x > f 2>&1`", right: "A tela fica vazia, e os dois são gravados" },
              { left: "`./x | wc -l`", right: "O resultado vira um número, e nada é gravado" },
            ],
            hints: [
              "Um sinal só recomeça o arquivo do zero. Dois sinais acrescentam no fim.",
              "Sem número, o desvio vale para o resultado. Com 2, vale para o erro.",
            ],
            explain:
              "O engano caro é `>` onde devia ser `>>`: o log de ontem desaparece sem aviso. E quando um arquivo de saída está vazio, mas o programa falhou, procure o erro na tela. Ele foi pelo outro canal.",
          },
        },
      ],
    },
    {
      id: "quem-esta-na-porta",
      title: "Quem está na porta",
      covers: ["be-terminal-e-linux--processos-e-sinais", "be-terminal-e-linux--portas-e-rede"],
      blocks: [
        {
          k: "texto",
          text: "Um programa rodando é um processo, e cada um tem um número, o PID. `ps aux` lista todos, `top` mostra quem está gastando a máquina agora e `q` sai dele. Um servidor é um processo que espera conexões numa porta, um número de 1 a 65535 naquela máquina. Só um programa por vez pode ficar com o mesmo endereço e a mesma porta, e daí vem um dos erros mais comuns do dia a dia:",
        },
        {
          k: "terminal",
          title: "Alguém chegou antes",
          lines: [
            { cmd: "./iniciar.sh" },
            { out: "erro: a porta 8080 já está em uso" },
            { cmd: "echo $?" },
            { out: "1" },
            { cmd: "ss -ltnp 'sport = :8080'" },
            {
              out: 'State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\nLISTEN 0      4096         0.0.0.0:8080       0.0.0.0:*    users:(("pedidos-antigo",pid=2300,fd=3))',
            },
            { cmd: "ps -o pid,user,lstart,cmd -p 2300" },
            {
              out: "    PID USER                      STARTED CMD\n   2300 ana      Tue Mar 10 11:32:05 2026 /bin/bash /opt/pedidos-antigo/rodar.sh",
            },
          ],
        },
        {
          k: "texto",
          text: "`$?` guarda o código de saída do último comando. Zero quer dizer que deu certo, e qualquer outro número é uma falha. No `ss`, cada letra pede uma coisa: `l` quem está escutando, `t` só TCP, `n` portas em número, `p` o programa. Para ver o programa de outra conta, ponha `sudo` na frente.",
        },
        {
          k: "texto",
          text: "Para encerrar um processo você manda um sinal. `kill 2300` envia `SIGTERM`, um pedido: o programa recebe, termina o que está fazendo, grava o que falta e sai. `kill -9 2300` envia `SIGKILL`, que o programa nem fica sabendo. O sistema o elimina na hora, e o que estava só na memória se perde. Peça primeiro, espere alguns segundos, confira com `ps`. O `-9` é para quem não respondeu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "a-porta-ocupada",
            title: "A porta ocupada",
            level: "pratica",
            prompt:
              "A versão nova não sobe: `./iniciar.sh` diz que a porta 8080 está em uso. É a versão de janeiro, que alguém esqueceu ligada. Ela tem três pedidos na memória e só grava em `fila.txt` quando é encerrada do jeito certo. Libere a porta sem perder os pedidos e rode `./iniciar.sh` de novo.",
            setup: {
              cwd: "/home/ana/pedidos",
              files: {
                "/home/ana/pedidos/iniciar.sh": {
                  mode: "0755",
                  content:
                    '#!/bin/bash\nset -euo pipefail\nporta=8080\nif [ -n "$(ss -Hltn "sport = :$porta")" ]; then\n  echo "erro: a porta $porta já está em uso" >&2\n  exit 1\nfi\necho "API de pedidos no ar na porta $porta" | tee /home/ana/pedidos/subiu.txt\n',
                },
                "/etc/systemd/system/pedidos-antigo.service":
                  "[Unit]\nDescription=API de pedidos, versao de janeiro\n\n[Service]\nUser=ana\nExecStart=/opt/pedidos-antigo/rodar.sh\nExecStop=/bin/bash /opt/pedidos-antigo/gravar-fila.sh\n",
                "/opt/pedidos-antigo/rodar.sh": {
                  mode: "0755",
                  content:
                    "#!/bin/bash\n# Ao receber SIGTERM, grava os pedidos que estavam na memória e sai.\ntrap '/opt/pedidos-antigo/gravar-fila.sh; exit 0' TERM\nwhile true; do sleep 1; done\n",
                },
                "/opt/pedidos-antigo/gravar-fila.sh": {
                  mode: "0755",
                  content:
                    "#!/bin/bash\nprintf 'pedido 298\\npedido 299\\npedido 300\\n' > /home/ana/pedidos/fila.txt\n",
                },
              },
              services: [{ name: "pedidos-antigo", active: true, enabled: false }],
              ports: [{ proto: "tcp", port: 8080, process: "pedidos-antigo", pid: 2300 }],
            },
            goals: [
              {
                name: "Ninguém mais segura a porta 8080",
                check: "! ss -Hltn 'sport = :8080' | grep -q .",
                hint: "`ss -ltnp` mostra o PID de quem escuta em 8080.",
              },
              {
                name: "Os três pedidos da memória foram gravados",
                check:
                  "[ \"$(grep -cE '^pedido (298|299|300)$' /home/ana/pedidos/fila.txt 2>/dev/null)\" = 3 ]",
                hint: "Veja o arquivo com `cat fila.txt`. Se você usou `-9`, o programa não teve tempo de gravar: reinicie a máquina do exercício e peça com jeito.",
              },
              {
                name: "A versão nova subiu",
                check: "[ -s /home/ana/pedidos/subiu.txt ]",
                hint: "Com a porta livre, rode `./iniciar.sh` outra vez.",
              },
            ],
            solution: ["ss -ltnp 'sport = :8080'", "kill 2300", "cat fila.txt", "./iniciar.sh"],
            hints: [
              "Primeiro descubra o PID de quem está na porta, com `ss -ltnp`.",
              "`kill` seguido do PID, sem número de sinal, envia o pedido educado. Depois confira o `fila.txt`.",
            ],
            explain:
              "Na sua aplicação Java será igual: o Spring trata o `SIGTERM` para terminar as requisições em andamento antes de sair. Quem publica uma versão nova manda esse sinal e espera. Se o programa não sai, aí sim vale o `-9`, sabendo o que se perde. E se foi um serviço do sistema que o iniciou, `sudo systemctl stop` pede do mesmo jeito.",
          },
        },
        {
          k: "texto",
          text: "Para testar um servidor, faça uma requisição. `curl -v localhost:8080` mostra se a conexão abriu e o que voltou. Um `&` no fim da linha deixa o comando em segundo plano e devolve o cursor, `jobs` lista o que ficou assim e Ctrl+C interrompe o que está na frente. O Ctrl+C também é um pedido, parecido com o do `kill`.",
        },
        {
          k: "texto",
          text: "Repare no endereço ao lado da porta. Quem escuta em `127.0.0.1` só atende a própria máquina: esse endereço quer dizer eu mesmo. Quem escuta em `0.0.0.0` atende por todas as placas de rede, inclusive a que os outros enxergam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "so-funciona-aqui",
            title: "Só funciona aqui",
            level: "pratica",
            prompt:
              "No servidor, `curl localhost:8080` responde na hora. Do seu notebook, na mesma rede, `curl 192.168.56.10:8080` diz conexão recusada. O `ss -ltn` do servidor mostra `127.0.0.1:8080`. O que resolve?",
            options: [
              {
                text: "Trocar a porta 8080 por outra, porque a 8080 é reservada para uso interno",
                correct: false,
                feedback:
                  "Nenhuma porta tem essa reserva. O problema viaja junto para a porta nova, porque está no endereço.",
              },
              {
                text: "Fazer a aplicação escutar em `0.0.0.0` e reiniciar",
                correct: true,
                feedback:
                  "Com isso ela aceita conexões que chegam pela rede. Antes, avalie quem mais está nessa rede: o firewall decide quem passa.",
              },
              {
                text: "Rodar a aplicação com `sudo`, para ela ter acesso à placa de rede",
                correct: false,
                feedback:
                  "O endereço continuaria o mesmo, e agora uma falha na aplicação valeria pelo servidor inteiro.",
              },
              {
                text: "Aumentar o tempo limite do `curl` no notebook, já que a rede é mais lenta",
                correct: false,
                feedback:
                  "Recusada é uma resposta imediata: a máquina atendeu e disse que não há ninguém naquela porta. Esperar mais não muda nada.",
              },
            ],
            hints: [
              "Compare o endereço que aparece no `ss` com o endereço que o notebook usou.",
              "`127.0.0.1` é sempre a própria máquina. Quem está de fora consegue chegar nele?",
            ],
            explain:
              "Este é o defeito número um de quem põe a primeira aplicação num contêiner, na Fase 3: ela escuta em `127.0.0.1` lá dentro, e nada de fora chega. Banco de dados é o caso contrário. Se só a aplicação da mesma máquina usa, deixe em `127.0.0.1` de propósito.",
          },
        },
      ],
    },
    {
      id: "duas-recusas",
      title: "Duas recusas diferentes",
      covers: [
        "be-terminal-e-linux--variaveis-de-ambiente",
        "be-terminal-e-linux--permissoes-e-usuarios",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma aplicação costuma recusar a subida por dois motivos: falta uma informação ou falta uma permissão. As mensagens são diferentes, e ler com calma economiza uma hora.",
        },
        {
          k: "texto",
          text: "A informação vem das variáveis de ambiente, pares de nome e valor que um processo herda de quem o iniciou. `PATH` diz em que pastas procurar os comandos. `JAVA_HOME` diz onde está o Java, e você vai defini-la na Fase 1. Endereço de banco e senha também entram por aí, e não no código: o mesmo programa roda no seu notebook e em produção, cada um com o seu ambiente, e a senha não vai parar no Git.",
        },
        {
          k: "terminal",
          title: "O `export` faz diferença",
          lines: [
            { cmd: "PORTA=9090" },
            { cmd: "bash -c 'echo \"porta: [$PORTA]\"'" },
            { out: "porta: []" },
            { cmd: "export PORTA" },
            { cmd: "bash -c 'echo \"porta: [$PORTA]\"'" },
            { out: "porta: [9090]" },
          ],
        },
        {
          k: "texto",
          text: "Sem `export`, a variável existe só para o seu shell. Os programas que você inicia não a recebem. E ela vale enquanto a sessão estiver aberta: feche o terminal e some. Para valer num comando só, escreva na frente dele: `PORTA=9090 ./iniciar.sh`.",
        },
        {
          k: "texto",
          text: "A segunda recusa diz `Permission denied`. No `ls -l`, as dez letras do começo são o tipo e três trios: o que pode o dono, o grupo e o resto. `r` lê, `w` grava, `x` executa ou, em pasta, deixa entrar. `drwxr-xr-x root root` é uma pasta em que só o root cria arquivos. `chmod u+x iniciar.sh` dá ao dono o direito de executar, e `chown ana pasta` troca o dono.",
        },
        {
          k: "comparacao",
          left: {
            title: "Abrir para todo mundo",
            verdict: "evite",
            text: "O erro some, e qualquer conta da máquina passa a poder trocar esses arquivos.",
            code: { lang: "bash", code: "sudo chmod -R 777 /var/log/pedidos" },
          },
          right: {
            title: "Dar à conta certa",
            verdict: "prefira",
            text: "Só quem precisa gravar grava. O resto continua como estava.",
            code: { lang: "bash", code: "sudo chown ana /var/log/pedidos" },
          },
        },
        {
          k: "texto",
          text: "`sudo` roda um comando como root, a conta que pode tudo. Use em mudanças pontuais do sistema, como a de cima. A aplicação roda com uma conta comum, porque uma falha nela entrega a quem invade os poderes da conta em que ela está. Com root, isso é a máquina inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "duas-recusas-seguidas",
            title: "Duas recusas seguidas",
            level: "pratica",
            prompt:
              "Ponha a API no ar com `./iniciar.sh`. Ela vai recusar duas vezes, por motivos diferentes: leia cada mensagem e resolva. A senha do banco, inventada para este exercício, é `azul-42`.\n- O `iniciar.sh` fica como está, sem a senha dentro dele.\n- A API roda com a sua conta, sem `sudo`.\n- A pasta `/var/log/pedidos` não fica aberta para todos.",
            setup: {
              cwd: "/home/ana/pedidos",
              dirs: [{ path: "/var/log/pedidos", mode: "0755", owner: "root", group: "root" }],
              files: {
                "/home/ana/pedidos/iniciar.sh": { mode: "0755", content: INICIAR },
                "/opt/banco/entrar": { mode: "0755", content: BANCO },
              },
            },
            goals: [
              {
                name: "A API subiu e escreveu no log",
                check: "grep -q 'API de pedidos no ar' /var/log/pedidos/app.log",
                hint: "Rode `./iniciar.sh` e leia a mensagem inteira. Ela cita um nome ou um caminho? Se o banco recusar a senha, confira o que você digitou.",
              },
              {
                name: "Ela rodou com a sua conta, e não como root",
                check:
                  '[ -e /var/log/pedidos/app.log ] && [ "$(stat -c %U /var/log/pedidos/app.log)" != root ]',
                hint: "O dono do `app.log` é quem rodou a API. Se saiu root, apague o arquivo com `sudo rm` e suba de novo sem `sudo`.",
              },
              {
                name: "As outras contas não gravam na pasta de log",
                check: "[ -d /var/log/pedidos ] && ! runuser -u nobody -- test -w /var/log/pedidos",
                hint: "Confira com `ls -ld /var/log/pedidos`. O último trio não pode ter `w`.",
              },
              {
                name: "O `iniciar.sh` não mudou",
                check:
                  "[ \"$(grep -c . /home/ana/pedidos/iniciar.sh)\" = 7 ] && grep -qF 'BANCO_SENHA:?defina' /home/ana/pedidos/iniciar.sh && grep -qF 'log=/var/log/pedidos/app.log' /home/ana/pedidos/iniciar.sh && ! grep -q 'azul' /home/ana/pedidos/iniciar.sh",
                hint: "A configuração vem de fora do script. Desfaça a edição ou reinicie o exercício.",
              },
            ],
            solution: [
              "./iniciar.sh",
              "export BANCO_SENHA=azul-42",
              "./iniciar.sh",
              "ls -ld /var/log/pedidos",
              "sudo chown ana /var/log/pedidos",
              "./iniciar.sh",
            ],
            hints: [
              "A primeira mensagem dá o nome da variável que falta. Lembre-se do `export`.",
              "A segunda dá o caminho do arquivo que não abriu. Veja de quem é a pasta com `ls -ld /var/log/pedidos`.",
              "`export BANCO_SENHA=azul-42` resolve a primeira, e `sudo chown ana /var/log/pedidos` resolve a segunda.",
            ],
            explain:
              "O `sudo` apareceu uma vez, para mudar o dono de uma pasta do sistema. A aplicação rodou com a sua conta. Digitar uma senha de verdade no comando a deixa no histórico do shell. Em servidor, ela vem de um arquivo que só a conta do serviço lê ou de um cofre de segredos, assunto da Fase 6.",
          },
        },
      ],
    },
    {
      id: "o-registro-e-o-disco",
      title: "O registro e o disco",
      covers: ["be-terminal-e-linux--logs-e-disco"],
      blocks: [
        {
          k: "texto",
          text: "O log é o diário da aplicação. Deixe `tail -f log/app.log` aberto numa segunda janela enquanto você repete o que deu errado: as linhas novas aparecem na hora, e Ctrl+C sai. Se você sabe o horário da reclamação, busque por ele. O colchete aceita uma faixa:",
        },
        {
          k: "terminal",
          title: "O que houve entre 14:05 e 14:07?",
          lines: [
            { cmd: "grep '14:0[5-7]' log/app.log" },
            {
              out: "2026-03-10 14:05:09 ERROR Pagamento: tempo esgotado\n2026-03-10 14:05:33 WARN Fila com 40 recados\n2026-03-10 14:06:01 ERROR Banco: conexão recusada\n2026-03-10 14:07:21 ERROR Pagamento: tempo esgotado",
            },
          ],
        },
        {
          k: "texto",
          text: "Quando a aplicação roda como serviço do sistema, o que ela escreve vai para um registro central, o journal. `journalctl -u pedidos -n 50` mostra as últimas 50 linhas dela, `-f` acompanha ao vivo e `--since '1 hour ago'` corta pelo tempo. Confira antes em que fuso o servidor está, com `date`. Muita investigação se perde porque o relógio do servidor está três horas à frente do seu.",
        },
        {
          k: "texto",
          text: "E antes de culpar o código, veja se ainda há disco. Servidor sem espaço falha de jeitos estranhos: o banco recusa gravar, o log para no meio de uma frase, o deploy termina pela metade. `df -h` mostra a ocupação de cada disco. Se um está cheio, `du -sh /var/log/*` diz o tamanho de cada item daquela pasta, e você vai descendo até achar o culpado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-espaco-que-nao-voltou",
            title: "O espaço que não voltou",
            level: "pratica",
            prompt:
              "O disco chegou a 100%. O `du` aponta um `app.log` de 30 GB, de uma aplicação que está rodando. Você apaga com `rm`, o `ls` confirma que o arquivo sumiu, e o `df -h` continua em 100%. Por quê?",
            options: [
              {
                text: "O `df` só atualiza os números de tempos em tempos",
                correct: false,
                feedback:
                  "Ele pergunta ao sistema de arquivos no instante em que você roda. O número está certo: o espaço ainda está ocupado.",
              },
              {
                text: "A aplicação ainda está com o arquivo aberto",
                correct: true,
                feedback:
                  "O `rm` tirou o nome da pasta. O conteúdo só é liberado quando o último programa que o usa fecha o arquivo.",
              },
              {
                text: "O arquivo foi para a lixeira da conta root",
                correct: false,
                feedback:
                  "O `rm` não tem lixeira. O que ele apaga não fica guardado em pasta nenhuma.",
              },
              {
                text: "Faltou o `sudo`, então nada foi apagado",
                correct: false,
                feedback:
                  "Sem permissão, o `rm` teria reclamado e o `ls` ainda mostraria o arquivo. Ele sumiu mesmo.",
              },
            ],
            hints: [
              "O nome sumiu da pasta. Quem mais ainda pode estar usando o conteúdo?",
              "A aplicação abriu o log quando subiu e continua escrevendo nele.",
            ],
            explain:
              "Reiniciar a aplicação devolve o espaço. Quando não dá para reiniciar, `truncate -s 0 app.log` esvazia o arquivo sem apagar o nome. O conserto de verdade é a rotação: trocar de arquivo todo dia e descartar os velhos, o que a biblioteca de log da sua aplicação ou o `logrotate` fazem sozinhos.",
          },
        },
      ],
    },
    {
      id: "um-script-que-desiste-cedo",
      title: "Um script que desiste cedo",
      covers: ["be-terminal-e-linux--scripts-seguros"],
      blocks: [
        {
          k: "texto",
          text: "Sequência digitada três vezes merece virar script: um arquivo de texto com os mesmos comandos. Dentro dele, `$1` e `$2` são os argumentos que a pessoa passou, e `$#` diz quantos vieram. O perigo é que o Bash segue em frente quando algo dá errado. Um `cd` que falha não impede o `rm` da linha seguinte.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "copiar-log.sh",
          code: '#!/bin/bash\nset -euo pipefail\n\nif [ $# -ne 1 ]; then\n  echo "uso: $0 <arquivo de log>" >&2\n  exit 1\nfi\nlog=$1\nif [ ! -r "$log" ]; then\n  echo "não consigo ler $log" >&2\n  exit 1\nfi\ncp "$log" "/tmp/copia-$(date +%F).log"\necho "copiado"',
          notes: [
            {
              from: 2,
              text: "`-e` para no primeiro comando que falha, `-u` trata variável inexistente como erro e `pipefail` faz a falha no meio de um pipe contar.",
            },
            {
              from: 4,
              to: 7,
              text: "`-ne` é diferente de. Sem o argumento certo, o script explica como usar, na saída de erro, e sai com código 1.",
            },
            {
              from: 9,
              text: "`!` nega e `-r` pergunta se dá para ler. Existem também `-f`, arquivo, e `-d`, pasta.",
            },
            {
              from: 13,
              text: "As aspas mantêm o nome inteiro. Sem elas, `meu log.txt` viraria dois arquivos, `meu` e `log.txt`. E `$(date +%F)` é trocado pelo que o `date` escreve, a data de hoje.",
            },
          ],
        },
        {
          k: "texto",
          text: "Esse `$(…)` serve para qualquer comando, e dá para guardar o resultado numa variável. Aí o script pode perguntar se saiu alguma coisa e escolher entre dois caminhos:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "ultimo-erro.sh",
          code: '#!/bin/bash\nlog=$1\nultimo=$(grep \' ERROR \' "$log" | tail -n 1)\nif [ -n "$ultimo" ]; then\n  echo "último erro: $ultimo"\nelse\n  echo "nenhum erro em $log"\nfi',
          notes: [
            {
              from: 3,
              text: "O `grep` que não acha nada termina com código 1. Com `set -euo pipefail`, o script pararia aqui: nesse caso, escreva `tail -n 1 || true` dentro dos parênteses.",
            },
            {
              from: 4,
              to: 8,
              text: "`-n` pergunta se o texto entre aspas tem alguma coisa. `else` é o outro caminho, e `fi` fecha o `if`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            lang: "bash",
            id: "falha-no-meio-do-pipe",
            title: "A falha no meio do caminho",
            level: "aquecimento",
            prompt:
              "`false` é um comando que sempre falha, com código 1. `true` sempre dá certo, com código 0. Escreva as duas linhas que aparecem na tela.",
            code: "false | true\necho $?\nset -o pipefail\nfalse | true\necho $?",
            accept: ["0\n1"],
            hints: [
              "Sem o `pipefail`, o código de um pipe é o do último programa dele.",
              "Com o `pipefail`, basta um dos programas falhar para o conjunto falhar.",
            ],
            explain:
              "Pense numa cópia do banco que passa por um compactador: a cópia falha, o compactador termina bem com um arquivo vazio, e o script anuncia sucesso. Só no dia de restaurar alguém descobre. O `pipefail` transforma esse silêncio em erro.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            lang: "bash",
            id: "a-faxina-perigosa",
            title: "A faxina perigosa",
            level: "pratica",
            prompt:
              "Este script limpa uma pasta de logs. Alguém o chamou sem passar a pasta, então `$1` está vazio, e `cd` sem destino vai para a pasta pessoal. Marque as duas linhas que vão apagar arquivos no lugar errado.",
            code: "#!/bin/bash\n# Uso: limpar.sh <pasta>\npasta=$1\ncd $pasta\nfind . -name '*.log' -mtime +7 -delete\nrm -rf $pasta/tmp/*\necho \"limpeza feita em $pasta\"",
            lines: [5, 6],
            hints: [
              "Troque `$pasta` por nada em cada linha e leia de novo.",
              "O ponto do `find` é a pasta atual: qual é ela depois do `cd`? E o caminho do `rm` começa com o quê?",
            ],
            explain:
              'O `find` apaga os logs antigos da pasta pessoal, e o `rm` recebe `/tmp/*`, o temporário da máquina inteira. No fim o script ainda diz que deu certo. `set -u` no começo pararia na linha 3, e uma conferência com `[ -d "$pasta" ]` pegaria também a pasta digitada errado. Antes de apagar, troque o `-delete` por nada e leia a lista.',
          },
        },
        {
          k: "texto",
          text: "Seus scripts vão rodar em servidores, e você entra neles por `ssh`. Troque a senha por um par de chaves: `ssh-keygen -t ed25519` cria as duas, e `ssh-copy-id ana@servidor` leva a pública. A privada fica na sua máquina, protegida por uma senha própria, e nunca vai para e-mail, chat ou Git. Chave não se adivinha por tentativa, e cada pessoa tem a sua, então dá para cortar o acesso de uma sem trocar o de todas.",
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "diagnostico-em-um-comando",
    title: "Diagnóstico em um comando",
    level: "desafio",
    prompt:
      "Escreva `~/diagnostico.sh`, que recebe uma porta e um arquivo de log, nesta ordem. Rodando `bash ~/diagnostico.sh 8080 ~/pedidos/log/app.log`:\n- a saída tem uma linha `porta 8080: ocupada` ou `porta 8080: livre`;\n- depois vêm as 5 últimas linhas do log.\nE ele desiste cedo, com mensagem na saída de erro e código diferente de 0, quando:\n- não recebe exatamente dois argumentos;\n- o arquivo de log não existe.\nPrecisa funcionar com um log de nome com espaço. O editor daqui é o `nano ~/diagnostico.sh`: Ctrl+O grava, Ctrl+X sai.",
    setup: {
      cwd: "/home/ana",
      files: {
        "/home/ana/diagnostico.sh": "#!/bin/bash\n",
        "/home/ana/pedidos/log/app.log": LOG,
        "/home/ana/pedidos/log/log de ontem.txt":
          "linha 1\nlinha 2\nlinha 3\nlinha 4\nlinha 5\nlinha 6\nlinha 7\n",
      },
      processes: [{ pid: 2300, user: "ana", command: "/usr/bin/java -jar pedidos.jar" }],
      ports: [{ proto: "tcp", port: 8080, process: "java", pid: 2300 }],
    },
    goals: [
      {
        name: "Diz que a 8080 está ocupada e que a 9999 está livre",
        check:
          "d='bash /home/ana/diagnostico.sh'; l=/home/ana/pedidos/log/app.log; $d 8080 $l 2>/dev/null | grep -qi '^porta 8080: ocupada' && $d 9999 $l 2>/dev/null | grep -qi '^porta 9999: livre'",
        hint: '`ss -Hltn "sport = :$porta"` não escreve nada quando a porta está livre. Um `if` com `[ -n "$(…)" ]` pergunta se saiu alguma coisa.',
      },
      {
        name: "Não confunde a porta 80 com a 8080",
        check:
          "bash /home/ana/diagnostico.sh 80 /home/ana/pedidos/log/app.log 2>/dev/null | grep -qi '^porta 80: livre'",
        hint: "Um `grep 80` acha também a linha da 8080. O filtro do próprio `ss` compara a porta inteira.",
      },
      {
        name: "Depois da linha da porta, mostra só as 5 últimas linhas do log",
        check:
          's=$(bash /home/ana/diagnostico.sh 9999 /home/ana/pedidos/log/app.log 2>/dev/null); n=$(echo "$s" | grep -ni \'^porta 9999:\' | head -n 1 | cut -d: -f1); [ -n "$n" ] || exit 1; f=$(echo "$s" | tail -n +$((n + 1))); echo "$f" | grep -q \'Pedido 302 gravado\' && echo "$f" | grep -q \'TERROR NA SERRA\' && ! echo "$s" | grep -qE \'14:07:21|14:06:01|13:58:02\'',
        hint: "`tail -n 5` mostra as cinco últimas, e vem depois da resposta sobre a porta. Rode com o `app.log` e compare.",
      },
      {
        name: "Aceita um log com espaço no nome",
        check:
          "s=$(bash /home/ana/diagnostico.sh 9999 '/home/ana/pedidos/log/log de ontem.txt' 2>/dev/null) && echo \"$s\" | grep -q 'linha 7' && echo \"$s\" | grep -q 'linha 3' && ! echo \"$s\" | grep -q 'linha 2'",
        hint: "Ponha aspas em volta da variável em todos os lugares em que ela aparece.",
      },
      {
        name: "Sem os dois argumentos, explica na saída de erro e falha",
        check:
          's=/home/ana/diagnostico.sh; l=/home/ana/pedidos/log/app.log; e=$(bash $s 2>&1 >/dev/null) && exit 1; [ -n "$e" ] && ! bash $s 8080 >/dev/null 2>&1 && ! bash $s 8080 $l sobra >/dev/null 2>&1 && [ -z "$(bash $s 8080 2>/dev/null)" ]',
        hint: "Compare `$#` com 2 logo no começo. A mensagem termina com `>&2`, e depois vem `exit 1`.",
      },
      {
        name: "Com um log que não existe, avisa e não diz nada sobre a porta",
        check:
          "s=/home/ana/diagnostico.sh; e=$(bash $s 8080 /home/ana/nada.log 2>&1 >/dev/null) && exit 1; [ -n \"$e\" ] && ! bash $s 8080 /home/ana/nada.log 2>/dev/null | grep -qi 'porta 8080'",
        hint: 'Confira o arquivo antes de olhar a porta. `[ ! -r "$log" ]` é verdadeiro quando não dá para ler.',
      },
    ],
    solution: [
      "cat > ~/diagnostico.sh <<'FIM'",
      "#!/bin/bash",
      "set -euo pipefail",
      "",
      "if [ $# -ne 2 ]; then",
      '  echo "uso: $0 <porta> <arquivo de log>" >&2',
      "  exit 1",
      "fi",
      "porta=$1",
      "log=$2",
      'if [ ! -r "$log" ]; then',
      '  echo "não consigo ler $log" >&2',
      "  exit 1",
      "fi",
      "",
      'if [ -n "$(ss -Hltn "sport = :$porta")" ]; then',
      '  echo "porta $porta: ocupada"',
      "else",
      '  echo "porta $porta: livre"',
      "fi",
      'tail -n 5 "$log"',
      "FIM",
      "bash ~/diagnostico.sh 8080 ~/pedidos/log/app.log",
    ],
    hints: [
      "Comece pelo `copiar-log.sh` do capítulo: as duas conferências são quase as mesmas. Teste a cada pedaço que você acrescenta.",
      'Para a porta: `if [ -n "$(ss -Hltn "sport = :$porta")" ]; then`, com `else` e `fi`. O `-n` pergunta se o texto entre aspas tem alguma coisa.',
      'A ordem do script: conta os argumentos, confere o arquivo, responde sobre a porta e termina com `tail -n 5 "$log"`.',
    ],
    explain:
      "O script confere tudo antes de responder, então quem o chama nunca recebe meia resposta. Leve-o para a sua máquina e acrescente `df -h .` e `free -h`, como pede o desafio deste tópico. Passe o ShellCheck, que aponta aspas esquecidas e outros descuidos, e teste a porta com `python3 -m http.server 8080` ligado e desligado.",
  },
  recap: [
    "Em servidor com problema, comece pelos comandos que só leem: `pwd`, `ls`, `tail`, `ss`, `df`.",
    "Pipes respondem perguntas: filtre com `grep`, corte com `cut`, agrupe com `sort` e `uniq -c`.",
    "`kill` pede e deixa o programa gravar. `kill -9` arranca, e o que estava na memória se perde.",
    "Configuração e senha vêm do ambiente, com `export`. Erro de permissão se resolve com o dono certo, nunca com `777`.",
    "`127.0.0.1` atende só a própria máquina, e `0.0.0.0` atende a rede.",
    "Script começa com `set -euo pipefail`, confere os argumentos, usa aspas nas variáveis e falha com mensagem clara.",
  ],
};
