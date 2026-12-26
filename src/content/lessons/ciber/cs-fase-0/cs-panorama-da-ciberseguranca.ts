import type { Lesson } from "@/domain/lesson";

const unidade = (descricao: string, pasta: string, porta: number) => `[Unit]
Description=${descricao}

[Service]
WorkingDirectory=${pasta}
ExecStart=/usr/bin/python3 -m http.server ${porta} --bind 0.0.0.0

[Install]
WantedBy=multi-user.target
`;

/** Procura `o` no item que começa com `rotulo:`, até o próximo da lista. Aceita item em várias linhas. */
const procura = (rotulos: string) => (rotulo: string, o: string) =>
  `^[^\\p{L}\\n]{0,8}(?:${rotulo})[\\s*]*:(?:(?!\\n[^\\p{L}\\n]{0,8}(?:${rotulos})[\\s*]*:)[\\s\\S])*?(?:${o})`;

const noRisco = procura("ativo|amea[çc]a|vulnerabilidade|impacto|n[íi]vel");
const naPadaria = procura(
  "risco\\s*[12]|previne\\s*[12]|detecta\\s*[12]|primeiro|fun[çc][ãa]o vazia",
);
const FRASE_DE_RISCO =
  "\\p{L}[^\\n]{3,160}?\\b(?:explor|aproveit|abus)\\p{L}*[^\\n]{8,240}?\\b(?:caus|provoc|resulta)\\p{L}*[^\\n]{6}";
const VIGIA =
  "alert|avis|registr|\\blogs?\\b|confer|conferir|revis|verific|\\blista|monitor|notific|hist[óo]rico|relat[óo]rio|compar|checa|olhar|\\btest|acompanh|sess[ãõo]|conectad|contag|contar|audit|perceb|localiz|rastre|vigi|inspe|procurar|c[âa]mera|alarme|pergunt|confirm|reclam|foto|extrato|contagem";

