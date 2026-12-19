"use client";
// Erro de render dentro do layout (auditoria #20): pt-BR, sem caminho absoluto ("/" levaria
// à raiz do host, não ao subdiretório). O progresso salvo não é tocado.
export default function ErrorView({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto grid max-w-xl gap-4 px-6 py-16">
      <h1 className="text-3xl font-bold">Algo deu errado nesta tela</h1>
      <p className="text-text-muted">
        Seu progresso salvo neste navegador não foi alterado. Tente de novo; se o erro continuar,
        recarregue a página.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => retry()}>
          Tentar de novo
        </button>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Recarregar
        </button>
        <a className="btn" href="./#inicio">
          Ir para o início
        </a>
      </div>
    </main>
  );
}
