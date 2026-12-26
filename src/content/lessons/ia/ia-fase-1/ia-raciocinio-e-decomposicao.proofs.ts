import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "divida-o-problema": {
    accept: [
      {
        answer: `1. Copiar dos anúncios | tabela com aluguel, condomínio e IPTU | comparo com o texto original
2. Passar o IPTU para o mês | IPTU dividido por doze | faço uma divisão de novo
3. Total no Excel | custo por mês de cada um | testo a fórmula com números redondos
4. Ver quem passa de 1.600 | lista dos que cabem | bato o olho nos totais
5. Escolha | o apartamento | minha família decide depois da visita`,
      },
      {
        answer: `| Etapa | Saída | Conferência |
|---|---|---|
| Levantar os valores | aluguel, condomínio, IPTU anual | releio cada anúncio |
| Deixar tudo mensal | três números por apartamento | vejo se o IPTU ficou bem menor que o anual |
| Conta na calculadora | total de cada um | somo duas vezes |
| Quem decide sou eu | um endereço | espero um dia antes de fechar |`,
      },
      {
        answer: `ler os anúncios e anotar os preços | aluguel, condomínio e IPTU | outra pessoa lê junto comigo
converter para a mesma base, por mês | valores comparáveis | IPTU vezes 12 tem de voltar ao original
somar à mão | três totais | refaço de baixo para cima
eu escolho entre os que cabem | contrato para assinar | pergunto se eu moraria ali daqui a um ano`,
      },
    ],
    reject: [
      {
        why: "quatro linhas sem dados, sem unidade e com o modelo conferindo a si mesmo",
        answer: `Ler tudo | o melhor apartamento | pergunto ao modelo se está certo
Comparar | o mais barato | pergunto ao modelo se está certo
Decidir | a resposta final | pergunto ao modelo se está certo
Fechar | o contrato assinado | pergunto ao modelo se está certo`,
      },
      {
        why: "um parágrafo no lugar das etapas",
        answer:
          "Eu extrairia os dados dos anúncios, depois passaria o IPTU para mensal, faria a conta na planilha e então eu decido com calma. É importante dividir bem o problema em etapas claras e conferir cada uma delas com atenção.",
      },
      {
        why: "a conta fica com o modelo, e o IPTU entra por ano",
        answer: `Extrair os valores | aluguel, condomínio e IPTU | comparo com o anúncio
Somar tudo | total por mês | o modelo soma para mim
Comparar | quem cabe em 1.600 | olho os totais
Decidir | o apartamento | eu decido`,
      },
      {
        why: "são só três etapas",
        swap: [
          [
            `Comparar com o limite | quais ficam em até 1.600 reais | olho os três totais lado a lado
`,
            "",
          ],
          [
            `Normalizar | tudo em reais por mês, com o IPTU dividido por 12 | refaço uma das divisões na calculadora
`,
            "",
          ],
        ],
      },
      {
        why: "nenhuma etapa copia os dados dos anúncios",
        swap: [
          [
            "Extrair os valores | aluguel, condomínio e IPTU de cada anúncio | leio os três anúncios ao lado da tabela, número por número",
            "Conversar com o corretor | uma impressão do bairro | vou até lá num sábado",
          ],
        ],
      },
      {
        why: "ninguém põe os valores na mesma unidade",
        swap: [
          [
            "Normalizar | tudo em reais por mês, com o IPTU dividido por 12 | refaço uma das divisões na calculadora",
            "Revisar | a tabela preenchida | olho linha por linha",
          ],
        ],
      },
      {
        why: "a conta é feita pelo modelo",
        swap: [
          ["Somar na planilha", "Somar com a IA"],
          ["testo a fórmula com valores fáceis, como 1.000 + 100 + 10", "leio a resposta"],
        ],
      },
      {
        why: "a conta vem antes dos dados",
        swap: [
          [
            `Extrair os valores | aluguel, condomínio e IPTU de cada anúncio | leio os três anúncios ao lado da tabela, número por número
`,
            "",
          ],
          [
            "Comparar com o limite",
            `Extrair os valores | aluguel e IPTU de cada anúncio | leio de novo
Comparar com o limite`,
          ],
        ],
      },
      {
        why: "não diz quem decide",
        swap: [["eu decido, depois de visitar os que sobraram", "a IA decide pelo menor total"]],
      },
      {
        why: "a conferência é perguntar ao modelo se está certo",
        swap: [["olho os três totais lado a lado", "pergunto à IA se está certo"]],
      },
    ],
  },
  "dias-uteis": {
    accept: [
      { swap: [["fio_certo = [0, 1, 2, 3, 4]", "fio_certo = [4, 3, 2, 1, 0]"]] },
      {
        swap: [
          ["fio_certo = [0, 1, 2, 3, 4]", "fio_certo = list(range(5))"],
          ["estampa_boa = [0, 1, 2, 3, 4, 5]", "estampa_boa = list(range(6))"],
        ],
      },
    ],
    reject: [
      {
        why: "a Fio Certo trabalha no sábado",
        swap: [["fio_certo = [0, 1, 2, 3, 4]", "fio_certo = [0, 1, 2, 3, 4, 5]"]],
      },
      { why: "a Estampa Boa folga no sábado", swap: [["[0, 1, 2, 3, 4, 5]", "[0, 1, 2, 3, 4]"]] },
      {
        why: "a Estampa Boa trabalha no domingo",
        swap: [["[0, 1, 2, 3, 4, 5]", "[0, 1, 2, 3, 4, 5, 6]"]],
      },
      {
        why: "domingo entrou no lugar do sábado",
        swap: [["[0, 1, 2, 3, 4, 5]", "[0, 1, 2, 3, 4, 6]"]],
      },
      {
        why: "contou a semana de 1 a 5",
        swap: [["fio_certo = [0, 1, 2, 3, 4]", "fio_certo = [1, 2, 3, 4, 5]"]],
      },
    ],
  },
};
