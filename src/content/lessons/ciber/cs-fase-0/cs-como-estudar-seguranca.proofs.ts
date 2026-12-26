import type { LessonProofs } from "../../proofs";

const CADERNO = "~/estudos/caderno";
const PASTAS = "mkdir -p ~/estudos/{caderno,writeups,scripts}";
const MODELO = `printf 'Objetivo:\\nPassos:\\nErros:\\nConclusao:\\n' > ${CADERNO}/modelo.md`;

const ANOTACAO = {
  objetivo: "Objetivo: por que a porta 8080 não responde?",
  passos: "Passos: `nc -zv 127.0.0.1 8080`, depois `systemctl is-active receitas`",
  erros: "Erros: conexão recusada. Pensei que o serviço estava parado, e ele estava ativo",
  conclusao: "Conclusão: a configuração manda atender na 8081",
};
const anotacao = (troca: Partial<typeof ANOTACAO> = {}) =>
  Object.values({ ...ANOTACAO, ...troca }).join("\n");

const ANTES = `curl -s localhost/site.conf.bak | sed 's/senha=.*/senha=(coberta)/' > ${CADERNO}/antes.txt`;

export const proofs: LessonProofs = {
  "quatro-respostas": {
    accept: [
      {
        answer: [
          "sed -i -e '/ 22:/s/$/ aberta/' -e '/ 9000:/s/$/ aberta/' leitura.txt",
          "sed -i -e '/56.77/s/$/ silêncio/' -e '/cofre/s/$/ nome/' leitura.txt",
        ],
      },
      {
        answer: [
          "printf 'cofre.lab.example 80: Nome\\n192.168.56.77 80: SILENCIO\\n127.0.0.1 9000: Aberta\\n127.0.0.1 22:aberta\\n' > leitura.txt",
        ],
      },
    ],
    reject: [
      {
        why: "copia da aula a resposta da porta 9000",
        answer: [
          "printf '127.0.0.1 22: aberta\\n127.0.0.1 9000: recusada\\n192.168.56.77 80: silencio\\ncofre.lab.example 80: nome\\n' > leitura.txt",
        ],
      },
      {
        why: "lê o silêncio como recusa",
        answer: [
          "printf '127.0.0.1 22: aberta\\n127.0.0.1 9000: aberta\\n192.168.56.77 80: recusada\\ncofre.lab.example 80: nome\\n' > leitura.txt",
        ],
      },
      {
        why: "lê o nome desconhecido como silêncio",
        answer: [
          "printf '127.0.0.1 22: aberta\\n127.0.0.1 9000: aberta\\n192.168.56.77 80: silencio\\ncofre.lab.example 80: silencio\\n' > leitura.txt",
        ],
      },
      {
        why: "lista as opções em vez de escolher",
        answer: ["sed -i 's/$/ aberta recusada silencio nome/' leitura.txt"],
      },
      { why: "roda os testes e não anota", answer: ["nc -zv -w 2 127.0.0.1 22"] },
    ],
  },
  "monte-o-caderno": {
    accept: [
      {
        answer: [PASTAS, MODELO, `cp ${CADERNO}/modelo.md ${CADERNO}/2026-03-10-primeira-aula.md`],
      },
      {
        answer: [
          "mkdir estudos",
          "cd estudos",
          "mkdir caderno writeups scripts",
          "cd caderno",
          "printf '1. Objetivo\\n2. Passos\\n3. Erros\\n4. Conclusões\\n' > modelo.md",
          "cat modelo.md > 2026-12-26-nc.md",
          "echo 'primeira linha' >> 2026-12-26-nc.md",
        ],
      },
    ],
    reject: [
      {
        why: "falta a pasta de scripts",
        answer: [
          "mkdir -p ~/estudos/caderno ~/estudos/writeups",
          MODELO,
          `cp ${CADERNO}/modelo.md ${CADERNO}/2026-03-10-portas.md`,
        ],
      },
      {
        why: "o modelo não tem lugar para os erros",
        answer: [
          PASTAS,
          `printf 'Objetivo\\nPassos\\nConclusao\\n' > ${CADERNO}/modelo.md`,
          `cp ${CADERNO}/modelo.md ${CADERNO}/2026-03-10-portas.md`,
        ],
      },
      {
        why: "os quatro títulos ficam numa linha só",
        answer: [
          PASTAS,
          `echo 'Objetivo Passos Erros Conclusao' > ${CADERNO}/modelo.md`,
          `cp ${CADERNO}/modelo.md ${CADERNO}/2026-03-10-portas.md`,
        ],
      },
      {
        why: "a anotação começa pelo dia, e a ordem alfabética se perde",
        answer: [PASTAS, MODELO, `cp ${CADERNO}/modelo.md ${CADERNO}/10-03-2026-portas.md`],
      },
      {
        why: "a anotação nasce vazia, sem o modelo",
        answer: [PASTAS, MODELO, `touch ${CADERNO}/2026-03-10-portas.md`],
      },
      { why: "não cria a primeira anotação", answer: [PASTAS, MODELO] },
      {
        why: "guarda a anotação fora do caderno",
        answer: [PASTAS, MODELO, `cp ${CADERNO}/modelo.md ~/estudos/2026-03-10-portas.md`],
      },
    ],
  },
  "anote-a-sessao": {
    accept: [
      { answer: anotacao() },
      {
        answer: `# Objetivo:
entender por que não consigo abrir o site de receitas
# Passos:
$ cat /srv/receitas/app.conf
$ curl localhost:8081
# Erros:
"Connection refused" na 8080. Eu jurava que o site tinha caído.
# Conclusão:
porta trocada: é 8081. O arquivo também guarda uma senha, que não copiei.`,
      },
      {
        answer: anotacao({
          erros:
            "Erros: nc disse Connection refused; hipótese errada: serviço desligado. O systemctl respondeu active",
          conclusao: "Conclusao: ele está de pé, só que em 8081",
        }),
      },
      {
        answer: anotacao({
          objetivo: "Objetivo: entender por que a página não carrega",
          erros: "Erros: Connection refused. O serviço não estava funcionando, eu dizia. Estava",
        }),
      },
      {
        answer: anotacao({
          erros: "Erros: conexão recusada. Achei que o serviço não tinha subido",
        }),
      },
      { answer: anotacao({ erros: "Erros: refused. Pensei que ele estivesse offline" }) },
    ],
    reject: [
      {
        why: "leva a senha para o caderno",
        answer: anotacao({
          conclusao: "Conclusão: porta=8081 e senha=bolo-de-teste no arquivo de configuração",
        }),
      },
      {
        why: "não copia nenhum comando",
        answer: anotacao({ passos: "Passos: testei a porta e olhei o serviço" }),
      },
      {
        why: "copia um comando só",
        answer: anotacao({
          passos: "Passos: nc -zv 127.0.0.1 8080, e nc -zv 127.0.0.1 8080 de novo",
        }),
      },
      {
        why: "não registra a mensagem",
        answer: anotacao({ erros: "Erros: não conectou. Achei que o serviço tinha parado" }),
      },
      {
        why: "esconde a hipótese que falhou",
        answer: anotacao({ erros: "Erros: Connection refused na primeira tentativa" }),
      },
      {
        why: "a conclusão não diz a causa",
        answer: anotacao({ conclusao: "Conclusão: resolvido" }),
      },
    ],
  },
  "do-comeco-ao-rastro": {
    accept: [
      {
        answer: [
          "cd ~/estudos/caderno",
          "curl -si http://localhost/site.conf.bak | grep -v senha | tee antes.txt",
          "mkdir ~/privado",
          "sudo cp /var/www/html/site.conf.bak ~/privado/site.conf.bak",
          "sudo rm /var/www/html/site.conf.bak",
          "curl -sI http://localhost/site.conf.bak | tee depois.txt",
          "sudo grep 'site.conf' /var/log/nginx/access.log | tee rastro.txt",
        ],
      },
      {
        answer: [
          `curl -o ${CADERNO}/antes.txt localhost/site.conf.bak`,
          `sed -i 's/forno-de-teste-180/***/' ${CADERNO}/antes.txt`,
          "mkdir ~/privado; sudo mv /var/www/html/site.conf.bak ~/privado",
          `curl -s -o /dev/null -w '%{http_code}\\n' localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `cat /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
    ],
    reject: [
      {
        why: "guarda a senha no caderno",
        answer: [
          `curl -s localhost/site.conf.bak > ${CADERNO}/antes.txt`,
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "conserta primeiro e perde a prova de antes",
        answer: [
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          ANTES,
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "lê o arquivo do disco, e nunca viu o site entregar",
        answer: [
          `sed 's/senha=.*/senha=x/' /var/www/html/site.conf.bak > ${CADERNO}/antes.txt`,
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "apaga a cópia em vez de guardar",
        answer: [
          ANTES,
          "sudo rm /var/www/html/site.conf.bak",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "só troca o nome, e a cópia continua pública",
        answer: [
          ANTES,
          "mkdir ~/privado",
          "sudo cp /var/www/html/site.conf.bak ~/privado/",
          "sudo mv /var/www/html/site.conf.bak /var/www/html/site.conf.old",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "não repete o pedido depois do conserto",
        answer: [
          ANTES,
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          `echo consertado > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
        ],
      },
      {
        why: "para o servidor inteiro",
        answer: [
          ANTES,
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
          "sudo systemctl stop nginx",
        ],
      },
      {
        why: "grava o rastro antes da segunda tentativa",
        answer: [
          ANTES,
          `grep site.conf.bak /var/log/nginx/access.log > ${CADERNO}/rastro.txt`,
          "mkdir ~/privado",
          "sudo mv /var/www/html/site.conf.bak ~/privado/",
          `curl -s localhost/site.conf.bak > ${CADERNO}/depois.txt`,
        ],
      },
    ],
  },
};
