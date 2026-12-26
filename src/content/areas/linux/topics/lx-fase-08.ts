import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_08: Topic[] = [
  defineTopic("lx-logs-e-journal", {
    summary:
      "Achar a linha que explica o problema com filtros do journal, decidir quanto guardar, mandar uma cópia para fora e rotacionar arquivo de log sem perder dado nem encher o disco.",
    why: "O servidor quase sempre já escreveu o motivo da falha. O difícil é achar a linha entre milhões, na hora certa, e descobrir que ela ainda existe. Log que some no reinício, que para de ser gravado ou que lota o disco à noite são três faces do mesmo descuido. Quem configura isso antes resolve em minutos o que os outros tentam reproduzir por dias.",
    subtopics: [
      {
        id: "lx-logs-e-journal--filtrar-com-journalctl",
        text: 'Chegar à linha certa: `journalctl -u nginx --since "10 min ago"`, `-p err`, `-b -1` para a inicialização anterior, `-k` para o kernel e `-g` para expressão regular. Combinar filtros, seguir ao vivo com `-f` e ver todos os campos com `-o verbose`',
      },
      {
        id: "lx-logs-e-journal--guardar-entre-reinicios",
        text: "Journal que sobrevive ao reinício: `Storage=persistent` ou a existência de `/var/log/journal`, porque sem isso ele fica em `/run`, na memória. Conferir com `journalctl --list-boots`, limitar com `SystemMaxUse=` e liberar espaço com `journalctl --vacuum-size=500M`",
      },
      {
        id: "lx-logs-e-journal--prioridade-facilidade-e-logger",
        text: "Prioridade (de `emerg`, 0, a `debug`, 7) e facilidade (`auth`, `cron`, `mail`, `local0` a `local7`), herdadas do syslog. Gravar do seu script com `logger -t backup -p local0.err` ou `systemd-cat`, para que a falha tenha nome e possa ser filtrada",
      },
      {
        id: "lx-logs-e-journal--rsyslog",
        text: "rsyslog, que transforma mensagem em arquivo: seletor `facilidade.prioridade` e destino, com testes em `rsyslogd -N1`. Arquivos `/var/log/messages` e `secure` no RHEL, `syslog` e `auth.log` no Debian, onde ele deixou de vir instalado por padrão e o journal ficou sozinho",
      },
      {
        id: "lx-logs-e-journal--envio-remoto",
        text: "Cópia fora da máquina: ação `omfwd` por TCP, com fila em disco para aguentar a queda do destino, e recepção com `imtcp`. Usar TLS quando sai da rede confiável. `@host` envia por UDP e perde mensagem em silêncio; `@@host` usa TCP",
      },
      {
        id: "lx-logs-e-journal--logrotate",
        text: "Rotação em `/etc/logrotate.d`: `rotate`, `compress`, `delaycompress`, `create` e `postrotate` para o serviço reabrir o arquivo. `copytruncate` é o remendo para programa que não reabre, e perde linhas entre a cópia e o corte. Ensaiar com `logrotate -d` e forçar com `-f`",
      },
      {
        id: "lx-logs-e-journal--log-que-some-ou-lota",
        text: "Três casos de campo: mensagem descartada por excesso (`Suppressed` no journal, regulado por `RateLimitBurst=`), log apagado com `rm` que não libera espaço porque o processo ainda o mantém aberto (`lsof +L1` mostra), e ler o journal de um disco de outra máquina com `journalctl -D`",
      },
    ],
    tools: [
      "`journalctl`, `systemd-cat` e `logger`",
      "rsyslog",
      "logrotate",
      "`lsof` e uma segunda máquina para receber os registros",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do journalctl",
        url: "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do journald.conf",
        url: "https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html",
        free: true,
        lang: "en",
        note: "O padrão de `Storage=` depende da versão e da distribuição.",
      },
      {
        kind: "documentacao",
        title: "rsyslog: módulo de envio omfwd",
        url: "https://docs.rsyslog.com/doc/configuration/modules/omfwd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do logrotate",
        url: "https://man7.org/linux/man-pages/man8/logrotate.8.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: gestão de logs",
        url: "https://docs.rockylinux.org/10/books/admin_guide/17-log/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Filtre antes de colar: vinte linhas do período certo valem mais que o arquivo inteiro, e log costuma trazer nome, endereço e token. Peça à IA para ordenar causas e indicar o próximo filtro. Desconfie quando ela explicar um erro que aparece também nos dias em que tudo funcionou.",
      prompt:
        "Leia estes registros e me ajude a achar a causa. Eles foram filtrados por mim e tiveram nomes e IPs trocados.\n\nServidor: [sistema, função]. Sintoma e horário: [o que falhou e quando, com fuso]. Mudança recente: [qual ou nenhuma que eu saiba].\nFiltro usado: [comando journalctl completo].\n\nRegistros do momento da falha:\n```text\n[até 40 linhas]\n```\nRegistros de um período normal, mesmo filtro:\n```text\n[até 20 linhas]\n```\n\nTarefa:\n1. Aponte as linhas que só existem no período da falha.\n2. Ponha em ordem: qual evento parece causa e quais são consequência. Cite horário e linha.\n3. Dê o próximo comando de filtro para confirmar ou derrubar a sua primeira hipótese.\n4. Diga o que falta ser registrado para eu não depender de sorte na próxima vez.\nRegras: não invente mensagem que não está no texto. Se as linhas não bastarem, diga isso em vez de concluir.",
    },
    challenge:
      "Configure o journal persistente com limite de tamanho, um script seu que registre sucesso e falha com etiqueta própria, e o envio para uma segunda máquina com fila em disco. Crie uma aplicação que escreva em `/var/log/app/app.log` e rotacione esse arquivo sem perder linha. Entregue as configurações, a prova de que mensagens geradas com o destino desligado chegaram quando ele voltou, a contagem de linhas antes e depois da rotação e o relato do caso do `rm`: apague o log aberto, mostre que o espaço não voltou, ache o processo e resolva sem reiniciar a máquina.",
    mastery: [
      "Encontra a primeira mensagem de uma falha com filtros combinados, em poucos comandos.",
      "Garante que o registro sobreviva ao reinício, com tamanho limitado e cópia externa.",
      "Escreve uma rotação que o serviço respeita e prova que nenhuma linha se perdeu.",
      "Explica por que o espaço não voltou depois de apagar um log e recupera sem reiniciar.",
    ],
    selfCheck: [
      {
        question:
          "O servidor reiniciou sozinho ontem, e `journalctl -b -1` diz que não há registro. O que isso revela?",
        answer:
          "Que o journal estava só na memória e se perdeu com o reinício. Crie `/var/log/journal` ou defina `Storage=persistent` e reinicie o `systemd-journald`. Para ontem, procure em outras fontes: arquivos do rsyslog, console do provedor, registro do hardware (BMC) e gráficos de monitoramento. Vale para a próxima vez, não para esta.",
      },
      {
        question:
          "O disco encheu com um log de 40 GB. Você apagou o arquivo, e `df` continua em 100%. E agora?",
        answer:
          "O `rm` tira o nome, mas os blocos só são liberados quando o último processo que tem o arquivo aberto o fecha. `lsof +L1` mostra qual é. Recarregue ou reinicie esse serviço. Na próxima, esvazie em vez de apagar, com `truncate -s 0 arquivo`, e corrija a rotação, que é a causa.",
      },
      {
        question: "Quando usar `copytruncate`, se ele parece mais simples que o `postrotate`?",
        answer:
          "Só quando o programa não sabe reabrir o próprio log. Entre copiar e zerar há um intervalo curto, e o que for escrito nele se perde. Programas comuns aceitam um sinal ou uma recarga: use `create` com `postrotate` chamando `systemctl reload` ou o comando que a documentação do serviço indica.",
      },
    ],
  }),

  defineTopic("lx-desempenho", {
    summary:
      "Descobrir qual recurso está limitando o servidor, com um roteiro que vale para CPU, memória, disco e rede, antes de mudar qualquer configuração.",
    why: "Quando alguém diz que o servidor está lento, a reação comum é olhar um gráfico, achar um número alto e culpá-lo. Boa parte desses números é normal: memória livre baixa, carga alta por espera de disco, disco ocupado que ainda responde bem. Um método curto evita trocar de máquina por causa de uma consulta mal escrita e mostra, com medida, se o ajuste ajudou.",
    subtopics: [
      {
        id: "lx-desempenho--metodo-use",
        text: "Antes da ferramenta, a pergunta: o que está lento, para quem, desde quando e o que mudou. Depois, o método USE: para cada recurso, olhar utilização, saturação (fila) e erros. Fazer uma medida em dia normal, porque sem referência nenhum número é alto",
      },
      {
        id: "lx-desempenho--carga-media",
        text: "Carga média em `uptime`: no Linux ela conta tarefa rodando, esperando CPU e parada em espera que não pode ser interrompida (estado `D`), em geral disco ou NFS. Comparar com `nproc`, ler a tendência entre 1, 5 e 15 minutos e provar com `vmstat` se é CPU ou espera",
      },
      {
        id: "lx-desempenho--cpu",
        text: "CPU: em `vmstat 1`, ignorar a primeira linha (média desde o boot) e ler `r`, `us`, `sy`, `wa` e `st`. Um núcleo só em 100% aparece com `mpstat -P ALL 1`, e o culpado com `pidstat -u 1`. `st` alto quer dizer que o hospedeiro da máquina virtual está negando tempo",
      },
      {
        id: "lx-desempenho--memoria-e-swap",
        text: "Memória com `free -h`: a coluna que importa é `available`, porque `free` baixo só mostra que o Linux usa a sobra como cache. Sinal de falta é `si` e `so` diferentes de zero o tempo todo no `vmstat`. Swap ocupada e parada não é problema. Quem cresce: `pidstat -r 1`",
      },
      {
        id: "lx-desempenho--oom-killer",
        text: 'Processo que morre sem deixar log: o OOM killer escolhe uma vítima quando a memória acaba, e o registro fica em `journalctl -k -g "out of memory"`. A vítima não é sempre a culpada. Limitar quem consome com `MemoryMax=` na unidade e proteger o essencial com `OOMScoreAdjust=`',
      },
      {
        id: "lx-desempenho--disco",
        text: "Disco com `iostat -xz 1`: tempo de espera (`r_await`, `w_await`) e fila (`aqu-sz`) dizem mais que `%util`, que chega a 100% em SSD e RAID muito antes do limite. Quem lê e grava: `pidstat -d 1`. Comparar a latência com o normal daquele disco",
      },
      {
        id: "lx-desempenho--rede-do-servidor",
        text: "Rede do ponto de vista do servidor: tráfego por interface com `sar -n DEV 1`, erros e descartes com `ip -s link`, retransmissões em `nstat` e `ss -ti`, e fila de conexões na coluna `Recv-Q` de `ss -ltn`. Separar rede lenta de aplicação que demora a responder",
      },
      {
        id: "lx-desempenho--pressao-e-historico",
        text: "PSI em `/proc/pressure/cpu`, `memory` e `io`: a parte do tempo em que alguém (`some`) ou todos (`full`) ficaram parados esperando. Algumas distribuições exigem o parâmetro `psi=1`. O `sar` guarda o histórico e responde o que houve às 3h de ontem",
      },
      {
        id: "lx-desempenho--perfis-do-tuned",
        text: "Ajuste com ferramenta: `tuned-adm active`, `recommend`, `profile throughput-performance` e `verify`. Ver o que um perfil muda antes de aplicar, trocar uma coisa por vez, medir com a mesma carga e voltar se não melhorou. Por que `sysctl` copiado de blog costuma piorar",
      },
    ],
    tools: [
      "`vmstat`, `free`, `uptime` e `top` ou `htop`",
      "Pacote `sysstat`: `iostat`, `mpstat`, `pidstat` e `sar`",
      "`ss`, `nstat` e `ip -s link`",
      "TuneD e `stress-ng` para gerar carga na sua máquina de teste",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Brendan Gregg: método USE aplicado ao Linux",
        url: "https://www.brendangregg.com/USEmethod/use-linux.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Brendan Gregg: a carga média do Linux explicada",
        url: "https://www.brendangregg.com/blog/2017-08-08/linux-load-averages.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: PSI, informação de pressão",
        url: "https://docs.kernel.org/accounting/psi.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do iostat",
        url: "https://man7.org/linux/man-pages/man1/iostat.1.html",
        free: true,
        lang: "en",
        note: "Leia o aviso sobre `%util` em dispositivos que atendem pedidos em paralelo.",
      },
      {
        kind: "ferramenta",
        title: "TuneD: site do projeto",
        url: "https://tuned-project.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve à IA medidas de dois momentos, o lento e o normal, e peça qual recurso está no limite e por quê. Sem comparação ela trata cache como falta de memória e carga como CPU. Só aceite ajuste de `sysctl` acompanhado da medida que deve mudar e do valor atual para voltar.",
      prompt:
        "Analise o desempenho de um servidor de teste pelo método USE. Não proponha ajuste antes de achar o recurso limitante.\n\nMáquina: [núcleos, memória, tipo de disco, física ou virtual]. Função: [serviço]. Queixa: [o que está lento, para quem, desde quando]. Mudou algo: [o quê].\n\nMedidas no momento lento:\n```text\n[uptime e nproc]\n[vmstat 1 5]\n[free -h]\n[iostat -xz 1 3]\n[cat /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io]\n```\nAs mesmas medidas em horário normal:\n```text\n[cole ou escreva que não tenho]\n```\n\nTarefa:\n1. Monte uma tabela com recurso, utilização, saturação, erros e a linha que prova.\n2. Diga qual recurso limita, com que confiança, e qual medida poderia desmentir.\n3. Dê o próximo comando para achar o processo ou a consulta responsável.\n4. Só então sugira até 2 mudanças, com a medida que deve melhorar e como desfazer.\nRegras: não trate `free` baixo como falta de memória nem carga alta como falta de CPU sem mostrar o motivo. Ignore a primeira amostra do vmstat e do iostat.",
    },
    challenge:
      "Numa máquina de laboratório, meça o estado normal e guarde. Depois provoque quatro situações, uma de cada vez: CPU ocupada, memória insuficiente até o OOM killer agir, disco saturado e um serviço limitado por `MemoryMax=`. Peça para outra pessoa, ou um script com sorteio, escolher a ordem sem contar. Identifique cada uma só pelas medidas. Entregue uma tabela com os números normais e os alterados, o comando que decidiu cada caso, o processo culpado e um ajuste testado com medida antes e depois, dizendo se valeu a pena.",
    mastery: [
      "Diz qual recurso limita o servidor e mostra a medida que sustenta a conclusão.",
      "Explica uma carga média alta com CPU ociosa e encontra quem está esperando.",
      "Diferencia memória usada como cache de falta real de memória.",
      "Prova que um processo foi morto pelo OOM killer e evita a repetição sem apenas comprar mais memória.",
      "Compara um ajuste antes e depois com a mesma carga e o desfaz quando não ajuda.",
    ],
    selfCheck: [
      {
        question: "Servidor de 4 núcleos com carga média 12 e CPU 90% ociosa. Faltam núcleos?",
        answer:
          "Não. A carga também conta tarefas no estado `D`, que esperam algo como disco ou NFS. Confirme com a coluna `b` do `vmstat` e com `ps -eo state,pid,cmd`, procurando `D`, e siga para `iostat -xz 1` e `/proc/pressure/io`. O problema está no armazenamento, e mais CPU não mudaria nada.",
      },
      {
        question:
          "`free -h` mostra 200 MB livres de 16 GB, com 11 GB disponíveis. É hora de aumentar a memória?",
        answer:
          "Não. O Linux usa a memória parada como cache de disco e a devolve quando um programa pede. A coluna `available` estima quanto pode ser entregue sem recorrer à swap, e 11 GB é folga. Preocupe-se quando `available` fica perto de zero com `si` e `so` ativos ou com pressão alta em `/proc/pressure/memory`.",
      },
      {
        question: "O `iostat` mostra `%util` em 100% num SSD NVMe. O disco chegou ao limite?",
        answer:
          "Não dá para afirmar. `%util` é a parte do tempo em que havia pelo menos um pedido em andamento, e um NVMe atende muitos ao mesmo tempo. Olhe a espera (`r_await`, `w_await`) e a fila (`aqu-sz`): se a espera segue baixa, ainda há folga. O manual do `iostat` traz esse aviso.",
      },
    ],
  }),

  defineTopic("lx-metricas-e-alertas", {
    summary:
      "Coletar métricas do servidor com Prometheus, perguntar com PromQL, desenhar um painel que responde e criar alertas que só acordam alguém quando há o que fazer.",
    why: "Sem métrica, você descobre a pane pelo cliente. Com métrica demais e alerta mal feito, descobre pelo cansaço: cinquenta avisos por noite, todos ignorados, inclusive o que importava. Este tópico cobre as duas pontas. Primeiro medir o que ajuda a decidir, depois avisar pelo que o usuário sente, e deixar a causa no painel para quem for investigar.",
    subtopics: [
      {
        id: "lx-metricas-e-alertas--modelo-do-prometheus",
        text: "Como o Prometheus pensa: ele busca os números em cada alvo a cada intervalo e guarda séries com nome e rótulos. Contador só cresce, medidor sobe e desce, histograma conta por faixa. A métrica `up` diz se o alvo respondeu. Rótulo com valor infinito (id de usuário) derruba o servidor",
      },
      {
        id: "lx-metricas-e-alertas--coletar-do-servidor",
        text: "Node Exporter na porta 9100, alvo em `scrape_configs`, `promtool check config` antes de recarregar e a página de alvos para conferir. O exportador responde a quem perguntar: restringir no firewall ou ligar TLS e senha. Métrica do seu script pelo diretório de arquivos de texto",
      },
      {
        id: "lx-metricas-e-alertas--consultar-com-promql",
        text: 'PromQL do dia a dia: `rate(node_cpu_seconds_total{mode="idle"}[5m])` antes de `sum by (instance)`, uso de memória a partir de `node_memory_MemAvailable_bytes` e `predict_linear()` para saber se o disco enche em 24 horas. Por que nunca usar o contador cru',
      },
      {
        id: "lx-metricas-e-alertas--painel-que-responde",
        text: "Painel no Grafana que responde perguntas em ordem: o serviço está bem para quem usa, depois os recursos e depois os detalhes. Percentil em vez de média para tempo de resposta, eixo começando do zero quando a comparação pede, e painel guardado como arquivo no Git",
      },
      {
        id: "lx-metricas-e-alertas--sli-slo-e-orcamento",
        text: "SLI é a medida do que o usuário sente (pedidos bons sobre o total), e SLO é a meta combinada. A folga vira orçamento de erro: meta de 99,9% em 30 dias permite cerca de 43 minutos fora. Usar o orçamento para decidir entre lançar novidade e estabilizar",
      },
      {
        id: "lx-metricas-e-alertas--regra-de-alerta",
        text: "Escrever a regra: expressão, `for` para não disparar em pico, rótulo de gravidade e anotação com o que fazer. Alertar pelo sintoma (site com erro) e deixar a causa (CPU alta) no painel. Alerta pela velocidade de gasto do orçamento. Testar com `promtool test rules`",
      },
      {
        id: "lx-metricas-e-alertas--alertmanager-e-ruido",
        text: "Alertmanager: agrupar (`group_by`, `group_wait`), encaminhar por gravidade, inibir os filhos quando a rede toda caiu e silenciar durante manutenção, com prazo e motivo. Um alerta que fica sempre ativo avisa, pela ausência, que o próprio monitoramento parou",
      },
    ],
    tools: [
      "Prometheus, `promtool` e Node Exporter",
      "Alertmanager e `amtool`",
      "Grafana",
      "Blackbox Exporter para testar o site de fora",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Prometheus: monitorar um servidor com o Node Exporter",
        url: "https://prometheus.io/docs/guides/node-exporter/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: boas práticas de alerta",
        url: "https://prometheus.io/docs/practices/alerting/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prometheus: funções do PromQL",
        url: "https://prometheus.io/docs/prometheus/latest/querying/functions/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: alertas a partir de SLO",
        url: "https://sre.google/workbook/alerting-on-slos/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Grafana: painéis",
        url: "https://grafana.com/docs/grafana/latest/visualizations/dashboards/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve PromQL plausível com nome de métrica que não existe no seu servidor. Dê a ela a lista real, copiada de `/metrics`, e teste cada consulta no próprio Prometheus. Para alerta, peça que ela defenda por que alguém deveria acordar por aquilo: se não houver ação, vira painel.",
      prompt:
        "Revise os meus alertas. Quero menos avisos e que cada um exija uma ação.\n\nServiço: [o que faz e quem usa]. Quem recebe o alerta e em que horário: [dados]. Meta combinada: [ex.: 99,9% dos pedidos sem erro em 30 dias, ou nenhuma ainda].\nMétricas disponíveis (copiadas de /metrics):\n```text\n[nomes e rótulos reais]\n```\nRegras atuais:\n```yaml\n[cole o arquivo de regras]\n```\nAlertas da última semana: [quantos dispararam e quantos levaram a alguma ação].\n\nTarefa:\n1. Classifique cada regra: sintoma para o usuário, causa provável ou ruído. Justifique.\n2. Diga quais viram painel, quais mudam de limite e quais somem.\n3. Reescreva até 4 regras com expr, for, gravidade e anotação que diga o primeiro comando a rodar.\n4. Para cada regra, descreva uma situação em que ela dispara à toa e uma em que deixa de disparar.\nRegras: use só métricas da minha lista. Se faltar uma, diga qual exportador a fornece. Não copie limite pronto sem explicar.",
    },
    challenge:
      "Monitore a máquina do seu site com Node Exporter e, de fora, com o Blackbox Exporter. Monte um painel de no máximo oito gráficos e três alertas: site indisponível, disco que enche em menos de 24 horas e backup que não rodou hoje (métrica escrita pelo seu script). Provoque os três de verdade. Entregue a configuração, as regras com teste do `promtool`, uma captura do painel durante a falha, o horário em que o problema começou e o horário em que o aviso chegou, e uma nota dizendo qual alerta você rejeitou e por quê.",
    mastery: [
      "Escreve uma consulta PromQL com `rate()` e explica o que o número significa.",
      "Define um SLI e um SLO para um serviço e calcula o orçamento de erro.",
      "Cria um alerta que diz o que fazer e prova que ele dispara e que ele se resolve.",
      "Reduz ruído com agrupamento, inibição e silêncio com prazo, sem esconder falha real.",
    ],
    selfCheck: [
      {
        question: "Por que alertar por CPU acima de 90% costuma ser um mau alerta?",
        answer:
          "Porque CPU alta pode ser só a máquina trabalhando, e muitas vezes não há o que fazer às 3h da manhã. O usuário sente erro e demora: alerte por isso, pela taxa de falha ou pelo tempo de resposta. A CPU fica no painel, para quem foi acordado pelo sintoma e procura a causa.",
      },
      {
        question:
          "O gráfico do contador `http_requests_total` só sobe e às vezes cai a zero. Está errado?",
        answer:
          "Está como um contador deve ser: acumula desde que o processo iniciou e zera quando ele reinicia. O valor cru não diz nada útil. Use `rate(http_requests_total[5m])`, que devolve pedidos por segundo e já corrige o reinício. Aplique `rate()` primeiro e some depois.",
      },
      {
        question: "Nenhum alerta disparou no fim de semana. Isso prova que tudo correu bem?",
        answer:
          "Não. Também acontece quando o Prometheus parou, o Alertmanager perdeu a rota ou o canal de mensagem expirou. Mantenha um alerta que fica sempre ativo e é enviado para um serviço externo, que avisa quando ele deixa de chegar. E teste o caminho inteiro de vez em quando, até o celular de quem está de plantão.",
      },
    ],
  }),

  defineTopic("lx-strace-perf-e-ebpf", {
    summary:
      "Olhar o que um programa faz por dentro sem o código-fonte: arquivos e conexões abertos, chamadas ao kernel, onde a CPU é gasta e o que o sistema inteiro está executando.",
    why: "Às vezes o log não diz nada: o programa trava, falha com mensagem genérica ou gasta CPU sem motivo aparente. O kernel sabe o que ele pediu e o que recebeu. Ler isso transforma um chute em fato, como descobrir que o serviço procura a configuração no caminho errado. São ferramentas com custo, e parte da habilidade é saber qual delas cabe em produção.",
    subtopics: [
      {
        id: "lx-strace-perf-e-ebpf--processo-em-proc",
        text: "Começar pelo que é de graça: em `/proc/PID`, ler `cmdline`, `cwd`, `exe`, `limits`, `status` e a lista `fd`. `wchan` e `stack` mostram onde uma tarefa parada espera no kernel. `environ` pode conter senha, então cuidado ao copiar para um chamado",
      },
      {
        id: "lx-strace-perf-e-ebpf--descritores-com-lsof",
        text: "Arquivos e conexões abertos com `lsof -p PID`, `lsof -i :443` e `lsof +L1`. Investigar `Too many open files`: comparar a contagem em `/proc/PID/fd` com o limite do processo, ver se ela só cresce (vazamento) e decidir entre corrigir e aumentar `LimitNOFILE=`",
      },
      {
        id: "lx-strace-perf-e-ebpf--strace-para-achar-falha",
        text: "strace para erro sem explicação: `strace -f -e trace=%file -Z programa` mostra só as chamadas de arquivo que falharam. Ler `ENOENT`, `EACCES`, `ECONNREFUSED` e `ETIMEDOUT`. Anexar com `-p`, ver tempo por chamada com `-T` e resumo com `-c`",
      },
      {
        id: "lx-strace-perf-e-ebpf--custo-do-rastreio",
        text: "O preço do rastreio: strace e ltrace param o programa a cada chamada e podem deixá-lo muitas vezes mais lento, o que em produção derruba serviço. `ltrace` observa bibliotecas e falha em parte dos binários atuais. `kernel.yama.ptrace_scope` explica o `Operation not permitted`",
      },
      {
        id: "lx-strace-perf-e-ebpf--perf-por-amostragem",
        text: "perf tira amostras em vez de parar o programa: `perf top` para ver agora, `perf stat` para contadores e `perf record -F 99 -g -p PID -- sleep 30` seguido de `perf report`. Símbolos ausentes viram endereço, e pilha quebrada pede `--call-graph dwarf`. Acesso regido por `perf_event_paranoid`",
      },
      {
        id: "lx-strace-perf-e-ebpf--grafico-de-chama",
        text: "Gráfico de chama a partir do `perf script`: largura é quantidade de amostras, altura é a pilha de chamadas e a ordem da esquerda para a direita não é tempo. Procurar os topos largos. Ele mostra CPU gasta, e não o tempo que o programa passou esperando",
      },
      {
        id: "lx-strace-perf-e-ebpf--ebpf-com-bcc-e-bpftrace",
        text: "eBPF roda programas pequenos e verificados dentro do kernel, com custo baixo e para a máquina toda. Usar as ferramentas prontas do BCC (`execsnoop`, `opensnoop`, `biolatency`, `tcpconnect`; no Debian com o final `-bpfcc`) e uma linha de `bpftrace`. Exige root e deve ter hora para parar",
      },
    ],
    tools: [
      "`strace`, `ltrace` e `lsof`",
      "`perf` (pacote `linux-perf` no Debian, `perf` no RHEL)",
      "BCC e `bpftrace`",
      "Scripts FlameGraph, de Brendan Gregg",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do strace",
        url: "https://man7.org/linux/man-pages/man1/strace.1.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Brendan Gregg: exemplos de perf",
        url: "https://www.brendangregg.com/perf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Brendan Gregg: gráficos de chama de CPU",
        url: "https://www.brendangregg.com/FlameGraphs/cpuflamegraphs.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "bpftrace: tutorial de uma linha",
        url: "https://bpftrace.org/tutorial-one-liners",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: segurança do perf",
        url: "https://docs.kernel.org/admin-guide/perf-security.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA lê bem uma saída longa de `strace`, desde que você já tenha filtrado o trecho da falha. Peça para separar o erro que importa dos muitos `ENOENT` normais da busca por bibliotecas. Confira se cada opção sugerida existe na sua versão e não rode em produção um comando que você não sabe interromper.",
      prompt:
        "Interprete esta saída de rastreio de um programa meu, em máquina de teste.\n\nPrograma e versão: [nome]. O que eu esperava: [ação]. O que acontece: [mensagem ou travamento]. Comando de rastreio usado: [comando completo].\n\nSaída filtrada:\n```text\n[até 80 linhas em volta da falha, sem senha nem token]\n```\nLimites e estado:\n```text\n[cat /proc/PID/limits e ls /proc/PID/fd | wc -l, se couber]\n```\n\nTarefa:\n1. Aponte a chamada de sistema que melhor explica a falha, com o código de erro traduzido.\n2. Liste os erros que aparecem e são normais, e diga por quê.\n3. Dê a hipótese de causa e um teste simples fora do strace que confirme.\n4. Se a saída não bastar, dê o próximo comando, dizendo quanto ele atrasa o programa e se é seguro em produção.\nRegras: não descreva chamada que não está no texto. Se a falha for de desempenho, diga se perf ou eBPF respondem melhor que strace e com qual comando exato.",
    },
    challenge:
      "Escreva ou peça para alguém escrever um programa com três defeitos: procura a configuração num caminho errado sem avisar, deixa arquivos abertos sem fechar e gasta CPU numa função desnecessária. Sem ler o código, ache os três com `strace`, `lsof` ou `/proc` e `perf`, um para cada. Depois use `execsnoop` ou uma linha de `bpftrace` para listar os programas que a sua máquina executa durante um `apt update` ou `dnf check-update`. Entregue os comandos, o trecho de saída que provou cada caso, o gráfico de chama com o topo marcado e a comparação do tempo do programa com e sem `strace`.",
    mastery: [
      "Descobre qual arquivo ou conexão um programa tentou usar quando a mensagem de erro não diz.",
      "Confirma um vazamento de descritores com medidas ao longo do tempo.",
      "Lê um gráfico de chama e aponta onde a CPU é gasta, sem confundir largura com ordem no tempo.",
      "Escolhe a ferramenta pelo custo e justifica o que pode ou não rodar em produção.",
    ],
    selfCheck: [
      {
        question:
          "Um serviço em produção ficou lento e alguém sugere `strace -p` nele. Qual é o risco?",
        answer:
          "O strace interrompe o processo a cada chamada de sistema, duas vezes, e um serviço que faz milhares por segundo pode ficar tão lento que cai. Para desempenho, `perf record` por amostragem ou ferramentas de eBPF custam muito menos. Se o strace for mesmo necessário, filtre poucas chamadas, por segundos, e numa cópia que não atende clientes.",
      },
      {
        question: "O `strace` mostra dezenas de `ENOENT` logo no início. O programa está quebrado?",
        answer:
          "Em geral não. É a procura normal por bibliotecas, traduções e arquivos opcionais em vários diretórios, até achar o certo. O erro que importa costuma vir por último, antes da mensagem de falha ou do `exit_group`, e sem uma tentativa seguinte que dê certo. Leia do fim para o começo.",
      },
      {
        question:
          "No gráfico de chama, uma função aparece larga à esquerda e outra estreita à direita. A primeira rodou antes?",
        answer:
          "Não dá para saber. O eixo horizontal agrupa as pilhas em ordem alfabética e não representa o tempo. A largura diz em quantas amostras a função estava na pilha, isto é, quanto da CPU passou por ela. Se o programa está lento porque espera disco ou rede, esse gráfico quase não mostra nada.",
      },
    ],
  }),

  defineTopic("lx-boot-e-grub", {
    summary:
      "Seguir a inicialização etapa por etapa, do firmware ao login, alterar parâmetros do kernel com segurança e saber em qual etapa a máquina parou.",
    why: "Quando o servidor não sobe, cada etapa falha com uma cara diferente: tela do firmware, prompt do GRUB, pânico do kernel, modo de emergência. Quem conhece a sequência olha a tela e sabe onde procurar. Quem não conhece reinstala. É também o que permite mudar um parâmetro do kernel, trocar o alvo padrão ou reiniciar um servidor cheio de gente sem susto.",
    subtopics: [
      {
        id: "lx-boot-e-grub--firmware-uefi-e-bios",
        text: "Primeira etapa: a BIOS executa o início do disco (MBR), e a UEFI lê um arquivo `.efi` na partição ESP, montada em `/boot/efi`. Descobrir qual é a sua pela existência de `/sys/firmware/efi`. Entradas com `efibootmgr -v`, e o Secure Boot, que só aceita carregador assinado",
      },
      {
        id: "lx-boot-e-grub--configurar-o-grub",
        text: "GRUB 2: editar `/etc/default/grub` e gerar o arquivo final com `update-grub` (Debian) ou `grub2-mkconfig -o /boot/grub2/grub.cfg` (RHEL), nunca à mão. `grub-install` põe o carregador no disco. Em sistema antigo, o GRUB Legacy usa `menu.lst` ou `grub.conf`",
      },
      {
        id: "lx-boot-e-grub--parametros-do-kernel",
        text: "Parâmetros: a tecla `e` no menu muda só aquela inicialização, e `/proc/cmdline` mostra os que valeram. Tornar permanente em `GRUB_CMDLINE_LINUX` no Debian ou com `grubby --update-kernel=ALL --args=` no RHEL. Tirar `quiet` para enxergar onde para",
      },
      {
        id: "lx-boot-e-grub--initramfs",
        text: "O initramfs traz os módulos para alcançar a raiz quando ela está em LVM, RAID, LUKS ou NVMe. Recriar com `update-initramfs -u` (Debian) ou `dracut -f` (RHEL), e olhar o conteúdo com `lsinitramfs` ou `lsinitrd`. Mudou controladora ou cifragem, precisa recriar antes de reiniciar",
      },
      {
        id: "lx-boot-e-grub--targets",
        text: "Targets do systemd: `get-default`, `set-default multi-user.target` e `isolate`, com a correspondência aos níveis antigos (1 é rescue, 3 é multi-user, 5 é graphical). Em sistema com SysVinit, o padrão fica em `/etc/inittab`, a troca é com `init` ou `telinit` e os scripts moram em `/etc/init.d`",
      },
      {
        id: "lx-boot-e-grub--tempo-de-inicializacao",
        text: "Onde o tempo vai: `systemd-analyze` separa firmware, carregador, kernel e serviços. `blame` lista os mais demorados, e `critical-chain` mostra quem de fato segurou os outros. Um serviço lento que ninguém espera não atrasa a máquina. O que a tela não mostrou está em `journalctl -b`",
      },
      {
        id: "lx-boot-e-grub--desligar-e-avisar",
        text: 'Desligar com gente dentro: `shutdown -r +15 "reinício para atualização"` avisa todos e impede novos logins nos minutos finais, `shutdown -c` cancela e `wall` manda recado. Conferir quem está ligado com `w`. O `acpid`, em sistemas antigos, tratava o botão de energia',
      },
    ],
    tools: [
      "GRUB 2 (`grub-mkconfig`, `grub-install`) e `grubby`",
      "`efibootmgr` e `mokutil`",
      "`dracut` ou `initramfs-tools`",
      "`systemctl`, `systemd-analyze` e uma máquina virtual com cópia de estado",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "systemd: a sequência de inicialização",
        url: "https://www.freedesktop.org/software/systemd/man/latest/bootup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Guia de Referência do Debian: a inicialização do sistema",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch03.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português europeu, traduzido pelo próprio projeto.",
      },
      {
        kind: "documentacao",
        title: "Arch Wiki: GRUB",
        url: "https://wiki.archlinux.org/title/GRUB",
        free: true,
        lang: "en",
        note: "Os caminhos seguem o Arch: no RHEL os comandos começam com `grub2-`.",
      },
      {
        kind: "documentacao",
        title: "Kernel: lista de parâmetros de inicialização",
        url: "https://docs.kernel.org/admin-guide/kernel-parameters.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: inicialização do sistema",
        url: "https://docs.rockylinux.org/10/books/admin_guide/10-boot/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva à IA a última coisa que apareceu na tela, com as palavras exatas, e peça em qual etapa isso acontece. Ela mistura caminhos de Debian e RHEL e receitas de BIOS com UEFI, e um `grub-install` no lugar errado piora tudo. Informe o tipo de firmware e tire uma cópia da máquina virtual antes de executar.",
      prompt:
        "Me ajude a entender a inicialização da minha máquina de laboratório e a planejar uma mudança.\n\nSistema: [distribuição e versão]. Firmware: [UEFI ou BIOS, conferido por /sys/firmware/efi]. Secure Boot: [saída de mokutil --sb-state].\nDiscos (`lsblk -f`):\n```text\n[cole]\n```\nParâmetros atuais (`cat /proc/cmdline`): [cole]\nTempo (`systemd-analyze` e `systemd-analyze critical-chain`):\n```text\n[cole]\n```\nMudança desejada: [ex.: parâmetro permanente, alvo padrão, reduzir o tempo de boot].\n\nTarefa:\n1. Desenhe em texto a sequência desta máquina, do firmware ao login, com o arquivo ou a partição de cada etapa.\n2. Dê os passos da mudança para o meu sistema, como testar só na próxima inicialização antes de tornar permanente e como voltar.\n3. Diga que tela eu veria se cada passo desse errado.\n4. Aponte o que na minha saída merece atenção e o que é normal.\nRegras: não misture comandos de Debian e RHEL. Não mande editar grub.cfg à mão. Cite a documentação para cada parâmetro do kernel.",
    },
    challenge:
      "Numa máquina virtual com cópia de estado, faça e registre: passar um parâmetro só para uma inicialização e provar em `/proc/cmdline`; torná-lo permanente e depois removê-lo; trocar o alvo padrão para multiusuário; iniciar uma vez em modo de resgate; recriar o initramfs e mostrar que um módulo escolhido está dentro dele. Meça o tempo de inicialização e derrube um serviço que o atrasa, com prova. Entregue os comandos, as saídas, um desenho da sequência da sua máquina com os arquivos de cada etapa e um texto do aviso que você mandaria antes de reiniciar um servidor com dez pessoas conectadas.",
    mastery: [
      "Descreve a sequência do firmware ao login na própria máquina, com o arquivo de cada etapa.",
      "Testa um parâmetro do kernel numa única inicialização antes de torná-lo permanente.",
      "Explica para que serve o initramfs e quando é obrigatório recriá-lo.",
      "Reinicia um servidor em uso com aviso, prazo e forma de cancelar.",
    ],
    selfCheck: [
      {
        question: "Você mudou `/etc/default/grub`, reiniciou, e nada mudou. O que faltou?",
        answer:
          "Gerar a configuração final. O GRUB lê `grub.cfg`, e o arquivo em `/etc/default` é só a entrada do gerador: rode `update-grub` no Debian ou `grub2-mkconfig -o /boot/grub2/grub.cfg` no RHEL. No RHEL, os parâmetros do kernel ficam nas entradas de cada kernel, e o caminho mais seguro é o `grubby`. Confirme sempre em `/proc/cmdline`.",
      },
      {
        question:
          "O `systemd-analyze blame` mostra um serviço com 40 segundos. Desligá-lo reduz o tempo de boot em 40 segundos?",
        answer:
          "Nem sempre. Os serviços sobem em paralelo, e ele pode ter demorado sem ninguém esperar por ele, ou demorado porque esperava outro. Veja `systemd-analyze critical-chain`, que mostra a sequência que de fato segurou o alvo final. Meça antes e depois com `systemd-analyze` para saber o ganho real.",
      },
      {
        question:
          "Depois de trocar a controladora de disco, o kernel carrega e para dizendo que não achou o sistema de arquivos raiz. Por quê?",
        answer:
          "O initramfs provavelmente não tem o módulo da controladora nova, então o kernel não enxerga o disco onde está a raiz. O GRUB conseguiu ler porque usa o firmware. Inicie com um kernel de resgate ou mídia externa, entre no sistema com `chroot` e recrie com `dracut -f` ou `update-initramfs -u`.",
      },
    ],
  }),

  defineTopic("lx-kernel-e-hardware", {
    summary:
      "Saber qual kernel está rodando, carregar e bloquear módulos, ajustar parâmetros que sobrevivem ao reinício e descobrir o que o hardware está dizendo.",
    why: "Placa de rede que some depois da atualização, disco com erro de leitura que ninguém viu, parâmetro ajustado que volta ao padrão no reinício. Tudo isso fica entre o kernel e o hardware, e o sistema avisa com antecedência se você souber onde ler. Também é aqui que se decide como atualizar o kernel sem perder o caminho de volta para o anterior.",
    subtopics: [
      {
        id: "lx-kernel-e-hardware--versao-e-troca",
        text: "Kernel em uso (`uname -r`) contra kernel instalado: a atualização só vale depois de reiniciar. O anterior continua no menu do GRUB como volta segura. Quantos ficam guardados (`installonly_limit` no dnf), o padrão com `grubby --default-kernel` e por que não apagar o que funciona",
      },
      {
        id: "lx-kernel-e-hardware--modulos",
        text: "Módulos: `lsmod` lista, `modinfo` explica, `modprobe` carrega com dependências e `modprobe -r` remove. Carregar no boot em `/etc/modules-load.d` e passar opções em `/etc/modprobe.d`. A linha `blacklist` só impede o carregamento automático, e não um pedido explícito",
      },
      {
        id: "lx-kernel-e-hardware--sysctl-persistente",
        text: "`sysctl`: ver um valor, mudar com `sysctl -w` (some no reinício) e gravar em `/etc/sysctl.d/90-nome.conf`, aplicado com `sysctl --system`. Entre arquivos, vence o último em ordem de nome. No Debian 13, o `/etc/sysctl.conf` deixou de ser lido na inicialização",
      },
      {
        id: "lx-kernel-e-hardware--inventario-de-hardware",
        text: "O que há na máquina: `lspci -k` mostra a placa e o módulo que a controla, `lsusb -t` a árvore USB, `lscpu` o processador, `lsblk` os discos e `dmidecode` o modelo e o número de série. Dispositivo sem `Kernel driver in use` está sem módulo. `/proc/interrupts` e `/sys` completam",
      },
      {
        id: "lx-kernel-e-hardware--udev",
        text: "udev cria os nomes em `/dev` quando um dispositivo aparece. Ler os atributos com `udevadm info -a -n /dev/sdb`, escrever uma regra em `/etc/udev/rules.d` para dar nome fixo ou permissão, recarregar com `udevadm control --reload` e assistir com `udevadm monitor`",
      },
      {
        id: "lx-kernel-e-hardware--mensagens-do-kernel",
        text: "Ler o que o kernel avisou: `dmesg -T --level=err,warn` e `journalctl -k -b -1`. Reconhecer erro de leitura de disco, enlace de rede caindo, memória com defeito e falta de firmware. O valor em `/proc/sys/kernel/tainted` diz se há módulo de fora ou alerta anterior",
      },
      {
        id: "lx-kernel-e-hardware--dkms-e-secure-boot",
        text: "Módulo de fora do kernel: o DKMS recompila a cada versão, desde que os cabeçalhos estejam instalados (`linux-headers` ou `kernel-devel`), e `dkms status` mostra o que falhou. Com Secure Boot, módulo sem assinatura é recusado até você cadastrar a chave com `mokutil --import`",
      },
    ],
    tools: [
      "`lsmod`, `modinfo`, `modprobe` e `dkms`",
      "`lspci`, `lsusb`, `lscpu`, `lsblk` e `dmidecode`",
      "`sysctl`, `dmesg` e `udevadm`",
      "Um pendrive para praticar udev",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kernel: guia do administrador",
        url: "https://docs.kernel.org/admin-guide/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: documentação do sysctl",
        url: "https://docs.kernel.org/admin-guide/sysctl/",
        free: true,
        lang: "en",
        note: "Leia aqui o que um parâmetro faz antes de copiar o valor de alguém.",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: laboratório do kernel",
        url: "https://docs.rockylinux.org/10/labs/systems_administration_II/lab7-the_linux_kernel/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Arch Wiki: udev",
        url: "https://wiki.archlinux.org/title/Udev",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kernel: o que significa kernel marcado (tainted)",
        url: "https://docs.kernel.org/admin-guide/tainted-kernels.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para decifrar uma mensagem de `dmesg` e dizer o que conferir, e a documentação do kernel para decidir valor de `sysctl`. Listas de ajuste para servidor web que circulam por aí carregam parâmetro removido há anos. Pergunte sempre qual é o padrão atual e que medida mostraria o ganho.",
      prompt:
        "Ajude a investigar um dispositivo ou parâmetro do kernel no meu servidor de laboratório.\n\nSistema: [distribuição, saída de uname -r, física ou virtual]. Problema ou objetivo: [ex.: placa de rede some após atualizar | quero entender net.core.somaxconn].\nMudou recentemente: [kernel, firmware, placa, nada].\n\nSaídas:\n```text\n[lspci -k do dispositivo]\n[dmesg -T --level=err,warn, só o trecho do dispositivo]\n[lsmod | grep do módulo, ou sysctl do parâmetro]\n```\n\nTarefa:\n1. Diga qual módulo deveria controlar o dispositivo e se ele está carregado, citando a linha.\n2. Separe: problema de hardware, de firmware, de módulo ou de configuração, com a evidência de cada hipótese.\n3. Dê o teste menos invasivo para decidir, incluindo iniciar pelo kernel anterior.\n4. Se o caso for sysctl: valor atual, padrão do kernel, o que muda, como medir e como voltar.\nRegras: não sugira parâmetro que não esteja na documentação do kernel. Se a mensagem for inofensiva, diga e explique por quê.",
    },
    challenge:
      "Faça o inventário da sua máquina de laboratório: kernel em uso e instalados, módulo de cada placa principal, erros do kernel desde o último boot e o que cada um significa. Depois atualize o kernel, inicie pelo novo, volte ao anterior pelo menu e torne um deles o padrão. Escreva uma regra do udev que dê nome fixo a um pendrive e um ajuste de `sysctl` justificado, que sobreviva ao reinício. Entregue os comandos, o arquivo da regra, a prova depois do reinício e um parágrafo explicando por que o seu ajuste de `sysctl` faz sentido para aquela máquina.",
    mastery: [
      "Diz qual módulo controla um dispositivo e o que fazer quando não há nenhum.",
      "Volta para o kernel anterior quando o novo falha e define qual inicia por padrão.",
      "Torna um parâmetro permanente no arquivo certo e descobre quem o sobrescreveu quando o valor não bate.",
      "Separa, nas mensagens do kernel, aviso inofensivo de sinal de defeito físico.",
    ],
    selfCheck: [
      {
        question:
          "Você pôs `blacklist nome` em `/etc/modprobe.d`, e o módulo ainda aparece em `lsmod`. Por quê?",
        answer:
          "Porque `blacklist` só ignora os apelidos usados no carregamento automático. Outro módulo que depende dele ou um `modprobe` explícito ainda o carregam, e ele também pode estar no initramfs. Verifique quem o usa na última coluna do `lsmod` e recrie o initramfs. Para impedir de vez, use `install nome /bin/false`, sabendo que isso quebra quem precisa dele.",
      },
      {
        question:
          "Uma falha do kernel foi corrigida no pacote que você instalou ontem. O servidor está protegido?",
        answer:
          "Só depois de reiniciar, porque o kernel em memória ainda é o antigo. Compare `uname -r` com a versão instalada. Alguns fornecedores oferecem correção sem reinício para parte das falhas, mas ela cobre casos selecionados e não substitui a janela de reinício. Planeje a janela e guarde o kernel anterior como volta.",
      },
      {
        question:
          "O `dmesg` mostra erros de leitura repetidos no mesmo setor do disco. O que você faz primeiro?",
        answer:
          "Confere se o backup é recente e se restaura, antes de qualquer reparo. Depois olha a saúde com `smartctl -a` e planeja a troca. Rodar `fsck` ou forçar leitura num disco que está morrendo acelera a perda. Vale descartar cabo e controladora, mas trate o disco como perdido até provar o contrário.",
      },
    ],
  }),

  defineTopic("lx-recuperacao-de-desastre", {
    summary:
      "Trazer de volta um sistema que não inicia, com um roteiro: descobrir a etapa que falhou, entrar por outro caminho, corrigir o mínimo e deixar tudo como antes, inclusive o SELinux.",
    why: "É o dia em que o servidor não volta depois do reinício e todo mundo está olhando. A pressa leva a formatar uma máquina que tinha uma vírgula errada no `fstab`. Quase todos os casos se resolvem em minutos por quem já fez isso com calma, numa máquina de teste. Treinar aqui é o que separa um susto de uma perda de dados.",
    subtopics: [
      {
        id: "lx-recuperacao-de-desastre--descobrir-onde-parou",
        text: "Ler a tela antes de agir: nem o menu do GRUB aparece, `grub rescue>`, pânico do kernel sem raiz, `You are in emergency mode` ou sistema que sobe sem rede. Cada uma aponta uma etapa. Anotar a mensagem, perguntar o que mudou e só então escolher a entrada",
      },
      {
        id: "lx-recuperacao-de-desastre--resgate-e-emergencia",
        text: "Dois modos pelo menu do GRUB: `systemd.unit=rescue.target` monta os discos e sobe o básico, e `emergency` traz só um shell, às vezes com a raiz em leitura. Ambos pedem a senha de root. Se a conta está bloqueada, como no Ubuntu padrão, o caminho é outro: `init=/bin/bash` ou mídia externa",
      },
      {
        id: "lx-recuperacao-de-desastre--fstab-errado",
        text: "O caso mais comum: UUID ou opção errada no `/etc/fstab` leva ao modo de emergência depois de 90 segundos de espera. Ver com `journalctl -xb`, remontar a raiz com `mount -o remount,rw /`, corrigir, checar com `findmnt --verify` e `mount -a`. `nofail` no que não é essencial",
      },
      {
        id: "lx-recuperacao-de-desastre--senha-de-root-perdida",
        text: "Senha de root perdida: no RHEL, `rd.break` para no initramfs, com o sistema em `/sysroot`; remontar para escrita, `chroot /sysroot`, `passwd` e marcar a nova rotulagem. No Debian, `init=/bin/bash`. Quem tem o console tem a máquina: a defesa é disco cifrado e senha no GRUB",
      },
      {
        id: "lx-recuperacao-de-desastre--chroot-com-midia",
        text: "Entrar por mídia externa: abrir LUKS com `cryptsetup open`, ativar o LVM com `vgchange -ay`, montar a raiz e depois `/boot` e `/boot/efi`, ligar `/dev`, `/proc`, `/sys` e `/run` com `mount --bind` e entrar com `chroot`. Ler o journal do sistema doente com `journalctl -D`",
      },
      {
        id: "lx-recuperacao-de-desastre--reinstalar-grub-e-initramfs",
        text: "Refazer o carregador de dentro do `chroot`: em BIOS, `grub-install` no disco, e não na partição; em UEFI no Debian, com a ESP montada; em UEFI no RHEL, `dnf reinstall grub2-efi-x64 shim-x64`. Depois gerar a configuração e recriar o initramfs do kernel instalado",
      },
      {
        id: "lx-recuperacao-de-desastre--disco-cheio",
        text: "Raiz cheia impede login e serviço: separar falta de espaço (`df -h`) de falta de inodes (`df -i`), achar com `du -xh --max-depth=1 /`, conferir arquivo apagado e ainda aberto (`lsof +L1`), encolher o journal, esvaziar log com `truncate -s 0` e, com folga no LVM, crescer com `lvextend -r`",
      },
      {
        id: "lx-recuperacao-de-desastre--selinux-depois",
        text: "O passo que esquecem: arquivo alterado fora do sistema normal fica com rótulo errado, e a senha nova é recusada. `touch /.autorelabel` refaz tudo no próximo boot, o que demora e reinicia outra vez. Com AppArmor não é preciso. No fim, reiniciar, testar e escrever o que aconteceu",
      },
    ],
    tools: [
      "Máquinas virtuais com cópia de estado: uma com RHEL ou derivado, outra com Debian ou Ubuntu",
      "ISO de instalação ou de resgate",
      "`chroot`, `findmnt`, `lsblk -f`, `vgchange` e `cryptsetup`",
      "`grub-install` ou `grub2-install`, `dracut` e `update-initramfs`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Manual do dracut: parâmetros de resgate como rd.break",
        url: "https://man7.org/linux/man-pages/man7/dracut.cmdline.7.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "systemd: targets especiais, com rescue e emergency",
        url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Arch Wiki: chroot",
        url: "https://wiki.archlinux.org/title/Chroot",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Rocky Linux: lidar com pânico do kernel",
        url: "https://docs.rockylinux.org/10/guides/troubleshooting/kernel_panic/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Guia de Referência do Debian: a inicialização do sistema",
        url: "https://www.debian.org/doc/manuals/debian-reference/ch03.pt.html",
        free: true,
        lang: "pt-BR",
        note: "Texto em português europeu, traduzido pelo próprio projeto.",
      },
    ],
    ai: {
      strategy:
        "Na emergência, a IA serve como lista de conferência ao lado, em outro aparelho. Dite a mensagem exata e peça o próximo passo que só lê, antes de qualquer um que grava. Recuse `fsck` em sistema montado, `mkfs` e `dd`. Melhor ainda: use-a hoje para criar panes de treino para você resolver.",
      prompt:
        "Aja como um colega calmo ao telefone enquanto recupero uma máquina de laboratório que não inicia. Um passo por vez, primeiro os que só leem.\n\nSistema: [distribuição e versão]. Firmware: [UEFI ou BIOS]. Disco: [LVM, LUKS, RAID ou simples]. SELinux ou AppArmor: [qual]. Backup: [data e se já foi restaurado].\nO que mudou antes: [atualização, fstab, troca de disco, nada que eu saiba].\nÚltimas linhas na tela, exatas:\n```text\n[copie]\n```\nTenho acesso a: [console, menu do GRUB, ISO de instalação].\n\nTarefa:\n1. Diga em qual etapa parou e por quê, citando a mensagem.\n2. Dê um único próximo passo, o que espero ver e o que significa se vier diferente. Espere a minha resposta.\n3. Antes de qualquer comando que grave, avise, diga o que ele altera e como desfazer.\n4. No fim, monte a lista de fechamento: rotulagem do SELinux se couber, reinício de teste, causa raiz e o que evitaria a repetição.\nRegras: proibido mkfs, dd e fsck em sistema montado. Não misture passos de Debian e RHEL.",
    },
    challenge:
      "Prepare uma máquina virtual da família RHEL e outra Debian, com cópia de estado. Quebre e recupere, sem voltar a cópia: UUID errado no `fstab`, senha de root esquecida, raiz lotada por um log ainda aberto, initramfs apagado e carregador removido do disco. Cronometre cada uma, faça a segunda rodada uma semana depois e compare. Entregue, para cada pane, a mensagem da tela, a etapa em que parou, os comandos usados, a prova de que o sistema reiniciou limpo com o SELinux em `enforcing` e uma página de procedimento que um colega consiga seguir sem você.",
    mastery: [
      "Identifica pela mensagem da tela em qual etapa a inicialização parou.",
      "Recupera acesso de root no RHEL e no Debian e explica o papel da rotulagem do SELinux.",
      "Monta um sistema com LVM ou LUKS a partir de mídia externa, entra com `chroot` e refaz GRUB e initramfs.",
      "Libera espaço numa raiz cheia sem apagar o que não devia e corrige a causa.",
    ],
    selfCheck: [
      {
        question:
          "Você trocou a senha de root pelo `rd.break`, reiniciou, e o login recusa a senha nova. O que houve?",
        answer:
          "No RHEL e derivados, a troca foi feita antes de a política do SELinux carregar, e `/etc/shadow` ficou sem o rótulo certo. Em `enforcing`, o programa de login não consegue lê-lo. Volte pelo mesmo caminho e crie `/.autorelabel` dentro do `chroot`: o próximo boot refaz os rótulos, demora e reinicia sozinho.",
      },
      {
        question:
          "O servidor parou em `You are in emergency mode`, um dia depois de alguém acrescentar um disco. Qual é o seu caminho?",
        answer:
          "Entrar com a senha de root, rodar `journalctl -xb` e procurar a montagem que falhou. Quase sempre é a linha nova do `/etc/fstab`. Remonte a raiz para escrita, comente ou corrija a linha usando o UUID de `lsblk -f`, rode `findmnt --verify` e `mount -a` e reinicie. Se o disco não é essencial, acrescente `nofail`.",
      },
      {
        question:
          "Dentro do `chroot`, o `grub-install` reclama que não encontra os dispositivos. O que você esqueceu?",
        answer:
          "Ligar os sistemas de arquivos virtuais antes de entrar: `/dev`, `/proc`, `/sys` e `/run` com `mount --bind`. Em UEFI, também a partição ESP em `/boot/efi`, com a mídia externa iniciada em modo UEFI, senão as variáveis do firmware não aparecem. Confira com `findmnt -R` no diretório montado e entre de novo.",
      },
    ],
  }),
];
