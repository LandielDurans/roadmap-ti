import type { Lesson, ShellSetup } from "@/domain/lesson";

const versao = (numero: string): Record<string, string> => ({
  [`/srv/bilhete/versoes/${numero}/index.html`]: `bilhete ${numero}\n`,
  [`/srv/bilhete/versoes/${numero}/versao`]: `${numero}\n`,
  [`/srv/bilhete/versoes/${numero}/saude`]: "ok\n",
});
const PAR = {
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
  "/etc/balsa/bilhete.conf": "PORTA=8080\nVERSAO=1.4.0\n",
  ...versao("1.4.0"),
};
const NO_AR = { name: "bilhete", active: true, enabled: true };
const CONTA = { name: "bilhete", uid: 991 };

/** Fecha pacotes em ~/pacotes. Roda na partida e também dentro dos testes, com números novos. */
const MONTAR = `#!/bin/bash
# uso: montar.sh NUMERO CONTEUDO [sem-saude]
set -e
pacote() {
  o=$(mktemp -d)
  chmod 755 $o
  echo "bilhete $2" > $o/index.html
  echo $2 > $o/versao
  [ "\${3:-}" = sem-saude ] || echo ok > $o/saude
  tar -czf bilhete-$1.tar.gz --owner=ana --group=ana -C $o .
  sha256sum bilhete-$1.tar.gz >> SOMAS
  rm -r $o
}
cd /home/ana/pacotes
if [ $# -gt 0 ]; then pacote "$@"; exit 0; fi
pacote 1.4.0 1.4.0
pacote 1.5.0 1.5.0
pacote 1.6.0 1.6.0 sem-saude
chown ana:ana bilhete-*.tar.gz SOMAS
`;

const TOPO = `#!/bin/bash
# Uso: sudo /opt/balsa/publicar.sh VERSAO
# Sai com 0 (no ar), 1 (não publicou, a antiga segue no ar),
# 2 (chamada errada) ou 3 (precisa de gente).
set -euo pipefail
conf=/etc/balsa/bilhete.conf
versoes=/srv/bilhete/versoes
url=http://127.0.0.1:8080
pacotes=/home/ana/pacotes
forma='^[0-9]+\\.[0-9]+\\.[0-9]+$'

if [ "$(id -u)" -ne 0 ]; then echo "rode com sudo" >&2; exit 2; fi
if [ $# -ne 1 ]; then echo "uso: publicar.sh VERSAO" >&2; exit 2; fi
if ! [[ $1 =~ $forma ]]; then echo "versão estranha: $1" >&2; exit 2; fi
nova=$1
pacote=bilhete-$nova.tar.gz

exec 9< "$versoes"
flock -n 9 || { echo "já há uma publicação em andamento" >&2; exit 1; }
`;
const FUNCOES_POR_FAZER = `
# Põe a versão $1 no ponteiro e reinicia.
trocar() {
  : # FALTA 1
}

# Pergunta por até dez vezes. Sai com 0 só se a versão $1 está no ar e saudável.
responde() {
  return 0 # FALTA 2
}

# Volta para $antes, confere e termina o script com 1, ou com 3 se nem ela responde.
voltar() {
  set +e
  trap '' INT TERM HUP PIPE
  : # FALTA 3
}
`;
const FUNCOES = `
trocar() {
  sed -i "s/^VERSAO=.*/VERSAO=$1/" "$conf"
  systemctl reset-failed bilhete || true
  systemctl restart bilhete
}

responde() {
  for _ in {1..10}; do
    if [ "$(curl -fs -m 2 "$url/saude")" = ok ] && [ "$(curl -fs -m 2 "$url/versao")" = "$1" ]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

voltar() {
  set +e
  trap '' INT TERM HUP PIPE
  echo "voltando para $antes" >&2
  trocar "$antes"
  if responde "$antes"; then
    echo "$nova não entrou; $antes continua no ar" >&2
    exit 1
  fi
  echo "nem $antes responde: chame alguém" >&2
  exit 3
}
`;
const ANTES = `
antes=$(sed -n 's/^VERSAO=//p' "$conf")
no_ar=$(curl -fs -m 2 "$url/versao" || true)
if [ "$no_ar" != "$antes" ]; then
  echo "o ponteiro diz $antes e o serviço responde '$no_ar': chame alguém" >&2
  exit 3
fi
if [ "$nova" = "$antes" ]; then echo "$nova já está no ar"; exit 0; fi

cd "$pacotes"
[ -f "$pacote" ] || { echo "não achei $pacote" >&2; exit 1; }
`;
const SOMA = `grep -F "  $pacote" SOMAS | sha256sum --check --status || {
  echo "a soma de $pacote não confere" >&2
  exit 1
}
`;
const FIM_DO_ROTEIRO = `
# o :? encerra o script se a variável estiver vazia
rm -rf "\${versoes:?}/$nova"
mkdir "$versoes/$nova"
# na sua máquina, acrescente --no-same-permissions
tar -xzf "$pacote" --no-same-owner -C "$versoes/$nova" || {
  echo "não consegui abrir $pacote" >&2
  exit 1
}

trap voltar INT TERM HUP
trocar "$nova" || true
responde "$nova" || voltar
echo "no ar: $nova (antes: $antes)"
`;