export const lesson: Lesson = {
  topicId: "cs-panorama-da-ciberseguranca",
  opening:
    'Segunda, 8h, na clínica veterinária em que você cuida dos computadores. Três coisas esperam na mesa: a manchete de uma falha "crítica" que está em todos os sites, um alerta de 300 senhas erradas no servidor durante a madrugada e um relatório que pinta de vermelho um computador antigo, desligado no depósito. Até o almoço dá para cuidar de uma. Qual?',
  goal: "No fim você escreve um risco com ameaça, vulnerabilidade e impacto separados, escolhe um controle que previne e outro que detecta, fecha o que não precisa ficar exposto e põe os problemas em ordem com um motivo.",
  chapters: [
    {
      id: "tres-letras",
      title: "Três letras para dizer o que quebrou",
      covers: ["cs-panorama-da-ciberseguranca--tripe-cid"],
      blocks: [
        {
          k: "texto",
          text: 'Antes de decidir o que é urgente, você precisa dizer o que se perde. "Fomos hackeados" não ajuda ninguém. A área usa três palavras para isso, e quase todo problema de segurança atinge pelo menos uma.',
        },
        {
          k: "tabela",
          caption: "Confidencialidade, integridade e disponibilidade, na clínica",
          head: ["Propriedade", "O que ela garante", "Quando falha"],
          rows: [
            ["Confidencialidade", "Só lê quem deve ler", "A conta da visita abre os prontuários"],
            [
              "Integridade",
              "O dado é o que deveria ser, sem mudança escondida",
              "Alguém trocou o preço da vacina de 90 para 9",
            ],
            ["Disponibilidade", "Está lá quando precisam", "A agenda não abre na segunda de manhã"],
          ],
        },
        {
          k: "texto",
          text: "O peso de cada letra muda com o dado. Nos prontuários, a primeira preocupação é quem lê. Na tabela de doses, um número errado machuca um animal, então a integridade vem antes de tudo. A agenda precisa estar no ar às 8h, e pouco importa se alguém descobre que o Bolt toma banho na quinta. Pergunte por dado, não por empresa.",
        },
        {
          k: "texto",
          text: "A falha de integridade é a que passa despercebida. Um sistema parado grita. Um número trocado cobra errado por meses. Duas outras palavras completam o quadro: autenticidade, saber que a receita veio mesmo da veterinária, e não repúdio, ela não conseguir negar depois que assinou.",
        },
        {
          k: "tabela",
          caption: "Os comandos do próximo exercício",
          head: ["Comando", "O que faz"],
          rows: [
            ["`sudo -u visita cat ARQUIVO`", "Tenta ler o arquivo como se fosse a conta `visita`"],
            ["`chmod 600 ARQUIVO`", "Deixa só a conta dona ler e gravar"],
            ["`diff ARQUIVO1 ARQUIVO2`", "Mostra as linhas diferentes entre os dois"],
            ["`cp ORIGEM DESTINO`", "Copia por cima do destino"],
            [
              "`systemctl is-active NOME`",
              "Diz se o serviço está no ar. `sudo systemctl start NOME` liga",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "tres-falhas-tres-letras",
            title: "Três falhas, três letras",
            level: "pratica",
            prompt:
              "O servidor da clínica tem uma falha de cada tipo. Conserte as três:\n- Confidencialidade: `/srv/clinica/prontuarios.csv` abre para qualquer conta, até a `visita`. Só a sua, `ana`, deve ler.\n- Integridade: um preço de `/srv/clinica/precos.csv` foi alterado. A cópia de ontem, que está certa, é `/srv/copia/precos.csv`. Ache a diferença e volte ao valor certo.\n- Disponibilidade: o serviço `agenda` está parado. Ponha no ar.",
            setup: {
              users: [{ name: "visita" }],
              dirs: [{ path: "/srv/clinica", owner: "ana", group: "ana", mode: "0755" }],
              files: {
                "/srv/clinica/prontuarios.csv": {
                  content: "Bolt;cao;alergia a dipirona\nMingau;gato;cirurgia em 2025\n",
                  mode: "0644",
                  owner: "ana",
                  group: "ana",
                },
                "/srv/clinica/precos.csv": {
                  content: "consulta;120\nvacina;9\nbanho;60\n",
                  mode: "0644",
                  owner: "ana",
                  group: "ana",
                },
                "/srv/copia/precos.csv": "consulta;120\nvacina;90\nbanho;60\n",
              },
              services: [{ name: "agenda", active: false, enabled: true }],
            },
            goals: [
              {
                name: "Confidencialidade: a `visita` não lê os prontuários, e você lê",
                hint: "Repita `sudo -u visita cat /srv/clinica/prontuarios.csv`. Enquanto ela ler, falta fechar.",
                check:
                  "runuser -u ana -- grep -q Mingau /srv/clinica/prontuarios.csv && ! runuser -u visita -- test -r /srv/clinica/prontuarios.csv && ! runuser -u nobody -- test -r /srv/clinica/prontuarios.csv",
              },
              {
                name: "Integridade: a tabela de preços é igual à cópia de ontem",
                hint: "`diff /srv/copia/precos.csv /srv/clinica/precos.csv` mostra a linha trocada.",
                check:
                  '[ "$(cat /srv/clinica/precos.csv)" = "$(printf \'consulta;120\\nvacina;90\\nbanho;60\')" ]',
              },
              {
                name: "Disponibilidade: a agenda está no ar",
                hint: "`systemctl is-active agenda` precisa responder `active`.",
                check: "systemctl is-active -q agenda",
              },
              {
                name: "Quem usa a tabela de preços continua lendo",
                hint: "A recepção precisa ver os preços. Feche só os prontuários.",
                check:
                  "[ -s /srv/clinica/precos.csv ] && runuser -u visita -- test -r /srv/clinica/precos.csv",
              },
            ],
            solution: [
              "chmod 600 /srv/clinica/prontuarios.csv",
              "diff /srv/copia/precos.csv /srv/clinica/precos.csv",
              "cp /srv/copia/precos.csv /srv/clinica/precos.csv",
              "sudo systemctl start agenda",
            ],
            hints: [
              "Cada letra pede um comando da tabela. Confira o estado antes e depois.",
              "`chmod 600` no arquivo dos prontuários, `cp` da cópia por cima da tabela alterada e `systemctl start` no serviço.",
              "O caminho completo do primeiro: `chmod 600 /srv/clinica/prontuarios.csv`.",
            ],
            explain:
              "O `diff` só achou a troca porque existia uma cópia em que confiar. Sem ela, 9 é um preço como outro qualquer. E o conserto não terminou: falta saber quem mudou o valor, e como. A resposta costuma estar no log, que você vai ler no capítulo 5.",
          },
        },
      ],
    },
    {
      id: "a-frase-do-risco",
      title: "Separe o ladrão da porta aberta",
      covers: [
        "cs-panorama-da-ciberseguranca--ativo-ameaca-vulnerabilidade-risco",
        "cs-panorama-da-ciberseguranca--quem-ataca-e-por-que",
      ],
      blocks: [
        {
          k: "texto",
          text: "Pense numa loja. O que há no estoque é o ativo. O ladrão é a ameaça. A porta sem tranca é a vulnerabilidade. O prejuízo da manhã seguinte é o impacto. Risco é a combinação: a chance de acontecer com o tamanho do estrago. Tire um dos pedaços e o risco muda, mesmo que os outros continuem iguais.",
        },
        {
          k: "texto",
          text: "É por isso que o computador do depósito aparece vermelho e pode esperar. A vulnerabilidade dele é grave. Só que ele está desligado, fora da rede e sem dado nenhum: quem chegaria até ali, e para levar o quê? O risco é baixo até alguém ligar a máquina. Escreva isso no relatório, com a condição: atualizar ou descartar antes de religar.",
        },
        {
          k: "texto",
          text: 'Para não esquecer nenhum pedaço, escreva o risco numa frase: "ameaça explora vulnerabilidade e causa impacto". Se um espaço fica vazio, você ainda não tem um risco. Tem um palpite, ou só uma manchete.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "risco-pela-metade",
            title: "Riscos pela metade",
            level: "aquecimento",
            prompt:
              "Seis linhas de uma planilha de riscos. Marque as três que estão pela metade: falta quem ou o que ataca, falta a brecha ou falta a consequência.",
            lang: "texto",
            code: "Quem compra senhas vazadas entra no e-mail sem segundo fator e lê os exames dos clientes\nHackers\nO servidor está com atualizações atrasadas\nUma ex-funcionária usa a conta que ninguém desativou e apaga a agenda da semana\nVazamento de dados\nO cano do andar de cima estoura sobre o único disco dos prontuários e o histórico se perde",
            lines: [2, 3, 5],
            hints: [
              "Em cada linha, procure três coisas: quem ou o quê, por onde, e o que se perde.",
              "Uma linha só tem o atacante, outra só tem a brecha e outra só tem a consequência.",
            ],
            explain:
              "A linha 6 não tem atacante nenhum, e está completa: água também é ameaça. As linhas pela metade enganam porque soam técnicas. Diante de uma delas, pergunte à pessoa o pedaço que falta. Muitas vezes ela descobre ali que o risco é outro.",
          },
        },
        {
          k: "texto",
          text: "Com as frases prontas, a ordem sai de duas perguntas: qual é a chance de acontecer aqui, e qual é o tamanho do estrago? Use alto, médio e baixo, e escreva o motivo ao lado. Porcentagem inventada dá um ar de ciência e ninguém consegue conferir.",
        },
        {
          k: "tabela",
          caption: "Três riscos da clínica, em ordem",
          head: ["Risco", "Chance", "Estrago", "Por que nesta posição"],
          rows: [
            [
              "Conta da ex-funcionária ainda ativa",
              "Alta: ela sabe a senha e saiu brigada",
              "Alto: apaga a agenda e lê prontuários",
              "Primeiro. E o conserto leva cinco minutos",
            ],
            [
              "Cano sobre o único disco dos prontuários",
              "Média: já pingou uma vez",
              "Alto: o histórico não volta",
              "Segundo. Precisa de compra e de uma tarde",
            ],
            [
              "Computador desatualizado no depósito",
              "Baixa: desligado e fora da rede",
              "Baixo: não guarda nada",
              "Último, com um bilhete colado nele: não ligar",
            ],
          ],
        },
        {
          k: "tabela",
          caption: "Quem ataca muda a defesa que faz sentido",
          head: ["Quem", "O que quer", "O que isso muda"],
          rows: [
            [
              "Oportunista",
              "Qualquer alvo fácil. Varre a internet inteira e testa o básico",
              "Atualização, senha forte e segundo fator tiram você da lista dele",
            ],
            [
              "Crime organizado",
              "Dinheiro. Tem ferramenta, paciência e divisão de tarefas",
              "Cópia que ele não consiga apagar e treino contra golpe",
            ],
            [
              "Pessoa de dentro",
              "Vingança, dinheiro ou só pressa. Já tem a chave",
              "Acesso mínimo, conta desativada na saída e registro",
            ],
            [
              "Ativista",
              "Ser visto. Tira o site do ar ou troca a página inicial",
              "Plano para queda e para falar com o público",
            ],
            [
              "Grupo ligado a um Estado",
              "Informação ou sabotagem, com tempo e recursos de sobra",
              "Detecção e equipe. Prevenir sozinho não basta",
            ],
          ],
        },
        {
          k: "texto",
          text: "A clínica dificilmente interessa ao último da tabela. Os três primeiros batem na porta toda semana. Gastar o mês pensando no espião e deixar a conta da ex-funcionária ativa é um erro de prioridade, e ele é comum.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "complete-o-risco",
            title: "Transforme a queixa em risco",
            level: "pratica",
            prompt:
              'No relatório da clínica está escrito só isto: "backup ruim". Você foi ver:\n- A cópia da agenda fica num pendrive espetado no próprio servidor.\n- O servidor fica embaixo do balcão, à vista de quem entra.\n- São 40 consultas por dia. Sem a agenda, a recepção passa o dia ligando para remarcar.\nEscreva cinco linhas, cada uma com o rótulo na frente: `Ativo:`, `Ameaça:`, `Vulnerabilidade:`, `Impacto:` e `Nível:`. Na última, escolha alto, médio ou baixo e diga por quê, com um dado da lista.',
            starter:
              "Ativo:\nAmeaça: backup ruim\nVulnerabilidade:\nImpacto: prejuízo\nNível: alto",
            rules: [
              {
                name: "Ativo: o que se quer proteger",
                must: [noRisco("ativo", "agenda|consultas|hor[áa]rios|marca[çc]|dados")],
                fix: "O pendrive é só onde a cópia mora. O que a clínica não pode perder?",
              },
              {
                name: "Ameaça: quem ou o que causa o problema",
                must: [noRisco("amea[çc]a", "\\p{L}[^\\n]{6,}")],
                // Repetir a queixa ou o equipamento não diz quem age, a não ser que algo aconteça com ele.
                mustNot: [
                  "^[^\\p{L}\\n]{0,8}amea[çc]a[\\s*]*:\\s*(?:(?:o|a|os|as|um|uma) )?(?:backup|pendrive|c[óo]pia|servidor|falta|risco|perigo|preju|perda|seguran)(?![^\\n]*(?:roub|furt|\\blev|queim|\\bca[ií]|molh|quebr|sum[ie]|estrag|apag))[^\\n]{0,60}$",
                ],
                fix: "Ameaça é quem ou o que faz acontecer: alguém que leva o servidor, água, um programa que apaga tudo.",
              },
              {
                name: "Vulnerabilidade: a brecha que você viu",
                must: [
                  noRisco(
                    "vulnerabilidade",
                    "pendrive|mesm[oa]|junto|pr[óo]prio|espetad|conectad|balc[ãa]o|[àa] vista|exposto|[úu]nic[oa]|sem (?:tranca|outra)|lado|perto|acess[íi]vel|fora da",
                  ),
                ],
                fix: "O que você viu na visita que deixa a cópia cair junto com o original, ou à mão de qualquer um?",
              },
              {
                name: "Impacto: o que a clínica perde",
                must: [
                  noRisco(
                    "impacto",
                    "remarc|ligar|ligando|telefon|40|quarenta|consulta|agenda|atend|\\bdia|hor[áa]rio",
                  ),
                ],
                fix: '"Prejuízo" serve para qualquer risco. O que acontece na recepção na manhã seguinte?',
              },
              {
                name: "Nível: a escolha e o motivo",
                must: [
                  noRisco(
                    "n[íi]vel",
                    "(?:alt|m[ée]di|baix)[oa][^\\n]*(?:40|quarenta|pendrive|servidor|balc[ãa]o|agenda|consulta|c[óo]pia|\\bdia|vista|entra|remarc)",
                  ),
                ],
                fix: "Depois de alto, médio ou baixo, use um dado da lista: quantas consultas, onde fica o servidor, onde fica a cópia.",
              },
            ],
            model:
              "Ativo: a agenda da clínica, com 40 consultas por dia.\nAmeaça: alguém que entra e leva o servidor de baixo do balcão.\nVulnerabilidade: a única cópia fica num pendrive espetado no próprio servidor, à vista de todos.\nImpacto: a recepção perde a agenda e passa o dia no telefone para remarcar.\nNível: alto, porque o servidor está à mão de qualquer um e a cópia vai embora junto com ele.",
            hints: [
              "Comece pelo impacto, que é o mais fácil de enxergar, e volte: o que se perdeu, por quê, por causa de quem?",
              "A ameaça não está na lista. Imagine duas: uma pessoa e um acidente.",
              "A brecha é a cópia morar no mesmo lugar que o original.",
            ],
            explain:
              "Agora o dono entende sem saber o que é backup, e o conserto aparece sozinho: cópia em outro lugar. Médio também seria uma resposta aceitável, com outro motivo. O que decide é o dado ao lado da palavra. A plataforma confere só se os pedaços estão no lugar.",
          },
        },
      ],
    },
    {
      id: "superficie",
      title: "Tudo que alguém de fora consegue tocar",
      covers: ["cs-panorama-da-ciberseguranca--superficie-de-ataque"],
      blocks: [
        {
          k: "texto",
          text: "Superfície de ataque é a soma dos pontos em que alguém de fora encosta: o site, a VPN, o e-mail da recepção, a câmera com aplicativo, o fornecedor que acessa o sistema por fora, a própria recepcionista ao telefone. Cada item precisa de atualização, senha e atenção. Tirar um item custa uma tarde e não pede mais nada depois.",
        },
        {
          k: "texto",
          text: "Num servidor, comece pelas portas que atendem. O comando `ss -tln` lista todas, e a coluna do endereço diz para quem.",
        },
        {
          k: "terminal",
          title: "O servidor da clínica",
          lines: [
            { cmd: "ss -tln" },
            {
              out: "State  Recv-Q Send-Q Local Address:Port  Peer Address:Port\nLISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*\nLISTEN 0      128          0.0.0.0:22         0.0.0.0:*\nLISTEN 0      128             [::]:22            [::]:*\nLISTEN 0      511          0.0.0.0:80         0.0.0.0:*\nLISTEN 0      511             [::]:80            [::]:*\nLISTEN 0      4096         0.0.0.0:8080       0.0.0.0:*\nLISTEN 0      4096         0.0.0.0:8000       0.0.0.0:*",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Leia a coluna `Local Address:Port`",
          head: ["Começa com", "Quem consegue tocar"],
          rows: [
            ["`0.0.0.0` ou `[::]`", "Qualquer máquina que alcance este servidor"],
            ["`127.0.0.1`", "Só programas desta mesma máquina"],
          ],
        },
        {
          k: "texto",
          text: "A 22 é o SSH, usado para administrar, e a 80 é o site. A 8080 é a agenda, que só o próprio site consulta. A 8000 é um teste de câmera de 2024 que ninguém desligou. Uma pode sair e outra pode encolher.",
        },
        {
          k: "tabela",
          caption: "Os comandos do próximo exercício",
          head: ["Comando", "O que faz"],
          rows: [
            [
              "`sudo systemctl disable --now NOME`",
              "Para o serviço agora e impede que volte quando a máquina liga",
            ],
            ["`sudo nano /etc/systemd/system/NOME.service`", "Edita como o serviço é iniciado"],
            ["`sudo systemctl daemon-reload`", "Faz o sistema reler o arquivo editado"],
            ["`sudo systemctl restart NOME`", "Reinicia o serviço com a configuração nova"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "encolha-a-superficie",
            title: "Encolha a superfície",
            level: "pratica",
            prompt:
              "Este é o servidor da clínica, com as portas que você acabou de ver. Deixe tocável por fora só o que precisa:\n- `camera-teste`, na porta 8000, sai do ar e não volta quando a máquina ligar.\n- `agenda`, na porta 8080, continua funcionando, mas só para esta máquina. A linha `ExecStart` do serviço tem `--bind 0.0.0.0`: troque por `127.0.0.1`.\n- O site, na porta 80, e o SSH continuam como estão.\nConfira com `ss -tln`, `curl localhost:8080` e `curl 192.168.56.10:8080`, que é o endereço deste servidor visto de fora.",
            setup: {
              services: [
                { name: "nginx", active: true, enabled: true },
                { name: "agenda", active: true, enabled: true },
                { name: "camera-teste", active: true, enabled: true },
              ],
              files: {
                "/var/www/html/index.html": "<h1>Clínica Patas do Bairro</h1>\n",
                "/etc/systemd/system/agenda.service": unidade(
                  "Agenda da clinica",
                  "/srv/agenda",
                  8080,
                ),
                "/etc/systemd/system/camera-teste.service": unidade(
                  "Teste da camera da recepcao, 2024",
                  "/srv/camera",
                  8000,
                ),
                "/srv/agenda/index.html": "agenda da clinica\n",
                "/srv/camera/index.html": "camera da recepcao\n",
              },
            },
            goals: [
              {
                name: "O teste da câmera está fora do ar",
                hint: "A porta 8000 ainda aparece no `ss -tln`?",
                check:
                  "! ss -Hltn 'sport = :8000' | grep -q . && ! systemctl is-active -q camera-teste",
              },
              {
                name: "Ele não volta quando a máquina ligar",
                hint: "Parar agora e não subir no próximo início são duas ordens. `disable --now` dá as duas.",
                check: "! systemctl is-enabled -q camera-teste",
              },
              {
                name: "A agenda atende só esta máquina",
                hint: "Depois de editar o arquivo, faltam o `daemon-reload` e o `restart`.",
                check:
                  "curl -fs -m 2 localhost:8080 | grep -q 'agenda da clinica' && ! curl -fs -m 2 192.168.56.10:8080 && systemctl is-active -q agenda && systemctl cat agenda | grep -Eq 'bind[= ]+127'",
              },
              {
                name: "O site e o SSH continuam atendendo",
                hint: "`curl localhost` precisa mostrar a página da clínica, e a porta 22 precisa estar no `ss -tln`.",
                check:
                  "curl -fs -m 2 192.168.56.10 | grep -q 'Patas do Bairro' && ss -Hltn 'sport = :22' | grep -q '0\\.0\\.0\\.0'",
              },
            ],
            solution: [
              "sudo systemctl disable --now camera-teste",
              "sudo sed -i 's/--bind 0.0.0.0/--bind 127.0.0.1/' /etc/systemd/system/agenda.service",
              "sudo systemctl daemon-reload",
              "sudo systemctl restart agenda",
              "ss -tln",
            ],
            hints: [
              "Comece pela câmera, que é um comando só.",
              "Na agenda são três passos: editar o arquivo com `sudo nano`, mandar o sistema reler e reiniciar o serviço.",
              "No `nano`, troque `0.0.0.0` por `127.0.0.1` na linha `ExecStart`, grave com `Ctrl+O` e Enter, saia com `Ctrl+X`. Depois `daemon-reload` e `restart agenda`.",
            ],
            explain:
              "Duas portas a menos, nenhuma compra. A câmera não pedia proteção: pedia para não existir. A agenda continua útil para o site e deixou de ser assunto para quem está de fora. Repita essa lista a cada três meses, porque serviço de teste nasce toda semana e ninguém marca a data de desligar.",
          },
        },
      ],
    },
    {
      id: "camadas",
      title: "Camadas que não caem juntas",
      covers: ["cs-panorama-da-ciberseguranca--controles-e-defesa-em-profundidade"],
      blocks: [
        {
          k: "texto",
          text: "Controle é tudo que você põe entre a ameaça e o prejuízo. Alguns impedem, outros avisam, outros ajudam a voltar. Quem só impede descobre o ataque pelo cliente. Quem só avisa assiste.",
        },
        {
          k: "tabela",
          caption: "O mesmo problema, senha roubada, com três tipos de controle",
          head: ["Tipo", "Exemplo", "O que ele faz por você"],
          rows: [
            ["Preventivo", "Segundo fator no e-mail", "A senha sozinha não abre"],
            [
              "De detecção",
              "Aviso de entrada em horário ou lugar estranho",
              "Você sabe em minutos, e não em meses",
            ],
            [
              "De resposta",
              "Encerrar todas as sessões e trocar a senha",
              "O estrago para de crescer",
            ],
          ],
        },
        {
          k: "texto",
          text: "Defesa em profundidade é empilhar camadas que falham por motivos diferentes. Faça uma pergunta a cada par: que acontecimento derruba os dois de uma vez? Se você acha a resposta em dez segundos, os dois contam como um. Alarme e câmera na mesma tomada caem na mesma queda de luz.",
        },
        {
          k: "diagrama",
          caption:
            "Um e-mail falso pede a senha da recepção. Cada camada que falha deixa a próxima trabalhar.",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "Filtro de e-mail",
                text: "Falha com um golpe novo, que ele ainda não viu.",
              },
              { label: "Pessoa treinada", text: "Falha com pressa e num dia ruim." },
              {
                label: "Segundo fator",
                text: "Falha se a pessoa também digitar o código na página falsa.",
                accent: true,
              },
              {
                label: "Conta com acesso mínimo",
                text: "Não impede a entrada. Limita o que se alcança.",
              },
              { label: "Cópia fora do alcance", text: "Não impede nada. Devolve o que se perdeu." },
            ],
          },
        },
        {
          k: "texto",
          text: "Repare que nenhuma camada é perfeita, e que os motivos das falhas são diferentes. Camada também tem custo de manter: alerta que ninguém lê e cópia que ninguém testou ocupam lugar na lista e não protegem. Antes de somar mais uma, confira se as que existem funcionam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "par-independente",
            title: "Qual par vale por dois?",
            level: "pratica",
            prompt:
              "Um programa que sequestra arquivos cifra tudo que a conta em uso consegue gravar e cobra resgate. A clínica pode pôr dois controles. Qual par falha por motivos diferentes?",
            options: [
              {
                text: "Antivírus no servidor e o mesmo antivírus, com as mesmas assinaturas, nos computadores",
                correct: false,
                feedback:
                  "São dois lugares e um cérebro só. Um programa que essa marca ainda não conhece passa pelos dois.",
              },
              {
                text: "Conta sem privilégio na recepção e cópia diária num lugar que o servidor não apaga",
                correct: true,
                feedback:
                  "O primeiro limita o que o programa alcança. O segundo funciona mesmo que o primeiro falhe por completo.",
              },
              {
                text: "Cópia diária e cópia semanal, as duas numa pasta de rede que o servidor grava todo dia",
                correct: false,
                feedback:
                  "O que grava também cifra. As duas cópias somem na mesma noite, no mesmo ataque.",
              },
              {
                text: "Firewall no roteador e firewall no servidor, administrados com a mesma senha",
                correct: false,
                feedback:
                  "Quem descobre a senha abre os dois. E o sequestro costuma chegar por anexo, que passa pelos dois sem bater em porta nenhuma.",
              },
            ],
            hints: [
              "Para cada par, invente um acontecimento só que derrube os dois.",
              "Procure o que se repete: a marca, a pasta, a senha.",
            ],
            explain:
              "A palavra repetida entregava o par fraco: mesmo antivírus, mesma pasta, mesma senha. Na hora de comprar, essa pergunta economiza: um segundo produto do mesmo tipo rende menos que uma camada boba e diferente.",
          },
        },
      ],
    },
    {
      id: "trezentas-senhas",
      title: "O alerta das 300 senhas",
      covers: ["cs-panorama-da-ciberseguranca--fases-de-um-incidente"],
      blocks: [
        {
          k: "texto",
          text: "Um evento é qualquer coisa que o sistema registra: um login, um bloqueio. Incidente é o evento que ameaça ou viola a confidencialidade, a integridade ou a disponibilidade. Trezentas senhas erradas num servidor exposto são quase rotina de internet. O que transforma isso em incidente está na linha seguinte do log.",
        },
        {
          k: "texto",
          text: "Quem ataca raramente faz tudo num golpe. O MITRE ATT&CK, uma base pública de comportamento de atacantes, dá nome a cada objetivo do caminho e chama de tática. Ele tem mais que as cinco abaixo, e elas não vêm sempre nesta ordem. Para começar a ler um caso, bastam estas:",
        },
        {
          k: "tabela",
          caption: "Cinco táticas e onde cada uma deixa sinal",
          head: ["Tática", "O que a pessoa quer", "Onde olhar"],
          rows: [
            [
              "Acesso inicial (`Initial Access`)",
              "Entrar",
              "Login aceito de endereço ou horário estranho",
            ],
            ["Execução (`Execution`)", "Rodar algo dela", "Programa que ninguém instalou"],
            [
              "Persistência (`Persistence`)",
              "Voltar depois, mesmo que troquem a senha",
              "Conta nova, tarefa agendada, chave nova",
            ],
            [
              "Movimento lateral (`Lateral Movement`)",
              "Passar para outras máquinas",
              "Este servidor tentando entrar nos outros",
            ],
            [
              "Impacto (`Impact`)",
              "O objetivo final",
              "Arquivo cifrado, serviço parado, dado trocado",
            ],
          ],
        },
        {
          k: "texto",
          text: "Cada tática é uma chance de perceber. Quem perde o acesso inicial ainda pode ver a tarefa agendada, e quem perde as duas ainda pode ver o servidor da recepção batendo na porta do financeiro. O atacante precisa passar por todas sem ser visto; você só precisa enxergar uma.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "leia-a-madrugada",
            title: "Leia a madrugada",
            level: "pratica",
            prompt:
              "Este é um resumo do log do servidor. A conta `recepcao` é usada na clínica, das 8h às 18h, a partir de `192.168.0.23`. Marque duas linhas: a do acesso inicial e a da persistência.",
            lang: "texto",
            code: "02:11:04 sshd: Failed password for recepcao from 203.0.113.77\n02:38:51 sshd: Failed password for recepcao from 203.0.113.77\n02:39:07 sshd: Accepted password for recepcao from 203.0.113.77\n02:40:30 sshd: Accepted password for backup from 192.168.0.40\n02:44:12 crontab: (recepcao) REPLACE (recepcao)\n03:00:01 CRON: (backup) CMD (/opt/backup/diario.sh)\n08:01:12 sshd: Accepted password for recepcao from 192.168.0.23",
            lines: [3, 5],
            hints: [
              "`Failed` é tentativa. `Accepted` é entrada. Qual entrada não combina com o que você sabe da conta?",
              "`crontab` é a lista de tarefas que rodam sozinhas. Quem mexeu nela às 2h44?",
            ],
            explain:
              "Às 2h39 a senha foi aceita, do mesmo endereço que errava desde as 2h11. Cinco minutos depois, a conta da recepção trocou a própria lista de tarefas. Se você só mudar a senha, a tarefa continua rodando. A linha 4 parece suspeita e é a cópia diária, de dentro da rede. Conhecer o normal é metade da detecção.",
          },
        },
        {
          k: "texto",
          text: "A pergunta de segunda-feira está respondida. O alerta vem primeiro, porque já deixou de ser chance. A clínica nem usa o produto da manchete, e o computador do depósito espera na prateleira. Tire o servidor da rede, guarde uma cópia do log antes de limpar qualquer coisa, bloqueie a conta e chame quem pode ajudar.",
        },
      ],
    },
    {
      id: "quem-faz-o-que",
      title: "Quem faz o quê, e onde não sobrou nada",
      covers: [
        "cs-panorama-da-ciberseguranca--times-e-funcoes",
        "cs-panorama-da-ciberseguranca--funcoes-do-nist-csf",
      ],
      blocks: [
        {
          k: "texto",
          text: "Na clínica, tudo isso é você. Numa empresa grande, o mesmo caso passa por várias mãos.",
        },
        {
          k: "tabela",
          caption: "Os times e o que cada um entrega",
          head: ["Time", "O que faz", "Entrega para"],
          rows: [
            ["SOC", "Vigia os alertas e separa evento de incidente", "Resposta a incidentes"],
            [
              "Resposta a incidentes",
              "Contém, investiga e conduz a volta",
              "Quem cuida do sistema, e GRC",
            ],
            [
              "AppSec e nuvem",
              "Acham e corrigem falhas no código e na infraestrutura",
              "Desenvolvimento",
            ],
            ["Inteligência", "Estuda quem ataca e como", "SOC e gestão"],
            [
              "GRC: governança, risco e conformidade",
              "Decide regras, registra riscos e cobra prazos",
              "Diretoria",
            ],
            ["Red team", "Imita o adversário, com autorização", "Blue team"],
          ],
        },
        {
          k: "texto",
          text: "Blue team é o nome do lado que defende: SOC, resposta e quem protege os sistemas. Purple é o trabalho em que os dois lados sentam juntos, e o red repete o ataque até o blue conseguir enxergar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "de-mao-em-mao",
            title: "O caso passa de mão em mão",
            level: "aquecimento",
            prompt:
              "O mesmo alerta das 300 senhas, agora numa empresa com todos os times. Ponha as entregas em ordem.",
            items: [
              "O SOC confirma que a entrada das 2h39 não era da recepção",
              "A resposta a incidentes isola o servidor e guarda o log",
              "A investigação acha a senha fraca e a tarefa agendada",
              "A infraestrutura remove a tarefa, troca as senhas e religa o servidor",
              "GRC registra o caso e cobra o prazo do segundo fator",
            ],
            hints: [
              "Isolar vem antes de investigar: enquanto se investiga, o estrago pode crescer.",
              "Só dá para remover a tarefa depois de saber que ela existe.",
            ],
            explain:
              "Repare onde o caso poderia ter morrido: no SOC, se alguém marcasse como ruído, e no fim, se o servidor voltasse sem o registro. Sem o último passo, a mesma senha fraca reaparece em outra máquina no semestre que vem.",
          },
        },
        {
          k: "texto",
          text: "Falta um jeito de ver o conjunto. O Cybersecurity Framework do NIST, na versão 2.0, de 2024, separa o trabalho em seis funções: governar, identificar, proteger, detectar, responder e recuperar. O uso mais simples é uma folha com seis colunas. Escreva o que a clínica já faz em cada uma. As colunas cheias mostram o gosto de quem montou a segurança. A vazia mostra o próximo problema.",
        },
        {
          k: "pense",
          question:
            "Na folha da clínica, proteger tem oito itens: antivírus, senhas, segundo fator, tranca. Detectar tem zero. A madrugada das 300 senhas teria sido percebida?",
          answer:
            "Só por sorte. Todos os oito itens trabalham calados. Quando um falha, ninguém avisa, e a clínica descobriria pela agenda apagada ou pela cobrança de resgate. Um único aviso de login fora do horário vale mais, nessa folha, que o nono item de proteção.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "seis-colunas",
            title: "Em que coluna entra?",
            level: "pratica",
            prompt:
              "Seis tarefas da clínica. Ligue cada uma à função do NIST CSF em que ela entra.",
            pairs: [
              {
                left: "Definir quem responde pela segurança e que prejuízo a clínica aceita correr",
                right: "Governar",
              },
              {
                left: "Fazer a lista de máquinas, dados e fornecedores",
                right: "Identificar",
              },
              { left: "Exigir segundo fator no e-mail da recepção", right: "Proteger" },
              {
                left: "Receber um aviso quando uma conta entra às 3 da manhã",
                right: "Detectar",
              },
              {
                left: "Tirar da rede o servidor invadido e avisar quem foi afetado",
                right: "Responder",
              },
              { left: "Voltar a agenda a partir da cópia de ontem", right: "Recuperar" },
            ],
            hints: [
              "Uma tarefa é decisão, outra é inventário. As outras quatro seguem a linha do tempo de um ataque.",
              "Responder contém o estrago. Recuperar devolve o que se perdeu.",
            ],
            explain:
              "Muita empresa pequena enche a coluna de proteger e deixa vazias a de detectar e a de recuperar. O resultado é conhecido: descobre tarde e volta devagar. A de governar parece burocracia até o dia em que ninguém sabe quem pode mandar desligar o servidor.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "uma-pagina-para-a-padaria",
    title: "Uma página para a padaria",
    level: "desafio",
    prompt:
      "Uma padaria fictícia com entrega em casa pede ajuda, e só tem tempo para uma mudança nesta semana. Você visitou e anotou:\n- Os pedidos chegam por mensagem no celular do balcão. Ele não tem senha de tela, e as pessoas dos três turnos usam.\n- Nome, telefone e endereço de 900 clientes estão numa planilha, só no notebook do dono, que vai e volta de ônibus com ele.\n- O Wi-Fi dos clientes é o mesmo do caixa, e a senha do roteador é a de fábrica.\nEscolha dois desses problemas e entregue oito linhas, cada uma com o rótulo na frente:\n1. `Risco 1:` no formato `ameaça explora vulnerabilidade e causa impacto`, com as palavras explora e causa.\n2. `Previne 1:` um controle que impede.\n3. `Detecta 1:` um controle que avisa ou mostra que aconteceu.\n4. `Risco 2:`, `Previne 2:` e `Detecta 2:`, do mesmo jeito, para o outro problema.\n5. `Primeiro:` qual dos dois vem antes, 1 ou 2, e por quê.\n6. `Função vazia:` uma das seis funções do NIST CSF em que os seus controles não puseram nada.",
    starter:
      "Risco 1: celular sem senha\nPrevine 1: colocar senha\nDetecta 1: colocar senha\nRisco 2: hackers\nPrevine 2:\nDetecta 2:\nPrimeiro: o mais urgente\nFunção vazia:",
    rules: [
      {
        name: "Risco 1: ameaça, vulnerabilidade e impacto na mesma frase",
        must: [naPadaria("risco\\s*1", FRASE_DE_RISCO)],
        fix: "Quem ou o quê, explora o quê, e causa o quê? Os três pedaços precisam aparecer, com as palavras explora e causa.",
      },
      {
        name: "Risco 2: outra frase completa, sobre outro problema",
        must: [naPadaria("risco\\s*2", FRASE_DE_RISCO)],
        fix: "O segundo risco pede os mesmos três pedaços. Escolha outro item da visita.",
      },
      {
        name: "Os riscos falam do que você viu na padaria",
        must: [
          naPadaria(
            "risco\\s*1",
            "celular|mensage|pedido|planilha|notebook|cliente|endere[çc]o|wi-?fi|roteador|caixa|rede",
          ),
          naPadaria(
            "risco\\s*2",
            "celular|mensage|pedido|planilha|notebook|cliente|endere[çc]o|wi-?fi|roteador|caixa|rede",
          ),
        ],
        fix: "Risco genérico serve para qualquer lugar. Cite o celular, a planilha, o notebook ou o Wi-Fi.",
      },
      {
        name: "Previne: um controle que impede, para cada risco",
        must: [
          naPadaria("previne\\s*1", "\\p{L}[^\\n]{9,}"),
          naPadaria("previne\\s*2", "\\p{L}[^\\n]{9,}"),
        ],
        fix: "Diga o que muda na padaria para aquilo não acontecer: senha de tela, disco cifrado, rede separada.",
      },
      {
        name: "Detecta: um controle que avisa ou mostra, para cada risco",
        must: [naPadaria("detecta\\s*1", VIGIA), naPadaria("detecta\\s*2", VIGIA)],
        mustNot: [
          "^[^\\p{L}\\n]{0,8}previne\\s*1[\\s*]*:\\s*([^\\n]{6,})\\n[^\\p{L}\\n]{0,8}detecta\\s*1[\\s*]*:\\s*\\1",
          "^[^\\p{L}\\n]{0,8}previne\\s*2[\\s*]*:\\s*([^\\n]{6,})\\n[^\\p{L}\\n]{0,8}detecta\\s*2[\\s*]*:\\s*\\1",
        ],
        fix: "Se a prevenção falhar, como o dono fica sabendo? Um aviso, uma lista para conferir, um registro para olhar toda semana.",
      },
      {
        name: "Primeiro: qual, e por quê",
        must: [
          naPadaria(
            "primeiro",
            "(?:\\b[12]\\b|\\bum\\b|dois|primeiro|segundo|celular|planilha|notebook|wi-?fi|roteador)[^\\n]{0,80}(?:porque|\\bpor\\b|pois|j[áa] que|uma vez que|visto que|dado que|afinal|\\bcomo\\b|\\bpq\\b)[^\\n]{8,}",
          ),
        ],
        fix: 'Diga 1 ou 2 e complete com porque. "O mais urgente" ainda não é um motivo.',
      },
      {
        name: "Função vazia: uma que os seus controles não cobrem",
        must: [naPadaria("fun[çc][ãa]o vazia", "govern|identific|respon|recuper")],
        mustNot: [
          "^[^\\p{L}\\n]{0,8}fun[çc][ãa]o vazia[\\s*]*:\\s*(?:a |as )?(?:fun[çc][ãa]o )?(?:de )?[\"'`]?(?:prote[gjç]|detec)",
        ],
        fix: "Você escreveu controles que previnem e que detectam, então essas duas têm algo. Olhe as outras quatro.",
      },
    ],
    model:
      "Risco 1: um ladrão no ônibus explora o notebook sem disco cifrado e sem cópia e causa o vazamento e a perda dos dados de 900 clientes.\nPrevine 1: cifrar o disco do notebook e pôr senha para entrar.\nDetecta 1: registro de acessos da conta da planilha, conferido toda sexta, e localização do aparelho ligada.\nRisco 2: alguém no Wi-Fi dos clientes explora a senha de fábrica do roteador e causa a parada do caixa no horário de pico.\nPrevine 2: trocar a senha do roteador e criar uma rede separada para os clientes.\nDetecta 2: lista mensal dos aparelhos conectados, comparada com a lista dos que são da padaria.\nPrimeiro: 1, porque o notebook sai para a rua todo dia e leva a única cópia de 900 endereços.\nFunção vazia: recuperar. Se o notebook sumir hoje, não há cópia de onde voltar.",
    hints: [
      "Comece pelos riscos. Para cada item da visita, complete: quem explora isso, e o que a padaria perde?",
      "Em Detecta, imagine que a prevenção falhou ontem à noite. O que o dono olharia hoje para descobrir?",
      "Na última linha, escreva as seis funções num papel e risque as que os seus controles tocam.",
    ],
    explain:
      "Não há um primeiro certo: o notebook ganha pelo tamanho do estrago, e o celular pode ganhar porque o problema acontece todo dia. O que convence o dono é o motivo com um dado da visita. A plataforma confere se os pedaços estão no lugar; para testar o conteúdo, leia em voz alta para alguém que não é da área e veja se a pessoa entende o que perderia.",
  },
  recap: [
    "Diga o que se perdeu com três palavras: confidencialidade, integridade ou disponibilidade.",
    "Risco completo tem ameaça, vulnerabilidade e impacto. Falha grave numa máquina desligada e vazia é risco baixo, até alguém ligar.",
    "Encolher a superfície vem antes de comprar proteção. `ss -tln` mostra por onde começar.",
    "Duas camadas só contam como duas se não caem pelo mesmo motivo.",
    "Senha errada é evento. Senha aceita às 2h39 do mesmo endereço é incidente.",
    "Seis colunas do CSF numa folha mostram onde a organização não tem nada.",
  ],
};
