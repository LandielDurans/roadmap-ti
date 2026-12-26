import type { LessonProofs } from "../../proofs";

const BOTAO = `<button class="acao" type="button" onclick="lembrar()">Quero um lembrete</button>`;
const LINK = `<a class="acao" href="#mapa">Ver no mapa</a>`;
const TREM = "Cartaz: um trem laranja parado sob a lua";
const FAROL = "Cartaz: um farol vermelho aceso no meio do mar";
const GUARDAR = `<p>O último vagão não consta no horário.</p>
      <button type="button">Guardar lugar</button>`;

export const proofs: LessonProofs = {
  "acoes-da-sessao": {
    accept: [
      {
        swap: [
          [
            BOTAO,
            `<button class="acao" onclick="lembrar()"><span>Quero um lembrete</span></button>`,
          ],
          [LINK, `<a href="#mapa" class="acao"><strong>Ver no mapa</strong></a>`],
        ],
      },
    ],
    reject: [
      {
        why: "`Ver no mapa` faz em vez de levar",
        swap: [[LINK, `<button class="acao" onclick="irPara('mapa')">Ver no mapa</button>`]],
      },
      { why: "o endereço não é o do mapa", swap: [[LINK, LINK.replace("#mapa", "#")]] },
      {
        why: "o lembrete é link e não responde a Espaço",
        swap: [[BOTAO, `<a class="acao" href="#" onclick="lembrar()">Quero um lembrete</a>`]],
      },
      {
        why: 'remendo com `role="button"`: Enter e Espaço não funcionam',
        swap: [
          [
            BOTAO,
            `<div role="button" tabindex="0" class="acao" onclick="lembrar()">Quero um lembrete</div>`,
          ],
        ],
      },
      { why: "o botão não chama `lembrar()`", swap: [[` onclick="lembrar()"`, ""]] },
      { why: "o link perdeu a classe `acao`", swap: [[LINK, `<a href="#mapa">Ver no mapa</a>`]] },
    ],
  },
  "grade-de-horarios": {
    accept: [
      {
        swap: [
          ["  <thead>\n", ""],
          ["  </thead>\n", ""],
          ["  <tbody>\n", ""],
          ["  </tbody>\n", ""],
        ],
      },
    ],
    reject: [
      {
        why: "o nome ficou fora da tabela",
        swap: [
          [
            "<table>\n  <caption>Horários da semana</caption>",
            "<h2>Horários da semana</h2>\n<table>",
          ],
        ],
      },
      {
        why: "um cabeçalho de coluna é célula comum",
        swap: [[`<th scope="col">Filme</th>`, "<td>Filme</td>"]],
      },
      {
        why: "o nome do filme não é cabeçalho da linha",
        swap: [[`<th scope="row">O trem da noite</th>`, "<td>O trem da noite</td>"]],
      },
      {
        why: "o cabeçalho não diz para que lado aponta",
        swap: [[`<th scope="col">Sábado</th>`, "<th>Sábado</th>"]],
      },
      { why: "um texto mudou", swap: [["<td>18h</td>", "<td>18h00</td>"]] },
      { why: "uma linha sumiu", swap: [["<td>19h30</td>", ""]] },
    ],
  },
  "janela-da-sinopse": {
    accept: [
      {
        swap: [
          [
            `<button type="button" id="fechar">Fechar</button>`,
            `<form method="dialog"><button id="fechar">Fechar</button></form>`,
          ],
        ],
      },
      { swap: [[`aria-labelledby="nome"`, `aria-label="Sinopse"`]] },
    ],
    reject: [
      { why: "a janela não tem nome", swap: [[` aria-labelledby="nome"`, ""]] },
      {
        why: "o `hidden` ficou e a janela nunca aparece",
        swap: [[`aria-labelledby="nome"`, `aria-labelledby="nome" hidden`]],
      },
      {
        why: "a janela começa aberta",
        swap: [[`aria-labelledby="nome"`, `aria-labelledby="nome" open`]],
      },
      {
        why: 'continua `div`, agora com `role="dialog"`',
        swap: [
          [`<dialog id="sinopse"`, `<div role="dialog" hidden id="sinopse"`],
          ["</dialog>", "</div>"],
        ],
      },
    ],
  },
  "pagina-do-cineclube": {
    accept: [
      // Menu sem lista, título dentro de `hgroup`, filme com cabeçalho próprio e `alt` com outras palavras.
      {
        swap: [
          [
            `<ul>
        <li><a href="#sessoes">Sessões</a></li>
        <li><a href="#chegar">Como chegar</a></li>
      </ul>`,
            `<a href="#sessoes">Sessões</a>
      <a href="#chegar">Como chegar</a>`,
          ],
          [
            "<h1>Cinema na praça, toda sexta</h1>",
            "<hgroup><h1>Cinema na praça, toda sexta</h1></hgroup>",
          ],
          ["<h3>O trem da noite</h3>", "<header><h3>O trem da noite</h3></header>"],
          [TREM, "Vagões alaranjados sobre os trilhos, com a lua atrás"],
          [FAROL, "Torre do farol lançando luz sobre as ondas"],
          [`<html lang="pt-BR">`, `<html lang="pt">`],
        ],
      },
      // Seção com nome, e o `id` na seção em vez do título.
      {
        swap: [
          [
            `<h2 id="sessoes">Próximas sessões</h2>`,
            `<section id="sessoes" aria-labelledby="t1"><h2 id="t1">Próximas sessões</h2></section>`,
          ],
          [`alt=""`, `alt="" role="presentation"`],
        ],
      },
    ],
    reject: [
      { why: "um texto visível mudou", swap: [["Traga cadeira e casaco. ", ""]] },
      { why: "a página não diz o idioma", swap: [[`<html lang="pt-BR">`, "<html>"]] },
      {
        why: "a aba tem outro nome",
        swap: [["Cinema na praça | Cineclube da Praça", "Cineclube da Praça"]],
      },
      {
        why: "o rodapé não é região",
        swap: [
          ["<footer>", "<p>"],
          ["</footer>", "</p>"],
        ],
      },
      {
        why: "o menu não é região",
        swap: [
          ["<nav>", "<div>"],
          ["</nav>", "</div>"],
        ],
      },
      {
        why: "o topo está dentro do conteúdo principal",
        swap: [
          ["<header>", "<main><header>"],
          ["\n  <main>\n", "\n"],
        ],
      },
      {
        why: "o nome do site também é título de nível 1",
        swap: [["<p>Cineclube da Praça</p>", "<h1>Cineclube da Praça</h1>"]],
      },
      {
        why: "um filme está no mesmo nível das sessões",
        swap: [["<h3>O trem da noite</h3>", "<h2>O trem da noite</h2>"]],
      },
      { why: "um item do menu leva a lugar nenhum", swap: [[`<h2 id="chegar">`, "<h2>"]] },
      {
        why: "`Guardar lugar` é link e não responde a Espaço",
        swap: [
          [GUARDAR, GUARDAR.replace(`button type="button"`, `a href="#"`).replace("/button", "/a")],
        ],
      },
      { why: "a lua é descrita", swap: [[`alt=""`, `alt="Lua crescente"`]] },
      { why: "a lua ficou sem `alt`", swap: [[` alt=""`, ""]] },
      { why: "o `alt` só repete o título do filme", swap: [[FAROL, "O farol de Itaúna"]] },
      { why: "o `alt` não conta a cena", swap: [[TREM, "Cartaz do filme O trem da noite"]] },
      { why: "o `alt` começa por `imagem de`", swap: [[FAROL, "Imagem de um farol aceso no mar"]] },
      {
        why: "um botão fura a ordem do foco",
        swap: [[GUARDAR, GUARDAR.replace("<button", `<button tabindex="1"`)]],
      },
    ],
  },
};
