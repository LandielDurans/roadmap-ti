// @vitest-environment node
// A peça da planilha contra o que o LibreOffice Calc 26.8 calculou em português, em 2026-12-28.
import { expect, it } from "vitest";
import { loadRunner } from "@/application/practice/runner";
import { campos, comDados, escolhas, formulas, PLANILHA } from "./planilha";

async function run(code: string, dados = "") {
  return (await loadRunner("python")).run({ code, tests: [], setup: comDados(dados) });
}
async function saida(code: string, dados?: string): Promise<string> {
  const r = await run(code, dados);
  expect(r.error?.original ?? "", code).toBe("");
  return r.stdout.trimEnd();
}
/** Só a mensagem, como a tela mostra. */
const erro = async (code: string, dados?: string) => (await run(code, dados)).error?.message ?? "";
/** Um texto em JSON é também um texto do Python: serve para passar dados ao programa. */
const py = (v: unknown) => `__import__("json").loads(${JSON.stringify(JSON.stringify(v))})`;

const DADOS = `D = _dt.date
ABAS = {"Planilha": tabela(["unidade", "ferramenta", "dias", "multa", "saída", "volta"],
    ["Centro", "furadeira", 3, 4.5, D(2026, 3, 2), D(2026, 3, 5)],
    ["Barra", "escada", 7, 0, D(2026, 3, 4), D(2026, 3, 11)],
    ["centro", "furadeira", 10, 12, D(2026, 3, 30), None],
    ["Mirante", "serra", None, "7,5", D(2026, 4, 1), D(2026, 4, 1)],
    ["Barra ", "escada larga", 2, 1.25, D(2026, 2, 27), D(2026, 3, 1)],
    ["Barra", None, 5, None, D(2026, 3, 31), D(2026, 4, 2)]),
  "Cadastro": tabela(["cod", "nome", "taxa"], [10, "Ana", 0.1], [20, "Bento", None], [10, "Ana Clara", 0.3], [30, "Caio", 0.25])}`;

