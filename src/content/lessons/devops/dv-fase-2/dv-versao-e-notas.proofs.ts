import type { LessonProofs } from "../../proofs";

const COMPRA =
  "Para quem compra\n\nQuem tem menos de 18 anos agora informa o número da identidade ao comprar.\nNomes como D'Ávila voltaram a ser aceitos.\n\n";
const OPERA =
  "Para quem opera\n\nPrimeiro suba o embarque para a 1.8.0. Depois ponha PRAZO_RESERVA=15 no arquivo de configuração, senão o serviço não sobe, e publique a 2.0.0. Confira em /versao. Se der errado, volte para a 1.9.4 sem mexer na configuração.\n";

export const proofs: LessonProofs = {
  "o-dia-da-retirada": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "acusa o campo novo, que não quebra ninguém", answer: ["1"] },
      { why: "acusa o registro, que só conta a verdade", answer: ["5"] },
    ],
  },
  "etiquetar-a-151": {
    accept: [{ answer: ["-a", "v1.5.1", "describe", "-V"] }],
    reject: [
      { why: "etiqueta leve", answer: ["-l", "v1.5.1", "describe", "-V"] },
      { why: "envia os commits, e não a etiqueta", answer: ["-a", "main", "describe", "-V"] },
      { why: "ordena como texto", answer: ["-a", "v1.5.1", "describe", "-r"] },
    ],
  },
  "que-peso-tem-a-mensagem": {
    accept: [
      {
        answer: `import re
def nivel(mensagem):
    titulo, _, corpo = mensagem.partition("\\n")
    m = re.match(r"(\\w+)(\\([^)]*\\))?(!?): ", titulo)
    if m is None:
        return 0
    if m[3] or re.search(r"^BREAKING CHANGE: ", corpo, re.M):
        return 3
    return {"feat": 2, "fix": 1}.get(m[1], 0)`,
      },
    ],
    reject: [
      { why: "compara só o começo", swap: [['tipo == "fix"', 'tipo.startswith("fix")']] },
      { why: "`feature` vira novidade", swap: [['tipo == "feat"', 'tipo.startswith("feat")']] },
      { why: "lê só o título", swap: [["for linha in linhas[1:]:", "for linha in []:"]] },
      {
        why: "procura a quebra em qualquer lugar",
        swap: [
          ['if tipo.endswith("!"):', 'if tipo.endswith("!") or "BREAKING CHANGE" in mensagem:'],
        ],
      },
      { why: "qualquer exclamação é quebra", swap: [['tipo.endswith("!")', '"!" in titulo']] },
      { why: "não tira os parênteses", swap: [['tipo.split("(")[0]', "tipo"]] },
      {
        why: "não exige o padrão",
        swap: [
          ['if ": " not in titulo:', 'if titulo == "":'],
          ['titulo.split(": ")[0]', 'titulo.split(":")[0].split(" ")[0]'],
        ],
      },
      {
        why: "quebra só vale para feat",
        swap: [['if tipo.endswith("!"):', 'if tipo.startswith("feat") and tipo.endswith("!"):']],
      },
    ],
  },
  "proximo-numero": {
    accept: [
      {
        answer: `def proxima(atual, mensagens):
    n = max(map(nivel, mensagens), default=0)
    if n == 0:
        return atual
    partes = list(map(int, atual.split(".")))
    i = 3 - n
    partes[i] += 1
    partes[i + 1:] = [0] * (2 - i)
    return ".".join(map(str, partes))`,
      },
    ],
    reject: [
      { why: "a última mensagem manda", swap: [["if nivel(m) > maior:", "if True:"]] },
      { why: "não zera os da direita", swap: [['f"{a}.{b + 1}.0"', 'f"{a}.{b + 1}.{c}"']] },
      { why: "sobe um para cada mensagem", swap: [["{c + 1}", "{c + len(mensagens)}"]] },
      {
        why: "faz vai um no nove",
        swap: [
          [
            "    if maior == 3:",
            '    if maior == 1 and c == 9:\n        return f"{a}.{b + 1}.0"\n    if maior == 3:',
          ],
        ],
      },
      {
        why: "sempre publica alguma coisa",
        swap: [
          [
            '    if maior == 1:\n        return f"{a}.{b}.{c + 1}"\n    return atual',
            '    return f"{a}.{b}.{c + 1}"',
          ],
        ],
      },
      { why: "resposta decorada", answer: 'def proxima(a, m): return "1.10.0"' },
    ],
  },
  "duas-notas-da-200": {
    accept: [
      { answer: COMPRA + OPERA },
      { answer: `${OPERA}\n${COMPRA}` },
      {
        answer: `${COMPRA + OPERA}\nPrimeiro atualize o bilhete.conf, que a versão antiga ignora a linha nova.`,
      },
      {
        answer:
          COMPRA +
          OPERA.replace("volte para a 1.9.4 sem mexer na", "instale de novo a 1.9.4 e mantenha a"),
      },
      {
        answer:
          "PARA QUEM COMPRA\n- Criança e adolescente: tenha o documento em mãos, ele é pedido na compra.\n- Se o seu nome tem apóstrofo, a compra agora funciona.\n\nPARA QUEM OPERA\n- Ordem: embarque (1.8.0) antes do bilhete (2.0.0).\n- Nova linha obrigatória em /etc/balsa/bilhete.conf: PRAZO_RESERVA=15, em minutos.\n- Para conferir, curl em /versao.\n- Reverter: instalar a 1.9.4. Nada mais.",
      },
    ],
    reject: [
      {
        why: "cola os commits",
        answer:
          "Para quem compra\nfeat(compra)!: exige documento na passagem de menor\nfix(validador): aceita apóstrofo no nome\n\nPara quem opera\nchore: lê PRAZO_RESERVA da configuração. PRAZO_RESERVA=15. embarque 1.8.0 antes. /versao 2.0.0. voltar 1.9.4. Isto completa o tamanho mínimo pedido pela página para as duas notas juntas.",
      },
      {
        why: "melhorias diversas",
        answer: `Para quem compra\n\nMelhorias diversas e correções de bugs na compra de menores com documento e nomes como D'Ávila.\n\n${OPERA}`,
      },
      {
        why: "põe tudo na nota de quem opera",
        answer: `Para quem compra\n\nA balsa tem versão nova.\n\n${OPERA}Menor precisa de documento. Nome com apóstrofo funciona.`,
      },
      {
        why: "põe a configuração na nota de quem compra",
        answer: `${COMPRA.trimEnd()}\nA configuração PRAZO_RESERVA=15 passou a ser obrigatória.\n\n${OPERA}`,
      },
      {
        why: "manda publicar o `bilhete` antes do `embarque`",
        answer:
          COMPRA +
          OPERA.replace(
            "Primeiro suba o embarque para a 1.8.0. Depois ponha",
            "Primeiro publique o bilhete. Depois atualize o embarque para a 1.8.0. Ponha",
          ),
      },
      { why: "não diz como voltar", answer: COMPRA + OPERA.replace(/ Se der errado.*\n/, "\n") },
      { why: "não diz como conferir", answer: COMPRA + OPERA.replace(" Confira em /versao.", "") },
      {
        why: "esquece o `embarque`",
        answer:
          COMPRA +
          OPERA.replace("Primeiro suba o embarque para a 1.8.0. Depois ponha", "Primeiro ponha"),
      },
      {
        why: "cita a configuração sem o valor",
        answer: COMPRA + OPERA.replace("PRAZO_RESERVA=15", "o prazo da reserva"),
      },
      { why: "só a nota de quem opera", answer: OPERA },
    ],
  },
};
