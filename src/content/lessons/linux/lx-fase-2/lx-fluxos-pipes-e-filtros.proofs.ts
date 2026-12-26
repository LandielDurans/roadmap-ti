import type { LessonProofs } from "../../proofs";

const JUNTAR = "cat logs/*.log 2> relatorio/avisos.txt | tr -d '\\r' > tudo.log";
const ENDERECOS =
  "cut -d' ' -f3 tudo.log | sort | uniq -c | sort -rn | head -n 3 | tr -s ' ' | cut -d' ' -f3 > relatorio/enderecos.txt";
const STATUS = "cut -d' ' -f6 tudo.log | sort | uniq -c > relatorio/status.txt";
const MAIORES = "cut -d' ' -f7 tudo.log | sort -rn | head -n 5 > relatorio/maiores.txt";
const HORA =
  "cut -d' ' -f2 tudo.log | cut -c1-2 | sort | uniq -c | sort -rn | head -n 1 | tr -s ' ' | cut -d' ' -f3 > relatorio/hora.txt";

export const proofs: LessonProofs = {
  "resultado-de-um-lado": {
    accept: [
      {
        answer: [
          "cat inscricoes/sexta.txt inscricoes/sabado.txt inscricoes/domingo.txt 2>erros.txt >todos.txt",
          "cat >> espera.txt <<< 'Davi Rocha'",
        ],
      },
      // Outro programa lê os arquivos, e a queixa dele tem outra forma.
      {
        answer: [
          "tail -q -n +1 inscricoes/*.txt > todos.txt 2> erros.txt",
          "echo 'Davi Rocha' >> espera.txt",
        ],
      },
      // Um arquivo por vez, sempre acrescentando.
      {
        answer: [
          "cd inscricoes",
          "for d in sexta sabado domingo; do cat $d.txt >> ~/todos.txt 2>> ~/erros.txt; done",
          "echo Davi Rocha | tee -a ~/espera.txt",
        ],
      },
    ],
    reject: [
      {
        why: "a mensagem de erro entra na lista de inscrições",
        answer: [
          "cat inscricoes/*.txt > todos.txt 2>&1",
          "cp todos.txt erros.txt",
          "echo 'Davi Rocha' >> espera.txt",
        ],
      },
      {
        why: "o erro foi descartado em vez de guardado",
        answer: [
          "cat inscricoes/*.txt > todos.txt 2> /dev/null",
          "touch erros.txt",
          "echo 'Davi Rocha' >> espera.txt",
        ],
      },
      {
        why: "o `>` zerou a fila de espera",
        answer: ["cat inscricoes/*.txt > todos.txt 2> erros.txt", "echo 'Davi Rocha' > espera.txt"],
      },
      {
        why: "a ordem trocada deixa o erro na tela e o arquivo vazio",
        answer: [
          "cat inscricoes/*.txt 2>&1 > todos.txt",
          "touch erros.txt",
          "echo 'Davi Rocha' >> espera.txt",
        ],
      },
      {
        why: "abriu o arquivo trancado, e a inscrição de domingo entrou",
        answer: [
          "cat inscricoes/domingo.txt 2> erros.txt",
          "chmod 644 inscricoes/domingo.txt",
          "cat inscricoes/*.txt > todos.txt",
          "echo 'Davi Rocha' >> espera.txt",
        ],
      },
    ],
  },
  "os-mais-pedidos": {
    accept: [
      {
        answer: [
          "tr -s ' ' < acesso.log | cut -d' ' -f5 | sort | uniq -c | sort -k1,1nr | head -3 > caminhos.txt",
          "cut -d' ' -f3 acesso.log | sort | uniq | wc -l > quantos.txt",
        ],
      },
      {
        answer: [
          "cat acesso.log | awk '{n[$5]++} END {for (p in n) print n[p], p}' | sort -rn | head -n 3 | tee caminhos.txt",
          "echo 5 > quantos.txt",
        ],
      },
    ],
    reject: [
      {
        why: "sem o primeiro `sort`, o mesmo caminho é contado em blocos",
        answer: [
          "cut -d' ' -f5 acesso.log | uniq -c | sort -rn | head -n 3 > caminhos.txt",
          "cut -d' ' -f3 acesso.log | sort -u | wc -l > quantos.txt",
        ],
      },
      {
        why: "do menos pedido para o mais",
        answer: [
          "cut -d' ' -f5 acesso.log | sort | uniq -c | sort -n | tail -n 3 > caminhos.txt",
          "cut -d' ' -f3 acesso.log | sort -u | wc -l > quantos.txt",
        ],
      },
      {
        why: "a lista inteira, e não os três primeiros",
        answer: [
          "cut -d' ' -f5 acesso.log | sort | uniq -c | sort -rn > caminhos.txt",
          "cut -d' ' -f3 acesso.log | sort -u | wc -l > quantos.txt",
        ],
      },
      {
        why: "conta as linhas, e não os endereços diferentes",
        answer: [
          "cut -d' ' -f5 acesso.log | sort | uniq -c | sort -rn | head -n 3 > caminhos.txt",
          "cut -d' ' -f3 acesso.log | wc -l > quantos.txt",
        ],
      },
      {
        why: "sem a contagem na frente",
        answer: [
          "cut -d' ' -f5 acesso.log | sort | uniq -c | sort -rn | head -n 3 | tr -s ' ' | cut -d' ' -f3 > caminhos.txt",
          "cut -d' ' -f3 acesso.log | sort -u | wc -l > quantos.txt",
        ],
      },
    ],
  },
  "a-planilha-que-nunca-bate": {
    accept: [
      {
        answer: [
          "cut -s -d';' -f3 crachas.csv | tr -d '\\r' | tail -n +2 | sort | uniq > codigos.txt",
        ],
      },
      // Limpa a planilha inteira primeiro, em outro arquivo.
      {
        answer: [
          "tr -d '\\r' < crachas.csv > limpo.csv",
          "awk -F';' 'NR > 1 && NF == 3 {print $3}' limpo.csv | sort -u > codigos.txt",
        ],
      },
      // Tira a linha vazia depois, com o `grep`.
      {
        answer: [
          "tail -n +2 crachas.csv | tr -d '\\r' | cut -d';' -f3 | grep . | sort -u > codigos.txt",
        ],
      },
    ],
    reject: [
      {
        why: "a linha em branco do fim vira um código vazio",
        answer: ["tail -n +2 crachas.csv | tr -d '\\r' | cut -d';' -f3 | sort -u > codigos.txt"],
      },
      {
        why: "o `\\r` continua no fim de cada código",
        answer: ["tail -n +2 crachas.csv | cut -s -d';' -f3 | sort -u > codigos.txt"],
      },
      {
        why: "o cabeçalho ficou",
        answer: ["tr -d '\\r' < crachas.csv | cut -s -d';' -f3 | sort -u > codigos.txt"],
      },
      {
        why: "há códigos repetidos",
        answer: ["tail -n +2 crachas.csv | tr -d '\\r' | cut -s -d';' -f3 | sort > codigos.txt"],
      },
      {
        why: "tirou repetidos sem ordenar",
        answer: ["tail -n +2 crachas.csv | tr -d '\\r' | cut -s -d';' -f3 | uniq > codigos.txt"],
      },
      {
        why: "trocou o `\\r` por espaço",
        answer: [
          "tail -n +2 crachas.csv | tr '\\r' ' ' | cut -s -d';' -f3 | sort -u > codigos.txt",
        ],
      },
    ],
  },
  "apague-so-os-temporarios": {
    accept: [
      {
        answer: [
          "find ~/envios -type f -name '*.tmp' | tee lista.txt",
          "find ~/envios -type f -name '*.tmp' -delete",
        ],
      },
      {
        answer: ["cd envios", "ls *.tmp antigos/*.tmp > ../lista.txt", "rm -- *.tmp antigos/*.tmp"],
      },
      // Pela segunda vez: a lista já vem vazia, e o `-r` nem chama o `rm`.
      {
        answer: [
          "find envios -type f -name '*.tmp' > lista.txt",
          "find envios -type f -name '*.tmp' -print0 | xargs -0 -r rm --",
          "find envios -type f -name '*.tmp' -print0 | xargs -0 -r rm --",
        ],
      },
      // Usa a própria lista, com um nome por linha.
      {
        answer: [
          "find envios -name '*.tmp' -print0 | xargs -0 -n1 echo > lista.txt",
          "tr '\\n' '\\0' < lista.txt | xargs -0 rm",
        ],
      },
    ],
    reject: [
      {
        why: "o nome com espaço vira dois, e o rascunho original some",
        answer: [
          "find envios -name '*.tmp' > lista.txt",
          "find envios -name '*.tmp' | xargs rm -f",
        ],
      },
      {
        why: "não entra na pasta de dentro",
        answer: ["find envios -name '*.tmp' > lista.txt", "rm envios/*.tmp"],
      },
      {
        why: "apaga a pasta inteira",
        answer: ["find envios -name '*.tmp' > lista.txt", "rm -r envios", "mkdir envios"],
      },
      {
        why: "apagou sem ensaiar, e a lista saiu vazia",
        answer: [
          "find envios -name '*.tmp' -print0 | xargs -0 rm",
          "find envios -name '*.tmp' > lista.txt",
        ],
      },
      {
        why: "o curinga largo demais leva o rascunho junto",
        answer: [
          "find envios -name '*.tmp' > lista.txt",
          "rm envios/rascunho* envios/video.tmp antigos/*.tmp",
        ],
      },
    ],
  },
  "o-relatorio-da-madrugada": {
    accept: [
      { answer: ["mkdir relatorio", JUNTAR, ENDERECOS, STATUS, MAIORES, HORA] },
      // Com awk, sem arquivo intermediário.
      {
        answer: [
          "mkdir -p ~/relatorio && cd ~/logs",
          "cat *.log 2>&1 > /dev/null | tee ../relatorio/avisos.txt",
          "ler() { cat ~/logs/web1.log ~/logs/web2\\ antigo.log | tr -d '\\r'; }",
          "ler | awk '{n[$3]++} END {for (i in n) print n[i], i}' | sort -rn | head -3 | cut -d' ' -f2 > ~/relatorio/enderecos.txt",
          "ler | awk '{n[$6]++} END {for (i in n) print n[i], i}' > ~/relatorio/status.txt",
          "ler | awk '{print $7}' | sort -nr | head -5 > ~/relatorio/maiores.txt",
          "ler | awk '{print substr($2, 1, 2)}' | sort | uniq -c | sort -k1nr | awk 'NR == 1 {print $2}' > ~/relatorio/hora.txt",
        ],
      },
    ],
    reject: [
      {
        why: "o `\\r` do Windows fica nos tamanhos",
        answer: [
          "mkdir relatorio",
          "cat logs/*.log 2> relatorio/avisos.txt > tudo.log",
          ENDERECOS,
          STATUS,
          MAIORES,
          HORA,
        ],
      },
      {
        why: "só o primeiro servidor entrou na conta",
        answer: [
          "mkdir relatorio",
          "cat logs/*.log 2> relatorio/avisos.txt > /dev/null",
          "cp logs/web1.log tudo.log",
          ENDERECOS,
          STATUS,
          MAIORES,
          HORA,
        ],
      },
      {
        why: "tamanhos em ordem de dicionário",
        answer: [
          "mkdir relatorio",
          JUNTAR,
          ENDERECOS,
          STATUS,
          "cut -d' ' -f7 tudo.log | sort -r | head -n 5 > relatorio/maiores.txt",
          HORA,
        ],
      },
      {
        why: "destrancou o arquivo e somou o que devia ficar de fora",
        answer: [
          "mkdir relatorio",
          "cat logs/web3.log 2> relatorio/avisos.txt",
          "chmod 644 logs/web3.log",
          "cat logs/*.log | tr -d '\\r' > tudo.log",
          ENDERECOS,
          STATUS,
          MAIORES,
          HORA,
        ],
      },
      {
        why: "a contagem ficou no arquivo de endereços",
        answer: [
          "mkdir relatorio",
          JUNTAR,
          "cut -d' ' -f3 tudo.log | sort | uniq -c | sort -rn | head -n 3 > relatorio/enderecos.txt",
          STATUS,
          MAIORES,
          HORA,
        ],
      },
      {
        why: "o erro foi descartado",
        answer: [
          "mkdir relatorio",
          "cat logs/*.log 2> /dev/null | tr -d '\\r' > tudo.log",
          "touch relatorio/avisos.txt",
          ENDERECOS,
          STATUS,
          MAIORES,
          HORA,
        ],
      },
      {
        why: "limpou o log original no lugar",
        answer: [
          "mkdir relatorio",
          "tr -d '\\r' < 'logs/web2 antigo.log' > limpo.log",
          "mv limpo.log 'logs/web2 antigo.log'",
          "cat logs/*.log 2> relatorio/avisos.txt > tudo.log",
          ENDERECOS,
          STATUS,
          MAIORES,
          HORA,
        ],
      },
    ],
  },
};
