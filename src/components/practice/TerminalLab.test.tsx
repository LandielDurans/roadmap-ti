// O terminal visto pela pessoa: digitar, completar, repetir, interromper, editar e cumprir objetivos.
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { TerminalExercise } from "@/domain/lesson";
import TerminalLab from "./TerminalLab";
import { columns, plainKeys, readSaved, Session } from "./terminal/session";

const exercise: TerminalExercise = {
  kind: "terminal",
  id: "t",
  level: "pratica",
  title: "Feche o segredo",
  prompt: "Só o dono pode ler.",
  hints: ["h"],
  explain: "e",
  setup: { files: { "/home/ana/segredo.txt": { content: "a\nb\n", mode: "0644" } } },
  goals: [
    {
      name: "Só o dono lê `segredo.txt`",
      check: "[ $(stat -c %a /home/ana/segredo.txt) = 600 ]",
      hint: "Veja as três letras de cada grupo no `ls -l`.",
    },
    { name: "A cópia existe", check: "test -s /home/ana/copia.txt" },
  ],
  solution: ["chmod 600 segredo.txt", "cp segredo.txt copia.txt"],
};

async function open(over: { solved?: boolean; draft?: string } = {}) {
  const user = userEvent.setup();
  const props = {
    exercise,
    solved: false,
    onSolved: vi.fn(),
    draft: null as string | null,
    onDraft: vi.fn<(draft: string) => void>(),
    ...over,
  };
  const { unmount } = render(<TerminalLab {...props} />);
  const input = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
  return { user, input, ...props, unmount };
}
const log = () => screen.getByRole("log");