/** [fórmula, o que o Calc respondeu] */
const CALC: [string, string | number][] = [
  ["=C2*2", 6],
  ["=C5+1", 1],
  ["=D5*2", 15],
  ["=A2*2", "#VALOR!"],
  ["=SOMA(C2:C7)", 27],
  ["=SOMA(D2:D7)", 17.75],
  ["=MÉDIA(C2:C7)", 5.4],
  ["=MED(C2:C7)", 5],
  ["=MÁXIMO(D2:D7)", 12],
  ["=MÍNIMO(C2:C7)", 2],
  ["=CONT.NÚM(D2:D7)", 4],
  ["=CONT.VALORES(B2:B7)", 5],
  ["=CONTAR.VAZIO(C2:C7)", 1],
  ['=CONT.SE(A2:A7;"centro")', 2],
  ['=CONT.SE(A2:A7;"Barra")', 2],
  ['=CONT.SE(B2:B7;"escada*")', 2],
  ['=CONT.SE(C2:C7;">=5")', 3],
  ['=CONT.SE(C2:C7;"<>5")', 5],
  ['=CONT.SE(C2:C7;"")', 1],
  ['=CONT.SE(C2:C7;"=")', 1],
  ['=CONT.SE(B2:B7;"<>")', 5],
  ["=CONT.SE(D2:D7;7,5)", 0],
  ['=CONT.SES(A2:A7;"Barra";C2:C7;">5")', 1],
  ['=CONT.SES(E2:E7;">="&DATA(2026;3;1);E2:E7;"<"&DATA(2026;4;1))', 4],
  ['=CONT.SES(E2:E7;">="&DATA(2026;3;1);E2:E7;"<="&DATA(2026;3;31))', 4],
  ['=CONT.SES(E2:E7;">=01/03/2026";E2:E7;"<=31/03/2026")', 4],
  ['=CONT.SE(E2:E7;">1/3/2026")', 5],
  ['=CONT.SE(E2:E7;"02/03/2026")', 1],
  ['=CONT.SE(E2:E7;"<>02/03/2026")', 5],
  ['=SOMASES(D2:D7;A2:A7;"Barra")', 0],
  ['=SOMASES(D2:D7;D2:D7;">1")', 17.75],
  ['=SOMASE(A2:A7;"Barra";C2:C7)', 12],
  ['=MÉDIASES(C2:C7;A2:A7;"Barra")', 6],
  ['=MÉDIASES(C2:C7;A2:A7;"Nada")', "#DIV/0!"],
  ["=C2/C5", "#DIV/0!"],
  ['=SE(C5="";"vazio";"tem")', "vazio"],
  ['=SE(C5=0;"zero";"outro")', "zero"],
  ['=SE(C2>5;"longo";"curto")', "curto"],
  ['=SEERRO(C2/0;"sem base")', "sem base"],
  ['=SEERRO(PROCX("x";A2:A7;C2:C7);"nada")', "nada"],
  ["=PROCX(10;Cadastro!A2:A5;Cadastro!B2:B5)", "Ana"],
  ["=PROCX(20;Cadastro!A2:A5;Cadastro!C2:C5)", 0],
  ['=PROCX(99;Cadastro!A2:A5;Cadastro!B2:B5;"sem cadastro")', "sem cadastro"],
  ['=PROCX("CENTRO";A2:A7;C2:C7)', 3],
  ["=PROCV(30;Cadastro!A2:C5;2;FALSO)", "Caio"],
  ["=ÍNDICE(Cadastro!B2:B5;CORRESP(30;Cadastro!A2:A5;0))", "Caio"],
  ["=F2-E2", 3],
  ["=E2+7", 46090],
  ["=ANO(E2)*100+MÊS(E2)", 202603],
  ["=DIA.DA.SEMANA(E2)", 2],
  ["=ARRUMAR(A6)=A3", 1],
  ["=A6=A3", 0],
  ['=MAIÚSCULA(A2)&" "&C2', "CENTRO 3"],
  ['="Foram "&SOMA(C2:C7)&" dias"', "Foram 27 dias"],
  ['="taxa "&0,125', "taxa 0,125"],
  ["=ARRED(2,5;0)", 3],
  ["=ARRED(1,005*100;1)", 100.5],
  ["=ARRED(0,335;2)", 0.34],
  ["=ARRED(-2,5;0)", -3],
  ["=1/3", 0.3333333333333333],
  ["=0,1+0,2=0,3", 1],
  ["=-2^2", 4],
  ["=2^3^2", 64],
  ["=50%", 0.5],
  ["=C3*10%", 0.7000000000000001],
  ["=E(C2>1;C3>1)", 1],
  ["=OU(C2>5;C3>5)", 1],
  ["=NÃO(C2>5)", 1],
  ["=ESQUERDA(B2;4)", "fura"],
  ["=DIREITA(B2;3)", "ira"],
  ["=NÚM.CARACT(A6)", 6],
  ['=SUBSTITUIR("R$ 1.200";"R$ ";"")', "1.200"],
  ['=VALOR("1.200,50")', 1200.5],
  ["=SOMARPRODUTO(C2:C7;D2:D7)", 136],
  ["=SOMARPRODUTO(C2:C4;D2:D4)/SOMA(D2:D4)", 8.090909090909092],
  ["=ÍNDICE(ÚNICO(A2:A7);3)", "Mirante"],
  ["=CONT.VALORES(ÚNICO(A2:A7))", 4],
  ["=NAOEXISTE(1)", "#NOME?"],
  ["=C2=3", 1],
  ["=SOMA(E2:E3)", 92168],
  ['=PROCX("furadeira";B2:B7;A2:A7)&"!"', "Centro!"],
  ['=SE(CONT.SE(B2:B7;"serra")>0;"há";"não há")', "há"],
  ["=(D2-D3)/D3", "#DIV/0!"],
  ["=C2<=3", 1],
  ["=A2<A3", 0],
  ["=CONT.SE(E2:E7;DATA(2026;3;2))", 1],
  ['=CONT.SES(F2:F7;"";E2:E7;"<="&DATA(2026;3;31))', 1],
  ["=Cadastro!A2+1", 11],
  ["=SOMASES(Cadastro!C2:C5;Cadastro!A2:A5;10)", 0.4],
  ["=0,3=0,1*3", 1],
  ["=MULT(C2;D2)", 13.5],
  ["=MULT(C2:C4)", 210],
  ["=PRODUTO(2;3)", "#NOME?"],
  ['=CONCATENAR("a";C2;"b")', "a3b"],
  ['=TEXTO(0,125;"0,0%")', "12,5%"],
  ['=TEXTO(8/3;"0,00")', "2,67"],
  ['=TEXTO(1234,5;"#.##0,00")', "1.234,50"],
  ['=TEXTO(0,335;"0%")', "34%"],
  ["=INT(-2,5)", -3],
  ["=c2*2", 6],
  ["=soma(c2:c7)", 27],
  ["=$c$2+C$3", 10],
  ['="x"&1/3', "x0,333333333333333"],
  ['="x"&2/3*100', "x66,6666666666667"],
  ['="x"&0,1+0,2', "x0,3"],
  ["=SOMA(C2 : C7)", 27],
  ["=DATA(2026;14;1)", 46419],
  ["=DATA(2026;3;0)", 46081],
  ["=SE(C2>1;;5)", 0],
  ["=SEERRO(1/0;)", 0],
  ['=CONT.SE(A2:A7;"Ba*")', 3],
  ['=CONT.SES(A2:A7;"centro";C2:C7;">3")', 1],
  ['=SOMASES(D2:D7;C2:C7;">=3";C2:C7;"<=7")', 4.5],
  ['=CONT.SE(C2:C7;"<>Centro")', 6],
  ["=CONT.SE(C2:C7;0)", 0],
  ['=CONT.SE(C2:C7;">"&C2)', 3],
  ['=CONT.SE(C2:C7;">C2")', 0],
  ["=CONT.VALORES(A2:A7)-CONT.NÚM(C2:C7)", 1],
  ["=MÉDIA(C2;C3)", 5],
  ["=MÉDIA(C2;C5)", 3],
  ["=MÍNIMO(C2;C5)", 3],
  ["=SOMA(C2;D5)", 3],
  ["=SOMA(C2;A2)", 3],
  ["=C2*100%/C3", 0.42857142857142855],
  ["=(C3-C2)/1%", 400],
  ["=20/250*100", 8],
  ["=(30/300-20/250)*100", 2.0000000000000004],
  ["=(30/300-20/250)/(20/250)", 0.25000000000000006],
  ["=1-(20/250)/(30/300)", 0.20000000000000007],
  ["=ARRED(7/21*100;1)", 33.3],
  ["=ARRED(3/18*100;1)", 16.7],
  ['=SOMASES(D2:D7;A2:A7;"Nada")', 0],
  ['=SOMASE(A2:A7;"Barra")', 0],
  ['=SOMASE(C2:C7;">5")', 17],
];

