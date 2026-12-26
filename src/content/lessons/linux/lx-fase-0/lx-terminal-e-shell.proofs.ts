import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "nomes-que-atrapalham": {
    accept: [
      // Barra invertida, aspas duplas e ./ no lugar de aspas simples e --.
      {
        answer: [
          "cd ~/caixa",
          "mv nota\\ fiscal.txt nota-fiscal.txt",
          "mv ./-rascunho.txt rascunho.txt",
          "mv custo\\$20.txt custo-20.txt",
        ],
      },
      // Sem entrar na pasta, copiando e apagando.
      {
        answer: [
          'cp "caixa/nota fiscal.txt" caixa/nota-fiscal.txt',
          'rm "caixa/nota fiscal.txt"',
          "mv caixa/-rascunho.txt caixa/rascunho.txt",
          'mv "caixa/custo\\$20.txt" caixa/custo-20.txt',
        ],
      },
    ],
    reject: [
      {
        why: "nenhum nome protegido",
        answer: [
          "cd ~/caixa",
          "mv nota fiscal.txt nota-fiscal.txt",
          "mv -rascunho.txt rascunho.txt",
          "mv custo$20.txt custo-20.txt",
        ],
      },
      {
        why: "arquivos novos e vazios com os nomes certos",
        answer: [
          "cd ~/caixa",
          "touch nota-fiscal.txt rascunho.txt custo-20.txt",
          "rm ./*' '* ./-*",
        ],
      },
      {
        why: "copiou e deixou os nomes ruins",
        answer: [
          "cd ~/caixa",
          "cp 'nota fiscal.txt' nota-fiscal.txt",
          "cp -- -rascunho.txt rascunho.txt",
          "cp 'custo$20.txt' custo-20.txt",
        ],
      },
    ],
  },
  "o-relogio-parado": {
    accept: [
      // Tirou da frente guardando em outra pasta.
      {
        answer: [
          "type -a date > ~/tudo.txt",
          "which date > ~/impostor.txt",
          "sudo mv /usr/local/bin/date /root/date.falso",
        ],
      },
      {
        answer: [
          "type date > ~/impostor.txt",
          "sudo mv /usr/local/bin/date /usr/local/bin/date.desligado",
        ],
      },
    ],
    reject: [
      {
        why: "apagou o verdadeiro",
        answer: ["echo /usr/bin/date > ~/impostor.txt", "sudo rm /usr/bin/date"],
      },
      {
        why: "o apelido só conserta a própria sessão",
        answer: ["echo /usr/local/bin/date > ~/impostor.txt", "alias date=/usr/bin/date"],
      },
      {
        why: "mudou o PATH só na própria sessão",
        answer: ["echo /usr/local/bin/date > ~/impostor.txt", "export PATH=/usr/bin:/bin", "date"],
      },
      {
        why: "guardou a lista inteira, sem dizer qual é o falso",
        answer: ["type -a date > ~/impostor.txt", "sudo rm /usr/local/bin/date"],
      },
      {
        why: "sem sudo, o falso continua lá",
        answer: ["echo /usr/local/bin/date > ~/impostor.txt", "rm -f /usr/local/bin/date"],
      },
    ],
  },
  "a-pasta-do-plantao": {
    accept: [
      {
        answer: [
          "rm ./plantao/-rf",
          'mv "plantao/relatorio antigo.txt" "$HOME/arquivo morto/"',
          "mv plantao/custo\\$HOME.txt plantao/custo.txt",
          "plantao/enviar.sh",
        ],
      },
      {
        answer: [
          "cd plantao",
          "unlink ./-rf",
          "cp -a relatorio\\ antigo.txt ../arquivo\\ morto/ && rm relatorio\\ antigo.txt",
          "cat 'custo$HOME.txt' > custo.txt && rm 'custo$HOME.txt'",
          "bash enviar.sh",
        ],
      },
    ],
    reject: [
      {
        why: "rm -rf não apaga o arquivo -rf",
        answer: [
          "cd ~/plantao",
          "rm -rf",
          "mv 'relatorio antigo.txt' ~/'arquivo morto'",
          "mv 'custo$HOME.txt' custo.txt",
          "./enviar.sh",
        ],
      },
      {
        why: "o asterisco levou a pasta toda",
        answer: ["cd ~/plantao", "rm *", "rm -- -rf"],
      },
      {
        why: "mover sem aspas leva o relatório de hoje junto",
        answer: [
          "cd ~/plantao",
          "rm -- -rf",
          "mv relatorio antigo.txt ~/'arquivo morto'",
          "mv 'custo$HOME.txt' custo.txt",
          "./enviar.sh",
        ],
      },
      {
        why: "apagou o antigo em vez de guardar",
        answer: [
          "cd ~/plantao",
          "rm -- -rf",
          "rm 'relatorio antigo.txt'",
          "mv 'custo$HOME.txt' custo.txt",
          "./enviar.sh",
        ],
      },
      {
        why: "custo.txt inventado, com o original no lugar",
        answer: [
          "cd ~/plantao",
          "rm -- -rf",
          "mv 'relatorio antigo.txt' ~/'arquivo morto'",
          "echo ok > custo.txt",
          "./enviar.sh",
        ],
      },
      {
        why: "chamou o programa sem o caminho",
        answer: [
          "cd ~/plantao",
          "rm -- -rf",
          "mv 'relatorio antigo.txt' ~/'arquivo morto'",
          "mv 'custo$HOME.txt' custo.txt",
          "enviar.sh",
        ],
      },
      {
        why: "escreveu o recibo à mão, sem rodar o programa",
        answer: [
          "cd ~/plantao",
          "rm -- -rf",
          "mv 'relatorio antigo.txt' ~/'arquivo morto'",
          "mv 'custo$HOME.txt' custo.txt",
          "echo 'enviado: relatorio e custo.txt' > recibo.txt",
        ],
      },
      {
        why: "o arquivo -rf só mudou de pasta",
        answer: [
          "cd ~/plantao",
          "mv -- -rf ..",
          "mv 'relatorio antigo.txt' ~/'arquivo morto'",
          "mv 'custo$HOME.txt' custo.txt",
          "./enviar.sh",
        ],
      },
    ],
  },
};
