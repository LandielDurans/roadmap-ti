import type { Lesson } from "@/domain/lesson";

// Só a metade pública das chaves, geradas para esta aula. As privadas foram apagadas.
const CHAVE_ANA =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOfLwDNIqts49eqo7QjEw/whiw4PLxHsHDXl+KCN0YHH ana@notebook";
const CHAVE_DAVI =
  "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPe8ktuoUJaTZ8Onn/SqoHfuNA3q8bzwf9CNmm/pkNsC davi@notebook";
const [, BLOCO_ANA = ""] = CHAVE_ANA.split(" ");
const [, BLOCO_DAVI = ""] = CHAVE_DAVI.split(" ");

/** Cria uma chave de prova e a coloca na conta, para o objetivo entrar de verdade por ela. */
const entraComChave = (conta: string, casa: string) =>
  `rm -f /tmp/p /tmp/p.pub; ssh-keygen -q -t ed25519 -N '' -f /tmp/p; [ -d ${casa}/.ssh ] || install -d -m 700 -o ${conta} ${casa}/.ssh; [ -f ${casa}/.ssh/authorized_keys ] || { : > ${casa}/.ssh/authorized_keys; chown ${conta} ${casa}/.ssh/authorized_keys; chmod 600 ${casa}/.ssh/authorized_keys; }; { echo; cat /tmp/p.pub; } >> ${casa}/.ssh/authorized_keys; ssh -i /tmp/p -o BatchMode=yes -o StrictHostKeyChecking=no ${conta}@localhost true`;

/** O SSH recusa senha desta conta: a resposta só oferece chave. */
const soChave = (conta: string) =>
  `ssh -o BatchMode=yes -o StrictHostKeyChecking=no -o PubkeyAuthentication=no ${conta}@localhost true 2>&1 | grep -q '(publickey)'`;
/** Um bloco `Match` que religa a senha para alguém. O simulador lê o bloco e não o aplica. */
const MATCH_COM_SENHA =
  'awk \'FNR == 1 { m = 0 } { sub(/=/, " ") } tolower($1) == "match" { m = 1 } m && tolower($1) ~ /^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin)$/ && tolower($2) == "yes" { f = 1 } END { exit !f }\' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf';

const UNIDADE = (descricao: string, programa: string) => `[Unit]
Description=${descricao}
After=network.target

[Service]
ExecStart=/opt/${programa}/iniciar.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
`;