/** O Excel e o Google ignoram maiúscula na igualdade e escrevem #N/D; o Calc responde outra coisa. */
const DIFERE: [string, string | number][] = [
  ["=PROCX(99;Cadastro!A2:A5;Cadastro!B2:B5)", "#N/D"],
  ["=PROCV(99;Cadastro!A2:C5;2;FALSO)", "#N/D"],
  ["=A2=A4", 1],
  ['=VALOR("abc")', "#VALOR!"],
  ['=B2="Furadeira"', 1],
];

it("calcula como o LibreOffice Calc", async () => {
  const lidas = await saida(
    `
p = Planilha(ABAS)
for f, certo in ${py([...CALC, ...DIFERE])}:
    p.abas["Planilha"]["J1"] = f
    p._feito.clear()
    v = p.celula("J1")
    v = _num(v) if not isinstance(v, str) else v
    igual = v == certo if isinstance(v, str) or isinstance(certo, str) else abs(v - certo) < 1e-9
    if not igual: print(f, repr(v), repr(certo))
`,
    DADOS,
  );
  expect(CALC.length + DIFERE.length).toBe(139);
  expect(lidas).toBe("");
});

it("arrastar anda o que está solto e para o que o cifrão prende", async () => {
  const lidas = await saida(`
g = "=C2*$D$3+$C2+D$2+SOMA(C$2:C2)"
for i in range(3): print(_desloca(g, i, i))
print(_desloca('="B2 é "&b2&Regras!B2&Regras!$b$2', 1, 0))
print(_desloca("=SOMA(A:A)+DIA(B2)", 1, 1))
`);
  expect(lidas.split("\n")).toEqual([
    "=C2*$D$3+$C2+D$2+SOMA(C$2:C2)",
    "=D3*$D$3+$C3+E$2+SOMA(D$2:D3)",
    "=E4*$D$3+$C4+F$2+SOMA(E$2:E4)",
    '="B2 é "&B3&Regras!B3&Regras!$B$2',
    "=SOMA(A:A)+DIA(C3)",
  ]);
});

