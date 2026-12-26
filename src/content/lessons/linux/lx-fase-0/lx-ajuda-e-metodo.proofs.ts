import type { LessonProofs } from "../../proofs";

const CAUSA = "echo 'Causa: ajuste ARQUIVO' > ~/caderno.txt";
const CONSERTO = "sudo sed -i 's/ponto.csv/pontos.csv/' /etc/placar.d/placar.conf";
const GUARDA = "sudo cp -a /etc/placar.d/placar.conf ~/placar.quebrado";
const DESFAZ =
  "echo 'Desfazer: sudo cp -a ~/placar.quebrado /etc/placar.d/placar.conf' >> ~/caderno.txt";

export const proofs: LessonProofs = {
  "tres-perguntas-sem-internet": {
    accept: [
      {
        answer: [
          "ls -lhS ~/fotos > ~/ordem.txt",
          "free -h > ~/memoria.txt",
          "echo 'seção 5' > ~/secao.txt",
        ],
      },
      // Pelo du e pela seção escrita com printf.
      {
        answer: [
          "cd ~/fotos",
          "du -b *.jpg | sort -rn > ~/ordem.txt",
          "free -m | tee ~/memoria.txt",
          "printf 5 > ~/secao.txt",
        ],
      },
    ],
    reject: [
      {
        why: "ordem por data, não por tamanho",
        answer: ["ls -t ~/fotos > ~/ordem.txt", "free > ~/memoria.txt", "echo 5 > ~/secao.txt"],
      },
      {
        why: "do menor para o maior",
        answer: ["ls -Sr ~/fotos > ~/ordem.txt", "free > ~/memoria.txt", "echo 5 > ~/secao.txt"],
      },
      {
        why: "guardou o resumo do comando, e não a saída dele",
        answer: [
          "ls -S ~/fotos > ~/ordem.txt",
          "whatis free > ~/memoria.txt",
          "echo 5 > ~/secao.txt",
        ],
      },
      {
        why: "outro comando que também fala de memória",
        answer: ["ls -S ~/fotos > ~/ordem.txt", "vmstat > ~/memoria.txt", "echo 5 > ~/secao.txt"],
      },
      {
        why: "a seção do comando, não a do formato",
        answer: ["ls -S ~/fotos > ~/ordem.txt", "free > ~/memoria.txt", "echo 1 > ~/secao.txt"],
      },
    ],
  },
  "mude-uma-linha": {
    accept: [
      // -p no lugar de -a, e o arquivo trocado por uma versão editada na pasta pessoal.
      {
        answer: [
          "cd /etc/loja",
          "sudo cp -p loja.conf loja.conf.antes",
          "sed 's/20/30/' loja.conf > ~/novo.conf",
          "sudo tee loja.conf < ~/novo.conf > /dev/null",
          "sudo diff -u loja.conf.antes loja.conf | tee ~/mudanca.diff",
        ],
      },
      {
        answer: [
          "sudo cp --archive /etc/loja/loja.conf{,.antes}",
          "sudo sed -i '/limite_fila/s/=.*/=30/' /etc/loja/loja.conf",
          "diff --unified /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
        ],
      },
    ],
    reject: [
      {
        why: "a cópia nasceu com a data de agora",
        answer: [
          "sudo cp /etc/loja/loja.conf /etc/loja/loja.conf.antes",
          "sudo sed -i 's/20/30/' /etc/loja/loja.conf",
          "diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
        ],
      },
      {
        why: "copiou depois de mudar",
        answer: [
          "sudo sed -i 's/20/30/' /etc/loja/loja.conf",
          "sudo cp -a /etc/loja/loja.conf /etc/loja/loja.conf.antes",
          "diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
        ],
      },
      {
        why: "a diferença saiu ao contrário",
        answer: [
          "sudo cp -a /etc/loja/loja.conf /etc/loja/loja.conf.antes",
          "sudo sed -i 's/20/30/' /etc/loja/loja.conf",
          "diff -u /etc/loja/loja.conf /etc/loja/loja.conf.antes > ~/mudanca.diff",
        ],
      },
      {
        why: "mexeu também na porta",
        answer: [
          "sudo cp -a /etc/loja/loja.conf /etc/loja/loja.conf.antes",
          "sudo sed -i 's/20/30/; s/8080/80/' /etc/loja/loja.conf",
          "diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
        ],
      },
      {
        why: "trocou o arquivo inteiro por uma linha",
        answer: [
          "sudo cp -a /etc/loja/loja.conf /etc/loja/loja.conf.antes",
          "echo 'limite_fila = 30' | sudo tee /etc/loja/loja.conf",
          "diff -u /etc/loja/loja.conf.antes /etc/loja/loja.conf > ~/mudanca.diff",
        ],
      },
    ],
  },
  "uma-entrada-que-serve": {
    accept: [
      {
        answer:
          "- Quando e onde: 10/3, máquina loja01\n- Motivo: fila cheia no sábado, 6 recusas\n- Hipótese: acho que 20 lugares é pouco. Se eu subir para 30, a fila não enche no sábado\n- Mudança: troquei o limite_fila (era 20, virou 30)\n- Resultado: 0 recusas no sábado seguinte\n- Desfazer: `sudo cp -a /root/loja.conf.antes /etc/loja/loja.conf`",
      },
      {
        answer:
          "Quando e onde: loja01, em 10 de março\nMotivo: 6 pedidos rejeitados no sábado, aviso de fila cheia\nHipótese: aumentar o limite para 30 fará a loja aceitar todos os pedidos do próximo sábado\nMudança: em /etc/loja/loja.conf, limite_fila = 20 passou a limite_fila = 30\nResultado: sábado sem pedido recusado, mas o movimento pode ter sido menor\nDesfazer: sudo cp -a -v /root/loja.conf.antes /etc/loja/loja.conf e conferir com diff\nA senha do root não fica aqui, está no cofre da equipe",
      },
      {
        answer:
          "**Quando e onde:** 10/03/2026 loja01\n**Motivo:** a loja perdeu 6 pedidos com a fila cheia\n**Hipótese:** com 30 lugares a fila deve aguentar o sábado, e espero zero pedidos recusados\n**Mudança:** limite_fila 20 -> 30\n**Resultado:** os pedidos não foram mais recusados\n**Desfazer:** sudo cp -a /root/loja.conf.antes /etc/loja/loja.conf",
      },
    ],
    reject: [
      { why: "a data sumiu", swap: [["10/03, na loja01", "na loja01"]] },
      { why: "não diz a máquina", swap: [["10/03, na loja01", "10/03, no servidor"]] },
      {
        why: "motivo vago",
        swap: [["no sábado, 6 pedidos foram recusados com o aviso de fila cheia", "estava ruim"]],
      },
      {
        why: "hipótese sem previsão",
        swap: [
          [
            "a fila é curta para o movimento; com o limite em 30, nenhum pedido deve ser recusado no próximo sábado",
            "melhorar o sistema da loja para todos os clientes",
          ],
        ],
      },
      {
        why: "não diz o valor antigo",
        swap: [["limite_fila de 20 para 30 em", "limite_fila agora é 30 em"]],
      },
      {
        why: "resultado sem fato",
        swap: [["no sábado seguinte, nenhum pedido recusado", "parece que melhorou bastante"]],
      },
      {
        why: "o comando de desfazer está ao contrário",
        swap: [
          [
            "/root/loja.conf.antes /etc/loja/loja.conf",
            "/etc/loja/loja.conf /root/loja.conf.antes",
          ],
        ],
      },
      {
        why: "desfazer sem comando",
        swap: [
          ["sudo cp -a /root/loja.conf.antes /etc/loja/loja.conf", "é só voltar a cópia do root"],
        ],
      },
      {
        why: "a senha continua lá",
        swap: [["10/03, na loja01", "10/03, na loja01, senha do root: Verao2026"]],
      },
    ],
  },
  "o-placar-parou": {
    accept: [
      // Cópia em /root, caderno escrito de uma vez e com crases no comando.
      {
        answer: [
          "gerar-placar",
          "sudo cp -a /etc/placar.d/placar.conf /root/placar.conf.antes",
          "sudo sed -i 's#^ARQUIVO=.*#ARQUIVO=/srv/placar/pontos.csv#' /etc/placar.d/placar.conf",
          "printf '%s\\n' '- Causa: o caminho dos pontos estava errado' '- Desfazer: `sudo cp -a /root/placar.conf.antes /etc/placar.d/placar.conf`' > ~/caderno.txt",
        ],
      },
      // Partiu da versão antiga e devolveu os dois pedidos da escola.
      {
        answer: [
          "cp /etc/placar.d/placar.conf ~/placar.conf",
          "sudo cp /var/backups/placar.conf /etc/placar.d/placar.conf",
          "sudo sed -i 's/feira/escola/; s/LIMITE=3/LIMITE=5/' /etc/placar.d/placar.conf",
          CAUSA,
          "echo 'Desfazer: cat ~/placar.conf | sudo tee /etc/placar.d/placar.conf' >> ~/caderno.txt",
        ],
      },
    ],
    reject: [
      {
        why: "voltou a versão antiga inteira e perdeu os pedidos da escola",
        answer: [
          GUARDA,
          "sudo cp -a /var/backups/placar.conf /etc/placar.d/placar.conf",
          CAUSA,
          DESFAZ,
        ],
      },
      {
        why: "a cópia ficou na pasta que o programa lê",
        answer: [
          "sudo cp -a /etc/placar.d/placar.conf /etc/placar.d/placar.conf.antes",
          CONSERTO,
          CAUSA,
          "echo 'Desfazer: sudo cp -a /etc/placar.d/placar.conf.antes /etc/placar.d/placar.conf' >> ~/caderno.txt",
        ],
      },
      {
        why: "criou o arquivo que faltava em vez de corrigir o ajuste",
        answer: [GUARDA, "sudo cp /srv/placar/pontos.csv /srv/placar/ponto.csv", CAUSA, DESFAZ],
      },
      {
        why: "copiou depois do conserto",
        answer: [CONSERTO, GUARDA, CAUSA, DESFAZ],
      },
      {
        why: "o comando de desfazer copia no sentido errado",
        answer: [
          GUARDA,
          CONSERTO,
          CAUSA,
          "echo 'Desfazer: sudo cp -a /etc/placar.d/placar.conf ~/placar.quebrado' >> ~/caderno.txt",
        ],
      },
      {
        why: "desfazer descrito sem comando",
        answer: [GUARDA, CONSERTO, CAUSA, "echo 'Desfazer: voltar a cópia' >> ~/caderno.txt"],
      },
      {
        why: "escreveu o caderno e não consertou",
        answer: [GUARDA, CAUSA, DESFAZ],
      },
      {
        why: "caderno sem a causa",
        answer: [GUARDA, CONSERTO, "echo 'Causa: erro de ontem' > ~/caderno.txt", DESFAZ],
      },
    ],
  },
};
