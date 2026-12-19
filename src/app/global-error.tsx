"use client";
// Erro no próprio layout (auditoria #20). Substitui o layout raiz, então traz <html>/<body> e
// estilos mínimos inline. Sem caminho absoluto: "./#inicio" fica no subdiretório.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const btn = {
    minHeight: 44,
    padding: "10px 18px",
    borderRadius: 12,
    border: "1px solid #3b3552",
    background: "#1b1726",
    color: "#f4f2fa",
    font: "inherit",
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
  } as const;
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          background: "#07060b",
          color: "#f4f2fa",
          fontFamily: "system-ui, sans-serif",
          lineHeight: 1.5,
        }}
      >
        <title>Erro · Roadmap TI 2026</title>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "64px 24px" }}>
          <h1 style={{ fontSize: 28 }}>Algo deu errado</h1>
          <p style={{ color: "#c9c4d8" }}>
            Seu progresso salvo neste navegador não foi alterado. Tente de novo ou recarregue a
            página.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <button type="button" style={btn} onClick={() => retry()}>
              Tentar de novo
            </button>
            <button type="button" style={btn} onClick={() => window.location.reload()}>
              Recarregar
            </button>
            <a style={btn} href="./#inicio">
              Ir para o início
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