const MULTAS = `ABAS = {"Contas": tabela(["sócio", "dias", "multa"], ["S-1", 3], ["S-2", 10]), "Regras": tabela(["multa por dia", 1.5])}`;

it("a pessoa escreve de muitos jeitos, e a tabela sai na tela", async () => {
  const certa = `  | A     | B    | C
1 | sócio | dias | multa
2 | S-1   | 3    | 4,5
3 | S-2   | 10   | 15
4 |       |      | 19,5`;
  for (const linhas of [
    "C2 até C3: =B2*Regras!$B$1\nC4: =SOMA(C2:C3)",
    "c2 a c3: = b2 * regras!b$1\nc4: =sum( c2 : c3 )",
    "C2:C3 =B2*'Regras'!$B$1\n\n# total\nC4 = C2+C3",
    "C2: =MULT(B2;Regras!B1)\nC3: =PRODUCT(B3;Regras!B1)\nContas!C4: =SOMASE(C2:C3;“>0”)",
  ])
    expect(await saida(formulas(linhas), MULTAS), linhas).toBe(certa);
  expect(
    await saida(formulas('D2: ="Hoje a multa do sócio é de "&B2*Regras!B1&" reais"'), MULTAS),
  ).toContain("D2: Hoje a multa do sócio é de 4,5 reais");
});

it("valor e ver refazem a conta com outros dados", async () => {
  const lidas = await saida(
    `${formulas("C2 até C3: =B2*Regras!$B$1\nC4: 19,5\nD2: ok\nD3: =1/0")}
print(valor("C3"), valor("C3", {"Regras!B1": 2}), valor("C4", {"B2": 0}), valor("Regras!B1"), valor("E9"))
print(ver("C2 C4 D2 D3 E9", {"B2": 1}))
print(valor("B2"), fracoes("C2 C3", (0.045, 0.15)), fracoes("C2 C3", (0.045, 0.16)))`,
    MULTAS,
  );
  expect(lidas.split("\n").slice(-3)).toEqual([
    "15 20 19.5 1.5 None",
    "C2 = 1,5; C4 = 19,5; D2 = “ok”; D3 = #DIV/0!; E9 vazia",
    "3 C2 = 0,045; C3 = 0,15 C2 = 4,5; C3 = 15",
  ]);
});