describe("TerminalLab", () => {
  it("abre sem mexer no rascunho e mostra os objetivos em aberto", async () => {
    const { onDraft, input } = await open();
    expect(input).toHaveAccessibleName("Linha de comando, ana@lab:~$");
    expect(screen.getAllByText("Falta:")).toHaveLength(2);
    expect(onDraft).not.toHaveBeenCalled();
    await userEvent.type(input, "ls");
    expect(onDraft).not.toHaveBeenCalled();
  });

  it("cumpre os objetivos pelo estado final, avisa uma vez e guarda o rascunho", async () => {
    const { user, input, onSolved, onDraft } = await open();
    await user.type(input, "chmod u=rw,go= segredo.txt{Enter}");
    expect(
      within(screen.getByRole("list", { name: "Objetivos" })).getByText("Cumprido:"),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Objetivo cumprido: Só o dono lê segredo.txt.",
    );
    expect(onSolved).not.toHaveBeenCalled();
    await user.type(input, "cat segredo.txt > copia.txt{Enter}");
    expect(onSolved).toHaveBeenCalledOnce();
    await user.type(input, "ls{Enter}");
    expect(onSolved).toHaveBeenCalledOnce();
    expect(onDraft).toHaveBeenCalledTimes(3);
  });

  it("quem já resolveu refaz sem avisar de novo", async () => {
    const { user, input, onSolved } = await open({ solved: true });
    await user.type(input, "chmod 600 segredo.txt; cp segredo.txt copia.txt{Enter}");
    expect(screen.getByText("2/2")).toBeInTheDocument();
    expect(onSolved).not.toHaveBeenCalled();
  });

  it("mostra a saída, o erro do bash e o aviso do simulador separado", async () => {
    const { user, input } = await open();
    await user.type(input, "cat segredo.txt; lss; vim x{Enter}");
    expect(log()).toHaveTextContent("ana@lab:~$ cat segredo.txt; lss; vim x");
    expect(log()).toHaveTextContent("lss: command not found");
    const note = screen.getByText("Simulador").closest("p");
    expect(note).toHaveTextContent("vim");
    expect(note).not.toHaveTextContent("[simulador]");
  });

  it("Tab completa; na segunda vez lista; setas repetem; Esc solta o Tab", async () => {
    const { user, input } = await open();
    await user.type(input, "cat seg{Tab}");
    expect(input).toHaveValue("cat segredo.txt ");
    await user.type(input, "{Enter}pwd{Enter}{ArrowUp}{ArrowUp}");
    expect(input).toHaveValue("cat segredo.txt ");
    await user.type(input, "{ArrowDown}{ArrowDown}");
    expect(input).toHaveValue("");
    await user.type(input, "systemctl st{Tab}{Tab}");
    expect(log()).toHaveTextContent(/start\s+status\s+stop/);
    expect(input).toHaveValue("systemctl st");
    await user.type(input, "{Escape}{Tab}");
    expect(input).not.toHaveFocus();
  });

  it("Ctrl+C abandona a linha, Ctrl+L limpa, Ctrl+R busca, Ctrl+U recorta e Ctrl+Y devolve", async () => {
    const { user, input } = await open();
    await user.type(input, "echo primeiro{Enter}echo segundo{Enter}rm tudo{Control>}c{/Control}");
    expect(log()).toHaveTextContent("rm tudo^C");
    expect(input).toHaveValue("");
    await user.type(input, "{Control>}l{/Control}");
    expect(log()).toHaveTextContent("");
    await user.type(input, "{Control>}r{/Control}prim");
    expect(screen.getByText(/reverse-i-search/)).toHaveTextContent("(reverse-i-search)`prim':");
    await user.type(input, "{Enter}");
    expect(log()).toHaveTextContent("ana@lab:~$ echo primeiroprimeiro");
    await user.type(input, "um dois{Control>}u{/Control}");
    expect(input).toHaveValue("");
    await user.type(input, "{Control>}y{/Control}");
    expect(input).toHaveValue("um dois");
  });

  it("cola várias linhas e só roda no Enter, trocando aspas curvas por retas", async () => {
    const { user, input } = await open();
    await user.click(input);
    await user.paste("echo “um”\nfor i in 1 2; do\n  echo n$i\ndone");
    expect(input.value).toContain('echo "um"\nfor');
    expect(log()).toHaveTextContent("");
    await user.keyboard("{Enter}");
    expect(log()).toHaveTextContent(/um n1 n2$/);
  });

  it("senha não aparece, não vai para o histórico nem para o rascunho", async () => {
    const { user, input, onDraft } = await open();
    await user.type(input, "passwd{Enter}");
    expect(input).toHaveAccessibleName(/Senha/);
    await user.type(input, "lab{Enter}umaSenhaMinha9{Enter}umaSenhaMinha9{Enter}");
    expect(log()).toHaveTextContent("password updated successfully");
    expect(document.body.textContent).not.toContain("umaSenhaMinha9");
    expect(JSON.stringify(onDraft.mock.calls)).not.toContain("umaSenhaMinha9");
    await user.type(input, "{ArrowUp}");
    expect(input).toHaveValue("passwd");
  });

  it("programa que não termina segue rodando até alguém interromper", async () => {
    const { user, input } = await open();
    await user.type(input, "ping localhost{Enter}");
    const stop = screen.getByRole("button", { name: /Interromper/ });
    const seen = () => (log().textContent?.match(/icmp_seq/g) ?? []).length;
    const before = seen();
    await waitFor(() => expect(seen()).toBeGreaterThan(before), { timeout: 3000 });
    await user.click(stop);
    expect(log()).toHaveTextContent("packets transmitted");
    expect(screen.queryByRole("button", { name: /Interromper/ })).toBeNull();
  });

  it("nano: escreve, grava com Ctrl+O e sai com Ctrl+X", async () => {
    const { user, input } = await open();
    await user.type(input, "nano copia.txt{Enter}");
    const editor = screen.getByRole("textbox", { name: /Editor nano/ });
    expect(editor).toHaveFocus();
    await user.type(editor, "linha nova");
    expect(screen.getByText("Modified")).toBeInTheDocument();
    await user.keyboard("{Control>}o{/Control}");
    expect(screen.getByText(/Wrote 1 line/)).toBeInTheDocument();
    await user.keyboard("{Control>}x{/Control}");
    const again = screen.getByRole("textbox", { name: /Linha de comando/ });
    expect(again).toHaveFocus();
    await user.type(again, "cat copia.txt{Enter}");
    expect(log()).toHaveTextContent(/cat copia.txtlinha nova$/);
  });

  it("nano: sair com mudança pergunta antes, e o botão serve para quem não tem Ctrl", async () => {
    const { user, input } = await open();
    await user.type(input, "nano copia.txt{Enter}");
    await user.keyboard("x");
    await user.click(screen.getByRole("button", { name: /Sair/ }));
    expect(screen.getByText("Save modified buffer?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Sair sem gravar/ }));
    await user.type(screen.getByRole("textbox"), "ls{Enter}");
    expect(log()).not.toHaveTextContent("copia.txt segredo.txt");
  });

  it("man abre no paginador, busca e sai com q", async () => {
    const { user, input } = await open();
    await user.type(input, "man chmod{Enter}");
    const page = screen.getByRole("region", { name: /man chmod/ });
    expect(page).toHaveFocus();
    expect(page).toHaveTextContent("muda as permissões");
    await user.keyboard("/octal{Enter}");
    expect(page.querySelector("[data-hit]")).toHaveTextContent(/octal/);
    await user.keyboard("q");
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("reiniciar pergunta antes de apagar o que foi feito", async () => {
    const { user, input } = await open();
    await user.type(input, "chmod 600 segredo.txt{Enter}");
    await user.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(screen.getByText("1/2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /recomeçar/ }));
    expect(screen.getByText("0/2")).toBeInTheDocument();
    expect(log()).toHaveTextContent("Máquina reiniciada");
  });

  it("teclado de celular: quebra de linha que chega como texto também envia", async () => {
    const { input } = await open();
    fireEvent.change(input, { target: { value: "echo oi" } });
    fireEvent.input(input, { target: { value: "echo oi\n" }, inputType: "insertLineBreak" });
    expect(log()).toHaveTextContent("echo oioi");
  });

  it("teclas auxiliares escrevem onde está o cursor", async () => {
    const { user, input } = await open();
    await user.type(input, "ls");
    fireEvent.click(screen.getByRole("button", { name: "Barra vertical" }));
    expect(input).toHaveValue("ls|");
  });

  it("retoma a máquina de onde a pessoa parou", async () => {
    const first = await open();
    await first.user.type(first.input, "chmod 600 segredo.txt{Enter}cd /etc{Enter}");
    const saved = first.onDraft.mock.lastCall?.[0] as string;
    first.unmount();
    const { input, onDraft, onSolved } = await open({ draft: saved });
    expect(input).toHaveAccessibleName("Linha de comando, ana@lab:/etc$");
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(log()).toHaveTextContent("Sessão retomada");
    expect(onDraft).not.toHaveBeenCalled();
    expect(onSolved).not.toHaveBeenCalled();
  });

  it("a dica do objetivo abre só para quem pede", async () => {
    const { user } = await open();
    expect(screen.queryByText(/três letras/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "O que falta?" }));
    expect(screen.getByText(/três letras/)).toBeInTheDocument();
  });
});

describe("sessão", () => {
  it("rascunho estragado começa do zero", () => {
    for (const d of [null, "", "{", "[]", '{"v":1,"steps":[{"x":1}]}', '{"v":2,"steps":[]}'])
      expect(readSaved(d)).toEqual({ v: 1, steps: [] });
  });
  it("refaz editor, senha conhecida, tempo e teclas com o mesmo resultado", () => {
    const a = new Session(exercise);
    a.type("nano copia.txt");
    a.answer("oi\n", true);
    a.answer(null);
    a.type("sudo -k; su -");
    a.press("c");
    a.type("ping localhost");
    a.tick(1000);
    a.tick(1000);
    a.press("c");
    a.type("date; cat copia.txt");
    const b = new Session(exercise, a.draft);
    const text = (s: Session) =>
      s.view.entries.filter((e) => e.kind !== "note").map(({ id: _, ...e }) => e);
    expect(text(b)).toEqual(text(a));
    expect(b.draft).toBe(a.draft);
  });
  it("pergunta de programa deixa a linha aberta e a resposta entra nela", () => {
    const s = new Session(exercise);
    s.type("read -p 'Nome? ' n; echo \"oi $n\"");
    expect(s.view).toMatchObject({ mode: "input", tail: "Nome? ", prompt: "" });
    s.type("bia");
    expect(s.view.entries.at(-2)).toMatchObject({ prefix: "Nome? ", text: "bia" });
    expect(s.view.entries.at(-1)).toMatchObject({ text: "oi bia\n" });
    s.type("printf sem-quebra");
    expect(s.view).toMatchObject({ tail: "sem-quebra", prompt: "ana@lab:~$" });
  });
  it("clear apaga o que estava na tela", () => {
    const s = new Session(exercise);
    s.type("echo a");
    s.type("clear");
    expect(s.view.entries).toEqual([]);
  });
  it("lista opções em colunas e só o nome do arquivo", () => {
    expect(columns(["/etc/passwd", "/etc/passwd-", "/etc/pam.d/"], 30)).toBe(
      "passwd   passwd-  pam.d/\n",
    );
    expect(columns(["um", "dois"], 5)).toBe("um\ndois\n");
  });
  it("devolve às teclas o que o celular embeleza", () => {
    expect(plainKeys("grep —color ‘a’ “b”…\u00a0x")).toBe("grep --color 'a' \"b\"... x");
  });
});
