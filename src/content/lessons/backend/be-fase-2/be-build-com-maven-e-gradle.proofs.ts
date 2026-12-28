import type { LessonProofs } from "../../proofs";

const WRAPPER = ".mvn/wrapper/maven-wrapper.properties";

export const proofs: LessonProofs = {
  "cada-uma-no-seu-escopo": {
    accept: [{ answer: [" runtime ", "provided", "test"] }],
    reject: [
      { why: "driver em compile", answer: ["compile", "provided", "test"] },
      { why: "leva a API do servidor junto", answer: ["runtime", "compile", "test"] },
      { why: "troca runtime por provided", answer: ["provided", "runtime", "test"] },
    ],
  },
  "quantas-vao-junto": {
    accept: [{ answer: "6" }, { answer: "6 bibliotecas" }],
    reject: [
      { why: "conta só as declaradas", answer: "3" },
      { why: "conta a que o servidor já traz", answer: "7" },
      { why: "esquece as de runtime", answer: "4" },
      { why: "conta todas", answer: "11" },
    ],
  },
  "quem-ganha-o-conflito": {
    accept: [
      {
        answer: `import java.util.*;

static String doMaven(List<Achado> achados) {
    return achados.stream().min(Comparator.comparingInt(Achado::nivel)).get().versao();
}

static String doGradle(List<Achado> achados) {
    return achados.stream().map(Achado::versao).max(Comparator.comparingLong(v -> {
        String[] p = v.split("[.]");
        return Long.parseLong(p[0]) * 1_000_000_000L + Long.parseLong(p[1]) * 100_000 + Long.parseLong(p[2]);
    })).get();
}
`,
      },
    ],
    reject: [
      {
        why: "no empate o Maven fica com o último",
        swap: [["a.nivel() < escolhido.nivel()", "a.nivel() <= escolhido.nivel()"]],
      },
      {
        why: "o Maven fica com o primeiro, sem olhar o nível",
        swap: [["if (a.nivel() < escolhido.nivel()) escolhido = a;", ""]],
      },
      {
        why: "fica com o mais distante da raiz",
        swap: [["a.nivel() < escolhido.nivel()", "a.nivel() > escolhido.nivel()"]],
      },
      {
        why: "compara as versões como texto",
        swap: [["compara(a.versao(), melhor) > 0", "a.versao().compareTo(melhor) > 0"]],
      },
      {
        why: "junta os números e compara 1104 com 200",
        swap: [
          [
            "compara(a.versao(), melhor) > 0",
            'Integer.parseInt(a.versao().replace(".", "")) > Integer.parseInt(melhor.replace(".", ""))',
          ],
        ],
      },
      {
        why: "olha só o último número",
        swap: [["for (int i = 0; i < 3; i++)", "for (int i = 2; i < 3; i++)"]],
      },
    ],
  },
  "alinhe-pelo-bom": {
    accept: [{ answer: ["dependencyManagement", "pom", "import"] }],
    reject: [
      { why: "tipo jar não é BOM", answer: ["dependencyManagement", "jar", "import"] },
      {
        why: "escopo comum não importa a lista",
        answer: ["dependencyManagement", "pom", "compile"],
      },
    ],
  },
  "o-clone-limpo": {
    accept: [
      {
        answer: [
          "chmod 755 mvnw",
          `cp ${WRAPPER} /tmp/copia`,
          `sed -i 's#/3.9.9/apache-maven-3.9.9-#/3.10.2/apache-maven-3.10.2-#' ${WRAPPER}`,
          "sed -i 's/^\\.mvn/# .mvn/' .gitignore",
        ],
      },
      {
        answer: [
          "chmod +x /home/ana/pedidos/mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "echo '!.mvn/' >> .gitignore",
        ],
      },
      {
        // esconde só um arquivo que muda a cada máquina
        answer: [
          "chmod +x mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "sed -i 's#^\\.mvn/#.mvn/timing.properties#' .gitignore",
        ],
      },
      {
        answer: [
          "chmod 700 mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "grep -v mvn .gitignore > /tmp/novo",
          "cat /tmp/novo > .gitignore",
        ],
      },
    ],
    reject: [
      {
        why: "esconde o conteúdo da pasta em vez da pasta",
        answer: [
          "chmod +x mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "sed -i 's#^\\.mvn/#.mvn/*#' .gitignore",
        ],
      },
      {
        why: "reabre só o wrapper, e o Git não entra em pasta ignorada",
        answer: [
          "chmod +x mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "echo '!.mvn/wrapper/' >> .gitignore",
        ],
      },
      {
        why: "libera a escrita para todo mundo",
        answer: [
          "chmod 777 mvnw",
          `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`,
          "sed -i '/mvn/d' .gitignore",
        ],
      },
      {
        why: "troca só a primeira versão do endereço",
        answer: [
          "chmod +x mvnw",
          `sed -i 's/3.9.9/3.10.2/' ${WRAPPER}`,
          "sed -i '/mvn/d' .gitignore",
        ],
      },
      {
        why: "apaga o .gitignore inteiro, e target vai para o Git",
        answer: ["chmod +x mvnw", `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`, "rm .gitignore"],
      },
      {
        why: "contorna com bash e não conserta a permissão",
        answer: ["bash mvnw", `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`, "sed -i '/mvn/d' .gitignore"],
      },
      {
        why: "a pasta .mvn continua escondida",
        answer: ["chmod +x mvnw", `sed -i 's/3.9.9/3.10.2/g' ${WRAPPER}`],
      },
      {
        why: "muda o README em vez do wrapper",
        answer: [
          "chmod +x mvnw",
          "sed -i 's/3.10.2/3.9.9/' README.md",
          "sed -i '/mvn/d' .gitignore",
        ],
      },
    ],
  },
  "o-pom-em-revisao": {
    accept: [{ answer: ["49", "39", "32", "27"] }],
    reject: [
      { why: "não vê o intervalo de versões", answer: ["27", "39", "49"] },
      { why: "acusa a versão do BOM, que está certa", answer: ["16", "27", "32", "39", "49"] },
      { why: "acusa o Failsafe, que está certo", answer: ["27", "32", "39", "49", "58"] },
    ],
  },
};