/** [o que a pessoa escreveu, a mensagem]. A linha é a do editor: a 1 é a que abre as aspas. */
const TORTAS: [string, string][] = [
  ["C2 =B2*2 e", "em `C2`, sobrou `e` em `=B2*2 e`"],
  [
    "C2: =B2\nsem endereço",
    "linha 3: escreva o endereço, dois-pontos e o conteúdo, como `D2: =B2*C2`",
  ],
  ["C2: =SOMA(B2:B3", "em `C2`, faltou fechar o parêntese em `=SOMA(B2:B3`"],
  ["C2: =B2*", "em `C2`, a fórmula `=B2*` parou no meio"],
  ["C2: =B2*1.5", "em `C2`, não entendi `.` em `=B2*1.5`: use vírgula na casa decimal"],
  [
    "C2: =SOMA(B2,B3)",
    "em `C2`, não entendi `,` em `=SOMA(B2,B3)`: separe com ponto e vírgula; a vírgula é só para casa decimal",
  ],
  ['C2: ="multa', 'em `C2`, não entendi `"` em `="multa`: as aspas abriram e não fecharam'],
  ["C2: =B2×2", "em `C2`, não entendi `×` em `=B2×2`: a multiplicação é o asterisco"],
  [
    "C2: =SE(B2>1)",
    "em `C2`, a função `SE` pede outra quantidade de partes entre os parênteses em `=SE(B2>1)`",
  ],
  [
    "C2: =SOMASES(B2:B3)",
    "em `C2`, a função `SOMASES` pede outra quantidade de partes entre os parênteses em `=SOMASES(B2:B3)`",
  ],
  [
    'C2: =TEXTO(B2;"0.0")',
    "em `C2`, o formato `0.0` não é lido aqui; use um como `0`, `0,0`, `0,0%` ou `#.##0,00`",
  ],
  [
    "C3 até C2: =B2",
    "linha 2: o arraste vai de cima para baixo ou da esquerda para a direita; `C2` vem antes de `C3`",
  ],
  ["Regra!C2: =B2", "linha 2: não existe a aba `Regra`; existem: Contas, Regras"],
];

it("fórmula torta diz onde e por quê", async () => {
  for (const [linhas, mensagem] of TORTAS)
    expect(await erro(formulas(linhas), MULTAS), linhas).toContain(
      `\`ErroDeEscrita\`: ${mensagem}`,
    );
});

it("nome que não existe e aba errada aparecem na célula, como na planilha", async () => {
  const lidas = await saida(
    `${formulas("C2: =PRODUTO(B2;2)\nC3: =Regra!B1\nD2: =CONT.ÚNICOS(B2:B3)\nD3: =D3+1")}
print(ver("C2 C3 D2 D3"))`,
    MULTAS,
  );
  expect(lidas).toContain("C2 = #NOME?; C3 = #REF!; D2 = #NOME?; D3 = #CIRCULAR!");
});

const PEDIDOS = `DADOS = [dict(zip(("casa", "sócio", "situação", "dias"), l)) for l in [("Barra", "S-1", "devolvido", 3), ("Barra", "S-1", "devolvido", 5), ("Barra", "S-2", "cancelado", None), ("Centro", "S-1", "fora", None), ("Centro", "S-3", "devolvido", 7)]]`;

