// Manual resumido em português: o que cada comando faz, as opções que valem aqui e exemplos.
// Formato: "= nomes|seção|resumo|sinopse", depois "opção<tab>texto", "> exemplo<tab>texto" e "& veja também".

const FILES = `
= ls,dir,vdir|1|lista o que há numa pasta|ls [opções] [caminho...]
-l	formato longo: tipo, permissões, dono, grupo, tamanho, data e nome
-a	mostra também o que começa com ponto
-A	como -a, sem "." e ".."
-h	com -l, tamanhos legíveis (4.0K, 12M)
-t	ordena por data, o mais novo primeiro
-S	ordena por tamanho, o maior primeiro
-r	inverte a ordem
-R	entra nas subpastas
-d	mostra a própria pasta, não o conteúdo
-i	mostra o número do inode
-n	dono e grupo em números
-1	um nome por linha
> ls -lah /etc	tudo de /etc, com tamanhos legíveis
> ls -lt /var/log | head	os registros mexidos por último
> ls -ld /tmp	as permissões da própria pasta
& stat, tree, chmod
= cd|1|muda a pasta atual (comando interno do bash)|cd [pasta]
-	volta para a pasta anterior
> cd	vai para a sua pasta pessoal
> cd ..	sobe um nível
> cd -	alterna entre as duas últimas pastas
& pwd
= pwd|1|mostra o caminho da pasta atual|pwd [-P]
-P	resolve links simbólicos
& cd
= cat,tac|1|mostra e junta arquivos|cat [opções] [arquivo...]
-n	numera as linhas
-b	numera só as linhas com texto
-A	mostra tabulações (^I), fins de linha ($) e outros caracteres invisíveis
-s	junta linhas vazias repetidas
> cat /etc/hostname	mostra um arquivo curto
> cat a.txt b.txt > tudo.txt	junta dois arquivos
> tac arquivo	mostra da última linha para a primeira
& less, head, tail
= less,more,pager|1|mostra texto uma tela por vez|less [opções] [arquivo...]
-N	numera as linhas
-S	não quebra linhas longas
-i	busca sem diferenciar maiúsculas
espaço, b	avança e volta uma tela
/texto	busca para a frente; n repete, N volta
g, G	início e fim
q	sai
> journalctl -u ssh | less	lê uma saída longa com calma
& cat, man
= head|1|mostra o começo de um arquivo|head [-n N] [-c N] [arquivo...]
-n N	as N primeiras linhas (padrão: 10)
-n -N	tudo menos as N últimas
-c N	os N primeiros bytes
> head -n 1 dados.csv	só o cabeçalho
& tail
= tail|1|mostra o fim de um arquivo|tail [opções] [arquivo...]
-n N	as N últimas linhas (padrão: 10)
-n +N	da linha N em diante
-f	continua mostrando o que chegar; Ctrl+C para
-F	como -f, e reabre se o arquivo for trocado
> tail -f /var/log/syslog	acompanha o registro ao vivo
> tail -n +2 dados.csv	pula o cabeçalho
& head, less, journalctl
= touch|1|cria arquivo vazio ou atualiza a data|touch [opções] arquivo...
-d DATA	usa a data indicada
-t AAAAMMDDhhmm	usa o instante indicado
-r ARQUIVO	copia a data de outro arquivo
-c	não cria se não existir
& stat, mkdir
= mkdir|1|cria pastas|mkdir [-p] [-m modo] pasta...
-p	cria as pastas do caminho que faltarem e não reclama se já existir
-m MODO	já cria com a permissão indicada
-v	avisa cada pasta criada
> mkdir -p projeto/{src,docs}	cria a árvore de uma vez
& rmdir, chmod
= rmdir|1|apaga pastas vazias|rmdir [-p] pasta...
-p	apaga também as pastas de cima que ficarem vazias
& rm
= cp|1|copia arquivos e pastas|cp [opções] origem... destino
-r	copia pastas com tudo dentro
-a	copia preservando dono, permissão, data e links (para backup)
-p	preserva dono, permissão e data
-i	pergunta antes de sobrescrever
-n	nunca sobrescreve
-u	só copia se a origem for mais nova
-v	mostra o que copiou
> cp nginx.conf nginx.conf.bak	guarda uma cópia antes de editar
> cp -a /srv/site /backup/	copia a pasta inteira, fiel ao original
& mv, rsync
= mv|1|move ou renomeia|mv [opções] origem... destino
-i	pergunta antes de sobrescrever
-n	nunca sobrescreve
-v	mostra o que moveu
> mv relatorio.txt relatorio-2026.txt	renomeia
> mv *.log antigos/	move vários para uma pasta
& cp
= rm|1|apaga arquivos e pastas|rm [opções] arquivo...
-r	apaga pastas com tudo dentro
-f	não pergunta e não reclama do que não existe
-i	pergunta um a um
-v	mostra o que apagou
> rm -i *.tmp	confere cada um antes
Não há lixeira: rode antes um ls com o mesmo padrão para ver o que será apagado.
& rmdir, find
= ln,link|1|cria links|ln [-s] alvo [nome]
-s	link simbólico: guarda o caminho do alvo
-f	troca o link se já existir
-n	com -f, trata um link para pasta como arquivo
> ln -s /srv/app/v2 /srv/app/atual	aponta "atual" para a versão 2
> ln arquivo outro-nome	segundo nome para o mesmo inode
& readlink, ls, stat
= readlink,realpath|1|mostra para onde um link aponta|readlink [-f] link
-f	segue todos os links até o caminho real
& ln
= stat|1|mostra os metadados de um arquivo|stat [-c formato] arquivo...
-c FORMATO	%a permissão em octal, %A em letras, %U dono, %G grupo, %s tamanho, %i inode, %y data
-L	segue o link
> stat -c '%a %U:%G %n' /etc/shadow	permissão, dono e nome numa linha
& ls, chmod
= file|1|descobre o tipo pelo conteúdo|file arquivo...
-b	sem repetir o nome
-i	tipo MIME
& stat, xxd
= find|1|procura arquivos por nome, tipo, tamanho, data, dono e permissão|find [pasta...] [condições] [ação]
-name 'PADRÃO'	pelo nome, com * e ? entre aspas; -iname ignora maiúsculas
-type f|d|l	arquivo, pasta ou link
-size +100M	maior que 100 MiB; com - é menor
-mtime -7	mudou nos últimos 7 dias; +30 é há mais de 30
-mmin -60	mudou na última hora
-user NOME, -group NOME	pelo dono ou grupo
-perm -4000	tem o SUID ligado; -perm 644 é exatamente 644
-maxdepth N	limita a profundidade
-empty	vazio
-o, !, \\( \\)	ou, não, agrupamento
-exec CMD {} \\;	roda o comando em cada achado; com + no lugar de \\; junta vários
-delete	apaga os achados: teste antes com -print
-print0	separa por nulo, para xargs -0
> find /var/log -name '*.log' -size +10M	registros grandes
> find / -perm -4000 -type f 2>/dev/null	programas com SUID
& xargs, grep
= xargs|1|transforma a entrada em argumentos de um comando|xargs [opções] comando [args...]
-0	entrada separada por nulo (com find -print0)
-n N	no máximo N argumentos por vez
-I {}	troca {} pelo item, um por vez
-P N	N processos ao mesmo tempo
-r	não roda se a entrada for vazia
-t	mostra cada comando antes
> find . -name '*.tmp' -print0 | xargs -0 rm	aguenta nomes com espaço
& find
= tree|1|desenha a árvore de pastas|tree [opções] [pasta]
-L N	até N níveis
-a	inclui ocultos
-d	só pastas
& ls, find
= du|1|mede quanto pastas e arquivos ocupam|du [opções] [caminho...]
-h	tamanhos legíveis
-s	só o total de cada argumento
-d N	total por pasta, até N níveis
-a	inclui arquivos
-c	soma tudo no fim
-x	não entra em outros sistemas de arquivos
> du -h -d1 /var | sort -h	o que mais ocupa em /var
& df, ncdu
= df|1|mostra o espaço livre em cada sistema de arquivos|df [opções] [caminho...]
-h	tamanhos legíveis
-T	mostra o tipo
-i	conta inodes em vez de espaço
> df -h /	espaço no disco do sistema
> df -i	disco com espaço e "No space left"? pode faltar inode
& du, lsblk
= tar|1|junta e extrai arquivos .tar|tar [cxt][opções] -f arquivo.tar [caminhos...]
c	cria
x	extrai
t	lista o conteúdo
-f	nome do arquivo (o último da lista de letras)
-z, -j, -J	comprime com gzip, bzip2 ou xz
-v	mostra cada nome
-C PASTA	muda de pasta antes
-p	preserva permissões
--exclude=PADRÃO	deixa de fora
> tar -czf backup.tar.gz -C /srv site	empacota /srv/site
> tar -tzf backup.tar.gz	confere antes de extrair
> tar -xzf backup.tar.gz -C /tmp/teste	extrai em outra pasta
& gzip, rsync
= gzip,gunzip,zcat,bzip2,xz|1|comprime e descomprime um arquivo|gzip [opções] arquivo...
-d	descomprime (igual a gunzip)
-k	mantém o original
-1 a -9	mais rápido a menor
-c	escreve na saída padrão
-l	mostra a taxa de compressão
> zcat /var/log/syslog.2.gz | grep erro	lê sem descompactar no disco
& tar
= zip,unzip|1|compacta e extrai arquivos .zip|zip [-r] arquivo.zip caminhos... | unzip [opções] arquivo.zip
-r	inclui o que há dentro das pastas
-l	no unzip, lista sem extrair
-d PASTA	no unzip, extrai nessa pasta
& tar
= dd|1|copia blocos de bytes|dd if=ORIGEM of=DESTINO [bs=N] [count=N]
bs=	tamanho do bloco (4M)
count=	quantos blocos
conv=notrunc	não corta o destino
> dd if=/dev/zero of=teste.img bs=1M count=100	arquivo de 100 MiB
O of= errado apaga um disco inteiro: confira o nome com lsblk antes.
& lsblk
= diff|1|compara arquivos linha a linha|diff [opções] a b
-u	formato unificado, o dos patches
-r	compara pastas
-q	só diz se são diferentes
-y	lado a lado
-i, -w	ignora maiúsculas ou espaços
> diff -u config.antes config.agora	o que mudou
Sai com 0 se são iguais, 1 se são diferentes e 2 em caso de erro.
& patch, cmp
= patch|1|aplica uma diferença gerada pelo diff|patch [-pN] [arquivo] < mudancas.patch
-pN	tira N pastas do começo do caminho
-R	desfaz
--dry-run	testa sem mudar nada
& diff
= chmod|1|muda as permissões|chmod [-R] modo arquivo...
MODO	octal (640) ou simbólico: quem [ugoa], operação [+-=] e bits [rwxXst]
-R	em tudo dentro da pasta
-v	mostra o que fez
4, 2, 1	leitura, escrita e execução; some para cada um: dono, grupo e outros
> chmod 640 segredo.conf	dono lê e escreve, grupo lê, outros nada
> chmod u+x script.sh	deixa o dono executar
> chmod -R u=rwX,go=rX site/	X só dá execução a pastas
& chown, umask, setfacl
= chown,chgrp|1|muda o dono e o grupo|chown [-R] dono[:grupo] arquivo...
-R	em tudo dentro da pasta
-h	muda o próprio link
> sudo chown -R www-data:www-data /var/www/loja	entrega a pasta ao servidor web
> chown :equipe arquivo	muda só o grupo
& chmod
= umask|1|define o que sai das permissões de arquivos novos (interno do bash)|umask [-S] [máscara]
-S	mostra em letras
> umask 027	novos arquivos 640 e pastas 750
& chmod
= setfacl,getfacl|1|permissões por usuário além de dono e grupo|setfacl [-R] -m u:NOME:rwx arquivo | getfacl arquivo
-m REGRA	acrescenta: u:ana:r, g:dev:rwx, o::-
-x REGRA	tira a regra
-b	tira todas
-d	regra padrão da pasta, herdada pelo que nascer nela
-R	em tudo dentro
> setfacl -m u:joana:r relatorio.txt	só a joana ganha leitura
Um + no fim das permissões do ls -l avisa que há ACL.
& chmod
= getcap,setcap|8|vê e dá capabilities a um programa|getcap [-r] caminho | setcap cap_nome=ep programa
-r	procura em todas as subpastas
> getcap -r / 2>/dev/null	todos os programas com capability
> sudo setcap cap_net_bind_service=ep ./servidor	porta abaixo de 1024 sem root
& find
= lsattr,chattr|1|vê e muda atributos do ext4|lsattr [arquivo] | chattr +i arquivo
+i	imutável: nem o root altera até tirar
+a	só aceita acréscimo no fim
& chmod
= nano|1|editor de texto simples|nano arquivo
Ctrl+O	salva
Ctrl+X	sai (pergunta se quer salvar)
Ctrl+W	busca
Ctrl+K	recorta a linha
Ctrl+U	cola
& cat
= mktemp|1|cria arquivo ou pasta temporária com nome único|mktemp [-d] [modelo]
-d	cria uma pasta
> trap 'rm -rf "$tmp"' EXIT; tmp=$(mktemp -d)	limpa sozinho ao sair do script
& bash
= sha256sum,md5sum,sha1sum,sha512sum|1|calcula e confere o resumo de arquivos|sha256sum [-c] arquivo...
-c	confere uma lista gerada antes
> sha256sum -c SHA256SUMS	confere um download
& cksum
= shred|1|sobrescreve um arquivo antes de apagar|shred [-u] arquivo...
-u	apaga no fim
-n N	N passadas
& rm
`;
const TEXT = `
= grep,egrep,fgrep,zgrep|1|mostra as linhas que casam com um padrão|grep [opções] 'padrão' [arquivo...]
-i	ignora maiúsculas
-v	mostra o que NÃO casa
-n	mostra o número da linha
-c	conta as linhas
-l	só os nomes dos arquivos
-r	procura em todas as subpastas
-o	mostra só o trecho que casou
-w	palavra inteira
-E	expressão regular estendida: + ? | ( ) { }
-F	texto literal, sem expressão regular
-A N, -B N, -C N	linhas depois, antes ou dos dois lados
-q	não mostra nada; só o código de saída
> grep -i 'failed password' /var/log/auth.log	tentativas de login com erro
> grep -rn 'listen' /etc/nginx/	onde está a configuração
> ps aux | grep '[n]ginx'	sem achar o próprio grep
& sed, awk, find
= sed|1|edita texto linha a linha|sed [opções] 'comando' [arquivo...]
s/de/para/	troca a primeira ocorrência; com g no fim, todas
/padrão/d	apaga as linhas que casam
-n '5,10p'	mostra só da linha 5 à 10
-i	grava no próprio arquivo; -i.bak guarda uma cópia
-E	expressão regular estendida
> sed -i.bak 's/^#Port 22/Port 2222/' sshd_config	altera guardando cópia
> sed -n '/inicio/,/fim/p' arquivo	do trecho inicial ao final
& grep, awk
= awk|1|processa texto por colunas|awk [-F separador] 'padrão { ação }' [arquivo...]
$1, $2, $NF	primeira, segunda e última coluna; $0 é a linha toda
NR, NF	número da linha e quantidade de colunas
-F:	separador de colunas
-v nome=valor	passa uma variável
BEGIN, END	antes da primeira e depois da última linha
> awk -F: '$3 >= 1000 {print $1}' /etc/passwd	contas de gente
> awk '{n[$1]++} END {for (ip in n) print n[ip], ip}' access.log	conta por endereço
Aqui o awk se comporta como o GNU awk.
& cut, sort, grep
= sort|1|ordena linhas|sort [opções] [arquivo...]
-n	pelo valor numérico
-h	entende 2K, 5M, 1G
-r	inverte
-k N	pela coluna N; -k2,2n é só a segunda, como número
-t C	separador de colunas
-u	tira repetidas
> sort -t: -k3 -n /etc/passwd	pelo número do usuário
& uniq
= uniq|1|junta linhas repetidas seguidas|uniq [opções] [arquivo]
-c	conta quantas vezes
-d	só as que repetem
-u	só as únicas
> sort acessos | uniq -c | sort -rn | head	os mais frequentes
Só junta linhas vizinhas: ordene antes.
& sort
= cut|1|recorta colunas ou caracteres|cut -d C -f LISTA | cut -c LISTA [arquivo...]
-d C	separador (padrão: tabulação)
-f 1,3	campos 1 e 3; 2- é do segundo em diante
-c 1-8	caracteres 1 a 8
> cut -d: -f1,7 /etc/passwd	nome e shell
& awk, paste
= tr|1|troca ou apaga caracteres|tr [opções] conjunto1 [conjunto2]
-d	apaga
-s	junta repetidos
-c	o complemento do conjunto
> tr 'a-z' 'A-Z' < nomes	tudo em maiúsculas
> tr -d '\\r' < windows.txt > linux.txt	tira o fim de linha do Windows
& sed
= wc|1|conta linhas, palavras e bytes|wc [-l] [-w] [-c] [-m] [arquivo...]
-l	linhas
-w	palavras
-c	bytes
-m	caracteres
> ls /etc | wc -l	quantos itens
& nl
= tee|1|grava em arquivo e mostra na tela|tee [-a] arquivo...
-a	acrescenta no fim
> echo 'linha' | sudo tee -a /etc/hosts	grava em arquivo do root
& cat
= paste,join,comm,column,nl,fold,rev,shuf,split,expand|1|ferramentas de texto|paste [-d C] a b; comm a b; column -t; nl; split -l N arquivo
paste	junta arquivos lado a lado; -s numa linha só
comm	compara listas ordenadas; -12 mostra o que há nas duas
join	une duas listas ordenadas por uma chave
column -t	alinha em colunas; -s define o separador
shuf	embaralha; -n N sorteia N linhas
split	divide um arquivo; -l por linhas, -b por tamanho
& cut, sort
= echo|1|escreve um texto (interno do bash)|echo [-n] [-e] texto
-n	sem quebra de linha no fim
-e	entende \\n e \\t
& printf
= printf|1|escreve com formato|printf 'formato' [valores...]
%s, %d, %f	texto, inteiro e decimal
%-10s	alinha à esquerda em 10 colunas
\\n	quebra de linha (não é automática)
> printf '%-10s %5d\\n' ana 42	colunas alinhadas
& echo
= seq|1|gera uma sequência de números|seq [início [passo]] fim
-w	completa com zeros
-s C	separador
> for i in $(seq -w 1 10); do echo "srv$i"; done	srv01 a srv10
& printf
= xxd,hexdump,od|1|mostra os bytes de um arquivo|xxd [-l N] arquivo
-l N	só os N primeiros bytes
> xxd -l 16 /bin/ls	os primeiros bytes de um programa
& file
= date|1|mostra a data e a hora|date [-u] [-d texto] [+formato]
-d	outra data: -d 'yesterday', -d '2 days ago', -d @1700000000
-u	em UTC
+%F	2026-03-10
+%T	14:32:05
+%s	segundos desde 1970
> tar -czf backup-$(date +%F).tar.gz pasta	arquivo com a data no nome
& timedatectl
`;
const SYSTEM = `
= ps|1|mostra os processos|ps [opções]
aux	todos, com dono, CPU e memória
-ef	todos, com o processo pai (PPID)
-o LISTA	escolhe as colunas: pid,ppid,user,stat,%cpu,%mem,cmd
--sort=-%cpu	ordena, com - do maior para o menor
-C NOME	pelo nome do programa
-p PID	só esse processo
-u USUÁRIO	só desse usuário
--forest	desenha a hierarquia
> ps aux --sort=-%mem | head	quem mais usa memória
Estados: R rodando, S dormindo, D esperando disco, T parado, Z zumbi.
& top, kill, pgrep
= top,htop|1|mostra processos e uso da máquina|top [-b] [-n N]
-b	saída em texto, sem tela
-n N	N atualizações
q	sai
Aqui a tela não se atualiza sozinha: é um retrato do momento.
& ps, free, uptime
= kill,pkill,killall|1|manda um sinal a um processo|kill [-SINAL] PID... | pkill [-SINAL] padrão
-15, -TERM	pede para terminar (padrão)
-9, -KILL	encerra na hora, sem deixar limpar nada: só em último caso
-1, -HUP	em muitos serviços, recarrega a configuração
-19, -STOP	congela; -18, -CONT continua
-l	lista os sinais
pkill -f	compara com a linha de comando inteira
> kill 1234; sleep 5; kill -0 1234	pede para sair e confere se saiu
& ps, pgrep, jobs
= pgrep,pidof|1|acha o PID pelo nome|pgrep [opções] padrão
-l	mostra o nome
-a	mostra a linha de comando
-u USUÁRIO	só desse usuário
-x	nome exato
& pkill, ps
= jobs,fg,bg,disown|1|trabalhos em segundo plano (internos do bash)|jobs [-l]; fg %N; bg %N
comando &	inicia em segundo plano
Ctrl+Z	congela o que está na frente
bg %1	continua em segundo plano
fg %1	traz de volta para a frente
& nohup, kill
= nohup|1|mantém o comando vivo depois de sair do terminal|nohup comando &
> nohup ./copia.sh > copia.log 2>&1 &	roda e guarda a saída
& jobs, systemctl
= nice,renice|1|muda a prioridade de CPU|nice -n N comando | renice -n N -p PID
-n N	de -20 (mais prioridade, só root) a 19 (menos)
& ps, top
= free|1|mostra o uso de memória|free [-h] [-m]
-h	valores legíveis
available	o que dá para usar de verdade, contando o cache que pode ser liberado
& vmstat, top
= uptime,w,who,last,lastb|1|há quanto tempo está ligada e quem entrou|uptime | w | who | last [-n N] | sudo lastb
uptime	tempo ligada e carga média de 1, 5 e 15 minutos
w	quem está conectado e o que faz
last	histórico de entradas
lastb	tentativas com erro
& ps, journalctl
= vmstat,iostat|8|memória, disco e CPU em números|vmstat [intervalo [vezes]]
> vmstat 1 3	três medições, uma por segundo
r	processos na fila da CPU
si, so	uso de swap; diferente de zero é falta de memória
wa	CPU parada esperando disco
& free, top
= lsof|8|lista arquivos e portas abertos|lsof [opções] [arquivo]
-i :80	quem usa a porta 80
-p PID	o que esse processo abriu
-u USUÁRIO	o que esse usuário abriu
+L1	apagados que ainda ocupam disco
& ss, fuser
= systemctl|1|controla os serviços do systemd|systemctl [opções] ação [unidade...]
status NOME	estado, PID e últimas linhas do registro
start, stop, restart	liga, desliga, reinicia agora
reload	relê a configuração sem parar
enable, disable	liga ou não na partida; com --now, também agora
is-active, is-enabled	resposta curta, boa para scripts
mask	impede de ligar de qualquer jeito
cat NOME	mostra o arquivo da unidade
edit NOME	cria um ajuste em /etc/systemd/system/NOME.d
daemon-reload	relê as unidades depois de editar
list-units --failed	o que falhou
list-timers	tarefas agendadas
> sudo systemctl enable --now nginx	liga agora e na partida
& journalctl, systemd.service
= systemd.service|5|arquivo que descreve um serviço|/etc/systemd/system/nome.service
[Unit] Description=, After=, Wants=	descrição e ordem
[Service] ExecStart=	comando, com caminho completo
User=	conta que roda o serviço
Type=	simple (padrão), forking, oneshot, notify
Restart=on-failure	sobe de novo se cair
Environment=, EnvironmentFile=	variáveis
MemoryMax=, CPUQuota=	limites do cgroup
[Install] WantedBy=multi-user.target	onde o enable o pendura
> sudo systemctl daemon-reload	depois de criar ou editar o arquivo
& systemctl, systemd.timer
= systemd.timer|5|agenda um serviço do systemd|/etc/systemd/system/nome.timer
OnCalendar=*-*-* 03:00:00	todo dia às 3h
OnBootSec=, OnUnitActiveSec=	tempo depois da partida ou da última vez
Persistent=true	roda ao ligar se perdeu a hora
> systemctl list-timers	confere a próxima vez
& systemctl, crontab
= journalctl|1|lê o diário do systemd|journalctl [opções]
-u NOME	só dessa unidade
-n N	as N últimas linhas
-f	acompanha ao vivo
-p err	de erro para cima
-b	desde a última partida
-k	mensagens do kernel
--since '1 hour ago', --until	por horário
-g PADRÃO	só o que casa
-o cat	só a mensagem
--disk-usage	quanto o diário ocupa
> journalctl -u nginx -p err --since today	erros de hoje
& systemctl, dmesg
= logger|1|escreve uma linha no registro do sistema|logger [-t etiqueta] [-p prioridade] mensagem
> logger -t backup 'terminou sem erro'	aparece em journalctl -t backup
& journalctl
= logrotate|8|gira, comprime e apaga registros antigos|logrotate [-d] [-f] arquivo
-d	mostra o que faria, sem mudar nada
-f	gira agora
> sudo logrotate -d /etc/logrotate.conf	testa a configuração
& journalctl
= dmesg|1|mostra as mensagens do kernel|dmesg [opções]
-T	com data e hora
-l err,warn	só erros e avisos
> sudo dmesg -T | tail	o que o kernel disse por último
& journalctl
= crontab|1|agenda tarefas do usuário|crontab [-u usuário] -e | -l | -r | arquivo
-e	edita
-l	mostra
-r	apaga tudo, sem perguntar
> 0 3 * * * /opt/backup.sh	linha da tabela: todo dia às 3h
A ordem é: minuto, hora, dia do mês, mês, dia da semana, comando. O PATH do cron é curto: use caminhos completos.
& crontab.5, systemd.timer
= crontab.5|5|formato da tabela do cron|minuto hora dia-do-mês mês dia-da-semana comando
*	qualquer valor
*/5	de 5 em 5
1-5	intervalo (segunda a sexta)
1,15	lista
@reboot, @daily	atalhos
Em /etc/crontab e /etc/cron.d há mais um campo, o usuário, antes do comando.
& crontab
= useradd,adduser|8|cria usuários|useradd [opções] nome
-m	cria a pasta pessoal
-s SHELL	define o shell
-G GRUPOS	grupos extras, separados por vírgula
-r	conta de sistema
-c TEXTO	descrição
> sudo useradd -m -s /bin/bash -G sudo joana	conta de administradora
Sem senha a conta não entra: rode passwd depois.
& usermod, passwd, userdel
= usermod|8|altera uma conta|usermod [opções] nome
-aG GRUPO	acrescenta a um grupo; sem o -a, tira de todos os outros
-L, -U	trava e destrava a senha
-s SHELL	troca o shell
-l NOVO	troca o nome
> sudo usermod -aG docker ana	vale no próximo login
& useradd, groups
= userdel,groupadd,groupdel|8|apaga contas; cria e apaga grupos|userdel [-r] nome; groupadd nome; groupdel nome
-r	apaga também a pasta pessoal
& useradd
= passwd|1|troca a senha|passwd [opções] [usuário]
-l, -u	trava e destrava
-S	mostra o estado
-e	obriga a trocar no próximo login
& chage, usermod
= passwd.5|5|formato do /etc/passwd|nome:x:UID:GID:descrição:pasta:shell
x	a senha fica no /etc/shadow
UID 0	root; abaixo de 1000, contas de sistema
/usr/sbin/nologin	conta que não abre sessão
& shadow
= shadow|5|formato do /etc/shadow|nome:hash:última troca:mínimo:máximo:aviso:inativo:expira
!	no começo do hash: senha travada
*	conta sem login por senha
$y$	hash yescrypt; $6$ é SHA-512
& passwd.5, chage
= chage|1|validade da senha|chage [-l] [-M dias] [-E data] usuário
-l	mostra a situação
-M N	vence em N dias
-E DATA	a conta expira nessa data
-d 0	obriga a trocar no próximo login
& passwd
= id,whoami,groups|1|mostra quem é o usuário e os grupos dele|id [usuário]
-u, -g, -G	só o número do usuário, do grupo ou de todos os grupos
-n	com os de cima, mostra o nome
& usermod
= su|1|troca de usuário|su [-] [usuário]
-	abre como login: ambiente e pasta do outro usuário
-c 'COMANDO'	roda um comando e volta
Pede a senha do outro usuário; o sudo pede a sua.
& sudo
= sudo|8|roda um comando como outro usuário, em geral root|sudo [opções] comando
-l	mostra o que você pode rodar
-u USUÁRIO	como outro usuário
-i	abre um shell de root
-k	esquece a senha guardada
-n	falha em vez de pedir senha
> sudo -l	o primeiro passo ao revisar uma conta
O redirecionamento é feito pelo seu shell: para gravar, use | sudo tee arquivo.
& visudo, sudoers
= sudoers|5|regras do sudo|quem onde=(como quem) [NOPASSWD:] comandos
%sudo ALL=(ALL:ALL) ALL	o grupo sudo pode tudo
ana ALL=(root) /usr/bin/systemctl restart nginx	só esse comando
Defaults	opções gerais
Edite sempre com visudo, que confere a sintaxe antes de gravar.
& sudo, visudo
= visudo|8|edita o sudoers com conferência|visudo [-c] [-f arquivo]
-c	só confere
-f ARQUIVO	outro arquivo, como /etc/sudoers.d/equipe
& sudoers
= sysctl|8|vê e muda parâmetros do kernel|sysctl [opções] [nome[=valor]]
-a	todos
-w nome=valor	muda agora
-p	aplica o /etc/sysctl.conf
--system	aplica todos os arquivos
> sudo sysctl -w vm.swappiness=10	até desligar
Para valer sempre, grave em /etc/sysctl.d/99-nome.conf.
& lsmod
= lsmod,modprobe,modinfo|8|módulos do kernel|lsmod | modprobe [-r] nome | modinfo nome
-r	descarrega
/etc/modules-load.d	carrega na partida
/etc/modprobe.d	opções e bloqueios
& dmesg
= uname,hostnamectl|1|dados do sistema|uname [-a] [-r] | hostnamectl
-r	versão do kernel
-m	arquitetura
-a	tudo
& timedatectl
= timedatectl|1|relógio e fuso horário|timedatectl [set-timezone FUSO]
list-timezones	nomes aceitos
set-ntp true	sincroniza pela rede
& date
= apt,apt-get|8|instala, atualiza e remove pacotes|apt ação [pacote...]
update	atualiza a lista de pacotes
upgrade	instala as versões novas
install NOME	instala
remove, purge	remove; purge apaga também a configuração
autoremove	tira o que sobrou
search PALAVRA, show NOME	procura e descreve
list --installed, --upgradable	lista
-y	não pergunta
> sudo apt update && sudo apt upgrade	a rotina de atualização
Em scripts, prefira apt-get.
& dpkg, apt-mark
= dpkg|1|consulta e instala pacotes .deb|dpkg opção
-l	pacotes instalados
-L NOME	arquivos de um pacote
-S CAMINHO	de que pacote é este arquivo
-s NOME	situação e versão
-V NOME	confere se os arquivos mudaram
> dpkg -S /usr/bin/ss	descobre o dono do programa
& apt, debsums
= debsums|1|confere os arquivos dos pacotes contra o original|debsums [-c] [-a] [pacote]
-c	mostra só o que mudou
-a	inclui configuração
& dpkg
= aa-status|8|mostra os perfis do AppArmor|sudo aa-status
enforce	bloqueia o que o perfil não permite
complain	só registra
& journalctl
= man|1|abre o manual|man [seção] assunto
-k PALAVRA	procura pelo resumo (igual a apropos)
1	comandos; 5 formatos de arquivo; 8 administração
/texto	busca dentro da página; q sai
> man 5 crontab	o formato, não o comando
Estas páginas são resumos em português. O manual completo está em man7.org e manpages.ubuntu.com.
& apropos, whatis
`;
const NETDISK = `
= ip|8|endereços, interfaces e rotas|ip [-br] [-4|-6] objeto ação
a, addr	endereços de cada interface
link	estado das interfaces; set eth0 up liga
r, route	tabela de rotas; a linha default é o gateway
neigh	vizinhos conhecidos (ARP)
-br	uma linha por interface
> ip -br a	o resumo mais rápido
> ip route get 1.1.1.1	por onde o pacote sai
O que se muda aqui some ao reiniciar: o permanente fica em /etc/netplan.
& ss, ping, netplan
= ss,netstat|8|portas abertas e conexões|ss [opções] [filtro]
-t, -u	TCP e UDP
-l	só quem está escutando
-n	números em vez de nomes
-p	processo dono (os dos outros, só com sudo)
> sudo ss -tulpn	quem escuta em cada porta
0.0.0.0	atende em todas as interfaces; 127.0.0.1 só na própria máquina
& lsof, ip
= ping|8|testa se um endereço responde|ping [-c N] destino
-c N	envia N pacotes e para
-W N	espera N segundos por resposta
Sem resposta não prova que a máquina caiu: muitos firewalls bloqueiam o ping.
& traceroute, ss
= dig,host,nslookup|1|consulta o DNS|dig [@servidor] nome [tipo] [+short]
+short	só a resposta
A, AAAA, MX, TXT, NS, CNAME	tipo do registro
@8.8.8.8	pergunta a outro servidor
> dig +short example.com MX	quem recebe o e-mail do domínio
& resolvectl
= resolvectl|1|estado do DNS da máquina|resolvectl [status | query nome]
status	servidores em uso
query NOME	consulta como a máquina consulta
& dig
= curl|1|faz pedidos HTTP|curl [opções] URL
-I	só os cabeçalhos
-i	cabeçalhos e corpo
-s	sem barra de progresso
-L	segue redirecionamentos
-o ARQUIVO, -O	grava em arquivo; -O usa o nome da URL
-X MÉTODO	GET, POST, PUT, DELETE
-H 'Nome: valor'	acrescenta cabeçalho
-d DADOS	envia no corpo
-k	não confere o certificado: só em teste
-v	mostra a conversa inteira
-w '%{http_code}'	mostra só o código, com -s -o /dev/null
-f	falha com código 22 em erro HTTP
> curl -sI http://localhost | head -n1	o servidor responde?
& wget, nc
= wget|1|baixa arquivos|wget [opções] URL
-O ARQUIVO	nome do arquivo; - é a tela
-q	sem mensagens
-c	continua um download parado
& curl
= nc,netcat|1|abre ou escuta uma porta|nc [opções] host porta
-zv	só testa se a porta abre
-l	escuta
-w N	desiste em N segundos
> nc -zv localhost 5432	o banco está de pé?
& ss, curl
= ssh|1|sessão remota cifrada|ssh [opções] [usuário@]host [comando]
-p PORTA	outra porta
-i CHAVE	outra chave
-v	mostra o que está acontecendo
~/.ssh/config	apelidos, usuário, porta e chave por host
> ssh ana@localhost uptime	roda um comando e volta
A chave privada precisa ser 600 e a pasta .ssh, 700.
& ssh-keygen, ssh-copy-id, scp, sshd_config
= ssh-keygen|1|cria e consulta chaves SSH|ssh-keygen [-t tipo] [-C comentário] [-f arquivo]
-t ed25519	tipo recomendado
-l -f ARQUIVO	mostra a impressão digital
-p -f ARQUIVO	troca a senha da chave
-R HOST	esquece a chave de um servidor em known_hosts
> ssh-keygen -t ed25519 -C ana@notebook	cria o par
Só o arquivo .pub sai da sua máquina.
& ssh-copy-id, ssh
= ssh-copy-id|1|instala a sua chave pública num servidor|ssh-copy-id [-i chave] usuário@host
& ssh-keygen
= sshd_config,sshd|5|configuração do servidor SSH|/etc/ssh/sshd_config
PermitRootLogin no	root não entra direto
PasswordAuthentication no	só chave; teste a chave antes
AllowUsers ana joana	só essas contas
Port 22	porta
> sudo sshd -t && sudo systemctl reload ssh	confere antes de aplicar
Vale a primeira ocorrência, e os arquivos de sshd_config.d são lidos antes.
& ssh, systemctl
= scp,rsync|1|copia arquivos entre máquinas|scp [-r] [-P porta] origem destino | rsync -av origem/ destino/
-r	pastas
-a	no rsync, preserva dono, permissão, data e links
-v	mostra o que copia
-n	no rsync, só simula
--delete	no rsync, apaga no destino o que não existe na origem
> rsync -avn --delete site/ backup/	veja antes o que mudaria
Com barra no fim, o rsync copia o conteúdo; sem barra, copia a pasta.
& ssh, tar
= ufw|8|firewall simples do Ubuntu|ufw ação
status verbose	regras e padrão
allow 22/tcp, allow OpenSSH	libera
deny, reject, limit	bloqueia, recusa, limita tentativas
allow from IP to any port N	libera só um endereço
status numbered, delete N	apaga pela posição
enable, disable	liga e desliga
> sudo ufw allow OpenSSH && sudo ufw enable	libere o SSH antes de ligar
& ss
= netplan|8|configuração permanente da rede no Ubuntu|netplan generate | try | apply
/etc/netplan/*.yaml	arquivos lidos
try	aplica e desfaz se você não confirmar
& ip
= nginx|8|servidor web|nginx [-t] [-T] [-s sinal]
-t	confere a configuração
-T	confere e mostra tudo
-s reload	relê sem derrubar conexões
/etc/nginx/sites-available	sites; o link em sites-enabled liga cada um
> sudo nginx -t && sudo systemctl reload nginx	a rotina de toda mudança
& systemctl, curl
= openssl|1|certificados, chaves e resumos|openssl comando [opções]
req -x509 -newkey rsa:2048 -nodes -keyout k.pem -out c.pem -days 365	certificado de teste
x509 -in c.pem -noout -dates -subject	validade e nome
s_client -connect host:443	vê o certificado de um servidor
rand -hex 16	valor aleatório
& nginx, curl
= lsblk|8|mostra discos e partições em árvore|lsblk [-f] [-o colunas]
-f	sistema de arquivos, etiqueta e UUID
-p	caminho completo
& blkid, df, fdisk
= blkid|8|mostra UUID e tipo de cada dispositivo|sudo blkid [dispositivo]
-s UUID -o value	só o UUID, para o fstab
& lsblk, fstab
= mount,umount|8|liga e desliga um sistema de arquivos numa pasta|mount [-o opções] dispositivo pasta | umount pasta
-a	monta tudo que está no fstab
-o ro, noexec, nosuid, nodev	opções comuns
-o remount,rw	muda sem desmontar
> sudo mount /dev/sdb1 /mnt/dados	vale até reiniciar
"target is busy" quer dizer que alguém está na pasta: veja com lsof.
& fstab, findmnt
= findmnt|8|mostra o que está montado|findmnt [pasta] | findmnt --verify
--verify	confere o /etc/fstab antes de reiniciar
-T CAMINHO	em que sistema de arquivos isto está
& mount, fstab
= fstab|5|o que montar na partida|dispositivo pasta tipo opções dump passo
UUID=...	prefira ao nome sdb1, que pode mudar
defaults	opções padrão
nofail	não trava a partida se faltar
0 2	sem dump; conferir depois da raiz
> UUID=abc /dados ext4 defaults,nofail 0 2	exemplo de linha
Teste com sudo mount -a e findmnt --verify.
& mount, blkid
= fdisk,parted|8|divide um disco em partições|sudo fdisk -l | sudo fdisk /dev/sdb
g	tabela GPT nova
n	partição nova; no tamanho use +5G
t	muda o tipo; lvm, swap
p	mostra como vai ficar
w	grava; q sai sem gravar
& lsblk, mkfs
= mkfs,mkfs.ext4,mkfs.xfs|8|cria um sistema de arquivos|sudo mkfs.ext4 [-L etiqueta] dispositivo
-L NOME	etiqueta
Apaga o que havia: confira o nome com lsblk.
& mount, fsck
= fsck,e2fsck|8|confere e repara um sistema de arquivos|sudo fsck [-f] [-n] dispositivo
-n	só mostra
-f	confere mesmo que pareça limpo
Nunca rode num sistema de arquivos montado.
& mkfs
= resize2fs,xfs_growfs|8|ajusta o tamanho do sistema de arquivos|resize2fs dispositivo | xfs_growfs pasta
O ext4 cresce montado e só diminui desmontado. O XFS só cresce.
& lvextend
= mkswap,swapon,swapoff|8|cria e liga memória de troca|mkswap arquivo; swapon arquivo; swapoff arquivo
--show	no swapon, mostra o que está ligado
-a	liga tudo que está no fstab
> sudo fallocate -l 1G /swapfile && sudo chmod 600 /swapfile	antes do mkswap
& free, fstab
= lvm,pvcreate,vgcreate,lvcreate,pvs,vgs,lvs|8|volumes lógicos|pvcreate disco; vgcreate grupo disco...; lvcreate -L tamanho -n nome grupo
pvs, vgs, lvs	resumo de discos, grupos e volumes
vgextend GRUPO DISCO	acrescenta espaço ao grupo
-l 100%FREE	usa todo o espaço livre
> sudo lvcreate -L 5G -n dados vg0	volume em /dev/vg0/dados
& lvextend
= lvextend,lvreduce,lvresize|8|muda o tamanho de um volume lógico|lvextend [-r] -L +5G /dev/grupo/volume
-r	ajusta o sistema de arquivos junto
-L +5G	acrescenta 5 GiB
-l +100%FREE	usa tudo que sobrou
& lvm, resize2fs
= hier|7|para que serve cada pasta do Linux|man hier
/etc	configuração da máquina
/var	dados que mudam: registros, filas, bancos
/home, /root	pastas pessoais
/usr	programas e bibliotecas
/srv, /opt	dados servidos e programas de fora dos pacotes
/tmp	temporários; some ao reiniciar
/proc, /sys	janela para o kernel, sem arquivo de verdade
/dev	dispositivos
/boot	kernel e carregador
& ls
= signal|7|sinais que um processo pode receber|kill -l
1 HUP	terminal fechou; serviços costumam recarregar
2 INT	Ctrl+C
9 KILL	encerra na hora, não pode ser tratado
15 TERM	pedido educado para terminar
18 CONT, 19 STOP	continua e congela
& kill
`;
const SHELL = `
= bash|1|o interpretador de comandos|bash [opções] [script [args...]]
-n	confere a sintaxe sem rodar
-x	mostra cada comando antes de rodar
-c 'COMANDO'	roda um texto
$?	código de saída do último comando: 0 é sucesso
$1, $@, $#	argumentos do script
> bash -n script.sh	antes de rodar pela primeira vez
Comece scripts com #!/usr/bin/env bash e set -euo pipefail.
& test
= test,[|1|testa condições|[ condição ] | [[ condição ]]
-f, -d, -e	é arquivo, é pasta, existe
-r, -w, -x	dá para ler, escrever, executar
-z, -n	texto vazio, texto com algo
=, !=	compara textos
-eq, -ne, -lt, -le, -gt, -ge	compara números
> if [ -f /etc/nginx/nginx.conf ]; then echo tem; fi	os espaços são obrigatórios
& bash
= sleep,timeout,watch|1|espera, limita o tempo ou repete um comando|sleep N | timeout N comando | watch comando
sleep 0.5	espera meio segundo; aceita m, h e d
timeout 5	encerra se passar de 5 segundos (código 124)
watch -n 2	repete a cada 2 segundos
& date
= which,type,whereis|1|onde está um comando|which nome | type nome
type	interno do bash: diz se é apelido, função, interno ou programa
& bash
= env,printenv,export|1|variáveis de ambiente|env [NOME=valor comando] | export NOME=valor
export	faz a variável chegar aos programas chamados
~/.bashrc	onde gravar para valer sempre
> env | sort	todas
& bash
= history|1|comandos já digitados (interno do bash)|history [N]
!!	repete o último; !45 repete o de número 45
Ctrl+R	busca
-c	limpa
Senha digitada na linha de comando fica gravada aqui.
& bash
= alias|1|apelidos (interno do bash)|alias nome='comando'
unalias NOME	apaga
> alias ll='ls -lah'	grave no ~/.bashrc para valer sempre
& bash
`;