const OFICINA: ShellSetup = {
  users: [CONTA],
  cwd: "/home/ana/balsa",
  dirs: [{ path: "/home/ana/pacotes" }],
  files: {
    ...PAR,
    "/home/ana/balsa/publicar.sh": {
      mode: "0744",
      content: `${TOPO}${FUNCOES_POR_FAZER}${ANTES}# FALTA 4: se a soma de $pacote não confere, avisar e sair com 1\n${FIM_DO_ROTEIRO}`,
    },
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

/** Roda o script instalado e guarda o código de saída em `c`. */
const roda = (args: string) => `/opt/balsa/publicar.sh ${args} >/dev/null 2>&1; c=$?`;
const atende = (v: string) =>
  `sleep 2; grep -qx VERSAO=${v} /etc/balsa/bilhete.conf && [ "$(curl -fs http://127.0.0.1:8080/versao)" = ${v} ]`;
/** A pessoa testa à vontade antes: cada conferência parte da 1.4.0 no ar. */
const PARTIDA =
  "printf 'PORTA=8080\\nVERSAO=1.4.0\\n' > /etc/balsa/bilhete.conf; systemctl reset-failed bilhete; systemctl restart bilhete; sleep 2";
const PID = "systemctl show -p MainPID --value bilhete";

const COMECO: ShellSetup = {
  users: [CONTA],
  cwd: "/home/ana/balsa",
  files: {
    ...PAR,
    "/home/ana/balsa/publicar.sh": {
      mode: "0744",
      content: `#!/bin/bash
# Uso: sudo /opt/balsa/publicar.sh VERSAO
# Sai com 2 se foi chamado do jeito errado.
set -euo pipefail

# recuse aqui

echo "vou publicar $1"
`,
    },
  },
  services: [NO_AR],
};
/** Chama o roteiro da pessoa com argumentos ruins: código 2, nada na saída comum, algo no erro. */
const recusa = (args: string) =>
  `s=$(bash /home/ana/balsa/publicar.sh ${args} 2>/tmp/erro); [ $? -eq 2 ] && [ -z "$s" ] && [ -s /tmp/erro ]`;

export const lesson: Lesson = {
  topicId: "dv-script-de-publicacao",
  opening:
    "`pronto!` É a última linha na tela do Rui, às 4h50 da véspera de feriado. No cais, a tela da venda não abre. As duas falam da mesma publicação. O script fez cada passo da folha, na ordem, sem pular nenhum. Só que o reinício falhou no meio, ninguém tinha escrito o que fazer nesse caso, e ele seguiu até a frase final. Como escrever um roteiro que saiba quando não deve dizer que deu certo?",
  goal: "No fim você tem um `publicar.sh` que recebe a versão, confere antes e depois, volta sozinho quando a nova não responde e conta, pelo código de saída, o que aconteceu.",
  chapters: [
    {
      id: "quatro-formas",
      title: "Quatro formas montam o resto",
      covers: [
        "dv-script-de-publicacao--do-papel-ao-arquivo",
        "dv-script-de-publicacao--quatro-formas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Você já escreveu um roteiro de três linhas: script é isso, um arquivo de texto com comandos na ordem. O que falta para a folha de publicação virar um são quatro formas de escrever. Experimente cada uma direto no terminal, onde errar custa uma linha.",
        },
        {
          k: "terminal",
          title: "Uma forma por vez",
          lines: [
            { cmd: "versao=$(curl -s http://127.0.0.1:8080/versao)" },
            { cmd: 'echo "no ar: $versao"' },
            { out: "no ar: 1.4.0" },
            { cmd: 'if [ "$versao" = 1.4.0 ]; then echo antiga; else echo outra; fi' },
            { out: "antiga" },
            { cmd: 'for n in {1..3}; do echo "pergunta $n"; sleep 1; done' },
            { out: "pergunta 1\npergunta 2\npergunta 3" },
            { cmd: 'avisar() { echo "vou para $1"; }' },
            { cmd: "avisar 1.5.0" },
            { out: "vou para 1.5.0" },
          ],
        },
        {
          k: "lista",
          items: [
            "`$( )` roda o que está dentro e entrega o que ele escreveu, para guardar num nome.",
            "`if` escolhe pelo código de saída do comando que vem depois: 0 leva ao `then`, qualquer outro ao `else`. `fi` fecha.",
            "`[ ]` é um comando que compara e sai com 0 ou 1: `=` para texto, `-eq` (igual) e `-ne` (diferente) para número. Os espaços por dentro são obrigatórios; sem eles, o shell procura um programa chamado `[1`.",
            "`for` repete o que está entre `do` e `done`, uma vez para cada valor. `{1..3}` escreve 1, 2 e 3.",
            "Uma função dá nome a um grupo de comandos. Dentro dela, `$1` é o que ela recebeu. `return 0` termina com sucesso, `return 1` com falha.",
            "No arquivo, cada `;` pode virar uma quebra de linha.",
          ],
        },
        {
          k: "texto",
          text: "Guarde o script em `~/balsa`, no Git, e dê nome no topo ao que se repete, como `conf=/etc/balsa/bilhete.conf`. Comece com cinco linhas que só mostram a versão no ar, rode, faça um commit e acrescente uma parte por vez. Quando quebrar, o defeito está no que entrou por último.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-roteiro-escreve",
            kind: "prever",
            lang: "bash",
            level: "aquecimento",
            title: "O que o roteiro escreve?",
            prompt:
              "`/versao` responde `1.4.0`. O que este roteiro escreve, linha por linha, quando é chamado com `bash ver.sh 1.5.0`?",
            code: 'mostrar() {\n  echo "olhando $1"\n}\n\natual=$(curl -s http://127.0.0.1:8080/versao)\nmostrar "$atual"\nfor n in {1..2}; do\n  if [ "$atual" = "$1" ]; then\n    echo "igual"\n  else\n    echo "diferente $n"\n  fi\ndone',
            accept: ["olhando 1.4.0\ndiferente 1\ndiferente 2"],
            hints: [
              "Há dois `$1` neste arquivo, e eles não valem a mesma coisa. Quem chamou `mostrar`, e com quê?",
              "Fora da função, `$1` é o que veio depois do nome do script.",
            ],
            explain:
              "A definição da função, no topo, não escreve nada: ela só roda quando é chamada. E o mesmo `$1` valeu 1.4.0 lá dentro e 1.5.0 aqui fora. É por isso que o script final guarda o argumento num nome próprio, `nova=$1`, logo no começo.",
          },
        },
      ],
    },
    {
      id: "recusar-cedo",
      title: "Recusar cedo, e de um lugar seguro",
      covers: [
        "dv-script-de-publicacao--versao-como-argumento",
        "dv-script-de-publicacao--onde-ele-mora",
      ],
      blocks: [
        {
          k: "texto",
          text: "A versão chega como argumento: em `publicar.sh 1.5.0`, `$1` vale 1.5.0 e `$#`, a quantidade de argumentos, vale 1. Um número de versão escrito dentro do arquivo obrigaria a editar o script a cada publicação. E o que vem de fora precisa ser conferido antes de ser usado.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "As três recusas",
          code: 'forma=\'^[0-9]+\\.[0-9]+\\.[0-9]+$\'\nif [ "$(id -u)" -ne 0 ]; then echo "rode com sudo" >&2; exit 2; fi\nif [ $# -ne 1 ]; then echo "uso: publicar.sh VERSAO" >&2; exit 2; fi\nif ! [[ $1 =~ $forma ]]; then echo "versão estranha: $1" >&2; exit 2; fi',
          notes: [
            {
              from: 1,
              text: "Um molde de texto: do começo (`^`) ao fim (`$`), três grupos de algarismos separados por ponto. O `+` quer dizer “um ou mais”.",
            },
            {
              from: 2,
              text: "`id -u` escreve o número da conta. O administrador é o 0. `>&2` manda a mensagem para o canal de erro, e `exit` termina o script com o código dado.",
            },
            {
              from: 4,
              text: "`[[ =~ ]]`, com dois colchetes, compara um texto com um molde. O `!` inverte: entra aqui se não combinar.",
            },
          ],
        },
        {
          k: "texto",
          text: "A última linha parece excesso de zelo até você lembrar que o script vai montar um caminho com esse valor e apagar a pasta que estiver lá. Com `../../etc` no lugar da versão, `/srv/bilhete/versoes/../../etc` sairia da pasta das versões.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "recuse-cedo",
            kind: "terminal",
            level: "pratica",
            title: "Recuse cedo",
            prompt:
              "O roteiro `~/balsa/publicar.sh` aceita qualquer coisa. Edite-o com `nano publicar.sh`, no lugar do comentário `# recuse aqui`, para que ele saia com 2 e uma mensagem no canal de erro quando:\n- não vier exatamente um argumento;\n- o argumento não tiver a forma de três números separados por ponto;\n- quem chama não for o administrador.\nQuando estiver tudo certo, ele continua escrevendo `vou publicar` e a versão, e sai com 0. Teste com `sudo ./publicar.sh 1.5.0; echo $?`.",
            setup: COMECO,
            goals: [
              {
                name: "sem argumento, ou com dois, sai com 2 e explica no canal de erro",
                hint: "`$#` conta os argumentos. A recusa precisa vir antes de qualquer uso de `$1`, e a mensagem leva `>&2`.",
                check: `${recusa("")} && ${recusa("1.5.0 1.6.0")}`,
              },
              {
                name: "`../../etc`, `1.5`, `1x5x0` e `v1.5.0` são recusados com 2",
                hint: "O molde precisa ir do começo ao fim, com `^` e `$`, e o ponto precisa da barra: `\\.`. Sozinho, ele vale por qualquer caractere.",
                check: ["../../etc", "1.5", "1x5x0", "v1.5.0", "1.5.0/..", "''"]
                  .map(recusa)
                  .join(" && "),
              },
              {
                name: "chamado sem `sudo`, sai com 2 e explica no canal de erro",
                hint: '`[ "$(id -u)" -ne 0 ]` é verdade para quem não é o administrador.',
                check:
                  'cp /home/ana/balsa/publicar.sh /tmp/p.sh; chmod 755 /tmp/p.sh; s=$(runuser -u ana -- bash /tmp/p.sh 1.5.0 2>/tmp/erro); [ $? -eq 2 ] && [ -z "$s" ] && [ -s /tmp/erro ]',
              },
              {
                name: "com uma versão bem escrita, segue e sai com 0",
                hint: "Experimente também 2.10.3: cada parte pode ter mais de um algarismo.",
                check:
                  '[ "$(bash /home/ana/balsa/publicar.sh 1.5.0 2>&1)" = "vou publicar 1.5.0" ] && [ "$(bash /home/ana/balsa/publicar.sh 2.10.3 2>&1)" = "vou publicar 2.10.3" ] && bash /home/ana/balsa/publicar.sh 2.10.3 >/dev/null',
              },
            ],
            solution: [
              'cat > ~/balsa/publicar.sh <<\'FIM\'\n#!/bin/bash\n# Uso: sudo /opt/balsa/publicar.sh VERSAO\n# Sai com 2 se foi chamado do jeito errado.\nset -euo pipefail\nforma=\'^[0-9]+\\.[0-9]+\\.[0-9]+$\'\n\nif [ "$(id -u)" -ne 0 ]; then echo "rode com sudo" >&2; exit 2; fi\nif [ $# -ne 1 ]; then echo "uso: publicar.sh VERSAO" >&2; exit 2; fi\nif ! [[ $1 =~ $forma ]]; then echo "versão estranha: $1" >&2; exit 2; fi\n\necho "vou publicar $1"\nFIM',
              "sudo ./publicar.sh 1.5.0; echo $?",
              "sudo ./publicar.sh ../../etc; echo $?",
              "sudo ./publicar.sh; echo $?",
            ],
            hints: [
              "Três `if`, um para cada recusa, todos terminando em `exit 2`.",
              "As linhas estão no bloco de código acima. Digite-as em vez de copiar, e teste uma por vez.",
              "Se `sudo ./publicar.sh` sem nada responder `unbound variable`, algum `$1` foi usado antes da contagem.",
            ],
            explain:
              "O código 2 ficou reservado para “você me chamou errado”, e nada foi tocado no servidor. Quem chama, pessoa ou outro script, pode corrigir e repetir sem medo.",
          },
        },
        {
          k: "texto",
          text: "Agora, onde ele mora. O script inteiro roda com `sudo`; logo, quem puder editá-lo manda na máquina. Por isso são dois lugares: você escreve em `~/balsa` e instala a cópia que roda numa pasta em que só o administrador grava. `sudo install -m 755 publicar.sh /opt/balsa/` copia e já põe a permissão. Rode com `sudo /opt/balsa/publicar.sh 1.5.0`, e instale de novo a cada mudança.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-pasta-que-sumiu",
            kind: "quiz",
            level: "pratica",
            title: "A pasta que sumiu",
            prompt:
              "O script tem a linha `pacotes=~/pacotes`. A Ana o chama com `sudo /opt/balsa/publicar.sh 1.5.0`, e ele responde que não achou o pacote. O arquivo está em `/home/ana/pacotes`, com a soma certa. O que houve?",
            options: [
              {
                text: "O `sudo` roda o script dentro de `/opt/balsa`, e lá não há pacotes",
                correct: false,
                feedback:
                  "O script começa na pasta em que você estava, e `~/pacotes` não depende dela: o til vira um caminho completo.",
              },
              {
                text: "Quem roda é o administrador, e `~` virou a pasta pessoal dele",
                correct: true,
                feedback:
                  "O script procurou em `/root/pacotes`. Com `sudo`, o til muda de dono; por isso o caminho vai inteiro.",
              },
              {
                text: "O administrador não tem permissão para ler a pasta pessoal da Ana",
                correct: false,
                feedback: "Nesta máquina, ele lê tudo. O erro foi de endereço, e não de chave.",
              },
              {
                text: "Faltou `chmod u+x` no pacote para o script conseguir abri-lo",
                correct: false,
                feedback:
                  "Pacote é lido, e não executado. E a mensagem diz que ele não foi achado, bem antes de tentar abrir.",
              },
            ],
            hints: ["`sudo whoami` responde o quê? E qual é a pasta pessoal dessa conta?"],
            explain:
              "Escreva `pacotes=/home/ana/pacotes`, com o seu usuário no lugar de `ana`. O mesmo cuidado vale para qualquer caminho num arquivo que será rodado por outra conta.",
          },
        },
      ],
    },
    {
      id: "a-rede-tem-buracos",
      title: "Uma rede de segurança com buracos",
      covers: ["dv-script-de-publicacao--parar-no-primeiro-erro"],
      blocks: [
        {
          k: "texto",
          text: "O script do Rui seguiu depois da falha porque esse é o comportamento normal: o shell roda a próxima linha, aconteça o que acontecer. `set -euo pipefail`, logo depois do `#!`, muda isso em três partes.",
        },
        {
          k: "lista",
          items: [
            "`-e`: um comando falhou, o script para ali, com o código daquele comando.",
            "`-u`: usar uma variável que não existe vira erro. Um nome digitado errado deixa de valer texto vazio.",
            "`-o pipefail`: numa sequência com `|`, a falha de qualquer parte conta, e não só a da última.",
          ],
        },
        {
          k: "texto",
          text: "Os buracos existem de propósito. Um comando dentro do teste de um `if`, ou antes de `&&` e `||`, pode falhar sem parar nada: ali você está perguntando, e “não” é uma resposta. O detalhe que pega gente experiente é que isso vale para tudo o que roda dentro de uma função chamada nesses lugares.",
        },
        {
          k: "terminal",
          title: "O -e desligado dentro da função",
          lines: [
            { cmd: "cat furo.sh" },
            {
              out: '#!/bin/bash\nset -euo pipefail\ntrocar() {\n  false\n  echo "segui mesmo assim"\n}\nif trocar; then echo "deu certo"; fi',
            },
            { cmd: "bash furo.sh" },
            { out: "segui mesmo assim\ndeu certo" },
          ],
        },
        {
          k: "texto",
          text: "`false` é um comando que só sabe falhar. Aqui ele falhou, a função continuou, e quem decidiu o resultado foi o `echo` do fim. Trate o `set` como uma rede de segurança, boa para o que você não previu. O que você previu merece uma conferência escrita.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-a-falha-passa",
            kind: "achar-linha",
            lang: "bash",
            level: "pratica",
            title: "Onde a falha passa",
            prompt:
              "Este é o script do Rui, já com o `set`. Em duas linhas, um passo importante pode falhar e mesmo assim o roteiro segue adiante. Marque as duas.",
            code: '#!/bin/bash\nset -euo pipefail\nnova=$1\ncd /home/ana/pacotes\nsha256sum -c --status SOMAS || echo "soma estranha"\ntar -xzf "bilhete-$nova.tar.gz" --no-same-owner -C "/srv/bilhete/versoes/$nova"\nsed -i "s/^VERSAO=.*/VERSAO=$nova/" /etc/balsa/bilhete.conf\nif systemctl restart bilhete; then echo "reiniciou"; fi\necho "pronto! $nova no ar"',
            lines: [5, 8],
            hints: [
              "Procure os dois lugares em que uma falha é tratada como resposta: teste de `if` e antes de `||`.",
              "Na linha do `||`, o que o script faz depois de escrever “soma estranha”?",
            ],
            explain:
              "Na primeira, o aviso é escrito e o pacote suspeito é aberto assim mesmo: faltou um `exit 1` junto da mensagem. Na segunda, o reinício que falha só deixa de escrever “reiniciou”, e a frase final sai do mesmo jeito. Repare que ela também não pergunta nada ao serviço.",
          },
        },
      ],
    },
    {
      id: "antes-da-troca",
      title: "Tudo o que pode falhar vem antes",
      covers: ["dv-script-de-publicacao--uma-por-vez", "dv-script-de-publicacao--conferir-antes"],
      blocks: [
        {
          k: "texto",
          text: "Até a troca do ponteiro, o passageiro não percebe nada. Então empurre para antes dela tudo o que pode dar errado. A primeira conferência é se há mais alguém publicando: duas pessoas juntas trocariam o ponteiro uma da outra.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Uma por vez, e o ponteiro bate com o serviço?",
          code: 'exec 9< /srv/bilhete/versoes\nflock -n 9 || { echo "já há uma publicação em andamento" >&2; exit 1; }\n\nantes=$(sed -n \'s/^VERSAO=//p\' "$conf")\nno_ar=$(curl -fs -m 2 "$url/versao" || true)\nif [ "$no_ar" != "$antes" ]; then\n  echo "o ponteiro diz $antes e o serviço responde \'$no_ar\': chame alguém" >&2\n  exit 3\nfi',
          notes: [
            {
              from: 1,
              to: 2,
              text: "Abre a pasta sob o número 9 e tenta pegar a trava dela. `-n` é não esperar: se outra pessoa já tem a trava, falha na hora. As chaves juntam a mensagem e a saída.",
            },
            {
              from: 4,
              text: "`sed` edita texto por regras. Esta acha a linha que começa com `VERSAO=`, tira esse começo e escreve o que sobrou.",
            },
            {
              from: 5,
              text: "`|| true` impede que um serviço mudo encerre o script nesta linha. O texto fica vazio, não bate com o ponteiro, e a comparação chama gente.",
            },
          ],
        },
        {
          k: "texto",
          text: "A trava some quando o script termina, mesmo que ele caia. Não a ponha no arquivo de configuração: `sed -i` troca o arquivo por outro, e a segunda pessoa travaria o novo sem esperar a primeira. E, se o ponteiro e o serviço discordam, alguma publicação parou no meio. O script não tem como saber qual dos dois está certo, então chama gente.",
        },
        {
          k: "texto",
          text: "Depois vêm o pacote e a soma, que você completa no exercício. Por último, abrir numa pasta nova, limpando antes a sobra de uma tentativa anterior com `rm -rf`. Por isso a versão que já está no ar é tratada mais cedo: apagar a pasta dela derrubaria o serviço.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "confira-o-pacote",
            kind: "lacunas",
            lang: "bash",
            level: "pratica",
            title: "Confira o pacote",
            prompt:
              "Complete o trecho que confere o pacote. O arquivo `SOMAS` tem uma linha por pacote; o `grep` separa a do que será instalado e a entrega ao `sha256sum`. Em qualquer falha, o script sai com o código de “não publicou, a antiga segue no ar”, que é 1. Se o `tar` falhasse sozinho, sairia com 2, que aqui quer dizer outra coisa.",
            template:
              'cd "$pacotes"\n[ -f "$pacote" ] || { echo "não achei $pacote" >&2; exit {{1}}; }\ngrep -F "  {{2}}" SOMAS | sha256sum --check --status {{3}} {\n  echo "a soma não confere" {{4}}\n  exit 1\n}\ntar -xzf "$pacote" --no-same-owner -C "$versoes/$nova" || {\n  echo "não consegui abrir o pacote" >&2\n  exit 1\n}',
            blanks: [
              { accept: ["1"] },
              {
                accept: [
                  "$pacote",
                  `\${pacote}`,
                  "bilhete-$nova.tar.gz",
                  `bilhete-\${nova}.tar.gz`,
                ],
              },
              { accept: ["||"] },
              { accept: [">&2", "1>&2", "> &2"] },
            ],
            hints: [
              "`[ -f ]` pergunta se o arquivo existe. As chaves depois do `||` rodam quando a resposta é não.",
              "O nome do pacote já está numa variável, usada na linha de cima.",
              "A mensagem é um erro. Para que canal ela vai?",
            ],
            explain:
              "Se o pacote não estiver na lista, o `grep` não entrega nada, e o `sha256sum` recusa por falta de linha para conferir: falha do lado seguro. `sha256sum -c SOMAS`, sozinho, conferiria todos os pacotes da pasta e recusaria este por causa de outro.",
          },
        },
      ],
    },
    {
      id: "trocar-e-provar",
      title: "A troca e a prova",
      covers: ["dv-script-de-publicacao--trocar", "dv-script-de-publicacao--conferir-depois"],
      blocks: [
        {
          k: "texto",
          text: "A troca é uma função porque serve duas vezes, na ida e na volta. A conferência também.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Duas funções",
          code: `${FUNCOES.slice(1, FUNCOES.indexOf("\nvoltar()")).trimEnd()}`,
          notes: [
            {
              from: 2,
              text: "Troca, dentro do arquivo, a linha que começa com `VERSAO=`. É o que você fazia no `nano`.",
            },
            {
              from: 3,
              text: "O systemd recusa a sexta partida em dez segundos. Zerar a contagem evita que a recusa caia justo na volta.",
            },
            { from: 8, text: "Dez voltas. `_` é o nome de uma variável que ninguém vai usar." },
            {
              from: 9,
              text: "`-m 2` desiste depois de dois segundos. As duas respostas são exigidas.",
            },
          ],
        },
        {
          k: "texto",
          text: "Por que não esperar cinco segundos e perguntar uma vez? Porque cinco sobram quando o serviço sobe em um, e faltam no dia em que a máquina está lenta, e aí o script desfaz uma publicação boa. E por que exigir `/versao`, se `/saude` já respondeu? Porque um pacote chamado 1.7.0 pode ter os arquivos da 1.5.0 dentro: saudável, e errado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ignorar-a-falha",
            kind: "quiz",
            level: "pratica",
            title: "Ignorar a falha?",
            prompt:
              'O script tem `set -euo pipefail`, e as linhas da troca são `trocar "$nova" || true` e, em seguida, `responde "$nova" || voltar`. Alguém sugere tirar o `|| true`, “para não esconder erro”. O que acontece no dia em que o reinício falhar?',
            options: [
              {
                text: "Nada muda, porque `responde` vem depois e percebe a falha",
                correct: false,
                feedback:
                  "Perceberia, se chegasse a rodar. Com `-e`, o script termina na linha de cima.",
              },
              {
                text: "O script volta sozinho para a versão anterior, só que mais cedo",
                correct: false,
                feedback: "O `-e` só encerra. Quem volta é a função `voltar`, e ninguém a chamou.",
              },
              {
                text: "O script para ali, com o ponteiro já trocado e o serviço caído",
                correct: true,
                feedback:
                  "É a pane da abertura com outra roupa: parou, mas no pior lugar possível.",
              },
              {
                text: "O systemd repõe o ponteiro antigo quando a partida falha",
                correct: false,
                feedback:
                  "Ele tenta subir o programa de novo, com o ponteiro que encontrar. Do arquivo de configuração ele não cuida.",
              },
            ],
            hints: ["Em que linha o script termina? O que já tinha sido alterado até ali?"],
            explain:
              "Ignorar um código de saída está certo quando logo depois vem uma prova melhor. Aqui vem: perguntar ao serviço. Sem essa segunda linha, o `|| true` seria só um jeito de não saber.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pior-caso",
            kind: "numero",
            level: "desafio",
            title: "O pior caso",
            prompt:
              "A versão nova sobe e trava: aceita o pedido e nunca responde. Em cada uma das dez voltas de `responde`, a primeira pergunta gasta os 2 segundos do prazo e falha, então a segunda nem é feita; depois vem o `sleep 1`. Quantos segundos até o script desistir e chamar `voltar`?",
            answer: 30,
            tolerance: 1,
            unit: "s",
            hints: [
              "Some o que acontece numa volta e multiplique por dez.",
              "O `&&` só faz a segunda pergunta se a primeira deu certo.",
            ],
            explain:
              "São 10 × (2 + 1) = 30 segundos, e não dez. “Dez tentativas” e “dez segundos” só coincidem quando a recusa é imediata. Sem o `-m 2`, uma resposta presa seguraria o script por tempo indefinido, com o passageiro esperando. Anote o número na folha, para ninguém achar que o script travou.",
          },
        },
      ],
    },
    {
      id: "voltar-e-avisar",
      title: "Voltar, e contar que voltou",
      covers: [
        "dv-script-de-publicacao--voltar-e-avisar",
        "dv-script-de-publicacao--para-as-tres-da-manha",
      ],
      blocks: [
        {
          k: "codigo",
          lang: "bash",
          title: "A volta",
          code: `${FUNCOES.slice(FUNCOES.indexOf("voltar()")).trimEnd()}\n\ntrap voltar INT TERM HUP\ntrocar "$nova" || true\nresponde "$nova" || voltar\necho "no ar: $nova (antes: $antes)"`,
          notes: [
            {
              from: 2,
              to: 3,
              text: "Desligam a parada no erro e os avisos de interrupção. Daqui em diante, nada pode encerrar o script antes da volta.",
            },
            {
              from: 14,
              text: "`trap` combina de antemão: se chegar um destes avisos, chame `voltar`.",
            },
          ],
        },
        {
          k: "texto",
          text: "Uma publicação também acaba quando alguém aperta Ctrl+C (`INT`), encerra o script com `kill` (`TERM`) ou fecha a janela (`HUP`). Se for entre a troca e a prova, o ponteiro fica numa versão que ninguém conferiu. O `trap` cobre esse intervalo. Com a janela fechada, até um `echo` falha, por não ter onde escrever; é o que o `PIPE` e o `set +e` evitam. É também por isso que o `sudo` fica do lado de fora: sem janela, ele não teria onde pedir a senha.",
        },
        {
          k: "texto",
          text: "Voltar não é sucesso. O pedido era pôr a versão nova no ar, e ela não está. Se o script saísse com 0, quem o chamou registraria a publicação como feita. Daí um código para cada situação, com o significado escrito no comentário do topo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-codigo-ele-devolve",
            kind: "associar",
            level: "pratica",
            title: "Que código ele devolve?",
            prompt: "Ligue cada desfecho ao código com que `publicar.sh` deve terminar.",
            pairs: [
              { left: "Pediram a 1.5.0, e é ela que responde", right: "`0`" },
              { left: "A 1.6.0 não respondeu, e a 1.4.0 está de volta", right: "`1`" },
              { left: "Esqueceram de dizer o número", right: "`2`" },
              { left: "Nem a nova nem a antiga atende", right: "`3`" },
            ],
            hints: [
              "O comentário do topo, na ordem: no ar; não publicou e a antiga segue; chamada errada; precisa de gente.",
            ],
            explain:
              "Os três últimos são falhas, e pedem reações diferentes: olhar o registro da versão nova com calma, corrigir o que foi digitado, acordar alguém agora. Um código só para tudo obrigaria a ler a tela para descobrir qual.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Para quem escreveu",
            verdict: "evite",
            text: "Às três da manhã, erro de quê? E agora?",
            code: { lang: "texto", code: "erro\nrollback...\npronto!" },
          },
          right: {
            title: "Para quem acabou de acordar",
            verdict: "prefira",
            text: "Nome, valor e estado final.",
            code: {
              lang: "texto",
              code: "voltando para 1.4.0\n1.6.0 não entrou; 1.4.0 continua no ar",
            },
          },
        },
      ],
    },
    {
      id: "quebrar-de-proposito",
      title: "Quebrar de propósito",
      covers: ["dv-script-de-publicacao--quebrar-de-proposito"],
      blocks: [
        {
          k: "texto",
          text: "Um script de publicação testado só com uma versão boa é um script não testado: o caminho que importa é o outro. Provoque cada acidente e faça três perguntas: qual foi o código de saída, para onde o ponteiro aponta e o que `/versao` responde.",
        },
        {
          k: "lista",
          items: [
            "Sem argumento, e com uma versão que não existe.",
            "Pacote alterado depois da soma.",
            "Versão doente, sem `/saude`.",
            "A mesma versão duas vezes.",
            "Dois scripts ao mesmo tempo, em duas janelas.",
            "Ctrl+C no meio, e janela fechada no meio. Use a 1.6.0, que dá uns dez segundos para agir.",
          ],
        },
        {
          k: "texto",
          text: "Dois deles ficam para a sua máquina, porque o terminal do site não faz: fechar a janela no meio, e passar antes o `shellcheck publicar.sh`, uma ferramenta que lê o script e acha aspas faltando e condição escrita errada. Instale com `sudo apt install shellcheck`. Lá, o `tar` também leva `--no-same-permissions`, como na folha.",
        },
        {
          k: "pense",
          question:
            "O reinício deu certo, mas um processo antigo, iniciado à mão, continua ocupando a porta 8080 com os arquivos da 1.4.0. O script pergunta `/saude`, e a resposta é `ok`. Ele vai dizer que publicou a 1.5.0?",
          answer:
            "Não, graças à segunda pergunta: `/versao` responde 1.4.0, diferente do que foi pedido. Depois de dez tentativas ele troca de volta, recebe 1.4.0 e sai com 1. O intruso continua lá, mas ninguém foi enganado, e o registro do serviço mostra `Address already in use`.",
        },
        {
          k: "texto",
          text: "Cada defeito que você achar assim vira uma correção pequena e um commit com o motivo. Daqui a um ano, a linha do `reset-failed` vai parecer inútil para alguém com vontade de arrumar a casa. A mensagem do commit é o que vai salvá-la.",
        },
      ],
    },
  ],
  challenge: {
    id: "publicar-e-voltar",
    kind: "terminal",
    level: "desafio",
    title: "Publicar e voltar sozinho",
    prompt:
      "`~/balsa/publicar.sh` está pela metade. Do jeito que está, ele diz que publicou sem ter trocado nada. O começo, as recusas, a trava e o final estão prontos; faltam quatro partes, marcadas com `FALTA`:\n- 1: `trocar`, que põe a versão no ponteiro e reinicia;\n- 2: `responde`, que pergunta `/saude` e `/versao` até dez vezes;\n- 3: `voltar`, que repõe a versão de antes e termina com 1, ou com 3 se nem ela responde;\n- 4: a conferência da soma, que recusa com 1.\nEm `~/pacotes` há 1.4.0, 1.5.0 e a 1.6.0, que está doente. A linha com `:` não faz nada; troque-a. Instale o resultado em `/opt/balsa/`, de modo que só o administrador possa alterá-lo.",
    setup: OFICINA,
    goals: [
      {
        name: "`/opt/balsa/publicar.sh` pode ser executado, e a Ana não pode alterá-lo",
        hint: "De dentro de `~/balsa`: `sudo install -m 755 publicar.sh /opt/balsa/`. Um link para a sua pasta não serve: quem altera o original altera o que roda.",
        check:
          "f=/opt/balsa/publicar.sh; [ -x $f ] && ! runuser -u ana -- test -w $f && [ ! -L $f ]",
      },
      {
        name: "publica a 1.5.0, sai com 0 e deixa a pasta da 1.4.0 intacta",
        hint: "Se o ponteiro não mudou, falta `trocar`. Instalou de novo depois da última edição?",
        check: `${PARTIDA}; ${roda("1.5.0")}; [ $c -eq 0 ] && ${atende("1.5.0")} && [ "$(curl -fs http://127.0.0.1:8080/)" = "bilhete 1.5.0" ] && cd /srv/bilhete/versoes/1.4.0 && grep -qx 1.4.0 versao && grep -qx 'bilhete 1.4.0' index.html && grep -qx ok saude`,
      },
      {
        name: "publica uma versão que nunca viu, mesmo com o serviço demorando a subir",
        hint: "Nenhum número de versão pode estar escrito no script. E uma espera fixa e curta desiste de um serviço que leva alguns segundos: pergunte várias vezes.",
        check: `${PARTIDA}; /opt/entrega/montar.sh 2.13.7 2.13.7 && sed -i '2i sleep 5' /opt/balsa/bilhete.sh || exit 1; ${roda("2.13.7")}; [ $c -eq 0 ] && ${atende("2.13.7")}`,
      },
      {
        name: "com a 1.6.0, doente, volta para a 1.4.0 e sai com 1",
        hint: "Rode `sudo /opt/balsa/publicar.sh 1.6.0; echo $?`. Voltar e sair com 0 diria que publicou.",
        check: `${PARTIDA}; ${roda("1.6.0")}; [ $c -eq 1 ] && ${atende("1.4.0")}`,
      },
      {
        name: "um pacote 1.7.0 com os arquivos da 1.5.0 dentro não passa",
        hint: "Ele responde `ok` em `/saude`. Compare `/versao` com o que foi pedido.",
        check: `${PARTIDA}; /opt/entrega/montar.sh 1.7.0 1.5.0 || exit 1; ${roda("1.7.0")}; [ $c -eq 1 ] && ${atende("1.4.0")}`,
      },
      {
        name: "com pacote inexistente, alterado ou fora do `SOMAS`, sai com 1 sem tocar no serviço",
        hint: "A conferência da soma vem antes de abrir o pacote e de trocar. O reinício também conta como tocar.",
        check: `${PARTIDA}; p=$(${PID}); ${roda("9.9.9")}; [ $c -eq 1 ] || exit 1; cd /home/ana/pacotes; cp bilhete-1.5.0.tar.gz bilhete-1.5.1.tar.gz; ${roda("1.5.1")}; [ $c -eq 1 ] || exit 1; cp SOMAS /tmp/somas; /opt/entrega/montar.sh 1.5.0 1.5.0; cp /tmp/somas SOMAS; ${roda("1.5.0")}; [ $c -eq 1 ] && [ "$(${PID})" = "$p" ] && ${atende("1.4.0")} || exit 1; ${roda("1.6.0")}; [ $c -eq 1 ] && [ "$(${PID})" != "$p" ]`,
      },
      {
        name: "interrompido no meio da troca, volta para a 1.4.0 e sai com 1",
        hint: "A função `voltar` precisa trocar, conferir e terminar com `exit 1`. Não mexa na linha do `trap`.",
        check: `${PARTIDA}; /opt/balsa/publicar.sh 1.6.0 >/dev/null 2>&1 & p=$!; sleep 5; grep -qx VERSAO=1.6.0 /etc/balsa/bilhete.conf || exit 1; kill -TERM $p; wait $p; [ $? -eq 1 ] && ${atende("1.4.0")}`,
      },
      {
        name: "se nem a versão de antes responde, sai com 3",
        hint: "Depois de trocar para `$antes`, pergunte de novo, com a mesma função.",
        check: `${PARTIDA}; rm /srv/bilhete/versoes/1.4.0/saude; ${roda("1.6.0")}; [ $c -eq 3 ]`,
      },
      {
        name: "as recusas que já estavam prontas continuam valendo",
        hint: "Sem argumento ou com `../x`, sai com 2. Com o ponteiro e o serviço em desacordo, sai com 3. Se alguma falhou, compare o começo do arquivo com o original.",
        check: `${PARTIDA}; ${roda("")}; [ $c -eq 2 ] || exit 1; ${roda("../x")}; [ $c -eq 2 ] || exit 1; ${roda("1.4.0")}; [ $c -eq 0 ] || exit 1; sed -i s/1.4.0/1.3.0/ /etc/balsa/bilhete.conf; ${roda("1.5.0")}; [ $c -eq 3 ]`,
      },
    ],
    solution: [
      `cat > ~/balsa/publicar.sh <<'FIM'\n${TOPO}${FUNCOES}${ANTES}${SOMA}${FIM_DO_ROTEIRO}FIM`,
      "sudo install -m 755 publicar.sh /opt/balsa/",
      "sudo /opt/balsa/publicar.sh 1.5.0; echo $?",
      "sudo /opt/balsa/publicar.sh 1.6.0; echo $?",
      "curl -fsS http://127.0.0.1:8080/versao",
    ],
    hints: [
      "Faça uma parte por vez, com `nano publicar.sh`, e instale de novo antes de cada teste. Comece por `trocar`: com ela pronta, a 1.5.0 já entra no ar.",
      "`responde` e `voltar` usam o `$1` e o `$antes`. As duas funções completas estão nos capítulos da prova e da volta.",
      'A soma: `grep -F "  $pacote" SOMAS | sha256sum --check --status`, seguida de `||` e das chaves com a mensagem e `exit 1`.',
    ],
    explain:
      "Este script publicou um número que ninguém tinha escrito nele, recusou o que não devia instalar, voltou quando a prova não veio e disse a verdade em cada saída. O caminho da primeira aula ainda tem uma pessoa em cada passagem: alguém junta, alguém monta, alguém chama. As próximas fases tiram essas esperas uma a uma, e todas terminam chamando algo parecido com o que você acabou de escrever.",
  },
  recap: [
    "Quatro formas bastam: `$( )` guarda, `if` escolhe, `for` repete, a função dá nome.",
    "Recuse cedo o argumento errado. Rode uma cópia instalada onde só o administrador grava.",
    "`set -euo pipefail` é rede de segurança: dentro de `if`, `&&` e `||`, a falha passa.",
    "Trava, ponteiro, pacote e soma são conferidos antes da troca, quando errar não custa nada ao passageiro.",
    "Depois da troca, pergunte `/saude` e `/versao` várias vezes. Se não vier, volte e saia com 1.",
    "Teste os acidentes: código de saída, ponteiro e resposta do serviço, um por um.",
  ],
};
