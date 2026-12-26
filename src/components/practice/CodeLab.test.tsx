import { EditorView } from "@codemirror/view";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { CodeRunner, RunRequest, RunResult } from "@/application/practice/runner";
import type { CodeExercise, WebExercise } from "@/domain/lesson";
import type { WebRunResult, WebSandbox } from "@/engines/web";
import CodeLab from "./CodeLab";
import WebLab, { readDraft } from "./WebLab";

const base = {
  id: "soma",
  level: "pratica" as const,
  title: "Some",
  prompt: "Some dois números",
  hints: ["Use +"],
  explain: "Porque sim",
};
const exercise: CodeExercise = {
  ...base,
  kind: "codigo",
  runtime: "java",
  starter: "int soma = 0;",
  solution: "int soma = 1 + 2;",
  tests: [
    { name: "soma", expr: "soma", expect: "3", hint: "Some os dois" },
    { name: "tela", stdout: "3" },
  ],
};

function editorIn(container: HTMLElement): EditorView {
  const el = container.querySelector<HTMLElement>(".cm-editor");
  const view = el && EditorView.findFromDOM(el);
  if (!view) throw new Error("editor ausente");
  return view;
}
const write = (view: EditorView, text: string) =>
  act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }));

function setup(
  answer: (r: RunRequest) => RunResult | Promise<RunResult>,
  draft: string | null = null,
) {
  const requests: RunRequest[] = [];
  const runner: CodeRunner = {
    run: async (r) => {
      requests.push(r);
      return answer(r);
    },
  };
  const onSolved = vi.fn();
  const onDraft = vi.fn();
  const props = { exercise, solved: false, onSolved, draft, onDraft, load: async () => runner };
  const ui = render(<CodeLab {...props} />);
  return { ...ui, requests, onSolved, onDraft, editor: editorIn(ui.container) };
}
const good = (r: RunRequest): RunResult => ({
  status: "ok",
  stdout: "3\n",
  tests: r.tests.map((t) => ({ name: t.name, pass: true, expected: "3", got: "3" })),
});

describe("CodeLab", () => {
  it.each([
    ["só a linguagem", "int dobro(int n);", undefined, "C"],
    ["inclui a placa", '#include "fsk32.h"\nint main(void);', undefined, "C, placa simulada"],
    ["placa no exercício", "int main(void);", { durationMs: 10 }, "C, placa simulada"],
  ])("C: %s", (_, starter, board, label) => {
    const e: CodeExercise = { ...exercise, runtime: "c", starter, board };
    const { container } = render(
      <CodeLab
        exercise={e}
        solved={false}
        onSolved={vi.fn()}
        draft={null}
        onDraft={vi.fn()}
        load={async () => ({ run: async (r) => good(r) })}
      />,
    );
    expect(container.querySelector("[aria-label^='Código em']")).toHaveAttribute(
      "aria-label",
      `Código em ${label}`,
    );
  });

  it("mostra os avisos do compilador sem reprovar por causa deles", async () => {
    const user = userEvent.setup();
    const { onSolved } = setup((r) => ({
      ...good(r),
      warnings: [{ message: "`x` nunca é usada.", line: 2, original: "unused variable 'x'" }],
    }));
    await user.click(screen.getByRole("button", { name: /^Verificar/ }));
    const box = await screen.findByRole("region", { name: "Avisos" });
    expect(box).toHaveTextContent("1 aviso");
    expect(box).toHaveTextContent("unused variable 'x'");
    expect(screen.getByRole("button", { name: "Ir para a linha 2" })).toBeVisible();
    expect(onSolved).toHaveBeenCalledOnce();
  });

  it("abre com o rascunho e só o grava depois de uma edição de verdade", async () => {
    const lab = setup(good, "int meu = 1;");
    expect(lab.editor.state.doc.toString()).toBe("int meu = 1;");
    await userEvent.click(screen.getByRole("button", { name: /Executar/ }));
    await screen.findByText("Executou até o fim.");
    expect(lab.onDraft).not.toHaveBeenCalled();
    write(lab.editor, "int meu = 2;");
    lab.unmount();
    expect(lab.onDraft).toHaveBeenCalledExactlyOnceWith("int meu = 2;");
  });

  it("executar roda sem testes; verificar manda os testes e avisa uma vez só", async () => {
    const lab = setup(good);
    await userEvent.click(screen.getByRole("button", { name: /Executar/ }));
    await screen.findByText("Executou até o fim.");
    expect(lab.requests[0]?.tests).toEqual([]);
    expect(lab.onSolved).not.toHaveBeenCalled();
    for (let i = 1; i <= 2; i++) {
      await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
      await waitFor(() => expect(lab.requests).toHaveLength(i + 1));
      await screen.findByText(/Tudo certo/);
    }
    expect(lab.requests[1]?.tests).toHaveLength(2);
    expect(lab.onSolved).toHaveBeenCalledTimes(1);
  });

  it("mostra esperado e recebido do primeiro teste que falhou", async () => {
    const lab = setup((r) => ({
      status: "ok",
      stdout: "",
      tests: r.tests.map((t, i) => ({
        name: t.name,
        hint: t.hint,
        pass: i === 1,
        expected: "3",
        got: "0",
      })),
    }));
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await screen.findByText("1 de 2 testes passou.");
    expect(screen.getByRole("button", { name: /Falhou: ?soma/ }).ariaExpanded).toBe("true");
    expect(screen.getByRole("button", { name: /Passou: ?tela/ }).ariaExpanded).toBe("false");
    expect(screen.getByText("Esperado").nextElementSibling?.textContent).toBe("3");
    expect(screen.getByText("Recebido").nextElementSibling?.textContent).toBe("0");
    expect(screen.getByText("Some os dois")).toBeTruthy();
    expect(lab.onSolved).not.toHaveBeenCalled();
  });

  it("marca a linha do erro, com a mensagem original, e a marca some ao editar a linha", async () => {
    const lab = setup(
      () => ({
        status: "erro-compilacao",
        stdout: "",
        tests: [],
        error: { message: "Falta `;`", line: 2, column: 5, original: "';' expected" },
      }),
      "int a = 1;\nint b\n",
    );
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await screen.findByText("';' expected");
    const marked = () => lab.container.querySelector(".ide-mark-line")?.textContent;
    expect(marked()).toBe("int b");
    expect(lab.container.querySelector(".ide-mark-text")?.textContent).toBe("b");
    await userEvent.click(screen.getByRole("button", { name: "Ir para a linha 2" }));
    expect(lab.editor.state.selection.main.head).toBe(15);
    act(() => lab.editor.dispatch({ changes: { from: 0, insert: "// oi\n" } }));
    expect(marked()).toBe("int b");
    act(() => lab.editor.dispatch({ changes: { from: 22, insert: ";" } }));
    expect(marked()).toBeUndefined();
  });

  it("o que o motor não cobre não aparece como erro da pessoa", async () => {
    const lab = setup(() => ({
      status: "nao-suportado",
      stdout: "",
      tests: [],
      error: { message: "Sem threads aqui." },
    }));
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await screen.findByText(/pode estar certo/);
    expect(lab.container.querySelector(".ide-error")?.getAttribute("data-tone")).toBe("neutro");
  });

  it("motor que não carrega oferece nova tentativa", async () => {
    const load = vi.fn(async (): Promise<CodeRunner> => {
      if (load.mock.calls.length === 1) throw new Error("rede");
      return { run: async (r) => good(r) };
    });
    render(
      <CodeLab
        exercise={exercise}
        solved={false}
        onSolved={() => {}}
        draft={null}
        onDraft={() => {}}
        load={load}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));
    await screen.findByText(/Tudo certo/);
  });

  it("parar responde mesmo se o motor não obedecer", async () => {
    const lab = setup(() => new Promise<RunResult>(() => {}));
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Parar" }));
    await screen.findByText("Execução interrompida.");
    expect(lab.requests[0]?.signal?.aborted).toBe(true);
    expect(screen.queryByRole("button", { name: "Parar" })).toBeNull();
  });

  it("restaurar volta ao começo e dá para desfazer", async () => {
    const lab = setup(good, "int meu = 1;");
    await userEvent.click(screen.getByRole("button", { name: "Restaurar" }));
    expect(lab.editor.state.doc.toString()).toBe(exercise.starter);
    expect(screen.queryByRole("button", { name: "Restaurar" })).toBeNull();
  });
});