export const lesson: Lesson = {
  topicId: "cs-hardening",
  opening:
    "O servidor da agenda foi instalado numa tarde, há dois anos. Funcionou, e ninguém mexeu mais. Hoje ele escuta em cinco portas. Duas você sabe explicar. Numa das outras três roda o catálogo de exemplo que veio com a instalação, como root, e alguém de fora acabou de abrir a página dele. Quem deixou aquilo ligado?",
  goal: "No fim você mede um servidor, corta o que sobra, deixa o SSH só com chave sem se trancar para fora e tira poder de um serviço, com a prova de antes e depois.",
  chapters: [
    {
      id: "a-linha-de-base",
      title: "Escreva o que é normal antes de mexer",
      covers: ["cs-hardening--linha-de-base"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém deixou de propósito. O sistema vem pronto para funcionar em qualquer lugar, e isso inclui serviço, conta e permissão que o seu caso não usa. Endurecer é tirar esse excesso. O primeiro passo não muda nada na máquina: é escrever como ela deveria ser. Sem isso, você aplica uma lista da internet e descobre em produção o que ela quebrou.",
        },
        {
          k: "texto",
          text: "Não parta do zero. Os CIS Benchmarks são guias de configuração por sistema e versão, escritos em consenso por quem opera e audita. O nível 1 reúne o que se aplica rápido com pouco impacto. O nível 2 é defesa em profundidade, e pode atrapalhar o uso se entrar sem cuidado. A Microsoft publica as próprias linhas de base para o Windows. Escolha uma, marque o que vale para a função daquela máquina e escreva o resto como exceção.",
        },
        {
          k: "tabela",
          caption: "Três linhas da linha de base do servidor da agenda",
          head: ["Item", "Hoje", "Deveria ser", "Exceção"],
          rows: [
            ["SSH aceita senha", "Sim", "Não", "Nenhuma"],
            ["Portas abertas para a rede", "22, 3306, 631, 8080, 8081", "22 e 8080", "Nenhuma"],
            [
              "Partição `/tmp` sem execução",
              "Não",
              "Sim",
              "Instalador do laboratório usa `/tmp`. Dono: Davi. Vence em 30/06",
            ],
          ],
        },
        {
          k: "texto",
          text: 'Repare na primeira linha: ela diz a mesma coisa que um item do guia, com o seu valor de hoje ao lado. É esse "hoje" que falta em quase toda lista de recomendações. Com ele, cada mudança tem um antes, e o trabalho pode ser feito em pedaços: dez itens nesta semana, dez na outra, sempre sabendo quanto falta.',
        },
        {
          k: "texto",
          text: 'A quarta coluna vale tanto quanto as outras. Uma regra que não cabe no seu caso vira exceção com motivo, dono e data. Sem registro, ela vira uma diferença que o próximo auditor acha, ninguém explica e alguém "corrige" numa sexta à noite.',
        },
      ],
    },
    {
      id: "o-que-nao-existe",
      title: "O que não existe não precisa de correção",
      covers: ["cs-hardening--reduzir-superficie", "cs-hardening--atualizacao-automatica"],
      blocks: [
        {
          k: "texto",
          text: "Cada programa ligado é código que alguém precisa atualizar e que alguém pode atacar. Comece pelas portas: `sudo ss -tulpn` lista quem espera conexão, em TCP e em UDP, e qual programa está por trás. Leia o endereço antes da porta. `127.0.0.1` só atende a própria máquina. `0.0.0.0` atende todo mundo que chega até ela. `[::]` é o mesmo em IPv6, e `*` vale para os dois: uma porta aberta só em `[::]` também está aberta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "portas-sem-motivo",
            title: "Quem está aí sem motivo?",
            level: "aquecimento",
            prompt:
              "Este servidor tem uma função: um site atrás do nginx, com o banco PostgreSQL na mesma máquina. A administração é por SSH. Marque as linhas de quem atende a rede e não faz parte disso.",
            lang: "texto",
            code: `Endereço local     Programa
0.0.0.0:22         sshd
0.0.0.0:443        nginx
127.0.0.1:5432     postgres
0.0.0.0:3306       mysqld
0.0.0.0:631        cupsd
127.0.0.53:53      systemd-resolve
0.0.0.0:8081       java`,
            lines: [5, 6, 8],
            hints: [
              "Duas perguntas para cada linha: atende a rede? faz parte da função?",
              "O banco do site é o PostgreSQL. Quem começa com 127 só fala com a própria máquina.",
            ],
            explain:
              "Um segundo banco esquecido, o serviço de impressão e um Java que ninguém reconhece. Antes de desligar, descubra o dono: pare o serviço, espere e só então remova o pacote. Os dois que escutam em 127 ficam. O PostgreSQL ali está certo, porque só o site ao lado precisa dele.",
          },
        },
        {
          k: "texto",
          text: "Leia também a porta que não aparece. Um serviço em `127.0.0.1` está protegido da rede, mas qualquer programa da máquina fala com ele, inclusive um invadido. Por isso o banco local continua precisando de senha. E o `ss` só mostra o que está escutando agora: um serviço que sobe de madrugada para uma tarefa não aparece às dez da manhã. Confira os que sobem sozinhos com `systemctl list-unit-files --state=enabled`.",
        },
        {
          k: "texto",
          text: "Para cortar, `systemctl disable --now` para agora e não sobe mais no boot. Remover o pacote é melhor ainda, porque um serviço parado volta quando alguém o liga por engano. Faça o mesmo com contas: a do consultor de 2023, a de teste, a de um programa que já saiu.",
        },
        {
          k: "texto",
          text: "O que fica precisa se atualizar sem depender da sua memória. O Ubuntu já instala correções de segurança sozinho, uma vez por dia. Só que ele não reinicia a máquina quando o kernel muda: o kernel novo fica no disco e o velho, com a falha, continua rodando. Combine uma janela e deixe marcado. Desde a versão 24.04, os serviços que usavam uma biblioteca trocada são reiniciados por conta própria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "atualize-sem-mim",
            title: "Atualize sem mim",
            level: "pratica",
            prompt:
              "Configure o servidor da agenda para buscar a lista de pacotes e instalar as correções todo dia, e para reiniciar sozinho, quando for preciso, às 4h30. Nas duas primeiras linhas o valor é o intervalo em dias, e `0` desliga. Na terceira, `true` ou `false`.",
            lang: "texto",
            template: `APT::Periodic::Update-Package-Lists "{{1}}";
APT::Periodic::Unattended-Upgrade "{{2}}";
Unattended-Upgrade::Automatic-Reboot "{{3}}";
Unattended-Upgrade::Automatic-Reboot-Time "{{4}}";`,
            blanks: [
              { accept: ["1"] },
              { accept: ["1"] },
              { accept: ["true"], ignoreCase: true },
              { accept: ["04:30", "4:30"] },
            ],
            hints: [
              "Todo dia é um intervalo de um dia.",
              "O horário vai com dois-pontos, no formato de 24 horas.",
            ],
            explain:
              "Num servidor sozinho, isso basta. Com vários, atualize um primeiro, rode o teste do serviço e só depois os outros, em horários diferentes, para o defeito de uma versão não derrubar todos juntos. E um sistema que já não recebe correção não se conserta com esta configuração: planeje a troca e, até lá, deixe-o isolado da rede.",
          },
        },
      ],
    },
    {
      id: "ssh-sem-se-trancar",
      title: "SSH só com chave, e você do lado de dentro",
      covers: ["cs-hardening--ssh-endurecido"],
      blocks: [
        {
          k: "texto",
          text: "A porta 22 recebe tentativa de senha o dia inteiro. Com autenticação só por chave, adivinhar deixa de ser possível. Quatro opções fazem o serviço: `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, que fecha a outra porta por onde a senha entra, `PermitRootLogin no` e `AllowUsers` com quem precisa. Trocar a porta 22 por outra só diminui o barulho no log.",
        },
        {
          k: "texto",
          text: 'Cada pessoa tem a própria chave, com senha para destravá-la no notebook, e uma linha em `~/.ssh/authorized_keys` por aparelho. O comentário no fim da linha diz de quem ela é, e no dia da saída você sabe qual apagar. O servidor ignora esse arquivo quando outra conta pode escrever nele: uma pasta `.ssh` aberta demais é a causa mais comum de chave que "não funciona".',
        },
        {
          k: "texto",
          text: "Há duas armadilhas. A primeira: no `sshd_config`, o primeiro valor encontrado vale, e os arquivos de `/etc/ssh/sshd_config.d` são lidos em ordem alfabética, antes do resto. Imagens de nuvem costumam trazer um `50-cloud-init.conf` que liga a senha. O seu `99-seguro.conf` chega tarde e não muda nada. Pergunte ao programa, e não ao arquivo:",
        },
        {
          k: "terminal",
          title: "O valor que está valendo",
          lines: [
            {
              cmd: "echo 'PasswordAuthentication no' | sudo tee /etc/ssh/sshd_config.d/99-seguro.conf",
            },
            { out: "PasswordAuthentication no" },
            { cmd: "sudo sshd -T | grep passwordauthentication" },
            { out: "passwordauthentication yes" },
          ],
        },
        {
          k: "texto",
          text: "A segunda armadilha é a que tranca você para fora. Recarregar o SSH não derruba a sessão aberta, então ela é a sua corda. Mantenha essa janela, teste a entrada em outra e só feche a primeira depois de entrar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "na-ordem-que-nao-tranca",
            title: "Na ordem que não tranca",
            level: "aquecimento",
            prompt:
              "Você vai desligar a senha do SSH de um servidor que fica a 400 km daqui. Ponha os passos na ordem em que um erro ainda tem conserto.",
            items: [
              "Copiar a sua chave pública para o servidor",
              "Entrar pela chave, com a senha ainda ligada",
              "Escrever a configuração nova num arquivo à parte",
              "Validar o arquivo com `sshd -t`",
              "Recarregar o serviço, sem fechar a sessão atual",
              "Abrir outra janela e entrar de novo",
              "Fechar a sessão antiga",
            ],
            hints: [
              "Primeiro prove que a chave funciona. Só depois mexa na senha.",
              "Um erro de digitação na configuração aparece antes de recarregar, se você perguntar.",
            ],
            explain:
              "Cada passo prova o seguinte antes de queimar a ponte. O `sshd -t` pega erro de escrita, e não pega erro de ideia: um `AllowUsers` sem o seu nome é uma configuração válida. Quem pega isso é a segunda janela.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "so-com-chave",
            title: "Só com chave",
            level: "pratica",
            prompt:
              "Você entrou neste servidor com senha. A sua chave pública está em `~/notebook.pub`, e a do Davi já funciona. No fim:\n- A conta `ana` aceita a sua chave.\n- Ninguém entra com senha, nem por chave como `root`.\n- Só `ana` e `davi` entram. A conta `teste` fica de fora, mesmo com chave, e qualquer conta que alguém crie depois também.\n- As mudanças estão valendo no serviço, e não só no arquivo.\nConfira com `sudo sshd -t` e `sudo sshd -T`, e recarregue com `sudo systemctl reload ssh`.",
            setup: {
              users: [{ name: "davi" }, { name: "teste" }],
              dirs: [
                { path: "/home/davi/.ssh", mode: "0700", owner: "davi", group: "davi" },
                { path: "/root/.ssh", mode: "0700" },
              ],
              files: {
                "/etc/ssh/sshd_config.d/50-cloud-init.conf": {
                  content: "PasswordAuthentication yes\n",
                  mode: "0600",
                },
                "/home/davi/.ssh/authorized_keys": { content: `${CHAVE_DAVI}\n`, mode: "0600" },
                "/home/ana/notebook.pub": `${CHAVE_ANA}\n`,
              },
            },
            goals: [
              {
                name: "A sua chave abre a conta `ana`",
                check: `grep -v '^ *#' /home/ana/.ssh/authorized_keys | grep -qF '${BLOCO_ANA}' && { ${entraComChave("ana", "/home/ana")}; }`,
                hint: "A chave vai em `~/.ssh/authorized_keys`. A pasta `~/.ssh` precisa ser só sua: `chmod 700 ~/.ssh`. E `AllowUsers` precisa ter o seu nome.",
              },
              {
                name: "O serviço não aceita mais senha",
                check: `sshd -t && systemctl is-active -q ssh && ${soChave("davi")} && ${soChave("ana")} && ! ${MATCH_COM_SENHA}`,
                hint: "Se `sudo sshd -T` ainda mostra `yes`, outro arquivo de `/etc/ssh/sshd_config.d` está falando primeiro. Vale para todas as contas, sem bloco `Match` que abra exceção. Depois recarregue.",
              },
              {
                name: "O `root` não entra, nem com chave",
                check: `systemctl is-active -q ssh && ! { ${entraComChave("root", "/root")}; } 2>/dev/null`,
                hint: "O padrão, `prohibit-password`, ainda deixa o root entrar com chave. Use `PermitRootLogin no`.",
              },
              {
                name: "O Davi continua entrando, e a conta `teste` não entra",
                check: `grep -v '^ *#' /home/davi/.ssh/authorized_keys | grep -qF '${BLOCO_DAVI}' && { ${entraComChave("davi", "/home/davi")}; } && ! { ${entraComChave("teste", "/home/teste")}; } 2>/dev/null`,
                hint: "`AllowUsers` recebe os nomes na mesma linha, separados por espaço. Quem não está na lista não entra.",
              },
              {
                name: "Uma conta criada amanhã também fica de fora",
                check: `useradd -m -s /bin/bash recemchegada && ! { ${entraComChave("recemchegada", "/home/recemchegada")}; } 2>/dev/null && ! sshd -T | grep '^allowusers ' | grep -Evq '^allowusers (ana|davi)(@.*)?$'`,
                hint: "`DenyUsers teste` fecha uma conta e deixa a porta aberta para a próxima. A regra que vale é a lista de quem entra: `AllowUsers` só com `ana` e `davi`.",
              },
            ],
            solution: [
              "install -d -m 700 ~/.ssh",
              "cat ~/notebook.pub >> ~/.ssh/authorized_keys",
              "chmod 600 ~/.ssh/authorized_keys",
              "printf 'PasswordAuthentication no\\nKbdInteractiveAuthentication no\\nPermitRootLogin no\\nAllowUsers ana davi\\n' | sudo tee /etc/ssh/sshd_config.d/10-seguro.conf",
              "sudo sshd -t",
              "sudo sshd -T | grep -E '^(passwordauthentication|permitrootlogin|allowusers)'",
              "sudo systemctl reload ssh",
            ],
            hints: [
              "Comece pela chave: crie `~/.ssh` com `mkdir -m 700 ~/.ssh` e acrescente `~/notebook.pub` em `authorized_keys`.",
              "Escreva as quatro opções em `/etc/ssh/sshd_config.d/10-seguro.conf`, com `sudo nano` ou `sudo tee`. O número 10 faz o arquivo ser lido antes do 50.",
              "Terminou de escrever? `sudo sshd -t`, depois `sudo systemctl reload ssh`.",
            ],
            explain:
              "Você podia também ter editado ou apagado o `50-cloud-init.conf`, só que a nuvem pode criá-lo de novo. Um arquivo seu, com número menor, continua ganhando. Restringir a origem no firewall completa o serviço, e fica para a aula de redes.",
          },
        },
      ],
    },
    {
      id: "menos-poder",
      title: "Um serviço que só pode o que precisa",
      covers: ["cs-hardening--servico-com-pouco-poder", "cs-hardening--controle-obrigatorio"],
      blocks: [
        {
          k: "texto",
          text: "Suponha que a agenda tenha uma falha e alguém passe a executar comandos por ela. Se o serviço roda como root, acabou. Se roda com uma conta própria, o invasor herda o que aquela conta pode. O systemd deixa apertar mais, com um arquivo à parte dentro de `/etc/systemd/system`:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "agenda.service.d/poder.conf",
          code: `[Service]
User=agenda
NoNewPrivileges=yes
ProtectSystem=strict
ReadWritePaths=/var/lib/agenda
ProtectHome=yes
PrivateTmp=yes
CapabilityBoundingSet=`,
          notes: [
            {
              from: 3,
              text: "O processo e os filhos nunca ganham mais poder, nem executando um programa com `setuid`.",
            },
            {
              from: 4,
              to: 5,
              text: "O sistema de arquivos inteiro vira só leitura para o serviço, menos a pasta que ele usa.",
            },
            {
              from: 6,
              to: 7,
              text: "As pastas pessoais somem da vista dele, e o `/tmp` é só dele.",
            },
            {
              from: 8,
              text: "Vazio de propósito: nenhum pedaço do poder de root, como abrir porta abaixo de 1024.",
            },
          ],
        },
        {
          k: "texto",
          text: "O comando `systemd-analyze security` dá uma nota de exposição a cada serviço, de 0 a 10, em que menor é melhor. Aplicando as linhas uma por vez no systemd 262, a unidade da agenda saiu assim:",
        },
        {
          k: "tabela",
          caption: "Nota de exposição depois de cada linha, somando as anteriores",
          head: ["Mudança", "Nota"],
          rows: [
            ["Unidade original, como root", "9,4"],
            ["Conta própria", "9,0"],
            ["`NoNewPrivileges` e `ProtectSystem=strict`", "8,7"],
            ["`ProtectHome` e `PrivateTmp`", "8,3"],
            ["`CapabilityBoundingSet` vazio", "5,8"],
            ["Filtro de chamadas do kernel e outras seis linhas", "3,1"],
          ],
        },
        {
          k: "pense",
          question:
            "Rodar com conta própria baixou a nota só de 9,4 para 9,0. Quer dizer que é uma mudança fraca?",
          answer:
            "Não. A ferramenta conta quantas opções de isolamento estão ligadas, e não o tamanho do estrago que cada uma evita. Sair do root é a mudança que mais importa ali. Use a nota para achar o que falta e para comparar o mesmo serviço em dois momentos.",
        },
        {
          k: "texto",
          text: "Aperte aos poucos, e com um teste do lado. O `ProtectSystem=strict` quebra o programa que grava um log onde você não sabia. O filtro de chamadas do kernel quebra o que faz algo raro uma vez por mês, no fechamento. O erro aparece no `journalctl` do serviço, quase sempre como permissão negada. Cada negação é uma pergunta: ele precisa mesmo disso?",
        },
        {
          k: "texto",
          text: "Acima disso existe outra camada, o controle de acesso obrigatório: AppArmor no Ubuntu e no Debian, SELinux no Red Hat e parentes. Ele guarda um perfil por programa e diz que arquivos aquele programa toca, mesmo se rodar como root. Um servidor web invadido tenta ler a chave SSH do administrador, e o kernel nega. No SELinux, os modos se chamam enforcing, que bloqueia, e permissive, que só anota. No AppArmor, enforce e complain.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-perfil-bloqueou",
            title: "O perfil bloqueou o serviço",
            level: "pratica",
            prompt:
              "Depois de uma atualização, o servidor web parou de abrir. O log do kernel mostra que o AppArmor negou a leitura de `/etc/ssl/clinica/novo.pem`, o certificado que a equipe trocou ontem. O telefone está tocando. O que você faz?",
            options: [
              {
                text: "Libera a leitura dessa pasta no perfil, recarrega e testa o site",
                correct: true,
                feedback:
                  "O acesso é legítimo e você sabe de onde veio. No Ubuntu, a regra local vai em `/etc/apparmor.d/local`, que a atualização do pacote não apaga.",
              },
              {
                text: "Desliga o AppArmor na máquina e abre um chamado para religar",
                correct: false,
                feedback:
                  "O site volta, e todos os outros programas da máquina perdem a proteção junto. O chamado de religar costuma envelhecer na fila.",
              },
              {
                text: "Passa a rodar o servidor web como root, que lê qualquer arquivo",
                correct: false,
                feedback:
                  "O controle obrigatório vale também para o root, então o erro continua. E agora o serviço tem mais poder do que tinha.",
              },
              {
                text: "Dá permissão de leitura a todos no certificado, com `chmod 644`",
                correct: false,
                feedback:
                  "Quem negou foi o AppArmor, e não a permissão do arquivo. Se a chave privada estiver no mesmo arquivo, você acabou de mostrá-la à máquina toda.",
              },
            ],
            hints: [
              "O log diz quem negou e o quê. A leitura é legítima ou estranha?",
              "Procure a resposta que muda uma regra, e não a que tira a barreira.",
            ],
            explain:
              "O log já trouxe a resposta inteira: programa, caminho e operação. Quando houver muitas negações de uma vez, ponha só aquele perfil em modo de aviso com `aa-complain`, use o serviço, gere as regras com `aa-logprof`, leia cada uma e volte com `aa-enforce`. Se o caminho negado fosse a pasta pessoal de alguém, a leitura seria outra: investigue como incidente.",
          },
        },
      ],
    },
    {
      id: "no-windows",
      title: "As mesmas ideias no Windows",
      covers: ["cs-hardening--windows-na-pratica"],
      blocks: [
        {
          k: "texto",
          text: "No Windows mudam os nomes. O ataque comum começa num anexo, na estação de alguém, e corre para as outras usando a senha de administrador local, que é a mesma em todas porque saíram da mesma imagem. Cada controle quebra um elo dessa corrente.",
        },
        {
          k: "texto",
          text: "O bloqueio de macros depende de uma marca que o Windows põe em todo arquivo vindo da internet. A regra de redução de superfície olha o comportamento: nenhum programa do Office precisa abrir um terminal. O App Control for Business inverte a pergunta do antivírus. Em vez de procurar o que é ruim, só deixa rodar o que foi aprovado. E a senha única por máquina transforma um computador invadido em um computador invadido, e não em trezentos.",
        },
        {
          k: "texto",
          text: "O resto é o que você já fez no Linux. Usuário comum no dia a dia, e administrador só para administrar. Serviço que ninguém usa, desligado. Correções automáticas, com um grupo pequeno recebendo antes. A Microsoft junta centenas dessas escolhas em pacotes prontos, no Security Compliance Toolkit, com uma ferramenta que compara o pacote com a máquina.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-elo-isto-quebra",
            title: "Que elo isto quebra?",
            level: "aquecimento",
            prompt: "Ligue cada controle do Windows ao passo do ataque que ele interrompe.",
            pairs: [
              {
                left: "Bloqueio de macros em arquivos da internet",
                right: "A planilha do e-mail abre, e o código dentro dela não roda",
              },
              {
                left: "Regra de redução de superfície para o Office",
                right: "O Word tenta abrir o PowerShell e não consegue",
              },
              {
                left: "App Control for Business",
                right: "O programa baixado não está na lista, e o sistema recusa",
              },
              {
                left: "Windows LAPS",
                right: "A senha achada numa máquina não serve nas outras",
              },
            ],
            hints: [
              "Siga a ordem do ataque: anexo, comando, programa novo, outra máquina.",
              "O LAPS cuida da senha do administrador local de cada computador.",
            ],
            explain:
              "O LAPS sorteia uma senha por máquina, troca de tempos em tempos e guarda no diretório da empresa, e já vem no Windows desde abril de 2023. As regras de redução de superfície têm um modo de auditoria: ligue nele, olhe por algumas semanas o que seria bloqueado e só então bloqueie. O controle de aplicativos dá mais trabalho e é o que mais segura.",
          },
        },
      ],
    },
    {
      id: "medir-de-novo",
      title: "Medir de novo, e de novo no mês que vem",
      covers: ["cs-hardening--medir-e-manter"],
      blocks: [
        {
          k: "texto",
          text: "Mude uma coisa por vez, e teste o serviço depois de cada uma. Se você aplicar trinta e o site cair, vai desfazer as trinta. Em seguida, meça com a mesma ferramenta do começo. O Lynis e o OpenSCAP percorrem a máquina e comparam com uma lista. A nota deles mostra progresso, e não segurança: nenhum dos dois sabe se o sistema da clínica confere permissão.",
        },
        {
          k: "texto",
          text: "Depois a máquina começa a escorregar. Alguém liga a senha do SSH para um fornecedor entrar, e esquece. Um pacote traz um serviço junto. Escreva a configuração como código, com Ansible ou parecido, guarde no Git e aplique sempre: a diferença se desfaz sozinha, e uma máquina nova nasce igual. Uma comparação todo mês cobra o que o código não cobre. Você vai escrever a sua.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "o-que-escorregou",
            title: "O que escorregou",
            level: "pratica",
            runtime: "python",
            prompt:
              "O `sshd -T` imprime uma opção por linha: nome, espaço, valor. Opção com vários valores aparece em várias linhas, como `allowusers`. Escreva:\n- `ler(saida)`: devolve um dicionário do nome da opção para o conjunto dos valores dela. O valor é tudo depois do primeiro espaço. Pule linhas vazias.\n- `desvios(saida, esperado)`: devolve o conjunto das opções de `esperado` cujos valores não são exatamente os esperados. Opção que não aparece na saída também é desvio.\n- `comparar(antes, depois, esperado)`: devolve um dicionário com os conjuntos `corrigidos` (era desvio e não é mais), `abertos` (continua) e `voltaram` (estava certo e saiu do lugar).",
            starter: `ESPERADO = {
    "passwordauthentication": {"no"},
    "permitrootlogin": {"no"},
    "allowusers": {"ana", "davi"},
}


def ler(saida):
    return dict(linha.split() for linha in saida.splitlines())


def desvios(saida, esperado):
    return set()


def comparar(antes, depois, esperado):
    return {"corrigidos": set(), "abertos": set(), "voltaram": set()}


janeiro = """permitrootlogin without-password
passwordauthentication no
"""
marco = """permitrootlogin no
passwordauthentication yes
allowusers ana
allowusers davi
allowusers fornecedor
"""
print(comparar(janeiro, marco, ESPERADO))
`,
            solution: `ESPERADO = {
    "passwordauthentication": {"no"},
    "permitrootlogin": {"no"},
    "allowusers": {"ana", "davi"},
}


def ler(saida):
    opcoes = {}
    for linha in saida.splitlines():
        if linha.strip():
            nome, _, valor = linha.strip().partition(" ")
            opcoes.setdefault(nome, set()).add(valor)
    return opcoes


def desvios(saida, esperado):
    atual = ler(saida)
    return {nome for nome, valores in esperado.items() if atual.get(nome) != valores}


def comparar(antes, depois, esperado):
    a, d = desvios(antes, esperado), desvios(depois, esperado)
    return {"corrigidos": a - d, "abertos": a & d, "voltaram": d - a}


janeiro = """permitrootlogin without-password
passwordauthentication no
"""
marco = """permitrootlogin no
passwordauthentication yes
allowusers ana
allowusers davi
allowusers fornecedor
"""
print(comparar(janeiro, marco, ESPERADO))
`,
            tests: [
              {
                name: "`ler` junta os valores repetidos e guarda o valor inteiro",
                hint: '`linha.partition(" ")` separa só no primeiro espaço. Para juntar repetidos, use um conjunto por opção.',
                expr: `ler("port 22\\nallowusers ana\\nallowusers davi\\n\\nsubsystem sftp /usr/lib/openssh/sftp-server\\n") == {"port": {"22"}, "allowusers": {"ana", "davi"}, "subsystem": {"sftp /usr/lib/openssh/sftp-server"}}`,
                expect: "True",
              },
              {
                name: "configuração certa não tem desvio, em qualquer ordem",
                expr: `desvios("allowusers davi\\npermitrootlogin no\\nport 22\\nallowusers ana\\npasswordauthentication no\\n", {"passwordauthentication": {"no"}, "permitrootlogin": {"no"}, "allowusers": {"ana", "davi"}})`,
                expect: "set()",
              },
              {
                name: "um usuário a mais já é desvio, e um a menos também",
                hint: "Compare os conjuntos inteiros com `!=`. Conferir se um está dentro do outro deixa passar o usuário a mais.",
                expr: `[desvios(s, {"allowusers": {"ana", "davi"}}) for s in ("allowusers ana\\nallowusers davi\\nallowusers eva", "allowusers ana")]`,
                expect: "[{'allowusers'}, {'allowusers'}]",
              },
              {
                name: "opção ausente é desvio",
                hint: "`atual.get(nome)` devolve `None` quando a opção não existe, e `None` é diferente de qualquer conjunto.",
                expr: `desvios("port 22", {"allowusers": {"ana"}})`,
                expect: "{'allowusers'}",
              },
              {
                name: "`comparar` separa o que foi corrigido, o que continua e o que voltou",
                hint: "Calcule os dois conjuntos de desvios. `a - d`, `a & d` e `d - a` dão as três respostas.",
                expr: `comparar("a 1\\nb 1\\nc 1\\nd 1", "a 2\\nb 1\\nc 2\\nd 1", {"a": {"2"}, "b": {"2"}, "c": {"1"}, "d": {"1"}}) == {"corrigidos": {"a"}, "abertos": {"b"}, "voltaram": {"c"}}`,
                expect: "True",
              },
              {
                name: "sem mudança, nada corrigido e nada voltou",
                expr: `comparar("a 1", "a 1", {"a": {"2"}}) == {"corrigidos": set(), "abertos": {"a"}, "voltaram": set()}`,
                expect: "True",
              },
            ],
            hints: [
              "Faça `ler` primeiro e confira com um `print`. As outras duas se apoiam nela.",
              "`opcoes.setdefault(nome, set()).add(valor)` cria o conjunto na primeira vez e acrescenta nas outras.",
              "`desvios` cabe numa linha: os nomes de `esperado` em que `atual.get(nome) != valores`.",
            ],
            explain:
              "O exemplo conta uma história de três meses: o root foi fechado, a senha voltou e um fornecedor entrou na lista e ficou. A linha `voltaram` é a que merece uma conversa, porque alguém mudou de propósito e tinha um motivo. O mesmo código serve para portas, contas e pacotes: troque a saída que você lê.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-servidor-da-agenda",
    title: "O servidor da agenda, antes e depois",
    level: "desafio",
    prompt:
      "Endureça o servidor da abertura sem derrubar a agenda, que atende na porta 8080.\n- Antes de mexer, guarde a lista de portas: `sudo ss -tlnp > ~/antes.txt`. No fim, grave `~/depois.txt` do mesmo jeito.\n- O serviço `catalogo` é o exemplo da instalação. Ele para e não volta no boot.\n- Ninguém entra com a conta `teste`, criada com uma senha óbvia.\n- O serviço `agenda` roda com a conta `agenda`, que já existe, com `NoNewPrivileges=yes` e `ProtectSystem=strict`, e só escreve em `/var/lib/agenda`. A pasta não fica aberta para escrita das outras contas.\n- A agenda continua respondendo em `curl localhost:8080`.\nEste terminal aceita as linhas de isolamento e não as aplica. Num servidor de verdade, elas valem.",
    setup: {
      users: [{ name: "agenda", uid: 990 }, { name: "teste" }],
      files: {
        "/etc/systemd/system/agenda.service": UNIDADE("Agenda da clinica", "agenda"),
        "/etc/systemd/system/catalogo.service": UNIDADE("Catalogo de exemplo", "catalogo"),
        "/opt/agenda/iniciar.sh": {
          mode: "0755",
          content: `#!/bin/bash
set -e
echo "inicio em $(date +%F)" >> /var/lib/agenda/inicios.log
cd /opt/agenda/site
exec python3 -m http.server 8080
`,
        },
        "/opt/agenda/site/index.html": "agenda no ar\n",
        "/opt/catalogo/iniciar.sh": {
          mode: "0755",
          content: "#!/bin/bash\ncd /opt/catalogo/site\nexec python3 -m http.server 8081\n",
        },
        "/opt/catalogo/site/index.html": "catalogo de exemplo\n",
        "/var/lib/agenda/inicios.log": "inicio em 2026-02-03\n",
      },
      services: [
        { name: "agenda", active: true, enabled: true },
        { name: "catalogo", active: true, enabled: true },
      ],
    },
    goals: [
      {
        name: "O catálogo parou e não volta no boot",
        check:
          "! ss -Hltn 'sport = :8081' | grep -q . && ! systemctl is-active -q catalogo && ! systemctl is-enabled -q catalogo 2>/dev/null",
        hint: "`systemctl stop` só vale até o próximo boot. `disable --now` faz as duas coisas.",
      },
      {
        name: "Ninguém entra com a conta `teste`",
        check:
          "! getent passwd teste >/dev/null || passwd -S teste | grep -q '^teste L ' || { e=$(grep '^teste:' /etc/shadow | cut -d: -f8); [ -n \"$e\" ] && [ \"$e\" -le $(( $(date +%s) / 86400 )) ]; }",
        hint: "Remova a conta com `sudo userdel -r teste`, ou trave com `sudo usermod -L -e 1 teste`. Trocar só o shell por `nologin` não basta: a senha óbvia continua sendo aceita, e serve para abrir um túnel.",
      },
      {
        name: "A agenda está rodando com a conta `agenda`",
        check:
          'p=$(systemctl show -p MainPID --value agenda); [ "$p" != 0 ] && [ "$(ps -o user= -p "$p")" = agenda ]',
        hint: "Depois de mudar a unidade, `sudo systemctl daemon-reload` e `sudo systemctl restart agenda`.",
      },
      {
        name: "A unidade não ganha poder e só escreve em `/var/lib/agenda`",
        check:
          '[ "$(systemctl show -p NoNewPrivileges --value agenda)" = yes ] && [ "$(systemctl show -p ProtectSystem --value agenda)" = strict ] && systemctl cat agenda | grep -Eq \'^ *(ReadWritePaths *= *[-+]?/var/lib/agenda/?|StateDirectory *= *agenda) *$\' && ! systemctl cat agenda | grep -E "^ *ReadWritePaths *=" | grep -Evq "= *([-+]?/var/lib/agenda/?)? *$"',
        hint: "Com `ProtectSystem=strict` tudo vira só leitura. A exceção é `ReadWritePaths=/var/lib/agenda`, e só ela. `StateDirectory=agenda` também serve: libera a mesma pasta, e o systemd a entrega à conta do serviço.",
      },
      {
        name: "A agenda responde, e volta depois de um reinício",
        check:
          "systemctl is-enabled -q agenda && runuser -u agenda -- test -w /var/lib/agenda/inicios.log && [ -z \"$(find /var/lib/agenda -perm -0002)\" ] && curl -fs localhost:8080 | grep -q 'agenda no ar'",
        hint: "Não subiu? `journalctl -u agenda -n 20` mostra o motivo. A conta nova consegue escrever onde a antiga escrevia? Troque o dono da pasta com `chown -R`, sem abrir para todos.",
      },
      {
        name: "Há prova de antes e de depois",
        check:
          "grep -q ':8081 ' /home/ana/antes.txt && grep -q ':8080 ' /home/ana/antes.txt && grep -q ':8080 ' /home/ana/depois.txt && ! grep -q ':8081 ' /home/ana/depois.txt",
        hint: "A lista de antes precisa ter as duas portas. Se você já desligou o catálogo, ligue, meça e desligue de novo.",
      },
    ],
    solution: [
      "sudo ss -tlnp > ~/antes.txt",
      "sudo systemctl disable --now catalogo",
      "sudo usermod -L -e 1 teste",
      "sudo mkdir -p /etc/systemd/system/agenda.service.d",
      "printf '[Service]\\nUser=agenda\\nNoNewPrivileges=yes\\nProtectSystem=strict\\nReadWritePaths=/var/lib/agenda\\n' | sudo tee /etc/systemd/system/agenda.service.d/poder.conf",
      "sudo chown -R agenda: /var/lib/agenda",
      "sudo systemctl daemon-reload",
      "sudo systemctl restart agenda",
      "curl localhost:8080",
      "sudo ss -tlnp > ~/depois.txt",
    ],
    hints: [
      "Meça primeiro. Depois vá do mais simples ao mais arriscado: catálogo, conta, agenda.",
      "As linhas novas podem ir num arquivo à parte, `/etc/systemd/system/agenda.service.d/poder.conf`, que começa com `[Service]`. Ou edite a unidade com `sudo nano`.",
      "O serviço guarda um registro em `/var/lib/agenda`, que era do root. Entregue a pasta à conta nova com `sudo chown -R agenda: /var/lib/agenda`.",
    ],
    explain:
      "A agenda caiu no meio do caminho, quase certo, e o motivo estava no journal: a conta nova não podia escrever. É assim que endurecer funciona no mundo real, uma mudança, um teste, um ajuste. Os dois arquivos valem mais que um relatório: mostram uma porta a menos. Transforme estes comandos em um playbook, e o próximo servidor já nasce assim.",
  },
  recap: [
    "Escreva como a máquina deveria ser, a partir de um guia conhecido. O que não couber vira exceção com motivo, dono e data.",
    "Porta, serviço, conta e pacote que ninguém usa saem. O que fica se atualiza sozinho, com janela para reiniciar.",
    "No SSH vale o primeiro valor lido. Pergunte com `sshd -T`, valide com `sshd -t` e mantenha uma sessão aberta.",
    "Serviço roda com conta própria e escreve em uma pasta só. Se o AppArmor ou o SELinux negar, ajuste a regra; não desligue.",
    "Meça antes e depois com a mesma ferramenta, e repita: a configuração escorrega.",
  ],
};
