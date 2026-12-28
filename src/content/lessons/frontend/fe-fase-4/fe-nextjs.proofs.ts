import type { LessonProofs } from "../../proofs";

const PASTA = "mv app/imoveis/id 'app/imoveis/[id]'";
const TIRA = "sed -i '1d' components/Ficha.tsx";
const MARCA = `sed -i '1i "use client";' components/Favorito.tsx`;
const PROPS =
  "sed -i 's|{...imovel}|id={imovel.id} favorito={imovel.favorito}|' components/Ficha.tsx";
const TRAVA = `sed -i '1i import "server-only";' lib/imoveis.ts`;
const ESPERA =
  "echo 'export default function Espera() { return <p>Carregando a casa…</p>; }' > 'app/imoveis/[id]/loading.tsx'";
const PROXY = "mv middleware.ts proxy.ts; sed -i 's/function middleware/function proxy/' proxy.ts";
const TUDO = [PASTA, TIRA, MARCA, PROPS, TRAVA, ESPERA, PROXY];
const troca = (antiga: string, nova: string) =>
  TUDO.map((linha) => (linha === antiga ? nova : linha)).filter(Boolean);

export const proofs: LessonProofs = {
  "a-espera-no-lugar-certo": {
    accept: [{ answer: ["fallback", "params", "async", "await"] }],
    reject: [
      { why: "abre a promessa na página", answer: ["fallback", "await params", "async", "await"] },
      { why: "lê o número sem esperar", answer: ["fallback", "params", "async", "use"] },
      {
        why: "usa o nome do arquivo no lugar da prop",
        answer: ["loading", "params", "async", "await"],
      },
    ],
  },
  "quando-a-pagina-se-completa": {
    accept: [{ answer: "1100" }],
    reject: [
      { why: "soma tudo, como antes da mudança", answer: "1600" },
      { why: "esquece a espera da própria página", answer: "900" },
      { why: "soma os dois blocos", answer: "1400" },
      { why: "responde quando sai o título", answer: "200" },
    ],
  },
  "o-que-foi-no-pacote": {
    accept: [
      // Em duas voltas com fila: primeiro o que a página alcança, depois o que as portas levam.
      {
        answer: `function alcanca(arquivos, inicio, parar) {
  const vistos = [...inicio];
  for (const nome of vistos) {
    if (parar(nome)) continue;
    for (const outro of arquivos[nome].usa) if (!vistos.includes(outro)) vistos.push(outro);
  }
  return vistos;
}
function pacote(arquivos, entrada) {
  const portas = alcanca(arquivos, [entrada], (n) => arquivos[n].cliente).filter((n) => arquivos[n].cliente);
  const lista = alcanca(arquivos, portas, () => false);
  const proibido = lista.find((n) => arquivos[n].soServidor);
  if (proibido) throw new Error(\`\${proibido} não pode ir ao navegador\`);
  return lista;
}`,
      },
      {
        answer: `const pacote = (arquivos, entrada) => {
  const feitos = {};
  const saida = [];
  const andar = (nome, cliente) => {
    const a = arquivos[nome];
    cliente ||= Boolean(a.cliente);
    if (feitos[nome + cliente]) return;
    feitos[nome + cliente] = true;
    if (cliente) {
      if (a.soServidor) throw Error("não: " + nome);
      saida.push(nome);
    }
    a.usa.forEach((o) => andar(o, cliente));
  };
  andar(entrada, false);
  return saida.reverse();
};`,
      },
    ],
    reject: [
      {
        why: "lista só os arquivos marcados",
        answer:
          "function pacote(arquivos) { return Object.keys(arquivos).filter((n) => arquivos[n].cliente); }",
      },
      {
        why: "não avisa os próximos que a porta ficou para trás",
        swap: [["visitar(outro, navegador)", "visitar(outro, false)"]],
      },
      {
        why: "um só conjunto de visitados pula o arquivo usado dos dois lados",
        swap: [
          [
            "const vistos = navegador ? noNavegador : noServidor;\n    if (vistos.has(nome)) return;\n    vistos.add(nome);",
            "if (noServidor.has(nome)) return;\n    noServidor.add(nome);\n    if (navegador) noNavegador.add(nome);",
          ],
        ],
      },
      {
        why: "leva tudo o que a página alcança",
        swap: [["visitar(entrada, false);", "visitar(entrada, true);"]],
      },
      {
        why: "deixa o arquivo do servidor passar",
        swap: [
          [
            '    if (navegador && arquivo.soServidor) throw new Error(nome + " é só do servidor");\n',
            "",
          ],
        ],
      },
      {
        why: "recusa o arquivo do servidor até no servidor",
        swap: [["if (navegador && arquivo.soServidor)", "if (arquivo.soServidor)"]],
      },
      {
        why: "o erro não diz qual arquivo",
        swap: [['nome + " é só do servidor"', '"arquivo só do servidor"']],
      },
      { why: "o círculo trava", swap: [["    if (vistos.has(nome)) return;\n", ""]] },
      {
        why: "leva só os imports diretos da porta",
        swap: [
          [
            "for (const outro of arquivo.usa) visitar(outro, navegador);",
            "for (const outro of arquivo.usa) if (!passouDaPorta) visitar(outro, navegador);",
          ],
        ],
      },
    ],
  },
  "o-que-esta-na-mala": {
    accept: [{ answer: ["10", "14", "15"] }],
    reject: [
      { why: "`Titulo` roda no servidor", answer: ["8", "10", "14", "15"] },
      { why: "o histórico já chega desenhado às abas", answer: ["10", "12", "14", "15"] },
      { why: "esquece o objeto dentro do objeto", answer: ["10", "15"] },
      { why: "esquece os três pontos", answer: ["14", "15"] },
    ],
  },
  "a-ficha-sem-segredo": {
    accept: [
      // Aspas simples, arquivos reescritos por inteiro e a pasta nova criada do zero.
      {
        answer: [
          "mkdir 'app/imoveis/[id]' && mv app/imoveis/id/page.tsx 'app/imoveis/[id]/' && rmdir app/imoveis/id",
          "cat > components/Ficha.tsx <<'F'",
          "import type { Imovel } from '../lib/imoveis'",
          "import { Favorito } from './Favorito'",
          "",
          "export function Ficha({ imovel }: { imovel: Imovel }) {",
          "  const { id, titulo, favorito } = imovel",
          "  return (",
          "    <article>",
          "      <h1>{titulo}</h1>",
          "      <Favorito",
          "        favorito={favorito}",
          "        id={id}",
          "      />",
          "    </article>",
          "  )",
          "}",
          "F",
          "{ echo \"'use client'\"; echo; cat components/Favorito.tsx; } > f && mv f components/Favorito.tsx",
          "{ echo \"import 'server-only'\"; cat lib/imoveis.ts; } > f && mv f lib/imoveis.ts",
          "cat > 'app/imoveis/[id]/loading.tsx' <<'F'",
          "export default () => (",
          '  <p role="status">CARREGANDO…</p>',
          ")",
          "F",
          "sed 's/middleware/proxy/' middleware.ts > proxy.ts && rm middleware.ts",
        ],
      },
      // O import de `connection` partido em várias linhas, como um formatador faz.
      {
        answer: [
          ...TUDO,
          "sed -i 's/^import { connection } from/import {\\n  connection,\\n} from/' lib/imoveis.ts",
          "cat lib/imoveis.ts",
        ],
      },
      // Sem importar o tipo: a ficha diz só o que usa.
      {
        answer: [
          ...TUDO,
          "sed -i '/import type/d; s|imovel: Imovel|imovel: { id: string; titulo: string; favorito: boolean }|' components/Ficha.tsx",
        ],
      },
      {
        answer: [...TUDO]
          .reverse()
          .filter((l) => l !== ESPERA)
          .concat(ESPERA),
      },
    ],
    reject: [
      { why: "não faz nada", answer: ["ls -R app components lib"] },
      {
        why: "a pasta continua com nome fixo",
        answer: troca(PASTA, "mv app/imoveis/id app/imoveis/7; mkdir 'app/imoveis/[id]'"),
      },
      {
        why: "deixa a página nos dois lugares",
        answer: troca(PASTA, "cp -r app/imoveis/id 'app/imoveis/[id]'"),
      },
      { why: "a marca fica também na ficha", answer: troca(TIRA, "") },
      { why: "ninguém tem a marca", answer: troca(MARCA, "") },
      {
        why: "a marca vai para o fim do arquivo",
        answer: troca(MARCA, `echo '"use client";' >> components/Favorito.tsx`),
      },
      { why: "apaga o import do tipo", answer: troca(TIRA, `${TIRA}; ${TIRA}`) },
      {
        why: "apaga o import de `Favorito`",
        answer: [...TUDO, "sed -i '/import { Favorito/d' components/Ficha.tsx"],
      },
      {
        why: "a marca substitui o import de `useState`",
        answer: troca(MARCA, `sed -i '1s/.*/"use client";/' components/Favorito.tsx`),
      },
      {
        why: "a trava substitui o import de `connection`",
        answer: troca(TRAVA, `sed -i '1s/.*/import "server-only";/' lib/imoveis.ts`),
      },
      { why: "os três pontos continuam", answer: troca(PROPS, "") },
      {
        why: "passa os dois campos e mais o imóvel inteiro",
        answer: troca(
          PROPS,
          "sed -i 's|{...imovel}|id={imovel.id} favorito={imovel.favorito} imovel={imovel}|' components/Ficha.tsx",
        ),
      },
      { why: "o arquivo do banco segue liberado", answer: troca(TRAVA, "") },
      {
        why: "marca o banco como de cliente",
        answer: troca(TRAVA, `sed -i '1i "use client";' lib/imoveis.ts`),
      },
      {
        why: "a espera fica fora da pasta da ficha",
        answer: troca(
          ESPERA,
          "echo 'export default function E() { return <p>Carregando</p>; }' > app/loading.tsx",
        ),
      },
      {
        why: "a espera não mostra nada",
        answer: troca(ESPERA, "touch 'app/imoveis/[id]/loading.tsx'"),
      },
      {
        why: "a palavra só está no nome da função",
        answer: troca(
          ESPERA,
          "echo 'export default function Carregando() { return <p></p>; }' > 'app/imoveis/[id]/loading.tsx'",
        ),
      },
      {
        why: "muda o arquivo e esquece a função",
        answer: troca(PROXY, "mv middleware.ts proxy.ts"),
      },
      {
        why: "apaga o desvio",
        answer: troca(PROXY, "rm middleware.ts; echo 'export function proxy() {}' > proxy.ts"),
      },
    ],
  },
};