const web: WebExercise = {
  ...base,
  kind: "web",
  editable: ["html", "css"],
  starter: { html: "<p>oi</p>", css: "", js: "" },
  solution: { html: "<h1>oi</h1>", css: "", js: "" },
  tests: [{ name: "título", check: "return !!$('h1')" }],
};

describe("WebLab", () => {
  it("rascunho estragado ou de outro formato não derruba nem troca arquivo só de leitura", () => {
    expect(readDraft(null, web)).toEqual(web.starter);
    expect(readDraft("{", web)).toEqual(web.starter);
    expect(readDraft("null", web)).toEqual(web.starter);
    expect(readDraft('{"html":"<b>","css":3,"js":"roubo()"}', web)).toEqual({
      ...web.starter,
      html: "<b>",
    });
  });

  it("não grava rascunho ao abrir; verifica o que está escrito e avisa uma vez", async () => {
    const tested: string[] = [];
    const box: WebSandbox = {
      render: async () => {},
      setWidth() {},
      dispose() {},
      test: async (files, tests): Promise<WebRunResult> => {
        tested.push(files.html);
        const pass = files.html.includes("<h1>");
        return { status: "ok", stdout: "", tests: tests.map((t) => ({ name: t.name, pass })) };
      },
    };
    const onDraft = vi.fn();
    const onSolved = vi.fn();
    const ui = render(
      <WebLab
        exercise={web}
        solved={false}
        onSolved={onSolved}
        draft={null}
        onDraft={onDraft}
        sandbox={() => box}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
    await screen.findByText(/Ainda não/);
    expect(onDraft).not.toHaveBeenCalled();
    // O `script.js` deste exercício é vazio e só de leitura: não vira aba.
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["HTML", "CSS"]);
    write(editorIn(ui.container), "<h1>oi</h1>");
    for (let i = 0; i < 2; i++) {
      await userEvent.click(screen.getByRole("button", { name: /Verificar/ }));
      await screen.findByText(/Tudo certo/);
    }
    expect(tested.slice(0, 2)).toEqual(["<p>oi</p>", "<h1>oi</h1>"]);
    expect(onDraft).toHaveBeenCalledExactlyOnceWith('{"html":"<h1>oi</h1>","css":""}');
    expect(onSolved).toHaveBeenCalledTimes(1);
  });
});
