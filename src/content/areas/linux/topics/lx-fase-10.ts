import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const LX_FASE_10: Topic[] = [
  defineTopic("lx-operacao-e-incidentes", {
    summary:
      "O trabalho em volta do comando: mudar com plano de volta, atender uma pane sem piorá-la, avisar quem depende do serviço e escrever o que aconteceu para não repetir.",
    why: "Boa parte das panes começa numa mudança feita por alguém competente, com pressa e sem caminho de volta. Saber o comando certo não ajuda se ninguém sabe quem está mexendo, o que já foi tentado e quando desistir. Este é o conjunto de hábitos que separa quem conhece Linux de quem pode ficar responsável por um servidor.",
    subtopics: [
      {
        id: "lx-operacao-e-incidentes--inventario-e-dono",
        text: "Saber o que existe: inventário com função, dono, versão, fim do suporte, backup e contato. Montá-lo a partir das próprias máquinas, comparar com a rede e achar o servidor de que ninguém lembra",
      },
      {
        id: "lx-operacao-e-incidentes--mudanca-planejada",
        text: "Mudança planejada: o que muda, por quê, quem é afetado, teste já feito, janela combinada e critério de sucesso escrito antes. Tratar de forma diferente a mudança rotineira, a normal e a de emergência",
      },
      {
        id: "lx-operacao-e-incidentes--plano-de-volta",
        text: "Plano de volta com hora marcada: até quando dá para desistir dentro da janela, o que não volta, como dado convertido e mensagem enviada, e a volta ensaiada antes, com snapshot ou pacote anterior",
      },
      {
        id: "lx-operacao-e-incidentes--runbook",
        text: "Runbook que outra pessoa segue às três da manhã: sintoma, como confirmar, comando com a saída esperada, quando parar e quem chamar. O teste é entregá-lo a quem nunca viu o sistema",
      },
      {
        id: "lx-operacao-e-incidentes--papeis-no-incidente",
        text: "Durante a pane: uma pessoa coordena, uma mexe no sistema e uma avisa. Estancar antes de entender, uma alteração por vez, horário e comando anotados na hora, e evidência guardada antes do reinício",
      },
      {
        id: "lx-operacao-e-incidentes--avisar-quem-depende",
        text: "Avisar quem é afetado: o que está fora, desde quando, o que fazer enquanto isso e a hora da próxima notícia. Frase sem jargão e sem prazo que ninguém mediu, mesmo quando a notícia é que nada mudou",
      },
      {
        id: "lx-operacao-e-incidentes--relatorio-sem-culpado",
        text: "Relatório sem culpado: linha do tempo com fuso, impacto medido, causas que contribuíram e ações com dono e data. Trocar “fulano errou” por “o que permitiu que isso passasse”, e acompanhar se as ações foram feitas",
      },
      {
        id: "lx-operacao-e-incidentes--plantao-e-parque",
        text: "Rotina que não adoece: escala, passagem de turno por escrito e tempo reservado para corrigir o que chama sempre. Atualizar muitas máquinas em ondas, da menos crítica à mais crítica, com conferência depois de cada reinício",
      },
    ],
    tools: [
      "Repositório Git para runbooks, mudanças e relatórios",
      "`journalctl --since` e `last` para montar a linha do tempo",
      "Ansible para coletar o inventário e atualizar em ondas",
      "Um canal só para o incidente, com registro de horário",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Book: gestão de incidentes",
        url: "https://sre.google/sre-book/managing-incidents/",
        free: true,
        lang: "en",
        note: "Compara o mesmo incidente mal e bem conduzido.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: cultura de relatório sem culpado",
        url: "https://sre.google/sre-book/postmortem-culture/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: exemplo de relatório de incidente",
        url: "https://sre.google/sre-book/example-postmortem/",
        free: true,
        lang: "en",
        note: "Serve de molde: linha do tempo, impacto, causas e ações.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: estar de plantão",
        url: "https://sre.google/sre-book/being-on-call/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Depois da pane, a IA organiza bem suas anotações numa linha do tempo e aponta buraco no relato. Durante a pane, use com cautela: ela sugere mudança demais ao mesmo tempo. Não cole log com dado de cliente. O relatório final é seu, porque só você sabe o que foi decidido e por quê.",
      prompt:
        "Me ajude a transformar anotações de uma pane em relatório sem culpado. Os nomes de pessoas e de máquinas já foram trocados.\n\nServiço: [o que faz e para quem]. Fuso: [ex.: horário de Brasília].\n\nAnotações na ordem em que escrevi:\n```text\n[cole horário, o que foi visto, o que foi feito, quem fez pelo papel e não pelo nome]\n```\n\nTarefa:\n1. Monte a linha do tempo com início do problema, detecção, primeira ação, estabilização e fim. Marque os intervalos sem registro.\n2. Separe o que está provado do que é suposição minha e diga que log confirmaria cada suposição.\n3. Aponte as condições que permitiram a pane, a demora para perceber e a demora para resolver.\n4. Proponha até 5 ações, cada uma com o efeito esperado e um jeito de verificar que foi feita. Diga qual evitaria a repetição e qual só reduziria o estrago.\n5. Reescreva em 5 linhas para quem não é técnico.\nRegras: nenhuma frase pode apontar pessoa como causa. Não invente horário nem impacto. Se faltar dado, faça a pergunta.",
    },
    challenge:
      "Planeje e execute no laboratório uma mudança de risco: atualizar o sistema de uma máquina que serve um site com banco de dados. Escreva o pedido, o critério de sucesso, o plano de volta com hora limite e o aviso aos usuários antes de tocar em qualquer coisa. Peça a outra pessoa para plantar um defeito que apareça no meio da janela, ou sorteie um de uma lista sua. Entregue os documentos escritos antes, o registro com horários do que aconteceu, a decisão de seguir ou voltar com o motivo, o relatório sem culpado e o runbook que surgiu disso, seguido por outra pessoa sem a sua ajuda.",
    mastery: [
      "Escreve um plano de volta com hora limite e mostra que ele foi ensaiado.",
      "Conduz uma pane mudando uma coisa por vez e com registro que outra pessoa consegue ler.",
      "Redige um aviso de cinco linhas que o usuário entende e que traz a hora da próxima notícia.",
      "Produz um relatório em que as ações corrigem o processo e têm dono e data.",
    ],
    selfCheck: [
      {
        question:
          "Faltam 30 minutos para o fim da janela, a mudança está pela metade e a volta leva 40. O que deu errado no planejamento?",
        answer:
          "Faltou o ponto de decisão. A hora limite para desistir é o fim da janela menos o tempo medido da volta, com folga, e deveria estar escrita antes de começar. Agora só restam escolhas ruins: avisar que a janela vai estourar e voltar, ou seguir com o risco. Quem decide é o responsável pelo serviço, informado do tempo real de cada caminho.",
      },
      {
        question:
          "Por que reiniciar o servidor logo no começo da pane pode ser uma decisão ruim mesmo quando funciona?",
        answer:
          "Porque apaga pistas: processos, conexões, memória e, sem journal persistente, os logs. O serviço volta e a causa continua lá, agora sem evidência. Se o prejuízo exige reiniciar já, gaste um minuto coletando antes: `ps`, `ss`, `dmesg`, uso de disco e de memória e um trecho do journal salvo fora da máquina.",
      },
      {
        question:
          "O relatório diz “causa: erro humano, o técnico apagou o arquivo errado”. O que falta?",
        answer:
          "Falta o que se pode consertar. Por que o comando pôde ser rodado ali, sem simulação? O nome da máquina aparecia no terminal? Havia backup, e quanto demorou a volta? Quem percebeu, e quando? Pessoas vão errar de novo. As ações úteis mudam a condição: confirmação, acesso menor, ambiente visível, restauração testada.",
      },
    ],
  }),

  defineTopic("lx-preparacao-lpic-1", {
    summary:
      "Fechar as lacunas entre o que você já pratica no servidor e o que a LPIC-1 cobra: gráficos, acessibilidade, impressão, ferramentas antigas e o hábito de responder sem consulta.",
    why: "Quem administra servidores costuma dominar processos, disco e rede e perder pontos no que nunca usa: X11, CUPS, runlevels, um segundo gerenciador de pacotes. A prova também pede o nome exato do comando, digitado. Estudar pelo objetivo oficial, e não pela sensação de saber, mostra em poucos dias onde o tempo rende.",
    subtopics: [
      {
        id: "lx-preparacao-lpic-1--formato-e-pesos",
        text: "O mapa oficial, conferido em dezembro de 2026: objetivos na versão 5.0, provas 101-500 e 102-500, cada uma com 60 questões em 90 minutos. Em cada prova os pesos dos objetivos somam 60, então o peso diz quanto tempo cada assunto merece",
      },
      {
        id: "lx-preparacao-lpic-1--objetivo-vira-tarefa",
        text: "Transformar cada objetivo em tarefa no terminal: marcar o que você faz sem consulta, o que faz com o manual e o que nunca fez, e refazer o terceiro grupo em dias espaçados até ele acabar",
      },
      {
        id: "lx-preparacao-lpic-1--ferramentas-antigas",
        text: "O antigo ao lado do atual: `ifconfig`, `route` e `netstat` contra `ip` e `ss`; `/etc/inittab`, runlevels e `/etc/init.d` contra targets e unidades; TCP wrappers e `xinetd`. Reconhecer e traduzir, sem levar para máquina nova",
      },
      {
        id: "lx-preparacao-lpic-1--tres-dialetos-de-pacote",
        text: "O mesmo pedido em três dialetos: `dpkg` e `apt`, `rpm` com `yum` ou `dnf`, e `zypper`. Instalar, consultar, verificar integridade, achar de que pacote é um arquivo, `dpkg-reconfigure` e `rpm2cpio`",
      },
      {
        id: "lx-preparacao-lpic-1--x11-e-wayland",
        text: "Gráficos (106.1): no X11, o servidor é quem tem a tela. `DISPLAY`, `xauth` e o perigo de `xhost +`, trecho em `/etc/X11/xorg.conf.d/` para o teclado, gerenciador de login e de janelas. O que o Wayland mudou e o papel do Xwayland",
      },
      {
        id: "lx-preparacao-lpic-1--ambientes-e-acesso-remoto",
        text: "Ambientes gráficos (106.2): GNOME, KDE Plasma e Xfce, e os protocolos de tela remota XDMCP, VNC, RDP e SPICE. Para que serve cada um, quais não protegem o tráfego por conta própria e quando passar tudo por um túnel SSH",
      },
      {
        id: "lx-preparacao-lpic-1--acessibilidade",
        text: "Acessibilidade (106.3): leitor de tela, linha Braille, ampliador, alto contraste, teclado virtual e as ajudas de teclado, que são teclas de aderência, lentas, de repercussão e do mouse. Ligar cada uma e dizer a quem ela serve",
      },
      {
        id: "lx-preparacao-lpic-1--impressao-com-cups",
        text: "Impressão (108.4): fila, destino e trabalho no CUPS, com `lpadmin`, `lpstat -t`, `lp` e `cancel`, a página em `localhost:631` e os comandos herdados `lpr`, `lpq` e `lprm`. Fila parada e fila que recusa trabalho são defeitos diferentes",
      },
      {
        id: "lx-preparacao-lpic-1--simulado-e-preenchimento",
        text: "Simulado honesto: 60 questões em 90 minutos, sem consulta, incluindo as de preencher, em que se digita o comando, a opção ou o caminho exato. Corrigir pelo `man`, anotar a causa do erro e fugir de questão vazada, que quebra as regras da prova",
      },
    ],
    tools: [
      "Página de objetivos da LPI e lições abertas em português",
      "Três máquinas virtuais: Debian, Rocky Linux e openSUSE",
      "Uma máquina com ambiente gráfico e o CUPS instalado",
      "Cartões de repetição espaçada para nomes, opções e caminhos",
    ],
    resources: [
      {
        kind: "norma",
        title: "LPI: objetivos das provas 101 e 102",
        url: "https://www.lpi.org/our-certifications/exam-101-102-objectives/",
        free: true,
        lang: "en",
        note: "É a lista que vale. Confira aqui a versão antes de marcar a prova.",
      },
      {
        kind: "curso",
        title: "LPI: material de estudo da prova 101",
        url: "https://learning.lpi.org/pt/learning-materials/101-500/",
        free: true,
        lang: "pt-BR",
        note: "Lições com exercícios e respostas, organizadas por objetivo.",
      },
      {
        kind: "curso",
        title: "LPI: material de estudo da prova 102",
        url: "https://learning.lpi.org/pt/learning-materials/102-500/",
        free: true,
        lang: "pt-BR",
        note: "Comece pelos temas 106 e 108.4, que o dia a dia de servidor não ensina.",
      },
      {
        kind: "documentacao",
        title: "CUPS: administração de impressoras pela linha de comando",
        url: "https://openprinting.github.io/cups/doc/admin.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "X.Org: manual do sistema X",
        url: "https://xorg.freedesktop.org/archive/current/doc/man/man7/X.7.xhtml",
        free: true,
        lang: "en",
        note: "Leia as seções sobre nome de tela e controle de acesso.",
      },
    ],
    ai: {
      strategy:
        "A IA gera questão parecida com a da prova em segundos e erra a resposta com a mesma segurança. Use-a para perguntar, nunca para dar a palavra final: cada gabarito se confere no `man` ou no material da LPI. Peça questões de preencher, que são as que mais revelam o que você só reconhece.",
      prompt:
        "Seja meu examinador para a LPIC-1. Quero treinar um objetivo por vez.\n\nObjetivo oficial, copiado da página da LPI:\n```text\n[cole o número, o peso, as áreas de conhecimento e a lista de arquivos e comandos]\n```\nO que eu já uso no trabalho: [ex.: ssh, systemd, dnf]. O que nunca usei deste objetivo: [lista].\n\nTarefa:\n1. Faça 8 questões, uma por vez, esperando minha resposta: 4 de preencher com o comando, a opção ou o caminho exato, 3 de múltipla escolha e 1 de diagnóstico a partir de uma saída.\n2. Depois de cada resposta, diga se está certa e qual seção de qual página de manual confirma. Se você não tiver certeza da seção, diga.\n3. No fim, classifique meus erros em: não sabia, confundi com ferramenta parecida, errei a escrita.\n4. Monte 3 tarefas de terminal que cobrem o que errei, com a saída que prova que deu certo.\nRegras: fique dentro do objetivo colado. Não reproduza questão real de prova. Se um comando for antigo, diga o equivalente atual.",
    },
    challenge:
      "Monte o seu mapa da prova: uma planilha com os objetivos oficiais, o peso, a sua nota antes de estudar e a tarefa que comprova cada um. Resolva as lacunas em duas distribuições e, para as partes de gráficos e impressão, entregue evidência: um programa gráfico remoto aberto pelo SSH, uma configuração de teclado num arquivo próprio, um leitor de tela funcionando e uma fila do CUPS que você parou, fez recusar trabalho e recuperou, com a saída de `lpstat -t` em cada estado. Faça um simulado cronometrado de cada prova, sem consulta, e entregue as duas notas, a lista de erros por causa e o que mudou na segunda tentativa.",
    mastery: [
      "Aponta os objetivos em que perde mais pontos, multiplicando o peso pela taxa de erro.",
      "Traduz um comando antigo para o atual e explica o que cada um mostra de diferente.",
      "Digita de memória o comando, a opção e o caminho pedidos numa questão de preencher.",
      "Recupera uma fila de impressão dizendo se ela estava parada ou recusando trabalhos.",
      "Explica quem é cliente e quem é servidor no X11 quando um programa remoto abre na sua tela.",
    ],
    selfCheck: [
      {
        question:
          "Você abre por SSH um programa gráfico que roda num servidor distante e a janela aparece no seu notebook. Onde está o servidor X?",
        answer:
          "No seu notebook. No X11, servidor é quem controla a tela, o teclado e o mouse; o programa distante é o cliente, que pede para desenhar. O SSH com encaminhamento de X define `DISPLAY` do outro lado e leva o tráfego cifrado, sem precisar de `xhost`. Já `xhost +` desliga o controle de acesso: qualquer programa que alcance o servidor X poderia ler o que você digita.",
      },
      {
        question:
          "O usuário mandou imprimir, o trabalho entrou na fila e nada sai. O que `lpstat -t` diz e quais comandos resolvem?",
        answer:
          "Ele mostra se a impressora está habilitada e se aceita trabalhos, que são dois estados independentes. Se está desabilitada, a fila recebe e não imprime: `cupsenable nome`. Se está recusando, o trabalho nem entra: `cupsaccept nome`. Aqui o trabalho entrou, então o primeiro é o suspeito. Antes de reabilitar, leia o motivo no log do CUPS.",
      },
      {
        question:
          "Um objetivo de peso 1 e um de peso 4 estão igualmente fracos. Por onde começar, e quando inverter?",
        answer:
          "Pelo de peso 4, que rende mais questões na mesma prova. Inverta quando o de peso 1 for rápido de fechar, como acessibilidade, que se aprende numa tarde, ou quando o de peso 4 já estiver num nível em que cada hora extra ganha pouco. O peso ordena o estudo, mas quem decide é o ganho por hora.",
      },
    ],
  }),

  defineTopic("lx-preparacao-rhcsa", {
    summary:
      "Treinar para uma prova em que não há pergunta, só tarefa: a máquina precisa estar do jeito pedido e continuar assim depois de reiniciar, com o relógio andando e sem internet.",
    why: "Dá para saber a matéria e perder a tarefa mesmo assim: a configuração some no reinício, o tempo acaba num item só, o SELinux bloqueia o que parecia pronto. Nada disso se resolve lendo. O treino é repetir as tarefas dos objetivos oficiais numa máquina limpa até a mão saber o caminho e a conferência virar reflexo.",
    subtopics: [
      {
        id: "lx-preparacao-rhcsa--formato-e-objetivos",
        text: "O que a página oficial dizia em dezembro de 2026: prova EX200 sobre o RHEL 10, prática, sem internet e sem anotações, com Flatpak e timers do systemd entre os objetivos e nenhum objetivo de contêiner. Ler a lista vigente antes de estudar por material antigo",
      },
      {
        id: "lx-preparacao-rhcsa--laboratorio-de-treino",
        text: "Laboratório de treino: duas máquinas com Rocky Linux ou AlmaLinux da mesma versão principal da prova, discos extras vazios, snapshot de partida e acesso só pela console em parte do treino, para nada depender do SSH",
      },
      {
        id: "lx-preparacao-rhcsa--documentacao-sem-internet",
        text: "Achar o exemplo sem internet: `man -k`, a seção de exemplos, páginas que já trazem a receita pronta, como `nmcli-examples` e `semanage-fcontext`, e `/usr/share/doc`. Treinar com a rede externa desligada",
      },
      {
        id: "lx-preparacao-rhcsa--boot-e-acesso-perdido",
        text: "Interromper o boot para recuperar o acesso, trocar de target na hora e de forma definitiva e alterar parâmetro do carregador, devolvendo os rótulos do SELinux no fim. Repetir na versão da prova até sair sem consulta",
      },
      {
        id: "lx-preparacao-rhcsa--armazenamento-que-persiste",
        text: "Armazenamento que persiste: partição GPT, volumes físico e lógico, swap acrescentada sem perder nada, VFAT, ext4 e XFS montados por UUID ou rótulo, NFS e autofs. `findmnt --verify` e `mount -a` antes de arriscar o reinício",
      },
      {
        id: "lx-preparacao-rhcsa--rede-firewall-e-selinux",
        text: "A forma que some e a que fica: `nmcli connection modify` em vez de `ip addr add`, `firewall-cmd --permanent` seguido de `--reload`, `setsebool -P`, `semanage port` e `semanage fcontext` com `restorecon` em vez de `chcon`",
      },
      {
        id: "lx-preparacao-rhcsa--contas-software-e-tarefas",
        text: "O resto da lista em blocos curtos: validade de senha com `chage`, `sudo`, chave de SSH, repositório `dnf` escrito à mão, Flatpak, perfil do `tuned`, journal persistente, cliente de hora, `at`, `cron`, timer e script com argumento e laço",
      },
      {
        id: "lx-preparacao-rhcsa--tempo-e-conferencia",
        text: "Relógio e conferência: ler tudo antes, começar pelo que destrava as outras tarefas, largar o que emperrou e voltar depois. Reiniciar com folga para consertar e conferir cada item com um comando, não com a memória",
      },
    ],
    tools: [
      "Duas máquinas virtuais com Rocky Linux ou AlmaLinux e discos extras",
      "Snapshot ou imagem de base para recomeçar em minutos",
      "Um cronômetro e uma folha com as tarefas, sem anotação de comando",
      "Script de conferência que você mesmo escreve, rodado após o reinício",
    ],
    resources: [
      {
        kind: "norma",
        title: "Red Hat: prova EX200 e lista de objetivos",
        url: "https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam",
        free: true,
        lang: "en",
        note: "A página é aberta; a prova é paga. Leia “Study points for the exam”.",
      },
      {
        kind: "livro-livre",
        title: "Rocky Linux: guia de administração",
        url: "https://docs.rockylinux.org/books/admin_guide/00-toc/",
        free: true,
        lang: "en",
        note: "Mesma família da prova, com exercícios por assunto.",
      },
      {
        kind: "documentacao",
        title: "NetworkManager: exemplos do nmcli",
        url: "https://networkmanager.dev/docs/api/latest/nmcli-examples.html",
        free: true,
        lang: "en",
        note: "O mesmo texto está na máquina, em `man nmcli-examples`.",
      },
      {
        kind: "documentacao",
        title: "Linux man-pages: semanage fcontext",
        url: "https://man7.org/linux/man-pages/man8/semanage-fcontext.8.html",
        free: true,
        lang: "en",
        note: "Os exemplos no fim da página resolvem a tarefa típica de rótulo.",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que invente enunciados no estilo de tarefa e um roteiro que estrague a máquina para você consertar, a partir dos objetivos oficiais. Não treine com ela aberta: na prova só existe o `man`. Use de novo na correção, colando o que fez, para descobrir o passo que não sobreviveria ao reinício.",
      prompt:
        "Crie uma simulação de prova prática no estilo da RHCSA, com enunciados originais.\n\nDistribuição do laboratório: [Rocky Linux ou AlmaLinux, versão]. Máquinas: [quantas, discos extras, rede]. Objetivos que quero cobrir hoje, copiados da página oficial:\n```text\n[cole os itens]\n```\nTempo que tenho: [minutos].\n\nTarefa:\n1. Escreva os enunciados como pedidos de resultado, sem citar o comando, com nomes, tamanhos e portas exatos. Pelo menos dois devem depender um do outro.\n2. Inclua uma tarefa em que a máquina começa com defeito e escreva à parte o comando que planta o defeito.\n3. Escreva um script de conferência em Bash que roda depois do reinício e diz, item por item, se está certo. Ele só lê, não corrige.\n4. Guarde a solução para o fim e só mostre quando eu pedir, com o motivo de cada passo.\nRegras: não reproduza questão real. Nada que exija internet durante o treino. Marque o que muda se a versão da distribuição for outra.",
    },
    challenge:
      "Escreva a sua própria prova: quinze tarefas tiradas dos objetivos oficiais, com pelo menos uma de recuperar acesso pelo boot, três de armazenamento, duas de rede e firewall e duas que o SELinux atrapalha. Escreva também o script de conferência, que roda depois do reinício e só lê. Faça a prova três vezes, em dias diferentes, partindo de máquinas limpas, com cronômetro, sem internet e sem anotações. Entregue as três folhas de resultado, o tempo por tarefa, a lista do que não sobreviveu ao reinício em cada rodada e a correção que você adotou. Troque a prova com um colega na última rodada, para não conhecer o enunciado.",
    mastery: [
      "Resolve uma tarefa inédita usando só a documentação instalada na máquina.",
      "Reinicia e prova, com um comando por item, que cada configuração continua valendo.",
      "Recupera o acesso de root pela console, com o SELinux ativo, sem consultar roteiro.",
      "Diz, para cada configuração, qual é a forma temporária e qual é a permanente.",
      "Termina a simulação com tempo de sobra para um segundo reinício.",
    ],
    selfCheck: [
      {
        question:
          "O Apache deveria responder na porta 8090. O serviço está habilitado, a porta foi aberta no firewall de forma permanente e ele não inicia depois do reinício. O que faltou?",
        answer:
          "Provavelmente o rótulo da porta. Com o SELinux ativo, o `httpd` só escuta em portas de tipos previstos na política, como `http_port_t`, e a 8090 não costuma estar entre elas. `ausearch -m avc -ts recent` mostra a negação de `name_bind`, e `semanage port -a -t http_port_t -p tcp 8090` resolve de forma permanente. Desligar o SELinux faria o serviço subir e a tarefa seria perdida.",
      },
      {
        question:
          "Por que rodar `mount -a` e `findmnt --verify` antes de reiniciar, se o disco já está montado?",
        answer:
          "Porque o que está montado agora pode ter vindo de um comando manual, e o reinício vai ler só o `/etc/fstab`. Um UUID trocado ou um tipo errado leva a máquina ao modo de emergência e custa minutos caros. `findmnt --verify` acha erro de escrita e de alvo, e `mount -a` tenta montar o que está no arquivo e ainda não está no ar.",
      },
      {
        question:
          "Você está há quinze minutos numa tarefa de autofs e ainda há seis pela frente. O que fazer?",
        answer:
          "Anotar onde parou, desfazer o que puder impedir o boot e seguir. As outras seis podem ser simples, e uma tarefa inacabada no `/etc/fstab` pode derrubar as que já estavam prontas. Volte depois, com a cabeça fria e o `man 5 autofs` aberto. Decidir esse limite antes da prova evita que a teimosia decida por você.",
      },
    ],
  }),

  defineTopic("lx-portfolio-e-entrevista", {
    summary:
      "Mostrar o que você sabe fazer com Linux a quem não viu você fazer: um repositório que refaz o laboratório, relatos de pane bem escritos e calma para raciocinar em voz alta.",
    why: "Quem contrata para infraestrutura não consegue abrir o seu servidor e olhar. “Conhecimento em Linux” aparece em todo currículo e não diz nada. Um repositório que levanta o ambiente do zero, um relatório de pane e uma conversa em que você explica o próximo passo antes de digitar valem mais que uma lista de ferramentas.",
    subtopics: [
      {
        id: "lx-portfolio-e-entrevista--repositorio-que-refaz",
        text: "Repositório que refaz o laboratório: poucos comandos levam de máquinas limpas ao ambiente funcionando, com um teste no fim que prova. Escolher um projeto inteiro em vez de dez pela metade",
      },
      {
        id: "lx-portfolio-e-entrevista--readme-de-operacao",
        text: "README escrito para quem vai operar: que problema resolve, como subir, como saber que está bem, como desfazer, o que não cobre e por que cada escolha foi feita. Alguém de fora consegue seguir sem perguntar",
      },
      {
        id: "lx-portfolio-e-entrevista--relatorio-de-pane",
        text: "Relato de uma pane do laboratório: sintoma, hipóteses descartadas e como, causa provada com saída de comando, correção e prevenção. É a peça que mais mostra raciocínio, e cabe em uma página",
      },
      {
        id: "lx-portfolio-e-entrevista--sem-segredo-no-historico",
        text: "Antes de publicar: procurar senha, chave, endereço e nome de cliente em todo o histórico do Git, e não só no último commit. Segredo que já foi publicado se troca; apagar o arquivo não basta",
      },
      {
        id: "lx-portfolio-e-entrevista--curriculo-por-resultado",
        text: "Currículo por resultado: verbo, o que mudou, medida e onde ver. Trocar “conhecimento em backup” por “restauração cronometrada em 18 minutos, em laboratório”. Separar emprego, laboratório e estudo, sem inflar nenhum",
      },
      {
        id: "lx-portfolio-e-entrevista--diagnostico-ao-vivo",
        text: "Pane ao vivo no terminal: repetir o problema com as próprias palavras, dizer a hipótese antes do comando, ir do teste barato ao caro, ler a saída em voz alta e avisar antes de qualquer coisa que altere o sistema",
      },
      {
        id: "lx-portfolio-e-entrevista--nao-sei-com-metodo",
        text: "Dizer “não sei” com método: separar o que você sabe, o que supõe e como descobriria, citando o manual ou o log em que olharia. Reconhecer um erro no meio da resposta conta a favor",
      },
      {
        id: "lx-portfolio-e-entrevista--ler-a-vaga",
        text: "Ler a vaga: distinguir exigência de lista de desejos, ligar cada item a um link ou história sua e levar perguntas que revelam a rotina, como plantão, janela de mudança, backup testado e quem decide",
      },
    ],
    tools: [
      "Git e um serviço de hospedagem de repositórios",
      "Ansible ou OpenTofu para o ambiente que se refaz",
      "`asciinema` ou `script` para gravar uma sessão de terminal",
      "Um colega para fazer o papel de entrevistador",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub: sobre arquivos README",
        url: "https://docs.github.com/pt/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub: remover dado confidencial de um repositório",
        url: "https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository",
        free: true,
        lang: "pt-BR",
        note: "Explica por que trocar a senha vem antes de limpar o histórico.",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: diagnóstico eficaz",
        url: "https://sre.google/sre-book/effective-troubleshooting/",
        free: true,
        lang: "en",
        note: "Bom modelo de raciocínio para a pane ao vivo.",
      },
      {
        kind: "curso",
        title: "OverTheWire: Bandit",
        url: "https://overthewire.org/wargames/bandit/",
        free: true,
        lang: "en",
        note: "Aquecimento de terminal na semana da entrevista.",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistadora que não facilita: peça que ela simule um servidor com defeito e só responda à saída dos comandos que você pedir. Não deixe que ela escreva o seu currículo ou o relato da pane. O texto sai genérico, e a primeira pergunta de acompanhamento mostra que não é seu.",
      prompt:
        "Simule uma entrevista técnica para uma vaga de administração de Linux. Você é a pessoa entrevistadora, educada e exigente.\n\nVaga, sem o nome da empresa:\n```text\n[cole os requisitos]\n```\nMeu nível real: [o que já fiz em trabalho, em laboratório e só li]. Projeto que vou apresentar: [resumo de 5 linhas].\n\nTarefa:\n1. Escolha em segredo um defeito plausível num servidor web com banco e me dê só o sintoma, como um usuário diria.\n2. Eu digo a hipótese e o comando. Você devolve só a saída que ele teria, coerente com o defeito, sem dica. Se eu mudar algo sem avisar, pergunte o motivo.\n3. Quando eu disser a causa, avalie: ordem das hipóteses, leitura das saídas, risco que assumi e clareza.\n4. Depois faça 3 perguntas sobre o meu projeto que derrubariam quem só copiou.\n5. Feche com 2 pontos fortes e 2 a treinar, citando frases minhas.\nRegras: não me elogie por educação. Se um comando meu estiver errado, devolva o erro real que o terminal daria. Diga quando não tiver certeza da saída.",
    },
    challenge:
      "Publique um repositório que levanta um serviço completo em máquinas limpas, com teste no fim, README de operação e o relato de uma pane real dele. Peça a alguém que nunca viu o projeto para subi-lo só com o README e anote onde a pessoa parou. Depois grave uma sessão de 20 minutos em que um colega planta um defeito e você o resolve falando. Entregue o link, a lista de tropeços do leitor e o que mudou no texto, a gravação com as suas anotações sobre o que ouviu de si mesmo, o resultado da busca por segredo no histórico inteiro e uma página que liga cada exigência de uma vaga real a uma evidência sua.",
    mastery: [
      "Refaz o ambiente do portfólio em máquinas limpas na frente de outra pessoa.",
      "Conta uma pane em três minutos, com a hipótese descartada e a prova da causa.",
      "Resolve um defeito desconhecido narrando o raciocínio e sem alterar nada sem avisar.",
      "Responde a uma pergunta fora do seu alcance dizendo como chegaria à resposta.",
    ],
    selfCheck: [
      {
        question:
          "Você achou uma senha antiga num commit de meses atrás, num repositório já público. Apagar o arquivo e fazer novo commit resolve?",
        answer:
          "Não. O arquivo continua no histórico, em clones e em cópias que você não controla. A primeira ação é trocar a senha e conferir se ela foi usada por alguém. Depois, se fizer sentido, reescreve-se o histórico e pede-se a limpeza ao serviço de hospedagem. Para a próxima vez: verificação automática antes do commit.",
      },
      {
        question:
          "Na pane ao vivo, você percebe que a sua primeira hipótese estava errada. O que fazer?",
        answer:
          "Dizer isso em voz alta, com a evidência: “a porta está aberta e responde de dentro, então não é o serviço; vou olhar o caminho”. Descartar uma hipótese com prova é progresso, e é justamente o que a pessoa quer ver. O que pesa contra é insistir em silêncio, ou trocar várias coisas até funcionar sem saber qual foi.",
      },
      {
        question:
          "Você não tem emprego na área. Como apresentar o laboratório sem parecer que está inflando?",
        answer:
          "Dizendo que é laboratório logo no título e tratando-o com seriedade: objetivo, medida, limite conhecido, o que quebrou. “Em laboratório, com três máquinas virtuais, restauração cronometrada em 18 minutos” é verdade e mostra método. Chamar isso de experiência em produção cai na segunda pergunta e leva junto o que era bom.",
      },
    ],
  }),
];
