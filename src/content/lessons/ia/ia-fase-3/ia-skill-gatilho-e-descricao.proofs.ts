import type { LessonProofs } from "../../proofs";

const S = ".claude/skills";
const ANUNCIO =
  "anuncio-de-imovel: Escreve o anúncio de um imóvel, com título e três parágrafos. Use quando alguém quiser vender ou alugar um imóvel e pedir anúncio, chamada ou texto para o site. Não use para laudo, vistoria nem para registrar o estado do imóvel.";

/** Os três consertos da trava; cada prova troca ou tira um. */
const PUBLICAR = `sed -i 's/disable_model_invocation/disable-model-invocation/' ${S}/publicar-anuncio/SKILL.md`;
const AVISAR = `sed -i '/^description:/a disable-model-invocation: true' ${S}/avisar-inquilino/SKILL.md`;
const TERMOS = `sed -i '/^description:/a user-invocable: false' ${S}/termos-do-cartorio/SKILL.md`;

export const proofs: LessonProofs = {
  "quando-a-lista-estoura": {
    accept: [{ answer: "24" }, { answer: "24 skills" }],
    reject: [
      { why: "conta as que ficaram com descrição", answer: "16" },
      { why: "esquece os nomes", answer: "20" },
      { why: "arredonda para cima as que cabem", answer: "23" },
    ],
  },
  "a-descricao-que-nao-escolhe": {
    accept: [{ answer: ["2", "4", "6"] }],
    reject: [{ why: "marca a do reajuste, que diz a hora", answer: ["2", "3", "4"] }],
  },
  "qual-versao-fica": {
    accept: [
      { swap: [["corte = 2", "corte = 1.5"]] },
      {
        swap: [
          ['"B"', '"b"'],
          ["[17, 19]", "[19, 17]"],
        ],
      },
      { swap: [["[17, 19]", "(17, 19)"]] },
    ],
    reject: [
      { why: "escolhe pelo placar do ajuste", swap: [['"B"', '"C"']] },
      { why: "uma rodada em três já conta", swap: [["corte = 2", "corte = 1"]] },
      { why: "exige as três rodadas", swap: [["corte = 2", "corte = 3"]] },
      { why: "conta a frase que a A abriu uma vez", swap: [["[17, 19]", "[17, 18, 19]"]] },
      { why: "deixa a lista vazia", swap: [["[17, 19]", "[]"]] },
    ],
  },
  "a-trava-que-nao-trava": {
    accept: [
      {
        answer: [
          `sed -i 's/^disable_model_invocation:.*/disable-model-invocation: yes/' ${S}/publicar-anuncio/SKILL.md`,
          `sed -i '2i disable-model-invocation: "true"' ${S}/avisar-inquilino/SKILL.md`,
          `sed -i '3a user-invocable:   false' ${S}/termos-do-cartorio/SKILL.md`,
        ],
      },
    ],
    reject: [
      { why: "deixa o sublinhado", answer: [AVISAR, TERMOS] },
      { why: "esquece a que envia mensagem", answer: [PUBLICAR, TERMOS] },
      {
        why: "põe o campo no fim do arquivo, fora do cabeçalho",
        answer: [
          PUBLICAR,
          TERMOS,
          `echo 'disable-model-invocation: true' >> ${S}/avisar-inquilino/SKILL.md`,
        ],
      },
      {
        why: "põe espaços antes do campo, e o cabeçalho deixa de ser lido",
        answer: [
          PUBLICAR,
          TERMOS,
          `sed -i '/^description:/a \\  disable-model-invocation: true' ${S}/avisar-inquilino/SKILL.md`,
        ],
      },
      {
        why: "trava os termos do cartório também para o Claude",
        answer: [
          PUBLICAR,
          AVISAR,
          TERMOS,
          `sed -i '/^description:/a disable-model-invocation: true' ${S}/termos-do-cartorio/SKILL.md`,
        ],
      },
      {
        why: "trava as cinco",
        answer: [
          PUBLICAR,
          TERMOS,
          `for f in anuncio-de-imovel laudo-de-vistoria avisar-inquilino; do sed -i '/^description:/a disable-model-invocation: true' ${S}/$f/SKILL.md; done`,
        ],
      },
      {
        why: "escreve `false` na trava",
        answer: [PUBLICAR, AVISAR.replace("true", "false"), TERMOS],
      },
    ],
  },
  "a-fronteira-entre-as-duas": {
    accept: [
      {
        answer: `laudo-de-vistoria: gera o laudo com o estado de paredes, piso e instalações. Usar quando um inquilino devolver as chaves ou receber o imóvel. Não usar para anúncio.
anuncio-de-imovel: cria o texto que apresenta o imóvel a interessados. Usar quando a equipe quiser divulgar um imóvel para locação ou venda. Não usar em vistoria.`,
      },
      {
        answer: `Anúncio-de-imóvel:
Monta título, chamada e descrição do imóvel para o portal.
Use quando o proprietário colocar uma casa, sala ou terreno para alugar ou vender.
Não use quando o texto for sobre o estado do imóvel na devolução.

Laudo-de-vistoria:
Documenta defeitos e conservação, cômodo por cômodo.
Use quando for a entrada ou a saída de um morador.
Não use quando o objetivo for vender ou anunciar.`,
      },
      {
        answer: `- anuncio-de-imovel: "Escreve chamada e texto de venda de imóveis. Use sempre que quiserem atrair compradores ou locatários. Não use para o laudo-de-vistoria."
- laudo-de-vistoria: "Produz o relatório do estado do imóvel. Use quando a locação começa ou termina e as chaves são entregues. Não use para o anuncio-de-imovel."`,
      },
      {
        swap: [
          ["Não use para anúncio nem texto de divulgação.", "Não use para atrair interessados."],
        ],
      },
      {
        swap: [["para anúncio nem texto de divulgação.", "para pôr o imóvel no site."]],
      },
      {
        swap: [["para anúncio nem texto de divulgação.", "para oferecer o imóvel a quem procura."]],
      },
    ],
    reject: [
      {
        why: "a fronteira só existe no anúncio",
        swap: [[" Não use para anúncio nem texto de divulgação.", ""]],
      },
      {
        why: "a fronteira só existe no laudo",
        swap: [[" Não use para laudo, vistoria nem para registrar o estado do imóvel.", ""]],
      },
      {
        why: "o laudo não diz o momento",
        swap: [["o inquilino entrar ou sair e for preciso anotar", "for preciso anotar"]],
      },
      {
        why: "cola o pedido que falhou",
        swap: [
          [
            "Use quando o inquilino",
            "Use quando pedirem para descrever com base nas fotos o que o inquilino",
          ],
        ],
      },
      { why: "fala em primeira pessoa", swap: [["Registra o estado", "Eu registro o estado"]] },
      { why: "escreve só o anúncio", answer: ANUNCIO },
      {
        why: "começa direto pelo `Use quando`",
        swap: [["Escreve o anúncio de um imóvel, com título e três parágrafos. ", ""]],
      },
    ],
  },
};
