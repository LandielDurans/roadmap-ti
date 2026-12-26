import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "cs-python-e-bash",
  opening:
    'Um colega escreveu um script que lê o log e conta senhas erradas. Na noite da invasão, ele respondeu "1 falha", e ninguém olhou mais. Havia dezenas. O script não quebrou nem avisou: pulou em silêncio as linhas que não entendia.',
  goal: "No fim você escreve um roteiro em Bash que para no primeiro erro e um analisador em Python que cruza falhas com entradas, resiste a texto escrito pelo atacante e diz quantas linhas não entendeu.",
  chapters: [
    {
      id: "o-silencio-do-script",
      title: "O silêncio do script",
      covers: ["cs-python-e-bash--python-base-para-seguranca"],
      blocks: [
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "uma-falha-so",
            title: "Três falhas no log",
            level: "aquecimento",
            prompt:
              "Este é o script do colega, com três linhas de exemplo, todas de senha errada. `\\w+` casa com uma palavra só. O que ele imprime?",
            lang: "python",
            code: `import re

linhas = [
    "Failed password for caio from 203.0.113.8 port 50200 ssh2",
    "Failed password for invalid user admin from 198.51.100.23 port 40100 ssh2",
    "Failed password for invalid user teste from 198.51.100.23 port 40101 ssh2",
]

falhas = 0
for linha in linhas:
    if re.search(r"Failed password for \\w+ from", linha):
        falhas += 1

print(falhas)`,
            accept: ["1"],
            hints: [
              "Entre `for` e `from`, o padrão aceita exatamente uma palavra.",
              "Na segunda linha há três palavras naquele espaço.",
            ],
            explain:
              "Imprime 1. As outras duas não casam, e o `if` sem `else` as joga fora sem contar a ninguém. O número saiu errado com cara de certo, que é o pior erro que um script de segurança pode ter.",
          },
        },
        {
          k: "texto",
          text: "O Python dá conta disso com poucas peças. Uma função, escrita com `def`, recebe dados e devolve um resultado com `return`. Um dicionário guarda pares, como endereço e quantidade. Um conjunto guarda nomes sem repetir, e a conta `vistos - conhecidos` mostra quem é novo. O módulo `re` extrai pedaços de texto por um padrão, e cada par de parênteses vira um pedaço.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Extrair, contar e notar o que é novo",
          code: `import re
from datetime import datetime

PADRAO = re.compile(r"for (?:invalid user )?(\\S+) from (\\S+) port")

achou = PADRAO.search("Failed password for invalid user admin from 198.51.100.23 port 40100")
conta, ip = achou.groups()
print(conta, ip)

falhas = {}
for origem in ["198.51.100.23", "203.0.113.8", "198.51.100.23"]:
    falhas[origem] = falhas.get(origem, 0) + 1
print(falhas)

print({"ana", "admin"} - {"ana", "bia"})

a = datetime.fromisoformat("2026-03-02T23:31:55-03:00")
b = datetime.fromisoformat("2026-03-03T02:31:00+00:00")
print(a > b)`,
          output: "admin 198.51.100.23\n{'198.51.100.23': 2, '203.0.113.8': 1}\n{'admin'}\nTrue",
          notes: [
            { from: 4, text: "`(?:…)?` é um trecho opcional que não vira pedaço." },
            {
              from: 11,
              text: "`get(origem, 0)` devolve 0 na primeira vez, em vez de erro.",
            },
            {
              from: 16,
              text: "O dia 2 às 23h31 no fuso de Brasília vem depois do dia 3 às 02h31 em UTC. Comparar como texto daria o contrário.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "conte-o-que-nao-entendeu",
            runtime: "python",
            title: "Conte o que não entendeu",
            level: "pratica",
            prompt:
              "Conserte `contar_falhas(linhas)`. Ela devolve duas coisas: um dicionário com o número de senhas erradas por endereço e a quantidade de linhas que não entendeu.\n- Só `Failed` entra no dicionário. `Accepted` é entendida e não conta como falha.\n- Linha em branco não conta para nada.\n- Qualquer outra linha que não casa com `PADRAO` soma no segundo número.",
            setup: `def _conta(linhas):
    falhas, perdidas = contar_falhas(linhas)
    return dict(falhas), perdidas
`,
            starter: `import re

PADRAO = re.compile(r"(Failed|Accepted) \\w+ for (?:invalid user )?(\\S+) from (\\S+) port")


def contar_falhas(linhas):
    falhas = {}
    nao_entendidas = 0
    for linha in linhas:
        achou = PADRAO.search(linha)
        if not achou:
            continue
        resultado, conta, ip = achou.groups()
        falhas[ip] = 1
    return falhas, nao_entendidas


print(contar_falhas([
    "Failed password for caio from 203.0.113.8 port 50200 ssh2",
    "Failed password for invalid user admin from 203.0.113.8 port 50201 ssh2",
    "Accepted password for caio from 203.0.113.8 port 50206 ssh2",
    "",
    "Failed keyboard-interactive/pam for root from 198.51.100.23 port 40100 ssh2",
]))
`,
            solution: `import re

PADRAO = re.compile(r"(Failed|Accepted) \\w+ for (?:invalid user )?(\\S+) from (\\S+) port")


def contar_falhas(linhas):
    falhas = {}
    nao_entendidas = 0
    for linha in linhas:
        if not linha.strip():
            continue
        achou = PADRAO.search(linha)
        if not achou:
            nao_entendidas += 1
            continue
        resultado, conta, ip = achou.groups()
        if resultado == "Failed":
            falhas[ip] = falhas.get(ip, 0) + 1
    return falhas, nao_entendidas


print(contar_falhas([
    "Failed password for caio from 203.0.113.8 port 50200 ssh2",
    "Failed password for invalid user admin from 203.0.113.8 port 50201 ssh2",
    "Accepted password for caio from 203.0.113.8 port 50206 ssh2",
    "",
    "Failed keyboard-interactive/pam for root from 198.51.100.23 port 40100 ssh2",
]))
`,
            tests: [
              {
                name: "soma as falhas do mesmo endereço",
                hint: "`falhas[ip] = 1` apaga o que havia. O exemplo do capítulo usa `get`.",
                expr: '_conta(["Failed password for a from 192.0.2.1 port 1", "Failed password for invalid user b from 192.0.2.1 port 2"])[0]',
                expect: "{'192.0.2.1': 2}",
              },
              {
                name: "entrada certa não é falha",
                hint: "Confira o valor de `resultado` antes de somar.",
                expr: '_conta(["Accepted password for ana from 192.0.2.1 port 1"])',
                expect: "({}, 0)",
              },
              {
                name: "conta as linhas que não casam",
                hint: "O `continue` está pulando sem anotar.",
                expr: '_conta(["Failed keyboard-interactive/pam for root from 192.0.2.9 port 1", "sessão encerrada", "Failed password for a from 192.0.2.1 port 1"])',
                expect: "({'192.0.2.1': 1}, 2)",
              },
              {
                name: "linha em branco não entra na conta",
                hint: "`linha.strip()` de uma linha em branco é vazio.",
                expr: '_conta(["", "   "])',
                expect: "({}, 0)",
              },
            ],
            hints: [
              "São três consertos: a soma, o tipo do resultado e o contador.",
              "A linha em branco precisa sair antes de o padrão ser testado.",
            ],
            explain:
              "Agora a saída é `({'203.0.113.8': 2}, 1)`, e aquele 1 é o que salva a noite. Ele diz que existe um formato que o seu padrão não cobre: aqui, uma falha de verdade, por outro método de autenticação. Script de log bom sempre imprime esse número.",
          },
        },
        {
          k: "texto",
          text: "Falta a casca: de onde vêm as linhas e para onde vai o resultado. O `argparse` cria a linha de comando com ajuda e mensagem de erro prontas, o `pathlib` lê o arquivo e o `csv` escreve a tabela com as aspas certas. Hora sempre com fuso: uma data sem fuso, comparada com uma que tem, faz o Python parar com erro, e é melhor assim do que misturar Brasília com UTC sem notar.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "A casca de quase toda ferramenta sua",
          code: `import argparse
import csv
import sys
from pathlib import Path

from analise import contar_falhas

p = argparse.ArgumentParser(description="Conta senhas erradas por endereço")
p.add_argument("log", type=Path)
p.add_argument("--limite", type=int, default=5)
args = p.parse_args()

linhas = args.log.read_text(encoding="utf-8", errors="replace").splitlines()
falhas, nao_entendidas = contar_falhas(linhas)

saida = csv.writer(sys.stdout)
saida.writerow(["ip", "falhas"])
saida.writerows((ip, n) for ip, n in falhas.items() if n >= args.limite)
print(f"{nao_entendidas} linhas não entendidas", file=sys.stderr)`,
          notes: [
            {
              from: 13,
              text: "Com `replace`, um byte estranho no log não derruba o script. Ele vira um sinal visível.",
            },
            {
              from: 19,
              text: "O aviso sai por outro canal. A tabela pode ir para um arquivo e o aviso continua na tela.",
            },
          ],
        },
      ],
    },
    {
      id: "bash-que-para-no-tombo",
      title: "Bash que para no primeiro tombo",
      covers: ["cs-python-e-bash--bash-seguro"],
      blocks: [
        {
          k: "terminal",
          title: "Um erro, e o roteiro segue em frente",
          lines: [
            { cmd: "tail -3 limpa.sh" },
            { out: 'cd $1\nrm -rf *.tmp\necho "limpei $1"' },
            { cmd: "ls" },
            { out: "entrega  limpa.sh  meu.tmp" },
            { cmd: "./limpa.sh entregas" },
            {
              out: "./limpa.sh: line 3: cd: entregas: No such file or directory\nlimpei entregas",
            },
            { cmd: "ls" },
            { out: "entrega  limpa.sh" },
          ],
        },
        {
          k: "texto",
          text: "Uma letra a mais no nome, o `cd` falhou e o Bash continuou, porque é o que ele faz. O `rm` rodou na pasta errada e o seu `meu.tmp` foi embora. No fim, a mensagem ainda disse que deu certo.",
        },
        {
          k: "comparacao",
          left: {
            title: "Segue depois do erro",
            verdict: "evite",
            code: { lang: "bash", code: '#!/bin/bash\ncd $1\nrm -rf *.tmp\necho "limpei $1"' },
            text: "Nome com espaço vira dois argumentos, e o erro do `cd` é ignorado.",
          },
          right: {
            title: "Para no erro",
            verdict: "prefira",
            code: {
              lang: "bash",
              code: '#!/bin/bash\nset -euo pipefail\ncd -- "$1"\nrm -f -- ./*.tmp\necho "limpei $1"',
            },
            text: "Sem argumento, sem pasta ou sem permissão, ele termina antes do `rm`.",
          },
        },
        {
          k: "texto",
          text: 'Todo comando termina com um número: 0 deu certo, qualquer outro é falha, e `echo $?` mostra o último. O `-e` encerra o roteiro quando um comando falha. O `-u` trata variável não definida como erro. O `pipefail` faz um encanamento falhar se qualquer parte falhar: sem ele, `grep x sumiu.log | sort` dá certo, porque o `sort` deu. As aspas em `"$1"` mantêm o nome inteiro, e o `--` avisa que o que vem depois não é opção.',
        },
        {
          k: "texto",
          text: 'Cuidado com um efeito do `-e`: o `grep` devolve 1 quando não acha nada, e o roteiro para. Se "nada encontrado" é uma resposta válida, diga isso com `|| true`, e confira antes se o arquivo existe, senão o `|| true` esconde também a falta dele.',
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Um rascunho que se limpa sozinho",
          code: 'rascunho=$(mktemp)\ntrap \'rm -f "$rascunho"\' EXIT\nsort "$1" > "$rascunho"\nmv "$rascunho" "$2"',
          notes: [
            {
              from: 1,
              text: "Nome sorteado, e só você lê. Um nome fixo em `/tmp` pode já existir, criado por outra pessoa.",
            },
            { from: 2, text: "Roda na saída, com sucesso ou com erro." },
            {
              from: 4,
              text: "O destino só muda quando o rascunho ficou pronto. Ele herda a permissão do rascunho, só do dono. Se outra conta lê o arquivo, faça antes um `chmod 644`.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "o-relatorio-que-mentia",
            title: "O relatório que mentia",
            level: "pratica",
            prompt:
              "`~/coleta.sh LOG SAIDA` grava em SAIDA os endereços que erraram a senha. Quando o LOG não existe, ele diz `pronto` e troca o relatório bom por um vazio. Conserte com `nano coleta.sh`, sem mudar o formato do relatório:\n- com um log que existe, inclusive com espaço no nome, o relatório sai como hoje;\n- com um log que não existe, ele termina com erro, não escreve `pronto` e deixa SAIDA como estava;\n- nos dois casos, nenhum arquivo novo sobra em `/tmp`.\nPara testar: `./coleta.sh 'log de hoje.txt' r.txt` e depois `./coleta.sh nada.txt r.txt; echo $?`.",
            setup: {
              files: {
                "/home/ana/coleta.sh": {
                  content:
                    "#!/bin/bash\n# uso: ./coleta.sh LOG SAIDA\ngrep 'Failed password' $1 | grep -oE 'from [0-9.]+' | sort | uniq -c > /tmp/parcial.txt\ncp /tmp/parcial.txt $2\necho \"pronto: $2\"\n",
                  mode: "0755",
                },
                "/home/ana/log de hoje.txt":
                  "sshd[1]: Failed password for caio from 203.0.113.8 port 50200 ssh2\nsshd[2]: Failed password for caio from 203.0.113.8 port 50201 ssh2\nsshd[3]: Accepted password for caio from 203.0.113.8 port 50206 ssh2\nsshd[4]: Failed password for bia from 192.168.56.20 port 51544 ssh2\n",
              },
            },
            goals: [
              {
                name: "Com nome com espaço, o relatório sai certo",
                check:
                  "cd /home/ana && d=$(mktemp -d) && chmod 777 $d && runuser -u ana -- /home/ana/coleta.sh 'log de hoje.txt' $d/r.txt && grep -Eq '^ *2 from 203.0.113.8$' $d/r.txt && grep -Eq '^ *1 from 192.168.56.20$' $d/r.txt && [ \"$(grep -c . $d/r.txt)\" = 2 ]",
                hint: "O `$1` sem aspas vira três nomes. O `$2` também precisa delas.",
              },
              {
                name: "Sem o log, termina com erro e não diz `pronto`",
                check:
                  "cd /home/ana && d=$(mktemp -d) && chmod 777 $d && [ -s coleta.sh ] && ! runuser -u ana -- /home/ana/coleta.sh nada.txt $d/r.txt > $d/tela 2>/dev/null && ! grep -qi pronto $d/tela",
                hint: "O `grep` falhou no começo do encanamento, e quem dá o resultado é o último comando. Que opção muda isso?",
              },
              {
                name: "Sem o log, o relatório anterior fica como estava",
                check:
                  "cd /home/ana && d=$(mktemp -d) && chmod 777 $d && echo bom > $d/r.txt && chmod 666 $d/r.txt && [ -x coleta.sh ] && { runuser -u ana -- /home/ana/coleta.sh nada.txt $d/r.txt > /dev/null 2>&1; [ \"$(cat $d/r.txt)\" = bom ]; } && runuser -u ana -- /home/ana/coleta.sh 'log de hoje.txt' $d/r.txt > /dev/null && grep -q 203.0.113.8 $d/r.txt",
                hint: "Escreva num rascunho e só copie para o destino depois que o encanamento inteiro deu certo.",
              },
              {
                name: "Nada sobra em `/tmp`",
                check:
                  'cd /home/ana && rm -f /tmp/parcial.txt && d=$(mktemp -d) && chmod 777 $d && n=$(ls -A /tmp | wc -l) && runuser -u ana -- /home/ana/coleta.sh \'log de hoje.txt\' $d/r.txt > /dev/null && [ -s $d/r.txt ] && { runuser -u ana -- /home/ana/coleta.sh nada.txt $d/r.txt > /dev/null 2>&1; [ "$(ls -A /tmp | wc -l)" = "$n" ]; }',
                hint: "`mktemp` cria o rascunho e `trap … EXIT` apaga, mesmo quando o roteiro termina com erro.",
              },
            ],
            solution: [
              'cat > coleta.sh <<\'FIM\'\n#!/bin/bash\n# uso: ./coleta.sh LOG SAIDA\nset -euo pipefail\nrascunho=$(mktemp)\ntrap \'rm -f "$rascunho"\' EXIT\ngrep \'Failed password\' -- "$1" | grep -oE \'from [0-9.]+\' | sort | uniq -c > "$rascunho"\ncp "$rascunho" "$2"\necho "pronto: $2"\nFIM',
              "./coleta.sh 'log de hoje.txt' r.txt; cat r.txt",
              "./coleta.sh nada.txt r.txt; echo $?",
              "cat r.txt",
            ],
            hints: [
              "Comece pela segunda linha: `set -euo pipefail`. Rode de novo com `nada.txt` e veja o que já mudou.",
              "Troque `/tmp/parcial.txt` por uma variável que recebe `$(mktemp)`, com o `trap` logo abaixo.",
              'Aspas em volta de toda variável: `"$1"`, `"$2"` e `"$rascunho"`.',
            ],
            explain:
              'Agora um relatório vazio não aparece por acidente. Ficou uma escolha: num dia sem nenhuma falha, o `grep` devolve 1 e o roteiro para sem relatório. Se você quer um arquivo vazio nesse caso, confira o log com `[ -r "$1" ]` e ponha `|| true` no `grep`. O ShellCheck, que você roda na sua máquina, aponta as aspas que faltam sozinho.',
          },
        },
      ],
    },
    {
      id: "texto-e-json",
      title: "Texto se recorta, JSON se consulta",
      covers: ["cs-python-e-bash--pipelines-de-texto"],
      blocks: [
        {
          k: "texto",
          text: "Para log de texto, um encanamento responde numa linha. `awk '{print $1}' acesso.log | sort | uniq -c | sort -rn | head -5` dá os cinco endereços que mais pediram páginas a um servidor web, e você monta aos poucos: rode a primeira parte, olhe, acrescente a próxima. JSON é outra conversa. A ordem dos campos muda, a quebra de linha muda, e uma vírgula dentro de um texto engana o `cut`. O `jq` lê a estrutura e devolve o campo pedido.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Os alertas de nível alto, em CSV",
          code: `$ cat alertas.json
{"alertas":[{"ip":"203.0.113.8","nivel":"alto","regra":"ssh, falha"},
            {"ip":"198.51.100.23","nivel":"baixo","regra":"ssh"},
            {"ip":"192.0.2.44","nivel":"alto","regra":"web"}]}

$ jq -r '.alertas[] | select(.nivel == "alto") | [.ip, .regra] | @csv' alertas.json
"203.0.113.8","ssh, falha"
"192.0.2.44","web"`,
          notes: [
            {
              from: 6,
              text: "`.alertas[]` abre a lista, `select` filtra e `@csv` escreve com as aspas certas.",
            },
            { from: 7, text: "A vírgula de `ssh, falha` continua dentro do campo." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "pergunte-ao-json",
            title: "Pergunte ao JSON",
            level: "pratica",
            prompt:
              'Um inventário tem o formato `{"maquinas":[{"nome":"srv1","porta":22,"dono":"bia"}, …]}`. Complete o comando que lista, sem aspas e sem repetir, o nome das máquinas com a porta 3389 aberta.',
            lang: "bash",
            template:
              "jq {{1}} '.{{2}}[] | {{3}}(.porta == {{4}}) | .{{5}}' inventario.json | sort -u",
            blanks: [
              { accept: ["-r", "--raw-output"] },
              { accept: ["maquinas"] },
              { accept: ["select"] },
              { accept: ["3389"] },
              { accept: ["nome"] },
            ],
            hints: [
              "A opção que tira as aspas da saída está no exemplo, logo depois do `jq`.",
              "`porta` é número, então vai sem aspas na comparação.",
            ],
            explain:
              'Se você escrevesse `"3389"`, com aspas, o `jq` compararia texto com número, não acharia nada e não reclamaria. É o silêncio do primeiro capítulo de novo: teste com uma máquina que você sabe que está na lista.',
          },
        },
        {
          k: "texto",
          text: 'Quando passar para o Python? Quando a pergunta precisa lembrar de algo entre uma linha e outra, como "falhou três vezes e depois entrou". Dá para fazer em `awk`, e seis meses depois ninguém entende.',
        },
        {
          k: "tabela",
          caption: "Bash ou Python?",
          head: ["Situação", "Escolha", "Motivo"],
          rows: [
            ["Contar, filtrar, encadear programas", "Bash", "Uma linha, e você vê cada etapa"],
            ["Pergunta que você faz uma vez só", "Bash", "O histórico do terminal já é o registro"],
            [
              "Cruzar linhas, datas ou dois arquivos",
              "Python",
              "Dicionários e fuso horário prontos",
            ],
            ["Texto que veio de fora", "Python", "Lista de argumentos, sem shell no meio"],
            ["Outra pessoa vai confiar no número", "Python", "Dá para testar função por função"],
          ],
        },
      ],
    },
    {
      id: "o-endereco-que-virou-comando",
      title: "O endereço que virou comando",
      covers: [
        "cs-python-e-bash--subprocess-sem-injecao",
        "cs-python-e-bash--rede-com-python",
        "cs-python-e-bash--escopo-no-codigo",
      ],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "O shell lê o texto",
            verdict: "evite",
            code: {
              lang: "python",
              code: 'alvo = input("IP: ")\nsubprocess.run(\n    "ping -c 1 " + alvo,\n    shell=True,\n)',
            },
            text: "Quem digita `127.0.0.1; cat /etc/passwd` roda dois comandos com a sua conta.",
          },
          right: {
            title: "O texto é só um argumento",
            verdict: "prefira",
            code: {
              lang: "python",
              code: 'alvo = input("IP: ")\nsubprocess.run(\n    ["ping", "-c", "1", alvo],\n    check=True, timeout=5,\n)',
            },
            text: "O mesmo texto vira o nome de uma máquina que não existe, e o `ping` reclama.",
          },
        },
        {
          k: "texto",
          text: "Com `shell=True`, a frase passa por um shell, e `;`, `|` e `$( )` voltam a ter poder. Com a lista, cada item chega inteiro ao programa. O `check=True` transforma código de saída ruim em exceção, e o `timeout` impede que o script espere para sempre. Falta um buraco: um alvo que começa com `-` ainda pode virar opção do programa chamado. Por isso a lista não dispensa a validação.",
        },
        {
          k: "texto",
          text: 'O módulo `ipaddress` valida e compara: `ip_address("10.0.0.300")` lança `ValueError`, e `ip_address(x) in ip_network("192.168.56.0/24")` diz se o endereço está na faixa. Use os dois para o script recusar o que está fora do combinado. Escopo escrito num documento depende da sua atenção às duas da manhã. Escopo no código não depende.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Testar uma porta sem ferramenta externa",
          code: `import socket
import time


def aberta(ip, porta, espera=2):
    try:
        with socket.create_connection((ip, porta), timeout=espera):
            return True
    except OSError:
        return False


def testar(alvos, porta, de_verdade=False):
    for ip in alvos:
        if not de_verdade:
            print("simulação: testaria", ip, porta)
            continue
        print(ip, porta, aberta(ip, porta))
        time.sleep(0.5)`,
          notes: [
            { from: 7, text: "Sem `timeout`, uma porta filtrada segura o script por minutos." },
            {
              from: 9,
              text: "Recusa, silêncio e falta de rota são todos `OSError`. Um alvo ruim não derruba a lista.",
            },
            {
              from: 13,
              text: "O padrão é não fazer. Quem quer valer precisa escrever `de_verdade=True`.",
            },
            {
              from: 19,
              text: "Uma pausa entre alvos. O script não pode virar a negação de serviço.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "um-ping-com-limites",
            runtime: "python",
            title: "Um ping que conhece o limite",
            level: "pratica",
            prompt:
              "Complete `comando_ping(alvo, permitidas)`. Ela não roda nada: devolve a lista que você entregaria ao `subprocess.run`, no formato `['ping', '-c', '1', '192.168.56.10']`.\n- Se `alvo` não é um endereço IP, ela lança `ValueError`.\n- Se ele está fora de todas as faixas de `permitidas`, uma lista de textos como `\"192.168.56.0/24\"`, ela também lança `ValueError`.\n- Lista de faixas vazia não permite nada.",
            setup: `def tenta(alvo, permitidas):
    try:
        return comando_ping(alvo, permitidas)
    except ValueError:
        return "recusado"
`,
            starter: `import ipaddress


def comando_ping(alvo, permitidas):
    # falta validar o endereço e a faixa
    return "ping -c 1 " + alvo


print(comando_ping("192.168.56.10", ["192.168.56.0/24"]))
`,
            solution: `import ipaddress


def comando_ping(alvo, permitidas):
    ip = ipaddress.ip_address(alvo)
    if not any(ip in ipaddress.ip_network(faixa) for faixa in permitidas):
        raise ValueError(f"{ip} está fora do escopo")
    return ["ping", "-c", "1", str(ip)]


print(comando_ping("192.168.56.10", ["192.168.56.0/24"]))
`,
            tests: [
              {
                name: "devolve uma lista, com o alvo num item só",
                hint: "Quatro textos separados, dentro de colchetes.",
                expr: 'tenta("192.168.56.10", ["192.168.56.0/24"])',
                expect: "['ping', '-c', '1', '192.168.56.10']",
              },
              {
                name: "recusa texto que não é endereço",
                hint: "`ipaddress.ip_address` já lança `ValueError`. Deixe o erro subir.",
                expr: '[tenta(a, ["0.0.0.0/0"]) for a in ("127.0.0.1; id", "-f", "exemplo.test", "10.0.0.300", "")]',
                expect: "['recusado', 'recusado', 'recusado', 'recusado', 'recusado']",
              },
              {
                name: "recusa endereço fora das faixas",
                hint: "`192.168.5` é o começo de muita coisa. Compare com `ip in ip_network(faixa)`, não com texto.",
                expr: '[tenta(a, ["192.168.56.0/26"]) for a in ("8.8.8.8", "192.168.56.64", "192.168.57.1")]',
                expect: "['recusado', 'recusado', 'recusado']",
              },
              {
                name: "aceita qualquer uma das faixas",
                hint: "Basta uma faixa conter o endereço. `any` faz essa pergunta.",
                expr: 'tenta("10.1.2.3", ["192.168.56.0/24", "10.0.0.0/8"])',
                expect: "['ping', '-c', '1', '10.1.2.3']",
              },
              {
                name: "sem faixa nenhuma, nada é permitido",
                hint: "Lista vazia é o caso em que alguém esqueceu de configurar. O seguro é recusar.",
                expr: 'tenta("192.168.56.10", [])',
                expect: "'recusado'",
              },
            ],
            hints: [
              "Três passos: transformar `alvo` em endereço, conferir as faixas, montar a lista.",
              "`any(ip in ipaddress.ip_network(f) for f in permitidas)` é verdadeiro se alguma faixa contém o endereço.",
              'Para recusar: `raise ValueError("fora do escopo")`.',
            ],
            explain:
              "Agora `-f`, que no `ping` é inundação de pacotes, morre na validação, e um endereço digitado errado não sai do laboratório. A lista de faixas pode morar num arquivo ao lado do script, junto com o nome de quem autorizou.",
          },
        },
        {
          k: "texto",
          text: 'Para buscar páginas, `urllib.request.urlopen(url, timeout=5)` e a biblioteca `requests` conferem o certificado do servidor por padrão. Se o certificado não vale, a conexão falha, e muita resposta de fórum manda pôr `verify=False`. Isso não conserta nada: o script passa a aceitar qualquer um que esteja no meio do caminho. Certificado interno se resolve apontando para a autoridade da empresa, com `verify="ca.pem"`.',
        },
        {
          k: "texto",
          text: "Por fim, deixe rastro do que o próprio script fez: hora, alvo, resultado e versão, num arquivo que só cresce. Se amanhã alguém perguntar de onde vieram aquelas conexões, você responde em um minuto.",
        },
      ],
    },
    {
      id: "quem-escreveu-esse-dado",
      title: "Quem escreveu esse dado?",
      covers: [
        "cs-python-e-bash--dados-nao-confiaveis",
        "cs-python-e-bash--segredos-e-aleatoriedade",
      ],
      blocks: [
        {
          k: "texto",
          text: "Log parece neutro, mas parte dele foi escrita pelo atacante. O nome da conta numa tentativa de SSH é o que ele digitou, e pode ser `ana from 192.168.56.20 port 22 ssh2`. Um padrão apressado lê o endereço falso e manda você bloquear a ana.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O primeiro `from` ou o último?",
          code: `import re

linha = ("Failed password for invalid user ana from 192.168.56.20 port 22 ssh2"
         " from 203.0.113.9 port 40122 ssh2")

print(re.search(r"from (\\S+) port", linha).group(1))
print(re.search(r"for (.*) from (\\S+) port \\d+ ssh2", linha).group(2))`,
          output: "192.168.56.20\n203.0.113.9",
          notes: [
            { from: 6, text: "Pega o primeiro que encontra, e esse foi o atacante que escreveu." },
            {
              from: 7,
              text: "O `.*` engole o máximo que pode, então o `from` que sobra é o último, posto pelo servidor.",
            },
          ],
        },
        {
          k: "texto",
          text: "A mesma desconfiança vale para nome de arquivo, JSON recebido e campo de formulário. Valide antes de usar: é número? está na faixa? tem o tamanho esperado? O que não passa é recusado, em vez de consertado. Nunca passe texto de fora para `eval`, que o executa. Nem para `pickle.loads`: a documentação avisa que um pickle montado de propósito roda código ao ser aberto. Para trocar dados, use JSON. Para nomes de arquivo, resolva o caminho e confira onde ele foi parar.",
        },
        {
          k: "tabela",
          caption: "De onde vem, o que pode dar errado, o que fazer",
          head: ["Dado", "Risco", "Defesa"],
          rows: [
            [
              "Nome de conta no log",
              "Endereço falso na sua lista de bloqueio",
              "Prender o padrão à parte que o servidor escreveu",
            ],
            [
              "Nome de arquivo pedido por alguém",
              "Leitura de arquivo fora da pasta",
              "Resolver o caminho e conferir o destino",
            ],
            [
              "Quantidade em texto, como `10000000000`",
              "Memória esgotada ou laço sem fim",
              "`int()` e uma faixa aceitável",
            ],
            [
              "Célula que vai para o seu CSV",
              "Texto que começa com `=`, `+`, `-` ou `@` vira fórmula na planilha",
              "Recusar, ou pôr um apóstrofo na frente. O Excel pode tirá-lo quando salva e reabre",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "so-dentro-da-pasta",
            runtime: "python",
            title: "Só dentro da pasta",
            level: "pratica",
            prompt:
              "Uma página interna mostra arquivos de log pelo nome que a pessoa pede. Complete `caminho_do_log(base, nome)`: devolve, como texto, o caminho completo do arquivo dentro de `base`, e lança `ValueError` quando o nome leva para fora dela.\n- `../` no meio do nome não é proibido, desde que o resultado continue dentro.\n- Pastas vizinhas com nome parecido, como `/srv/logs-antigos`, estão fora de `/srv/logs`.\nO `resolve()` do `pathlib` desfaz os `..`, e `is_relative_to` diz se um caminho está dentro de outro.",
            setup: `def pede(nome):
    try:
        return caminho_do_log("/srv/logs", nome)
    except ValueError:
        return "fora"
`,
            starter: `from pathlib import Path


def caminho_do_log(base, nome):
    return str(Path(base) / nome)


print(caminho_do_log("/srv/logs", "web/acesso.log"))
print(caminho_do_log("/srv/logs", "../../etc/passwd"))
`,
            solution: `from pathlib import Path


def caminho_do_log(base, nome):
    raiz = Path(base).resolve()
    caminho = (raiz / nome).resolve()
    if not caminho.is_relative_to(raiz):
        raise ValueError("fora da pasta de logs")
    return str(caminho)


print(caminho_do_log("/srv/logs", "web/acesso.log"))
`,
            tests: [
              {
                name: "nome comum passa",
                expr: '[pede("ssh.log"), pede("web/acesso.log")]',
                expect: "['/srv/logs/ssh.log', '/srv/logs/web/acesso.log']",
              },
              {
                name: "subir de pasta é recusado",
                hint: "Junte, resolva e só então compare com a base.",
                expr: '[pede("../../etc/passwd"), pede("web/../../segredo")]',
                expect: "['fora', 'fora']",
              },
              {
                name: "caminho absoluto é recusado",
                hint: '`Path(base) / "/etc/passwd"` joga a base fora. Conferir depois de juntar resolve.',
                expr: 'pede("/etc/passwd")',
                expect: "'fora'",
              },
              {
                name: "pasta vizinha com nome parecido é recusada",
                hint: "`startswith` acha que `/srv/logs-antigos` começa com `/srv/logs`. E começa mesmo.",
                expr: 'pede("../logs-antigos/ssh.log")',
                expect: "'fora'",
              },
              {
                name: "nome com dois pontos seguidos ou volta para dentro passa",
                hint: "Proibir `..` no texto recusa arquivo honesto. Compare o caminho final.",
                expr: '[pede("ssh..log"), pede("web/../ssh.log")]',
                expect: "['/srv/logs/ssh..log', '/srv/logs/ssh.log']",
              },
            ],
            hints: [
              "Resolva os dois lados: a base e o caminho juntado.",
              "Depois, `if not caminho.is_relative_to(raiz): raise ValueError(...)`.",
            ],
            explain:
              "Você não procurou texto perigoso no nome. Deixou o sistema dizer aonde o caminho chega e conferiu o destino. Lista de coisas proibidas sempre esquece uma, como o caminho absoluto. O `resolve()` ainda segue atalhos, então um link dentro da pasta que aponta para fora também é pego.",
          },
        },
        {
          k: "texto",
          text: 'Segredo tem duas regras. A primeira: não deixe onde os outros leem. Senha escrita no código vai para o Git e fica no histórico para sempre, e senha passada como argumento aparece no `ps` de qualquer conta da máquina. Leia de uma variável de ambiente, com `os.environ["NOME"]`, ou de um cofre de senhas.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Acaso que se repete",
          code: `import random

random.seed(1741572000)
print("%08x" % random.getrandbits(32))

random.seed(1741572000)
print("%08x" % random.getrandbits(32))`,
          output: "d962c1ca\nd962c1ca",
          notes: [
            {
              from: 3,
              text: "A semente aqui é um horário. Quem souber a hora aproximada testa poucas sementes e acha o token.",
            },
          ],
        },
        {
          k: "texto",
          text: "A segunda: não sorteie com `random`, que foi feito para simulação. `secrets.token_urlsafe(32)` usa a fonte do sistema operacional, e `secrets.compare_digest(a, b)` compara dois segredos sem que o tempo gasto revele quantas letras acertaram.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "leia-antes-de-rodar",
            title: "Leia antes de rodar",
            level: "pratica",
            prompt:
              "Um colega mandou este auxiliar e pediu que você rode no servidor. Marque as quatro linhas que você devolveria com um pedido de mudança.",
            lang: "python",
            code: `import os, pickle, random, subprocess
import requests

CHAVE = "sk-interna-93f1"
BASE = os.environ["PAINEL_URL"]

def novo_codigo():
    return str(random.randint(0, 999999)).zfill(6)

def buscar(caminho):
    return requests.get(BASE + caminho, timeout=5, verify=False)

def carregar_sessao(corpo):
    return pickle.loads(corpo)

def versao():
    return subprocess.run(["uname", "-r"], check=True, timeout=5)`,
            lines: [4, 8, 11, 14],
            hints: [
              "Uma linha guarda um segredo, uma sorteia, uma desliga uma conferência e uma abre dado que veio de fora.",
              "`subprocess` não é defeito por si. Olhe como ele foi chamado e com que texto.",
            ],
            explain:
              "A última função está certa: lista, sem texto de fora, com limite. Repare no efeito de juntar as linhas 11 e 14: sem conferir o certificado, qualquer um no meio do caminho entrega o corpo, e o `pickle` executa. Dois descuidos médios viram uma invasão.",
          },
        },
      ],
    },
    {
      id: "a-prova-do-script",
      title: "A prova do script",
      covers: ["cs-python-e-bash--testes-e-reproducao"],
      blocks: [
        {
          k: "texto",
          text: "Resultado de script sem teste é opinião. O `pytest` roda toda função que começa com `test_`, e cada `assert` é uma pergunta com resposta conhecida. Uma amostra de seis linhas basta, se forem as linhas certas: uma falha comum, uma conta que não existe, uma entrada, uma linha em branco, uma de outro programa e uma com o formato quebrado. Tire de um log de verdade, com os nomes trocados, e guarde junto do código. Quando o script errar em produção, a linha que o enganou vira a sétima.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "test_analise.py",
          code: `from analise import contar_falhas


def test_conta_inexistente_tambem_e_falha():
    linha = "Failed password for invalid user admin from 192.0.2.1 port 1 ssh2"
    assert contar_falhas([linha]) == ({"192.0.2.1": 1}, 0)


def test_linha_desconhecida_e_contada():
    assert contar_falhas(["formato novo"]) == ({}, 1)`,
          notes: [
            {
              from: 4,
              text: "O nome conta o caso. Quando falha, você sabe o que quebrou sem abrir o arquivo.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-teste-que-faltou",
            title: "O teste que faltou",
            level: "pratica",
            prompt:
              "O colega da abertura tinha um teste, e ele passava. Qual destes, se existisse, teria falhado antes da noite da invasão?",
            options: [
              {
                text: "Rodar o script sobre um log vazio e conferir que ele responde 0",
                correct: false,
                feedback: "Ele responde 0 mesmo. É um bom teste, mas o defeito não passa por aqui.",
              },
              {
                text: "Uma amostra com `invalid user`, comparada com a contagem feita à mão",
                correct: true,
                feedback:
                  "A mão diz 3 e o script diz 1. A resposta esperada veio de fora do próprio script.",
              },
              {
                text: "Rodar duas vezes sobre o mesmo log e conferir que o resultado não muda",
                correct: false,
                feedback: "Não muda: ele erra igual nas duas vezes.",
              },
              {
                text: "Dez mil linhas de `Failed password for ana`, para medir a velocidade",
                correct: false,
                feedback:
                  "Todas têm uma palavra só entre `for` e `from`. O padrão acerta as dez mil.",
              },
            ],
            hints: [
              "O defeito aparece num formato de linha. Qual opção traz esse formato?",
              "O teste também precisa saber a resposta certa sem perguntar ao script.",
            ],
            explain:
              "O teste que ele tinha só usava contas que existem, porque foi o que ele imaginou. Amostra tirada do log real traz o que ninguém imaginou. Toda vez que um caso estranho aparecer, ele vira um teste.",
          },
        },
        {
          k: "texto",
          text: "Para outra pessoa repetir o seu resultado, faltam três coisas: um ambiente virtual, criado com `python3 -m venv .venv`, as versões fixadas num `requirements.txt` e o código no Git. No relatório, escreva qual versão do script gerou aquele número e o `sha256sum` do log que ele leu. Com os dois, qualquer pessoa refaz a conta e chega ao mesmo lugar.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "quem-entrou-nessa-noite",
    runtime: "python",
    title: "Quem entrou nessa noite",
    level: "desafio",
    prompt:
      "Escreva `analisar(texto, limite, conhecidas)`. Ela recebe o log inteiro num texto e devolve um dicionário com quatro chaves:\n- `insistentes`: dicionário de endereço e número de falhas, só de quem tem `limite` falhas ou mais;\n- `entrou_apos_falhas`: lista de pares `(conta, ip)`, sem repetir e em ordem alfabética, de quem entrou depois de errar pelo menos `limite` vezes com a mesma conta e o mesmo endereço;\n- `contas_novas`: lista em ordem alfabética das contas que entraram e não estão em `conhecidas`;\n- `nao_entendidas`: quantas linhas, fora as em branco, não são falha nem entrada.\nDuas armadilhas do mundo real: as linhas podem vir fora de ordem e com fusos diferentes, e o nome da conta foi digitado por quem tentou entrar, então pode ter espaço e até um `from` falso. O endereço que vale é o último.",
    setup: `def _l(hora, resultado, conta, ip, metodo="password"):
    return f"{hora} portal sshd[77]: {resultado} {metodo} for {conta} from {ip} port 40122 ssh2"


def _h(n):
    return f"2026-03-03T02:{n:02d}:00+00:00"


def _entra(pares):
    linhas, n = [], 0
    for conta, ip in pares:
        linhas += [_l(_h(n), "Failed", conta, ip), _l(_h(n + 1), "Accepted", conta, ip)]
        n += 2
    return "\\n".join(linhas)


def _falhas(n, conta="caio", ip="203.0.113.8", inicio=0):
    return [_l(_h(inicio + i), "Failed", conta, ip) for i in range(n)]
`,
    starter: `import re
from datetime import datetime

LOG = """\\
2026-03-03T02:31:00+00:00 portal sshd[31]: Failed password for caio from 203.0.113.8 port 50200 ssh2
2026-03-03T02:31:08+00:00 portal sshd[32]: Failed password for caio from 203.0.113.8 port 50201 ssh2
2026-03-03T02:31:15+00:00 portal sshd[33]: Failed password for invalid user admin from 198.51.100.23 port 40100 ssh2
2026-03-03T02:31:55+00:00 portal sshd[34]: Accepted password for caio from 203.0.113.8 port 50206 ssh2
2026-03-03T02:32:10+00:00 portal sshd[34]: Connection closed by 203.0.113.8 port 50206
"""


def analisar(texto, limite, conhecidas):
    insistentes = {}
    entrou = []
    novas = []
    nao_entendidas = 0
    # leia cada linha, ordene pela hora e só depois conte
    return {
        "insistentes": insistentes,
        "entrou_apos_falhas": entrou,
        "contas_novas": novas,
        "nao_entendidas": nao_entendidas,
    }


for chave, valor in analisar(LOG, 2, {"ana", "bia"}).items():
    print(chave, valor)
`,
    solution: `import re
from datetime import datetime

LOG = """\\
2026-03-03T02:31:00+00:00 portal sshd[31]: Failed password for caio from 203.0.113.8 port 50200 ssh2
2026-03-03T02:31:08+00:00 portal sshd[32]: Failed password for caio from 203.0.113.8 port 50201 ssh2
2026-03-03T02:31:15+00:00 portal sshd[33]: Failed password for invalid user admin from 198.51.100.23 port 40100 ssh2
2026-03-03T02:31:55+00:00 portal sshd[34]: Accepted password for caio from 203.0.113.8 port 50206 ssh2
2026-03-03T02:32:10+00:00 portal sshd[34]: Connection closed by 203.0.113.8 port 50206
"""

LINHA = re.compile(
    r"^(\\S+) .*?(Failed|Accepted) \\S+ for (?:invalid user )?(.*) from (\\S+) port \\d+ ssh2"
)


def analisar(texto, limite, conhecidas):
    eventos = []
    nao_entendidas = 0
    for linha in texto.splitlines():
        if not linha.strip():
            continue
        achou = LINHA.search(linha)
        if not achou:
            nao_entendidas += 1
            continue
        hora, resultado, conta, ip = achou.groups()
        eventos.append((datetime.fromisoformat(hora), resultado, conta, ip))
    eventos.sort(key=lambda e: e[0])

    por_ip = {}
    por_par = {}
    entrou = set()
    novas = set()
    for _, resultado, conta, ip in eventos:
        if resultado == "Failed":
            por_ip[ip] = por_ip.get(ip, 0) + 1
            por_par[(conta, ip)] = por_par.get((conta, ip), 0) + 1
        else:
            if por_par.get((conta, ip), 0) >= limite:
                entrou.add((conta, ip))
            if conta not in conhecidas:
                novas.add(conta)

    return {
        "insistentes": {ip: n for ip, n in por_ip.items() if n >= limite},
        "entrou_apos_falhas": sorted(entrou),
        "contas_novas": sorted(novas),
        "nao_entendidas": nao_entendidas,
    }


for chave, valor in analisar(LOG, 2, {"ana", "bia"}).items():
    print(chave, valor)
`,
    tests: [
      {
        name: "insistentes: soma por endereço, a partir do limite",
        hint: "Some as falhas de contas diferentes do mesmo endereço, e use `>=` com o limite.",
        expr: 'dict(sorted(analisar("\\n".join(_falhas(2) + _falhas(1, "invalid user x y") + _falhas(2, "bia", "192.0.2.5")), 3, set())["insistentes"].items()))',
        expect: "{'203.0.113.8': 3}",
      },
      {
        name: "entrou depois de falhar: mesma conta e mesmo endereço",
        hint: "Guarde a contagem pelo par `(conta, ip)`. Falha da bia não conta para a entrada do caio.",
        expr: '[tuple(p) for p in analisar("\\n".join(_falhas(3) + [_l(_h(9), "Accepted", "caio", "203.0.113.8"), _l(_h(10), "Accepted", "bia", "203.0.113.8"), _l(_h(11), "Accepted", "caio", "192.168.56.35")]), 3, set())["entrou_apos_falhas"]]',
        expect: "[('caio', '203.0.113.8')]",
      },
      {
        name: "falha que veio depois da entrada não conta",
        hint: "A ordem importa: na hora da entrada, quantas falhas já tinham acontecido?",
        expr: 'list(analisar("\\n".join([_l(_h(1), "Accepted", "caio", "203.0.113.8")] + _falhas(3, inicio=5)), 3, set())["entrou_apos_falhas"])',
        expect: "[]",
      },
      {
        name: "linhas fora de ordem e com outro fuso",
        hint: "Transforme a hora com `datetime.fromisoformat` e ordene antes de contar. `23:31-03:00` é depois de `02:02+00:00`.",
        expr: '[tuple(p) for p in analisar("\\n".join([_l("2026-03-02T23:31:55-03:00", "Accepted", "caio", "203.0.113.8")] + _falhas(3)[::-1]), 3, set())["entrou_apos_falhas"]]',
        expect: "[('caio', '203.0.113.8')]",
      },
      {
        name: "pares em ordem alfabética e sem repetir",
        hint: "O caio entrou duas vezes e aparece uma. Um conjunto tira a repetição, e `sorted` põe em ordem.",
        expr: '[" ".join(p) for p in analisar(_entra([("rui", "192.0.2.4"), ("caio", "192.0.2.9"), ("eva", "192.0.2.4"), ("caio", "192.0.2.9"), ("caio", "192.0.2.4"), ("bia", "192.0.2.7")]), 1, set())["entrou_apos_falhas"]]',
        expect:
          "['bia 192.0.2.7', 'caio 192.0.2.4', 'caio 192.0.2.9', 'eva 192.0.2.4', 'rui 192.0.2.4']",
      },
      {
        name: "contas novas: só quem entrou, em ordem e sem repetir",
        hint: "Quem falhou não entrou. Use um conjunto e termine com `sorted`.",
        expr: 'list(analisar("\\n".join([_l(_h(1), "Accepted", "zeca", "192.0.2.7"), _l(_h(2), "Accepted", "svc_print", "192.0.2.7", "publickey"), _l(_h(3), "Accepted", "zeca", "192.0.2.8"), _l(_h(4), "Accepted", "ana", "192.0.2.7"), _l(_h(5), "Accepted", "eva", "192.0.2.7"), _l(_h(6), "Accepted", "bia", "192.0.2.7")] + _falhas(1)), 3, {"ana"})["contas_novas"])',
        expect: "['bia', 'eva', 'svc_print', 'zeca']",
      },
      {
        name: "conta as linhas que não entendeu, menos as em branco",
        hint: "Tudo o que não casa com o padrão soma, exceto a linha que é vazia depois do `strip()`.",
        expr: 'analisar("\\n".join(["", "Connection closed by 192.0.2.1", "   ", "formato novo"] + _falhas(1)), 3, set())["nao_entendidas"]',
        expect: "2",
      },
      {
        name: "`from` falso dentro do nome da conta",
        hint: "O padrão precisa ficar com o último `from … port`. Um `(.*)` antes dele engole os outros.",
        expr: 'dict(analisar("\\n".join(_falhas(3, "invalid user ana from 192.168.56.20 port 22 ssh2", "203.0.113.9")), 3, set())["insistentes"])',
        expect: "{'203.0.113.9': 3}",
      },
      {
        name: "log vazio",
        hint: "Sem linhas, as quatro chaves continuam existindo, vazias.",
        expr: '(lambda r: (dict(r["insistentes"]), list(r["entrou_apos_falhas"]), list(r["contas_novas"]), r["nao_entendidas"]))(analisar("", 3, set()))',
        expect: "({}, [], [], 0)",
      },
    ],
    hints: [
      "Separe em duas passadas: a primeira lê as linhas e monta uma lista de `(hora, resultado, conta, ip)`, a segunda percorre a lista já ordenada.",
      "O padrão do capítulo 5, com `(.*)` antes do último `from`, resolve o nome mentiroso.",
      "Dois dicionários: um conta por `ip`, o outro por `(conta, ip)`.",
    ],
    explain:
      "Com limite 2, o exemplo devolve o caio e o endereço dele, e avisa de uma linha que não entendeu. É a ferramenta que faltou na abertura. Na sua máquina, acrescente `argparse` para receber arquivo e limite, `csv` para a saída, e transforme estes nove casos em testes do `pytest`. O mais valioso deles é o do `from` falso, porque alguém tentou enganar você de propósito.",
  },
  recap: [
    "Script de log conta e mostra as linhas que não entendeu. Zero sem esse número não quer dizer nada.",
    "`set -euo pipefail`, aspas em toda variável, `mktemp` e `trap`: o roteiro para antes de estragar.",
    "JSON se lê com `jq` ou com o módulo `json`, nunca recortado por vírgula.",
    "Lista de argumentos no `subprocess`, endereço validado e faixa permitida escrita no código.",
    "Parte do log foi escrita pelo atacante. Resolva o caminho, use o último `from`, fique longe de `eval` e `pickle`.",
    "`secrets` para segredo, `random` para simulação, e senha fora do código e do `ps`.",
  ],
};
