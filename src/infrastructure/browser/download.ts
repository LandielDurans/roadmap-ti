// Download de arquivo via Blob + <a download>. Em iframe sandbox sem allow-downloads pode ser
// bloqueado sem erro; por isso a UI sempre oferece também "Copiar JSON".
export function downloadText(filename: string, text: string, mime = "application/json"): boolean {
  try {
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