interface Page {
  names: string[];
  section: string;
  brief: string;
  usage: string;
  body: string[];
  see: string[];
}
const pages = new Map<string, Page>();
for (const line of [FILES, TEXT, SYSTEM, NETDISK, SHELL].join("").split("\n")) {
  if (line === "") continue;
  if (line.startsWith("= ")) {
    const [names = "", section = "1", brief = "", ...usage] = line.slice(2).split("|");
    const p: Page = {
      names: names.split(","),
      section,
      brief,
      usage: usage.join("|"),
      body: [],
      see: [],
    };
    for (const n of p.names) pages.set(n, p);
    continue;
  }
  const page = [...pages.values()].at(-1) as Page;
  if (line.startsWith("& ")) page.see = line.slice(2).split(", ");
  else page.body.push(line);
}

/** Largura da página que está sendo montada: num celular ela é menor que as 78 colunas de sempre. */
let columns = 78;
const wrap = (text: string, pad: string, width = columns - 2): string => {
  const out: string[] = [];
  let l = pad;
  for (const w of text.split(" ")) {
    if (l.length + w.length > width && l.trim()) {
      out.push(l.trimEnd());
      l = pad;
    }
    l += `${w} `;
  }
  return out.concat(l.trimEnd()).join("\n");
};
function render(name: string, p: Page): string {
  // No celular o recuo de sempre comeria metade da linha.
  const slim = columns < 56;
  const IN = slim ? "  " : "       ";
  const deep = slim ? 4 : 14;
  const id = `${(name.split(".")[0] as string).toUpperCase()}(${p.section})`;
  const mid = "Resumo em português";
  const side = Math.max(2, Math.floor((columns - id.length * 2 - mid.length) / 2));
  const out = [
    slim ? `${id}  ${mid}` : `${id}${" ".repeat(side)}${mid}${" ".repeat(side)}${id}`,
    "",
    "NOME",
    wrap(`${p.names.map((n) => n.replace(/\.\d$/, "")).join(", ")} - ${p.brief}`, IN),
    "",
    "SINOPSE",
    ...p.usage.split(" | ").map((u) => `${IN}${u}`),
  ];
  const opts = p.body.filter((l) => !l.startsWith("> ") && l.includes("\t"));
  const samples = p.body.filter((l) => l.startsWith("> "));
  const notes = p.body.filter((l) => !l.startsWith("> ") && !l.includes("\t"));
  if (opts.length > 0) {
    out.push("", "OPÇÕES");
    for (const l of opts) {
      const [flag = "", text = ""] = l.split("\t");
      const pad = `${IN}${" ".repeat(deep)}`;
      if (flag.length <= deep - 2)
        out.push(`${IN}${flag.padEnd(deep)}${wrap(text, pad).trimStart()}`);
      else out.push(`${IN}${flag}`, wrap(text, pad));
    }
  }
  if (samples.length > 0) {
    out.push("", "EXEMPLOS");
    for (const l of samples) {
      const [cmd = "", text = ""] = l.slice(2).split("\t");
      out.push(`${IN}${cmd}`, wrap(text, `${IN}${slim ? "  " : "       "}`));
    }
  }
  if (notes.length > 0) out.push("", "ATENÇÃO", ...notes.map((n) => wrap(n, IN)));
  if (p.see.length > 0)
    out.push("", "VEJA TAMBÉM", wrap(p.see.map((s) => s.replace(/\.\d$/, "")).join(", "), IN));
  return out.join("\n");
}

/** [nome, resumo de uma linha, seção], para `apropos`, `whatis` e o Tab. */
export const MANUALS: [string, string, string][] = [...pages]
  .filter(([n]) => !/\.5$/.test(n))
  .map(([n, p]): [string, string, string] => [n, p.brief, p.section])
  .sort(([a], [b]) => (a < b ? -1 : 1));

export function manual(topic: string, section?: string, width = 78): string | undefined {
  const name = section && pages.has(`${topic}.${section}`) ? `${topic}.${section}` : topic;
  const p = pages.get(name);
  columns = Math.min(78, Math.max(30, width));
  return p && render(name, p);
}