it("tabela dinâmica por campos", async () => {
  const casos: [string, string][] = [
    ["linhas: casa\nvalores: contar sócio", "Barra: 3\nCentro: 2\ntotal: 5"],
    [
      "Linhas: Casa\nVALORES: contagem de socio sem repetir\nfiltro: situacao <> Cancelado",
      "Barra: 1\nCentro: 2\ntotal: 2",
    ],
    ["linhas: casa\nvalores: média dias", "Barra: 4\nCentro: 7\ntotal: 5"],
    [
      "linhas: casa\ncolunas: situação\nvalores: somar dias\nfiltro: dias >= 4 e casa = Barra",
      "Barra / devolvido: 5\ntotal: 5",
    ],
    ["valores: contar sócio\nfiltro: dias = vazio", "resultado: 2"],
  ];
  for (const [t, certo] of casos) expect(await saida(campos(t), PEDIDOS), t).toBe(certo);
  expect(
    await saida(
      `${campos("linhas: casa\nvalores: contar sócio")}
print(resumo([{"casa": "Ilha", "sócio": "S-9", "situação": "fora", "dias": None}])["Ilha"])`,
      PEDIDOS,
    ),
  ).toMatch(/\n1$/);
  const ruins: [string, string][] = [
    [
      "linha: casa",
      "linha 2: use um destes campos, seguido de dois-pontos: linhas, colunas, valores, filtro",
    ],
    [
      "linhas: bairro\nvalores: contar sócio",
      "a coluna `bairro` não existe; existem: casa, sócio, situação, dias",
    ],
    [
      "linhas: casa",
      "em `valores`, diga a conta e a coluna, como `somar dias` ou `contar sócio sem repetir`",
    ],
    ["linhas: casa\nvalores: somar sócio", "a coluna `sócio` é texto; com ela só dá para `contar`"],
    [
      "valores: contar sócio\nfiltro: dias > três",
      "filtro: a coluna `dias` tem números, e `três` não é um",
    ],
  ];
  for (const [t, m] of ruins) expect(await erro(campos(t), PEDIDOS), t).toContain(m);
});

const ARQUIVO = `ARQUIVO = "código;ferramenta;valor;saiu\\n007;serra mármore;1.250,50;03/04/2026\\n012;pá;45;13/03/2026\\n".encode("cp1252")`;

it("leitor de arquivo por escolhas", async () => {
  const certo = `código | ferramenta | valor | saiu
'007' | 'serra mármore' | 1250.5 | 2026-04-03
'012' | 'pá' | 45 | 2026-03-13`;
  for (const t of [
    "codificação: windows-1252\nseparador: ;\ndecimal: vírgula\nmilhar: ponto\ndatas: dia/mês/ano\ntexto: código",
    "texto: Codigo\ndatas: dia/mes/ano\nmilhar: .\ndecimal: ,\nseparador: ponto e vírgula\nCodificacao: Latin1",
  ])
    expect(await saida(escolhas(t), ARQUIVO), t).toBe(certo);
  expect(
    await saida(escolhas("codificação: utf-8\nseparador: ;\ndatas: mês/dia/ano"), ARQUIVO),
  ).toBe(
    `c\ufffddigo | ferramenta | valor | saiu
7 | 'serra m\ufffdrmore' | '1.250,50' | 2026-03-04
12 | 'p\ufffd' | 45 | '13/03/2026'`,
  );
  expect(await erro(escolhas("separador: espaço"), ARQUIVO)).toContain(
    "separador: use ; ou vírgula, tabulação ou |",
  );
  expect(await erro(escolhas("decimal: ponto\nmilhar: ponto"), ARQUIVO)).toContain(
    "decimal e milhar não podem ser o mesmo sinal",
  );
});

it("a peça não tem crase nem cifrão com chave, que quebrariam o texto em TypeScript", () => {
  expect(PLANILHA).not.toMatch(/`|\$\{/);
});

it("grade larga continua embaixo, com o número da linha e sem as colunas vazias", async () => {
  const dados = `ABAS = {"P": tabela(["casa", "ferramenta emprestada", "situação"], ["Ilha", "furadeira", "fora"], ["Barra", "escada", "voltou"]) | {"F2": "ainda fora"}}`;
  expect(await saida(formulas('G2: =CONT.SE(C2:C3;"fora")'), dados)).toBe(
    [
      "  | A     | B                     | C",
      "1 | casa  | ferramenta emprestada | situação",
      "2 | Ilha  | furadeira             | fora",
      "3 | Barra | escada                | voltou",
      "",
      "  | F          | G",
      "1 |            |",
      "2 | ainda fora | 1",
    ].join("\n"),
  );
});
